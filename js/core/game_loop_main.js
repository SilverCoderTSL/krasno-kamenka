// ============================================================================
// js/core/game_loop_main.js — Main requestAnimationFrame Simulation Loop & Remote Player Visual Sync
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

  _loop(now) {
    requestAnimationFrame(this._loop);
    if (document.hidden) { this.lastTime = now; return; }
    // Smooth 60 FPS max cap (keeps iGPUs & high-refresh laptops cool with steady frame pacing!)
    const elapsedMs = now - this.lastTime;
    if (elapsedMs < 15.2) return;
    const dt = Math.min(0.05, elapsedMs / 1000);
    this.lastTime = now;
    if (this._updateSpeechBubbles) this._updateSpeechBubbles(dt);
    const _rec = (this._perfRec && this._perfRec.active) ? this._perfRec : null;
    const _frameT0 = _rec ? performance.now() : 0;

    // v18.5 PERF: When the fullscreen Start Menu is covering 100% of the screen,
    // pause heavy 3D world simulation & main WebGL rendering so the intro & 3D turntables run at locked 60 FPS!
    if (this.startMenu && this.startMenu.isOpen) return;

    // v32.5.2 LIVE IN-ENGINE TRAILER: Drives live Three.js documentary tour without disturbing player state
    if (this.liveTrailer && this.liveTrailer.active) {
      this.liveTrailer.update(dt);
      return;
    }
    if (this.liveTrailerV2 && this.liveTrailerV2.active) {
      this.liveTrailerV2.update(dt);
      return;
    }

    const activePlaneNow = this.planes ? this.planes.activePlane : null;
    const activeBoatNow = this.boats ? this.boats.activeBoat : null;
    const modalOpen = !!this.ui.activeModal || !!(this.startMenu && this.startMenu.isOpen);
    const inBoatHelm = !!activeBoatNow || !!activePlaneNow;
    const localOwnBoatMount = this.boats ? this.boats.findLocalMountedBoat() : null;
    const localOwnPlaneMount = (this.planes && this.planes.findLocalMountedPlane) ? this.planes.findLocalMountedPlane() : null;
    const isCarOnAnyBoat = !!(localOwnBoatMount || this.remoteBoatMount || localOwnPlaneMount);
    this.xrayActive = (!modalOpen && !inBoatHelm && !!this.keys.KeyX);
    this._updateTimedWork(dt);
    if (this.coopBoostTimer > 0) this.coopBoostTimer = Math.max(0, this.coopBoostTimer - dt);

    // Windshield mud splatter & wiper clearing logic!
    if (!this.onFoot) {
      const dirtySurf = this.vehicle.wheels.some((w) => w.grounded && (w.surface === "mud" || w.surface === "bad_road" || w.waterDepth > 0.15));
      if (dirtySurf && this.vehicle.speedKmh > 14) {
        this.windshieldMud = Math.min(1.0, this.windshieldMud + dt * 0.045 * (this.vehicle.speedKmh / 45));
      }
      if (this.wipersOn) {
        this.windshieldMud = Math.max(0, this.windshieldMud - dt * 0.34);
      }
    }
    const driveInput = {
      throttle: (!this.onFoot && !modalOpen && !inBoatHelm && (this.keys.KeyW || this.keys.ArrowUp)) ? 1 : 0,
      brake: (!this.onFoot && !modalOpen && !inBoatHelm && (this.keys.KeyS || this.keys.ArrowDown)) ? 1 : 0,
      steer: (!this.onFoot && !modalOpen && !inBoatHelm && !(this.skinwalker && this.skinwalker.isGrabbing)) ? ((this.keys.KeyA || this.keys.ArrowLeft ? 1 : 0) - (this.keys.KeyD || this.keys.ArrowRight ? 1 : 0)) : 0,
      handbrake: (!this.onFoot && !modalOpen && !inBoatHelm && !!this.keys.Space)
    };
    // v15.2.1 CAR CRUISE CONTROL [7]: Smooth proportional throttle, cancels cleanly on brake/handbrake!
    if (this.carCruiseOn) {
      if (this.onFoot || inBoatHelm || isCarOnAnyBoat || this.carriedByPeerId || driveInput.brake > 0.1 || driveInput.handbrake || !this.vehicle.engineRunning) {
        this.carCruiseOn = false;
      } else if (driveInput.throttle < 0.05) {
        const err = this.carCruiseKmh - (this.vehicle.speedKmh || 0);
        if (err > 0.5) driveInput.throttle = Math.max(0.10, Math.min(1.0, err * 0.075));
      }
    }
    if (this.vehicle.winch.active) { const shiftHeld = !!(this.keys.ShiftLeft || this.keys.ShiftRight); this.vehicle.winch.reeling = (!modalOpen && !inBoatHelm && this.keys.KeyT) ? (shiftHeld ? 1 : -1) : 0; }
    const horn = !this.onFoot && !modalOpen && !inBoatHelm && !this.ridingPlanePeerId && !!this.keys.KeyH;
    const boatHorn = !!activeBoatNow && !modalOpen && !!this.keys.KeyH;
    this.vehicle.hornActive = horn;
    const is140Horn = !!this.vehicle.spec.isSchreckensfurst;
    this.audio.setHorn(horn, this.vehicle.spec.id === "kamaz", is140Horn);
    if (this.audio.setNavalHorn) this.audio.setNavalHorn(boatHorn, activeBoatNow && (activeBoatNow.id === "zubr" || activeBoatNow.id === "serna"));
    if (horn && is140Horn && this.townNpcs && Math.random() < dt * 2.5) {
      this.townNpcs.triggerTownPanic(this.vehicle.pos.x, this.vehicle.pos.z, 75);
    }

    // If sitting inside a mounted car and the Shipmaster UNLOCKED the deck, pressing [W] rolls you cleanly off the ramp!
    if (isCarOnAnyBoat && !inBoatHelm && !this.onFoot && !modalOpen && driveInput.throttle > 0.5) {
      if (localOwnBoatMount && !localOwnBoatMount.boat.deckLocked) {
        this.boats.unmountLocalVehicle(localOwnBoatMount.boat, this.vehicle, this.ui, this.audio, true);
      } else if (this.remoteBoatMount) {
        const rb = this.boats.remoteBoats.get(this.remoteBoatMount.ownerPeerId);
        if (rb && !rb.deckLocked) {
          const fwdX = Math.sin(rb.yaw), fwdZ = Math.cos(rb.yaw);
          const dropX = rb.gx + fwdX * (rb.spec.len * 0.54 + 4.5);
          const dropZ = rb.gz + fwdZ * (rb.spec.len * 0.54 + 4.5);
          const tiD = this.world.getTerrainInfo(dropX, dropZ, false);
          this.vehicle.pos.set(dropX, Math.max(tiD.height, KK.SEA_LEVEL || -32) + 1.15, dropZ);
          this.vehicle.vel.set(fwdX * 5.0, 0, fwdZ * 5.0);
          this.remoteBoatMount = null;
          this.ui.toast(`Rolled off ${rb.spec.name} ramp!`);
        } else if (rb && rb.deckLocked && (!this._deckLockToastCd || this._deckLockToastCd <= 0)) {
          this._deckLockToastCd = 2.5;
          this.ui.toast("DECK LOCKED by Shipmaster! You can still aim/fire turrets or press [F] to walk the deck!", true);
        }
      }
    }
    if (this._deckLockToastCd > 0) this._deckLockToastCd -= dt;

    // Starter-motor cranking countdown -> engine fires up with an idle surge!
    if (this._engineCrankingTimer > 0) {
      this._engineCrankingTimer = Math.max(0, this._engineCrankingTimer - dt);
      if (this.vehicle) this.vehicle.rpm = 320 + Math.sin(now * 0.045) * 65;
      if (this._engineCrankingTimer <= 0 && this.vehicle) {
        this.vehicle.ignitionOn = true;
        this.vehicle.engineRunning = !this.vehicle.hydrolocked && (this.vehicle.vState.fuel > 0.01);
        if (this.vehicle.engineRunning) {
          const stEng = KK.ENGINES && KK.ENGINES[this.vehicle.vState.engineId];
          const flareRpm = (stEng && stEng.redlineRpm >= 7500) ? 3250 : ((stEng && stEng.fuelType === "diesel") ? 1580 : 2350);
          const flareSec = (stEng && stEng.redlineRpm >= 7500) ? 1.65 : 1.35;
          this.vehicle.startFlareTotal = flareSec;
          this.vehicle.startFlareTimer = flareSec;
          this.vehicle.startFlarePeakRpm = flareRpm;
          this.vehicle.rpm = Math.max(this.vehicle.rpm || 0, (stEng ? stEng.idleRpm : 800) * 1.15);
          if (this.ui) this.ui.toast("🔥 Engine Started!");
        } else if (this.ui) {
          this.ui.toast("⚠ Cranking failed — check fuel or hydrolock!", true);
        }
      }
    }

    // v15.2 COMPLETE PHYSICS ISOLATION: Skip car physics when mounted on a boat deck OR carried on a trailer (Zero hydrolock & zero jitter!)
    if (!isCarOnAnyBoat && !this.carriedByPeerId) {
      this.vehicle.step(
        dt,
        (this.onFoot || this.ridingWithPeerId || this.ridingPlanePeerId || inBoatHelm || !!(this.planes && this.planes.activePlane) || this.timedWork) ? { throttle: 0, brake: 0, steer: 0, handbrake: true } : driveInput,
        this.world,
        this.weather.getGripModifier(),
        this.network.remotePlayers,
        this.weather.weather,
        { ice: this.cryptids.iceAuraStrength, quicksand: this.cryptids.quicksandDrag }
      );
    } else {
      this.vehicle.inWaterDepth = 0;
      this.vehicle.hydrolocked = false;
      this.vehicle.distanceMetersFrame = 0;
      this.vehicle.speedKmh = 0;
    }
    this.stats.distanceKm += this.vehicle.distanceMetersFrame / 1000.0;

    // v19.8 OBLAST-STYLE INSANE STUNT JUMP CASH & DISTANCE BONUS!
    const anyGrounded = this.vehicle.wheels.some((w) => w.grounded);
    if (!anyGrounded && this.vehicle.vel.length() > 8) {
      if (this.airTime <= 0.001) this._airStartPos = { x: this.vehicle.pos.x, z: this.vehicle.pos.z };
      this.airTime += dt;
    } else if (anyGrounded) {
      const jumpDist = this._airStartPos ? Math.hypot(this.vehicle.pos.x - this._airStartPos.x, this.vehicle.pos.z - this._airStartPos.z) : 0;
      if (this.airTime > 1.35 || jumpDist > 22) {
        const bonus = Math.min(2500, Math.round(this.airTime * 180 + jumpDist * 14));
        this.money += bonus;
        this.audio.playCash();
        if (this.progression) {
          this.progression.addXp(Math.round(bonus * 0.08), "Insane Stunt Jump");
          if (jumpDist >= 40) this.progression.unlock("insane_stunt");
        }
        this.particles.emitCrashBurst(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, Math.min(1.5, this.airTime * 0.6), "gravel", this.weather.weather);
        this.ui.toast(`🔥 INSANE STUNT BONUS! ${Math.round(jumpDist)}m Jump (${this.airTime.toFixed(1)}s) — +$${bonus.toLocaleString()}!`);
      }
      this.airTime = 0;
      this._airStartPos = null;
    }

    // Throttled zero-allocation 3D wheel dust / mud / sand / snow spray!
    this.particles.emitWheelSpray(this.vehicle.wheels, this.vehicle, this.weather.weather, dt);
      // Realistic Exhaust Smoke emitted strictly from the ACTUAL 3D exhaust tips (never car center!)
      if (this.vehicle.engineRunning && this.vehicleRig && this.vehicleRig.getExhaustWorldTips && !this.vehicle.spec.isTracked) {
        this._exhSmokeAcc = (this._exhSmokeAcc || 0) + dt * (this.vehicle.throttle > 0.25 ? 16 : 6);
        if (this._exhSmokeAcc >= 1.0) {
          this._exhSmokeAcc = 0;
          const tipsW = this.vehicleRig.getExhaustWorldTips(this.world);
          const engSp = KK.ENGINES[this.vehicle.vState.engineId];
          const isDsl = !!(engSp && engSp.fuelType === "diesel");
          const thr = this.vehicle.throttle || 0;
          const isCold = (this.weather && (this.weather.weather === "snow" || this.weather.weather === "blizzard"));
          if (tipsW && tipsW.length > 0 && (isDsl || isCold || thr > 0.35)) {
            const tp = tipsW[Math.floor(Math.random() * tipsW.length)];
            const dark = isDsl ? (0.14 + (1 - thr) * 0.18) : (isCold ? 0.82 : 0.62);
            const spd = 2.0 + thr * 4.5;
            this.particles.emitRGB(
              tp.x, tp.y, tp.z,
              tp.dir.x * spd + (Math.random() - 0.5) * 0.4,
              0.35 + Math.random() * 0.45,
              tp.dir.z * spd + (Math.random() - 0.5) * 0.4,
              dark, dark, dark + 0.03,
              isDsl ? (0.48 + thr * 0.35) : 0.36, 0.35, isDsl ? 1.85 : 1.15
            );
          }
        }
      }

    const inAnyPlaneEv = !!(this.planes && this.planes.activePlane) || !!this.ridingPlanePeerId;
    for (const ev of this.vehicle.consumeEvents()) {
      if (inAnyPlaneEv && (ev.kind === "toast" || ev.kind === "impact" || ev.kind === "car_crash" || ev.kind === "backfire")) continue;
      if (ev.kind === "toast") this.ui.toast(ev.data, true);
      else if (ev.kind === "tutorial_first_dmg") this._triggerTutorialHoodStep();
      else if (ev.kind === "impact") this.audio.playImpact(ev.data);
      else if (ev.kind === "car_crash") {
        if (this.audio && this.audio.playCrash) {
          this.audio.playCrash(ev.data ? ev.data.strength : 0.75, (ev.data && ev.data.targetType) || "player", ev.data);
        } else if (this.audio) {
          this.audio.playImpact(ev.data ? ev.data.strength : 0.75);
        }
      }
      else if (ev.kind === "crash_burst") {
        this.particles.emitCrashBurst(ev.data.x, ev.data.y, ev.data.z, ev.data.strength, ev.data.surface, this.weather.weather);
      }
      else if (ev.kind === "backfire") {
        this.audio.playBackfire();
        const tipsW = (this.vehicleRig && this.vehicleRig.getExhaustWorldTips) ? this.vehicleRig.getExhaustWorldTips(this.world) : null;
        if (tipsW && tipsW.length > 0) {
          for (let ti = 0; ti < tipsW.length; ti++) {
            const tp = tipsW[ti];
            this.particles.emitBackfire(tp.x, tp.y, tp.z, tp.dir);
          }
        } else {
          this.particles.emitBackfire(ev.data.pos.x, ev.data.pos.y, ev.data.pos.z, ev.data.backDir);
        }
      }
      else if (ev.kind === "fence_break") {
        if (ev.data.isMetal) this.audio.playImpact(0.55); else this.audio.playWoodSnap();
        this.world.smashFence(ev.data.fenceId, ev.data.dirX, ev.data.dirZ);
        this.network.send({ type: "fence_break", fenceId: ev.data.fenceId, dirX: +ev.data.dirX.toFixed(2), dirZ: +ev.data.dirZ.toFixed(2) });
      }
      else if (ev.kind === "winch_pull_peer") {
        const d = ev.data;
        if (d && this._winchPullNetCd <= 0 && this.network && this.network.mode !== "offline") {
          this._winchPullNetCd = 0.08;
          this.network.send({
            type: "winch_pull",
            targetPeerId: d.targetPeerId,
            px: +d.px.toFixed(2), py: +d.py.toFixed(2), pz: +d.pz.toFixed(2),
            strength: +Math.min(6.5, (d.strength || 0.4) * 4.5).toFixed(2)
          });
        }
      } else if (ev.kind === "tree_break") {
        this.audio.playWoodSnap();
        this.world.knockDownTree(ev.data.treeId, ev.data.dirX, ev.data.dirZ);
        this.network.send({ type: "tree_break", treeId: ev.data.treeId, dirX: +ev.data.dirX.toFixed(2), dirZ: +ev.data.dirZ.toFixed(2) });
      }
      else if (ev.kind === "vehicle_ram") {
        this.network.send({
          type: "vehicle_ram",
          targetPeerId: ev.data.targetPeerId,
          callsign: this.network.callsign,
          dvx: ev.data.dvx, dvy: ev.data.dvy, dvz: ev.data.dvz, spin: ev.data.spin
        });
      }
      else if (ev.kind === "armor_ram") {
        const d = ev.data || {};
        const imp = Math.min(1.0, (d.impactMag || 8) / 14);
        if (this.audio) {
          this.audio.playImpact(Math.max(0.65, imp));
          if (this.audio.playArmorRicochet) this.audio.playArmorRicochet(0.45 + imp * 0.45);
        }
        this.cameraShake = Math.max(this.cameraShake, 0.24 + imp * 0.55);
        for (let s = 0; s < 10; s++) {
          this.particles.emitRGB(
            this.vehicle.pos.x + (Math.random() - 0.5) * 2.2,
            this.vehicle.pos.y + 0.65 + Math.random() * 0.85,
            this.vehicle.pos.z + (Math.random() - 0.5) * 2.2,
            (Math.random() - 0.5) * 9, 2.0 + Math.random() * 4.5, (Math.random() - 0.5) * 9,
            1.0, 0.78, 0.28, 0.36 + Math.random() * 0.2, -9.0, 1.3
          );
        }
        const tgt = d.targetCallsign || "Armored Rig";
        if ((d.myTier || 1) >= 3 && (d.otherTier || 1) >= 3) {
          this.ui.toast(`⚙️ HEAVY ARMOR GRIND vs ${tgt}! Steel on steel!`, true);
        } else if ((d.myTier || 1) > (d.otherTier || 1)) {
          this.ui.toast(`💥 ARMORED RAM! Shoved ${tgt} aside!`);
        } else {
          this.ui.toast(`💥 CRUNCHED BY HEAVY ARMOR (${tgt})!`, true);
        }
      }
      else if (ev.kind === "glass_shatter") {
        this.audio.playGlassShatter();
        const s = ev.data && ev.data.side;
        const label = s === "headlightL" ? "Left headlight"
          : s === "headlightR" ? "Right headlight"
          : s === "taillightL" ? "Left taillight"
          : s === "taillightR" ? "Right taillight"
          : s === "lightbar" ? "Roof lightbar"
          : "Light glass";
        this.ui.toast(`CRACK! ${label} shattered!`, true);
      }
      else if (ev.kind === "tire_blowout") {
        this.audio.playTireBlowout();
        this.particles.emitCrashBurst(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, 0.9, "rock", this.weather.weather);
        this.ui.toast(`BANG!! ${ev.data.label} TIRE BLEW OUT (${ev.data.reason})! ${ev.data.label} TIRE BLOWN OUT!`, true);
      }
      else if (ev.kind === "rim_spark") {
        this.particles.emitRGB(ev.data.x, ev.data.y, ev.data.z, (Math.random() - 0.5) * 4, 1.5 + Math.random() * 2.5, (Math.random() - 0.5) * 4, 1.0, 0.78, 0.22, 0.28, -9.0, 1.2);
      }
      else if (ev.kind === "hydrolock") {
        this.audio.playImpact(0.8);
        this.ui.toast("ENGINE HYDROLOCKED!", true);
      }
      else if (ev.kind === "plank_break") {
        this.audio.playWoodSnap();
        this.network.send({ type: "plank_break", bridgeId: ev.data.bridgeId, plankIdx: ev.data.plankIdx, bridgeName: ev.data.bridgeName });
        this.ui.toast(`CRACK!! Plank snapped beneath you on ${ev.data.bridgeName}!`, true);
      }
      else if (ev.kind === "cargo_spill") {
        this.entities.spawnLooseCrate(ev.data.x, ev.data.z, ev.data.cargoType);
        this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
        this.ui.toast("WHOA! Unstrapped crate flew out of your flatbed!! Get out [F] to pick it up!", true);
      }
    }

    if (this.onFoot && this.playerParachute && this.playerParachute.active && !this.ridingWithPeerId && !this.ridingPlanePeerId) {
      // v19.6 REAL MID-AIR PARACHUTE SKYDIVING & CANOPY STEERING PHYSICS!
      const pa = this.playerParachute;
      const moveF = modalOpen ? 0 : ((this.keys.KeyW || this.keys.ArrowUp ? 1 : 0) - (this.keys.KeyS || this.keys.ArrowDown ? 1 : 0));
      const moveS = modalOpen ? 0 : ((this.keys.KeyD || this.keys.ArrowRight ? 1 : 0) - (this.keys.KeyA || this.keys.ArrowLeft ? 1 : 0));
      const flare = !modalOpen && (moveF < -0.1);

      if (!pa.deployed) {
        if (!pa.manualStowed) {
          pa.deployTimer -= dt;
          if (pa.deployTimer <= 0) {
            pa.deployed = true;
            if (this.audio && this.audio.playParachutePop) this.audio.playParachutePop();
            this.ui.toast("🪂 Canopy OPEN! [WASD] Steer • [Space] Cutaway Fast-Fall");
          }
        }
        pa.vy = Math.max(-52.0, pa.vy - 24.5 * dt);
        // Responsive freefall steering while diving!
        const camFwd = this._tmpCamFwd; this.camera.getWorldDirection(camFwd); camFwd.y = 0;
        if (camFwd.lengthSq() > 1e-4) {
          camFwd.normalize();
          const camRight = this._tmpCamRight.set(-camFwd.z, 0, camFwd.x);
          pa.vx += (camFwd.x * moveF + camRight.x * moveS) * 14.0 * dt;
          pa.vz += (camFwd.z * moveF + camRight.z * moveS) * 14.0 * dt;
        }
        const airDrag = Math.exp(-0.55 * dt);
        pa.vx *= airDrag; pa.vz *= airDrag;
      } else {
        pa.inflate = Math.min(1.0, (pa.inflate || 0) + dt * 2.5);
        pa.swayPhase = (pa.swayPhase || 0) + dt * 2.2;
        const targetSink = flare ? -3.4 : (moveF > 0.1 ? -8.6 : -5.8);
        pa.vy += (targetSink - pa.vy) * Math.min(1, dt * 4.8);
        const camFwd = this._tmpCamFwd; this.camera.getWorldDirection(camFwd); camFwd.y = 0;
        if (camFwd.lengthSq() < 1e-4) camFwd.set(Math.sin(this.playerFoot.yaw), 0, Math.cos(this.playerFoot.yaw));
        else camFwd.normalize();
        const camRight = this._tmpCamRight.set(-camFwd.z, 0, camFwd.x);
        const glideSpeed = flare ? 5.2 : 12.6;
        const tgtVx = (camFwd.x * (moveF * 0.85 + 0.32) + camRight.x * moveS * 0.72) * glideSpeed;
        const tgtVz = (camFwd.z * (moveF * 0.85 + 0.32) + camRight.z * moveS * 0.72) * glideSpeed;
        pa.vx += (tgtVx - pa.vx) * Math.min(1, dt * 3.2);
        pa.vz += (tgtVz - pa.vz) * Math.min(1, dt * 3.2);
        pa.glideFwd = moveF;
        pa.glideSide = moveS;
        if (Math.hypot(pa.vx, pa.vz) > 0.8) {
          const desYaw = Math.atan2(pa.vx, pa.vz);
          let dy = desYaw - this.playerFoot.yaw;
          while (dy > Math.PI) dy -= Math.PI * 2;
          while (dy < -Math.PI) dy += Math.PI * 2;
          this.playerFoot.yaw += dy * Math.min(1, dt * 4.5);
        }
      }

      this.playerFoot.x += pa.vx * dt;
      this.playerFoot.y += pa.vy * dt;
      this.playerFoot.z += pa.vz * dt;

      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const terrH = this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, true).height;
      const groundFloor = Math.max(seaL - 0.25, terrH);
      if (this.playerFoot.y <= groundFloor) {
        const impactVy = pa.vy;
        const wasOpen = !!pa.deployed;
        this.playerFoot.y = groundFloor;
        this.playerParachute = null;
        this._footFallStartY = null;
        this._footWasAirborne = false;
        const onWat = terrH < seaL;
        if (this.particles) {
          this.particles.emitCrashBurst(this.playerFoot.x, groundFloor + 0.3, this.playerFoot.z, wasOpen ? 0.45 : 0.9, onWat ? "water" : "dirt", this.weather ? this.weather.weather : "clear");
        }
        if (this.audio && this.audio.playImpact) this.audio.playImpact(wasOpen ? 0.28 : 0.78);
        if (!wasOpen && !onWat && impactVy < -24.0) {
          const hardDmg = Math.min(95, Math.round((-impactVy - 20.0) * 3.2));
          this.damageLocalPlayer(hardDmg, "Hard Skydive Impact");
        } else {
          if (this.progression) this.progression.unlock("skydiver_ace");
          this.ui.toast(onWat ? "🌊 Splashdown!" : "🪂 Safe parachute touchdown!");
        }
      }

      if (this.localAvatar && this.localAvatar.userData && this.localAvatar.userData.animate) {
        const curPa = this.playerParachute;
        this.localAvatar.userData.animate(0, false, false, false, false, null, {
          parachuting: !!(curPa && curPa.active),
          chuteOpen: !!(curPa && curPa.deployed),
          chuteInflate: curPa ? (curPa.inflate || 0) : 0,
          paraSway: curPa ? Math.sin(curPa.swayPhase || 0) * 0.14 : 0,
          glideFwd: curPa ? (curPa.glideFwd || 0) : 0,
          glideSide: curPa ? (curPa.glideSide || 0) : 0
        });
      }
    } else if (this.onFoot && !this.playerDead && this._knockRagdoll && !this.ridingWithPeerId && !this.ridingPlanePeerId) {
      // #4/#5 NON-LETHAL TUMBLING RAGDOLL PHYSICS (Kicked or Run Over -> fly, bounce, tumble & recover!)
      const kr = this._knockRagdoll;
      kr.timer -= dt;
      kr.vy -= 19.5 * dt;
      this.playerFoot.x += kr.vx * dt;
      this.playerFoot.y += kr.vy * dt;
      this.playerFoot.z += kr.vz * dt;
      const seaLK = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const ghK = Math.max(seaLK - 0.1, this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, false).height);
      if (this.playerFoot.y <= ghK + 0.14) {
        this.playerFoot.y = ghK + 0.14;
        if (kr.vy < -2.6) {
          kr.vy = -kr.vy * 0.48; // Bouncier comedic ragdoll impact!
          kr.spinX += (Math.random() - 0.5) * 6.5;
          kr.spinZ += (Math.random() - 0.5) * 6.5;
          if (this.audio) this.audio.playImpact(0.28);
        } else {
          kr.vy = 0;
        }
        const fric = Math.exp(-3.6 * dt);
        kr.vx *= fric; kr.vz *= fric;
        kr.spinX *= fric; kr.spinZ *= fric;
      }
      kr.rotX += kr.spinX * dt;
      kr.rotZ += kr.spinZ * dt;
      const ragSpd = Math.hypot(kr.vx || 0, kr.vy || 0, kr.vz || 0);
      if (this.localAvatar) {
        this.localAvatar.visible = true;
        this.world.toLocal(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, this.localAvatar.position);
        this.localAvatar.rotation.set(kr.rotX, this.playerFoot.yaw || 0, kr.rotZ);
        if (this.localAvatar.userData && this.localAvatar.userData.animate) {
          this.localAvatar.userData.animate(0, false, false, false, false, null, { isDead: true, ragdollSpd: ragSpd });
        }
      }
      if (kr.timer <= 0) {
        this._knockRagdoll = null;
        this.playerFoot.y = ghK;
        if (this.localAvatar) this.localAvatar.rotation.set(0, this.playerFoot.yaw || 0, 0);
      }
    } else if (this.onFoot && !this.playerDead && !this.ridingWithPeerId && !this.ridingPlanePeerId && !this.timedWork && !modalOpen) {
      const moveF = (this.keys.KeyW || this.keys.ArrowUp ? 1 : 0) - (this.keys.KeyS || this.keys.ArrowDown ? 1 : 0);
      const moveS = (this.keys.KeyD || this.keys.ArrowRight ? 1 : 0) - (this.keys.KeyA || this.keys.ArrowLeft ? 1 : 0);
      const isMoving = Math.abs(moveF) > 0.05 || Math.abs(moveS) > 0.05;
      const wantSprint = !!(this.keys.ShiftLeft || this.keys.ShiftRight) && isMoving;
      if (wantSprint && this.footCrouching) this.footCrouching = false;
      const isCrouching = !wantSprint && !!(this.footCrouching || this.keys.ControlLeft);
      const homeSpdMult = this.getHomeSprintMult ? this.getHomeSprintMult() : 1.0;
      const spd = (isCrouching ? 2.15 : (wantSprint ? 7.6 : 4.2)) * homeSpdMult;

      if (this.playerFoot && this.playerFoot.slideRide) {
        const sr = this.playerFoot.slideRide;
        sr.t += dt / sr.dur;
        if (sr.t >= 1.0) {
          const last = sr.pts[sr.pts.length - 1];
          this.playerFoot.x = sr.originX + last.x;
          this.playerFoot.y = sr.originY + last.y;
          this.playerFoot.z = sr.originZ + last.z + (sr.isZipline ? 0 : 2.0);
          this.playerFoot.slideRide = null;
          this._footJumpVy = 0; this._footWasAirborne = false; this._footFallStartY = null;
          if (!sr.isZipline && this.particles && this.particles.spawnWaterSplash) {
            this.particles.spawnWaterSplash(this.playerFoot.x, this.playerFoot.y + 0.35, this.playerFoot.z, sr.splashCount || 26);
          }
          if (this.audio && this.audio.playImpact) this.audio.playImpact(sr.isZipline ? 0.16 : 0.32);
          this.homeBuffs = this.homeBuffs || {};
          this.homeBuffs.poolRefreshed = 480;
          this.ui.toast(sr.isZipline
            ? `🪂 LANDED on Floating Tiki Sandbar Island via 28m Sky-Zipline!`
            : `💦 SPLASHDOWN off ${sr.name}! (+14% Adrenaline Sprint for 8m)`);
        } else {
          const fIdx = sr.t * (sr.pts.length - 1);
          const i0 = Math.floor(fIdx), i1 = Math.min(sr.pts.length - 1, i0 + 1);
          const frac = fIdx - i0;
          const p0 = sr.pts[i0], p1 = sr.pts[i1];
          this.playerFoot.x = sr.originX + p0.x + (p1.x - p0.x) * frac;
          this.playerFoot.y = sr.originY + p0.y + (p1.y - p0.y) * frac;
          this.playerFoot.z = sr.originZ + p0.z + (p1.z - p0.z) * frac;
          this.playerFoot.yaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);
          if (!sr.isZipline) {
            sr.sprayCd = (sr.sprayCd || 0) - dt;
            if (sr.sprayCd <= 0 && this.particles && this.particles.spawnWaterSplash) {
              sr.sprayCd = 0.11;
              this.particles.spawnWaterSplash(this.playerFoot.x, this.playerFoot.y + 0.25, this.playerFoot.z, 3);
            }
          }
        }
      } else if (this.playerFoot && this.playerFoot.diveArc) {
        const da = this.playerFoot.diveArc;
        da.t += dt / da.dur;
        if (da.t >= 1.0) {
          this.playerFoot.x = da.ex; this.playerFoot.y = da.ey; this.playerFoot.z = da.ez;
          this.playerFoot.diveArc = null;
          this._footJumpVy = 0; this._footWasAirborne = false; this._footFallStartY = null;
          const sc = (da.diveHeight || 12) >= 15 ? 36 : 24;
          if (this.particles && this.particles.spawnWaterSplash) {
            this.particles.spawnWaterSplash(da.ex, da.ey + 0.45, da.ez, sc);
          }
          if (this.audio && this.audio.playImpact) this.audio.playImpact(0.38);
          this.homeBuffs = this.homeBuffs || {};
          this.homeBuffs.poolRefreshed = 480;
          this.ui.toast(`💦 10/10 OLYMPIC ${da.diveHeight || 16}m MEGA CANNONBALL SPLASH! (+14% Sprint & Refreshed!)`);
        } else {
          const u = da.t;
          this.playerFoot.x = da.sx + (da.ex - da.sx) * u;
          this.playerFoot.z = da.sz + (da.ez - da.sz) * u;
          this.playerFoot.y = da.sy * (1 - u * u) + da.ey * (u * u) + Math.sin(u * Math.PI) * 2.8;
          this.playerFoot.yaw = Math.atan2(da.ex - da.sx, da.ez - da.sz);
        }
      } else if (this.playerFoot && this.playerFoot.lazyTube) {
        if (isMoving || this.keys.Space) {
          this.playerFoot.lazyTube = null;
        } else {
          const lt = this.playerFoot.lazyTube;
          lt.ang += dt * 0.26;
          this.playerFoot.x = lt.cx + Math.cos(lt.ang) * lt.r;
          this.playerFoot.z = lt.cz + Math.sin(lt.ang) * lt.r;
          this.playerFoot.y = lt.y + Math.sin(lt.ang * 4) * 0.05;
          this.playerFoot.yaw = Math.atan2(-Math.sin(lt.ang), Math.cos(lt.ang));
          this.playerHp = Math.min(115, (this.playerHp || 100) + 5 * dt);
          lt.wakeCd = (lt.wakeCd || 0) - dt;
          if (lt.wakeCd <= 0 && this.particles && this.particles.spawnWaterSplash) {
            lt.wakeCd = 0.28;
            this.particles.spawnWaterSplash(this.playerFoot.x, this.playerFoot.y + 0.15, this.playerFoot.z, 3);
          }
        }
      } else if (this.playerFoot && this.playerFoot.sleeping) {
        if (isMoving || this.keys.Space) {
          this.playerFoot.sleeping = null;
        } else {
          this.playerFoot.x = this.playerFoot.sleeping.x;
          this.playerFoot.y = this.playerFoot.sleeping.y;
          this.playerFoot.z = this.playerFoot.sleeping.z;
          this.playerFoot.yaw = this.playerFoot.sleeping.yaw;
        }
      } else if (this.playerFoot && this.playerFoot.seated) {
        if (isMoving || this.keys.Space) {
          this.playerFoot.seated = null;
        } else {
          this.playerFoot.x = this.playerFoot.seated.x;
          this.playerFoot.y = this.playerFoot.seated.y;
          this.playerFoot.z = this.playerFoot.seated.z;
          this.playerFoot.yaw = this.playerFoot.seated.yaw;
        }
      }

      if (this.playerFoot && (this.playerFoot.seated || this.playerFoot.sleeping || this.playerFoot.slideRide || this.playerFoot.diveArc || this.playerFoot.lazyTube)) {
        // Seated or riding water slide / high-dive — skip normal ground gravity & movement
      } else if (this.walkingOnBoat && this.boats) {
        // Walk freely in boat-local coordinates on a moving ship deck!
        const wb = this.walkingOnBoat;
        const b = wb.isRemote ? this.boats.remoteBoats.get(wb.ownerPeerId) : wb.boat;
        const maxBoatReach = (b && b.spec ? Math.max(25, (b.spec.len || 18) * 1.1) : 25);
        const distFromBoat = b ? Math.hypot((this.playerFoot.x || 0) - (b.gx || 0), (this.playerFoot.z || 0) - (b.gz || 0)) : Infinity;
        if (!b || b.sunk || !b.spec || !b.spec.walkBounds || distFromBoat > maxBoatReach) {
          this.walkingOnBoat = null;
          const seaLDeck = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
          const rawDeckH = this.world ? this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, false).height : seaLDeck;
          if (rawDeckH < seaLDeck - 1.5 && this.coastGuardRescueToNearestPort) {
            this.coastGuardRescueToNearestPort("Ship lost at sea");
          }
        } else {
          if (isMoving) {
            const camFwd = this._tmpCamFwd; this.camera.getWorldDirection(camFwd); camFwd.y = 0; camFwd.normalize();
            const camRight = this._tmpCamRight.set(-camFwd.z, 0, camFwd.x);
            const dir = camFwd.multiplyScalar(moveF).add(camRight.multiplyScalar(moveS)).normalize();
            // Rotate world movement into boat-local frame
            const c = Math.cos(-(b.yaw || 0)), s = Math.sin(-(b.yaw || 0));
            const dlx = dir.x * c + dir.z * s;
            const dlz = -dir.x * s + dir.z * c;
            const cl = this.boats.clampToWalkDeck(b, wb.lx + dlx * spd * dt, wb.lz + dlz * spd * dt);
            wb.lx = cl.x; wb.lz = cl.z;
            this.playerFoot.yaw = Math.atan2(dir.x, dir.z);
            this.playerFoot.walkPhase += dt * spd * 2.2;
          }
          const wPos = this.boats.boatLocalToWorld(b, wb.lx, b.spec.deckY + 0.06, wb.lz);
          this.playerFoot.x = wPos.x; this.playerFoot.y = wPos.y; this.playerFoot.z = wPos.z;
        }
      } else {
        if (isMoving) {
          const camFwd = this._tmpCamFwd; this.camera.getWorldDirection(camFwd); camFwd.y = 0; camFwd.normalize();
          const camRight = this._tmpCamRight.set(-camFwd.z, 0, camFwd.x);
          const dir = camFwd.multiplyScalar(moveF).add(camRight.multiplyScalar(moveS)).normalize();
          this.playerFoot.x += dir.x * spd * dt; this.playerFoot.z += dir.z * spd * dt;
        // v18.3 Solid Person-to-Car OBB Collision (never phase into your own car!)
        if (this.vehicle && this.vehicle.spec) {
          const spC = this.vehicle.spec;
          const dxC = this.playerFoot.x - this.vehicle.pos.x;
          const dzC = this.playerFoot.z - this.vehicle.pos.z;
          const fwdC = this._tmpVehFwd.set(0, 0, 1).applyQuaternion(this.vehicle.quat);
          const yawC = Math.atan2(fwdC.x, fwdC.z);
          const cC = Math.cos(-yawC), sC = Math.sin(-yawC);
          let lxC = dxC * cC + dzC * sC;
          let lzC = -dxC * sC + dzC * cC;
          const hW = (spC.bodyWidth || 2.0) * 0.5 + 0.38;
          const hL = (spC.bodyLen || 4.6) * 0.5 + 0.38;
          if (Math.abs(lxC) < hW && Math.abs(lzC) < hL) {
            const penX = hW - Math.abs(lxC), penZ = hL - Math.abs(lzC);
            if (penX < penZ) lxC = (lxC >= 0 ? hW : -hW);
            else lzC = (lzC >= 0 ? hL : -hL);
            const cB = Math.cos(yawC), sB = Math.sin(yawC);
            this.playerFoot.x = this.vehicle.pos.x + lxC * cB + lzC * sB;
            this.playerFoot.z = this.vehicle.pos.z - lxC * sB + lzC * cB;
          }
        }
        // v22 Solid On-Foot Building Wall Collision (enables enterable Garages, Motels & Mahiba Mall!)
        if (this.world && this.world.getNearbyBuildingColliders) {
          const bCols = this.world.getNearbyBuildingColliders(this.playerFoot.x, this.playerFoot.z);
          const fRad = 0.42;
          const fHead = isCrouching ? 1.12 : 1.75;
          for (let bi = 0; bi < bCols.length; bi++) {
            const b = bCols[bi];
            if (this.playerFoot.y > b.yMax || this.playerFoot.y + fHead < b.yMin) continue;
            const cx = Math.max(b.minX, Math.min(b.maxX, this.playerFoot.x));
            const cz = Math.max(b.minZ, Math.min(b.maxZ, this.playerFoot.z));
            const dx = this.playerFoot.x - cx, dz = this.playerFoot.z - cz;
            const d2 = dx * dx + dz * dz;
            if (d2 < fRad * fRad) {
              if (d2 > 0.00001) {
                const d = Math.sqrt(d2);
                this.playerFoot.x += (dx / d) * (fRad - d);
                this.playerFoot.z += (dz / d) * (fRad - d);
              } else {
                const penL = Math.abs(this.playerFoot.x - b.minX);
                const penR = Math.abs(b.maxX - this.playerFoot.x);
                const penN = Math.abs(this.playerFoot.z - b.minZ);
                const penS = Math.abs(b.maxZ - this.playerFoot.z);
                const m = Math.min(penL, penR, penN, penS);
                if (m === penL) this.playerFoot.x = b.minX - fRad;
                else if (m === penR) this.playerFoot.x = b.maxX + fRad;
                else if (m === penN) this.playerFoot.z = b.minZ - fRad;
                else this.playerFoot.z = b.maxZ + fRad;
              }
            }
          }
        }
        if (this.housingDistrict) this.housingDistrict.resolveWallCollision(this.playerFoot);
          this.playerFoot.yaw = Math.atan2(dir.x, dir.z); this.playerFoot.walkPhase += dt * spd * 2.2;
        }
        // Prevent on-foot player from ever entering settlement centerpieces (even during knockback or corner slides)
        if (this.world && this.world.townCenterColliders && this.world.townCenterColliders.length > 0) {
          const centers = this.world.townCenterColliders;
          const pRad = 0.55;
          for (let ci = 0; ci < centers.length; ci++) {
            const cc = centers[ci];
            const dx = this.playerFoot.x - cc.x;
            const dz = this.playerFoot.z - cc.z;
            const minD = cc.r + pRad;
            const d2 = dx * dx + dz * dz;
            if (d2 < minD * minD) {
              const d = Math.sqrt(d2);
              if (d > 0.001) {
                this.playerFoot.x = cc.x + (dx / d) * minD;
                this.playerFoot.z = cc.z + (dz / d) * minD;
              } else {
                this.playerFoot.z = cc.z + minD;
              }
            }
          }
        }
        const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
        if (this._footKnock) {
          const fk = this._footKnock;
          this.playerFoot.x += fk.vx * dt;
          this.playerFoot.z += fk.vz * dt;
          fk.yOff += fk.vy * dt;
          fk.vy -= 22.0 * dt;
          const damp = Math.exp(-3.2 * dt);
          fk.vx *= damp; fk.vz *= damp;
          if (fk.yOff <= 0) {
            fk.yOff = 0; fk.vy = 0;
            if (Math.hypot(fk.vx, fk.vz) < 0.25) this._footKnock = null;
          }
        }
        const refFootY = (this.playerFoot.y !== undefined ? this.playerFoot.y + 1.55 : Infinity);
        let groundF = Math.max(seaL - 0.35, this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, true, refFootY).height);
        if (this.housingDistrict) {
          const curYPre = (this.playerFoot.y !== undefined ? this.playerFoot.y : groundF);
          const hFloor = this.housingDistrict.getFloorHeightAt(this.playerFoot.x, this.playerFoot.z, curYPre);
          if (hFloor !== null && hFloor > groundF) groundF = hFloor;
        }
        // v20.0 REAL ON-FOOT CLIFF GRAVITY & FALL DAMAGE (No teleport-snapping down cliffs!)
        const curY = (this.playerFoot.y !== undefined ? this.playerFoot.y : groundF);
        if (this._footJumpVy > 0 || curY > groundF + 0.55) {
          if (!this._footWasAirborne) {
            this._footWasAirborne = true;
            this._footFallStartY = curY;
          }
          if (curY > (this._footFallStartY || curY)) this._footFallStartY = curY;
          this._footJumpVy -= 20.5 * dt;
          const nextY = curY + this._footJumpVy * dt;
          if (nextY <= groundF) {
            const fallDrop = (this._footFallStartY !== null) ? (this._footFallStartY - groundF) : 0;
            this.playerFoot.y = groundF;
            this._footJumpY = 0;
            this._footJumpVy = 0;
            this._footWasAirborne = false;
            this._footFallStartY = null;
            if (fallDrop > 4.6 && groundF > seaL + 0.1) {
              const fallDmg = Math.round((fallDrop - 4.0) * 14);
              this.damageLocalPlayer(fallDmg, `${Math.round(fallDrop)}m Cliff Fall`);
            }
          } else {
            this.playerFoot.y = nextY;
            this._footJumpY = Math.max(0, nextY - groundF);
          }
        } else {
          this.playerFoot.y = groundF + (this._footKnock ? this._footKnock.yOff : 0);
          this._footJumpY = 0;
          this._footJumpVy = 0;
          this._footWasAirborne = false;
          this._footFallStartY = null;
        }
      }
      if (this.playerFoot.repairingTimer > 0) this.playerFoot.repairingTimer -= dt;
      if (this.playerFoot.cookingTimer > 0) this.playerFoot.cookingTimer = Math.max(0, this.playerFoot.cookingTimer - dt);
      // Live vertical gun & flashlight pitch tracking!
      const tgtPitch = (this.equippedWeaponId || this.flashlightOn) ? Math.max(-1.05, Math.min(1.15, -this.camOrbitPitch)) : 0;
      this.footAimPitch += (tgtPitch - this.footAimPitch) * Math.min(1, dt * 18);
      if ((this.equippedWeaponId && (this.footAiming || !isMoving)) || (this.flashlightOn && !isMoving)) this.playerFoot.yaw = this.camOrbitYaw;
      const isSprinting = !!(this.keys.ShiftLeft || this.keys.ShiftRight) && isMoving;
      const locReloadFrac = (this._gunReloadTimer > 0 && this._gunReloadTotal > 0) ? Math.max(0, Math.min(1, 1 - this._gunReloadTimer / this._gunReloadTotal)) : 0;
      const locBoltFrac = (this._gunBoltTimer > 0 && this._gunBoltTotal > 0) ? Math.max(0, Math.min(1, 1 - this._gunBoltTimer / this._gunBoltTotal)) : 0;
      this.localAvatar.userData.animate(
        this.playerFoot.walkPhase,
        isMoving,
        !!this.playerFoot.carryingCrate,
        this.playerFoot.repairingTimer > 0,
        isSprinting,
        this.equippedWeaponId,
        {
          dt,
          reloadFrac: locReloadFrac,
          boltFrac: locBoltFrac,
          isAiming: this.footAiming,
          aimPitch: this.footAimPitch,
          isJumping: this._footJumpY > 0.08,
          isCrouching,
          isSitting: !!(this.playerFoot.seated || this.playerFoot.lazyTube),
          isSleeping: !!this.playerFoot.sleeping,
          isCooking: (this.playerFoot.cookingTimer || 0) > 0,
          emote: (this.onFootEmoteTimer > 0 ? this.onFootEmote : null),
          emoteTimer: this.onFootEmoteTimer || 0,
          hasArmor: (this.playerArmor || 0) > 0,
          armorTier: this.playerArmorTier || null,
          flashlightOn: !!this.flashlightOn
        }
      );
    }

    // Dynamic 3D Player Handheld Flashlight SpotLight (pre-allocated at boot; intensity-only toggle = ZERO shader recompiles!)
    if (this._flashlightSpot) {
      const flActive = !!(this.onFoot && this.flashlightOn && !this.ridingWithPeerId && !activePlaneNow && !(this.boats && this.boats.activeBoat));
      if (flActive && this.playerFoot) {
        const yaw = this.camOrbitYaw !== undefined ? this.camOrbitYaw : (this.playerFoot.yaw || 0);
        const pitch = Math.max(-1.1, Math.min(1.1, -(this.camOrbitPitch || 0)));
        const cosP = Math.cos(pitch);
        const dirX = Math.sin(yaw) * cosP;
        const dirY = Math.sin(pitch);
        const dirZ = Math.cos(yaw) * cosP;
        const rightX = -Math.cos(yaw);
        const rightZ = Math.sin(yaw);
        const lx = this.playerFoot.x - this.world.originX + rightX * 0.26 + dirX * 0.35;
        const ly = this.playerFoot.y + 1.38;
        const lz = this.playerFoot.z - this.world.originZ + rightZ * 0.26 + dirZ * 0.35;
        this._flashlightSpot.position.set(lx, ly, lz);
        this._flashlightTarget.position.set(lx + dirX * 24, ly + dirY * 24, lz + dirZ * 24);
        this._flashlightSpot.intensity = 3.8;
      } else if (this._flashlightSpot.intensity !== 0) {
        this._flashlightSpot.intensity = 0;
      }
    }

    // Dynamic Pooled Night Lighting for Settlements & Zolotoy City (pre-allocated 1-2 lights; intensity-only = ZERO shader recompiles!)
    if (this._cityNightLightPool && this._cityNightLightPool.length > 0 && this.world && this.world.settlementLightAnchors && this.world.settlementLightAnchors.length > 0) {
      const poolLen = this._cityNightLightPool.length;
      const tod = this.weather ? (this.weather.timeOfDay || 12) : 12;
      let nightFactor = 0;
      if (tod >= 19.0 || tod <= 5.4) nightFactor = 1.0;
      else if (tod > 17.4 && tod < 19.0) nightFactor = (tod - 17.4) / 1.6;
      else if (tod > 5.4 && tod < 7.0) nightFactor = (7.0 - tod) / 1.6;

      if (nightFactor > 0.01) {
        const apN = this.planes && this.planes.activePlane;
        const abN = this.boats && this.boats.activeBoat;
        const fx = apN ? apN.gx : (abN ? abN.gx : (this.onFoot && this.playerFoot ? this.playerFoot.x : this.vehicle.pos.x));
        const fz = apN ? apN.gz : (abN ? abN.gz : (this.onFoot && this.playerFoot ? this.playerFoot.z : this.vehicle.pos.z));
        const anchors = this.world.settlementLightAnchors;
        const maxR2 = 240 * 240;
        const topA = this._nightTopA || (this._nightTopA = new Array(poolLen));
        const topD = this._nightTopD || (this._nightTopD = new Float64Array(poolLen));
        let topCnt = 0;
        for (let i = 0; i < anchors.length; i++) {
          const a = anchors[i];
          const dx = a.x - fx, dz = a.z - fz;
          const d2 = dx * dx + dz * dz;
          if (d2 > maxR2) continue;
          if (topCnt < poolLen || d2 < topD[poolLen - 1]) {
            let pos = topCnt < poolLen ? topCnt++ : poolLen - 1;
            while (pos > 0 && d2 < topD[pos - 1]) {
              topD[pos] = topD[pos - 1];
              topA[pos] = topA[pos - 1];
              pos--;
            }
            topD[pos] = d2;
            topA[pos] = a;
          }
        }
        const ox = this.world.originX, oz = this.world.originZ;
        for (let li = 0; li < poolLen; li++) {
          const pl = this._cityNightLightPool[li];
          if (li < topCnt) {
            const a = topA[li], d2 = topD[li];
            const fade = Math.max(0, Math.min(1, (240 - Math.sqrt(d2)) / 55));
            pl.position.set(a.x - ox, a.y, a.z - oz);
            pl.color.setHex(a.color || 0xffd28a);
            pl.distance = a.distance || 90;
            pl.intensity = (a.intensity || 2.8) * nightFactor * fade;
          } else if (pl.intensity !== 0) {
            pl.intensity = 0;
          }
        }
      } else {
        for (let li = 0; li < poolLen; li++) {
          const pl = this._cityNightLightPool[li];
          if (pl.intensity !== 0) pl.intensity = 0;
        }
      }
    }

    // Step local AND remote planes FIRST so passenger lock, focusGx/Gy/Gz, chunks & camera have ZERO 1-frame lag/rubberbanding!
    let _syncedFlyList = null;
    if (this.planes) {
      let planeIn = null;
      if (activePlaneNow) {
        if (modalOpen) {
          planeIn = { thrUp: false, thrDown: false, roll: 0, pitch: 0, yaw: 0, brake: false, autopilotHold: true };
        } else {
          let kbRoll  = (this.keys.ArrowRight ? 1 : 0) - (this.keys.ArrowLeft ? 1 : 0);
          let kbPitch = (this.keys.ArrowDown ? -1 : 0) + (this.keys.ArrowUp ? 1 : 0);
          let kbYaw   = (this.keys.KeyA ? 1 : 0) - (this.keys.KeyD ? 1 : 0);
          let mRoll = 0, mPitch = 0, mYaw = 0;
          const freeLookHeld = !!(this.keys.AltLeft || this.keys.AltRight);
          this._planeFreeLook = freeLookHeld;

          // [2] War Thunder Mouse-Aim Instructor (lift-vector roll & pull + Hold [Alt] Free-Look + A/D defensive roll!)
          if (this.planeControlMode === 2 && this.camera) {
            const isHeli = !!(activePlaneNow.spec && activePlaneNow.spec.isHelicopter);
            if (!isHeli && (this.keys.KeyA || this.keys.KeyD)) {
              // Left-hand A/D roll override for War Thunder defensive rolling scissors!
              kbRoll = (this.keys.KeyD ? 1 : 0) - (this.keys.KeyA ? 1 : 0);
              kbYaw = 0;
            }
            if (!this._mAimV1) {
              this._mAimV1 = new THREE.Vector3();
              this._mAimV2 = new THREE.Vector3();
              this._mAimQ  = new THREE.Quaternion();
            }
            if (!freeLookHeld && (this.pointerLocked || this.isDraggingMouse)) {
              if (this.planeCamMode === 1) {
                this._mAimV1.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
              } else {
                // Use horizon-aligned aim ray (without chase-cam +0.16 rad elevated look-down bias!)
                const aimYawW = (this._lastSmoothPlaneYaw || 0) + (this.camOrbitYaw || 0);
                const curFwdY = this._planeChaseFwd ? this._planeChaseFwd.y : 0;
                const aimPitW = Math.max(-1.35, Math.min(1.35, Math.asin(Math.max(-0.92, Math.min(0.92, curFwdY))) - (this.camOrbitPitch || 0)));
                const cpW = Math.cos(aimPitW);
                this._mAimV1.set(Math.sin(aimYawW) * cpW, Math.sin(aimPitW), Math.cos(aimYawW) * cpW).normalize();
              }
              this._mAimQ.copy(activePlaneNow.quat).invert();
              this._mAimV1.applyQuaternion(this._mAimQ).normalize();
              const errYaw   = Math.atan2(this._mAimV1.x, Math.max(0.15, this._mAimV1.z));
              const errPitch = Math.atan2(this._mAimV1.y, Math.max(0.15, Math.hypot(this._mAimV1.x, this._mAimV1.z)));
              const glocMult = (activePlaneNow.pilotGStamina !== undefined && activePlaneNow.pilotGStamina <= 0.08) ? 0.30 : 1.0;
              if (isHeli) {
                mYaw   = Math.max(-1, Math.min(1, errYaw * 1.8));
                mPitch = Math.max(-1, Math.min(1, -errPitch * 1.5));
                mRoll  = Math.max(-1, Math.min(1, -errYaw * 0.55));
              } else {
                // Smooth closed-loop bank-angle Instructor: auto-levels wings when aiming straight!
                this._mAimV2.set(0, 1, 0).applyQuaternion(this._mAimQ);
                const curBank = Math.atan2(this._mAimV2.x, this._mAimV2.y);
                const yawDead = Math.abs(errYaw) < 0.025 ? 0 : errYaw;
                const pitDead = Math.abs(errPitch) < 0.020 ? 0 : errPitch;
                const desiredBank = Math.max(-1.25, Math.min(1.25, -yawDead * 2.1));
                let bankErr = desiredBank - curBank;
                while (bankErr > Math.PI) bankErr -= Math.PI * 2;
                while (bankErr < -Math.PI) bankErr += Math.PI * 2;
                mRoll  = Math.max(-1, Math.min(1, bankErr * 1.75)) * glocMult;
                mPitch = Math.max(-1, Math.min(1, -pitDead * 2.05)) * glocMult;
                mYaw   = Math.max(-0.28, Math.min(0.28, yawDead * 0.42)) * glocMult;
              }
              const decay = Math.exp(-dt * 1.35);
              this.camOrbitYaw *= decay;
              this.camOrbitPitch *= decay;
            } else if (!freeLookHeld) {
              // Free-cursor War Thunder Instructor: generous center deadzone auto-levels wings so you can fly dead straight!
              const nx = this._mouseNdcX || 0;
              const ny = this._mouseNdcY || 0;
              const dz = 0.075;
              const ax = Math.abs(nx) > dz ? (nx - Math.sign(nx) * dz) / (1 - dz) : 0;
              const ay = Math.abs(ny) > dz ? (ny - Math.sign(ny) * dz) / (1 - dz) : 0;
              const sx = Math.sign(ax) * Math.pow(Math.min(1, Math.abs(ax)), 1.55);
              const sy = Math.sign(ay) * Math.pow(Math.min(1, Math.abs(ay)), 1.55);
              if (isHeli) {
                mYaw   = Math.max(-1, Math.min(1, -sx * 0.95));
                mPitch = Math.max(-1, Math.min(1,  sy * 0.85));
                mRoll  = Math.max(-1, Math.min(1,  sx * 0.45));
              } else {
                // Closed-loop bank-angle control: center cursor auto-levels wings, off-center holds proportional bank!
                this._mAimQ.copy(activePlaneNow.quat).invert();
                this._mAimV2.set(0, 1, 0).applyQuaternion(this._mAimQ);
                const curBank = Math.atan2(this._mAimV2.x, this._mAimV2.y);
                const desiredBank = sx * 1.28; // max ~73 deg bank
                let bankErr = desiredBank - curBank;
                while (bankErr > Math.PI) bankErr -= Math.PI * 2;
                while (bankErr < -Math.PI) bankErr += Math.PI * 2;
                mRoll  = Math.max(-1, Math.min(1, bankErr * 1.85));
                mPitch = Math.max(-1, Math.min(1, sy * 0.92 - Math.abs(sx) * 0.22));
                mYaw   = Math.max(-0.26, Math.min(0.26, -sx * 0.24));
              }
            }
          }

          planeIn = {
            thrUp: !!this.keys.KeyW,
            thrDown: !!this.keys.KeyS,
            roll:  kbRoll  !== 0 ? kbRoll  : mRoll,
            pitch: kbPitch !== 0 ? kbPitch : mPitch,
            yaw:   kbYaw   !== 0 ? kbYaw   : mYaw,
            brake: !!this.keys.Space,
            autopilotHold: false
          };
        }
      }
      if (activePlaneNow && this.planes.setPlaneXray) {
        this.planes.setPlaneXray(activePlaneNow, !modalOpen && !!this.keys.KeyX);
      }
      this.planes.update(dt, planeIn, this);
      _syncedFlyList = this.planes.syncRemotePlanes(this.network.remotePlayers, dt, this);
      if (activePlaneNow && this._planeCannonHeld && !modalOpen && (activePlaneNow.weaponMode || "CANNON") === "CANNON") {
        this.planes.fireCannon(activePlaneNow, this);
      }
      if (this.audio && this.audio.updatePlaneEngine) {
        this.audio.updatePlaneEngine(this.planes.activePlane, this.planeCamMode, dt);
      }
    }

    let ridingPeer = this.ridingWithPeerId ? this.network.remotePlayers.get(this.ridingWithPeerId) : null;
    if (this.ridingWithPeerId && !ridingPeer) { this.ridingWithPeerId = null; this.onFoot = true; this.localAvatar.visible = true; }
    if (ridingPeer) { this.playerFoot.x = ridingPeer.gx; this.playerFoot.y = ridingPeer.gy; this.playerFoot.z = ridingPeer.gz; }
    let ridingPlaneEntry = (this.ridingPlanePeerId && this.planes) ? this.planes.remotePlanes.get(this.ridingPlanePeerId) : null;
    if (this.ridingPlanePeerId && !ridingPlaneEntry) {
      this.ridingPlanePeerId = null;
      this.passengerPlaneCamMode = 0;
      const gyDrop = Math.max(KK.SEA_LEVEL || -32, this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, false).height);
      if (this.playerFoot.y - gyDrop > 8.0) {
        this._startParachuteJump(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, 0, -1.5, 0, this.playerFoot.yaw || 0, "🪂 Pilot left aircraft — parachute auto-deploying!");
      } else {
        this.onFoot = true;
        this.playerFoot.y = gyDrop;
        if (this.localAvatar) this.localAvatar.visible = true;
        this.ui.toast("🚶 Pilot disembarked — stepped safely onto the ground.");
      }
    }
    if (ridingPlaneEntry) {
      this.playerFoot.x = ridingPlaneEntry.gx;
      this.playerFoot.y = ridingPlaneEntry.gy;
      this.playerFoot.z = ridingPlaneEntry.gz;
      this.playerFoot.yaw = ridingPlaneEntry.yaw || 0;
    }
    const postPlaneNow = this.planes ? this.planes.activePlane : null;
    let focusGx = postPlaneNow ? postPlaneNow.gx : (ridingPlaneEntry ? ridingPlaneEntry.gx : (activeBoatNow ? activeBoatNow.gx : (ridingPeer ? ridingPeer.gx : (this.onFoot ? this.playerFoot.x : this.vehicle.pos.x))));
    let focusGz = postPlaneNow ? postPlaneNow.gz : (ridingPlaneEntry ? ridingPlaneEntry.gz : (activeBoatNow ? activeBoatNow.gz : (ridingPeer ? ridingPeer.gz : (this.onFoot ? this.playerFoot.z : this.vehicle.pos.z))));
    let focusGy = postPlaneNow ? postPlaneNow.gy : (ridingPlaneEntry ? ridingPlaneEntry.gy : (activeBoatNow ? (activeBoatNow.gy + (activeBoatNow.spec.deckY || 2.0)) : (ridingPeer ? ridingPeer.gy : (this.onFoot ? this.playerFoot.y : this.vehicle.pos.y))));
    const hEff = (this.hazards && this.hazards.getHurricaneEffectAt) ? this.hazards.getHurricaneEffectAt(focusGx, focusGz) : null;
    const seaDread = (this.oceanCryptids && this.oceanCryptids.seaDreadLevel) || 0;
    const shift = this.world.checkFloatingOrigin(focusGx, focusGz);
    if (shift) {
      this.camPosSmooth.x += shift.dx; this.camPosSmooth.z += shift.dz;
      if (postPlaneNow && postPlaneNow.mesh) this.world.toLocal(postPlaneNow.gx, postPlaneNow.gy, postPlaneNow.gz, postPlaneNow.mesh.position);
      if (this.planes && this.planes.syncContrailsOriginShift) this.planes.syncContrailsOriginShift(shift.dx, shift.dz);
      if (this.renderer && this.renderer.shadowMap && this.renderer.shadowMap.enabled) {
        this.renderer.shadowMap.needsUpdate = true;
      }
    }
    const focusVx = postPlaneNow ? postPlaneNow.vx : (ridingPlaneEntry ? ridingPlaneEntry.vx : (activeBoatNow ? activeBoatNow.vx : (this.onFoot ? 0 : this.vehicle.vel.x)));
    const focusVz = postPlaneNow ? postPlaneNow.vz : (ridingPlaneEntry ? ridingPlaneEntry.vz : (activeBoatNow ? activeBoatNow.vz : (this.onFoot ? 0 : this.vehicle.vel.z)));
    const inAviationNow = !!(postPlaneNow || ridingPlaneEntry);
    const desiredFar = inAviationNow
      ? (this._presetAirFar || (KK.LOW_END_LOD ? 7500 : 14500))
      : (this._presetGroundFar || (KK.LOW_END_LOD ? 2000 : 4800));
    // Keep camera.near ultra-tight (0.06m) in 1st-person cockpit cam so steering wheel & dash NEVER clip!
    const desiredNear = inAviationNow ? (this.planeCamMode === 1 ? 0.08 : 0.5) : (this.camMode === 3 ? 0.06 : (this.camMode === 2 ? 0.22 : 0.38));
    if (Math.abs(this.camera.far - desiredFar) > 100 || Math.abs(this.camera.near - desiredNear) > 0.05) {
      this.camera.near = desiredNear;
      this.camera.far = desiredFar;
      this.camera.updateProjectionMatrix();
    }
    const _tWorld0 = _rec ? performance.now() : 0;
    this.world.updateChunks(focusGx, focusGz, false, focusVx, focusVz, inAviationNow);
    if (this.progression) this.progression.update(dt, focusGx, focusGz);
    if (this.world && this.world.updateMegaBridgeStream) this.world.updateMegaBridgeStream(focusGx, focusGz);
    if (this.world && this.world.updateZolotoyCity) this.world.updateZolotoyCity(dt, this.vehicle, this.audio, horn, !!(this.weather && this.weather.isNight), focusGx, focusGz, inAviationNow);
    this._updateMegaBridgeGhost(dt);
    if (_rec) _rec.markStage("world_chunks_city", performance.now() - _tWorld0);

    if (this.vehicle._hitClosedRampFlag) {
      this.vehicle._hitClosedRampFlag = false;
      if (this.audio) this.audio.playImpact(0.85);
      this.ui.toast("💥 RAMP IS CLOSED! Press [U] at the helm to lower the ramp before driving off!", true);
    }
    this.world.updateFallingTrees(dt);
    if (this._winchPullNetCd > 0) this._winchPullNetCd = Math.max(0, this._winchPullNetCd - dt);
    if (this.entities && this.entities.updateWinchLine) {
      this.entities.updateWinchLine(this.vehicle, this.network.remotePlayers);
      if (this.entities.updateRemoteWinches) this.entities.updateRemoteWinches(this.vehicle, this.network.peerId, this.network.remotePlayers);
    }
    if (this.boats) {
      let boatIn = (this.boats.activeBoat && !this.ui.activeModal && !(this.startMenu && this.startMenu.isOpen)) ? {
        throttle: (this.keys.KeyW || this.keys.ArrowUp) ? 1 : 0,
        brake: (this.keys.KeyS || this.keys.ArrowDown) ? 1 : 0,
        steer: (this.keys.KeyA || this.keys.ArrowLeft ? 1 : 0) - (this.keys.KeyD || this.keys.ArrowRight ? 1 : 0),
        boost: !!(this.keys.ShiftLeft || this.keys.ShiftRight)
      } : null;
      // v18.3 HANDS-OFF SHIP AUTOPILOT CRUISE: Handled per-boat inside boats.update() even when unpiloted!
      if (this.boats.activeBoat) {
        this.boatCruiseOn = !!this.boats.activeBoat.cruiseOn;
        if (this.boats.activeBoat.cruiseKmh) this.boatCruiseKmh = this.boats.activeBoat.cruiseKmh;
        if (this.boats.setBoatXray) {
          this.boats.setBoatXray(this.boats.activeBoat, !modalOpen && !!this.keys.KeyX);
        }
        if (this.mouseFireHeld && !modalOpen && this.boats.activeBoat.spec && this.boats.activeBoat.spec.armed && this.boats.fireBoatWeapon) {
          if (!this._boatAimVec) this._boatAimVec = new THREE.Vector3();
          this.camera.getWorldDirection(this._boatAimVec);
          this.boats.fireBoatWeapon(this.boats.activeBoat, this._boatAimVec, this);
        }
      } else {
        this.boatCruiseOn = false;
        if (this.boats.setBoatXray && this.boats.spawnedBoats) {
          for (let bi = 0; bi < this.boats.spawnedBoats.length; bi++) {
            if (this.boats.spawnedBoats[bi].xrayOn) this.boats.setBoatXray(this.boats.spawnedBoats[bi], false);
          }
        }
      }
      this.boats.update(dt, boatIn, this.vehicle, this.particles, this.audio, this.ui, this.network.remotePlayers, this.network.peerId, {
        hurricaneEffect: hEff,
        seaDread,
        weather: this.weather ? this.weather.weather : "clear"
      });
      if (this.boats.activeBoat) {
        const abPost = this.boats.activeBoat;
        focusGx = abPost.gx;
        focusGz = abPost.gz;
        focusGy = abPost.gy + (abPost.spec.deckY || 2.0);
      }
      if (this.boats.updateRemoteBoats) this.boats.updateRemoteBoats(dt, this.network.remotePlayers, this.particles);
      // Weld local car onto remote friend's boat deck at 60 FPS!
      if (this.remoteBoatMount) {
        const rb = this.boats.remoteBoats.get(this.remoteBoatMount.ownerPeerId);
        if (rb) {
          const wP = this.boats.boatLocalToWorld(rb, this.remoteBoatMount.bx, this.remoteBoatMount.deckY + 0.06, this.remoteBoatMount.bz);
          this.vehicle.pos.copy(wP);
          this.vehicle.vel.set(rb.vx || 0, 0, rb.vz || 0);
          this.vehicle.angVel.set(0, 0, 0);
          this.vehicle.quat.setFromEuler(this._tmpEuler.set(rb.pitch || 0, rb.yaw || 0, rb.roll || 0, "YXZ"));
          this.vehicle.inWaterDepth = 0; this.vehicle.hydrolocked = false;
        } else {
          this.remoteBoatMount = null;
        }
      }
      // Update dedicated Marine Audio & mute parked car engine when piloting!
      if (this.audio && this.audio.updateBoatAudio) {
        this.audio.updateBoatAudio(activeBoatNow, boatIn ? (boatIn.throttle - boatIn.brake) : 0, boatIn ? boatIn.boost : false);
      }
    }
    if (this.world.updateTram) this.world.updateTram(dt, this.vehicle, this.audio);

    // Note: Ostrov Pepel-140 / Unit-4 radiation is handled by the unified Radiation System in world.updatePepelBastions()
    // Kholodnyy Arctic Peak bitter cold soak when engine is OFF!
    if (this.vehicle.pos.x < -55000 && this.vehicle.pos.z < -58000 && !this.vehicle.engineRunning) {
      this.vehicle.coolantTemp = Math.max(5, this.vehicle.coolantTemp - dt * 2.2);
    }
    this.world.updateFallingFences(dt);
    this.world.updateSettlements(dt, this.weather.isNight);
    if (this.trailer && this.trailerRig) {
      const vehInPlane = !!(this.planes && (this.planes.activePlane || (this.planes.spawnedPlanes && this.planes.spawnedPlanes.some((p) => p && p.loadedLocalVehicle))));
      if (vehInPlane && this.trailer.hitched) {
        this.trailer.hitched = false;
      }
      this.trailer.step(dt, this.vehicle, this.world);
      this.world.toLocal(this.trailer.pos.x, this.trailer.pos.y, this.trailer.pos.z, this.trailerRig.root.position);
      this.trailerRig.root.rotation.set(this.trailer.pitch, this.trailer.yaw, this.trailer.roll, "YXZ");
      this.trailerRig.updateVisuals(this.trailer.spinAngle, !!(this.trailer.hitched && this.vehicle.braking));
    }
    this.particles.update(dt);

    const _actPln = this.planes && this.planes.activePlane;
    const _actBt  = this.boats && this.boats.activeBoat;
    let _vehVis = true;
    if (_actPln) {
      const _dvx = this.vehicle.pos.x - _actPln.gx, _dvz = this.vehicle.pos.z - _actPln.gz;
      if (_dvx * _dvx + _dvz * _dvz > 900 * 900) _vehVis = false;
    } else if (_actBt) {
      const _dvx = this.vehicle.pos.x - _actBt.gx, _dvz = this.vehicle.pos.z - _actBt.gz;
      if (_dvx * _dvx + _dvz * _dvz > 900 * 900) _vehVis = false;
    }
    if (this.vehicleRig.root.visible !== _vehVis) this.vehicleRig.root.visible = _vehVis;
    if (_vehVis) {
      this.world.toLocal(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, this.vehicleRig.root.position);
      this.vehicleRig.root.quaternion.copy(this.vehicle.quat);
      this.vehicleRig.root.updateMatrixWorld(true);
    }
    const engHp = KK.getEngineOverallHealth(this.vehicle.vState);
    const smokeLvl = this.vehicle.vState.burnedOut ? 1.0 : Math.max(0, (this.vehicle.coolantTemp - 112) / 18, this.vehicle.engineRunning ? ((38 - engHp) / 38) : 0);
    if (KK.RaceTimer) KK.RaceTimer.update(this, dt);
    if (!this.onFoot && !(this.boats && this.boats.activeBoat)) {
      if (this.audio && this.audio.updateTireSlip) {
        const slipVal = Math.max(this.vehicle.driftIntensity || 0, (this.vehicle.braking && this.vehicle.speedKmh > 35) ? 0.55 : 0);
        this.audio.updateTireSlip(slipVal, this.vehicle.speedKmh || 0, this.vehicle.currentSurface || "tarmac");
      }
    } else if (this.audio && this.audio.updateTireSlip) {
      this.audio.updateTireSlip(0, 0, "tarmac");
    }

    this._odoSaveAccum = (this._odoSaveAccum || 0) + dt;
    if (this._odoSaveAccum >= 10.0) {
      this._odoSaveAccum = 0;
      this._saveProgress(false);
    }

    this._updateTutorial(dt);
    // v18.3 Armor Viewer tooltip, T-72 Cosmonaut turret launch, 3.5s blow-out flame jet & subtle turret whine!
    if (this.armorViewerActive) this._updateArmorViewerTooltip();
    if (this.lwrAlertTimer > 0) {
      this.lwrAlertTimer = Math.max(0, this.lwrAlertTimer - dt);
      const lwrEl = this._elLwrBanner || (this._elLwrBanner = document.getElementById("lwr-fcs-banner"));
      if (lwrEl) {
        const lwrTxt = `🚨 LASER WARNING RECEIVER — LOCK DETECTED AT ${this.lwrAlertBearing}! POP SMOKE [G]!`;
        if (this._lastLwrTxt !== lwrTxt) { this._lastLwrTxt = lwrTxt; lwrEl.textContent = lwrTxt; }
        lwrEl.classList.toggle("hidden", this.lwrAlertTimer <= 0);
      }
    }
    if (this._updateTankCatastrophicFx) this._updateTankCatastrophicFx(dt);
    if (this.turretPopActive) {
      this.turretPopX += (this.turretPopVx || 0) * dt;
      this.turretPopY += this.turretPopVy * dt;
      this.turretPopZ += (this.turretPopVz || 0) * dt;
      this.turretPopVy -= 24.0 * dt;
      this.turretPopPitch += (this.turretPopSpinX || 2.1) * dt;
      this.turretPopRoll += (this.turretPopSpinZ || 1.7) * dt;
      // Trail black soot & embers off the tumbling severed turret in mid-air!
      if (this.vehicle && this.particles && Math.random() < dt * 28) {
        const vp = this.vehicle.pos;
        this.particles.emitRGB(
          vp.x + this.turretPopX, vp.y + 1.8 + this.turretPopY, vp.z + this.turretPopZ,
          (Math.random() - 0.5) * 2.5, 1.5 + Math.random() * 2.5, (Math.random() - 0.5) * 2.5,
          0.16, 0.16, 0.16, 0.72, 1.8, 1.2
        );
      }
      const floorY = -1.35; // Grounds beside the hull
      if (this.turretPopY < floorY && this.turretPopVy < 0) {
        this.turretPopY = floorY;
        if (!this.turretPopBounced && Math.abs(this.turretPopVy) > 7.5) {
          // Violent metallic ground slam + spark/dirt shockwave + heavy bounce!
          this.turretPopBounced = true;
          this.turretPopVy = Math.abs(this.turretPopVy) * 0.28;
          this.turretPopVx *= 0.42;
          this.turretPopVz *= 0.42;
          this.turretPopSpinX *= 0.45;
          this.turretPopSpinZ *= 0.45;
          if (this.vehicle && this.particles) {
            const vp = this.vehicle.pos;
            this.particles.emitCrashBurst(vp.x + this.turretPopX, vp.y + 0.3, vp.z + this.turretPopZ, 2.8, "rock", this.weather ? this.weather.weather : "clear");
            for (let k = 0; k < 14; k++) {
              const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 9;
              this.particles.emitRGB(vp.x + this.turretPopX, vp.y + 0.4, vp.z + this.turretPopZ, Math.cos(a) * s, 3 + Math.random() * 6, Math.sin(a) * s, 1.0, 0.78, 0.24, 0.45, -10, 0.8);
            }
          }
          if (this.audio && this.audio.playArmorClang) this.audio.playArmorClang(140, false);
          this.cameraShake = Math.max(this.cameraShake || 0, 0.85);
        } else {
          this.turretPopVy = 0; this.turretPopVx = 0; this.turretPopVz = 0;
          this.turretPopActive = false;
        }
      }
    }
    if (this.cookoffJetTimer > 0 && this.vehicle && this.particles) {
      this.cookoffJetTimer = Math.max(0, this.cookoffJetTimer - dt);
      const vp = this.vehicle.pos;
      const intensity = Math.min(1.0, this.cookoffJetTimer / 2.2);
      // 1. Blinding white-hot pressurized blowtorch core erupting from open turret ring
      for (let f = 0; f < 3; f++) {
        this.particles.emitRGB(
          vp.x + (Math.random() - 0.5) * 0.65, vp.y + 1.9, vp.z + (Math.random() - 0.5) * 0.65,
          (Math.random() - 0.5) * 2.4, 15.0 + Math.random() * 12.0 * intensity, (Math.random() - 0.5) * 2.4,
          1.0, 0.88 - f * 0.22, 0.42 - f * 0.16, 0.55 + Math.random() * 0.35, 3.0, 1.15 + f * 0.35
        );
      }
      // 2. Towering oily black propellant smoke plume
      if (Math.random() < dt * 28) {
        this.particles.emitRGB(
          vp.x + (Math.random() - 0.5) * 1.1, vp.y + 3.2, vp.z + (Math.random() - 0.5) * 1.1,
          (Math.random() - 0.5) * 3.0, 8.5 + Math.random() * 5.0, (Math.random() - 0.5) * 3.0,
          0.11, 0.11, 0.12, 1.35, 2.2, 2.2
        );
      }
      // 3. Random secondary ammo propellant pop-off bursts!
      this._cookoffPopCd = (this._cookoffPopCd || 0) - dt;
      if (this._cookoffPopCd <= 0 && this.cookoffJetTimer > 0.6) {
        this._cookoffPopCd = 0.45 + Math.random() * 0.65;
        for (let sp = 0; sp < 14; sp++) {
          const a = Math.random() * Math.PI * 2, s = 5 + Math.random() * 14;
          this.particles.emitRGB(vp.x, vp.y + 2.1, vp.z, Math.cos(a) * s, 9 + Math.random() * 16, Math.sin(a) * s, 1.0, 0.72, 0.18, 0.65, -11.0, 0.95);
        }
        if (this.audio && this.audio.playImpact) this.audio.playImpact(0.75);
        this.cameraShake = Math.max(this.cameraShake || 0, 0.42);
      }
    } else if (this.vehicle && this.vehicle.vState && this.vehicle.vState.burnedOut && this.particles) {
      // Finality: persistent smoldering wreck fire & thick black smoke rising from gutted hull
      const vp = this.vehicle.pos;
      if (Math.random() < dt * 16) {
        this.particles.emitRGB(
          vp.x + (Math.random() - 0.5) * 0.9, vp.y + 1.8, vp.z + (Math.random() - 0.5) * 0.9,
          (Math.random() - 0.5) * 1.2, 3.8 + Math.random() * 3.0, (Math.random() - 0.5) * 1.2,
          1.0, 0.38 + Math.random() * 0.25, 0.06, 0.75, 1.2, 1.1
        );
      }
      if (Math.random() < dt * 12) {
        this.particles.emitRGB(
          vp.x + (Math.random() - 0.5) * 1.2, vp.y + 2.4, vp.z + (Math.random() - 0.5) * 1.2,
          (Math.random() - 0.5) * 1.8, 4.5 + Math.random() * 2.5, (Math.random() - 0.5) * 1.8,
          0.12, 0.12, 0.13, 1.8, 1.6, 2.0
        );
      }
    }
    if (this.vehicle && this.vehicle.spec && this.vehicle.spec.isTracked && !this.onFoot && !activePlaneNow && !activeBoatNow) {
      const curYaw = this.btrTurretYaw || 0;
      const yawRate = Math.abs(curYaw - this._lastTurretYawForWhine) / Math.max(0.01, dt);
      this._lastTurretYawForWhine = curYaw;
      if (this._turretWhineCd > 0) this._turretWhineCd -= dt;
      if (yawRate > 0.12 && this._turretWhineCd <= 0 && this.audio && this.audio.playTurretWhineTick) {
        this.audio.playTurretWhineTick(this.tankModules.turretRing < 60);
        this._turretWhineCd = 0.095;
      }
    }
    // v19.6 Revamped On-Foot Emote & Multi-Stage Firearm Reload / Bolt-Cycling Animations + Foley!
    if (this._gunFireCd > 0) this._gunFireCd = Math.max(0, this._gunFireCd - dt);
    if (this._gunBoltTimer > 0) {
      this._gunBoltTimer = Math.max(0, this._gunBoltTimer - dt);
      if (this.equippedWeaponId === "mosin" && this._gunBoltTotal > 0 && this.audio && this.audio.playGunMechClick) {
        const bf = 1.0 - (this._gunBoltTimer / this._gunBoltTotal);
        if (this._gunBoltStage === 0 && bf >= 0.20) { this._gunBoltStage = 1; this.audio.playGunMechClick("bolt_open"); }
        else if (this._gunBoltStage === 1 && bf >= 0.44) { this._gunBoltStage = 2; this.audio.playGunMechClick("bolt_back"); }
        else if (this._gunBoltStage === 2 && bf >= 0.78) { this._gunBoltStage = 3; this.audio.playGunMechClick("bolt_lock"); }
      }
    }
    if (this._gunReloadTimer > 0) {
      this._gunReloadTimer = Math.max(0, this._gunReloadTimer - dt);
      const rf = this._gunReloadTotal > 0 ? Math.max(0, Math.min(1, 1.0 - this._gunReloadTimer / this._gunReloadTotal)) : 1;
      if (this.audio && this.audio.playGunMechClick) {
        const widR = this.equippedWeaponId || "mosin";
        if (widR === "mosin") {
          if (this._gunReloadStage === 0 && rf >= 0.16) { this._gunReloadStage = 1; this.audio.playGunMechClick("bolt_back"); }
          else if (this._gunReloadStage === 1 && rf >= 0.34) { this._gunReloadStage = 2; this.audio.playGunMechClick("clip_in"); }
          else if (this._gunReloadStage === 2 && rf >= 0.54) { this._gunReloadStage = 3; this.audio.playGunMechClick("round_push"); }
          else if (this._gunReloadStage === 3 && rf >= 0.70) { this._gunReloadStage = 4; this.audio.playGunMechClick("clip_in"); }
          else if (this._gunReloadStage === 4 && rf >= 0.86) { this._gunReloadStage = 5; this.audio.playGunMechClick("bolt_lock"); }
        } else {
          if (this._gunReloadStage === 0 && rf >= 0.52) { this._gunReloadStage = 1; this.audio.playGunMechClick("mag_in"); }
          else if (this._gunReloadStage === 1 && rf >= 0.82) { this._gunReloadStage = 2; this.audio.playGunMechClick("bolt_lock"); }
        }
      }
      if (this._gunReloadTimer <= 0 && this.equippedWeaponId && this.ownedWeapons[this.equippedWeaponId]) {
        const wR = KK.WEAPONS[this.equippedWeaponId];
        const stR = this.ownedWeapons[this.equippedWeaponId];
        if (wR && stR) {
          const need = Math.max(0, wR.magSize - (stR.mag || 0));
          const take = Math.min(need, stR.reserve || 0);
          stR.mag = (stR.mag || 0) + take;
          stR.reserve = Math.max(0, (stR.reserve || 0) - take);
          if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
          this.ui.toast(`✅ ${wR.name} reloaded (${stR.mag}/${stR.reserve})`);
        }
      }
    }
    if (this.onFoot && !this.ridingWithPeerId && !modalOpen && this.equippedWeaponId && this.footFireHeld) {
      const wA = KK.WEAPONS && KK.WEAPONS[this.equippedWeaponId];
      if (wA && wA.auto) this.fireEquippedWeapon();
    }
    if (!this.onFoot || !this.equippedWeaponId || modalOpen) {
      this.footAiming = false;
      this.footFireHeld = false;
    }
    if (!this.onFoot && this._radialWheelOpen) this.closeRadialEmoteWheel();

    if (this.onFoot && !(this.playerParachute && this.playerParachute.active) && this.localAvatar && this.onFootEmoteTimer > 0) {
      this.onFootEmoteTimer = Math.max(0, this.onFootEmoteTimer - dt);
      const tE = performance.now() * 0.012;
      const ud = this.localAvatar.userData || {};
      if (this.onFootEmote === "wave") {
        if (ud.armR) { ud.armR.rotation.x = -2.68; ud.armR.rotation.z = 0.35 + Math.sin(tE * 1.6) * 0.42; }
        if (ud.torsoPiv) ud.torsoPiv.rotation.z = -0.08 + Math.sin(tE * 0.8) * 0.05;
        if (ud.headPiv) ud.headPiv.rotation.z = 0.10;
      } else if (this.onFootEmote === "kick") {
        const kArc = Math.sin(Math.min(1, (0.78 - this.onFootEmoteTimer) / 0.36) * Math.PI);
        if (ud.legR) ud.legR.rotation.x = -kArc * 1.55;
        if (ud.torsoPiv) ud.torsoPiv.rotation.x = -kArc * 0.24;
        if (ud.armL) ud.armL.rotation.x = kArc * 0.55;
        if (ud.armR) ud.armR.rotation.x = -kArc * 0.45;
      } else if (this.onFootEmote === "squat") {
        if (ud.pelvis) ud.pelvis.position.y = 0.42;
        if (ud.legL) ud.legL.rotation.x = -1.12;
        if (ud.legR) ud.legR.rotation.x = -1.12;
        if (ud.kneeL) ud.kneeL.rotation.x = 1.15;
        if (ud.kneeR) ud.kneeR.rotation.x = 1.15;
        if (ud.armL) ud.armL.rotation.x = -0.55;
        if (ud.armR) ud.armR.rotation.x = -0.55;
      } else if (this.onFootEmote === "dance") {
        // SMOOTH COSSACK KAZACHOK SQUAT-KICK DANCE (clean 2.1 Hz beat, articulated knees & folded elbows!)
        const beat = performance.now() * 0.0064;
        const kick = Math.sin(beat);
        const lExt = Math.max(0, kick);
        const rExt = Math.max(0, -kick);
        const hop  = Math.abs(Math.sin(beat));
        if (ud.pelvis) ud.pelvis.position.y = 0.46 + hop * 0.11;
        // Smooth alternating kicks: kicking leg straightens knee, plant leg bends deeply!
        if (ud.legL) ud.legL.rotation.x = -0.78 - lExt * 0.58;
        if (ud.legR) ud.legR.rotation.x = -0.78 - rExt * 0.58;
        if (ud.kneeL) ud.kneeL.rotation.x = 1.05 * (1.0 - lExt * 0.88);
        if (ud.kneeR) ud.kneeR.rotation.x = 1.05 * (1.0 - rExt * 0.88);
        // Clean folded Cossack arms crossed INWARD across the chest (staggered X so forearms layer cleanly!)
        if (ud.armL) ud.armL.rotation.set(-1.12 + hop * 0.08, -0.34, -0.18);
        if (ud.armR) ud.armR.rotation.set(-1.24 + hop * 0.08,  0.34,  0.18);
        if (ud.elbowL) ud.elbowL.rotation.set(-0.32, 0, -1.36);
        if (ud.elbowR) ud.elbowR.rotation.set(-0.26, 0,  1.36);
        if (ud.torsoPiv) {
          ud.torsoPiv.rotation.x = 0.06 - hop * 0.04;
          ud.torsoPiv.rotation.y = kick * 0.16;
          ud.torsoPiv.rotation.z = -kick * 0.05;
        }
        if (ud.headPiv) {
          ud.headPiv.rotation.y = -kick * 0.10;
          ud.headPiv.rotation.x = -0.02 + hop * 0.04;
        }
      } else if (this.onFootEmote === "salute") {
        // Crisp bent-elbow military forehead salute (elbow out to right, hand snaps right to right brow!)
        if (ud.armR) ud.armR.rotation.set(-0.32, 0.0, -1.65);
        if (ud.elbowR) ud.elbowR.rotation.set(0.0, 0.0, -2.35);
        if (ud.armL) { ud.armL.rotation.x = 0.04; ud.armL.rotation.z = -0.04; }
        if (ud.torsoPiv) ud.torsoPiv.rotation.x = -0.03;
      } else if (this.onFootEmote === "67") {
        // Iconic "6-7" alternating palms-up balancing gesture (#67)!
        const bob = Math.sin(tE * 0.68);
        if (ud.armL) ud.armL.rotation.set(-0.78 + bob * 0.36, -0.18, 0.24);
        if (ud.elbowL) ud.elbowL.rotation.set(-0.85 - bob * 0.22, 0, 0);
        if (ud.armR) ud.armR.rotation.set(-0.78 - bob * 0.36,  0.18, -0.24);
        if (ud.elbowR) ud.elbowR.rotation.set(-0.85 + bob * 0.22, 0, 0);
        if (ud.torsoPiv) ud.torsoPiv.rotation.z = -bob * 0.08;
        if (ud.headPiv) ud.headPiv.rotation.z = bob * 0.10;
      }
      if (this.onFootEmoteTimer <= 0) {
        if (ud.pelvis) ud.pelvis.position.y = 0.76;
        if (ud.armL) ud.armL.rotation.set(0, 0, 0);
        if (ud.elbowL) ud.elbowL.rotation.set(0, 0, 0);
        if (ud.kneeL) ud.kneeL.rotation.set(0, 0, 0);
        if (ud.kneeR) ud.kneeR.rotation.set(0, 0, 0);
        if (ud.armR) ud.armR.rotation.set(0, 0, 0);
        if (ud.elbowR) ud.elbowR.rotation.set(0, 0, 0);
        if (ud.legL) ud.legL.rotation.set(0, 0, 0);
        if (ud.legR) ud.legR.rotation.set(0, 0, 0);
        if (ud.torsoPiv) ud.torsoPiv.rotation.set(0, 0, 0);
        if (ud.headPiv) ud.headPiv.rotation.set(0, 0, 0);
      }
    }
    // v18.3 PURGE DISCONNECTED / STALE REMOTE PLAYERS (>9s) & RUN-OVER ON-FOOT FRIENDS!
    if (this.network && this.network.remotePlayers) {
      const nowMs = performance.now();
      for (const [pid, rp] of this.network.remotePlayers.entries()) {
        if (rp.lastSeen && (nowMs - rp.lastSeen) > 38000) {
          if (rp.rig && rp.rig.root) { this.scene.remove(rp.rig.root); this._disposeObject3D(rp.rig.root); }
          if (rp.avatar) { this.scene.remove(rp.avatar); this._disposeObject3D(rp.avatar); }
          if (rp.trailerRig && rp.trailerRig.root) { this.scene.remove(rp.trailerRig.root); this._disposeObject3D(rp.trailerRig.root); }
          if (this.entities && this.entities.removeRemoteWinch) this.entities.removeRemoteWinch(pid);
          if (this.boats && this.boats.removeRemoteBoat) this.boats.removeRemoteBoat(pid);
          if (this.skinwalker && this.skinwalker.removeRemote) this.skinwalker.removeRemote(pid);
          this.network.remotePlayers.delete(pid);
          continue;
        }
        // #5 Run over on-foot friends (targets their ACTUAL footX/footZ, not their parked car, and triggers full ragdoll!)
        if (!this.onFoot && !(this.planes && this.planes.activePlane) && !(this.boats && this.boats.activeBoat) &&
            rp.onFoot && !rp.ridingWithPeerId && !rp.ridingPlanePeerId && !rp.plane && !rp.boat &&
            this.vehicle && this.vehicle.speedKmh > 12) {
          const rfx = (rp.footX !== undefined) ? rp.footX : (rp.gx || 0);
          const rfz = (rp.footZ !== undefined) ? rp.footZ : (rp.gz || 0);
          const rfy = (rp.footY !== undefined) ? rp.footY : (rp.gy || 0);
          const dP = Math.hypot(rfx - this.vehicle.pos.x, rfz - this.vehicle.pos.z);
          const hitRad = Math.max(2.3, (this.vehicle.spec ? this.vehicle.spec.bodyWidth : 2.1) * 0.65 + 0.9);
          if (dP < hitRad && Math.abs(rfy - this.vehicle.pos.y) < 3.2 && (!rp._runOverCd || nowMs > rp._runOverCd)) {
            rp._runOverCd = nowMs + 2400;
            if (this.audio) this.audio.playImpact(0.85);
            if (this.ui) this.ui.toast(`💥 You ran over ${rp.callsign || "a friend"}!`);
            if (this.network.sendCarBump) {
              const spdK = Math.min(28, 10 + this.vehicle.speedKmh * 0.28);
              const fwdV = this._tmpVehFwd.set(0, 0, 1).applyQuaternion(this.vehicle.quat);
              this.network.sendCarBump(pid, fwdV.x * spdK, Math.min(11.5, 6.2 + this.vehicle.speedKmh * 0.08), fwdV.z * spdK, 5.5, true, "runover");
            }
          }
        }
      }
    }
    let localPassengerCount = 0;
    if (this.network && this.network.remotePlayers && this.network.peerId) {
      for (const r of this.network.remotePlayers.values()) {
        if (r.ridingWithPeerId === this.network.peerId) localPassengerCount++;
      }
    }
    const hasLocalPassenger = localPassengerCount > 0;
    const veh = this.vehicle, vsV = veh.vState, spV = veh.spec, prtV = vsV.parts;
    const wLen = veh.wheels.length;
    let wOffs = this._vehWheelOffsets;
    let wSpins = this._vehWheelSpins;
    if (!wOffs || wOffs.length !== wLen) {
      wOffs = this._vehWheelOffsets = new Array(wLen);
      wSpins = this._vehWheelSpins = new Array(wLen);
    }
    for (let wi = 0; wi < wLen; wi++) {
      wOffs[wi] = veh.wheels[wi].visualOffsetY;
      wSpins[wi] = veh.wheels[wi].spinAngle;
    }
    const xh = this._vehXrayHealth || (this._vehXrayHealth = {});
    xh.engine = (prtV.pistons.hp + prtV.headGasket.hp + prtV.crankshaft.hp) / 3;
    xh.radiator = prtV.radiator.hp;
    xh.intercooler = prtV.intercooler.hp;
    xh.gearbox = (prtV.gearboxGears.hp + prtV.clutchPack.hp) / 2;
    xh.transfer = prtV.transferCase.hp;
    xh.driveshaft = prtV.driveshaft.hp;
    xh.tieRods = prtV.tieRods.hp;
    xh.shockFL = prtV.shockFL ? prtV.shockFL.hp : 100;
    xh.shockFR = prtV.shockFR ? prtV.shockFR.hp : 100;
    xh.shockRL = prtV.shockRL ? prtV.shockRL.hp : 100;
    xh.shockRR = prtV.shockRR ? prtV.shockRR.hp : 100;
    xh.brakePads = prtV.brakeSystem ? prtV.brakeSystem.hp : 100;
    xh.brakeSystem = xh.brakePads;
    xh.shocksAvg = (xh.shockFL + xh.shockFR + xh.shockRL + xh.shockRR) * 0.25;

    const vis = this._vehVisState || (this._vehVisState = {});
    vis.ammoRackLIntact = this.ammoRackLIntact;
    vis.ammoRackRIntact = this.ammoRackRIntact;
    vis.tankModules = this.tankModules;
    vis.bm21Rockets = vsV.bm21Rockets;
    vis.turretPopX = this.turretPopX || 0;
    vis.turretPopY = this.turretPopY;
    vis.turretPopZ = this.turretPopZ || 0;
    vis.turretPopPitch = this.turretPopPitch;
    vis.turretPopRoll = this.turretPopRoll;
    vis.burnedOut = !!vsV.burnedOut;
    vis.gunBlownOff = !!this._tankGunBlownOff;
    vis.brakeHeat = veh.brakeHeat || 0;
    vis.windshieldMud = this.windshieldMud || 0;
    vis.timeOfDay = this.weather ? this.weather.timeOfDay : 12;
    vis.engineRunning = veh.engineRunning;
    vis.rpm = veh.rpm;
    vis.gear = veh.gear;
    vis.hasPassenger = hasLocalPassenger;
    vis.passengerCount = localPassengerCount;
    vis.glassHp = vsV.health.glass !== undefined ? vsV.health.glass : 100;
    vis.trackL = vsV.health.trackL !== undefined ? vsV.health.trackL : 100;
    vis.trackR = vsV.health.trackR !== undefined ? vsV.health.trackR : 100;
    vis.wheelOffsets = wOffs;
    vis.wheelSpins = wSpins;
    vis.blownTires = vsV.blownTires;
    vis.steerAngle = veh.steerAngle;
    vis.speedKmh = veh.speedKmh;
    vis.camberDeg = vsV.tuning.camberDeg;
    vis.camberDegF = typeof vsV.tuning.camberDegF === "number" ? vsV.tuning.camberDegF : vsV.tuning.camberDeg;
    vis.camberDegR = typeof vsV.tuning.camberDegR === "number" ? vsV.tuning.camberDegR : vsV.tuning.camberDeg;
    vis.toeDeg = vsV.tuning.toeDeg;
    vis.wheelOffset = vsV.tuning.wheelOffset || 0;
    vis.headlights = veh.headlights;
    vis.lightbar = veh.lightbar;
    vis.hasLightbar = !!(vsV.upgrades.ledLightbar && !(vsV.stowedUpgrades && vsV.stowedUpgrades.ledLightbar));
    vis.headlightL = vsV.health.headlightL;
    vis.headlightR = vsV.health.headlightR;
    vis.lightbarHp = vsV.health.lightbar;
    vis.taillightL = vsV.health.taillightL;
    vis.taillightR = vsV.health.taillightR;
    vis.apsFlashTimer = this.apsFlashTimer;
    vis.isSchreckensfurst = !!spV.isSchreckensfurst;
    vis.braking = veh.braking;
    vis.reversing = veh.reversing;
    vis.hazards = false;
    vis.hoodOpen = veh.hoodOpen;
    vis.smokeLevel = Math.max(0, smokeLvl);
    vis.dirtLevel = vsV.dirtLevel;
    vis.snowLevel = vsV.snowLevel || 0;
    vis.backfireTimer = veh.backfireTimer;
    vis.cargoTilt = veh.cargoTilt;
    vis.rideHeight = vsV.tuning.rideHeight;
    vis.xrayActive = this.xrayActive;
    vis.inCockpitCam = (!this.onFoot && !this.ridingWithPeerId && this.camMode === 3);
    vis.isEmpty = this.onFoot || !!this.ridingWithPeerId;
    vis.hasBtrTurret = (vsV.vehicleId === "komodo_turret" || vsV.vehicleId === "komodo_std" || vsV.vehicleId === "humvee_turret" || !!vsV.upgrades.btrTurret);
    vis.turretYaw = this.btrTurretYaw;
    vis.rwsYaw = this.p140RwsYaw;
    vis.rwsPitch = this.p140RwsPitch;
    vis.gunPitch = this.btrAimPitch;
    vis.barrelRecoil = this.t72BarrelRecoil;
    vis.tankFlashTimer = this.t72MainFlash;
    vis.coaxFlashTimer = this.t72CoaxFlash;
    vis.roofMgFlashTimer = this.roofMgFlash || 0;
    vis.t72ReloadTimer = this.t72ReloadTimer;
    vis.t72ReloadTotal = this.t72ReloadTotal;
    vis.t72TotalShells = spV.isAaVehicle ? Math.ceil((vsV.shilkaAmmo || 0) / 12) : (spV.isSchreckensfurst ? ((vsV.p140ApAmmo || 0) + (vsV.p140HeshAmmo || 0) + (vsV.p140ThermAmmo || 0) + (vsV.p140RlgAmmo || 0)) : ((vsV.t72HeAmmo || 0) + (vsV.t72ApAmmo || 0) + (vsV.t72ThermAmmo || 0)));
    vis.t72MaxShells = spV.isSchreckensfurst ? 44 : (spV.isTonkMuseum ? 60 : (spV.id === "harimau" ? 38 : 32));
    vis.t72ShellType = vsV.t72ShellType;
    vis.p140ShellType = vsV.p140ShellType;
    vis.p140AutoAmmo = vsV.p140AutoAmmo || 0;
    vis.t72CoaxAmmo = vsV.t72CoaxAmmo || 0;
    vis.thermalMode = this.thermalMode || 0;
    vis.barrelHeat = this.barrelHeat || 0;
    vis.autoBarrelHeat = this.autoBarrelHeat || 0;
    vis.egtTemp = veh.egtTemp || 320;
    vis.waterDepth = veh.inWaterDepth || 0;
    vis.hasT72Snorkel = !!vsV.upgrades.t72Snorkel;
    vis.t72Upgrades = vsV.upgrades;
    vis.stowedUpgrades = vsV.stowedUpgrades;
    vis.gradFlashTimer = this.gradFlashTimer;
    vis.shilkaRadarOn = this.shilkaRadarOn;
    vis.shilkaActiveBarrel = this.shilkaActiveBarrel;
    vis.shilkaFlashTimer = this.shilkaFlashTimer;
    vis.btrFlashTimer = this.btrFlashTimer;
    vis.wipersOn = this.wipersOn;
    vis.redlineRpm = (KK.ENGINES[vsV.engineId] || KK.ENGINES.umz_24).redlineRpm;
    vis.speedKmh = veh.speedKmh;
    vis.boostPsi = veh.boostPsi;
    vis.coolantTemp = veh.coolantTemp;
    vis.fuelFrac = vsV.fuel / Math.max(1, spV.fuelCapacity);
    vis.driveMode = veh.driveMode;
    vis.frontLock = veh.frontLock;
    vis.rearLock = veh.rearLock;
    vis.hasBlown = !!(vsV.blownTires && vsV.blownTires.some(Boolean));
    vis.empGlitch = this.empGlitchTimer;
    vis.empKind = this.empKind;
    vis.driverHp = this.playerHp !== undefined ? this.playerHp : 100;
    vis.tankCrew = this.tankCrew;
    vis.xrayHealth = xh;
    this.vehicleRig.updateVisuals(dt, vis);

    // Phase 4: Tick Tank Crew Swap Timer, Mobility/Reload Effects & Compact Tank Crew Mini-HUD
    if (this.tankCrew) {
      const tc = this.tankCrew;
      const inTracked = !!(spV && spV.isTracked && !this.onFoot && !this.ridingWithPeerId);
      if (inTracked) {
        if (tc.swapTimer > 0 && !tc.incapacitated) {
          tc.swapTimer = Math.max(0, tc.swapTimer - dt);
          if (tc.swapTimer <= 0 && tc.swapRole) {
            const hasLdr = !!(spV.isTonkMuseum || spV.id === "pzkpfw_maus_m" || spV.id === "pzkpfw_tiger_m" || spV.id === "pzkpfw_kingtiger_m");
            let donor = null;
            if (hasLdr && tc.loader > 0 && tc.swapRole !== "loader") donor = "loader";
            else if (tc.commander > 0 && tc.swapRole !== "commander") donor = "commander";
            else if (tc.gunner > 0 && tc.swapRole === "driver") donor = "gunner";
            if (donor) {
              tc[tc.swapRole] = Math.min(80, Math.max(45, tc[donor]));
              tc[donor] = 0;
            }
            tc.swapRole = null;
          }
        }
        // Driver KO'd or Crew Incapacitated -> freeze mobility cleanly
        if ((tc.driver <= 0 || tc.incapacitated) && veh && veh.vel) {
          veh.vel.x *= Math.exp(-4.5 * dt);
          veh.vel.z *= Math.exp(-4.5 * dt);
        }
        // Compact bottom-left Tank Crew Mini-HUD (dirty-checked, zero toast spam!)
        let crewHud = this._elTankCrewHud || (this._elTankCrewHud = document.getElementById("tank-crew-hud"));
        if (!crewHud) {
          crewHud = document.createElement("div");
          crewHud.id = "tank-crew-hud";
          crewHud.style.cssText = "position:fixed;left:14px;bottom:148px;z-index:26;display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:8px;background:rgba(10,15,24,0.78);border:1px solid rgba(148,163,184,0.28);font:700 10px/1 monospace;color:#e2e8f0;pointer-events:none;backdrop-filter:blur(4px);";
          document.body.appendChild(crewHud);
          this._elTankCrewHud = crewHud;
        }
        const hasLdr = !!(spV.isTonkMuseum || spV.id === "pzkpfw_maus_m" || spV.id === "pzkpfw_tiger_m" || spV.id === "pzkpfw_kingtiger_m");
        const hudSig = `${Math.round(tc.driver / 10)}|${Math.round(tc.gunner / 10)}|${Math.round(tc.commander / 10)}|${hasLdr ? Math.round(tc.loader / 10) : -1}|${tc.incapacitated ? 1 : 0}|${tc.swapTimer > 0 ? tc.swapTimer.toFixed(1) : 0}`;
        if (crewHud._lastSig !== hudSig) {
          crewHud._lastSig = hudSig;
          const pill = (lbl, hp) => {
            const col = hp <= 0 ? "#64748b" : (hp > 65 ? "#2de08b" : (hp > 32 ? "#ffbe0b" : "#ff3b5c"));
            const bg  = hp <= 0 ? "rgba(100,116,139,0.18)" : (hp > 65 ? "rgba(45,224,139,0.14)" : (hp > 32 ? "rgba(255,190,11,0.18)" : "rgba(255,59,92,0.22)"));
            return `<span style="padding:2px 5px;border-radius:4px;background:${bg};color:${col};border:1px solid ${col}55;">${lbl}${hp <= 0 ? "✕" : ""}</span>`;
          };
          const statusTag = tc.incapacitated
            ? `<span style="color:#ff3b5c;margin-left:4px;">CREW KO [E]</span>`
            : (tc.swapTimer > 0 ? `<span style="color:#fbbf24;margin-left:4px;">SWAP ${tc.swapTimer.toFixed(1)}s</span>` : "");
          crewHud.innerHTML = `<span style="color:#94a3b8;">CREW</span>${pill("DRV", tc.driver)}${pill("GNR", tc.gunner)}${hasLdr ? pill("LDR", tc.loader) : ""}${pill("CMD", tc.commander)}${statusTag}`;
        }
        if (crewHud._lastVis !== true) { crewHud._lastVis = true; crewHud.style.display = "flex"; }
      } else if (this._elTankCrewHud && this._elTankCrewHud._lastVis !== false) {
        this._elTankCrewHud._lastVis = false;
        this._elTankCrewHud.style.display = "none";
      }
    }

    if (this.onFoot) {
      this.world.toLocal(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, this.localAvatar.position);
      this.localAvatar.rotation.y = this.playerFoot.yaw;
    }

    // Host broadcasts authoritative NPC traffic (6 Hz) & Zolotoy Tram/Metro/Airport Jet (4 Hz)!
    if (this.network && this.network.mode === "wss_host" && this.network.hostPeers && this.network.hostPeers.size > 0) {
      if (this.entities && this.entities.exportNpcTrafficSync) {
        this._npcTrafficSyncAccum = (this._npcTrafficSyncAccum || 0) + dt;
        if (this._npcTrafficSyncAccum >= 0.166) {
          this._npcTrafficSyncAccum = 0;
          const cars = this.entities.exportNpcTrafficSync();
          if (cars.length > 0) this.network.send({ type: "npc_traffic_sync", cars });
        }
      }
      if (this.world && this.world.exportZolotoyTransitSync) {
        this._zolTransitSyncAccum = (this._zolTransitSyncAccum || 0) + dt;
        if (this._zolTransitSyncAccum >= 0.25) {
          this._zolTransitSyncAccum = 0;
          const pkt = this.world.exportZolotoyTransitSync();
          if (pkt) this.network.send(pkt);
        }
      }
    }

    const _tEnt0 = _rec ? performance.now() : 0;
    this.entities.update(dt, this.vehicle, this.weather, (kind, hitKmh, dgx, dgz) => {
      if (kind === "deer" && this.skinwalker) this.skinwalker.recordDeerKill(dgx || this.vehicle.pos.x, dgz || this.vehicle.pos.z, this.vehicle);
      const isTank = !!this.vehicle.spec.isTracked;
      const is140  = !!this.vehicle.spec.isSchreckensfurst;
      const animalName = kind === "camel" ? "camel" : "deer";
      if (isTank) {
        // Armored tracked tanks crush wildlife with zero headlight damage & minimal radiator/hull scratch!
        const scratch = is140 ? 0.5 : Math.min(3.5, hitKmh * 0.04);
        this.vehicle.vState.parts.radiator.hp = Math.max(0, this.vehicle.vState.parts.radiator.hp - scratch);
        this.vehicle.vState.health.body = Math.max(0, this.vehicle.vState.health.body - scratch * 0.6);
        this.particles.emitCrashBurst(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, 0.65, "gravel", this.weather.weather);
        this.audio.playImpact(0.45);
        this.ui.toast(`THUD! Rolled over a ${animalName} at ${Math.round(hitKmh)} km/h (Armor held!)`);
      } else {
        const dmg = Math.min(38, hitKmh * 0.42 * (this.vehicle.vState.upgrades.bullbar ? 0.35 : 1.0));
        const hx = (dgx !== undefined ? dgx - this.vehicle.pos.x : 0);
        const hz = (dgz !== undefined ? dgz - this.vehicle.pos.z : 1);
        const zone = this.vehicle._applyDirectionalImpactDamage(dmg, hx, hz, {
          radMult: 1.0, icMult: 0.6, lightMult: 1.6, rearMult: 0.65
        });
        this.vehicle.vState.health.body = Math.max(0, this.vehicle.vState.health.body - dmg * 0.7);
        this.vehicle.peakGForce = Math.max(this.vehicle.peakGForce, 2.8);
        if (this.vehicle.cargoCount > 0) this.vehicle.cargoIntegrity = Math.max(0, this.vehicle.cargoIntegrity - dmg * 0.4);
        this.particles.emitCrashBurst(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, 0.85, "gravel", this.weather.weather);
        this.audio.playImpact(0.9);
        const zoneMsg = zone === "rear" ? `Rear end -${Math.round(dmg)}%!` : (zone === "side" ? `Side panel -${Math.round(dmg)}%!` : `Radiator -${Math.round(dmg)}%!`);
        this.ui.toast(`SMASH!! You hit a ${animalName} at ${Math.round(hitKmh)} km/h! ${zoneMsg}`, true);
      }
    }, { x: this.cryptids.sirenhead.gx, z: this.cryptids.sirenhead.gz }, activeBoatNow ? { x: activeBoatNow.gx, z: activeBoatNow.gz } : null, !!(postPlaneNow && (postPlaneNow.agl || 0) > 85));
    if (_rec) _rec.markStage("entities_traffic", performance.now() - _tEnt0);

    const focusLocal = this.world.toLocal(focusGx, focusGy, focusGz, this._tmpFocusLocal);
    const skipHighAltShadowPre = !!(postPlaneNow && (postPlaneNow.agl || 0) > 95);
    let willUpdateShadow = false;
    if (this.renderer && this.renderer.shadowMap && this.renderer.shadowMap.enabled && !skipHighAltShadowPre) {
      const stride = Math.max(1, this._shadowStride || 1);
      this._shadowFrame = (this._shadowFrame + 1) % stride;
      willUpdateShadow = (stride <= 1 || this._shadowFrame === 0);
    }
    const stormMods = {
      hurricaneIntensity: hEff ? (hEff.intensity || 0) : 0,
      inEye: !!(hEff && hEff.inEye),
      seaDread,
      windX: hEff ? (hEff.windX || 0) : 0,
      windZ: hEff ? (hEff.windZ || 0) : 0,
      airborne: inAviationNow,
      agl: postPlaneNow ? (postPlaneNow.agl || 0) : (ridingPlaneEntry ? Math.max(0, (ridingPlaneEntry.gy || 0) - (KK.SEA_LEVEL || -32)) : 0),
      originX: this.world ? (this.world.originX || 0) : 0,
      originZ: this.world ? (this.world.originZ || 0) : 0,
      skipShadowPosUpdate: !willUpdateShadow
    };
    const _tWth0 = _rec ? performance.now() : 0;
    this.weather.update(dt, focusLocal, this.audio, stormMods);
    this.hazards.update(dt, this.vehicle, this.weather, this.particles, this.audio, this.ui, this.network, this.boats);
    this.cryptids.update(dt, this.vehicle, this.weather, this.particles, this.audio, this.ui, this.network, this.hazards, this.planes, this);
    if (this.cryptids.planeCrashReason && this.planes && this.planes.activePlane) {
      const crashWhy = this.cryptids.planeCrashReason;
      this.cryptids.planeCrashReason = null;
      if (this.planes._triggerPlaneBreakup) this.planes._triggerPlaneBreakup(this.planes.activePlane, crashWhy, this);
      else this.planes._crashPlane(this.planes.activePlane, crashWhy, this);
    }
    if (this.oceanCryptids) this.oceanCryptids.update(dt, this.vehicle, this.boats, this.particles, this.audio, this.ui, this.network, this.hazards);
    if (this.plakuchiy) this.plakuchiy.update(dt, focusGx, focusGz, this);
    if (this.world && this.world.updatePepelBastions) this.world.updatePepelBastions(dt, focusGx, focusGz, this);
    if (_rec) _rec.markStage("weather_cryptids", performance.now() - _tWth0);
    const _tMch0 = _rec ? performance.now() : 0;
    if (this.savannaMechas) {
      const localDancing = !!(this.onFoot && this.onFootEmote === "dance" && this.onFootEmoteTimer > 0);
      this.savannaMechas.update(dt, focusGx, focusGz, this.oceanCryptids, this.particles, this.audio, this.ui, this.network, this.cryptids, this.skinwalker, localDancing ? { gx: this.playerFoot.x, gz: this.playerFoot.z } : null);
      if (_rec) _rec.markStage("mechas", performance.now() - _tMch0);
      if (this.savannaMechas.cameraShakeOut > 0) this.cameraShake = Math.max(this.cameraShake, this.savannaMechas.cameraShakeOut);
      // v18.3 Solid Mecha Collision + Cartoonish 10-Second Foot Squash & Elastic Boing Rebound!
      if (!this.ridingWithPeerId && !(this.boats && this.boats.activeBoat)) {
        const mCol = this.savannaMechas.resolveVehicleCollision(this.vehicle, this.onFoot, this.playerFoot, this.audio, this.ui);
        if (mCol && mCol.squashed && this.mechaSquashTimer <= 0) {
          this.mechaSquashTimer = 10.0;
          this.mechaReboundAnim = 0;
          this.cameraShake = Math.max(this.cameraShake, 1.0);
          if (this.audio && this.audio.playSquashCrunch) this.audio.playSquashCrunch();
          if (this.ui) this.ui.toast("🥞 SQUASHED PANCAKE-FLAT BY EINHEIT-03!! Rebounding in 10 seconds...", true);
        }
      }
      if (this.mechaSquashTimer > 0) {
        this.mechaSquashTimer = Math.max(0, this.mechaSquashTimer - dt);
        if (!this.onFoot && this.vehicle) { this.vehicle.vel.multiplyScalar(0.15); this.vehicle.angVel.set(0, 0, 0); }
        if (this.vehicleRig && this.vehicleRig.root) this.vehicleRig.root.scale.set(1.42, 0.16, 1.42);
        if (this.onFoot && this.localAvatar) this.localAvatar.scale.set(1.42, 0.16, 1.42);
        if (this.mechaSquashTimer <= 0) {
          this.mechaReboundAnim = 0.65;
          if (this.audio && this.audio.playBoingRebound) this.audio.playBoingRebound();
          if (this.ui) this.ui.toast("🎈 BOING!! Popped right back into shape!");
        }
      } else if (this.mechaReboundAnim > 0) {
        this.mechaReboundAnim = Math.max(0, this.mechaReboundAnim - dt);
        const tB = 1.0 - (this.mechaReboundAnim / 0.65);
        const osc = Math.exp(-tB * 4.5) * Math.sin(tB * Math.PI * 3.5);
        const sy = Math.max(0.4, 1.0 + osc * 0.55);
        const sxz = Math.max(0.65, 1.0 - osc * 0.25);
        if (this.vehicleRig && this.vehicleRig.root) this.vehicleRig.root.scale.set(sxz, sy, sxz);
        if (this.localAvatar) this.localAvatar.scale.set(sxz, sy, sxz);
        if (this.mechaReboundAnim <= 0) {
          if (this.vehicleRig && this.vehicleRig.root) this.vehicleRig.root.scale.set(1, 1, 1);
          if (this.localAvatar) this.localAvatar.scale.set(1, 1, 1);
        }
      }
      if (this.waypoint && this.waypoint.trackMechaId && this.savannaMechas.mechas) {
        const tm = this.savannaMechas.mechas.find((x) => x.id === this.waypoint.trackMechaId);
        if (tm) { this.waypoint.x = tm.gx; this.waypoint.z = tm.gz; }
      }
    }
    if (this.aiFortress) this.aiFortress.update(dt, this);
    if (this.northIslands) {
      const nPy = (this.onFoot && this.playerFoot) ? this.playerFoot.y : this.vehicle.pos.y;
      this.northIslands.update(dt, focusGx, nPy, focusGz, this);
    }
    if (this.audio && this.audio.updateCityAmbience && KK.ZOLOTOY_CITY) {
      const zc = KK.ZOLOTOY_CITY;
      const dCity = Math.hypot(focusGx - zc.cx, focusGz - zc.cz);
      const cityProx = dCity < 950 ? Math.max(0, Math.min(1, 1.0 - (dCity - 380) / 570)) : 0;
      if (cityProx > 0.02) this.audio.updateCityAmbience(dt, cityProx);
    }
    // v18.5 OSTROV TROPIKA LAYERED TROPICAL SOUNDSCAPE, VOLCANIC MICRO-HAZARDS & GUNUNG API HILLCLIMB!
    if (this.world && focusGx > 40000 && focusGz > 32000) {
      const bwTrop = this.world.getBiomeWeights(focusGx, focusGz);
      const tropProx = bwTrop ? (bwTrop.tropical || 0) : 0;
      if (tropProx > 0.05 && this.audio && this.audio.updateTropicalAmbience) {
        const dVolc = Math.min(Math.hypot(focusGx - 72600, focusGz - 59000), Math.hypot(focusGx - 66200, focusGz - 65200));
        const volcanoProx = dVolc < 5200 ? Math.max(0, 1.0 - dVolc / 5200) : 0;
        const dHarbor = Math.min(Math.hypot(focusGx - 64200, focusGz - 56500), Math.hypot(focusGx - 61800, focusGz - 62600));
        const harborProx = dHarbor < 2600 ? Math.max(0, 1.0 - dHarbor / 2600) : 0;
        let minVill = 99999;
        for (const tid of [10, 15, 16, 22, 23, 24, 25, 26, 27, 28, 29, 30]) {
          const tw = KK.TOWNS[tid];
          if (tw) minVill = Math.min(minVill, Math.hypot(focusGx - tw.x, focusGz - tw.z));
        }
        const villageProx = minVill < 1100 ? Math.max(0, 1.0 - minVill / 1100) : 0;
        this.audio.updateTropicalAmbience(dt, tropProx, !!(this.weather && this.weather.isNight), volcanoProx, harborProx, villageProx);
      }

      // Active Volcanic Sulfur Steam & Ash-Drift Micro-Hazards (Rewards Snorkel/Air-Filter!)
      if (!this.onFoot && this.world.volcanicVents) {
        let inSteam = false;
        for (const vv of this.world.volcanicVents) {
          if (Math.hypot(this.vehicle.pos.x - vv.x, this.vehicle.pos.z - vv.z) < vv.radius) { inSteam = true; break; }
        }
        if (inSteam) {
          const vs = this.vehicle.vState;
          const hasSnorkel = !!(vs.upgrades && (vs.upgrades.snorkel || vs.upgrades.t72Snorkel));
          vs.dirtLevel = Math.min(1.0, (vs.dirtLevel || 0) + dt * (hasSnorkel ? 0.04 : 0.14));
          if (!hasSnorkel && vs.parts && vs.parts.airFilter) {
            vs.parts.airFilter.hp = Math.max(15, vs.parts.airFilter.hp - dt * 0.85);
          }
          this._steamToastCd = (this._steamToastCd || 0) - dt;
          if (this._steamToastCd <= 0) {
            this._steamToastCd = 14.0;
            this.ui.toast(hasSnorkel
              ? "🌋 Volcanic sulfur steam & ash drift — Safari Snorkel protecting air intake!"
              : "🌋 SULFUR STEAM & VOLCANIC ASH! Windshield coating & air filter choking (fit a Snorkel or wash at a Warung!)", true);
          }
        }
      }

      // Timed Gunung Api Volcano Hillclimb Rally Course (Palma Bay -> Danau Merah!)
      if (!this.onFoot && this.world.tropikaHillclimb && this.world.tropikaHillclimb.points) {
        const pts = this.world.tropikaHillclimb.points;
        const px = this.vehicle.pos.x, pz = this.vehicle.pos.z;
        if (!this._hcActive) {
          if (Math.hypot(px - pts[0].x, pz - pts[0].z) < 22 && this.vehicle.speedKmh > 12) {
            this._hcActive = true;
            this._hcStartMs = performance.now();
            this._hcNextCp = 1;
            this.ui.toast("🏁 GUNUNG API VOLCANO HILLCLIMB STARTED! Climb to Danau Merah Crater Lake!");
            this.setWaypoint(pts[1].x, pts[1].z, pts[1].name);
          }
        } else {
          const cp = pts[this._hcNextCp];
          if (cp && Math.hypot(px - cp.x, pz - cp.z) < 28) {
            if (this._hcNextCp === pts.length - 1) {
              const sec = ((performance.now() - this._hcStartMs) / 1000).toFixed(2);
              this._hcActive = false;
              let best = 99999;
              try { best = parseFloat(localStorage.getItem("kk_tropika_hc_best") || "99999"); } catch (_) {}
              const isPb = parseFloat(sec) < best;
              if (isPb) { try { localStorage.setItem("kk_tropika_hc_best", sec); } catch (_) {} }
              const bonus = 14000;
              this.money += bonus;
              this.ui.toast(`🏆 GUNUNG API HILLCLIMB FINISHED in ${sec}s! ${isPb ? "NEW RECORD! " : ""}+$${bonus.toLocaleString()}!`);
            } else {
              const split = ((performance.now() - this._hcStartMs) / 1000).toFixed(1);
              this._hcNextCp++;
              const nxt = pts[this._hcNextCp];
              this.ui.toast(`⏱ ${cp.name} cleared (${split}s) — Next: ${nxt.name}!`);
              this.setWaypoint(nxt.x, nxt.z, nxt.name);
            }
          }
        }
      }
    }
    this._tickPoisAndPolice(dt, focusGx, focusGy, focusGz);
    this._tickGuidedMissiles(dt);


    if (this.carriedByPeerId) {
      const crp = this.network.remotePlayers.get(this.carriedByPeerId);
      if (crp && crp.trailer) {
        const tx = crp._trX !== undefined ? crp._trX : crp.trailer.x;
        const ty = crp._trY !== undefined ? crp._trY : crp.trailer.y;
        const tz = crp._trZ !== undefined ? crp._trZ : crp.trailer.z;
        const tyaw = crp._trYaw !== undefined ? crp._trYaw : (crp.trailer.yaw || 0);
        const tq = this._tmpLoopQ1.setFromEuler(this._tmpEuler.set(crp.trailer.p || 0, tyaw, crp.trailer.r || 0, "YXZ"));
        const deckOff = this._tmpLoopV2.set(0, 1.18, -0.15).applyQuaternion(tq);
        this.vehicle.pos.set(tx + deckOff.x, ty + deckOff.y, tz + deckOff.z);
        this.vehicle.quat.copy(tq);
        this.vehicle.vel.set(0, 0, 0);
        this.vehicle.angVel.set(0, 0, 0);
      } else {
        this.carriedByPeerId = null;
      }
    }

    if (this.btrFireCd > 0) this.btrFireCd = Math.max(0, this.btrFireCd - dt);
    if (this.btrFlashTimer > 0) this.btrFlashTimer = Math.max(0, this.btrFlashTimer - dt);
    const curVid = this.vehicle.vState.vehicleId;
    const _curCaps = KK.getVehicleCapabilities ? KK.getVehicleCapabilities(curVid) : null;
    const inGroundArmedNow = !this.onFoot && !this.ridingWithPeerId && !modalOpen && !activePlaneNow && !activeBoatNow;
    const isTmTank = !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isTonkMuseum);
    const isT72 = (inGroundArmedNow && (curVid === "t72" || curVid === "harimau" || isTmTank || !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst)));
    const isBm21 = (inGroundArmedNow && curVid === "bm21");
    const isShilka = (inGroundArmedNow && (curVid === "shilka" || !!(_curCaps && _curCaps.isAaVehicle)));
    const isArmedBtr = (inGroundArmedNow && (curVid === "komodo_turret" || curVid === "komodo_std" || curVid === "humvee_turret" || (curVid === "btr80" && !!this.vehicle.vState.upgrades.btrTurret)));
    const isArmed = isT72 || isBm21 || isShilka || isArmedBtr;
    if (!isArmed) {
      this.mouseAimHeld = false; this.mouseFireHeld = false; this.coaxFireHeld = false;
    }
    const hasOpticNow = !this.onFoot && !this.ridingWithPeerId && (
      (activePlaneNow && activePlaneNow.spec && activePlaneNow.spec.military) ||
      (!inBoatHelm && (
        curVid === "t72" || curVid === "harimau" || curVid === "komodo_recon" || curVid === "komodo_turret" || curVid === "humvee_recon" || curVid === "humvee_turret" ||
        curVid === "shilka" || curVid === "pantsir_dev" || curVid === "megacruiser_sam" || !!(this.vehicle && this.vehicle.spec && (this.vehicle.spec.isSchreckensfurst || (this.vehicle.spec.isTonkMuseum && this.vehicle.spec.nvdMode))) ||
        (curVid === "btr80" && !!this.vehicle.vState.upgrades.btrTurret)
      ))
    );
    if (!hasOpticNow && this.thermalMode !== 0) {
      this.thermalMode = 0; this._applyThermalVisuals();
    }
    if (this.t72ReloadTimer > 0) {
      this.t72ReloadTimer = Math.max(0, this.t72ReloadTimer - dt);
      if (this.t72ReloadTimer === 0 && this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
    }
    if (this.t72BarrelRecoil > 0) this.t72BarrelRecoil = Math.max(0, this.t72BarrelRecoil - dt * 2.25);
    if (this._ratteManualFlakCd > 0) this._ratteManualFlakCd = Math.max(0, this._ratteManualFlakCd - dt);
    if (this.t72MainFlash > 0) this.t72MainFlash = Math.max(0, this.t72MainFlash - dt);
    if (this.t72CoaxCd > 0) this.t72CoaxCd = Math.max(0, this.t72CoaxCd - dt);
    if (this.t72CoaxFlash > 0) this.t72CoaxFlash = Math.max(0, this.t72CoaxFlash - dt);
    if (this.roofMgCd > 0) this.roofMgCd = Math.max(0, this.roofMgCd - dt);
    if (this.roofMgFlash > 0) this.roofMgFlash = Math.max(0, this.roofMgFlash - dt);

    if (this.gradFireCd > 0) this.gradFireCd = Math.max(0, this.gradFireCd - dt);
    if (this.gradFlashTimer > 0) this.gradFlashTimer = Math.max(0, this.gradFlashTimer - dt);
    if (this.shilkaFireCd > 0) this.shilkaFireCd = Math.max(0, this.shilkaFireCd - dt);
    if (this.shilkaSamCd > 0) this.shilkaSamCd = Math.max(0, this.shilkaSamCd - dt);
    if (this.shilkaFlashTimer > 0) this.shilkaFlashTimer = Math.max(0, this.shilkaFlashTimer - dt);
    if (this.barrelHeat > 0) this.barrelHeat = Math.max(0, this.barrelHeat - dt * 0.046);
    if (this.autoBarrelHeat > 0) this.autoBarrelHeat = Math.max(0, this.autoBarrelHeat - dt * 0.095);
    if (this.barrelSmokeTimer > 0) {
      this.barrelSmokeTimer = Math.max(0, this.barrelSmokeTimer - dt);
      this.barrelSmokeCd -= dt;
      if (this.barrelSmokeCd <= 0) {
        this.barrelSmokeCd = 0.085;
        const vidS = this.vehicle.vState.vehicleId;
        const smkInt = Math.min(1.0, this.barrelSmokeTimer / 3.5);
        if (vidS === "t72" || vidS === "harimau" || isTmTank || vidS === "komodo_turret" || vidS === "komodo_std" || vidS === "humvee_turret" || !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst) || vidS === "bm21" || isShilka || (vidS === "btr80" && this.vehicle.vState.upgrades.btrTurret)) {
          const mzS = this._getActiveMuzzleTransform();
          const dW = mzS.dirWorld;
          this.particles.emitBarrelSmoke(mzS.tipWorld.x, mzS.tipWorld.y, mzS.tipWorld.z, dW.x, dW.y, dW.z, smkInt);
          if ((vidS === "t72" || vidS === "harimau" || isTmTank || !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst)) && Math.random() < 0.65) {
            this.particles.emitBarrelSmoke(mzS.evacWorld.x, mzS.evacWorld.y, mzS.evacWorld.z, dW.x * 0.25, 0.65, dW.z * 0.25, smkInt * 0.85);
          }
        }
      }
    }

    const _tankDead = !!(this.turretPopActive || (this.vehicle && this.vehicle.vState && this.vehicle.vState.burnedOut));
    if (isArmed && !_tankDead) {
      const is140T = !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst);
      const isModTank = (is140T || curVid === "harimau" || (isTmTank && !!(this.vehicle.spec && this.vehicle.spec.hasFcs)));
      const fcsActive = !!(this.fcsLaserOn && (isModTank || curVid === "t72"));
      const minP = isModTank ? -0.175 : (curVid === "t72" ? -0.12 : (isBm21 ? -0.06 : -0.14));
      const maxP = (_curCaps && _curCaps.isAaVehicle) ? (_curCaps.maxPitch || 1.48) : (isModTank ? (_curCaps && _curCaps.maxPitch ? _curCaps.maxPitch : 0.38) : (curVid === "t72" ? 0.35 : (isBm21 ? 0.76 : 0.55)));
      const invQuat = this._tmpInvQuat.copy(this.vehicle.quat).invert();

      if (this.turretFrozen && fcsActive) {
        // Enhanced 2-Axis Stabilizer during MMB Turret Freeze (#91):
        // Latch the last aimed world vector and keep slewing turret/gun to hold it within elevation/traverse limits!
        if (!this._frozenWorldDir) {
          const cy = Math.cos(this.btrTurretYaw || 0), sy = Math.sin(this.btrTurretYaw || 0);
          const cp = Math.cos(this.btrAimPitch || 0),  sp = Math.sin(this.btrAimPitch || 0);
          this._frozenWorldDir = new THREE.Vector3(sy * cp, sp, cy * cp).applyQuaternion(this.vehicle.quat).normalize();
        }
        const localFrozen = this._tmpLocalAim.copy(this._frozenWorldDir).applyQuaternion(invQuat);
        const targetYawF = Math.atan2(localFrozen.x, localFrozen.z);
        let dyF = targetYawF - (this.btrTurretYaw || 0);
        while (dyF > Math.PI) dyF -= Math.PI * 2; while (dyF < -Math.PI) dyF += Math.PI * 2;
        const fcsMultF = (curVid === "t72" && this.vehicle.vState.upgrades.t72SeismicFcs) ? 1.42 : 1.0;
        const ringHpF = (this.tankModules && this.tankModules.turretRing !== undefined) ? this.tankModules.turretRing : 100;
        const ringMultF = ringHpF <= 5 ? 0.14 : (0.28 + 0.72 * (ringHpF / 100));
        const maxYawRateF = (is140T ? 0.95 : (curVid === "t72" ? (0.62 * fcsMultF) : 0.92)) * ringMultF;
        const maxStepF = maxYawRateF * dt;
        if (Math.abs(dyF) <= maxStepF) this.btrTurretYaw = (this.btrTurretYaw || 0) + dyF;
        else this.btrTurretYaw = (this.btrTurretYaw || 0) + Math.sign(dyF) * maxStepF;
        while (this.btrTurretYaw > Math.PI) this.btrTurretYaw -= Math.PI * 2;
        while (this.btrTurretYaw < -Math.PI) this.btrTurretYaw += Math.PI * 2;

        const rawLocalPF = Math.asin(Math.max(-0.99, Math.min(0.99, localFrozen.y)));
        const targetPitchF = Math.max(minP, Math.min(maxP, rawLocalPF));
        this.fcsPitchClamped = (rawLocalPF < minP - 0.015 ? "DEP LIMIT" : (rawLocalPF > maxP + 0.015 ? "ELEV LIMIT" : ""));
        const dpF = targetPitchF - (this.btrAimPitch || 0);
        const maxPitchRateF = (is140T ? 0.65 : (curVid === "t72" ? 0.45 * fcsMultF : 0.65)) * ringMultF;
        const maxPStepF = maxPitchRateF * dt;
        if (Math.abs(dpF) <= maxPStepF) this.btrAimPitch = targetPitchF;
        else this.btrAimPitch = (this.btrAimPitch || 0) + Math.sign(dpF) * maxPStepF;
        this.turretSlewErrorDeg = Math.abs(dyF * 180 / Math.PI);
      } else if (!this.turretFrozen) {
        this._frozenWorldDir = null;

        // True 2-Axis Gyro Stabilizer: purely cancels hull pitch/roll/yaw motion between frames
        // while keeping manual turret traverse & elevation speeds 100% consistent!
        if (fcsActive && this._prevStabVid === curVid) {
          const cy = Math.cos(this.btrTurretYaw || 0), sy = Math.sin(this.btrTurretYaw || 0);
          const cp = Math.cos(this.btrAimPitch || 0),  sp = Math.sin(this.btrAimPitch || 0);
          const prevInCur = this._tmpStabDir.set(sy * cp, sp, cy * cp)
            .applyQuaternion(this._prevStabQuat)
            .applyQuaternion(invQuat)
            .normalize();
          this.btrTurretYaw = Math.atan2(prevInCur.x, prevInCur.z);
          this.btrAimPitch = Math.max(minP, Math.min(maxP, Math.asin(Math.max(-0.99, Math.min(0.99, prevInCur.y)))));
        }

        const camDir = this._tmpCamDir;
        let pantsirAutoMode = false;
        let pantsirTargetYaw = 0, pantsirTargetPitch = 0.08;
        if (curVid === "pantsir_dev" && this.shilkaRadarOn) {
          pantsirAutoMode = true;
          const vx = this.vehicle.pos.x, vy = this.vehicle.pos.y + 3.4, vz = this.vehicle.pos.z;
          let tx = null, ty = null, tz = null;
          // Priority 1: nearest incoming hostile missile within CIWS range (1450m)
          if (this.planes && Array.isArray(this.planes.activeMissiles) && this.planes.activeMissiles.length > 0) {
            let bestD = 1450;
            for (let mi = 0; mi < this.planes.activeMissiles.length; mi++) {
              const m = this.planes.activeMissiles[mi];
              if (!m || m.fromPlayer || m.fromLocal || m.isOwner) continue;
              if (!Number.isFinite(m.gx) || !Number.isFinite(m.gy) || !Number.isFinite(m.gz)) continue;
              const dxM = m.gx - vx, dyM = m.gy - vy, dzM = m.gz - vz;
              const dm = Math.hypot(dxM, dyM, dzM);
              const closingDot = dxM * (m.vx || 0) + dyM * (m.vy || 0) + dzM * (m.vz || 0);
              if (dm < bestD && closingDot < 0) { bestD = dm; tx = m.gx; ty = m.gy; tz = m.gz; }
            }
          }
          // Priority 2: radar-locked target, else nearest radar contact (direct track — AA cannons are hitscan!)
          if (tx === null && this.planes) {
            const lk = (this.planes.getLockedTarget && this.planes.getLockedTarget())
              || (Array.isArray(this.planes.radarTargets) && this.planes.radarTargets.length > 0 ? this.planes.radarTargets[0] : null);
            if (lk && Number.isFinite(lk.gx) && Number.isFinite(lk.gz)) {
              tx = lk.gx;
              ty = Number.isFinite(lk.gy) ? lk.gy : (vy + 25);
              tz = lk.gz;
            }
          }
          if (tx !== null && ty !== null && tz !== null) {
            const dLen = Math.hypot(tx - vx, ty - vy, tz - vz);
            if (dLen > 0.01) camDir.set((tx - vx) / dLen, (ty - vy) / dLen, (tz - vz) / dLen);
            else tx = null;
          }
          if (tx !== null && Number.isFinite(camDir.x) && Number.isFinite(camDir.y) && Number.isFinite(camDir.z)) {
            const localRad = this._tmpLocalAim.copy(camDir).applyQuaternion(invQuat);
            const ny = Math.atan2(localRad.x, localRad.z);
            const np = Math.max(minP, Math.min(maxP, Math.asin(Math.max(-0.99, Math.min(0.99, localRad.y)))));
            pantsirTargetYaw = Number.isFinite(ny) ? ny : 0;
            pantsirTargetPitch = Number.isFinite(np) ? np : 0.22;
          } else {
            // Radar ON with no contacts: elevated ready stance facing forward
            pantsirTargetYaw = 0;
            pantsirTargetPitch = 0.22;
          }
          if (!Number.isFinite(this.btrTurretYaw)) this.btrTurretYaw = 0;
          if (!Number.isFinite(this.btrAimPitch)) this.btrAimPitch = 0.08;
        } else if (fcsActive && this.mouseAimHeld) {
          // 2-Axis Gyro-Stabilized World Aim Direction (decoupled from hull pitch/roll/yaw bumps!)
          camDir.set(
            Math.sin(this.fcsWorldYaw) * Math.cos(this.fcsWorldPitch),
            Math.sin(this.fcsWorldPitch),
            Math.cos(this.fcsWorldYaw) * Math.cos(this.fcsWorldPitch)
          ).normalize();
        } else {
          this.camera.getWorldDirection(camDir);
          if (fcsActive) {
            this.fcsWorldYaw = Math.atan2(camDir.x, camDir.z);
            this.fcsWorldPitch = Math.max(-0.75, Math.min(0.95, Math.asin(Math.max(-0.98, Math.min(0.98, camDir.y)))));
          }
        }
        const localAim = this._tmpLocalAim.copy(camDir).applyQuaternion(invQuat);
        const targetYaw = pantsirAutoMode ? pantsirTargetYaw : ((!fcsActive && this.mouseAimHeld) ? this.camOrbitYaw : Math.atan2(localAim.x, localAim.z));
        let dy = targetYaw - (this.btrTurretYaw || 0);
        while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
        this.turretSlewErrorDeg = Math.abs(dy * 180 / Math.PI);

        const nowCapsMs = performance.now();
        if (this._cachedCapsVid !== curVid || !this._cachedCapsTime || (nowCapsMs - this._cachedCapsTime) > 500) {
          this._cachedCapsVid = curVid;
          this._cachedCapsTime = nowCapsMs;
          this._cachedVCaps = KK.getVehicleCaps ? KK.getVehicleCaps(this.vehicle.spec || curVid) : null;
          this._cachedUpgMods = KK.UpgradeRegistry ? KK.UpgradeRegistry.computeModifiers(this.vehicle.vState, this.vehicle.spec) : null;
        }
        const vCapsLoop = this._cachedVCaps;
        const upgModsLoop = this._cachedUpgMods;
        // 100% Consistent Mechanical Turret Traverse Speed (never snaps or jumps speeds!)
        const fcsMult = ((curVid === "t72" && this.vehicle.vState.upgrades.t72SeismicFcs) ? 1.42 : 1.0) * (upgModsLoop ? upgModsLoop.turretSlewMult : 1.0);
        const ringHp = (this.tankModules && this.tankModules.turretRing !== undefined) ? this.tankModules.turretRing : 100;
        const ringMult = ringHp <= 5 ? 0.14 : (0.28 + 0.72 * (ringHp / 100));
        const baseYawRate = vCapsLoop ? vCapsLoop.turretYawRate : (is140T ? 0.70 : (curVid === "t72" ? 0.42 : (isShilka ? 1.68 : (isBm21 ? 0.36 : 0.88))));
        const tcTur = this.tankCrew;
        const gunnerMult = (tcTur && this.vehicle && this.vehicle.spec && this.vehicle.spec.isTracked)
          ? ((tcTur.gunner <= 0 || tcTur.incapacitated) ? 0.0 : (tcTur.commander <= 0 ? 0.65 : 1.0))
          : 1.0;
        const maxYawRate = baseYawRate * fcsMult * ringMult * gunnerMult;
        const maxStep = maxYawRate * dt;
        if (Math.abs(dy) <= maxStep) this.btrTurretYaw = (this.btrTurretYaw || 0) + dy;
        else this.btrTurretYaw = (this.btrTurretYaw || 0) + Math.sign(dy) * maxStep;
        while (this.btrTurretYaw > Math.PI) this.btrTurretYaw -= Math.PI * 2;
        while (this.btrTurretYaw < -Math.PI) this.btrTurretYaw += Math.PI * 2;

        // Remote Weapon Station (RWS) Independent 2-Axis Tracking
        if (vCapsLoop ? vCapsLoop.hasRws : (is140T || curVid === "t72" || curVid === "harimau")) {
          let dyRws = targetYaw - (this.p140RwsYaw || 0);
          while (dyRws > Math.PI) dyRws -= Math.PI * 2; while (dyRws < -Math.PI) dyRws += Math.PI * 2;
          const maxRwsStep = (vCapsLoop ? vCapsLoop.rwsYawRate : 2.18) * dt;
          if (Math.abs(dyRws) <= maxRwsStep) this.p140RwsYaw = (this.p140RwsYaw || 0) + dyRws;
          else this.p140RwsYaw = (this.p140RwsYaw || 0) + Math.sign(dyRws) * maxRwsStep;

          const desiredRwsP = Math.max(-0.175, Math.min(0.96, Math.asin(Math.max(-0.98, Math.min(0.98, localAim.y)))));
          const dpRws = desiredRwsP - (this.p140RwsPitch || 0);
          const maxRwsPStep = (vCapsLoop ? vCapsLoop.rwsPitchRate : 1.36) * dt;
          if (Math.abs(dpRws) <= maxRwsPStep) this.p140RwsPitch = desiredRwsP;
          else this.p140RwsPitch = (this.p140RwsPitch || 0) + Math.sign(dpRws) * maxRwsPStep;
        } else {
          this.p140RwsYaw = this.btrTurretYaw;
          this.p140RwsPitch = this.btrAimPitch;
        }

        // Consistent Mechanical Barrel Elevation Speed (hull bumps are already gyro-cancelled above when FCS is ON!)
        if (pantsirAutoMode || fcsActive || !this.mouseAimHeld) {
          const rawLocalP = pantsirAutoMode ? pantsirTargetPitch : Math.asin(Math.max(-0.99, Math.min(0.99, localAim.y)));
          const targetPitch = Math.max(minP, Math.min(maxP, rawLocalP));
          this.fcsPitchClamped = fcsActive
            ? (rawLocalP < minP - 0.015 ? "DEP LIMIT" : (rawLocalP > maxP + 0.015 ? "ELEV LIMIT" : ""))
            : "";
          const dp = targetPitch - this.btrAimPitch;
          const basePitchRate = vCapsLoop ? vCapsLoop.turretPitchRate : (is140T ? 0.45 : (curVid === "t72" ? 0.30 : (isShilka ? 1.38 : 0.65)));
          const maxPitchRate = basePitchRate * fcsMult * ringMult;
          const maxPStep = maxPitchRate * dt;
          if (Math.abs(dp) <= maxPStep) this.btrAimPitch = targetPitch;
          else this.btrAimPitch += Math.sign(dp) * maxPStep;
        } else {
          this.fcsPitchClamped = "";
        }
        this._prevStabQuat.copy(this.vehicle.quat);
        this._prevStabVid = curVid;
      } else {
        this.turretSlewErrorDeg = 0;
        this._prevStabVid = null;
      }
      if (isArmedBtr && this.mouseFireHeld) this.fireBtrTurret();
      if (isShilka && this.mouseFireHeld) this.fireShilka23mm();
      if (isBm21 && this.mouseFireHeld && this.vehicle.vState.bm21FireMode === "single") this.launchSingleBm21Rocket();
      if (curVid === "p1000_ratte" && this.mouseFireHeld && (this.ratteWeaponGroup === "secondary" || this.ratteWeaponGroup === "aa")) this.fireP140MainCannon();
      if (isBm21 && this.gradSalvoLeft > 0) {
        this.gradSalvoCd -= dt;
        if (this.gradSalvoCd <= 0) {
          this.gradSalvoCd = 0.28;
          this.gradSalvoLeft--;
          this.launchSingleBm21Rocket();
        }
      }
      if (isT72 && !modalOpen && !!(this.keys.ShiftLeft || this.keys.ShiftRight) && !this.keys.KeyT) this.fireT72Coax145();
    } else {
      this._prevStabVid = null;
    }

    // STEP IN-FLIGHT BM-21 122mm KATYUSHA & RPG-7V ROCKETS -> DIRECT VEHICLE/TANK/BUILDING HITS + CRATERS!
    const _segHitsSphere = (ax, ay, az, bx, by, bz, cx, cy, cz, r) => {
      const dx = bx - ax, dy = by - ay, dz = bz - az;
      const lenSq = dx * dx + dy * dy + dz * dz;
      let t = 0;
      if (lenSq > 1e-6) t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy + (cz - az) * dz) / lenSq));
      const px = ax + dx * t, py = ay + dy * t, pz = az + dz * t;
      const dSq = (cx - px) * (cx - px) + (cy - py) * (cy - py) + (cz - pz) * (cz - pz);
      return dSq <= r * r ? { x: px, y: py, z: pz } : null;
    };
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const rk = this.rockets[i];
      const prevGx = rk.gx, prevGy = rk.gy, prevGz = rk.gz;
      rk.age = (rk.age || 0) + dt;
      rk.life -= dt;
      rk.vy -= (rk.isRpg ? 8.5 : 26.0) * dt; // flat RPG-7V arc vs artillery arc!
      rk.gx += rk.vx * dt; rk.gy += rk.vy * dt; rk.gz += rk.vz * dt;
      this.world.toLocal(rk.gx, rk.gy, rk.gz, rk.mesh.position);
      rk.mesh.lookAt(rk.mesh.position.x + rk.vx, rk.mesh.position.y + rk.vy, rk.mesh.position.z + rk.vz);
      if (Math.random() < 0.65) this.particles.emitCrashBurst(rk.gx, rk.gy, rk.gz, 0.25, "rock", this.weather.weather);

      const gh = this.world.getTerrainInfo(rk.gx, rk.gz, false).height;
      let cHit = rk.isOwner ? this.cryptids.applyCannonHit(rk.gx, rk.gy, rk.gz, "rocket122", this.audio, 122) : { hit: false }; if (rk.isOwner && !cHit.hit) cHit = this._hitOceanCryptids(rk.gx, rk.gy, rk.gz, 48);
      let fortDirect = false;
      if (rk.isOwner && this.aiFortress) {
        for (const inst of this.aiFortress.installations) {
          if (!inst.dead && Math.hypot(inst.gx - rk.gx, inst.gy - rk.gy, inst.gz - rk.gz) < 12.0) { fortDirect = true; break; }
        }
        if (!fortDirect && this.aiFortress.pillboxes) {
          for (const pb of this.aiFortress.pillboxes) {
            if (!pb.dead && Math.hypot(pb.gx - rk.gx, pb.gy - rk.gy, pb.gz - rk.gz) < 9.5) { fortDirect = true; break; }
          }
        }
      }
      // Swept direct-hit check against cars, tanks, police patrols, NPC traffic, remote vehicles & buildings!
      let vehDirect = null;
      let hitOwnVeh = false;
      let hitOwnObb = null;
      if (!fortDirect && !cHit.hit) {
        // 1. Police / Militia / OMON BTR / Spetsnaz T-72B patrols
        if (this.militiaPatrols && this.militiaPatrols.length > 0) {
          for (const pat of this.militiaPatrols) {
            if (!pat || pat.dead) continue;
            const pRad = pat.isTank ? 4.4 : (pat.isHeavy ? 3.8 : 2.8);
            const h = _segHitsSphere(prevGx, prevGy, prevGz, rk.gx, rk.gy, rk.gz, pat.gx, pat.gy + 1.3, pat.gz, pRad);
            if (h) { vehDirect = h; break; }
          }
        }
        // 2. NPC Traffic cars (including ambient Zolotoy Police Lambos)
        if (!vehDirect && this.entities && this.entities.npcTraffic) {
          for (const nc of this.entities.npcTraffic) {
            if (!nc || nc.exploded || nc.deadTimer > 0) continue;
            const h = _segHitsSphere(prevGx, prevGy, prevGz, rk.gx, rk.gy, rk.gz, nc.gx, nc.gy + 1.15, nc.gz, 2.7);
            if (h) { vehDirect = h; break; }
          }
        }
        // 3. Remote multiplayer vehicles & planes
        if (!vehDirect && this.network && this.network.remotePlayers) {
          for (const rp of this.network.remotePlayers.values()) {
            if (!rp || rp.onFoot || rp.boat) continue;
            if (rp.plane && rp.plane.id) {
              const pSpec = KK.PLANES && KK.PLANES[rp.plane.id];
              const pRad = pSpec ? Math.max(5.0, Math.min(22.0, (pSpec.wingspan || 14) * 0.42)) : 6.0;
              const h = _segHitsSphere(prevGx, prevGy, prevGz, rk.gx, rk.gy, rk.gz, rp.plane.x, rp.plane.y, rp.plane.z, pRad);
              if (h) { vehDirect = h; break; }
            } else {
              const rRad = (rp.vehicleId && KK.VEHICLES && KK.VEHICLES[rp.vehicleId] && KK.VEHICLES[rp.vehicleId].isTracked) ? 4.4 : 2.9;
              const h = _segHitsSphere(prevGx, prevGy, prevGz, rk.gx, rk.gy, rk.gz, rp.gx, rp.gy + 1.2, rp.gz, rRad);
              if (h) { vehDirect = h; break; }
            }
          }
        }
        // 3B. Local spawned planes (parked or flying!)
        if (!vehDirect && this.planes && Array.isArray(this.planes.spawnedPlanes)) {
          for (const spPlane of this.planes.spawnedPlanes) {
            if (!spPlane) continue;
            const pRad = spPlane.spec ? Math.max(4.5, Math.min(22.0, (spPlane.spec.wingspan || 14) * 0.42)) : 6.0;
            const h = _segHitsSphere(prevGx, prevGy, prevGz, rk.gx, rk.gy, rk.gz, spPlane.gx, spPlane.gy, spPlane.gz, pRad);
            if (h && (!rk.isOwner || rk.age > 0.14)) { vehDirect = h; break; }
          }
        }
        // 4. Local vehicle (exact hull + turret OBB ray-box intersection so RPG self-tests hit the exact armor plate aimed at!)
        if (!vehDirect && this.vehicle && (!rk.isOwner || rk.age > 0.22 || (this.onFoot && rk.age > 0.02))) {
          const spL = this.vehicle.spec || {};
          const invQ = this._tmpQ1.copy(this.vehicle.quat).invert();
          const p0L = this._tmpV1.set(prevGx - this.vehicle.pos.x, prevGy - this.vehicle.pos.y, prevGz - this.vehicle.pos.z).applyQuaternion(invQ);
          const p1L = this._tmpV2.set(rk.gx - this.vehicle.pos.x, rk.gy - this.vehicle.pos.y, rk.gz - this.vehicle.pos.z).applyQuaternion(invQ);
          const dL = this._tmpV3.copy(p1L).sub(p0L);
          const testBox = (minX, maxX, minY, maxY, minZ, maxZ, part) => {
            let tMin = 0, tMax = 1, hitAx = -1, hitSign = 0;
            const axes = [
              [p0L.x, dL.x, minX, maxX, 0],
              [p0L.y, dL.y, minY, maxY, 1],
              [p0L.z, dL.z, minZ, maxZ, 2]
            ];
            for (let ai = 0; ai < 3; ai++) {
              const [o, d, bMin, bMax, ax] = axes[ai];
              if (Math.abs(d) < 1e-6) {
                if (o < bMin || o > bMax) return null;
              } else {
                let t1 = (bMin - o) / d, t2 = (bMax - o) / d, sgn = -1;
                if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sgn = 1; }
                if (t1 > tMin) { tMin = t1; hitAx = ax; hitSign = sgn; }
                if (t2 < tMax) tMax = t2;
                if (tMin > tMax) return null;
              }
            }
            const lx = p0L.x + dL.x * tMin, ly = p0L.y + dL.y * tMin, lz = p0L.z + dL.z * tMin;
            const nx = hitAx === 0 ? hitSign : 0, ny = hitAx === 1 ? hitSign : 0, nz = hitAx === 2 ? hitSign : 0;
            return { t: tMin, lx, ly, lz, nx, ny, nz, part };
          };
          const hW = (spL.bodyWidth || 2.8) * 0.5, hL = (spL.bodyLen || 5.5) * 0.5;
          const hullTop = spL.isTracked ? Math.min(1.75, (spL.bodyHeight || 2.4) * 0.68) : (spL.bodyHeight || 1.8);
          let bestB = testBox(-hW, hW, 0.25, hullTop, -hL, hL, "hull");
          if (spL.isTracked) {
            const turW = hW * 0.72, turL = hL * 0.54, turTop = (spL.bodyHeight || 2.6) + 0.25;
            const tHit = testBox(-turW, turW, hullTop - 0.15, turTop, -turL, turL, "turret");
            if (tHit && (!bestB || tHit.t < bestB.t)) bestB = tHit;
          }
          if (bestB && (!rk.isOwner || (this.onFoot ? rk.age > 0.02 : rk.age > 0.18))) {
            const wHit = this._tmpV4.set(bestB.lx, bestB.ly, bestB.lz).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
            vehDirect = { x: wHit.x, y: wHit.y, z: wHit.z };
            hitOwnVeh = true;
            hitOwnObb = bestB;
          }
        }
        // 5. Buildings
        if (!vehDirect && this.world && this.world.getBuildingCollision) {
          if (this.world.getBuildingCollision(rk.gx, rk.gz, rk.gy, 0.8)) {
            vehDirect = { x: rk.gx, y: rk.gy, z: rk.gz };
          }
        }
        // 6. Ships (direct hull impact for RPG-7V & BM-21 Grad rockets!)
        if (!vehDirect && this.boats && this.boats.raycastBoatHit) {
          const rdx = rk.gx - prevGx, rdy = rk.gy - prevGy, rdz = rk.gz - prevGz;
          const rLen = Math.hypot(rdx, rdy, rdz);
          if (rLen > 0.05) {
            const bDirect = this.boats.raycastBoatHit(prevGx, prevGy, prevGz, rdx / rLen, rdy / rLen, rdz / rLen, rLen + 1.2, { dryRun: true });
            if (bDirect && bDirect.hit) vehDirect = { x: bDirect.x, y: bDirect.y, z: bDirect.z };
          }
        }
      }
      if (vehDirect) {
        rk.gx = vehDirect.x; rk.gy = vehDirect.y; rk.gz = vehDirect.z;
      }
      if (rk.gy <= gh || cHit.hit || fortDirect || vehDirect || rk.life <= 0) {
        const hitY = Math.max(gh, rk.gy);
        const dPlayer = Math.hypot(rk.gx - this.vehicle.pos.x, rk.gz - this.vehicle.pos.z);
        this.particles.emitCrashBurst(rk.gx, hitY + 1.8, rk.gz, rk.isRpg ? 3.4 : 4.2, "rock", this.weather.weather);
        this.particles.emitCrashBurst(rk.gx, hitY + 4.5, rk.gz, rk.isRpg ? 2.2 : 3.2, "sand", this.weather.weather);
        if (rk.isOwner && this.aiFortress && this.aiFortress.applyExplosionAt) {
          this.aiFortress.applyExplosionAt(rk.gx, hitY, rk.gz, rk.isRpg ? 18.0 : 24.0, rk.isRpg ? 240 : 195, this);
        }
        if (rk.isOwner && this.boats && this.boats.applyNavalExplosionAt) {
          this.boats.applyNavalExplosionAt(rk.gx, hitY, rk.gz, rk.isRpg ? 16.0 : 24.0, rk.isRpg ? 340 : 280, { source: rk.isRpg ? "RPG-7V HEAT" : "BM-21 122mm ROCKET", game: this });
        }
        if (rk.isOwner && this._damageMilitiaPatrolsAt) this._damageMilitiaPatrolsAt(rk.gx, hitY, rk.gz, 18.0, rk.isRpg ? 280 : 180);
        // Also blast nearby NPC traffic cars & ambient Zolotoy Police cars!
        if (rk.isOwner && this.entities && this.entities.npcTraffic) {
          for (const nc of this.entities.npcTraffic) {
            if (!nc || nc.exploded || nc.deadTimer > 0) continue;
            const dNc = Math.hypot(nc.gx - rk.gx, nc.gz - rk.gz);
            if (dNc < 14.0 && Math.abs((nc.gy + 1.0) - hitY) < 9.0) {
              const dmgNc = (rk.isRpg ? 260 : 220) * Math.max(0.35, 1.0 - dNc / 15.0);
              nc.hp = (nc.hp !== undefined ? nc.hp : 100) - dmgNc;
              if (nc.hp <= 0 && this.entities._explodeNpcTrafficCar) {
                this.entities._explodeNpcTrafficCar(nc, this, rk.isRpg ? "RPG-7V HEAT" : "122mm Rocket");
              }
            }
          }
        }
        if (rk.isOwner && this.townNpcs && this.townNpcs.applyExplosionBlast) {
          this.townNpcs.applyExplosionBlast(rk.gx, hitY, rk.gz, 16.0, 1.3, this.audio, this.particles, this.ui, this, rk.isRpg ? "RPG-7V HEAT" : "122mm Rocket");
        }
        if (rk.isOwner && this.gasStations) this.gasStations.checkProjectileHit(rk.gx, hitY, rk.gz, 16.0, this, false);
        if (rk.isOwner) this._applyTreeBallistics(rk.gx, hitY, rk.gz, 180, 15.0, rk.vx, rk.vz);
        if (dPlayer < 950) {
          this.audio.playArtilleryExplosion(Math.max(0.16, 1.0 - dPlayer / 950));
          this.cameraShake = Math.max(this.cameraShake, Math.max(0, 1.0 - dPlayer / 360) * 1.15);
        }
        const ownHitInfo = hitOwnVeh ? Object.assign({ selfDirect: true, hitPeerId: (this.network && this.network.peerId) || "self" }, hitOwnObb || {}) : null;
        this._applyIncomingOrdnanceDamage(rk.gx, hitY, rk.gz, rk.isRpg ? "heat" : "rocket122", rk.isRpg ? 85 : 122, rk.isOwner, rk.ox, rk.oy, rk.oz, rk.shooterPeerId || null, ownHitInfo);
        if (rk.isOwner) {
          if (!cHit.hit) {
            const splash = this.cryptids.applyCannonHit(rk.gx, hitY, rk.gz, "rocket122", this.audio, 122);
            
          } 
          // CARVE PERMANENT TERRAIN CRATER & SYNC OVER LAN!
          const cr = 5.8 + Math.random() * 1.8, cd = 1.65 + Math.random() * 0.65;
          if (this.world.addCrater(rk.gx, rk.gz, cr, cd)) {
            this.network.send({ type: "crater_add", x: +rk.gx.toFixed(1), z: +rk.gz.toFixed(1), r: +cr.toFixed(1), d: +cd.toFixed(2) });
          }
          if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(rk.gx, rk.gz, 35)) {
            this.fatApeFarm.triggerRage(this.ui, this.audio);
          }
        }
        this.scene.remove(rk.mesh);
        rk.mesh.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        this.rockets.splice(i, 1);
      }
    }

    // Update 81mm Tucha Smoke Screen clouds!
    for (let i = this.smokeClouds.length - 1; i >= 0; i--) {
      const sc = this.smokeClouds[i];
      sc.life -= dt;
      sc.scale = Math.min(3.4, sc.scale + dt * 1.25);
      sc.gy += dt * 0.32;
      this.world.toLocal(sc.gx, sc.gy, sc.gz, sc.mesh.position);
      sc.mesh.scale.set(sc.scale, sc.scale * 0.85, sc.scale);
      sc.mesh.material.opacity = Math.max(0, (sc.life / sc.maxLife) * 0.72);
      if (sc.life <= 0) { this.scene.remove(sc.mesh); if (sc.mesh.material) sc.mesh.material.dispose(); this.smokeClouds.splice(i, 1); }
    }

    const sightEl = this._elSight || (this._elSight = document.getElementById("gunner-sight-overlay"));
    if (sightEl) {
      const showSight = isArmed && this.mouseAimHeld;
      sightEl.classList.toggle("hidden", !showSight);
      if (showSight) {
        // Compute Live Laser Rangefinder distance (5m fine stepping up to 1200m!)
        this._lrfTimer -= dt;
        if (this._lrfTimer <= 0) {
          this._lrfTimer = 0.09;
          const cDir = this._tmpCamDir; this.camera.getWorldDirection(cDir);
          const cOrig = this._tmpCamOrig.set(this.camera.position.x + this.world.originX, this.camera.position.y, this.camera.position.z + this.world.originZ);
          const tgtLrf = this._raycastFcsTargets(cOrig.x, cOrig.y, cOrig.z, cDir.x, cDir.y, cDir.z, 1200);
          let lrfRes = tgtLrf ? (Math.round(tgtLrf.t) + "m [TGT]") : ">1200m";
          const maxLrfS = tgtLrf ? Math.min(1200, tgtLrf.t) : 1200;
          for (let s = 10; s <= maxLrfS; s += 6) {
            const rx = cOrig.x + cDir.x * s, ry = cOrig.y + cDir.y * s, rz = cOrig.z + cDir.z * s;
            if (ry <= this.world.getTerrainInfo(rx, rz, false).height + 0.5) { lrfRes = s + "m"; break; }
          }
          this._lrfText = lrfRes;
          this.lastLaserDist = lrfRes;
        }
        const rngTxt = this._lrfText || ">450m";
        const isDigFcs = (!!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst) || curVid === "harimau");
        const elAn = this._elRetAn || (this._elRetAn = document.getElementById("reticle-analog-soviet"));
        const elDg = this._elRetDg || (this._elRetDg = document.getElementById("reticle-digital-fcs"));
        if (elAn) elAn.classList.toggle("hidden", isDigFcs);
        if (elDg) elDg.classList.toggle("hidden", !isDigFcs);

        // Radial Reload Progress Ring around Center Crosshair!
        const rldArc = this._elRldArc || (this._elRldArc = document.getElementById("gunner-reload-arc"));
        if (rldArc) {
          const totR = Math.max(0.5, this.t72ReloadTotal || 5.5);
          const frac = this.t72ReloadTimer > 0 ? Math.max(0, Math.min(1, 1.0 - this.t72ReloadTimer / totR)) : 1.0;
          const dashStr = (201.06 * (1.0 - frac)).toFixed(1);
          const strokeCol = this.t72ReloadTimer > 0 ? "#fbbf24" : "#34d399";
          if (rldArc._lastDash !== dashStr) { rldArc._lastDash = dashStr; rldArc.style.strokeDashoffset = dashStr; }
          if (rldArc._lastStroke !== strokeCol) { rldArc._lastStroke = strokeCol; rldArc.style.stroke = strokeCol; }
        }

        // Physical Barrel-Bore Lag Circle (shows mechanical turret slew catching up to aim crosshair!)
        const brlEl = this._elBrlCirc || (this._elBrlCirc = document.getElementById("gunner-barrel-circle"));
        if (brlEl && this._getBarrelAimWorldDir && this.camera) {
          const bDir = this._getBarrelAimWorldDir();
          if (bDir) {
            const bPt = this._tmpLeadW.set(
              this.camera.position.x + bDir.x * 260,
              this.camera.position.y + bDir.y * 260,
              this.camera.position.z + bDir.z * 260
            );
            bPt.project(this.camera);
            if (bPt.z < 1 && Math.abs(bPt.x) <= 0.98 && Math.abs(bPt.y) <= 0.98) {
              const bLeft = ((bPt.x * 0.5 + 0.5) * window.innerWidth).toFixed(1) + "px";
              const bTop  = ((-bPt.y * 0.5 + 0.5) * window.innerHeight).toFixed(1) + "px";
              if (brlEl._lastLeft !== bLeft) { brlEl._lastLeft = bLeft; brlEl.style.left = bLeft; }
              if (brlEl._lastTop !== bTop) { brlEl._lastTop = bTop; brlEl.style.top = bTop; }
              const isAl = (this.turretSlewErrorDeg || 0) < 1.8;
              if (brlEl._lastAl !== isAl) { brlEl._lastAl = isAl; brlEl.classList.toggle("aligned", isAl); }
              if (brlEl._lastHid !== false) { brlEl._lastHid = false; brlEl.classList.remove("hidden"); }
            } else {
              if (brlEl._lastHid !== true) { brlEl._lastHid = true; brlEl.classList.add("hidden"); }
            }
          }
        }

        const pipEl = this._elFcsPip || (this._elFcsPip = document.getElementById("fcs-lead-pip"));
        const fcsModeTxt = this._elFcsMode || (this._elFcsMode = document.getElementById("fcs-hud-mode"));
        const fcsZoomTxt = this._elFcsZoom || (this._elFcsZoom = document.getElementById("fcs-hud-zoom"));
        const fcsTgtTxt = this._elFcsTgt || (this._elFcsTgt = document.getElementById("fcs-hud-target"));
        const fcsLwrTxt = this._elFcsLwr || (this._elFcsLwr = document.getElementById("fcs-hud-lwr"));
        if (fcsModeTxt) {
          const limTag = this.fcsPitchClamped ? ` ⚠ ${this.fcsPitchClamped}` : "";
          const mStr = this.fcsLaserOn ? `STAB: ON [${rngTxt}]${limTag}` : `STAB: OFF [\`] • ${rngTxt}`;
          if (fcsModeTxt._lastTxt !== mStr) { fcsModeTxt._lastTxt = mStr; fcsModeTxt.textContent = mStr; }
        }
        if (fcsZoomTxt) {
          const zLabels = ["2.0×", "4.0×", "8.0×", "12.0×"];
          const zStr = `ZOOM ${zLabels[this.gunnerZoomIdx !== undefined ? this.gunnerZoomIdx : 1] || "4.0×"}`;
          if (fcsZoomTxt._lastTxt !== zStr) { fcsZoomTxt._lastTxt = zStr; fcsZoomTxt.textContent = zStr; }
        }
        if (fcsLwrTxt) {
          const lStr = (this.lwrAlertTimer > 0) ? `⚠ LWR: ${this.lwrAlertBearing}` : "";
          if (fcsLwrTxt._lastTxt !== lStr) { fcsLwrTxt._lastTxt = lStr; fcsLwrTxt.textContent = lStr; }
        }

        let leadShown = false;
        if ((isDigFcs || curVid === "t72" || (this.vehicle && this.vehicle.spec && this.vehicle.spec.hasFcs)) && this.fcsLaserOn && this.camera) {
          const cDirF = this._tmpCamDir; this.camera.getWorldDirection(cDirF);
          const cOrigF = this._tmpCamOrig.set(this.camera.position.x + this.world.originX, this.camera.position.y, this.camera.position.z + this.world.originZ);
          const tgtL = this._raycastFcsTargets(cOrigF.x, cOrigF.y, cOrigF.z, cDirF.x, cDirF.y, cDirF.z, 1200);
          if (tgtL && !this._isBeamBlockedBySmoke(cOrigF.x, cOrigF.y, cOrigF.z, cDirF.x, cDirF.y, cDirF.z, tgtL.t)) {
            let tvx = tgtL.vx || 0, tvy = tgtL.vy || 0, tvz = tgtL.vz || 0;
            const nowMsL = performance.now();
            if (!tgtL.hasVel) {
              const trk = this._fcsVelTrack;
              if (trk && trk.ref === tgtL.ref) {
                const dSec = (nowMsL - trk.tMs) * 0.001;
                if (dSec > 0.015 && dSec < 0.6) {
                  const instVx = Math.max(-140, Math.min(140, (tgtL.gx - trk.gx) / dSec));
                  const instVy = Math.max(-60,  Math.min(60,  (tgtL.gy - trk.gy) / dSec));
                  const instVz = Math.max(-140, Math.min(140, (tgtL.gz - trk.gz) / dSec));
                  trk.vx = trk.vx * 0.65 + instVx * 0.35;
                  trk.vy = trk.vy * 0.65 + instVy * 0.35;
                  trk.vz = trk.vz * 0.65 + instVz * 0.35;
                  trk.gx = tgtL.gx; trk.gy = tgtL.gy; trk.gz = tgtL.gz; trk.tMs = nowMsL;
                }
                tvx = trk.vx; tvy = trk.vy; tvz = trk.vz;
              } else {
                this._fcsVelTrack = { ref: tgtL.ref, gx: tgtL.gx, gy: tgtL.gy, gz: tgtL.gz, tMs: nowMsL, vx: 0, vy: 0, vz: 0 };
              }
            } else {
              this._fcsVelTrack = null;
            }
            const spdKmh = Math.hypot(tvx, tvz) * 3.6;
            // Use ACTUAL selected shell muzzle velocity + ballistic gravity drop!
            const vsL = this.vehicle.vState;
            let shellSpd = 1650;
            if (this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst) {
              shellSpd = vsL.p140ShellType === "ap140" ? 1850 : (vsL.p140ShellType === "hesh140" ? 780 : 720);
            } else if (curVid === "harimau") {
              shellSpd = vsL.t72ShellType === "ap" ? 1520 : 820;
            } else {
              shellSpd = vsL.t72ShellType === "ap" ? 1700 : (vsL.t72ShellType === "therm" ? 680 : 850);
            }
            const tof = tgtL.t / shellSpd;
            const gravComp = 0.5 * 9.81 * tof * tof;
            const leadW = this._tmpLeadW.set(
              (tgtL.gx + tvx * tof) - this.world.originX,
              (tgtL.gy + tgtL.aimYOff + tvy * tof + gravComp),
              (tgtL.gz + tvz * tof) - this.world.originZ
            );
            leadW.project(this.camera);
            if (leadW.z < 1 && pipEl) {
              pipEl.style.left = ((leadW.x * 0.5 + 0.5) * window.innerWidth) + "px";
              pipEl.style.top = ((-leadW.y * 0.5 + 0.5) * window.innerHeight) + "px";
              pipEl.classList.remove("hidden");
              leadShown = true;
            }
            if (fcsTgtTxt) fcsTgtTxt.textContent = `LOCK: ${tgtL.label} • ${Math.round(tgtL.t)}m • ${Math.round(spdKmh)} km/h`;
            if (tgtL.isRemotePlayer && tgtL.rp && this.network && this.network.mode !== "offline" && (!this._lastLwrSendMs || nowMsL - this._lastLwrSendMs > 500)) {
              this._lastLwrSendMs = nowMsL;
              this.network.send({ type: "lwr_ping", targetPeerId: tgtL.rp.peerId, sx: +this.vehicle.pos.x.toFixed(1), sz: +this.vehicle.pos.z.toFixed(1) });
            }
          } else {
            this._fcsVelTrack = null;
            if (fcsTgtTxt) fcsTgtTxt.textContent = tgtL ? "LOCK BROKEN (SMOKE)" : `RANGE: ${rngTxt}`;
          }
        } else {
          this._fcsVelTrack = null;
          if (fcsTgtTxt) fcsTgtTxt.textContent = "TGT: MANUAL AIM";
        }
        if (pipEl && !leadShown) pipEl.classList.add("hidden");

        const mStrip = this._elModStrip || (this._elModStrip = document.getElementById("gunner-mod-strip"));
        if (mStrip && this.tankModules) {
          const tm = this.tankModules;
          const sigM = `${Math.round(tm.turretRing)}|${Math.round(tm.gunBreech)}|${Math.round(tm.gunBarrel)}|${Math.round(tm.lwsSensor)}|${Math.round(tm.secBarrel)}`;
          if (this._lastModStripSig !== sigM) {
            this._lastModStripSig = sigM;
            const mCol = (v) => v >= 70 ? "#34d399" : (v >= 35 ? "#facc15" : "#f87171");
            mStrip.innerHTML = `<span style="color:${mCol(tm.turretRing)}">RING ${Math.round(tm.turretRing)}%</span>`
              + `<span style="color:${mCol(tm.gunBreech)}">BRCH ${Math.round(tm.gunBreech)}%</span>`
              + `<span style="color:${mCol(tm.gunBarrel)}">BARL ${Math.round(tm.gunBarrel)}%</span>`
              + `<span style="color:${mCol(tm.lwsSensor)}">LWS ${Math.round(tm.lwsSensor)}%</span>`
              + `<span style="color:${mCol(tm.secBarrel)}">SEC ${Math.round(tm.secBarrel)}%</span>`;
          }
        }
        const ammoEl = this._elAmmo || (this._elAmmo = document.getElementById("gunner-ammo-readout"));
        if (ammoEl) {
          if (this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst) {
            const vs = this.vehicle.vState;
            const shMap = { ap140: `PzFz-140 APFSDS (${vs.p140ApAmmo || 0})`, hesh140: `HESH-140 (${vs.p140HeshAmmo || 0})`, therm140: `THERMO-140 (${vs.p140ThermAmmo || 0})`, rlg140: `RLG-140K GUIDED (${vs.p140RlgAmmo || 0})` };
            const rld = this.t72ReloadTimer > 0 ? `LINEAR RAM ${this.t72ReloadTimer.toFixed(1)}s` : "BREECH READY";
            const thLbl = ["DAY", "TRI-FLIR", "RED NVD"][this.thermalMode || 0];
            const slewTag = (this.turretSlewErrorDeg || 0) > 2.2 ? `SLEW ${Math.round(this.turretSlewErrorDeg)}°` : "ON TARGET";
            ammoEl.textContent = `ZIELFALKEN-IV • ${slewTag} • LRF ${rngTxt}  |  ${shMap[vs.p140ShellType] || ""} [${rld}]  |  40mm: ${vs.p140AutoAmmo || 0}  |  ${thLbl}`;
          } else if (curVid === "harimau") {
            const vs = this.vehicle.vState;
            const shLbl = vs.t72ShellType === "ap" ? `105mm M1060 APFSDS (${vs.t72ApAmmo || 0})` : `105mm M393 HE-FRAG (${vs.t72HeAmmo || 0})`;
            const rld = this.t72ReloadTimer > 0 ? `BUSTLE LOAD: ${this.t72ReloadTimer.toFixed(1)}s` : "105mm READY";
            const thLbl = ["DAY", "FLIR THERMAL", "GREEN NVG"][this.thermalMode || 0];
            ammoEl.textContent = `COCKERILL 3105 • LRF: ${rngTxt}  |  ${shLbl} [${rld}]  |  7.62mm: ${vs.t72CoaxAmmo || 0}  |  ${thLbl} [Z]`;
          } else if (curVid === "komodo_turret") {
            const vs = this.vehicle.vState;
            const thLbl = ["DAY", "FLIR THERMAL", "GREEN NVG"][this.thermalMode || 0];
            ammoEl.textContent = `CPWS GEN 2 • LRF: ${rngTxt}  |  30mm AUTOCANNON: ${vs.btrAmmo || 0} rds  |  ${thLbl} [Z]`;
          } else if (curVid === "komodo_std") {
            const vs = this.vehicle.vState;
            ammoEl.textContent = `KOMODO CUPOLA • LRF: ${rngTxt}  |  12.7mm SMB-2 HMG: ${vs.btrAmmo || 0} rds`;
          } else if (curVid === "humvee_turret") {
            const vs = this.vehicle.vState;
            const thLbl = ["DAY", "FLIR THERMAL", "GREEN NVG"][this.thermalMode || 0];
            ammoEl.textContent = `CROWS-II RWS • LRF: ${rngTxt}  |  25mm M242: ${vs.btrAmmo || 0} rds  |  ${thLbl} [Z]`;
          } else if (isT72) {
            const vs = this.vehicle.vState;
            const shLbl = vs.t72ShellType === "therm" ? `3BK-THERM (${vs.t72ThermAmmo || 0})` : (vs.t72ShellType === "ap" ? `3BM42 APFSDS (${vs.t72ApAmmo || 0})` : `3OF26 HE-FRAG (${vs.t72HeAmmo || 0})`);
            const rld = this.t72ReloadTimer > 0 ? `AUTOLOADER: ${this.t72ReloadTimer.toFixed(1)}s` : "125mm READY";
            const thLbl = ["DAY", "FLIR THERMAL", "1PN51 NVG"][this.thermalMode || 0];
            ammoEl.textContent = `1A40 LRF: ${rngTxt}  |  ${shLbl} [${rld}]  |  14.5mm: ${vs.t72CoaxAmmo || 0}  |  ${thLbl} [Z]`;
          } else {
            if (isBm21) {
            const pitchDeg = Math.round(Math.max(0, this.btrAimPitch) * 57.3);
            const estRng = Math.round((112 * 112 * Math.sin(2 * Math.max(0.05, this.btrAimPitch))) / 26.0);
            ammoEl.textContent = `BM-21 GRAD • ELEV ${pitchDeg}° • EST RANGE ~${estRng}m  |  ${this.vehicle.vState.bm21Rockets || 0}/40 ROCKETS [${(this.vehicle.vState.bm21FireMode || "single").toUpperCase()}]`;
          } else if (isShilka) {
            const cAA = _curCaps || {};
            const parts = [`${cAA.aaLabel || "SHILKA"} • LRF ${rngTxt}`];
            if (cAA.hasAaCannon) parts.push(`${cAA.aaGunLabel || "23mm"}: ${this.vehicle.vState.shilkaAmmo || 0}/${cAA.aaCannonAmmoMax || 800}`);
            if (cAA.hasSamLauncher) {
              const sMax = cAA.samAmmoMax || 4;
              const samCnt = (this.vehicle.vState.shilkaSamAmmo !== undefined) ? this.vehicle.vState.shilkaSamAmmo : sMax;
              parts.push(`${cAA.samName || "SAM"}: ${samCnt}/${sMax} ${cAA.hasAaCannon ? "[Q]" : "[LMB/Q]"}`);
            }
            if (cAA.hasAaRadar) parts.push(`RADAR: ${this.shilkaRadarOn ? "ON" : "OFF"} [G]`);
            if (cAA.hasAaRadar || cAA.hasOpticalLock) parts.push("[SHIFT] LOCK");
            if (hasOpticNow) parts.push(`${["DAY", "FLIR THERMAL", "1PN51 NVG"][this.thermalMode || 0]} [Z]`);
            ammoEl.textContent = parts.join("  |  ");
          } else {
            ammoEl.textContent = `BPU-1 LRF: ${rngTxt}  |  KPVT 14.5mm • ${this.vehicle.vState.btrAmmo || 0}/120 RDS`;
          }
          }
        }
      }
    }
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      this.tracers[i].life -= dt;
      if (this.tracers[i].life <= 0) {
        const tm = this.tracers[i].mesh;
        if (tm && tm.userData && tm.userData._pooledTracer) {
          tm.visible = false;
        } else if (tm) {
          this.scene.remove(tm);
          if (tm.geometry && tm.geometry !== this._tracerUnitGeo) tm.geometry.dispose();
          if (tm.material) tm.material.dispose();
        }
        this.tracers.splice(i, 1);
      }
    }
    const hurrShake = (hEff && hEff.active && !hEff.inEye && hEff.intensity > 0.35) ? (hEff.intensity - 0.35) * 0.24 : 0;
    this.cameraShake = Math.max(this.cameraShake * Math.exp(-5.0 * dt), this.cryptids.cameraShakeOut || 0, (this.oceanCryptids && this.oceanCryptids.cameraShakeOut) || 0, hurrShake);
    if (this.cryptids.empTrigger) {
      this.empGlitchTimer = Math.max(this.empGlitchTimer, this.cryptids.empTrigger.dur || 6.5);
      this.empKind = this.cryptids.empTrigger.kind || "sonic";
      if (this.cryptids.empTrigger.killIgnition && this.vehicle) {
        this._engineCrankingTimer = 0;
        this.vehicle.ignitionOn = false;
        this.vehicle.engineRunning = false;
        this.vehicle.rpm = 0;
      }
    }
    if (this.empGlitchTimer > 0) {
      this.empGlitchTimer = Math.max(0, this.empGlitchTimer - dt);
      if (this.empKind === "sonic") this.cameraShake = Math.max(this.cameraShake, Math.min(0.45, this.empGlitchTimer * 0.08));
    }
    const empEl = this._elEmp || (this._elEmp = document.getElementById("emp-overlay"));
    if (empEl) {
      empEl.classList.toggle("active", this.empGlitchTimer > 0);
      empEl.classList.toggle("rad", this.empKind === "radiation");
      empEl.classList.toggle("sonic", this.empKind === "sonic");
    }
    const nearbyTownHit = this.world ? this.world.getNearbyTownInteraction(this.vehicle.pos.x, this.vehicle.pos.z) : null;
    if (this.flareCount < 6 && nearbyTownHit) this.flareCount = 6;
    {
      const curEngSpec = KK.ENGINES[this.vehicle.vState.engineId];
      const inPlaneNow = !!(this.planes && this.planes.activePlane);
      const inCarNow = (!this.onFoot && !this.ridingWithPeerId && !inBoatHelm && !inPlaneNow);
      const inCockpitNow = (inCarNow && this.camMode === 3);
      const distToCar = (inPlaneNow || inBoatHelm)
        ? 9999
        : (this.onFoot
          ? Math.hypot((this.playerFoot.x || 0) - this.vehicle.pos.x, (this.playerFoot.z || 0) - this.vehicle.pos.z)
          : 0);
      // Acoustic environment echo (city streets, towns, mountain canyons, bridges)
      let envEchoVal = 0.16;
      if (KK.ZOLOTOY_CITY) {
        const dC = Math.hypot(this.vehicle.pos.x - KK.ZOLOTOY_CITY.cx, this.vehicle.pos.z - KK.ZOLOTOY_CITY.cz);
        if (dC < 950) envEchoVal = Math.max(envEchoVal, 0.22 + Math.max(0, 1 - dC / 950) * 0.42);
      }
      if (nearbyTownHit) {
        envEchoVal = Math.max(envEchoVal, 0.36);
      }
      if (this.vehicle.pos.y > 45) {
        envEchoVal = Math.max(envEchoVal, Math.min(0.62, 0.20 + (this.vehicle.pos.y - 45) * 0.0045));
      }
      // Mechanical gear-shift clunks & sporty upshift BRAP
      if (inCarNow && this.vehicle.engineRunning && this._prevAudioGear !== undefined && this._prevAudioGear !== this.vehicle.gear) {
        if (this.audio && this.audio.playGearShift) {
          this.audio.playGearShift(this._prevAudioGear, this.vehicle.gear, driveInput.throttle, curEngSpec, this.vehicle.spec.id);
        }
      }
      this._prevAudioGear = this.vehicle.gear;
      // Mechanical handbrake ratchet zip / release clack
      const hbNow = !!(inCarNow && driveInput.handbrake);
      if (inCarNow && this._prevAudioHb !== undefined && this._prevAudioHb !== hbNow) {
        if (this.audio && this.audio.playHandbrake) this.audio.playHandbrake(hbNow);
      }
      this._prevAudioHb = hbNow;
      // Suspension compression thumps & chassis creaks over bumps / potholes / landings
      const curVy = (this.vehicle.vel && typeof this.vehicle.vel.y === "number") ? this.vehicle.vel.y : 0;
      if (inCarNow && this._prevAudioVy !== undefined && this.vehicle.lastGroundedWheels > 0) {
        const dVy = curVy - this._prevAudioVy;
        if (dVy > 1.35 && this.audio && this.audio.playSuspensionThump) {
          const isHeavyVeh = !!(this.vehicle.spec && (this.vehicle.spec.massKg > 3200 || this.vehicle.spec.isTracked));
          this.audio.playSuspensionThump(Math.min(1.0, (dVy - 0.9) / 6.2), isHeavyVeh);
        }
      }
      this._prevAudioVy = curVy;

      this._engAudioAccum = (this._engAudioAccum || 0) + dt;
      if (this._engAudioAccum >= 0.033) {
        const engDt = this._engAudioAccum;
        this._engAudioAccum = 0;
        const eo = this._engAudioOpts || (this._engAudioOpts = {});
        eo.vehicleId = this.vehicle.spec.id;
        eo.inPlane = !!(this.planes && this.planes.activePlane) || !!this.ridingPlanePeerId;
        eo.inCockpitCam = inCockpitNow;
        eo.envEcho = envEchoVal;
        eo.distToCar = distToCar;
        eo.coolantTemp = this.vehicle.coolantTemp;
        eo.egtTemp = this.vehicle.egtTemp;
        eo.brakeHeat = this.vehicle.brakeHeat || 0;
        eo.braking = !!this.vehicle.braking;
        eo.atLimiter = !!(this.vehicle.engineRunning && driveInput.throttle > 0.40 && curEngSpec && this.vehicle.rpm >= curEngSpec.redlineRpm * 0.965);
        eo.misfire = (this.vehicle.misfireTimer || 0) > 0;
        this.audio.updateEngine(
          this.vehicle.rpm,
          driveInput.throttle,
          this.vehicle.boostPsi,
          curEngSpec,
          this.vehicle.engineRunning && !inBoatHelm && !(this.planes && this.planes.activePlane) && !this.ridingPlanePeerId,
          this.onFoot,
          this.weather.weather,
          !!this.vehicle.vState.upgrades.twinTurboKit,
          !!this.vehicle.spec.isTracked,
          this.vehicle.speedKmh,
          engDt,
          eo
        );
      }
    }
    const lPos = this._tmpLPos || (this._tmpLPos = { x: 0, y: 0, z: 0 });
    if (activePlaneNow) { lPos.x = activePlaneNow.gx; lPos.y = activePlaneNow.gy; lPos.z = activePlaneNow.gz; }
    else if (this.onFoot) { lPos.x = this.playerFoot.x; lPos.y = this.playerFoot.y; lPos.z = this.playerFoot.z; }
    else { lPos.x = this.vehicle.pos.x; lPos.y = this.vehicle.pos.y; lPos.z = this.vehicle.pos.z; }
    const lRight = this._tmpLRight.set(1, 0, 0).applyQuaternion(this.camera.quaternion);
    this._remEngAudioAccum = (this._remEngAudioAccum || 0) + dt;
    if (this._remEngAudioAccum >= 0.04) {
      this._remEngAudioAccum = 0;
      this.audio.updateRemoteEngines(this.network.remotePlayers, lPos, lRight, this.entities ? this.entities.npcTraffic : null);
    }
    if (this.planes && _syncedFlyList) {
      // Re-sync remote plane local meshes if world floating-origin shifted this frame (zero passenger jump!)
      for (const entryP of this.planes.remotePlanes.values()) {
        if (entryP.mesh) this.world.toLocal(entryP.gx, entryP.gy, entryP.gz, entryP.mesh.position);
      }
      // Include ambient/NPC flying jets (recon patrol jets + Zolotoy Airport ambient airliner) for miles-away jet rumble!
      const allFlyList = _syncedFlyList.slice();
      if (this.world && this.world.reconJets) {
        for (let rj = 0; rj < this.world.reconJets.length; rj++) {
          const j = this.world.reconJets[rj];
          if (j && !j.dead) {
            allFlyList.push({ gx: j.gx, gy: j.gy, gz: j.gz, vx: j.vx || 0, vy: j.vy || 0, vz: j.vz || 0, engineType: j.engineType || "afterburner" });
          }
        }
      }
      const zAj = this.world && this.world.zolotoyAmbientJet;
      if (zAj && zAj.active && zAj.gx !== undefined) {
        allFlyList.push({ gx: zAj.gx, gy: zAj.gy, gz: zAj.gz, vx: zAj.vx || 0, vy: zAj.vy || 0, vz: zAj.vz || 0, engineType: "jet" });
      }
      if (this.audio && this.audio.updateRemotePlaneFlyovers) {
        this.audio.updateRemotePlaneFlyovers(allFlyList, lPos, lRight, dt);
      }
    }

    if (this.waypoint) {
      const wpKey = `${Math.round(this.waypoint.x)},${Math.round(this.waypoint.z)}`;
      if (wpKey !== this._cachedWpKey) {
        this._cachedWpKey = wpKey;
        this._cachedWpY = this.world.getTerrainInfo(this.waypoint.x, this.waypoint.z, false).height;
      }
      this.world.toLocal(this.waypoint.x, this._cachedWpY + 75, this.waypoint.z, this.wpBeacon.position);
      this.wpBeacon.visible = true;
    } else { this.wpBeacon.visible = false; }

    const myBoatMount = this.remoteBoatMount
      ? { ownerPeerId: this.remoteBoatMount.ownerPeerId, boatId: this.remoteBoatMount.boatId, bayIdx: this.remoteBoatMount.bayIdx, bx: this.remoteBoatMount.bx, bz: this.remoteBoatMount.bz, deckY: this.remoteBoatMount.deckY }
      : (localOwnBoatMount ? { ownerPeerId: this.network.peerId, boatId: localOwnBoatMount.boat.id, bayIdx: localOwnBoatMount.entry.bayIdx, bx: localOwnBoatMount.entry.x, bz: localOwnBoatMount.entry.z, deckY: localOwnBoatMount.boat.spec.deckY } : null);
    const rFracNet = (this.t72ReloadTimer > 0 && this.t72ReloadTotal > 0) ? Math.max(0, Math.min(1, 1.0 - this.t72ReloadTimer / this.t72ReloadTotal)) : 0;
    const footReloadNet = (this._gunReloadTimer > 0 && this._gunReloadTotal > 0) ? Math.max(0, Math.min(1, 1.0 - this._gunReloadTimer / this._gunReloadTotal)) : 0;
    const footBoltNet = (this._gunBoltTimer > 0 && this._gunBoltTotal > 0) ? Math.max(0, Math.min(1, 1.0 - this._gunBoltTimer / this._gunBoltTotal)) : 0;
    const forceCharNow = !!this._forceCharSync;
    if (this._forceCharSync) this._forceCharSync = false;
    const isOnlineNet = !!(this.network && this.network.mode && this.network.mode !== "offline");
    let netExtra = this._netExtraState;
    if (!netExtra) netExtra = this._netExtraState = {};
    netExtra.turretPopY = this.turretPopY;
    netExtra.turretPopPitch = this.turretPopPitch;
    netExtra.turretPopRoll = this.turretPopRoll;
    netExtra.cookoff = this.cookoffJetTimer > 0;
    netExtra.reloadFrac = rFracNet;
    netExtra.ridingWithPeerId = this.ridingWithPeerId || null;
    netExtra.ridingPlanePeerId = this.ridingPlanePeerId || null;
    netExtra.charProfile = this.characterProfile || KK.DEFAULT_CHARACTER;
    netExtra.eqWeapon = this.equippedWeaponId || null;
    netExtra.footReloadFrac = footReloadNet;
    netExtra.footBoltFrac = footBoltNet;
    netExtra.footAiming = !!this.footAiming;
    netExtra.footAimPitch = this.footAimPitch || 0;
    netExtra.footCrouch = !!(this.footCrouching || (this.keys && this.keys.ControlLeft));
    netExtra.isSitting = !!(this.playerFoot && (this.playerFoot.seated || this.playerFoot.lazyTube));
    netExtra.isSleeping = !!(this.playerFoot && this.playerFoot.sleeping);
    netExtra.isCooking = !!(this.playerFoot && (this.playerFoot.cookingTimer || 0) > 0);
    netExtra.isJumping = !!(this.playerFoot && !this.playerFoot.onGround && !this.playerFoot.seated && !this.playerFoot.sleeping && !this.playerFoot.lazyTube);
    netExtra.lazyTube = !!(this.playerFoot && this.playerFoot.lazyTube);
    netExtra.footEmote = (this.onFootEmoteTimer > 0 ? this.onFootEmote : null);
    netExtra.parachuting = !!(this.playerParachute && this.playerParachute.active);
    netExtra.chuteOpen = !!(this.playerParachute && this.playerParachute.deployed);
    netExtra.wantedStars = this.wantedStars || 0;
    netExtra.playerHp = this.playerHp !== undefined ? this.playerHp : 100;
    netExtra.bounty = this.playerBounty || 0;
    netExtra.playerDead = !!this.playerDead;
    netExtra.knockRagdoll = !!this._knockRagdoll;
    netExtra.inTutorial = !this.tutorialComplete;
    let profSummary = null;
    if (isOnlineNet) {
      const nowProfMs = performance.now();
      if (!this._cachedProfSummary || nowProfMs - (this._cachedProfSummaryAt || 0) >= 1000) {
        this._cachedProfSummary = this.getLocalProfileSummary();
        this._cachedProfSummaryAt = nowProfMs;
      }
      profSummary = this._cachedProfSummary;
    }
    this.network.broadcastPlayerState(dt, this.vehicle, this.playerFoot, this.onFoot, this.trailer, this.wipersOn, !!this.timedWork, this.btrTurretYaw, this.carriedByPeerId, forceCharNow, this.barrelHeat, this.p140RwsYaw, this.p140RwsPitch, this.btrAimPitch, this.autoBarrelHeat, this.boats ? this.boats.activeBoat : null, myBoatMount, netExtra, postPlaneNow, profSummary);
    const lerpF = 1.0 - Math.exp(-11.0 * dt);
    const nowLoopMs = performance.now();
    for (const rp of this.network.remotePlayers.values()) {
      // 1. True forward dead-reckoning (advances predicted target along vx/vz so remote cars NEVER rubberband!)
      if (rp._predX === undefined) { rp._predX = rp.tx; rp._predY = rp.ty; rp._predZ = rp.tz; }
      const rxAge = (nowLoopMs - (rp._rxTime || nowLoopMs)) * 0.001;
      if (rxAge < 0.35) {
        rp._predX += (rp.vx || 0) * dt;
        rp._predZ += (rp.vz || 0) * dt;
      }
      const dErrSq = (rp._predX - rp.gx) ** 2 + (rp._predZ - rp.gz) ** 2;
      if (dErrSq > 16000) {
        rp.gx = rp._predX; rp.gy = rp._predY; rp.gz = rp._predZ;
      } else {
        rp.gx += (rp.vx || 0) * dt + (rp._predX - rp.gx) * lerpF;
        rp.gy += (rp._predY - rp.gy) * lerpF;
        rp.gz += (rp.vz || 0) * dt + (rp._predZ - rp.gz) * lerpF;
      }

      // Tutorial Instancing in Multiplayer: players currently in the tutorial are invisible & phased out to others!
      if (rp.inTutorial) {
        if (rp.rig && rp.rig.root) rp.rig.root.visible = false;
        if (rp.avatar) rp.avatar.visible = false;
        if (rp.trailerRig && rp.trailerRig.root) rp.trailerRig.root.visible = false;
        continue;
      }

      let weldedQuat = null;

      // 2. ZERO-LAG 60 FPS LOCAL PARENT-LOCK: If this comrade's car is loaded on OUR trailer, glue it directly to our 60 FPS trailer deck!
      if (rp.carriedByPeerId === this.network.peerId && this.trailer) {
        const tq = this._tmpQ1.setFromEuler(this._tmpEuler.set(this.trailer.pitch || 0, this.trailer.yaw || 0, this.trailer.roll || 0, "YXZ"));
        const dOff = this._tmpRpOff.set(0, 1.18, -0.15).applyQuaternion(tq);
        rp.gx = this.trailer.pos.x + dOff.x;
        rp.gy = this.trailer.pos.y + dOff.y;
        rp.gz = this.trailer.pos.z + dOff.z;
        weldedQuat = tq;
      } else if (rp.boatMount && this.boats) {
        // ZERO-LAG 60 FPS DECK WELD: If this comrade's car is mounted on our boat OR another remote boat, weld it directly to its bay!
        const hostBoat = (rp.boatMount.ownerPeerId === this.network.peerId)
          ? this.boats.spawnedBoats.find((b) => b.id === rp.boatMount.boatId)
          : this.boats.remoteBoats.get(rp.boatMount.ownerPeerId);
        if (hostBoat) {
          const wP = this.boats.boatLocalToWorld(hostBoat, rp.boatMount.bx || 0, (rp.boatMount.deckY || hostBoat.spec.deckY) + 0.06, rp.boatMount.bz || 0);
          rp.gx = wP.x; rp.gy = wP.y; rp.gz = wP.z;
          weldedQuat = this._tmpQ1.setFromEuler(this._tmpEuler.set(hostBoat.pitch || 0, hostBoat.yaw || 0, hostBoat.roll || 0, "YXZ"));
        }
      }

      // v18.3 Count ALL seated passengers inside this remote car (including US if we are riding with them!)
      let rpPasCnt = (this.ridingWithPeerId === rp.peerId) ? 1 : 0;
      for (const otherP of this.network.remotePlayers.values()) {
        if (otherP.peerId !== rp.peerId && otherP.ridingWithPeerId === rp.peerId) rpPasCnt++;
      }
      const rpDistSq = (rp.gx - focusGx) ** 2 + (rp.gz - focusGz) ** 2;
      const rpHideForMode = !!(rp.plane || rp.boat);
      const rpVisibleNow = (rpDistSq < 1440000) && !rpHideForMode; // Keep parked cars visible when player is on foot!
      const fovScaleTag = Math.max(0.20, Math.min(1.10, Math.tan(((this.camera ? this.camera.fov : 62) * Math.PI) / 360) / 0.6009));
      const tagAimFade = (this.footAiming || this.mouseAimHeld || this.navalSightOn) ? 0.16 : 0.90;
      if (rp.vehTag) {
        rp.vehTag.visible = !rp.onFoot;
        const bx = rp.vehTag.userData._baseScaleX || 1.85, by = rp.vehTag.userData._baseScaleY || 0.36;
        rp.vehTag.scale.set(bx * fovScaleTag, by * fovScaleTag, 1);
        if (rp.vehTag.material) rp.vehTag.material.opacity = tagAimFade;
      }
      if (rp.avatar && rp.avatar.userData && rp.avatar.userData.tag) {
        const aTag = rp.avatar.userData.tag;
        const bx = aTag.userData._baseScaleX || 1.15, by = aTag.userData._baseScaleY || 0.22;
        aTag.scale.set(bx * fovScaleTag, by * fovScaleTag, 1);
        if (aTag.material) aTag.material.opacity = tagAimFade;
      }
      if (rp.rig) {
        rp.rig.root.visible = rpVisibleNow;
        if (rpVisibleNow) {
          this.world.toLocal(rp.gx, rp.gy, rp.gz, rp.rig.root.position);
          const qCur = this._tmpQ2.set(rp.qx, rp.qy, rp.qz, rp.qw);
          if (weldedQuat) {
            qCur.copy(weldedQuat);
          } else {
            qCur.slerp(this._tmpQ1.set(rp.tqx, rp.tqy, rp.tqz, rp.tqw), lerpF);
          }
          rp.qx = qCur.x; rp.qy = qCur.y; rp.qz = qCur.z; rp.qw = qCur.w;
          rp.rig.root.quaternion.copy(qCur);
          const pCol = rp.paintColor || "#5b6d5b";
          if (rp._lastPaintColor !== pCol) {
            rp._lastPaintColor = pCol;
            rp.rig.baseColor.set(pCol);
          }
          if (rp.paintFinish && rp.rig.paintFinish !== rp.paintFinish && rp.rig.applyPaintFinish) {
            rp.rig.applyPaintFinish(rp.paintFinish);
          }
          if (rp.rig.setLicensePlate) {
            const plateSig = `${rp.customPlate || ""}|${rp.plateStyle || "white"}`;
            if (rp._lastPlateSig !== plateSig) {
              rp._lastPlateSig = plateSig;
              rp.rig.setLicensePlate(rp.customPlate || "", rp.plateStyle || "white");
            }
          }
          rp.rig.updateVisuals(dt, {
          wheelOffsets: rp.wheelOffsets, wheelSpins: rp.wheelSpins, blownTires: rp.blownTires, steerAngle: rp.steerAngle,
          camberDeg: rp.camberDeg, toeDeg: 0, headlights: rp.headlights, glassHp: rp.glassHp !== undefined ? rp.glassHp : 100, lightbar: rp.lightbar, hasLightbar: rp.hasLightbar, headlightL: rp.headlightL, headlightR: rp.headlightR, wipersOn: rp.wipersOn, inCockpitCam: false, isEmpty: !!(rp.onFoot || rp.plane || rp.boat || rp.ridingWithPeerId || rp.ridingPlanePeerId), hasPassenger: rpPasCnt > 0, passengerCount: rpPasCnt, hasBtrTurret: !!rp.hasBtrTurret, turretYaw: rp.turretYaw || 0, gunPitch: rp.gunPitch || 0, rwsYaw: rp.rwsYaw !== undefined ? rp.rwsYaw : (rp.turretYaw || 0), rwsPitch: rp.rwsPitch || 0, autoBarrelHeat: rp.autoBarrelHeat || 0, t72Upgrades: { sturmKit: false }, isSchreckensfurst: !!(KK.VEHICLES && KK.VEHICLES[rp.vehicleId] && KK.VEHICLES[rp.vehicleId].isSchreckensfurst),
          braking: rp.braking, reversing: false, hazards: false, hoodOpen: false,
          trackL: rp.trackL !== undefined ? rp.trackL : 100, trackR: rp.trackR !== undefined ? rp.trackR : 100, turretPopY: rp.turretPopY || 0, turretPopPitch: rp.turretPopPitch || 0, turretPopRoll: rp.turretPopRoll || 0, reloadFrac: rp.reloadFrac || 0, smokeLevel: (rp.smokeLevel && rp.smokeLevel > 0.15) ? rp.smokeLevel : 0, dirtLevel: rp.dirtLevel, snowLevel: rp.snowLevel || 0, backfireTimer: rp.backfireTimer,
          cargoTilt: 0, rideHeight: rp.rideHeight, thermalMode: this.thermalMode || 0, coolantTemp: rp.coolantTemp !== undefined ? rp.coolantTemp : 82, egtTemp: rp.egtTemp !== undefined ? rp.egtTemp : 320, barrelHeat: rp.barrelHeat || 0, speedKmh: Math.hypot(rp.vx || 0, rp.vz || 0) * 3.6
          });
          if (Array.isArray(rp.rig.ratteRearTurrets)) {
            for (let ri = 0; ri < rp.rig.ratteRearTurrets.length; ri++) {
              const rrt = rp.rig.ratteRearTurrets[ri];
              if (rrt && rrt.yawPiv) rrt.yawPiv.rotation.y = rp.turretYaw || 0;
              if (rrt && rrt.pitchPiv) rrt.pitchPiv.rotation.x = -(rp.gunPitch || 0);
            }
          }
        }
      }
      if (rp.cookoff && this.particles && Math.hypot(rp.gx - this.vehicle.pos.x, rp.gz - this.vehicle.pos.z) < 420) {
        this.particles.emitRGB(
          rp.gx + (Math.random() - 0.5) * 0.8, (rp.gy || 0) + 2.3, rp.gz + (Math.random() - 0.5) * 0.8,
          (Math.random() - 0.5) * 2.4, 11.0 + Math.random() * 6.0, (Math.random() - 0.5) * 2.4,
          1.0, 0.72, 0.18, 0.55, 1.5, 1.4
        );
      }
      if (this.remoteDustEnabled && !rp.onFoot && Math.hypot(rp.gx - this.vehicle.pos.x, rp.gz - this.vehicle.pos.z) < 260) {
        this.particles.emitRemoteWheelSpray(rp, this.world, this.weather.weather, dt);
      }
      if (rp._cpDirty && rp.charProfile) {
        rp._cpDirty = false;
        if (rp.avatar) { this.scene.remove(rp.avatar); if (this._disposeObject3D) this._disposeObject3D(rp.avatar); }
        rp.avatar = KK.VehicleBuilder.buildHumanAvatar(rp.callsign, 0x3a86ff, rp.charProfile);
        rp._tubeMesh = null;
        this.scene.add(rp.avatar);
      }
      if (rp.avatar) {
        const showStanding = !!(rp.onFoot && !rp.ridingWithPeerId && !rp.ridingPlanePeerId && !rp.plane && !rp.boat);
        rp.avatar.visible = showStanding;
        if (showStanding) {
          if (rp._visFootX === undefined) { rp._visFootX = rp.footX; rp._visFootY = rp.footY; rp._visFootZ = rp.footZ; rp._walkPhase = 0; }
          const prevFX = rp._visFootX, prevFZ = rp._visFootZ;
          const fLerp = Math.min(1, dt * 14);
          rp._visFootX += (rp.footX - rp._visFootX) * fLerp;
          rp._visFootY += (rp.footY - rp._visFootY) * fLerp;
          rp._visFootZ += (rp.footZ - rp._visFootZ) * fLerp;
          const rpBits = rp.rpFlags || 0;
          const rpSit   = !!(rpBits & 1);
          const rpSleep = !!(rpBits & 2);
          const rpCook  = !!(rpBits & 4);
          const rpJump  = !!(rpBits & 8);
          const rpCrouch= !!(rpBits & 16);
          const rpTube  = !!(rpBits & 32);
          const moveSpd = Math.hypot(rp._visFootX - prevFX, rp._visFootZ - prevFZ) / Math.max(0.008, dt);
          const isRemMoving = moveSpd > 0.35 && !rp.parachuting && !rpSit && !rpSleep;
          if (isRemMoving) rp._walkPhase = (rp._walkPhase || 0) + dt * Math.min(9.5, moveSpd) * 2.2;
          this.world.toLocal(rp._visFootX, rp._visFootY, rp._visFootZ, rp.avatar.position);
          const showRagPose = !!(rp.playerDead || rp.isRagdoll);
          if (showRagPose) {
            rp.avatar.rotation.set(Math.PI * 0.46, rp.footYaw, 0.22);
          } else {
            rp.avatar.rotation.set(0, rp.footYaw, 0);
          }
          // Show floating Lazy River Donut Tube on remote players when riding the lazy river!
          if (rpTube && !rp._tubeMesh) {
            if (!this._sharedRemoteTubeGeo) {
              this._sharedRemoteTubeGeo = new THREE.TorusGeometry(0.56, 0.20, 10, 20);
              this._sharedRemoteTubeMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.32 });
            }
            rp._tubeMesh = new THREE.Mesh(this._sharedRemoteTubeGeo, this._sharedRemoteTubeMat);
            rp._tubeMesh.rotation.x = Math.PI * 0.5;
            rp._tubeMesh.position.set(0, 0.14, 0.10);
            rp.avatar.add(rp._tubeMesh);
          }
          if (rp._tubeMesh) rp._tubeMesh.visible = rpTube;
          if (rp.avatar.userData && rp.avatar.userData.animate) {
            rp.avatar.userData.animate(
              rp._walkPhase || 0,
              isRemMoving,
              false,
              !!rp.repairing,
              moveSpd > 5.4,
              rp.eqWeapon || null,
              {
                dt,
                reloadFrac: rp.footReloadFrac || 0,
                boltFrac: rp.footBoltFrac || 0,
                isAiming: !!rp.footAiming,
                aimPitch: rp.footAimPitch || 0,
                parachuting: !!rp.parachuting,
                chuteOpen: !!rp.chuteOpen,
                emote: rp.footEmote || null,
                isDead: showRagPose,
                isSitting: rpSit,
                isSleeping: rpSleep,
                isCooking: rpCook,
                isJumping: rpJump,
                isCrouching: rpCrouch
              }
            );
          }
        }
      }
      // v18.3 SOLID FRIEND CAR-TO-CAR COLLISION (Only when BOTH players are actually driving their cars & NOT in tutorial!)
      if (this.tutorialComplete && !this.onFoot && !this.ridingWithPeerId && !this.ridingPlanePeerId && !postPlaneNow && !activeBoatNow && !this.carriedByPeerId && !rp.onFoot && !rp.plane && !rp.boat && !rp.carriedByPeerId && !this.remoteBoatMount && !rp.boatMount && this.vehicle) {
        const dxC = this.vehicle.pos.x - rp.gx;
        const dzC = this.vehicle.pos.z - rp.gz;
        const dyC = Math.abs(this.vehicle.pos.y - rp.gy);
        if (dyC < 3.2 && Math.abs(dxC) < 11 && Math.abs(dzC) < 11) {
          const rSpec = (KK.VEHICLES && KK.VEHICLES[rp.vehicleId]) ? KK.VEHICLES[rp.vehicleId] : { bodyWidth: 2.1, bodyLen: 4.6, massKg: 2000 };
          const mySp = this.vehicle.spec;
          const invQ = this._tmpQ1.set(rp.qx || 0, rp.qy || 0, rp.qz || 0, rp.qw || 1).normalize().invert();
          const relL = this._tmpRpRel.set(dxC, 0, dzC).applyQuaternion(invQ);
          const myR = Math.max(mySp.bodyWidth || 2.0, (mySp.bodyLen || 4.4) * 0.44) * 0.50;
          const rHW = (rSpec.bodyWidth || 2.1) * 0.50;
          const rHL = (rSpec.bodyLen || 4.6) * 0.48;
          const clampX = Math.max(-rHW, Math.min(rHW, relL.x));
          const clampZ = Math.max(-rHL, Math.min(rHL, relL.z));
          let ox = relL.x - clampX, oz = relL.z - clampZ;
          let d2 = ox * ox + oz * oz;
          if (d2 < myR * myR) {
            let nlx = 0, nlz = 1, pen = 0;
            if (d2 > 1e-4) {
              const d = Math.sqrt(d2);
              nlx = ox / d; nlz = oz / d; pen = myR - d;
            } else {
              const pxPen = rHW - Math.abs(relL.x), pzPen = rHL - Math.abs(relL.z);
              if (pxPen < pzPen) { nlx = relL.x >= 0 ? 1 : -1; nlz = 0; pen = pxPen + myR; }
              else { nlx = 0; nlz = relL.z >= 0 ? 1 : -1; pen = pzPen + myR; }
            }
            const qRem = this._tmpQ2.set(rp.qx || 0, rp.qy || 0, rp.qz || 0, rp.qw || 1).normalize();
            const nW = this._tmpRpNorm.set(nlx, 0, nlz).applyQuaternion(qRem).normalize();
            const myM = mySp.massKg || 2000, rM = rSpec.massKg || 2000;
            const myShare = Math.max(0.18, Math.min(0.88, rM / (myM + rM)));
            this.vehicle.pos.x += nW.x * pen * Math.max(0.65, myShare);
            this.vehicle.pos.z += nW.z * pen * Math.max(0.65, myShare);

            const rvx = this.vehicle.vel.x - (rp.vx || 0);
            const rvz = this.vehicle.vel.z - (rp.vz || 0);
            const vn = rvx * nW.x + rvz * nW.z;
            if (vn < 0) {
              const relSpd = -vn;
              const bounce = 1.32;
              this.vehicle.vel.x -= nW.x * vn * bounce * myShare;
              this.vehicle.vel.z -= nW.z * vn * bounce * myShare;
              const nowB = performance.now();
              if (relSpd > 2.2 && (!rp._carBumpCd || nowB > rp._carBumpCd)) {
                rp._carBumpCd = nowB + 180;
                if (this.audio && this.audio.playCrash) {
                  this.audio.playCrash(Math.min(1.0, 0.30 + relSpd * 0.065), "player", { isHeavy: (myM > 5500 || rM > 5500) });
                } else if (this.audio) {
                  this.audio.playImpact(Math.min(1.0, 0.25 + relSpd * 0.065));
                }
                if (this.network && this.network.sendCarBump) {
                  const pushMag = Math.min(28, relSpd * (1.0 - myShare) * 1.45);
                  this.network.sendCarBump(rp.peerId, -nW.x * pushMag, Math.min(2.2, pushMag * 0.08), -nW.z * pushMag, (Math.random() - 0.5) * 2.4);
                }
              }
            }
          }
        }
      }
      if (rp.trailer) {
        if (!rp.trailerRig || rp.trailerRig.spec.id !== rp.trailer.id) {
          if (rp.trailerRig) {
            this.scene.remove(rp.trailerRig.root);
            if (this._disposeObject3D) this._disposeObject3D(rp.trailerRig.root);
          }
          rp.trailerRig = KK.TrailerBuilder.buildTrailer(rp.trailer.id);
          rp.trailerRig._lastCc = -1;
          this.scene.add(rp.trailerRig.root);
        }
        if (rp._trX === undefined) { rp._trX = rp.trailer.x; rp._trY = rp.trailer.y; rp._trZ = rp.trailer.z; rp._trYaw = rp.trailer.yaw || 0; }
        rp._trX += (rp.vx || 0) * dt * 0.65 + (rp.trailer.x - rp._trX) * lerpF;
        rp._trY += (rp.trailer.y - rp._trY) * lerpF;
        rp._trZ += (rp.vz || 0) * dt * 0.65 + (rp.trailer.z - rp._trZ) * lerpF;
        let dTrY = (rp.trailer.yaw || 0) - rp._trYaw;
        while (dTrY > Math.PI) dTrY -= Math.PI * 2; while (dTrY < -Math.PI) dTrY += Math.PI * 2;
        rp._trYaw += dTrY * lerpF;
        this.world.toLocal(rp._trX, rp._trY, rp._trZ, rp.trailerRig.root.position);
        rp.trailerRig.root.rotation.set(rp.trailer.p || 0, rp._trYaw, rp.trailer.r || 0, "YXZ");
        if (rp.trailerRig._lastCc !== rp.trailer.cc) {
          rp.trailerRig._lastCc = rp.trailer.cc;
          rp.trailerRig.setCargoVisual(rp.trailer.cc || 0, rp.trailer.ct || "logs", true);
        }
        const carSig = rp.trailer.car ? (rp.trailer.car.vid + "_" + rp.trailer.car.col) : "";
        if (rp.trailerRig._lastCarSig !== carSig) {
          rp.trailerRig._lastCarSig = carSig;
          rp.trailerRig.setCarriedCarVisual(rp.trailer.car || null);
        }
      } else if (rp.trailerRig) {
        this.scene.remove(rp.trailerRig.root);
        if (this._disposeObject3D) this._disposeObject3D(rp.trailerRig.root);
        rp.trailerRig = null;
      }
    }

    this._ctxPromptAccum = (this._ctxPromptAccum || 0) + dt;
    if (this._ctxPromptAccum >= 0.10) { this._ctxPromptAccum = 0; this._updateContextPrompt(); }
    this._updateCamera(dt, focusLocal);

    // v19.2 3D-to-2D Tracking Radar HUD Box + Dynamic Ballistic Lead Pipper (Warplanes & Radar/Optical AA!)
    if (this.planes) {
      const _hasGroundLockHud = !!(isShilka && _curCaps && (_curCaps.hasAaRadar || _curCaps.hasOpticalLock));
      if (activePlaneNow && activePlaneNow.spec.military && !modalOpen) {
        this.planes.updateRadarHUD(this.camera, this, dt, "plane");
      } else if (_hasGroundLockHud && !modalOpen) {
        this.planes.updateRadarHUD(this.camera, this, dt, "shilka");
      } else if (this.onFoot && this.equippedWeaponId === "igla" && !modalOpen) {
        this.planes.updateRadarHUD(this.camera, this, dt, "manpads");
      } else if (!this.onFoot && !modalOpen && this.boats && this.boats.activeBoat && this.boats.activeBoat.spec && this.boats.activeBoat.spec.armed && this.boats.updateNavalRadarHUD) {
        if (this.planes.hidePlaneOnlyReticles) this.planes.hidePlaneOnlyReticles(this);
        this.boats.updateNavalRadarHUD(this.camera, this, this.planes);
      } else {
        this.planes.hideRadarHUD(this);
      }
    }

    this._tickPointDefenseAndRatte(dt, inGroundArmedNow, _curCaps, curVid);

    // Underwater Blue Screen Tint + Muffled Aquatic Audio + Dynamic Wind/Biome Ambience!
    const camGx = this.camera.position.x + this.world.originX;
    const camGz = this.camera.position.z + this.world.originZ;
    const waterSurfCam = this.world.getWaterSurfaceAt(camGx, camGz);
    const camUnderwater = (waterSurfCam > -5000 && this.camera.position.y < waterSurfCam + 0.08);
    const vehUnderwater = (!this.onFoot && !inBoatHelm && !isCarOnAnyBoat && !this.vehicle.spec.amphibious && this.vehicle.inWaterDepth > 1.35);
    const isUnderwater = camUnderwater || vehUnderwater;
    if (this.vehicle.spec.isTracked && this.vehicle.vState.upgrades.t72Snorkel && this.vehicle.inWaterDepth > 1.2 && Math.random() < 0.45) {
      this.particles.emitFrostOrSand(this.vehicle.pos.x, this.vehicle.pos.y + 1.8, this.vehicle.pos.z, true, 2);
    }

    const uwEl = this._elUnderwater || (this._elUnderwater = document.getElementById("underwater-overlay"));
    if (uwEl) {
      uwEl.classList.toggle("active", isUnderwater);
    }

    // Throttle heavy biome/river/environment audio evaluation to 15Hz (saves CPU on low-end PCs!)
    this._envAudioAccum = (this._envAudioAccum || 0) + dt;
    if (this._envAudioAccum >= 0.066) {
      const envDt = this._envAudioAccum;
      this._envAudioAccum = 0;
      const rcAud = this.world.getRiverChannel(focusGx, focusGz);
      const inHousingIsland = !!(this.housingDistrict && this.housingDistrict.isInsideSanctuary && this.housingDistrict.isInsideSanctuary(focusGx, focusGz));
      const inCafe = !!(inHousingIsland && this.housingDistrict && Math.abs(focusGx - (this.housingDistrict.cfg.x - 76)) < 11 && Math.abs(focusGz - (this.housingDistrict.cfg.z + 88)) < 8);
      this.audio.updateEnvironment(envDt, {
        underwater: isUnderwater,
        altitude: focusGy,
        speedKmh: this.vehicle.speedKmh,
        weather: this.weather.weather,
        isNight: this.weather.isNight,
        biomes: this.world.getBiomeWeights(focusGx, focusGz),
        riverDist: rcAud.seg ? rcAud.dist : 999,
        inSanctuary: this.fatApeFarm.isInsideSanctuary(focusGx, focusGz) || this.buttonsMesa.isInsideSanctuary(focusGx, focusGz) || inHousingIsland,
        inHousingIsland,
        inCafe,
        threatNear: this.cryptids.anyThreatNear,
        sandwormDist: this.cryptids.sandwormDist,
        sandwormActive: this.cryptids.sandwormActive,
        hurricaneIntensity: hEff ? (hEff.intensity || 0) : 0,
        inEye: !!(hEff && hEff.inEye),
        seaDread,
        hurricaneEffect: hEff
      });
    }
    // Rolling FPS monitor: only gently assists first-time sessions where user has NOT explicitly chosen a graphics preset
    if (dt > 0.002) {
      this._fpsSmooth = this._fpsSmooth * 0.94 + (1.0 / dt) * 0.06;
      if (!this._userChoseGfx) {
        if (this._fpsSmooth < 28) {
          this._lowFpsSec = (this._lowFpsSec || 0) + dt;
          if (!this._autoPerfApplied && this._lowFpsSec > 6.0) {
            this._autoPerfApplied = true;
            if (this.weather && this.weather.sunLight && this.weather.sunLight.shadow && this.weather.sunLight.shadow.mapSize.width > 1024) {
              this.weather.sunLight.shadow.mapSize.set(1024, 1024);
              if (this.weather.sunLight.shadow.map) { this.weather.sunLight.shadow.map.dispose(); this.weather.sunLight.shadow.map = null; }
            }
            if (this.renderer && this.renderer.getPixelRatio() > 0.85) {
              this.renderer.setPixelRatio(0.85);
            }
          } else if (this._autoPerfApplied && !this._autoPerfStage2 && this._lowFpsSec > 12.0 && this._fpsSmooth < 20) {
            this._autoPerfStage2 = true;
            KK.LOW_END_LOD = true;
            if (this.renderer) {
              this.renderer.shadowMap.enabled = false;
              if (this.renderer.getPixelRatio() > 0.75) this.renderer.setPixelRatio(0.75);
            }
            if (this.particles && this.particles.setQuality) this.particles.setQuality("low");
          }
        } else {
          this._lowFpsSec = Math.max(0, (this._lowFpsSec || 0) - dt * 0.5);
        }
      }
    }

    if (!this.perfOpts || this.perfOpts.weatherFx !== false) {
      this.ui.updateWindshieldOverlay(dt, this);
    }
    this._hudAccum += dt;
    if (this._hudAccum >= 0.05) { this._hudAccum = 0; this.ui.updateHUD(this); }
    // Keep shadowMap.needsUpdate rock-steady while driving; only stride at high flight altitudes (>350m AGL)
    const highFlightShad = !!(this.planes && this.planes.activePlane && (this.planes.activePlane.agl || 0) > 350);
    const dynStride = highFlightShad ? 4 : 1;
    this._dynShadTick = ((this._dynShadTick || 0) + 1) % dynStride;
    if (willUpdateShadow && this._dynShadTick === 0) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    const fullModalCovers = !!(this.ui && (this.ui.activeModal === "garage" || this.ui.activeModal === "map"));
    if (!this._contextLost && !fullModalCovers) {
      // v32.1.3 PERF: Hide dormant 0-intensity dynamic lights so Three.js strips unused PBR light loops
      // v32.3.1 SPECIAL CASE: Keep player headlights (spotL), K-lamp (ledSpot), and handheld flashlight
      // permanently visible=true (intensity=0 when off) so toggling [L]/[K] never triggers a ~0.5s GLSL shader recompile!
      const syncL = (lt) => { if (lt) { const on = (lt.intensity || 0) > 0.001; if (lt.visible !== on) lt.visible = on; } };
      if (this._flashlightSpot && !this._flashlightSpot.visible) this._flashlightSpot.visible = true;
      if (this._cityNightLightPool) for (let li = 0; li < this._cityNightLightPool.length; li++) syncL(this._cityNightLightPool[li]);
      if (this.weather) syncL(this.weather.nvgLight);
      if (this.hazards) syncL(this.hazards.sharedFlareLight);
      if (this.planes) syncL(this.planes.sharedLandingLight);
      if (this.boats) syncL(this.boats.sharedSpotLight);
      if (this.vehicleRig) {
        if (this.vehicleRig.spotL && !this.vehicleRig.spotL.visible) this.vehicleRig.spotL.visible = true;
        if (this.vehicleRig.ledSpot && !this.vehicleRig.ledSpot.visible) this.vehicleRig.ledSpot.visible = true;
        syncL(this.vehicleRig.remoteHeadLight);
      }
      const _tRnd0 = _rec ? performance.now() : 0;
      if (this.world && this.world.cullChunksToCamera) this.world.cullChunksToCamera(this.camera);
      this.renderer.render(this.scene, this.camera);
      if (_rec) _rec.markStage("webgl_render", performance.now() - _tRnd0);
    }
    if (_rec) _rec.endFrame(dt, performance.now() - _frameT0);
    if (this._perfHudMode > 0) {
      if (dt > 0 && dt < 0.5) {
        if (!this._fpsSamples) this._fpsSamples = [];
        this._fpsSamples.push(1 / dt);
        if (this._fpsSamples.length > 60) this._fpsSamples.shift();
      }
      this._perfHudAccum = (this._perfHudAccum || 0) + dt;
      const refreshInterval = this._perfHudMode === 2 ? 0.45 : 0.25;
      if (this._perfHudAccum >= refreshInterval) {
        this._perfHudAccum = 0;
        const el = document.getElementById("kk-perf-hud");
        if (el && this.renderer && this.renderer.info) {
          const ri = this.renderer.info;
          const fps = Math.round(this._fpsSmooth || 60);
          const ms = (dt * 1000).toFixed(1);
          if (this._perfHudMode === 1) {
            el.textContent =
              `FPS: ${fps} (${ms}ms) | Preset: ${(this.gfxPreset || "high").toUpperCase()} [F3×2: Deep]\n` +
              `Draws: ${ri.render.calls} | Tris: ${(ri.render.triangles / 1000).toFixed(1)}k\n` +
              `Geos: ${ri.memory.geometries} | Tex: ${ri.memory.textures} | DPR: ${this.renderer.getPixelRatio().toFixed(2)}`;
          } else {
            // MODE 2: SUPER-DETAILED MINECRAFT-STYLE DEEP PROFILER
            let low1 = fps;
            if (this._fpsSamples && this._fpsSamples.length >= 10) {
              const sorted = this._fpsSamples.slice().sort((a, b) => a - b);
              low1 = Math.round(sorted[Math.max(0, Math.floor(sorted.length * 0.05))]);
            }
            const mem = (typeof performance !== "undefined" && performance.memory) ? performance.memory : null;
            const ramStr = mem
              ? `${(mem.usedJSHeapSize / 1048576).toFixed(0)} / ${(mem.totalJSHeapSize / 1048576).toFixed(0)} MB (Lim ${(mem.jsHeapSizeLimit / 1048576).toFixed(0)} MB)`
              : `N/A (Chromium/Edge exposes JS Heap)`;
            const gpuName = (this._gpuRendererStr || "WebGL GPU").replace(/ANGLE \(([^)]+)\)/, "$1").slice(0, 48);
            const shadOn = !!(this.renderer.shadowMap && this.renderer.shadowMap.enabled);
            const shadSz = (this.weather && this.weather.sunLight && this.weather.sunLight.shadow && this.weather.sunLight.shadow.mapSize)
              ? this.weather.sunLight.shadow.mapSize.width : 0;
            const shdProg = ri.programs ? ri.programs.length : 0;

            // Live Scenegraph Draw-Call Attribution (only runs 2x/sec in Mode 2!)
            const buckets = new Map();
            const addBk = (label, meshes, shadows) => {
              let b = buckets.get(label);
              if (!b) { b = { m: 0, s: 0 }; buckets.set(label, b); }
              b.m += meshes; b.s += shadows;
            };
            const countSubtree = (obj, label) => {
              if (!obj || !obj.visible) return;
              let m = 0, s = 0;
              const walk = (n) => {
                if (!n || !n.visible) return;
                if (n.isMesh || n.isLine || n.isPoints || n.isSprite) {
                  m++;
                  if (n.castShadow) s++;
                }
                const ch = n.children;
                for (let i = 0; i < ch.length; i++) walk(ch[i]);
              };
              walk(obj);
              if (m > 0) addBk(label, m, s);
            };
            const w = this.world;
            if (w && w.rootGroup && w.rootGroup.visible) {
              const chunkGrps = new Set();
              if (w.chunks) for (const c of w.chunks.values()) if (c && c.group) chunkGrps.add(c.group);
              for (const child of w.rootGroup.children) {
                if (!child || !child.visible) continue;
                let lbl = "World POIs/Towns";
                if (chunkGrps.has(child)) lbl = "Terrain Chunks";
                else if (child === w.zolotoyCityGroup) lbl = "Zolotoy City";
                else if (child === w.zolotoyAirportGroup) lbl = "Zolotoy Airport";
                else if (child === w.megaBridgeGroup) lbl = "Mega Bridge";
                else if (child === w.oceanMesh || child === w.macroTerrainMesh || child === w.farIslandsGroup) lbl = "Ocean & Macro";
                else if (this.fatApeFarm && child === this.fatApeFarm.farmGroup) lbl = "Fat Ape Farm";
                else if (this.captainSlowBar && child === this.captainSlowBar.pubGroup) lbl = "Captain Slow Bar";
                else if (this.buttonsMesa && child === this.buttonsMesa.mesaGroup) lbl = "Buttons Mesa";
                countSubtree(child, lbl);
              }
            }
            if (this.scene) {
              for (const child of this.scene.children) {
                if (!child || !child.visible || (w && child === w.rootGroup)) continue;
                let lbl = child.name ? `Scene:${child.name.slice(0, 12)}` : "Scene Other";
                if (this.vehicleRig && child === this.vehicleRig.root) lbl = "Player Vehicle";
                else if (this.localAvatar && child === this.localAvatar) lbl = "Player Avatar";
                else if (this.planes && ((this.planes.activePlane && this.planes.activePlane.mesh === child) || (this.planes.spawnedPlanes && this.planes.spawnedPlanes.some(pl => pl && pl.mesh === child)))) lbl = "Aircraft/Helis";
                else if (this.boats && ((this.boats.spawnedBoats && this.boats.spawnedBoats.some(bt => bt && bt.mesh === child)) || (this.boats.enemyBoats && this.boats.enemyBoats.some(bt => bt && bt.mesh === child)))) lbl = "Boats/Ships";
                else if (this.entities && this.entities.npcTraffic && this.entities.npcTraffic.some(tc => tc && tc.rig && tc.rig.root === child)) lbl = "NPC Traffic";
                else if ((this.entities && ((this.entities.deers && this.entities.deers.some(a => a && a.mesh === child)) || (this.entities.goats && this.entities.goats.some(a => a && a.mesh === child)) || (this.entities.camels && this.entities.camels.some(a => a && a.mesh === child)))) || (this.townNpcs && this.townNpcs.npcs && this.townNpcs.npcs.some(p => p && p.mesh === child))) lbl = "Wildlife & NPCs";
                else if (this.weather && (child === this.weather.skyDome || child === this.weather.cloudGroup || child === this.weather.rainLines || child === this.weather.snowPoints || child === this.weather.sunRayGroup || child === this.weather.stars || child === this.weather.sunOrb || child === this.weather.moonOrb)) lbl = "Weather & Sky";
                else if (this.aiFortress && child === this.aiFortress.group) lbl = "Bastion-140";
                else if (this.particles && child === this.particles.points) lbl = "Particles";
                else if (Array.isArray(this.militiaPatrols) && this.militiaPatrols.some(pc => pc && pc.rig && pc.rig.root === child)) lbl = "Police Cars";
                else if (this.cryptids && Array.isArray(this.cryptids.allList) && this.cryptids.allList.some(ce => ce && ce.mesh === child)) lbl = "Cryptids";
                else if (this.savannaMechas && Array.isArray(this.savannaMechas.mechas) && this.savannaMechas.mechas.some(mc => mc && mc.root === child && mc.faction === "krasno")) lbl = "Krasno Mechas";
                else if (this.savannaMechas && Array.isArray(this.savannaMechas.mechas) && this.savannaMechas.mechas.some(mc => mc && mc.root === child)) lbl = "Savanna Mechas";
                else if (this.krasnoMechas && Array.isArray(this.krasnoMechas.mechas) && this.krasnoMechas.mechas.some(mc => mc && mc.root === child)) lbl = "Krasno Mechas";
                countSubtree(child, lbl);
              }
            }
            const topArr = Array.from(buckets.entries()).sort((a, b) => (b[1].m + b[1].s) - (a[1].m + a[1].s)).slice(0, 8);
            let totalVisM = 0, totalShadM = 0;
            for (const [, v] of buckets.entries()) { totalVisM += v.m; totalShadM += v.s; }
            const topLines = topArr.map(([k, v]) => `  ${k.padEnd(18)} ${String(v.m).padStart(4)} meshes | ${String(v.s).padStart(3)} shd`).join("\n");

            const nChunks = (w && w.chunks) ? w.chunks.size : 0;
            let cullVis = 0, cullTot = 0;
            if (w && w._worldCullGroups) {
              cullTot = w._worldCullGroups.length;
              for (let i = 0; i < cullTot; i++) if (w._worldCullGroups[i].obj && w._worldCullGroups[i].obj.visible) cullVis++;
            }
            const nNpcCars = (this.entities && this.entities.npcTraffic) ? this.entities.npcTraffic.filter(t => t && t.active).length : 0;
            const nWild = (this.entities && this.entities.animals) ? this.entities.animals.filter(a => a && a.mesh && a.mesh.visible).length : 0;
            const nMsl = (this.planes && this.planes.activeMissiles) ? this.planes.activeMissiles.length : 0;
            const nTrc = this.tracers ? this.tracers.length : 0;

            el.textContent =
              `━━ KRASNO-KAMENKA ${KK.VERSION || "v32.2.4"} DEEP PROFILER [F3: Hide] ━━\n` +
              `FPS: ${fps} (5% Low: ${low1}) | Frame: ${ms}ms | Preset: ${(this.gfxPreset || "high").toUpperCase()}\n` +
              `GPU: ${gpuName}\n` +
              `Res: ${this.canvas.width}×${this.canvas.height} (DPR ${this.renderer.getPixelRatio().toFixed(2)}) | Shaders: ${shdProg}\n` +
              `Draws: ${ri.render.calls} | Tris: ${(ri.render.triangles / 1000).toFixed(1)}k | Geos: ${ri.memory.geometries} | Tex: ${ri.memory.textures}\n` +
              `Shadows: ${shadOn ? `ON (${shadSz}px, stride ${this._shadowStride || 1})` : "OFF"} | VisMeshes: ${totalVisM} (${totalShadM} shd)\n` +
              `RAM (JS Heap): ${ramStr}\n` +
              `World: Chunks ${nChunks} (R=${KK.CHUNK_RADIUS}) | POIs ${cullVis}/${cullTot} | Traffic ${nNpcCars} | Wild ${nWild} | Msl ${nMsl} | Trc ${nTrc}\n` +
              `── TOP DRAW-CALL SOURCES (Visible Meshes | Shadow Casters) ──\n` +
              topLines;
          }
        }
      }
    }
    if (this.pendingScreenshot) {
      this.pendingScreenshot = false;
      try {
        const outCv = document.createElement("canvas");
        outCv.width = this.canvas.width;
        outCv.height = this.canvas.height;
        const ctx2 = outCv.getContext("2d");
        ctx2.drawImage(this.canvas, 0, 0);

        // Stamp clean version watermark in bottom-right corner of every screenshot!
        const verStr = `KRASNO-KAMENKA OBLAST • ${KK.VERSION || "v28.0"}`;
        const fontSize = Math.max(14, Math.round(outCv.height * 0.020));
        ctx2.font = `bold ${fontSize}px monospace`;
        const padX = Math.round(fontSize * 0.72);
        const padY = Math.round(fontSize * 0.42);
        const tw = ctx2.measureText(verStr).width;
        const boxW = tw + padX * 2;
        const boxH = fontSize + padY * 2;
        const margin = Math.max(14, Math.round(outCv.height * 0.022));
        const bx = outCv.width - boxW - margin;
        const by = outCv.height - boxH - margin;

        ctx2.fillStyle = "rgba(8, 13, 20, 0.72)";
        ctx2.fillRect(bx, by, boxW, boxH);
        ctx2.strokeStyle = "rgba(255, 190, 60, 0.65)";
        ctx2.lineWidth = Math.max(1.5, fontSize * 0.09);
        ctx2.strokeRect(bx, by, boxW, boxH);
        ctx2.fillStyle = "#eef6ff";
        ctx2.textAlign = "right";
        ctx2.textBaseline = "middle";
        ctx2.fillText(verStr, bx + boxW - padX, by + boxH * 0.52);

        const dataUrl = outCv.toDataURL("image/png");
        const a = document.createElement("a");
        const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
        a.href = dataUrl;
        a.download = `krasno_kamenka_${KK.VERSION || "v28.0"}_${ts}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        if (!this.photoMode) this.ui.toast(`Screenshot saved (${KK.VERSION || "v28.0"})!`);
      } catch (err) {
        this.ui.toast("Screenshot failed: " + err.message, true);
      }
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

    if ((this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst) && this.cryptids && this.cryptids.projectiles) {
      for (let i = this.cryptids.projectiles.length - 1; i >= 0; i--) {
        const pr = this.cryptids.projectiles[i];
        if (Math.hypot(pr.gx - this.vehicle.pos.x, pr.gz - this.vehicle.pos.z) < 26) {
          this.apsFlashTimer = 0.45;
          if (this.audio.playApsIntercept) this.audio.playApsIntercept();
          this.particles.emitCrashBurst(pr.gx, pr.gy, pr.gz, 1.3, "rock", this.weather.weather);
          if (pr.mesh) {
            this.scene.remove(pr.mesh);
            if (this._disposeObject3D) this._disposeObject3D(pr.mesh);
          }
          this.cryptids.projectiles.splice(i, 1);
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
              if (bestAir.kind === "drone" && this.aiFortress && this.aiFortress.damageTarget) {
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
