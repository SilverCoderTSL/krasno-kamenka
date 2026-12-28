// ============================================================================
// js/core/rescue_and_world_events.js — Emergency Tow, Coast Guard Rescue, Teleport, Hurricane/Cryptid/MegaBridge Events
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.Game.prototype, {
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
