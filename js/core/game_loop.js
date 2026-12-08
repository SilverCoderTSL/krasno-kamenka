// ============================================================================
// KRASNO-KAMENKA — MAIN SIMULATION LOOP, HUD PROMPTS & CAMERA
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.Game.prototype, {
  _spawnRemoteVisuals(rp) {
    const fakeState = KK.createDefaultVehicleState(rp.vehicleId); fakeState.paintColor = rp.paintColor; if (rp.paintFinish) fakeState.paintFinish = rp.paintFinish; if (rp.rimStyle) fakeState.rimStyle = rp.rimStyle; if (rp.customPlate) fakeState.customPlate = rp.customPlate; if (rp.plateStyle) fakeState.plateStyle = rp.plateStyle;
    rp.rig = KK.VehicleBuilder.buildVehicle(rp.vehicleId, fakeState, false);
    rp.rig.root.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
    const tag = KK.VehicleBuilder.createNameSprite(rp.callsign, "#00f5d4"); tag.position.set(0, 3.1, 0); rp.rig.root.add(tag);
    this.scene.add(rp.rig.root);
    rp.avatar = KK.VehicleBuilder.buildHumanAvatar(rp.callsign, 0x3a86ff, rp.charProfile || null);
    rp._charSig = rp.charProfile ? JSON.stringify(rp.charProfile) : "";
    rp.avatar.visible = rp.onFoot;
    this.scene.add(rp.avatar);
  },

  _rebuildRemoteRig(rp) {
    if (rp.rig) { this.scene.remove(rp.rig.root); this._disposeObject3D(rp.rig.root); }
    const fakeState = KK.createDefaultVehicleState(rp.vehicleId); fakeState.paintColor = rp.paintColor; if (rp.paintFinish) fakeState.paintFinish = rp.paintFinish; if (rp.rimStyle) fakeState.rimStyle = rp.rimStyle; if (rp.customPlate) fakeState.customPlate = rp.customPlate; if (rp.plateStyle) fakeState.plateStyle = rp.plateStyle;
    rp.rig = KK.VehicleBuilder.buildVehicle(rp.vehicleId, fakeState, false);
    const tag = KK.VehicleBuilder.createNameSprite(rp.callsign, "#00f5d4"); tag.position.set(0, 3.1, 0); rp.rig.root.add(tag);
    this.scene.add(rp.rig.root);
  },

  _loop(now) {
    requestAnimationFrame(this._loop);
    if (document.hidden) { this.lastTime = now; return; }
    // Smooth 60 FPS max cap (keeps iGPUs & high-refresh laptops cool with steady frame pacing!)
    const elapsedMs = now - this.lastTime;
    if (elapsedMs < 15.2) return;
    const dt = Math.min(0.05, elapsedMs / 1000);
    this.lastTime = now;

    // v18.5 PERF: When the fullscreen Start Menu is covering 100% of the screen,
    // pause heavy 3D world simulation & main WebGL rendering so the intro & 3D turntables run at locked 60 FPS!
    if (this.startMenu && this.startMenu.isOpen) return;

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
      const spd = (this.keys.ShiftLeft || this.keys.ShiftRight) ? 7.6 : 4.2;
      const isMoving = Math.abs(moveF) > 0.05 || Math.abs(moveS) > 0.05;

      if (this.walkingOnBoat && this.boats) {
        // Walk freely in boat-local coordinates on a moving ship deck!
        const wb = this.walkingOnBoat;
        const b = wb.isRemote ? this.boats.remoteBoats.get(wb.ownerPeerId) : wb.boat;
        if (!b || !b.spec || !b.spec.walkBounds) {
          this.walkingOnBoat = null;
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
          for (let bi = 0; bi < bCols.length; bi++) {
            const b = bCols[bi];
            if (this.playerFoot.y > b.yMax || this.playerFoot.y + 1.75 < b.yMin) continue;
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
        const groundF = Math.max(seaL - 0.35, this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, true, refFootY).height);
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
        const top = [];
        for (let i = 0; i < anchors.length; i++) {
          const a = anchors[i];
          const dx = a.x - fx, dz = a.z - fz;
          const d2 = dx * dx + dz * dz;
          if (d2 > maxR2) continue;
          if (top.length < poolLen) {
            top.push({ a, d2 });
            if (top.length === poolLen) top.sort((u, v) => u.d2 - v.d2);
          } else if (d2 < top[poolLen - 1].d2) {
            top[poolLen - 1] = { a, d2 };
            top.sort((u, v) => u.d2 - v.d2);
          }
        }
        top.sort((u, v) => u.d2 - v.d2);
        const ox = this.world.originX, oz = this.world.originZ;
        for (let li = 0; li < poolLen; li++) {
          const pl = this._cityNightLightPool[li];
          if (li < top.length) {
            const { a, d2 } = top[li];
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

          // [2] Mouse-Aim Flight Mode (War-Thunder-style instructor + free-cursor mouse-joystick)
          if (this.planeControlMode === 2 && this.camera) {
            const isHeli = !!(activePlaneNow.spec && activePlaneNow.spec.isHelicopter);
            if (!this._mAimV1) {
              this._mAimV1 = new THREE.Vector3();
              this._mAimV2 = new THREE.Vector3();
              this._mAimQ  = new THREE.Quaternion();
            }
            if (this.pointerLocked || this.isDraggingMouse) {
              this._mAimV1.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
              this._mAimQ.copy(activePlaneNow.quat).invert();
              this._mAimV1.applyQuaternion(this._mAimQ).normalize();
              const errYaw   = Math.atan2(this._mAimV1.x, Math.max(0.08, this._mAimV1.z));
              const errPitch = Math.atan2(this._mAimV1.y, Math.max(0.08, Math.hypot(this._mAimV1.x, this._mAimV1.z)));
              if (isHeli) {
                mYaw   = Math.max(-1, Math.min(1, errYaw * 2.6));
                mPitch = Math.max(-1, Math.min(1, -errPitch * 1.85));
                mRoll  = Math.max(-1, Math.min(1, -errYaw * 0.65));
              } else {
                this._mAimV2.set(0, 1, 0).applyQuaternion(this._mAimQ);
                const curBank = Math.atan2(this._mAimV2.x, this._mAimV2.y);
                const desiredBank = Math.max(-1.05, Math.min(1.05, -errYaw * 2.0));
                mRoll  = Math.max(-1, Math.min(1, (desiredBank - curBank) * 2.2));
                mPitch = Math.max(-1, Math.min(1, -errPitch * 2.6));
                mYaw   = Math.max(-1, Math.min(1, errYaw * 2.4));
              }
              // Smoothly recenter chase camera orbit as the aircraft turns onto the aim vector
              const decay = Math.exp(-dt * 2.8);
              this.camOrbitYaw *= decay;
              this.camOrbitPitch *= decay;
            } else {
              // Free-cursor proportional mouse-joystick with 0.05 center deadzone
              const nx = this._mouseNdcX || 0;
              const ny = this._mouseNdcY || 0;
              const dz = 0.05;
              const ax = Math.abs(nx) > dz ? (nx - Math.sign(nx) * dz) / (1 - dz) : 0;
              const ay = Math.abs(ny) > dz ? (ny - Math.sign(ny) * dz) / (1 - dz) : 0;
              const sx = Math.sign(ax) * Math.pow(Math.min(1, Math.abs(ax)), 1.25);
              const sy = Math.sign(ay) * Math.pow(Math.min(1, Math.abs(ay)), 1.25);
              if (isHeli) {
                mYaw   = Math.max(-1, Math.min(1, -sx * 1.15));
                mPitch = Math.max(-1, Math.min(1,  sy * 1.0));
                mRoll  = Math.max(-1, Math.min(1,  sx * 0.55));
              } else {
                mRoll  = Math.max(-1, Math.min(1,  sx * 1.15));
                mPitch = Math.max(-1, Math.min(1,  sy * 1.10));
                mYaw   = Math.max(-1, Math.min(1, -sx * 0.55));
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
    const focusGx = postPlaneNow ? postPlaneNow.gx : (ridingPlaneEntry ? ridingPlaneEntry.gx : (activeBoatNow ? activeBoatNow.gx : (ridingPeer ? ridingPeer.gx : (this.onFoot ? this.playerFoot.x : this.vehicle.pos.x))));
    const focusGz = postPlaneNow ? postPlaneNow.gz : (ridingPlaneEntry ? ridingPlaneEntry.gz : (activeBoatNow ? activeBoatNow.gz : (ridingPeer ? ridingPeer.gz : (this.onFoot ? this.playerFoot.z : this.vehicle.pos.z))));
    const focusGy = postPlaneNow ? postPlaneNow.gy : (ridingPlaneEntry ? ridingPlaneEntry.gy : (activeBoatNow ? (activeBoatNow.gy + (activeBoatNow.spec.deckY || 2.0)) : (ridingPeer ? ridingPeer.gy : (this.onFoot ? this.playerFoot.y : this.vehicle.pos.y))));
    const hEff = (this.hazards && this.hazards.getHurricaneEffectAt) ? this.hazards.getHurricaneEffectAt(focusGx, focusGz) : null;
    const seaDread = (this.oceanCryptids && this.oceanCryptids.seaDreadLevel) || 0;
    const shift = this.world.checkFloatingOrigin(focusGx, focusGz);
    if (shift) {
      this.camPosSmooth.x += shift.dx; this.camPosSmooth.z += shift.dz;
      if (postPlaneNow && postPlaneNow.mesh) this.world.toLocal(postPlaneNow.gx, postPlaneNow.gy, postPlaneNow.gz, postPlaneNow.mesh.position);
      if (this.renderer && this.renderer.shadowMap && this.renderer.shadowMap.enabled) {
        this.renderer.shadowMap.needsUpdate = true;
      }
    }
    const focusVx = postPlaneNow ? postPlaneNow.vx : (ridingPlaneEntry ? ridingPlaneEntry.vx : (activeBoatNow ? activeBoatNow.vx : (this.onFoot ? 0 : this.vehicle.vel.x)));
    const focusVz = postPlaneNow ? postPlaneNow.vz : (ridingPlaneEntry ? ridingPlaneEntry.vz : (activeBoatNow ? activeBoatNow.vz : (this.onFoot ? 0 : this.vehicle.vel.z)));
    const inAviationNow = !!(postPlaneNow || ridingPlaneEntry);
    const desiredFar = inAviationNow ? (KK.LOW_END_LOD ? 7500 : 14500) : (KK.LOW_END_LOD ? 2000 : 4800);
    // Keep camera.near ultra-tight (0.06m) in 1st-person cockpit cam so steering wheel & dash NEVER clip!
    const desiredNear = inAviationNow ? (this.planeCamMode === 1 ? 0.45 : 1.5) : (this.camMode === 3 ? 0.06 : (this.camMode === 2 ? 0.22 : 0.38));
    if (Math.abs(this.camera.far - desiredFar) > 100 || Math.abs(this.camera.near - desiredNear) > 0.05) {
      this.camera.near = desiredNear;
      this.camera.far = desiredFar;
      this.camera.updateProjectionMatrix();
    }
    this.world.updateChunks(focusGx, focusGz, false, focusVx, focusVz, inAviationNow);
    if (this.progression) this.progression.update(dt, focusGx, focusGz);
    if (this.world && this.world.updateMegaBridgeStream) this.world.updateMegaBridgeStream(focusGx, focusGz);
    if (this.world && this.world.updateZolotoyCity) this.world.updateZolotoyCity(dt, this.vehicle, this.audio, horn, !!(this.weather && this.weather.isNight), focusGx, focusGz, inAviationNow);
    this._updateMegaBridgeGhost(dt);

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
      } else {
        this.boatCruiseOn = false;
      }
      this.boats.update(dt, boatIn, this.vehicle, this.particles, this.audio, this.ui, this.network.remotePlayers, this.network.peerId, {
        hurricaneEffect: hEff,
        seaDread,
        weather: this.weather ? this.weather.weather : "clear"
      });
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

    // v15.0.1 SITE-140 BLACK ROCK RADIOACTIVE EXCLUSION ZONE (Geiger Crackle + Slow Radiation Wear!)
    const dSite140 = Math.hypot(this.vehicle.pos.x - 68065, this.vehicle.pos.z + 68048);
    if (dSite140 < 1800) {
      const radInt = Math.max(0, 1.0 - dSite140 / 1800);
      this._geigerCd = (this._geigerCd || 0) - dt;
      if (this._geigerCd <= 0) {
        if (this.audio && this.audio.playGeigerClick) this.audio.playGeigerClick(0.35 + radInt * 0.65);
        this._geigerCd = Math.max(0.055, 0.55 - radInt * 0.48) * (0.6 + Math.random() * 0.8);
      }
      if (dSite140 < 450 && !this.onFoot) {
        const vsR = this.vehicle.vState;
        const shielded = !!this.vehicle.spec.isSchreckensfurst || !!(vsR.upgrades && vsR.upgrades.t72EmpShield);
        if (!shielded && vsR.parts && vsR.parts.sparkPlugs) {
          vsR.parts.sparkPlugs.hp = Math.max(12, vsR.parts.sparkPlugs.hp - dt * 0.65 * radInt);
        }
      }
    }
    // Kholodnyy Arctic Peak bitter cold soak when engine is OFF!
    if (this.vehicle.pos.x < -55000 && this.vehicle.pos.z < -58000 && !this.vehicle.engineRunning) {
      this.vehicle.coolantTemp = Math.max(5, this.vehicle.coolantTemp - dt * 2.2);
    }
    this.world.updateFallingFences(dt);
    this.world.updateSettlements(dt, this.weather.isNight);
    if (this.trailer && this.trailerRig) {
      this.trailer.step(dt, this.vehicle, this.world);
      this.world.toLocal(this.trailer.pos.x, this.trailer.pos.y, this.trailer.pos.z, this.trailerRig.root.position);
      this.trailerRig.root.rotation.set(this.trailer.pitch, this.trailer.yaw, this.trailer.roll, "YXZ");
      this.trailerRig.updateVisuals(this.trailer.spinAngle, !!(this.trailer.hitched && this.vehicle.braking));
    }
    this.particles.update(dt);

    this.world.toLocal(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, this.vehicleRig.root.position);
    this.vehicleRig.root.quaternion.copy(this.vehicle.quat);
    const engHp = KK.getEngineOverallHealth(this.vehicle.vState);
    const smokeLvl = this.vehicle.vState.burnedOut ? 1.0 : Math.max(0, (this.vehicle.coolantTemp - 112) / 18, (38 - engHp) / 38);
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
    if (this.turretPopActive) {
      this.turretPopY += this.turretPopVy * dt;
      this.turretPopVy -= 14.5 * dt;
      this.turretPopPitch += 2.2 * dt;
      this.turretPopRoll += 1.6 * dt;
      if (this.turretPopY < 0.2 && this.turretPopVy < 0) {
        this.turretPopY = 0.2; this.turretPopVy = 0; this.turretPopActive = false;
      }
    }
    if (this.cookoffJetTimer > 0 && this.vehicle && this.particles) {
      this.cookoffJetTimer = Math.max(0, this.cookoffJetTimer - dt);
      const vp = this.vehicle.pos;
      this.particles.emitRGB(
        vp.x + (Math.random() - 0.5) * 0.8, vp.y + 2.3, vp.z + (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 2.5, 11.0 + Math.random() * 6.0, (Math.random() - 0.5) * 2.5,
        1.0, 0.72, 0.18, 0.55, 1.5, 1.4
      );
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
        // Clean folded Cossack arms across the chest
        if (ud.armL) ud.armL.rotation.set(-0.98 + hop * 0.06, 0,  0.34);
        if (ud.armR) ud.armR.rotation.set(-0.98 + hop * 0.06, 0, -0.34);
        if (ud.elbowL) ud.elbowL.rotation.set(-0.18, 0,  1.05);
        if (ud.elbowR) ud.elbowR.rotation.set(-0.18, 0, -1.05);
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
    this.vehicleRig.updateVisuals(dt, {
      ammoRackLIntact: this.ammoRackLIntact, ammoRackRIntact: this.ammoRackRIntact, tankModules: this.tankModules, bm21Rockets: this.vehicle.vState.bm21Rockets, turretPopY: this.turretPopY, turretPopPitch: this.turretPopPitch, turretPopRoll: this.turretPopRoll, brakeHeat: this.vehicle.brakeHeat || 0, windshieldMud: this.windshieldMud || 0, timeOfDay: this.weather ? this.weather.timeOfDay : 12, engineRunning: this.vehicle.engineRunning, rpm: this.vehicle.rpm, gear: this.vehicle.gear, hasPassenger: hasLocalPassenger, passengerCount: localPassengerCount, glassHp: this.vehicle.vState.health.glass !== undefined ? this.vehicle.vState.health.glass : 100, trackL: this.vehicle.vState.health.trackL !== undefined ? this.vehicle.vState.health.trackL : 100, trackR: this.vehicle.vState.health.trackR !== undefined ? this.vehicle.vState.health.trackR : 100,
      wheelOffsets: this.vehicle.wheels.map((w) => w.visualOffsetY),
      wheelSpins: this.vehicle.wheels.map((w) => w.spinAngle),
      blownTires: this.vehicle.vState.blownTires,
      steerAngle: this.vehicle.steerAngle, camberDeg: this.vehicle.vState.tuning.camberDeg, toeDeg: this.vehicle.vState.tuning.toeDeg, wheelOffset: this.vehicle.vState.tuning.wheelOffset || 0,
      headlights: this.vehicle.headlights, lightbar: this.vehicle.lightbar, hasLightbar: !!(this.vehicle.vState.upgrades.ledLightbar && !(this.vehicle.vState.stowedUpgrades && this.vehicle.vState.stowedUpgrades.ledLightbar)), headlightL: this.vehicle.vState.health.headlightL, headlightR: this.vehicle.vState.health.headlightR, lightbarHp: this.vehicle.vState.health.lightbar, taillightL: this.vehicle.vState.health.taillightL, taillightR: this.vehicle.vState.health.taillightR, apsFlashTimer: this.apsFlashTimer, isSchreckensfurst: !!this.vehicle.spec.isSchreckensfurst, braking: this.vehicle.braking,
      reversing: this.vehicle.reversing, hazards: false, hoodOpen: this.vehicle.hoodOpen,
      smokeLevel: Math.max(0, smokeLvl), dirtLevel: this.vehicle.vState.dirtLevel, snowLevel: this.vehicle.vState.snowLevel || 0,
      backfireTimer: this.vehicle.backfireTimer, cargoTilt: this.vehicle.cargoTilt, rideHeight: this.vehicle.vState.tuning.rideHeight,
      xrayActive: this.xrayActive,
      inCockpitCam: (!this.onFoot && !this.ridingWithPeerId && this.camMode === 3),
      isEmpty: this.onFoot || !!this.ridingWithPeerId,
      hasBtrTurret: (this.vehicle.vState.vehicleId === "komodo_turret" || this.vehicle.vState.vehicleId === "komodo_std" || !!this.vehicle.vState.upgrades.btrTurret),
      turretYaw: this.btrTurretYaw,
      rwsYaw: this.p140RwsYaw,
      rwsPitch: this.p140RwsPitch,
      gunPitch: this.btrAimPitch,
      barrelRecoil: this.t72BarrelRecoil,
      tankFlashTimer: this.t72MainFlash,
      coaxFlashTimer: this.t72CoaxFlash,
      t72ReloadTimer: this.t72ReloadTimer,
      t72ReloadTotal: this.t72ReloadTotal,
      t72TotalShells: this.vehicle.spec.isSchreckensfurst ? ((this.vehicle.vState.p140ApAmmo || 0) + (this.vehicle.vState.p140HeshAmmo || 0) + (this.vehicle.vState.p140ThermAmmo || 0) + (this.vehicle.vState.p140RlgAmmo || 0)) : ((this.vehicle.vState.t72HeAmmo || 0) + (this.vehicle.vState.t72ApAmmo || 0) + (this.vehicle.vState.t72ThermAmmo || 0)),
      t72ShellType: this.vehicle.vState.t72ShellType,
      p140ShellType: this.vehicle.vState.p140ShellType,
      p140AutoAmmo: this.vehicle.vState.p140AutoAmmo || 0,
      t72CoaxAmmo: this.vehicle.vState.t72CoaxAmmo || 0,
      thermalMode: this.thermalMode || 0,
      barrelHeat: this.barrelHeat || 0, autoBarrelHeat: this.autoBarrelHeat || 0,
      egtTemp: this.vehicle.egtTemp || 320,
      waterDepth: this.vehicle.inWaterDepth || 0,
      hasT72Snorkel: !!this.vehicle.vState.upgrades.t72Snorkel,
      t72Upgrades: this.vehicle.vState.upgrades,
      stowedUpgrades: this.vehicle.vState.stowedUpgrades,
      gradFlashTimer: this.gradFlashTimer,
      shilkaRadarOn: this.shilkaRadarOn,
      shilkaActiveBarrel: this.shilkaActiveBarrel,
      shilkaFlashTimer: this.shilkaFlashTimer,
      btrFlashTimer: this.btrFlashTimer,
      wipersOn: this.wipersOn,
      rpm: this.vehicle.rpm,
      redlineRpm: (KK.ENGINES[this.vehicle.vState.engineId] || KK.ENGINES.umz_24).redlineRpm,
      speedKmh: this.vehicle.speedKmh,
      gear: this.vehicle.gear,
      boostPsi: this.vehicle.boostPsi,
      coolantTemp: this.vehicle.coolantTemp,
      fuelFrac: this.vehicle.vState.fuel / Math.max(1, this.vehicle.spec.fuelCapacity),
      driveMode: this.vehicle.driveMode,
      frontLock: this.vehicle.frontLock,
      rearLock: this.vehicle.rearLock,
      hasBlown: !!(this.vehicle.vState.blownTires && this.vehicle.vState.blownTires.some(Boolean)),
      empGlitch: this.empGlitchTimer,
      empKind: this.empKind,
      xrayHealth: {
        engine: (this.vehicle.vState.parts.pistons.hp + this.vehicle.vState.parts.headGasket.hp + this.vehicle.vState.parts.crankshaft.hp) / 3,
        radiator: this.vehicle.vState.parts.radiator.hp,
        intercooler: this.vehicle.vState.parts.intercooler.hp,
        gearbox: (this.vehicle.vState.parts.gearboxGears.hp + this.vehicle.vState.parts.clutchPack.hp) / 2,
        transfer: this.vehicle.vState.parts.transferCase.hp,
        driveshaft: this.vehicle.vState.parts.driveshaft.hp,
        tieRods: this.vehicle.vState.parts.tieRods.hp,
        shockFL: this.vehicle.vState.parts.shockFL ? this.vehicle.vState.parts.shockFL.hp : 100,
        shockFR: this.vehicle.vState.parts.shockFR ? this.vehicle.vState.parts.shockFR.hp : 100,
        shockRL: this.vehicle.vState.parts.shockRL ? this.vehicle.vState.parts.shockRL.hp : 100,
        shockRR: this.vehicle.vState.parts.shockRR ? this.vehicle.vState.parts.shockRR.hp : 100,
        brakePads: this.vehicle.vState.parts.brakeSystem ? this.vehicle.vState.parts.brakeSystem.hp : 100,
        brakeSystem: this.vehicle.vState.parts.brakeSystem ? this.vehicle.vState.parts.brakeSystem.hp : 100,
        shocksAvg: (this.vehicle.vState.parts.shockFL.hp + this.vehicle.vState.parts.shockFR.hp + this.vehicle.vState.parts.shockRL.hp + this.vehicle.vState.parts.shockRR.hp) / 4
      }
    });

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
    this.weather.update(dt, focusLocal, this.audio, stormMods);
    this.hazards.update(dt, this.vehicle, this.weather, this.particles, this.audio, this.ui, this.network, this.boats);
    this.cryptids.update(dt, this.vehicle, this.weather, this.particles, this.audio, this.ui, this.network, this.hazards, this.planes, this);
    if (this.cryptids.planeCrashReason && this.planes && this.planes.activePlane) {
      const crashWhy = this.cryptids.planeCrashReason;
      this.cryptids.planeCrashReason = null;
      this.planes._crashPlane(this.planes.activePlane, crashWhy, this);
    }
    if (this.oceanCryptids) this.oceanCryptids.update(dt, this.vehicle, this.boats, this.particles, this.audio, this.ui, this.network, this.hazards);
    if (this.savannaMechas) {
      this.savannaMechas.update(dt, focusGx, focusGz, this.oceanCryptids, this.particles, this.audio, this.ui, this.network);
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
    // v25.5 PERF: Throttle distant POI hubs & gas stations to 15Hz when >450m away (full 60+Hz when nearby!)
    this._poiThrottleAccum = (this._poiThrottleAccum || 0) + dt;
    const runSlowPoi = this._poiThrottleAccum >= 0.066;
    const poiDt = runSlowPoi ? this._poiThrottleAccum : dt;
    if (runSlowPoi) this._poiThrottleAccum = 0;
    const nearSq450 = (ox, oz) => { const dx = ox - focusGx, dz = oz - focusGz; return (dx * dx + dz * dz) < 202500; };

    if (runSlowPoi || (KK.FAT_APE_FARM && nearSq450(KK.FAT_APE_FARM.x, KK.FAT_APE_FARM.z))) {
      this.fatApeFarm.update(runSlowPoi && !(KK.FAT_APE_FARM && nearSq450(KK.FAT_APE_FARM.x, KK.FAT_APE_FARM.z)) ? poiDt : dt, this.vehicle, this.particles, this.audio, this.ui, this, focusGx, focusGz);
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
    if (this.audio && this.audio.stepRadioBeat && this.radioStation > 0) this.audio.stepRadioBeat(dt, this.radioStation);
    if (this.skinwalker) this.skinwalker.update(dt, this.vehicle, this.particles, this.audio, this.hazards, this);
    if (this.gasStations && runSlowPoi) this.gasStations.update(poiDt, this.vehicle, this.particles, focusGx, focusGz);
    if (this.apsFlashTimer > 0) this.apsFlashTimer = Math.max(0, this.apsFlashTimer - dt);

    if (this.vehicle.vState.vehicleId === "pzkpfw_140a4" && this.cryptids && this.cryptids.projectiles) {
      for (let i = this.cryptids.projectiles.length - 1; i >= 0; i--) {
        const pr = this.cryptids.projectiles[i];
        if (Math.hypot(pr.gx - this.vehicle.pos.x, pr.gz - this.vehicle.pos.z) < 26) {
          this.apsFlashTimer = 0.45;
          if (this.audio.playApsIntercept) this.audio.playApsIntercept();
          this.particles.emitCrashBurst(pr.gx, pr.gy, pr.gz, 1.3, "rock", this.weather.weather);
          this.scene.remove(pr.mesh);
          this.cryptids.projectiles.splice(i, 1);
        }
      }
    }

    for (let i = this.guidedMissiles.length - 1; i >= 0; i--) {
      const gm = this.guidedMissiles[i];
      gm.life -= dt;
      const aimD = this._tmpCamDir; this.camera.getWorldDirection(aimD);
      const curV = this._tmpLoopV1.set(gm.vx, gm.vy, gm.vz).normalize();
      curV.lerp(aimD, Math.min(1, dt * 3.8)).normalize();
      gm.vx = curV.x * gm.speed; gm.vy = curV.y * gm.speed; gm.vz = curV.z * gm.speed;
      const stepDist = gm.speed * dt;
      const prevGx = gm.gx, prevGy = gm.gy, prevGz = gm.gz;
      const obbGm = this._raycastRemotePlayersOBB(prevGx, prevGy, prevGz, curV.x, curV.y, curV.z, stepDist + 2.2);
      if (obbGm) {
        gm.gx = obbGm.x; gm.gy = obbGm.y; gm.gz = obbGm.z;
      } else {
        gm.gx += gm.vx * dt; gm.gy += gm.vy * dt; gm.gz += gm.vz * dt;
      }
      this.world.toLocal(gm.gx, gm.gy, gm.gz, gm.mesh.position);
      gm.mesh.lookAt(gm.mesh.position.x + gm.vx, gm.mesh.position.y + gm.vy, gm.mesh.position.z + gm.vz);
      if (Math.random() < 0.7) this.particles.emitBarrelSmoke(gm.gx, gm.gy, gm.gz, -curV.x, -curV.y, -curV.z, 0.9);

      const gh = this.world.getTerrainInfo(gm.gx, gm.gz, false).height;
      let cHit = this.cryptids.applyCannonHit(gm.gx, gm.gy, gm.gz, "rlg140", this.audio, 140); if (!cHit.hit) cHit = this._hitOceanCryptids(gm.gx, gm.gy, gm.gz, 80);
      const gHit = this.gasStations ? this.gasStations.checkProjectileHit(gm.gx, gm.gy, gm.gz, 7.0, this, false) : null;
      if (obbGm || gm.gy <= gh || cHit.hit || gHit || gm.life <= 0) {
        const hitY = obbGm ? gm.gy : Math.max(gh, gm.gy);
        this.particles.emitCrashBurst(gm.gx, hitY + 1.4, gm.gz, 3.0, "rock", this.weather.weather);
        if (this.audio.playArtilleryExplosion) this.audio.playArtilleryExplosion(0.9);
        if (this.world.addCrater(gm.gx, gm.gz, 6.4, 1.9)) {
          this.network.send({ type: "crater_add", x: +gm.gx.toFixed(1), z: +gm.gz.toFixed(1), r: 6.4, d: 1.9 });
        }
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
    const inGroundArmedNow = !this.onFoot && !this.ridingWithPeerId && !modalOpen && !activePlaneNow && !activeBoatNow;
    const isT72 = (inGroundArmedNow && (curVid === "t72" || curVid === "harimau" || curVid === "pzkpfw_140a4"));
    const isBm21 = (inGroundArmedNow && curVid === "bm21");
    const isShilka = (inGroundArmedNow && curVid === "shilka");
    const isArmedBtr = (inGroundArmedNow && (curVid === "komodo_turret" || curVid === "komodo_std" || (curVid === "btr80" && !!this.vehicle.vState.upgrades.btrTurret)));
    const isArmed = isT72 || isBm21 || isShilka || isArmedBtr;
    if (!isArmed) {
      this.mouseAimHeld = false; this.mouseFireHeld = false; this.coaxFireHeld = false;
    }
    const hasOpticNow = !this.onFoot && !this.ridingWithPeerId && (
      (activePlaneNow && activePlaneNow.spec && activePlaneNow.spec.military) ||
      (!inBoatHelm && (
        curVid === "t72" || curVid === "harimau" || curVid === "komodo_recon" || curVid === "komodo_turret" ||
        curVid === "shilka" || curVid === "pzkpfw_140a4" ||
        (curVid === "btr80" && !!this.vehicle.vState.upgrades.btrTurret)
      ))
    );
    if (!hasOpticNow && this.thermalMode !== 0) {
      this.thermalMode = 0; this._applyThermalVisuals();
    }
    if (this.t72ReloadTimer > 0) this.t72ReloadTimer = Math.max(0, this.t72ReloadTimer - dt);
    if (this.t72BarrelRecoil > 0) this.t72BarrelRecoil = Math.max(0, this.t72BarrelRecoil - dt * 1.45);
    if (this.t72MainFlash > 0) this.t72MainFlash = Math.max(0, this.t72MainFlash - dt);
    if (this.t72CoaxCd > 0) this.t72CoaxCd = Math.max(0, this.t72CoaxCd - dt);
    if (this.t72CoaxFlash > 0) this.t72CoaxFlash = Math.max(0, this.t72CoaxFlash - dt);

    if (this.gradFireCd > 0) this.gradFireCd = Math.max(0, this.gradFireCd - dt);
    if (this.gradFlashTimer > 0) this.gradFlashTimer = Math.max(0, this.gradFlashTimer - dt);
    if (this.shilkaFireCd > 0) this.shilkaFireCd = Math.max(0, this.shilkaFireCd - dt);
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
        if (vidS === "t72" || vidS === "harimau" || vidS === "komodo_turret" || vidS === "komodo_std" || vidS === "pzkpfw_140a4" || vidS === "bm21" || vidS === "shilka" || (vidS === "btr80" && this.vehicle.vState.upgrades.btrTurret)) {
          const mzS = this._getActiveMuzzleTransform();
          const dW = mzS.dirWorld;
          this.particles.emitBarrelSmoke(mzS.tipWorld.x, mzS.tipWorld.y, mzS.tipWorld.z, dW.x, dW.y, dW.z, smkInt);
          if ((vidS === "t72" || vidS === "harimau" || vidS === "pzkpfw_140a4") && Math.random() < 0.65) {
            this.particles.emitBarrelSmoke(mzS.evacWorld.x, mzS.evacWorld.y, mzS.evacWorld.z, dW.x * 0.25, 0.65, dW.z * 0.25, smkInt * 0.85);
          }
        }
      }
    }

    if (isArmed) {
      if (!this.turretFrozen) {
        const is140T = (curVid === "pzkpfw_140a4");
        const isModTank = (curVid === "pzkpfw_140a4" || curVid === "harimau");
        const fcsActive = !!(this.fcsLaserOn && (isModTank || curVid === "t72"));
        const minP = isModTank ? -0.175 : (curVid === "t72" ? -0.12 : (isBm21 ? -0.06 : -0.14));
        const maxP = isModTank ? 0.38 : (curVid === "t72" ? 0.35 : (isShilka ? 1.48 : (isBm21 ? 0.76 : 0.55)));
        const invQuat = this._tmpInvQuat.copy(this.vehicle.quat).invert();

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
        if (fcsActive && this.mouseAimHeld) {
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
        const targetYaw = (!fcsActive && this.mouseAimHeld) ? this.camOrbitYaw : Math.atan2(localAim.x, localAim.z);
        let dy = targetYaw - (this.btrTurretYaw || 0);
        while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
        this.turretSlewErrorDeg = Math.abs(dy * 180 / Math.PI);

        // 100% Consistent Mechanical Turret Traverse Speed (never snaps or jumps speeds!)
        const fcsMult = (curVid === "t72" && this.vehicle.vState.upgrades.t72SeismicFcs) ? 1.42 : 1.0;
        const ringHp = (this.tankModules && this.tankModules.turretRing !== undefined) ? this.tankModules.turretRing : 100;
        const ringMult = ringHp <= 5 ? 0.14 : (0.28 + 0.72 * (ringHp / 100));
        const maxYawRate = (is140T ? 0.70 : (curVid === "t72" ? (0.42 * fcsMult) : (isShilka ? 1.68 : (isBm21 ? 0.36 : 0.88)))) * ringMult;
        const maxStep = maxYawRate * dt;
        if (Math.abs(dy) <= maxStep) this.btrTurretYaw = (this.btrTurretYaw || 0) + dy;
        else this.btrTurretYaw = (this.btrTurretYaw || 0) + Math.sign(dy) * maxStep;
        while (this.btrTurretYaw > Math.PI) this.btrTurretYaw -= Math.PI * 2;
        while (this.btrTurretYaw < -Math.PI) this.btrTurretYaw += Math.PI * 2;

        // Remote 40mm AutoKanone Turret on PzKpfw 140A4: Independent 2-Axis Tracking!
        if (is140T || curVid === "t72" || curVid === "harimau") {
          let dyRws = targetYaw - (this.p140RwsYaw || 0);
          while (dyRws > Math.PI) dyRws -= Math.PI * 2; while (dyRws < -Math.PI) dyRws += Math.PI * 2;
          const maxRwsStep = 2.18 * dt;
          if (Math.abs(dyRws) <= maxRwsStep) this.p140RwsYaw = (this.p140RwsYaw || 0) + dyRws;
          else this.p140RwsYaw = (this.p140RwsYaw || 0) + Math.sign(dyRws) * maxRwsStep;

          const desiredRwsP = Math.max(-0.175, Math.min(0.96, Math.asin(Math.max(-0.98, Math.min(0.98, localAim.y)))));
          const dpRws = desiredRwsP - (this.p140RwsPitch || 0);
          const maxRwsPStep = 1.36 * dt;
          if (Math.abs(dpRws) <= maxRwsPStep) this.p140RwsPitch = desiredRwsP;
          else this.p140RwsPitch = (this.p140RwsPitch || 0) + Math.sign(dpRws) * maxRwsPStep;
        } else {
          this.p140RwsYaw = this.btrTurretYaw;
          this.p140RwsPitch = this.btrAimPitch;
        }

        // Consistent Mechanical Barrel Elevation Speed (hull bumps are already gyro-cancelled above when FCS is ON!)
        if (fcsActive || !this.mouseAimHeld) {
          const rawLocalP = Math.asin(Math.max(-0.99, Math.min(0.99, localAim.y)));
          const targetPitch = Math.max(minP, Math.min(maxP, rawLocalP));
          this.fcsPitchClamped = fcsActive
            ? (rawLocalP < minP - 0.015 ? "DEP LIMIT" : (rawLocalP > maxP + 0.015 ? "ELEV LIMIT" : ""))
            : "";
          const dp = targetPitch - this.btrAimPitch;
          const maxPitchRate = (is140T ? 0.45 : (curVid === "t72" ? 0.30 * fcsMult : (isShilka ? 1.38 : 0.65))) * ringMult;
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
        if (!vehDirect && this.aiEntities && this.aiEntities.npcCars) {
          for (const nc of this.aiEntities.npcCars) {
            if (!nc || nc.exploded) continue;
            const h = _segHitsSphere(prevGx, prevGy, prevGz, rk.gx, rk.gy, rk.gz, nc.gx, nc.gy + 1.15, nc.gz, 2.7);
            if (h) { vehDirect = h; break; }
          }
        }
        // 3. Remote multiplayer vehicles
        if (!vehDirect && this.network && this.network.remotePlayers) {
          for (const rp of this.network.remotePlayers.values()) {
            if (!rp || rp.onFoot || rp.plane || rp.boat) continue;
            const rRad = (rp.vehicleId && KK.VEHICLES && KK.VEHICLES[rp.vehicleId] && KK.VEHICLES[rp.vehicleId].isTracked) ? 4.4 : 2.9;
            const h = _segHitsSphere(prevGx, prevGy, prevGz, rk.gx, rk.gy, rk.gz, rp.gx, rp.gy + 1.2, rp.gz, rRad);
            if (h) { vehDirect = h; break; }
          }
        }
        // 4. Local vehicle (skip first 0.22s for owner so firing from/next to your own rig doesn't self-detonate!)
        if (!vehDirect && this.vehicle && (!rk.isOwner || rk.age > 0.22 || this.onFoot)) {
          const lRad = (this.vehicle.spec && this.vehicle.spec.isTracked) ? 4.4 : 2.9;
          const h = _segHitsSphere(prevGx, prevGy, prevGz, rk.gx, rk.gy, rk.gz, this.vehicle.pos.x, this.vehicle.pos.y + 1.2, this.vehicle.pos.z, lRad);
          if (h && (!rk.isOwner || rk.age > 0.14)) vehDirect = h;
        }
        // 5. Buildings
        if (!vehDirect && this.world && this.world.getBuildingCollision) {
          if (this.world.getBuildingCollision(rk.gx, rk.gz, rk.gy, 0.8)) {
            vehDirect = { x: rk.gx, y: rk.gy, z: rk.gz };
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
        if (rk.isOwner && this._damageMilitiaPatrolsAt) this._damageMilitiaPatrolsAt(rk.gx, hitY, rk.gz, 18.0, rk.isRpg ? 280 : 180);
        // Also blast nearby NPC traffic cars & ambient Zolotoy Police cars!
        if (rk.isOwner && this.aiEntities && this.aiEntities.npcCars) {
          for (const nc of this.aiEntities.npcCars) {
            if (!nc || nc.exploded) continue;
            const dNc = Math.hypot(nc.gx - rk.gx, nc.gz - rk.gz);
            if (dNc < 14.0 && Math.abs((nc.gy + 1.0) - hitY) < 9.0) {
              const dmgNc = (rk.isRpg ? 260 : 220) * Math.max(0.35, 1.0 - dNc / 15.0);
              nc.hp = (nc.hp !== undefined ? nc.hp : 100) - dmgNc;
              if (nc.hp <= 0 && this.aiEntities._explodeNpcTrafficCar) {
                this.aiEntities._explodeNpcTrafficCar(nc, this, rk.isRpg ? "RPG-7V HEAT" : "122mm Rocket");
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
        this._applyIncomingOrdnanceDamage(rk.gx, hitY, rk.gz, rk.isRpg ? "heat" : "rocket122", rk.isRpg ? 85 : 122, rk.isOwner, rk.ox, rk.oy, rk.oz, rk.shooterPeerId || null);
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
        // Compute Live Laser Rangefinder distance (checks all players, police, NPCs, cryptids & entities first, then terrain up to 900m!)
        this._lrfTimer -= dt;
        if (this._lrfTimer <= 0) {
          this._lrfTimer = 0.1;
          const cDir = this._tmpCamDir; this.camera.getWorldDirection(cDir);
          const cOrig = this._tmpCamOrig.set(this.camera.position.x + this.world.originX, this.camera.position.y, this.camera.position.z + this.world.originZ);
          const tgtLrf = this._raycastFcsTargets(cOrig.x, cOrig.y, cOrig.z, cDir.x, cDir.y, cDir.z, 900);
          let lrfRes = tgtLrf ? (Math.round(tgtLrf.t) + "m [TGT]") : ">900m";
          const maxLrfS = tgtLrf ? Math.min(900, tgtLrf.t) : 900;
          for (let s = 14; s <= maxLrfS; s += 16) {
            const rx = cOrig.x + cDir.x * s, ry = cOrig.y + cDir.y * s, rz = cOrig.z + cDir.z * s;
            if (ry <= this.world.getTerrainInfo(rx, rz, false).height + 0.5) { lrfRes = s + "m"; break; }
          }
          this._lrfText = lrfRes;
          this.lastLaserDist = lrfRes;
        }
        const rngTxt = this._lrfText || ">450m";
        const isDigFcs = (curVid === "pzkpfw_140a4" || curVid === "harimau");
        const elAn = this._elRetAn || (this._elRetAn = document.getElementById("reticle-analog-soviet"));
        const elDg = this._elRetDg || (this._elRetDg = document.getElementById("reticle-digital-fcs"));
        if (elAn) elAn.classList.toggle("hidden", isDigFcs);
        if (elDg) elDg.classList.toggle("hidden", !isDigFcs);

        const pipEl = this._elFcsPip || (this._elFcsPip = document.getElementById("fcs-lead-pip"));
        const fcsModeTxt = this._elFcsMode || (this._elFcsMode = document.getElementById("fcs-hud-mode"));
        const fcsTgtTxt = this._elFcsTgt || (this._elFcsTgt = document.getElementById("fcs-hud-target"));
        const fcsLwrTxt = this._elFcsLwr || (this._elFcsLwr = document.getElementById("fcs-hud-lwr"));
        if (fcsModeTxt) {
          const limTag = this.fcsPitchClamped ? ` ⚠ ${this.fcsPitchClamped}` : "";
          fcsModeTxt.textContent = this.fcsLaserOn ? `FCS STAB: ON [${rngTxt}]${limTag}` : "FCS STAB: OFF [`]";
        }
        if (fcsLwrTxt) fcsLwrTxt.textContent = (this.lwrAlertTimer > 0) ? `⚠ LWR: ${this.lwrAlertBearing}` : "";

        let leadShown = false;
        if ((isDigFcs || curVid === "t72") && this.fcsLaserOn && this.camera) {
          const cDirF = this._tmpCamDir; this.camera.getWorldDirection(cDirF);
          const cOrigF = this._tmpCamOrig.set(this.camera.position.x + this.world.originX, this.camera.position.y, this.camera.position.z + this.world.originZ);
          const tgtL = this._raycastFcsTargets(cOrigF.x, cOrigF.y, cOrigF.z, cDirF.x, cDirF.y, cDirF.z, 900);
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
            const shellSpd = curVid === "pzkpfw_140a4" ? 1850 : (curVid === "harimau" ? 1450 : 1650);
            const tof = tgtL.t / shellSpd;
            const leadW = this._tmpLeadW.set(
              (tgtL.gx + tvx * tof) - this.world.originX,
              (tgtL.gy + tgtL.aimYOff + tvy * tof),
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
          if (curVid === "pzkpfw_140a4") {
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
            const thLbl = ["DAY", "FLIR THERMAL", "1PN51 NVG"][this.thermalMode || 0];
            ammoEl.textContent = `ZSU-23-4 SHILKA • LRF ${rngTxt}  |  QUAD-23mm: ${this.vehicle.vState.shilkaAmmo || 0}/800 RDS  |  ${thLbl} [Z]`;
          } else {
            ammoEl.textContent = `BPU-1 LRF: ${rngTxt}  |  KPVT 14.5mm • ${this.vehicle.vState.btrAmmo || 0}/120 RDS`;
          }
          }
        }
      }
    }
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      this.tracers[i].life -= dt;
      if (this.tracers[i].life <= 0) { const tm = this.tracers[i].mesh; this.scene.remove(tm); if (tm.geometry && tm.geometry !== this._tracerUnitGeo) tm.geometry.dispose(); if (tm.material) tm.material.dispose(); this.tracers.splice(i, 1); }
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
    if (this.flareCount < 6 && this.world.getNearbyTownInteraction(this.vehicle.pos.x, this.vehicle.pos.z)) this.flareCount = 6;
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
      if (this.world && this.world.getNearbyTownInteraction(this.vehicle.pos.x, this.vehicle.pos.z)) {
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
        dt,
        {
          vehicleId: this.vehicle.spec.id,
          inPlane: !!(this.planes && this.planes.activePlane) || !!this.ridingPlanePeerId,
          inCockpitCam: inCockpitNow,
          envEcho: envEchoVal,
          distToCar,
          coolantTemp: this.vehicle.coolantTemp,
          egtTemp: this.vehicle.egtTemp,
          brakeHeat: this.vehicle.brakeHeat || 0,
          braking: !!this.vehicle.braking,
          atLimiter: !!(this.vehicle.engineRunning && driveInput.throttle > 0.40 && curEngSpec && this.vehicle.rpm >= curEngSpec.redlineRpm * 0.965),
          misfire: (this.vehicle.misfireTimer || 0) > 0,
        }
      );
    }
    const lPos = activePlaneNow ? { x: activePlaneNow.gx, y: activePlaneNow.gy, z: activePlaneNow.gz } : (this.onFoot ? { x: this.playerFoot.x, y: this.playerFoot.y, z: this.playerFoot.z } : this.vehicle.pos);
    const lRight = this._tmpLRight.set(1, 0, 0).applyQuaternion(this.camera.quaternion);
    this.audio.updateRemoteEngines(this.network.remotePlayers, lPos, lRight, this.entities ? this.entities.npcTraffic : null);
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
    this.network.broadcastPlayerState(dt, this.vehicle, this.playerFoot, this.onFoot, this.trailer, this.wipersOn, !!this.timedWork, this.btrTurretYaw, this.carriedByPeerId, forceCharNow, this.barrelHeat, this.p140RwsYaw, this.p140RwsPitch, this.btrAimPitch, this.autoBarrelHeat, this.boats ? this.boats.activeBoat : null, myBoatMount, {
      turretPopY: this.turretPopY, turretPopPitch: this.turretPopPitch, turretPopRoll: this.turretPopRoll,
      cookoff: this.cookoffJetTimer > 0, reloadFrac: rFracNet, ridingWithPeerId: this.ridingWithPeerId || null, ridingPlanePeerId: this.ridingPlanePeerId || null,
      charProfile: this.characterProfile || KK.DEFAULT_CHARACTER,
      eqWeapon: this.equippedWeaponId || null,
      footReloadFrac: footReloadNet,
      footBoltFrac: footBoltNet,
      footAiming: !!this.footAiming,
      footAimPitch: this.footAimPitch || 0,
      footEmote: (this.onFootEmoteTimer > 0 ? this.onFootEmote : null),
      parachuting: !!(this.playerParachute && this.playerParachute.active),
      chuteOpen: !!(this.playerParachute && this.playerParachute.deployed),
      wantedStars: this.wantedStars || 0,
      playerHp: this.playerHp !== undefined ? this.playerHp : 100,
      bounty: this.playerBounty || 0,
      playerDead: !!this.playerDead,
      knockRagdoll: !!this._knockRagdoll
    }, postPlaneNow, this.getLocalProfileSummary());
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
      const rpVisibleNow = rpDistSq < 1440000; // Cull remote car mesh >1.2 km away for smooth MP FPS!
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
          rp.rig.baseColor.set(rp.paintColor || "#5b6d5b");
          if (rp.paintFinish && rp.rig.paintFinish !== rp.paintFinish && rp.rig.applyPaintFinish) {
            rp.rig.applyPaintFinish(rp.paintFinish);
          }
          if (rp.rig.setLicensePlate) {
            rp.rig.setLicensePlate(rp.customPlate || "", rp.plateStyle || "white");
          }
          rp.rig.updateVisuals(dt, {
          wheelOffsets: rp.wheelOffsets, wheelSpins: rp.wheelSpins, blownTires: rp.blownTires, steerAngle: rp.steerAngle,
          camberDeg: rp.camberDeg, toeDeg: 0, headlights: rp.headlights, glassHp: rp.glassHp !== undefined ? rp.glassHp : 100, lightbar: rp.lightbar, hasLightbar: rp.hasLightbar, headlightL: rp.headlightL, headlightR: rp.headlightR, wipersOn: rp.wipersOn, inCockpitCam: false, isEmpty: !!(rp.onFoot || rp.plane || rp.boat || rp.ridingWithPeerId || rp.ridingPlanePeerId), hasPassenger: rpPasCnt > 0, passengerCount: rpPasCnt, hasBtrTurret: !!rp.hasBtrTurret, turretYaw: rp.turretYaw || 0, gunPitch: rp.gunPitch || 0, rwsYaw: rp.rwsYaw !== undefined ? rp.rwsYaw : (rp.turretYaw || 0), rwsPitch: rp.rwsPitch || 0, autoBarrelHeat: rp.autoBarrelHeat || 0, t72Upgrades: { sturmKit: false }, isSchreckensfurst: rp.vehicleId === "pzkpfw_140a4",
          braking: rp.braking, reversing: false, hazards: false, hoodOpen: false,
          trackL: rp.trackL !== undefined ? rp.trackL : 100, trackR: rp.trackR !== undefined ? rp.trackR : 100, turretPopY: rp.turretPopY || 0, turretPopPitch: rp.turretPopPitch || 0, turretPopRoll: rp.turretPopRoll || 0, reloadFrac: rp.reloadFrac || 0, smokeLevel: (rp.smokeLevel && rp.smokeLevel > 0.15) ? rp.smokeLevel : 0, dirtLevel: rp.dirtLevel, snowLevel: rp.snowLevel || 0, backfireTimer: rp.backfireTimer,
          cargoTilt: 0, rideHeight: rp.rideHeight, thermalMode: this.thermalMode || 0, coolantTemp: rp.coolantTemp !== undefined ? rp.coolantTemp : 82, egtTemp: rp.egtTemp !== undefined ? rp.egtTemp : 320, barrelHeat: rp.barrelHeat || 0, speedKmh: Math.hypot(rp.vx || 0, rp.vz || 0) * 3.6
          });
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
      if (rp.charProfile) {
        const sig = `${rp.charProfile.gender}|${rp.charProfile.faceId}|${rp.charProfile.shirtColor}|${rp.charProfile.pantsColor}|${rp.charProfile.shirtPattern || ""}|${rp.charProfile.pantsPattern || ""}|${rp.charProfile.hairColor}|${rp.charProfile.skinColor}|${rp.charProfile.height}|${rp.charProfile.width}`;
        if (rp._charSig !== sig) {
          rp._charSig = sig;
          if (rp.avatar) { this.scene.remove(rp.avatar); if (this._disposeObject3D) this._disposeObject3D(rp.avatar); }
          rp.avatar = KK.VehicleBuilder.buildHumanAvatar(rp.callsign, 0x3a86ff, rp.charProfile);
          this.scene.add(rp.avatar);
        }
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
          const moveSpd = Math.hypot(rp._visFootX - prevFX, rp._visFootZ - prevFZ) / Math.max(0.008, dt);
          const isRemMoving = moveSpd > 0.35 && !rp.parachuting;
          if (isRemMoving) rp._walkPhase = (rp._walkPhase || 0) + dt * Math.min(9.5, moveSpd) * 2.2;
          this.world.toLocal(rp._visFootX, rp._visFootY, rp._visFootZ, rp.avatar.position);
          const showRagPose = !!(rp.playerDead || rp.isRagdoll);
          if (showRagPose) {
            rp.avatar.rotation.set(Math.PI * 0.46, rp.footYaw, 0.22);
          } else {
            rp.avatar.rotation.set(0, rp.footYaw, 0);
          }
          if (rp.avatar.userData && rp.avatar.userData.animate) {
            rp.avatar.userData.animate(
              rp._walkPhase || 0,
              isRemMoving,
              false,
              !!rp.repairing,
              moveSpd > 5.4,
              rp.eqWeapon || null,
              {
                reloadFrac: rp.footReloadFrac || 0,
                boltFrac: rp.footBoltFrac || 0,
                isAiming: !!rp.footAiming,
                aimPitch: rp.footAimPitch || 0,
                parachuting: !!rp.parachuting,
                chuteOpen: !!rp.chuteOpen,
                emote: rp.footEmote || null,
                isDead: showRagPose
              }
            );
          }
        }
      }
      // v18.3 SOLID FRIEND CAR-TO-CAR COLLISION (Only when BOTH players are actually driving their cars!)
      if (!this.onFoot && !this.ridingWithPeerId && !this.ridingPlanePeerId && !postPlaneNow && !activeBoatNow && !this.carriedByPeerId && !rp.onFoot && !rp.plane && !rp.boat && !rp.carriedByPeerId && !this.remoteBoatMount && !rp.boatMount && this.vehicle) {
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
          if (rp.trailerRig) this.scene.remove(rp.trailerRig.root);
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
        rp.trailerRig = null;
      }
    }

    this._ctxPromptAccum = (this._ctxPromptAccum || 0) + dt;
    if (this._ctxPromptAccum >= 0.10) { this._ctxPromptAccum = 0; this._updateContextPrompt(); }
    this._updateCamera(dt, focusLocal);

    // v19.2 3D-to-2D Tracking Radar HUD Box + Dynamic Ballistic Lead Pipper (Warplanes & ZSU-23-4 Shilka!)
    if (this.planes) {
      if (activePlaneNow && activePlaneNow.spec.military && !modalOpen) {
        this.planes.updateRadarHUD(this.camera, this, dt, "plane");
      } else if (isShilka && !modalOpen) {
        this.planes.updateRadarHUD(this.camera, this, dt, "shilka");
      } else if (this.onFoot && this.equippedWeaponId === "igla" && !modalOpen) {
        this.planes.updateRadarHUD(this.camera, this, dt, "manpads");
      } else {
        this.planes.hideRadarHUD();
      }
    }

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
      this.audio.updateEnvironment(envDt, {
        underwater: isUnderwater,
        altitude: focusGy,
        speedKmh: this.vehicle.speedKmh,
        weather: this.weather.weather,
        isNight: this.weather.isNight,
        biomes: this.world.getBiomeWeights(focusGx, focusGz),
        riverDist: rcAud.seg ? rcAud.dist : 999,
        inSanctuary: this.fatApeFarm.isInsideSanctuary(focusGx, focusGz) || this.buttonsMesa.isInsideSanctuary(focusGx, focusGz),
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
            this._shadowStride = Math.max(this._shadowStride || 1, 2);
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
    // Keep shadowMap.needsUpdate strictly synchronized with weather.update()'s sunLight placement!
    if (willUpdateShadow) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    if (!this._contextLost) {
      this.renderer.render(this.scene, this.camera);
    }
    if (this._perfHudVisible) {
      this._perfHudAccum = (this._perfHudAccum || 0) + dt;
      if (this._perfHudAccum >= 0.25) {
        this._perfHudAccum = 0;
        const el = document.getElementById("kk-perf-hud");
        if (el && this.renderer && this.renderer.info) {
          const ri = this.renderer.info;
          const fps = Math.round(this._fpsSmooth || 60);
          const ms = (dt * 1000).toFixed(1);
          el.textContent =
            `FPS: ${fps} (${ms}ms) | Preset: ${(this.gfxPreset || "high").toUpperCase()}\n` +
            `Draws: ${ri.render.calls} | Tris: ${(ri.render.triangles / 1000).toFixed(1)}k\n` +
            `Geos: ${ri.memory.geometries} | Tex: ${ri.memory.textures} | DPR: ${this.renderer.getPixelRatio().toFixed(2)}`;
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

  _updateContextPrompt() {
    const el = this._elContextPrompt || (this._elContextPrompt = document.getElementById("context-prompt"));
    if (!el) return;
    const deckBar = this._elDeckBar || (this._elDeckBar = document.getElementById("boat-deck-bar"));
    const setDeckBar = (sig, html) => {
      if (!deckBar) return;
      if (!sig) {
        if (this._lastDeckBarSig !== "") { this._lastDeckBarSig = ""; deckBar.classList.add("hidden"); deckBar.innerHTML = ""; }
        return;
      }
      if (sig !== this._lastDeckBarSig) {
        this._lastDeckBarSig = sig;
        deckBar.innerHTML = html;
        deckBar.classList.remove("hidden");
      }
    };
    this._updatePlaneControlsCard();
    let prompt = "";
    const ejectArmedNow = !!(this._planeEjectConfirmUntil && performance.now() < this._planeEjectConfirmUntil);
    if (this.planes && this.planes.activePlane) {
      if (ejectArmedNow) {
        const warnTxt = "⚠ EJECT ARMED — PRESS [F] AGAIN TO BAIL OUT!";
        if (this._lastCtxPromptTxt !== warnTxt) { this._lastCtxPromptTxt = warnTxt; el.textContent = warnTxt; }
        el.classList.remove("hidden");
      } else {
        this._lastCtxPromptTxt = "";
        el.classList.add("hidden");
      }
      return;
    }
    if (this.ridingPlanePeerId && this.planes && this.planes.remotePlanes.has(this.ridingPlanePeerId)) {
      if (ejectArmedNow) {
        const warnTxt = "⚠ BAILOUT ARMED — PRESS [F] AGAIN TO SKYDIVE!";
        if (this._lastCtxPromptTxt !== warnTxt) { this._lastCtxPromptTxt = warnTxt; el.textContent = warnTxt; }
        el.classList.remove("hidden");
      } else {
        this._lastCtxPromptTxt = "";
        el.classList.add("hidden");
      }
      return;
    }
    if (this.onFoot && this.playerParachute && this.playerParachute.active) {
      const pTxt = this.playerParachute.deployed
        ? "🪂 Canopy OPEN • [WASD] Steer • [S] Flare • [SPACE] Cutaway / Fast-Fall"
        : "💨 FREEFALL DIVE • [WASD] Steer • [SPACE] Open Parachute";
      if (this._lastCtxPromptTxt !== pTxt) { this._lastCtxPromptTxt = pTxt; el.textContent = pTxt; }
      el.classList.remove("hidden");
      return;
    }
    if (this.planes) {
      const pxA = this.onFoot ? this.playerFoot.x : this.vehicle.pos.x;
      const pyA = this.onFoot ? this.playerFoot.y : this.vehicle.pos.y;
      const pzA = this.onFoot ? this.playerFoot.z : this.vehicle.pos.z;
      const npPl = this.planes.findNearbyPlane(pxA, pzA, 20);
      if (npPl) {
        el.textContent = `[F] Board & Fly ${npPl.plane.spec.name}`;
        el.classList.remove("hidden");
        return;
      }
      if (this.onFoot && this.planes.findNearbyRemotePlane) {
        const nRpPl = this.planes.findNearbyRemotePlane(pxA, pyA, pzA, 26);
        if (nRpPl) {
          el.textContent = `[Shift+V] Board ${nRpPl.entry.callsign}'s ${nRpPl.spec.name} as Passenger (${nRpPl.spec.passengerSeats} Seats)`;
          el.classList.remove("hidden");
          return;
        }
      }
      // #10 Strictly inside the glowing square hangar pad!
      const nStrip = this.planes.findNearbyAirstrip(pxA, pzA, 20, true);
      if (nStrip) {
        el.textContent = `[F] Open ${nStrip.strip.name} Hangar`;
        el.classList.remove("hidden");
        return;
      }
    }
    if (this.boats && this.boats.activeBoat) {
      const b = this.boats.activeBoat;
      const hasDeck = (b.spec.maxPayloadKg || 0) > 0;
      const mounted = !!this.boats.getLocalMountedEntry(b);
      const ancTxt = b.anchored ? "[SPACE] Lift/Weigh" : "[SPACE] Anchor/Dump";
      const deckTxt = hasDeck ? ` • [U] ${b.deckLocked ? "Unlock Deck" : "Lock Deck"} • [V] ${mounted ? "Unload Car" : "Load Car"}` : "";
      const walkTxt = b.spec.walkBounds ? " • [E] Walk Deck" : " • [E] Disembark";
      const lkBtn = hasDeck ? `<button class="btn ${b.deckLocked ? 'warn' : 'primary'}" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_lock')">${b.deckLocked ? '⬇ OPEN RAMP [U]' : '⬆ CLOSE RAMP [U]'}</button>` : '';
      const exBtn = `<button class="btn" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_helm')">🚶 EXIT HELM [SPACE]</button>`;
      setDeckBar(`helm_${b.id}_${b.deckLocked}`, lkBtn + exBtn);
      el.textContent = `⚓ ${b.spec.name} • [WASD] Drive • [P] Anchor • [U] Ramp • [L/K] Lights • [C] Cam • [SPACE] Exit Helm`;
      el.classList.remove("hidden");
      return;
    }
    if (this.walkingOnBoat && this.onFoot) {
      const wb = this.walkingOnBoat;
      const dCar = Math.hypot(this.playerFoot.x - this.vehicle.pos.x, this.playerFoot.z - this.vehicle.pos.z);
      const helmBtn = `<button class="btn primary" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_helm')">⚓ DRIVE SHIP [SPACE]</button>`;
      const carBtn = (dCar < 36) ? `<button class="btn accent" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('board_car')">🚗 GET IN CAR [F]</button>` : '';
      const rBtn = (wb.boat.spec && wb.boat.spec.maxPayloadKg > 0) ? `<button class="btn" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_lock')">${wb.boat.deckLocked ? '⬇ OPEN RAMP [U]' : '⬆ CLOSE RAMP [U]'}</button>` : '';
      setDeckBar(`walk_${wb.boat.id}_${wb.boat.deckLocked}_${dCar < 36}`, helmBtn + carBtn + rBtn);
      el.textContent = `🚶 On ${wb.boat.spec.name} Deck • [SPACE] Drive Ship • [F] Get in Car • [U] Ramp`;
      el.classList.remove("hidden");
      return;
    }
    if (this.boats) {
      const ownM = !this.onFoot ? this.boats.findLocalMountedBoat() : null;
      if (ownM) {
        const startBtn = `<button class="btn accent" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_ignition')">🔑 START ENGINE [I] (Unlock &amp; Go)</button>`;
        const outBtn   = `<button class="btn primary" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('step_deck')">🚶 STEP OUT [F]</button>`;
        setDeckBar(`ownm_${ownM.boat.id}_${ownM.boat.deckLocked}`, startBtn + outBtn);
        el.textContent = `🔒 CAR LOCKED in [${ownM.entry.label}] • [F] Step Out • [I] Start Engine to Unlock`;
        el.classList.remove("hidden");
        return;
      }
      if (!this.onFoot && !this.remoteBoatMount) {
        const underNow = this.boats.findBoatUnderPoint(this.vehicle.pos.x, this.vehicle.pos.z, true);
        if (underNow && underNow.boat) {
          const lockBtn = `<button class="btn accent" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_ignition')">🔑 ENGINE OFF [I] (Auto-Lock to Bay)</button>`;
          const outBtn  = `<button class="btn" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('step_deck')">🚶 STEP OUT [F]</button>`;
          setDeckBar(`park_${underNow.boat.id}`, lockBtn + outBtn);
          el.textContent = `⚓ ON ${underNow.boat.spec.name} DECK • Turn OFF Ignition [I] to Auto-Lock Car!`;
          el.classList.remove("hidden");
          return;
        }
      }
      if (!this.onFoot && this.remoteBoatMount) {
        const startBtn = `<button class="btn accent" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_ignition')">🔑 START ENGINE [I] (Unlock &amp; Go)</button>`;
        const outBtn   = `<button class="btn primary" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('step_deck')">🚶 STEP OUT [F]</button>`;
        setDeckBar(`remm_locked`, startBtn + outBtn);
        el.textContent = `🔒 CAR LOCKED on Ship • [F] Step Out • [I] Start Engine to Unlock`;
        el.classList.remove("hidden");
        return;
      }
      setDeckBar("", "");
      const pxC = this.onFoot ? this.playerFoot.x : this.vehicle.pos.x;
      const pzC = this.onFoot ? this.playerFoot.z : this.vehicle.pos.z;
      const nb = this.boats.findNearbyBoat(pxC, pzC, 34, true);
      if (nb) {
        el.textContent = nb.isRemote
          ? (this.onFoot ? `[F] Climb Aboard ${nb.boat.spec.name}` : `[F] Load ${this.vehicle.spec.name} onto ${nb.boat.spec.name}`)
          : `[F] Board Helm of ${nb.boat.spec.name}`;
        el.classList.remove("hidden");
        return;
      }
      const np = this.boats.findNearbyPort(pxC, pzC, 48);
      if (np) {
        el.textContent = `[F] Open ${np.port.name} — Unlock & Summon Boats`;
        el.classList.remove("hidden");
        return;
      }
    }
    if (this.onFoot) {
      if (this.playerFoot.carryingCrate) {
        prompt = Math.hypot(this.playerFoot.x - this.vehicle.pos.x, this.playerFoot.z - this.vehicle.pos.z) < 5.5
          ? "[F] Load Crate into Flatbed" : "[E] Drop Crate on Ground";
      } else {
        const nearC = this.entities.findNearestCrate(this.playerFoot.x, this.playerFoot.z, 3.2);
        const atEngineBay = this._isAtEngineBay(this.playerFoot.x, this.playerFoot.z, this.vehicle);
        const dTruck = Math.hypot(this.playerFoot.x - this.vehicle.pos.x, this.playerFoot.z - this.vehicle.pos.z);
        const bIdxP = this.findNearbyBlownWheel(this.playerFoot.x, this.playerFoot.z, 2.7);
        const supFP = this.findNearbySupportTrailer(this.playerFoot.x, this.playerFoot.z, 9.5);
        const nearFrCar = this.findNearbyRemoteCar(this.playerFoot.x, this.playerFoot.z, 6.8);
        if (this.ridingWithPeerId) prompt = "[F] Hop Out of Friend's Car  |  [4] Throw Road Flare";
        else if (this.fatApeFarm && this.fatApeFarm.isNearFatApe(this.playerFoot.x, this.playerFoot.z)) prompt = "[E] Ask Fat Ape to Fix Your Car (FREE!)";
        else if (this.fatApeFarm && this.fatApeFarm.isNearLamboTractor(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Hop Into Fat Ape's Lamborghini Tractor!";
        else if (this.captainSlowBar && this.captainSlowBar.isNearParkedSandero(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Steal Captain Slow's Dacia Sandero!";
        else if (this.captainSlowBar && this.captainSlowBar.isNearPubDock(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Talk to Captain Slow / Deliver Beer Kegs!";
        else if (this.buttonsMesa && this.buttonsMesa.isNearButtons(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Talk to Buttons (BTR-80 KPVT Rearm!)";
        else if (this.milCamp && this.milCamp.isNearCamp(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Inspect Broken T-72B Relic & Claim Stash!";
        else if (this.bm21Camp && this.bm21Camp.isNearCamp(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Inspect Broken BM-21 Grad Relic & Claim Stash!";
        else if (this.shilkaCamp && this.shilkaCamp.isNearCamp(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Inspect Broken ZSU-23-4 Shilka Relic & Claim Stash!";
        else if (this.findNearbyRemoteBlownWheel(this.playerFoot.x, this.playerFoot.z, 3.1)) {
          const rf = this.findNearbyRemoteBlownWheel(this.playerFoot.x, this.playerFoot.z, 3.1);
          prompt = `[F] Co-op Swap ${rf.rp.callsign}'s Blown ${rf.label} Tire (5s)!`;
        } else if (bIdxP >= 0) prompt = `[F] Swap Blown ${this.vehicle.spec.wheels[bIdxP].id} Tire with Spare (${this.vehicle.vState.spareTires || 0} left)`;
        else if (supFP) prompt = `[F] FULL REFUEL, TIRE SWAP & REPAIR AT ${supFP.owner} SUPPORT TRAILER!`;
        else if (nearC) prompt = "[F] Pick Up Loose Cargo Crate";
        else if (atEngineBay) prompt = this.vehicle.spec.rearEngine ? "[F] Rear Engine Repair" : "[F] Hood Field Repair";
        else if (dTruck < 6.5 && nearFrCar) prompt = `[F] Enter Your Rig  •  [Shift+V] Ride Shotgun with ${nearFrCar.callsign}`;
        else if (dTruck < 6.5) prompt = "[F] Enter Your Rig  •  [T] Hook Winch";
        else if (nearFrCar) prompt = `[Shift+V] Ride Shotgun with ${nearFrCar.callsign}${nearFrCar.onFoot ? "  •  [F] Co-op Pit Crew" : ""}`;
      }
      const nearLmF = this.world.getNearbyLandmark(this.playerFoot.x, this.playerFoot.z);
      if (!prompt && nearLmF && !this.claimedLandmarks[nearLmF.landmark.id]) {
        prompt = `[E] CLAIM $${nearLmF.landmark.rewardCash.toLocaleString()} STASH AT ${nearLmF.landmark.name.toUpperCase()}!`;
      }
      if (!prompt) {
        const nearTownF = this.world.getNearbyTownInteraction(this.playerFoot.x, this.playerFoot.z);
        if (nearTownF) {
          if (nearTownF.type === "armory") prompt = this.equippedWeaponId
            ? `🔫 [F] Gun Shop (${nearTownF.town.name}) • [H] Hold Up Vault (3★)`
            : `🔫 [F] Open Gun Shop & Armory (${nearTownF.town.name})`;
          else if (nearTownF.type === "motel") {
            const tod = this.weather ? this.weather.timeOfDay : 12;
            const canSleep = (tod >= 19.0 || tod < 5.5);
            prompt = canSleep
              ? `🛏️ [F] Rent Room & Sleep at ${nearTownF.town.name} Motel ($70 — Full HP + Partial Armor)`
              : `☀️ ${nearTownF.town.name} Motel — Too bright to sleep (Open 19:00–05:30)`;
          }
          else if (nearTownF.type === "garage") prompt = `[F] Open Garage (${nearTownF.town.name})`;
          else if (nearTownF.type === "dock") prompt = `[F] or [J] Open Delivery Contracts (${nearTownF.town.name})`;
        }
      }
    } else {
      const nearGasP = this.gasStations ? this.gasStations.getNearbyStation(this.vehicle.pos.x, this.vehicle.pos.z, 11.5) : null;
      if (nearGasP) prompt = nearGasP.outageTimer > 0 ? `AZS GAS STATION DESTROYED (OFFLINE ${Math.ceil(nearGasP.outageTimer)}s)` : `[F] Refuel at ${nearGasP.townName} AZS Gas Station`;
      if (!prompt && this.world && this.world.tropikaWarungs) {
        for (const wr of this.world.tropikaWarungs) {
          if (Math.hypot(this.vehicle.pos.x - wr.x, this.vehicle.pos.z - wr.z) < 13.5) {
            prompt = `[F] Pit Stop at ${wr.name} (Fuel Top-Up + Volcanic Mud Wash + Local Radio)`;
            break;
          }
        }
      }
      const nearLm = this.world.getNearbyLandmark(this.vehicle.pos.x, this.vehicle.pos.z);
      if (nearLm && !this.claimedLandmarks[nearLm.landmark.id]) {
        prompt = `[E] CLAIM $${nearLm.landmark.rewardCash.toLocaleString()} STASH AT ${nearLm.landmark.name.toUpperCase()}!`;
      }
      const near = this.world.getNearbyTownInteraction(this.vehicle.pos.x, this.vehicle.pos.z);
      if (near) {
        if (near.type === "armory") prompt = `🔫 [F] Open Gun Shop & Armory (${near.town.name})`;
        else if (near.type === "motel") {
          const tod = this.weather ? this.weather.timeOfDay : 12;
          const canSleep = (tod >= 19.0 || tod < 5.5);
          prompt = canSleep
            ? `🛏️ [F] Rent Room & Sleep at ${near.town.name} Motel ($70 — Full HP + Partial Armor)`
            : `☀️ ${near.town.name} Motel — Too bright to sleep (Open 19:00–05:30)`;
        }
        else if (near.type === "garage") prompt = `[F] Open Garage (${near.town.name})`;
        else if (near.type === "dock") {
          const loadedCntP = this.vehicle.cargoCount + (this.trailer && this.trailer.hitched ? this.trailer.cargoCount : 0);
          if (this.activeContract && !this.activeContract.pickedUp && near.town.id === this.activeContract.fromTown) {
            prompt = `[F] LOAD CONTRACT CARGO AT ${near.town.name.toUpperCase()} DOCK!`;
          } else if (this.activeContract && this.activeContract.pickedUp && !this.activeContract.toBar && near.town.id === this.activeContract.toTown && loadedCntP > 0) {
            prompt = `[F] COMPLETE DELIVERY AT ${near.town.name.toUpperCase()} DOCK!`;
          } else {
            prompt = `[F] or [J] Open Delivery Contracts (${near.town.name})`;
          }
        }
      }
    }
    if (prompt) { el.textContent = prompt; el.classList.remove("hidden"); } else { el.classList.add("hidden"); }
  },

  _updatePlaneControlsCard() {
    const card = this._elPlaneCard || (this._elPlaneCard = document.getElementById("plane-controls-card"));
    if (!card) return;
    const ap = this.planes ? this.planes.activePlane : null;
    const rp = (!ap && this.ridingPlanePeerId && this.planes && this.planes.remotePlanes.has(this.ridingPlanePeerId))
      ? this.planes.remotePlanes.get(this.ridingPlanePeerId) : null;
    if ((!ap && !rp) || this.ui.activeModal || this.photoMode) {
      if (this._lastPlaneCardSig !== "hidden") {
        this._lastPlaneCardSig = "hidden";
        card.classList.add("hidden");
      }
      return;
    }
    const armed = !!(this._planeEjectConfirmUntil && performance.now() < this._planeEjectConfirmUntil);
    const col = !!this._planeCardCollapsed;
    const sig = ap
      ? `P|${ap.id}|${ap.spec.military ? 1 : 0}|${ap.spec.vtol ? 1 : 0}|${this.planeControlMode === 2 ? 2 : 1}|${col ? 1 : 0}|${armed ? 1 : 0}`
      : `R|${rp.id}|${rp.callsign}|${col ? 1 : 0}|${armed ? 1 : 0}`;
    if (sig === this._lastPlaneCardSig) return;
    this._lastPlaneCardSig = sig;
    card.classList.remove("hidden");
    card.classList.toggle("collapsed", col);
    card.classList.toggle("eject-armed", armed);

    if (ap) {
      if (col) {
        card.innerHTML = `<div class="pcc-hdr"><span class="pcc-title">✈ ${ap.spec.name}</span><span class="pcc-hint">[H] Controls • [F×2] Air Eject</span></div>${armed ? '<div class="pcc-eject-banner">⚠ PRESS [F] AGAIN TO EJECT!</div>' : ''}`;
        return;
      }
      const combatSec = ap.spec.military ? `
        <div class="pcc-sec">
          <div class="pcc-sec-lbl">WEAPONS &amp; COUNTERMEASURES</div>
          <div class="pcc-grid">
            <div class="pcc-row"><span class="pcc-k">LMB</span> Fire Wpn</div>
            <div class="pcc-row"><span class="pcc-k">1/2/3</span> Gun/AAM/AGM</div>
            <div class="pcc-row"><span class="pcc-k">SHIFT</span> Radar Lock</div>
            <div class="pcc-row"><span class="pcc-k">B</span> 10x Flares</div>
          </div>
        </div>` : "";
      const vtolRow = ap.spec.vtol ? `<div class="pcc-row"><span class="pcc-k">V</span> VTOL Hover</div>` : `<div class="pcc-row"><span class="pcc-k">2×RMB</span> Center Cam</div>`;
      card.innerHTML = `
        <div class="pcc-hdr"><span class="pcc-title">✈ ${ap.spec.name}</span><span class="pcc-hint">[H] Hide</span></div>
        <div class="pcc-sec">
          <div class="pcc-sec-lbl">FLIGHT CONTROLS</div>
          <div class="pcc-grid">
            <div class="pcc-row"><span class="pcc-k">W/S</span> Throttle</div>
            <div class="pcc-row"><span class="pcc-k">↑/↓</span> Pitch</div>
            <div class="pcc-row"><span class="pcc-k">←/→</span> Roll</div>
            <div class="pcc-row"><span class="pcc-k">A/D</span> Rudder</div>
            <div class="pcc-row"><span class="pcc-k">N</span> ${this.planeControlMode === 2 ? "Mouse-Aim ✓" : "Keyboard"}</div>
            <div class="pcc-row"><span class="pcc-k">SPC</span> Airbrake</div>
            <div class="pcc-row"><span class="pcc-k">C</span> Camera</div>
          </div>
        </div>
        <div class="pcc-sec">
          <div class="pcc-sec-lbl">AIRCRAFT SYSTEMS</div>
          <div class="pcc-grid">
            <div class="pcc-row"><span class="pcc-k">G</span> Gear</div>
            <div class="pcc-row"><span class="pcc-k">L</span> Lights</div>
            <div class="pcc-row"><span class="pcc-k">,</span> Smoke</div>
            <div class="pcc-row"><span class="pcc-k">X</span> X-Ray</div>
            ${vtolRow}
            <div class="pcc-row"><span class="pcc-k warn">F×2</span> Air Eject</div>
          </div>
        </div>
        ${combatSec}
        ${armed ? '<div class="pcc-eject-banner">⚠ PRESS [F] AGAIN TO EJECT!</div>' : ""}`;
    } else {
      const spR = KK.PLANES && KK.PLANES[rp.id];
      const pName = spR ? spR.name : "Aircraft";
      if (col) {
        card.innerHTML = `<div class="pcc-hdr"><span class="pcc-title">✈ PASSENGER (${rp.callsign})</span><span class="pcc-hint">[H] Controls</span></div>${armed ? '<div class="pcc-eject-banner">⚠ PRESS [F] AGAIN TO BAIL OUT!</div>' : ''}`;
        return;
      }
      card.innerHTML = `
        <div class="pcc-hdr"><span class="pcc-title">✈ ${pName} (${rp.callsign})</span><span class="pcc-hint">[H] Hide</span></div>
        <div class="pcc-sec">
          <div class="pcc-grid">
            <div class="pcc-row"><span class="pcc-k">MOUSE</span> Orbit View</div>
            <div class="pcc-row"><span class="pcc-k">C</span> Cabin / Chase</div>
            <div class="pcc-row"><span class="pcc-k">F</span> Exit (Ground)</div>
            <div class="pcc-row"><span class="pcc-k warn">F×2</span> Air Skydive</div>
          </div>
        </div>
        ${armed ? '<div class="pcc-eject-banner">⚠ PRESS [F] AGAIN TO BAIL OUT!</div>' : ""}`;
    }
  },

  _updateCamera(dt, focusLocal) {
    // 0. v19.4 ZERO-JITTER AVIATION CAMERA MODES (Pilot OR Multiplayer Passenger aboard a friend's plane!)
    const camPlaneObj = (this.planes && this.planes.activePlane)
      ? this.planes.activePlane
      : ((this.ridingPlanePeerId && this.planes && this.planes.remotePlanes.has(this.ridingPlanePeerId)) ? this.planes.remotePlanes.get(this.ridingPlanePeerId) : null);
    if (camPlaneObj) {
      const retP = this._elAimReticle || (this._elAimReticle = document.getElementById("aim-reticle"));
      if (retP && !retP.classList.contains("hidden")) retP.classList.add("hidden");
      const ap = camPlaneObj;
      const isPassOnly = !(this.planes && this.planes.activePlane === ap);
      // Anchor directly to exact rendered mesh position THIS frame (eliminates 1-frame high-speed Mach 1 jitter!)
      const px = ap.mesh ? ap.mesh.position.x : focusLocal.x;
      const py = ap.mesh ? ap.mesh.position.y : focusLocal.y;
      const pz = ap.mesh ? ap.mesh.position.z : focusLocal.z;
      const qP = ap.quat ? this._tmpQ1.copy(ap.quat) : this._tmpQ1.setFromEuler(this._tmpEuler.set(ap.pitch || 0, ap.yaw || 0, ap.roll || 0, "YXZ"));
      const fwdP = this._tmpCamFwd.set(0, 0, 1).applyQuaternion(qP).normalize();
      const upP  = this._tmpCamRight.set(0, 1, 0).applyQuaternion(qP).normalize();
      const spdKmhNow = ap.speedKmh || (Math.hypot(ap.vx || 0, ap.vy || 0, ap.vz || 0) * 3.6);
      const spdBoost = Math.min(20, Math.max(0, (spdKmhNow - 240) / 42));
      const targetFov = (!isPassOnly && this.planeCamMode === 1 ? 72 : 62) + spdBoost;
      if (Math.abs(this.camera.fov - targetFov) > 0.15) {
        this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 10);
        this.camera.updateProjectionMatrix();
      }
      const activeModeP = isPassOnly ? (this.passengerPlaneCamMode || 0) : this.planeCamMode;
      if (activeModeP === 1) {
        // v21.2 Detailed Pilot Cockpit View w/ FIXED Natural Mouse Head-Look inside recessed canopy!
        const eyeDef = (ap.mesh && ap.mesh.userData && ap.mesh.userData.cockpitEye) || null;
        const cX = eyeDef ? eyeDef.x : ((ap.id === "su34" || ap.id === "sokol700") ? 0.44 : 0);
        const cY = eyeDef ? eyeDef.y : 1.48;
        const cZ = eyeDef ? eyeDef.z : 4.25;
        // Clamp head-look comfortably inside cockpit (up to ±135° shoulder-check & pitch down to see joystick/throttle/radar!)
        this.camOrbitYaw = Math.max(-2.35, Math.min(2.35, this.camOrbitYaw));
        this.camOrbitPitch = Math.max(-0.82, Math.min(0.95, this.camOrbitPitch));
        const eyeOff = this._tmpLocalAim.set(cX, cY, cZ).applyQuaternion(qP);
        this.camera.position.set(px + eyeOff.x, py + eyeOff.y, pz + eyeOff.z);
        this.camera.up.copy(upP);
        // Plane local +X is LEFT, -X is RIGHT, +Z is FORWARD: mouse left (camOrbitYaw > 0) -> +Math.sin -> looks LEFT!
        const lookLocal = this._tmpLookLocal.set(
          Math.sin(this.camOrbitYaw) * Math.cos(this.camOrbitPitch),
          -Math.sin(this.camOrbitPitch),
          Math.cos(this.camOrbitYaw) * Math.cos(this.camOrbitPitch)
        ).applyQuaternion(qP);
        this.camera.lookAt(
          this.camera.position.x + lookLocal.x * 80,
          this.camera.position.y + lookLocal.y * 80,
          this.camera.position.z + lookLocal.z * 80
        );
      } else {
        // Smooth quaternion-derived chase direction (ZERO jitter at 1,400 km/h & ZERO yaw-flip during 360° loops!)
        if (!this._planeChaseFwd) this._planeChaseFwd = fwdP.clone();
        const followAlpha = 1.0 - Math.exp(-8.0 * dt);
        this._planeChaseFwd.lerp(fwdP, followAlpha).normalize();
        const horizLen = Math.hypot(this._planeChaseFwd.x, this._planeChaseFwd.z);
        const baseYaw = horizLen > 0.08 ? Math.atan2(this._planeChaseFwd.x, this._planeChaseFwd.z) : (this._lastSmoothPlaneYaw || 0);
        this._lastSmoothPlaneYaw = baseYaw;
        const basePitch = -Math.asin(Math.max(-0.82, Math.min(0.82, this._planeChaseFwd.y))) * 0.45;

        this.camera.up.set(0, 1, 0);
        const dist = (activeModeP === 2 ? 22 : (activeModeP === 3 ? 34 : 26)) * this.camZoom;
        const yawC = baseYaw + this.camOrbitYaw + (activeModeP === 2 ? 0.55 : 0);
        const elevC = Math.max(-1.25, Math.min(1.32, (activeModeP === 3 ? -0.18 : 0.16) + basePitch + this.camOrbitPitch));
        const horiz = Math.cos(elevC) * dist;
        let cx = px - Math.sin(yawC) * horiz;
        let cy = py + (activeModeP === 3 ? -1.8 : 3.2) + Math.sin(elevC) * dist;
        let cz = pz - Math.cos(yawC) * horiz;
        const gY = this.world.getTerrainInfo(cx + this.world.originX, cz + this.world.originZ, false).height + 1.2;
        if (cy < gY) cy = gY;
        this.camera.position.set(cx, cy, cz);
        this.camera.lookAt(px, py + 1.1, pz);
      }
      return;
    }

    if (this.boats && this.boats.activeBoat) {
      const retB = this._elAimReticle || (this._elAimReticle = document.getElementById("aim-reticle"));
      if (retB && !retB.classList.contains("hidden")) retB.classList.add("hidden");
      const b = this.boats.activeBoat;
      // Smooth vertical target independently of wave bob so sailing feels buttery-smooth!
      const rawY = focusLocal.y;
      if (this._boatCamSmoothY === null || Math.abs(rawY - this._boatCamSmoothY) > 12) this._boatCamSmoothY = rawY;
      this._boatCamSmoothY += (rawY - this._boatCamSmoothY) * (1.0 - Math.exp(-5.0 * dt));
      const baseY = this._boatCamSmoothY;
      const sy = Math.sin(b.yaw), cy = Math.cos(b.yaw);

      const bAlpha = 1.0 - Math.exp(-10.5 * dt);
      if (this.boatCamMode === 1) {
        // MODE 1: BRIDGE / FIRST-PERSON HELM VIEW (Locked directly to bridge — ZERO lag!)
        const hl = (b.id === "zubr") ? { x: 7.8, y: 9.85, z: 8.6 }
          : (b.id === "serna" ? { x: 0, y: 4.90, z: -10.4 }
          : (b.id === "patrol" ? { x: 0, y: 3.22, z: 2.8 }
          : { x: 0, y: 1.55, z: -0.5 }));
        const eyeW = this.boats.boatLocalToWorld(b, hl.x, hl.y, hl.z);
        const eyeL = this.world.toLocal(eyeW.x, eyeW.y, eyeW.z, this._tmpBoatEye);
        const lookYaw = b.yaw + this.camOrbitYaw;
        const lookP = Math.max(-0.45, Math.min(0.45, -0.08 - this.camOrbitPitch * 0.6));
        this.camera.position.copy(eyeL);
        this.camera.lookAt(
          eyeL.x + Math.sin(lookYaw) * 45 * Math.cos(lookP),
          eyeL.y + Math.sin(lookP) * 45,
          eyeL.z + Math.cos(lookYaw) * 45 * Math.cos(lookP)
        );
        return;
      }

      let offX, offY, offZ, lookX = focusLocal.x, lookY = baseY + 2.0, lookZ = focusLocal.z;
      if (this.boatCamMode === 2) {
        // MODE 2: CARGO DECK / LOADING CAM
        const dOff = Math.max(14, b.spec.len * 0.42) * this.camZoom;
        offX = cy * (b.spec.width * 0.55 + 6.0) - sy * dOff * 0.35;
        offY = Math.max(12, b.spec.len * 0.36) * this.camZoom;
        offZ = -sy * (b.spec.width * 0.55 + 6.0) - cy * dOff * 0.35;
        lookX = focusLocal.x + sy * (b.spec.len * 0.14);
        lookY = baseY + 1.2;
        lookZ = focusLocal.z + cy * (b.spec.len * 0.14);
      } else if (this.boatCamMode === 3) {
        // MODE 3: LOW WATERLINE CINEMATIC CAM
        const sideD = (b.spec.width * 0.95 + 10.0) * this.camZoom;
        const backD = (b.spec.len * 0.52 + 6.0) * this.camZoom;
        offX = cy * sideD - sy * backD;
        offY = 2.2;
        offZ = -sy * sideD - cy * backD;
        lookX = focusLocal.x + sy * (b.spec.len * 0.15);
        lookY = baseY + 2.6;
        lookZ = focusLocal.z + cy * (b.spec.len * 0.15);
      } else {
        // MODE 0: WIDE HELM CHASE CAM
        const dist = (Math.min(46, b.spec.len * 0.90) + 9.0) * this.camZoom;
        const yaw = b.yaw + this.camOrbitYaw;
        offX = -Math.sin(yaw) * dist;
        offY = (Math.min(17, b.spec.len * 0.28) + 5.2) * this.camZoom + Math.sin(this.camOrbitPitch) * dist * 0.50;
        offZ = -Math.cos(yaw) * dist;
      }

      this._boatCamOffsetSmooth.x += (offX - this._boatCamOffsetSmooth.x) * bAlpha;
      this._boatCamOffsetSmooth.y += (offY - this._boatCamOffsetSmooth.y) * bAlpha;
      this._boatCamOffsetSmooth.z += (offZ - this._boatCamOffsetSmooth.z) * bAlpha;
      this.camera.position.set(
        focusLocal.x + this._boatCamOffsetSmooth.x,
        baseY + this._boatCamOffsetSmooth.y,
        focusLocal.z + this._boatCamOffsetSmooth.z
      );
      this.camera.lookAt(lookX, lookY, lookZ);
      return;
    }
    if (this.camMode !== 3 || this.onFoot || this.ridingWithPeerId) this.camera.up.set(0, 1, 0);

    if (this.ridingWithPeerId && Math.abs(this.camera.fov - 62) > 0.15) {
      this.camera.fov += (62 - this.camera.fov) * Math.min(1, dt * 14);
      this.camera.updateProjectionMatrix();
    }

    // 1. Passenger Seat View (with zoom + look-up!)
    if (this.ridingWithPeerId) {
      const rp = this.network.remotePlayers.get(this.ridingWithPeerId);
      if (rp) {
        const r = 8.4 * this.camZoom;
        const elev = this.camOrbitPitch;
        const horiz = Math.cos(elev) * r;
        const pAlpha = 1.0 - Math.exp(-10.5 * dt);
        this._camOffsetSmooth.x += (-Math.sin(this.camOrbitYaw) * horiz - this._camOffsetSmooth.x) * pAlpha;
        this._camOffsetSmooth.y += ((1.6 + Math.sin(elev) * r) - this._camOffsetSmooth.y) * pAlpha;
        this._camOffsetSmooth.z += (-Math.cos(this.camOrbitYaw) * horiz - this._camOffsetSmooth.z) * pAlpha;
        let pX = focusLocal.x + this._camOffsetSmooth.x, pY = focusLocal.y + this._camOffsetSmooth.y, pZ = focusLocal.z + this._camOffsetSmooth.z;
        const gY = this.world.getTerrainInfo(pX + this.world.originX, pZ + this.world.originZ, false).height + 0.65;
        if (pY < gY) pY = gY;
        this.camPosSmooth.set(pX, pY, pZ);
        this.camera.position.copy(this.camPosSmooth);
        const lookUpBias = elev < -0.05 ? ((-elev - 0.05) * 14.0) : 0;
        this.camera.lookAt(focusLocal.x, focusLocal.y + 1.5 + lookUpBias, focusLocal.z);
        return;
      }
    }

    // 2. On-Foot & Parachute View (with zoom, full upward look & Right-Click Over-The-Shoulder ADS Aim!)
    if (this.onFoot) {
      const isParachuting = !!(this.playerParachute && this.playerParachute.active);
      const isAimingGun = !!(this.footAiming && this.equippedWeaponId && !isParachuting && !this.ui.activeModal);
      const aimFov = isAimingGun ? ((this.equippedWeaponId === "mosin" || this.equippedWeaponId === "svd") ? 34 : 44) : (isParachuting ? 70 : 62);
      if (Math.abs(this.camera.fov - aimFov) > 0.15) {
        this.camera.fov += (aimFov - this.camera.fov) * Math.min(1, dt * 14);
        this.camera.updateProjectionMatrix();
      }
      const retEl = this._elAimReticle || (this._elAimReticle = document.getElementById("aim-reticle"));
      if (retEl) retEl.classList.toggle("hidden", !(isAimingGun || (this.pointerLocked && !!this.equippedWeaponId)));

      const elev = this.camOrbitPitch;
      const r = isAimingGun ? 2.05 : ((isParachuting ? 8.6 : 5.4) * this.camZoom);
      const horiz = Math.cos(elev) * r;
      const fAlpha = 1.0 - Math.exp(-(isAimingGun ? 20.0 : 10.5) * dt);
      // Align ADS camera directly behind right-shoulder rifle line (-0.32m) for true 1:1 human scale!
      const shoulderR = isAimingGun ? 0.32 : 0;
      const rightX = -Math.cos(this.camOrbitYaw) * shoulderR;
      const rightZ =  Math.sin(this.camOrbitYaw) * shoulderR;
      const desX = -Math.sin(this.camOrbitYaw) * horiz + rightX;
      const desY = (isAimingGun ? 1.42 : (isParachuting ? 2.40 : 1.43)) + Math.sin(elev) * r;
      const desZ = -Math.cos(this.camOrbitYaw) * horiz + rightZ;
      this._camOffsetSmooth.x += (desX - this._camOffsetSmooth.x) * fAlpha;
      this._camOffsetSmooth.y += (desY - this._camOffsetSmooth.y) * fAlpha;
      this._camOffsetSmooth.z += (desZ - this._camOffsetSmooth.z) * fAlpha;
      let fX = focusLocal.x + this._camOffsetSmooth.x, fY = focusLocal.y + this._camOffsetSmooth.y, fZ = focusLocal.z + this._camOffsetSmooth.z;
      const footRefY = (this.playerFoot && this.playerFoot.y !== undefined) ? (this.playerFoot.y + 1.65) : Infinity;
      const gY = this.world.getTerrainInfo(fX + this.world.originX, fZ + this.world.originZ, false, footRefY).height + 0.45;
      if (fY < gY) fY = gY;
      if (this.world.getOverheadCeilingAt && this.playerFoot && this.playerFoot.y !== undefined) {
        const ceilPlayer = this.world.getOverheadCeilingAt(this.playerFoot.x, this.playerFoot.z, this.playerFoot.y + 0.5);
        const ceilCam = this.world.getOverheadCeilingAt(fX + this.world.originX, fZ + this.world.originZ, this.playerFoot.y + 0.5);
        const ceilY = Math.min(ceilPlayer, ceilCam);
        if (ceilY < Infinity && fY > ceilY - 0.45) fY = Math.max(gY, ceilY - 0.45);
      }
      this.camPosSmooth.set(fX, fY, fZ);
      this.camera.position.copy(this.camPosSmooth);
      if (isAimingGun) {
        // Face character toward camera aim yaw & look forward downrange along exact rifle barrel line!
        this.playerFoot.yaw = this.camOrbitYaw;
        this._gunRecoilKick = (this._gunRecoilKick || 0) * Math.exp(-14.0 * dt);
        const effElev = elev - (this._gunRecoilKick || 0);
        const aimDirX = Math.sin(this.camOrbitYaw) * Math.cos(effElev);
        const aimDirY = -Math.sin(effElev);
        const aimDirZ = Math.cos(this.camOrbitYaw) * Math.cos(effElev);
        this.camera.lookAt(
          focusLocal.x + rightX + aimDirX * 80,
          focusLocal.y + 1.40 + aimDirY * 80,
          focusLocal.z + rightZ + aimDirZ * 80
        );
      } else {
        this._gunRecoilKick = (this._gunRecoilKick || 0) * Math.exp(-14.0 * dt);
        const lookUpBias = elev < -0.05 ? ((-elev - 0.05) * 11.0) : 0;
        this.camera.lookAt(focusLocal.x, focusLocal.y + (isParachuting ? 2.02 : 1.34) + lookUpBias, focusLocal.z);
      }
      return;
    }

    // Smooth FOV zoom when holding Right-Click Gunner Aim in rearmed BTR-80!
    const aVid = this.vehicle.vState.vehicleId;
    const isTankAim = (aVid === "t72" || aVid === "harimau" || aVid === "pzkpfw_140a4");
    const isBm21Aim = (aVid === "bm21");
    const isShilkaAim = (aVid === "shilka");
    const aimingGunner = (!this.onFoot && !this.ridingWithPeerId && !this.ui.activeModal && this.mouseAimHeld &&
                          (isTankAim || isBm21Aim || isShilkaAim || aVid === "komodo_turret" || aVid === "komodo_std" || (aVid === "btr80" && !!this.vehicle.vState.upgrades.btrTurret)));
    const speedFovBoost = Math.min(14, Math.max(0, ((this.vehicle.speedKmh || 0) - 85) / 11));
    const targetFov = aimingGunner ? (isTankAim ? 28 : (isBm21Aim ? 46 : 32)) : (62 + speedFovBoost);
    if (Math.abs(this.camera.fov - targetFov) > 0.15) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 14);
      this.camera.updateProjectionMatrix();
    }

    const fwd = this._tmpCamFwd.set(0, 0, 1).applyQuaternion(this.vehicle.quat);
    const up = this._tmpCamRight.set(0, 1, 0).applyQuaternion(this.vehicle.quat);

    // 2B. TURRET-MOUNTED UNOBSTRUCTED GUNNER OPTIC AIM VIEW (Moves WITH rotating turret 360° — ZERO self-blocking!)
    if (aimingGunner) {
      const chassisLiftY = (this.vehicle.vState.tuning.rideHeight || 0) - 0.34;
      const tYaw = this.btrTurretYaw || 0;
      const sinY = Math.sin(tYaw), cosY = Math.cos(tYaw);
      const rotTur = (cx, cy, cz, ox, oy, oz) => this._tmpLocalAim.set(
        cx + ox * cosY + oz * sinY,
        cy + oy + chassisLiftY,
        cz - ox * sinY + oz * cosY
      );
      let opticLocal;
      if (aVid === "pzkpfw_140a4") opticLocal = rotTur(0, 1.80, -0.45, -0.58, 1.06, 2.25);
      else if (isTankAim)          opticLocal = rotTur(0, 1.62,  0.16, -0.46, 0.96, 1.82); // Clears T-72B & Harimau turret front cheek 360°!
      else if (isShilkaAim) opticLocal = rotTur(0, 1.50, -0.05,  0.00, 0.96, 1.52); // Clears Shilka turret & radar 360°!
      else if (isBm21Aim)   opticLocal = rotTur(0, 2.36, -2.05,  0.00, 1.24, 1.70); // Clears BM-21 cab & 40-tube rack!
      else if (aVid === "komodo_turret") opticLocal = rotTur(0, 2.15, -0.32,  0.42, 0.92, 0.85);
      else if (aVid === "komodo_std")    opticLocal = rotTur(0, 2.15, -0.22,  0.00, 0.82, 0.62);
      else                  opticLocal = rotTur(0, 2.02,  0.92,  0.30, 0.76, 1.22); // Clears BTR-80 turret 360°!
      const opticPos = opticLocal.applyQuaternion(this.vehicle.quat).add(focusLocal);

      const fcsSightOn = !!(this.fcsLaserOn && isTankAim);
      let aimDir;
      if (fcsSightOn) {
        // 2-Axis Gyro-Stabilized Gunner Optic: stays dead-level on world target regardless of mountain slope or rough terrain!
        aimDir = this._tmpCamDir.set(
          Math.sin(this.fcsWorldYaw) * Math.cos(this.fcsWorldPitch),
          Math.sin(this.fcsWorldPitch),
          Math.cos(this.fcsWorldYaw) * Math.cos(this.fcsWorldPitch)
        ).normalize();
      } else {
        // Hull-relative Gunner Optic transformed by vehicle.quat: matches physical barrel 100% on steep mountain slopes!
        const viewYaw = this.turretFrozen ? tYaw : this.camOrbitYaw;
        const viewPitch = this.btrAimPitch || 0;
        aimDir = this._tmpCamDir.set(
          Math.sin(viewYaw) * Math.cos(viewPitch),
          Math.sin(viewPitch),
          Math.cos(viewYaw) * Math.cos(viewPitch)
        ).applyQuaternion(this.vehicle.quat).normalize();
      }
      this.camera.position.copy(opticPos);
      if ((!this.perfOpts || this.perfOpts.screenShake !== false) && this.cameraShake > 0.008) {
        const sh = this.cameraShake * 0.18;
        this.camera.position.x += (Math.random() - 0.5) * sh;
        this.camera.position.y += (Math.random() - 0.5) * sh;
        this.camera.position.z += (Math.random() - 0.5) * sh;
      }
      if (Math.abs(aimDir.y) > 0.98) this.camera.up.copy(up);
      else this.camera.up.set(0, 1, 0);
      this.camera.lookAt(opticPos.x + aimDir.x * 40, opticPos.y + aimDir.y * 40, opticPos.z + aimDir.z * 40);
      return;
    }

    // 3. Hood / Bumper Cam
    if (this.camMode === 1) {
      const hoodCam = this._tmpLocalAim.set(0, this.vehicle.spec.bodyHeight * 0.72, this.vehicle.spec.bodyLen * 0.16).applyQuaternion(this.vehicle.quat).add(focusLocal);
      this.camera.position.copy(hoodCam);
      this.camera.lookAt(hoodCam.x + fwd.x * 25, hoodCam.y + fwd.y * 25, hoodCam.z + fwd.z * 25);
      return;
    }

    // 4. First-Person Cockpit Cam (Zero per-frame allocations!)
    if (this.camMode === 3) {
      const chassisLiftY = (this.vehicle.vState.tuning.rideHeight || 0) - 0.34;
      const eyeBase = this._tmpLocalAim;
      if (this.vehicleRig && this.vehicleRig.cockpit && this.vehicleRig.cockpit.eyeLocal) {
        eyeBase.copy(this.vehicleRig.cockpit.eyeLocal);
      } else {
        eyeBase.set(0, this.vehicle.spec.bodyHeight * 0.72, 0.1);
      }
      // Dynamic roof ceiling guard: driver camera ALWAYS stays safely under the actual 3D roof mesh (zero clipping!)
      if (this.vehicleRig && typeof this.vehicleRig.detectedRoofY === "number") {
        const maxEyeY = this.vehicleRig.detectedRoofY - 0.145;
        if (eyeBase.y > maxEyeY) eyeBase.y = maxEyeY;
      }
      eyeBase.y += chassisLiftY;
      const eyePos = eyeBase.applyQuaternion(this.vehicle.quat).add(focusLocal);

      this.camOrbitYaw = Math.max(-1.40, Math.min(1.40, this.camOrbitYaw));
      this.camOrbitPitch = Math.max(-0.52, Math.min(0.58, this.camOrbitPitch));
      const lookLocal = this._tmpCamDir.set(
        Math.sin(this.camOrbitYaw) * Math.cos(this.camOrbitPitch),
        -Math.sin(this.camOrbitPitch) * 0.85,
        Math.cos(this.camOrbitYaw) * Math.cos(this.camOrbitPitch)
      ).applyQuaternion(this.vehicle.quat);

      this.camera.position.copy(eyePos);
      if ((!this.perfOpts || this.perfOpts.screenShake !== false) && this.cameraShake > 0.008) {
        const sh = this.cameraShake * 0.24;
        this.camera.position.x += (Math.random() - 0.5) * sh;
        this.camera.position.y += (Math.random() - 0.5) * sh;
        this.camera.position.z += (Math.random() - 0.5) * sh;
      }
      this.camera.up.copy(up);
      this.camera.lookAt(eyePos.x + lookLocal.x * 24, eyePos.y + lookLocal.y * 24, eyePos.z + lookLocal.z * 24);
      return;
    }

    // 5. Outside Chase / Wide Convoy Cam (360° Orbit + Mouse-Wheel Zoom + Full Upward Look!)
    this.camera.up.set(0, 1, 0);
    const isGiant = (this.vehicle.spec.id === "kamaz" || this.vehicle.spec.id === "btr80" || this.vehicle.spec.id === "maz537" || this.vehicle.spec.id === "lambo_tractor" || this.vehicle.spec.id === "t72" || this.vehicle.spec.id === "bm21" || this.vehicle.spec.id === "shilka");
    const baseRadius = (this.camMode === 2 ? 15.5 : (this.vehicle.spec.id === "pzkpfw_140a4" ? 12.6 : (this.vehicle.spec.id === "toyota_coaster" ? 10.8 : (this.vehicle.spec.id === "t72" ? 10.6 : (isGiant ? 12.2 : 8.2))))) * this.camZoom;
    const baseYaw = Math.atan2(fwd.x, fwd.z) + this.camOrbitYaw;
    const elev = this.camOrbitPitch;
    const horizDist = Math.cos(elev) * baseRadius;
    const desiredOffX = -Math.sin(baseYaw) * horizDist;
    const desiredOffY = 1.75 + Math.sin(elev) * baseRadius;
    const desiredOffZ = -Math.cos(baseYaw) * horizDist;
    const smoothAlpha = 1.0 - Math.exp(-10.5 * dt);
    this._camOffsetSmooth.x += (desiredOffX - this._camOffsetSmooth.x) * smoothAlpha;
    this._camOffsetSmooth.y += (desiredOffY - this._camOffsetSmooth.y) * smoothAlpha;
    this._camOffsetSmooth.z += (desiredOffZ - this._camOffsetSmooth.z) * smoothAlpha;

    // Subtle weight-transfer lateral sway in Chase Cam (adds weighty cornering feel; off when Shake disabled!)
    const shakeOk = (!this.perfOpts || this.perfOpts.screenShake !== false);
    const targetSway = (shakeOk && this.camMode === 0)
      ? Math.max(-0.55, Math.min(0.55, -(this.vehicle.angVel ? this.vehicle.angVel.y : 0) * Math.min(1.0, (this.vehicle.speedKmh || 0) / 55) * 0.42))
      : 0;
    this._driveSwayX += (targetSway - this._driveSwayX) * (1.0 - Math.exp(-6.5 * dt));
    const swayOffX = Math.cos(baseYaw) * this._driveSwayX;
    const swayOffZ = -Math.sin(baseYaw) * this._driveSwayX;

    let camX = focusLocal.x + this._camOffsetSmooth.x + swayOffX;
    let camY = focusLocal.y + this._camOffsetSmooth.y;
    let camZ = focusLocal.z + this._camOffsetSmooth.z + swayOffZ;
    const vehRefY = (this.vehicle && this.vehicle.pos) ? (this.vehicle.pos.y + 2.2) : Infinity;
    const groundY = this.world.getTerrainInfo(camX + this.world.originX, camZ + this.world.originZ, false, vehRefY).height + 0.65;
    if (camY < groundY) camY = groundY;
    if (this.world.getOverheadCeilingAt && this.vehicle && this.vehicle.pos) {
      const ceilVeh = this.world.getOverheadCeilingAt(this.vehicle.pos.x, this.vehicle.pos.z, this.vehicle.pos.y + 0.8);
      const ceilCam = this.world.getOverheadCeilingAt(camX + this.world.originX, camZ + this.world.originZ, this.vehicle.pos.y + 0.8);
      const ceilY = Math.min(ceilVeh, ceilCam);
      if (ceilY < Infinity && camY > ceilY - 0.55) camY = Math.max(groundY, ceilY - 0.55);
    }
    this.camPosSmooth.set(camX, camY, camZ);
    this.camera.position.copy(this.camPosSmooth);
    if (shakeOk && this.cameraShake > 0.008) {
      const sh = this.cameraShake * 0.42;
      this.camera.position.x += (Math.random() - 0.5) * sh;
      this.camera.position.y += (Math.random() - 0.5) * sh;
      this.camera.position.z += (Math.random() - 0.5) * sh;
    }
    const skyTiltY = elev < -0.05 ? ((-elev - 0.05) * 16.5) : 0;
    this.camera.lookAt(focusLocal.x, focusLocal.y + 1.35 + up.y * 0.2 + skyTiltY, focusLocal.z);
  }
});
