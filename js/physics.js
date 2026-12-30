// ============================================================================
// js/physics.js (v9.0) — Phase 6 Data-Driven Spec Profile Resolver (Zero Hardcoded Vehicle IDs in 120Hz Loop)
// ============================================================================
window.KK = window.KK || {};

KK.VehiclePhysics = class VehiclePhysics {
  constructor(vehicleState, startX = 0, startY = 6, startZ = 0) {
    KK.ensurePartsInitialized(vehicleState);
    this.vState = vehicleState;
    this.spec = KK.VEHICLES[vehicleState.vehicleId];
    this._profile = this._resolveSpecProfile(this.spec);
    this.pos = new THREE.Vector3(startX, startY, startZ);
    this.vel = new THREE.Vector3(0, 0, 0);
    this.quat = new THREE.Quaternion();
    this.angVel = new THREE.Vector3(0, 0, 0);

    const eng = KK.ENGINES[vehicleState.engineId] || KK.ENGINES.umz_24;
    this.gear = 1;
    this.autoShift = true;
    const availModes0 = KK.getAvailableDriveModes ? KK.getAvailableDriveModes(this.spec) : ["4H"];
    this.driveMode = (this.spec.defaultDriveMode && availModes0.includes(this.spec.defaultDriveMode)) ? this.spec.defaultDriveMode : availModes0[0];
    this.rearLock = false;
    this.frontLock = false;
    this._rearSlipEst = 0;
    this.rpm = eng.idleRpm;
    this.boostPsi = 0;
    this.coolantTemp = 82;
    this.egtTemp = 340;
    this.ignitionOn = true;
    this.engineRunning = true;
    this.treeHitCooldown = 0;
    this.carHitCooldown = 0;
    this.tramHitCooldown = 0;
    this.hydrolocked = false;
    this.steerAngle = 0; this.lastGroundedWheels = 4;
    this.wheelSlipRatio = 0;
    this.driftIntensity = 0;
    this.currentSurface = "gravel";
    this.brakeHeat = 0;
    this.tireTempF = 35;
    this.tireTempR = 35;
    this.tireTemp = 35;
    this._prevGear = 1;
    this._hbHoldTime = 0;
    this._clutchKickTimer = 0;

    // Pre-allocated scratch objects to eliminate per-substep GC churn (120Hz)
    this._vFwd = new THREE.Vector3();
    this._vRight = new THREE.Vector3();
    this._vUp = new THREE.Vector3();
    this._totalForce = new THREE.Vector3();
    this._totalTorque = new THREE.Vector3();
    this._localMount = new THREE.Vector3();
    this._worldMount = new THREE.Vector3();
    this._rWorld = new THREE.Vector3();
    this._patchVel = new THREE.Vector3();
    this._wFwd = new THREE.Vector3();
    this._wRight = new THREE.Vector3();
    this._fWorld = new THREE.Vector3();
    this._cogShift = new THREE.Vector3();
    this._tmpV1 = new THREE.Vector3();
    this._tmpV2 = new THREE.Vector3();
    this._tmpV3 = new THREE.Vector3();
    this._tmpTailPos = new THREE.Vector3();
    this._tmpBackDir = new THREE.Vector3();
    this._prevVel = new THREE.Vector3();
    this._invQuat = new THREE.Quaternion();
    this._dq = new THREE.Quaternion();
    this._fPt = new THREE.Vector3();
    this._rPt = new THREE.Vector3();
    this._upAxis = new THREE.Vector3(0, 1, 0);
    this._gNorm = new THREE.Vector3(0, 1, 0);
    this._shockPartIds = ["shockFL", "shockFR", "shockFL", "shockFR", "shockRL", "shockRR", "shockRL", "shockRR"];
    this._defaultCryptidMods = { ice: 0, quicksand: 0 };

    this.smoothThrottle = 0;
    this.prevRawThrottle = 0;
    this.backfireTimer = 0;
    this.misfireTimer = 0;
    this.lastImpactFx = 0;

    this.headlights = false; this.lightbar = false;
    this.hoodOpen = false; this.braking = false; this.reversing = false; this.hornActive = false;
    this.parkingBrake = false;

    this.cargoCount = 0; this.cargoType = "standard"; this.cargoStrapped = true;
    this.cargoIntegrity = 100; this.cargoTilt = 0; this.lastGForce = 0; this.peakGForce = 0;

    this.winch = { active: false, anchorPos: null, targetPeerId: null, localAttach: new THREE.Vector3(0, 0.6, 2.0), attachLabel: "FRONT", length: 30, reeling: 0 };

    this.wheels = this.spec.wheels.map((wDef) => ({
      def: wDef, compression: 0, prevCompression: 0, visualOffsetY: -this.spec.restLength * 0.4,
      spinAngle: 0, grounded: false, surface: "gravel", waterDepth: 0, mudDepth: 0,
      worldContact: new THREE.Vector3(), slipAngleState: 0, groundNormal: new THREE.Vector3(0, 1, 0), flatSpot: 0, sinkDepth: 0, omega: 0, slipRatio: 0
    }));
    this._wheelForcesY = new Float32Array(this.wheels.length);

    this.speedKmh = 0; this.onBridgeId = null; this.inWaterDepth = 0; this.events = [];
    this.distanceMetersFrame = 0;
  }

  swapVehicleState(newVState, preservePosition = true) {
    KK.ensurePartsInitialized(newVState);
    this._tmpV1.copy(this.pos);
    this._invQuat.copy(this.quat);
    this.vState = newVState;
    this.spec = KK.VEHICLES[newVState.vehicleId];
    this._profile = this._resolveSpecProfile(this.spec);
    const eng = KK.ENGINES[newVState.engineId] || KK.ENGINES.umz_24;

    this.wheels = this.spec.wheels.map((wDef) => ({
      def: wDef, compression: 0, prevCompression: 0, visualOffsetY: -this.spec.restLength * 0.4,
      spinAngle: 0, grounded: false, surface: "gravel", waterDepth: 0, mudDepth: 0,
      worldContact: new THREE.Vector3(), slipAngleState: 0, groundNormal: new THREE.Vector3(0, 1, 0), flatSpot: 0, sinkDepth: 0, omega: 0, slipRatio: 0
    }));
    if (!this._wheelForcesY || this._wheelForcesY.length !== this.wheels.length) {
      this._wheelForcesY = new Float32Array(this.wheels.length);
    }
    if (preservePosition) {
      this.pos.copy(this._tmpV1); this.pos.y += 1.0; this.quat.copy(this._invQuat);
    }
    this.vel.set(0, 0, 0); this.angVel.set(0, 0, 0);
    const availModes1 = KK.getAvailableDriveModes ? KK.getAvailableDriveModes(this.spec) : ["4H"];
    this.gear = 1; this.driveMode = (this.spec.defaultDriveMode && availModes1.includes(this.spec.defaultDriveMode)) ? this.spec.defaultDriveMode : availModes1[0];
    this.rearLock = false; this.frontLock = false;
    this._rearSlipEst = 0;
    this.rpm = eng.idleRpm; this.boostPsi = 0; this.smoothThrottle = 0;
    this.wheelSlipRatio = 0; this.driftIntensity = 0; this.currentSurface = "gravel"; this.brakeHeat = 0;
    this.tireTempF = 35; this.tireTempR = 35; this.tireTemp = 35;
    this._prevGear = 1; this._hbHoldTime = 0; this._clutchKickTimer = 0;
    this.hydrolocked = false;
    this.engineRunning = newVState.parts.headGasket.hp > 4 && newVState.fuel > 0.05;
    this.coolantTemp = 82; this.egtTemp = 340; this.steerAngle = 0;
    if (this.cargoCount > this.spec.cargoSlots) this.cargoCount = this.spec.cargoSlots;
  }

  getTotalMassKg() {
    const cDef = KK.CARGO_TYPES[this.cargoType] || KK.CARGO_TYPES.standard;
    return this.spec.massKg + this.cargoCount * cDef.massPerUnitKg;
  }

  // Phase 6: Data-driven vehicle physics profile resolver (runs once on spawn/swap — zero string checks at 120Hz!)
  // Reads explicit fields from KK.VEHICLES first, with 100% backward-compatible fallbacks for existing vehicles.
  _resolveSpecProfile(spec) {
    const id = (spec && spec.id) || "";
    const isTracked = !!(spec && (spec.isTracked || spec.driveType === "TRACKED"));
    const isHeavyMbt = !!(spec && spec.isSchreckensfurst);

    let handlingClass = spec && spec.handlingClass;
    if (!handlingClass) {
      if (id === "gtr_r35" || id === "gr_gt" || id === "adder_vx" || id === "porsche_dakar" || id === "toroferro_v10" || id === "toroferro_v12" || id === "nsx_typer" || id === "stallion_gt" || id === "corsair_ss") {
        handlingClass = "sport";
      } else if (id === "wrx" || id === "evo") {
        handlingClass = "rally";
      } else {
        handlingClass = "standard";
      }
    }
    const isSportTrack = (handlingClass === "sport");
    const isRallySport = (handlingClass === "rally");

    let awdSystem = spec && spec.awdSystem;
    if (!awdSystem) {
      if (id === "gtr_r35") awdSystem = "attesa";
      else if (id === "toroferro_v10" || id === "toroferro_v12") awdSystem = "haldex";
      else if (id === "evo") awdSystem = "rally_ayc";
      else if (id === "wrx") awdSystem = "rally_dccd";
      else awdSystem = "standard";
    }

    let aeroCd = (spec && typeof spec.aeroCd === "number")
      ? spec.aeroCd
      : ((spec && typeof spec.aeroDrag === "number") ? spec.aeroDrag : null);
    if (aeroCd === null) {
      if (id === "uaz452" || id === "kamaz" || id === "humvee") aeroCd = 0.78;
      else if (id === "gr_gt" || id === "nsx_typer" || id === "toroferro_v10" || id === "toroferro_v12" || id === "porsche_dakar") aeroCd = 0.28;
      else if (id === "wrx" || id === "evo" || id === "gtr_r35" || id === "adder_vx" || id === "stallion_gt" || id === "corsair_ss") aeroCd = 0.34;
      else aeroCd = 0.55;
    }

    const tieRodImmune = (spec && typeof spec.tieRodImmune === "boolean") ? spec.tieRodImmune : (id === "nsx_typer");
    const indepSusp = (spec && typeof spec.indepSusp === "boolean") ? spec.indepSusp : (!isTracked && (isSportTrack || isRallySport || !!(spec && spec.agileSteer)));
    const staggeredRearGrip = (spec && typeof spec.staggeredRearGrip === "number") ? spec.staggeredRearGrip : (isSportTrack ? 1.05 : 1.00);
    const loadSensitivityK = (spec && typeof spec.loadSensitivityK === "number") ? spec.loadSensitivityK : (isSportTrack ? 0.13 : 0.15);
    const ackermannPct = (spec && typeof spec.ackermannPct === "number") ? spec.ackermannPct : (isSportTrack ? 0.70 : 0.88);
    const relaxLen = (spec && typeof spec.relaxLen === "number") ? spec.relaxLen : (isTracked ? 0.12 : (isSportTrack ? 0.28 : (isRallySport ? 0.34 : 0.42)));
    const bumpDampMult = (spec && typeof spec.bumpDampMult === "number") ? spec.bumpDampMult : 0.72;
    const reboundDampMult = (spec && typeof spec.reboundDampMult === "number") ? spec.reboundDampMult : 1.32;
    const hasRearAxleSteer = !!(spec && spec.hasRearAxleSteer);

    return {
      handlingClass,
      isSportTrack,
      isRallySport,
      awdSystem,
      isAttesaAwd: awdSystem === "attesa",
      isSupercarAwd: awdSystem === "haldex",
      hasAyc: awdSystem === "rally_ayc",
      aeroCd,
      tieRodImmune,
      indepSusp,
      staggeredRearGrip,
      loadSensitivityK,
      ackermannPct,
      relaxLen,
      bumpDampMult,
      reboundDampMult,
      hasRearAxleSteer,
      grouserFloor: (spec && typeof spec.grouserFloor === "number") ? spec.grouserFloor : (isHeavyMbt ? 1.88 : 1.56),
      trackDragMult: (spec && typeof spec.trackDragMult === "number") ? spec.trackDragMult : (isHeavyMbt ? 0.18 : 0.28),
      trackTorqueBoost: (spec && typeof spec.trackTorqueBoost === "number") ? spec.trackTorqueBoost : (isHeavyMbt ? 1.42 : (isTracked ? 1.24 : 1.0)),
      reverseGearRatio: (spec && typeof spec.reverseGearRatio === "number") ? spec.reverseGearRatio : (isHeavyMbt ? -2.45 : null),
      treeArmorMult: (spec && typeof spec.treeArmorMult === "number") ? spec.treeArmorMult : (isHeavyMbt ? 0.14 : (isTracked ? 0.24 : 1.0)),
      buildingArmorMult: (spec && typeof spec.buildingArmorMult === "number") ? spec.buildingArmorMult : (isHeavyMbt ? 0.16 : (isTracked ? 0.28 : 1.0)),
      trackDmgMult: (spec && typeof spec.trackDmgMult === "number") ? spec.trackDmgMult : (isHeavyMbt ? 0.55 : 1.0)
    };
  }

  getArmorTier(spec) {
    if (!spec) return 1;
    if (typeof spec.armorTier === "number") return spec.armorTier;
    const id = spec.id;
    if (spec.isSchreckensfurst || id === "t72" || id === "harimau") return 3;
    if (id === "shilka" || id === "btr80" || id === "komodo_turret" || id === "komodo_std" || id === "komodo_recon" || id === "maz537") return 2;
    return 1;
  }

  emit(kind, data) { this.events.push({ kind, data }); }
  consumeEvents() { const out = this.events; this.events = []; return out; }

  flipUpright(world) {
    const fwd = this._vFwd.set(0, 0, 1).applyQuaternion(this.quat);
    const yaw = Math.atan2(fwd.x, fwd.z);
    this.quat.setFromAxisAngle(this._upAxis, yaw);
    const tInfo = world.getTerrainInfo(this.pos.x, this.pos.z, true, (this.pos.y !== undefined ? this.pos.y + 1.8 : Infinity));
    this.pos.y = Math.max(this.pos.y, tInfo.height + 1.4);
    this.vel.set(0, 0, 0); this.angVel.set(0, 0, 0);
    this.emit("toast", "Vehicle righted with recovery jack!");
  }

  applyExternalImpulse(dvx, dvy, dvz, spinYaw = 0) {
    this.vel.x += dvx;
    this.vel.y += dvy;
    this.vel.z += dvz;
    this.angVel.y += spinYaw;
    this.angVel.z += (Math.random() - 0.5) * 1.4;
  }

  // v13.995 HF: True Gun-Direction-Dependent Suspension Recoil!
  // Decomposes recoil into vehicle local space so:
  //   • Firing FORWARD (+Z) pitches nose UP & compresses REAR torsion bars
  //   • Firing REARWARD (-Z) pitches rear UP & compresses FRONT torsion bars
  //   • Firing LEFT  rolls tank RIGHT so RIGHT suspension squishes deep!
  //   • Firing RIGHT rolls tank LEFT  so LEFT  suspension squishes deep!
  applyRecoilTorque(gunDirWorld, linearKick = 2.1, pitchKick = 1.25, rollKick = 2.35) {
    const recoilWorld = this._tmpV1.copy(gunDirWorld).normalize().negate();
    // Realistic mass-scaled hydro-pneumatic recoil absorption:
    // Heavy MBTs (45-65t) get a crisp 2-4 deg suspension squat; superheavies (Maus 188t / Ratte 1000t) barely shudder!
    const massKg = Math.max(1800, (this.spec && this.spec.massKg) ? this.spec.massKg : 42000);
    const massScale = Math.max(0.16, Math.min(1.15, Math.sqrt(42000 / massKg)));
    const effLinear = linearKick * 0.16 * massScale;
    const effPitch  = pitchKick  * 0.24 * massScale;
    const effRoll   = rollKick   * 0.20 * massScale;

    // 1. Subtle linear pushback along the recoil line
    this.vel.x += recoilWorld.x * effLinear;
    this.vel.z += recoilWorld.z * effLinear;

    // 2. Transform recoil into vehicle local frame to compute exact directional pitch & roll torque
    const invQ = this._invQuat.copy(this.quat).invert();
    const recLocal = this._tmpV2.copy(recoilWorld).applyQuaternion(invQ);
    const localAngKick = this._tmpV3.set(
      recLocal.z * effPitch,
      0,
      -recLocal.x * effRoll
    ).applyQuaternion(this.quat);
    this.angVel.add(localAngKick);
  }

  _wearPart(partId, baseAmount) {
    const p = this.vState.parts[partId];
    if (!p) return;
    const mult = KK.getPartWearMult(this.vState, partId) * (this.spec.wearMult || 1.0);
    const prev = p.hp;
    p.hp = Math.max(0, p.hp - baseAmount * mult);
    if (prev >= 20 && p.hp < 20) {
      const def = KK.PARTS_CATALOG[partId];
      this.emit("toast", `WARNING: ${def ? def.name : partId} is critically worn (<20%)!`);
    }
  }

  // Per-wheel tire wear & realistic blowout trigger!
  _damageTire(wheelIdx, amount, reason = "impact") {
    if (this.spec.isTracked) return; // Heavy forged steel T-72B tracks cannot pop like rubber tires!
    const vs = this.vState;
    if (!vs.tiresHP || !vs.blownTires || wheelIdx < 0 || wheelIdx >= vs.tiresHP.length) return;
    if (vs.blownTires[wheelIdx]) return;
    const tComp = KK.TIRE_COMPOUNDS[vs.tireCompound] || KK.TIRE_COMPOUNDS.all_terrain;
    const tBrnd = KK.TIRE_BRANDS[vs.tireBrand] || KK.TIRE_BRANDS.volgaworks;
    const mudOn = !!(vs.upgrades.mudTires && !(vs.stowedUpgrades && vs.stowedUpgrades.mudTires));
    const resist = Math.min(0.84, (tComp.punctureResist || 0) * 0.45 + (tBrnd.punctureResist || 0) * 0.65 + (mudOn ? 0.18 : 0));
    const mudTough = Math.max(0.16, 1.0 - resist);
    vs.tiresHP[wheelIdx] = Math.max(0, vs.tiresHP[wheelIdx] - amount * mudTough);
    // Recompute average tire health for legacy gauges
    let sumT = 0;
    for (let k = 0; k < vs.tiresHP.length; k++) sumT += vs.tiresHP[k];
    vs.health.tires = sumT / vs.tiresHP.length;

    if (vs.tiresHP[wheelIdx] <= 0) {
      vs.blownTires[wheelIdx] = true;
      const wDef = this.spec.wheels[wheelIdx];
      const lbl = wDef ? wDef.id : ("W" + wheelIdx);
      this.emit("tire_blowout", { wheelIdx, label: lbl, reason });
    }
  }

  damageHeadlights(amount, sideHint = 0) {
    const h = this.vState.health;
    const bull = (this.vState.upgrades.bullbar && !(this.vState.stowedUpgrades && this.vState.stowedUpgrades.bullbar)) ? 0.35 : 1.0;
    const dmg = amount * bull;
    const applySide = (key, mult) => {
      const prev = h[key] !== undefined ? h[key] : 100;
      const next = Math.max(0, prev - dmg * mult);
      h[key] = next;
      if (prev > 2 && next <= 2) this.emit("glass_shatter", { side: key });
    };
    if (sideHint < -0.15) applySide("headlightL", 1.25);
    else if (sideHint > 0.15) applySide("headlightR", 1.25);
    else { applySide("headlightL", 0.85); applySide("headlightR", 0.85); }
    if (amount > 16) applySide("lightbar", 0.55);
  }

  damageRoofLight(amount) {
    const h = this.vState.health;
    const prev = h.lightbar !== undefined ? h.lightbar : 100;
    const next = Math.max(0, prev - amount);
    h.lightbar = next;
    if (prev > 2 && next <= 2) this.emit("glass_shatter", { side: "lightbar" });
  }

  damageTaillights(amount, sideHint = 0) {
    const h = this.vState.health;
    const applySide = (key, mult) => {
      const prev = h[key] !== undefined ? h[key] : 100;
      const next = Math.max(0, prev - amount * mult);
      h[key] = next;
      if (prev > 2 && next <= 2) this.emit("glass_shatter", { side: key });
    };
    if (sideHint < -0.15) applySide("taillightL", 1.25);
    else if (sideHint > 0.15) applySide("taillightR", 1.25);
    else { applySide("taillightL", 0.9); applySide("taillightR", 0.9); }
  }

  // Directional impact damage: front hits wear radiator/intercooler/headlights;
  // rear hits wear exhaustManifold/rear shocks/taillights (never front parts!);
  // side hits wear body & side shocks without damaging the front radiator.
  _applyDirectionalImpactDamage(dmg, hitDirX, hitDirZ, opts = {}) {
    if (!dmg || dmg <= 0) return "none";
    const len = Math.hypot(hitDirX || 0, hitDirZ || 0);
    const hx = len > 1e-4 ? hitDirX / len : 0;
    const hz = len > 1e-4 ? hitDirZ / len : 1;
    const fwd = this._vFwd.set(0, 0, 1).applyQuaternion(this.quat);
    const rgt = this._vRight.set(1, 0, 0).applyQuaternion(this.quat);
    const dotFwd = fwd.x * hx + fwd.z * hz;
    const sideHint = -(rgt.x * hx + rgt.z * hz); // < 0 left, > 0 right
    const isTracked = !!this.spec.isTracked;
    const radMult = opts.radMult !== undefined ? opts.radMult : 0.55;
    const icMult = opts.icMult !== undefined ? opts.icMult : 0.35;
    const lightMult = opts.lightMult !== undefined ? opts.lightMult : 1.4;
    const rearMult = opts.rearMult !== undefined ? opts.rearMult : 0.55;
    const shockMult = opts.shockMult !== undefined ? opts.shockMult : 0;
    const canDmgLights = (!isTracked || !!opts.allowTrackedLights) && lightMult > 0;

    if (dotFwd > 0.32) {
      if (radMult > 0) this._wearPart("radiator", dmg * radMult);
      if (icMult > 0) this._wearPart("intercooler", dmg * icMult);
      if (shockMult > 0) {
        if (sideHint < -0.15) this._wearPart("shockFL", dmg * shockMult * 1.2);
        else if (sideHint > 0.15) this._wearPart("shockFR", dmg * shockMult * 1.2);
        else { this._wearPart("shockFL", dmg * shockMult); this._wearPart("shockFR", dmg * shockMult); }
      }
      if (canDmgLights) this.damageHeadlights(dmg * lightMult, sideHint);
      return "front";
    }
    if (dotFwd < -0.32) {
      if (rearMult > 0) this._wearPart("exhaustManifold", dmg * rearMult);
      if (shockMult > 0) {
        if (sideHint < -0.15) this._wearPart("shockRL", dmg * shockMult * 1.2);
        else if (sideHint > 0.15) this._wearPart("shockRR", dmg * shockMult * 1.2);
        else { this._wearPart("shockRL", dmg * shockMult); this._wearPart("shockRR", dmg * shockMult); }
      }
      if (canDmgLights) this.damageTaillights(dmg * lightMult, sideHint);
      return "rear";
    }
    // Side impact: wear side shocks and only clip corner lights if angled toward front or rear
    if (shockMult > 0) {
      if (sideHint < 0) { this._wearPart("shockFL", dmg * shockMult * 0.65); this._wearPart("shockRL", dmg * shockMult * 0.65); }
      else { this._wearPart("shockFR", dmg * shockMult * 0.65); this._wearPart("shockRR", dmg * shockMult * 0.65); }
    }
    if (canDmgLights) {
      if (dotFwd > 0.10) this.damageHeadlights(dmg * lightMult * 0.45, sideHint);
      else if (dotFwd < -0.10) this.damageTaillights(dmg * lightMult * 0.45, sideHint);
    }
    return "side";
  }

  step(dt, input, world, weatherGrip, remotePlayersMap, weatherName, cryptidMods) {
    const clampedDt = Math.min(0.04, dt);
    this.distanceMetersFrame = 0;
    if (this.backfireTimer > 0) this.backfireTimer = Math.max(0, this.backfireTimer - clampedDt);
    if (this.misfireTimer > 0) this.misfireTimer = Math.max(0, this.misfireTimer - clampedDt);
    if (this.lastImpactFx > 0) this.lastImpactFx = Math.max(0, this.lastImpactFx - clampedDt);
    const sdt = clampedDt / 2;
    if (this.treeHitCooldown > 0) this.treeHitCooldown = Math.max(0, this.treeHitCooldown - clampedDt);
    if (this.carHitCooldown > 0) this.carHitCooldown = Math.max(0, this.carHitCooldown - clampedDt);
    if (this.tramHitCooldown > 0) this.tramHitCooldown = Math.max(0, this.tramHitCooldown - clampedDt);
    const cMods = cryptidMods || this._defaultCryptidMods;
    for (let s = 0; s < 2; s++) this._substep(sdt, input, world, weatherGrip, remotePlayersMap, weatherName || "clear", cMods);
  }

  _substep(dt, input, world, weatherGrip, remotePlayersMap, weatherName, cMods) {
    const spec = this.spec, vs = this.vState, tun = vs.tuning, hlth = vs.health, upg = vs.upgrades, parts = vs.parts;
    const eng = KK.ENGINES[vs.engineId] || KK.ENGINES.umz_24;
    const mass = this.getTotalMassKg();

    // Engine placement physics: Mid-engine has low polar yaw inertia (razor turn-in),
    // Rear-engine has higher rear-biased inertia (pendulum effect + massive launch squat),
    // Front-engine is nose-heavy (stable cruising + forgiving, easy-to-catch drifts).
    const engLayout = spec.engineLayout || (spec.rearEngine ? "rear" : "front");
    const iyLayoutMult = spec.isTracked ? 1.0 : (engLayout === "mid" ? 0.78 : (engLayout === "rear" ? 1.12 : 1.02));
    const cogBoost = 1.0 + (tun.rideHeight * 1.4) + (this.cargoCount * 0.05);
    const Ix = mass * (spec.bodyLen * spec.bodyLen + spec.bodyHeight * spec.bodyHeight) * 0.14;
    const Iy = mass * (spec.bodyLen * spec.bodyLen + spec.bodyWidth * spec.bodyWidth) * 0.15 * iyLayoutMult;
    const Iz = mass * (spec.bodyWidth * spec.bodyWidth + spec.bodyHeight * spec.bodyHeight) * (0.14 / cogBoost);

    const right = this._vRight.set(1, 0, 0).applyQuaternion(this.quat);
    const up = this._vUp.set(0, 1, 0).applyQuaternion(this.quat);
    const forward = this._vFwd.set(0, 0, 1).applyQuaternion(this.quat);

    const fwdSpeed = this.vel.dot(forward), latSpeed = this.vel.dot(right);
    this.speedKmh = Math.abs(fwdSpeed) * 3.6;

    const driftKitOn = !!(upg.driftAngleKit && !(vs.stowedUpgrades && vs.stowedUpgrades.driftAngleKit));
    const effMaxDeg = Math.max(spec.maxSteerDeg || 34, driftKitOn ? 62 : 34);
    const maxSteerRad = (effMaxDeg * Math.PI) / 180;
    const absSpd = Math.abs(fwdSpeed);
    // Phase 6: Read pre-resolved data-driven vehicle profile (zero string checks in 120Hz loop!)
    const prof = this._profile || (this._profile = this._resolveSpecProfile(spec));
    const isSportTrack = prof.isSportTrack;
    const isAttesaAwd = prof.isAttesaAwd;
    const isSupercarAwd = prof.isSupercarAwd;
    const isRallySport = prof.isRallySport;
    const isTracked = !!spec.isTracked || spec.driveType === "TRACKED";
    const isFWD = (spec.driveType === "FWD");
    const isRWDOnly = (spec.driveType === "RWD");
    const isAWD = (spec.driveType === "AWD_FULL");
    const isFull4WD = (spec.driveType === "4WD_FULL");
    const isMultiAxle = (isTracked || spec.driveType === "6WD_FULL" || spec.driveType === "8WD_FULL" || spec.driveType === "6WD_LOCK");
    const isAllWheel = isMultiAxle || isAWD || isFull4WD || (spec.driveType === "4WD_PART" && (this.driveMode === "4H" || this.driveMode === "4L"));
    const isPartTimeLockedCenter = (spec.driveType === "4WD_PART" && (this.driveMode === "4H" || this.driveMode === "4L"));
    const isLowRange = (this.driveMode === "4L" && !isTracked && !isRWDOnly && !isFWD && !isAWD);
    const frontWz = (this.wheels.length > 0) ? this.wheels[0].def.z : (spec.bodyLen * 0.30);
    const rearWz = (this.wheels.length > 0) ? this.wheels[this.wheels.length - 1].def.z : (-spec.bodyLen * 0.30);
    const wheelbase = Math.max(1.5, frontWz - rearWz);
    // Phase 2: Optimal-slip steering envelope — full lock at low speeds, keeps front tires on Pacejka peak at speed!
    const ayEnv = isSportTrack ? 13.5 : (isRallySport ? 11.5 : (spec.agileSteer ? 10.5 : 9.5));
    const optSlipRad = (isSportTrack ? 0.14 : 0.155) / (1.0 + absSpd * 0.015);
    const envSteerRad = Math.atan((wheelbase * ayEnv) / (absSpd * absSpd + 16.0)) + optSlipRad;
    const baseSpeedSteer = Math.min(1.0, envSteerRad / Math.max(0.1, maxSteerRad));
    let flatPull = 0;
    if (vs.blownTires) {
      for (let wi = 0; wi < this.wheels.length; wi++) {
        if (vs.blownTires[wi]) flatPull += (this.wheels[wi].def.x < 0 ? 0.095 : -0.095) * (this.wheels[wi].def.steer ? 1.0 : 0.45);
      }
    }
    let counterSteer = 0;
    const latMag = Math.abs(latSpeed);
    const isCounterSteering = (!isTracked && fwdSpeed > 4.0 && latMag > 1.5 && (input.steer * latSpeed) > 0.05);
    const csUnlockBlend = isCounterSteering ? Math.min(1.0, (latMag - 1.5) / 2.5) : 0;
    const speedSteerFactor = baseSpeedSteer + (Math.max(baseSpeedSteer, driftKitOn ? 0.96 : 0.85) - baseSpeedSteer) * csUnlockBlend;
    if (Math.abs(input.steer) < 0.04 && !spec.isTracked && this.lastGroundedWheels >= 2 && fwdSpeed > 4.5 && latMag > 1.6) {
      // Smoothly ramped self-aligning castor counter-steer assist
      const csRamp = Math.min(1.0, (latMag - 1.6) / 2.2);
      const driftAngle = Math.atan2(latSpeed, fwdSpeed);
      counterSteer = Math.max(-maxSteerRad * 0.34, Math.min(maxSteerRad * 0.34, driftAngle * 0.36 * csRamp));
    }
    if (prof.tieRodImmune || Math.abs(hlth.tieRodBias || 0) < 0.008) hlth.tieRodBias = 0;
    const gRef = (typeof window !== "undefined") ? window.__GAME__ : null;
    if (gRef && gRef.steerSensitivity === undefined) {
      let savedS = 1.0;
      try { const rawS = parseFloat(localStorage.getItem("kk_steer_sens_v1")); if (Number.isFinite(rawS)) savedS = Math.max(0.4, Math.min(1.8, rawS)); } catch (_) {}
      gRef.steerSensitivity = savedS;
    }
    if (gRef && !gRef.driverAssists) {
      let savedA = { abs: true, tcs: false, esc: false };
      try {
        const rawA = localStorage.getItem("kk_driver_assists_v1");
        if (rawA) {
          const parsedA = JSON.parse(rawA);
          if (parsedA && typeof parsedA === "object") {
            savedA = { abs: parsedA.abs !== false, tcs: !!parsedA.tcs, esc: !!parsedA.esc };
          }
        }
      } catch (_) {}
      gRef.driverAssists = savedA;
    }
    const assists = (gRef && gRef.driverAssists) ? gRef.driverAssists : { abs: true, tcs: false, esc: false };
    const steerSens = (gRef && typeof gRef.steerSensitivity === "number") ? gRef.steerSensitivity : 1.0;
    const steerClamp = Math.max(0.55, Math.min(1.25, 0.72 + steerSens * 0.28));
    // Damaged tie rods reduce steering authority & cause steering pull/slop!
    const tieRodHp = parts.tieRods ? parts.tieRods.hp : 100;
    const tieSteerAuth = prof.tieRodImmune ? 1.0 : (tieRodHp < 25 ? (0.24 + 0.76 * (tieRodHp / 25)) : 1.0);
    const tiePullExtra = (!prof.tieRodImmune && tieRodHp < 20) ? ((20 - tieRodHp) / 20) * 0.085 : 0;
    const targetSteer = input.steer * maxSteerRad * speedSteerFactor * steerClamp * tieSteerAuth + counterSteer + hlth.tieRodBias + tiePullExtra + flatPull;
    const steerRate = (spec.agileSteer ? 11.8 : 8.5) * steerSens * (driftKitOn ? 1.35 : 1.0) * (0.35 + 0.65 * tieSteerAuth);
    this.steerAngle += (targetSteer - this.steerAngle) * Math.min(1, dt * steerRate);
    this.steerAngle = Math.max(-maxSteerRad * 1.1, Math.min(maxSteerRad * 1.1, this.steerAngle));

    const hasFuel = vs.fuel > 0.05;
    const fuelDeliveryAlive = (parts.fuelRails ? parts.fuelRails.hp : 100) > 4 && (parts.fuelInjectors ? parts.fuelInjectors.hp : 100) > 4 && (parts.sparkPlugs ? parts.sparkPlugs.hp : 100) > 4;
    const coreAlive = !vs.burnedOut && parts.headGasket.hp > 4 && parts.crankshaft.hp > 4 && parts.pistons.hp > 4 && fuelDeliveryAlive && !this.hydrolocked && hasFuel;
    if (!this.ignitionOn) {
      this.engineRunning = false;
    } else if (!coreAlive && this.engineRunning) {
      this.engineRunning = false;
      if (!hasFuel) this.emit("toast", "OUT OF FUEL!");
    } else if (coreAlive && this.ignitionOn && !this.engineRunning) {
      this.engineRunning = true;
    }

    let rawThrottle = 0, brake = 0;
    const handbrake = !!input.handbrake || !!this.parkingBrake;
    // v16.3 Launch Control / Brake+Throttle Standstill Rev (works in both Auto & Manual!)
    const launchHeld = this.engineRunning && (input.brake > 0.35 || input.handbrake) && input.throttle > 0.65 && this.speedKmh < 8;
    if (launchHeld) {
      if (this.gear <= 0) this.gear = 1;
      rawThrottle = input.throttle;
      brake = 1.0;
    } else if (this.autoShift) {
      if (input.throttle > 0.05) {
        if (fwdSpeed < -0.6) brake = input.throttle;
        else { if (this.gear <= 0) this.gear = 1; rawThrottle = input.throttle; }
      } else if (input.brake > 0.05) {
        if (fwdSpeed > 0.8) brake = input.brake;
        else { this.gear = -1; rawThrottle = input.brake; }
      }
    } else {
      rawThrottle = Math.max(0, input.throttle); brake = Math.max(0, input.brake);
    }

    // Flywheel brand & health control rev responsiveness!
    const flywheelPerf = KK.getPartPerf(vs, "flywheel");
    const resp = (eng.throttleResp || 7.0) * (0.65 + 0.45 * flywheelPerf);
    this.smoothThrottle += (rawThrottle - this.smoothThrottle) * Math.min(1, dt * resp);
    let throttle = this.smoothThrottle;
    // Toggleable Traction Control (TCS) & ESC throttle trim from Options menu!
    if (assists.tcs && !isTracked && !launchHeld && this.wheelSlipRatio > 0.14 && throttle > 0.20) {
      const tcsCut = Math.max(0.45, 1.0 - (this.wheelSlipRatio - 0.14) * 1.15);
      throttle *= tcsCut;
    }
    if (assists.esc && !isTracked && !handbrake && latMag > 2.2 && this.speedKmh > 25 && throttle > 0.25) {
      throttle *= 0.72;
    }

    // Anti-Lag / Exhaust Backfire Pops on lift-off at high RPM (WRX, Evo, 2JZ, or tuned Turbo!)
    if (this.engineRunning && this.prevRawThrottle > 0.65 && rawThrottle < 0.1 && this.rpm > eng.redlineRpm * 0.58) {
      const exhaustGood = KK.getPartPerf(vs, "exhaustManifold") > 1.05;
      if (eng.antiLag || (upg.turboKit && this.boostPsi > 11 && exhaustGood)) {
        this.backfireTimer = 0.24;
        const tailPos = this._tmpTailPos.set(spec.bodyWidth * 0.26, 0.24, -spec.bodyLen * 0.52).applyQuaternion(this.quat).add(this.pos);
        const backDir = this._tmpBackDir.copy(forward).negate();
        this.emit("backfire", { pos: tailPos, backDir });
      }
    }
    this.prevRawThrottle = rawThrottle;
    this.throttle = throttle;

    // Worn Spark Plugs, Injectors, or Fuel Rails cause severe misfire sputters under load!
    const minFuelIgnHp = Math.min(parts.sparkPlugs.hp, parts.fuelInjectors.hp, parts.fuelRails ? parts.fuelRails.hp : 100);
    if (this.engineRunning && throttle > 0.35 && minFuelIgnHp < 35) {
      const misfireRate = minFuelIgnHp < 15 ? 4.2 : 1.5;
      if (this.misfireTimer <= 0 && Math.random() < dt * misfireRate) {
        this.misfireTimer = minFuelIgnHp < 15 ? 0.38 : 0.22;
      }
    }
    if (this.misfireTimer > 0) throttle *= (minFuelIgnHp < 15 ? 0.08 : 0.25);

    // Non-explosive "Wrecked Frame" consequences when civilian car body HP reaches 0%
    const bodyHpNow = (vs.health && vs.health.body !== undefined) ? vs.health.body : 100;
    const isCivWrecked = !spec.isTracked && !spec.isArmored && bodyHpNow <= 0;
    if (isCivWrecked) {
      throttle *= 0.46; // Limp-mode power/speed cap (~46%) — drivable to a garage or field repair
      if (Math.abs(this.speedKmh || 0) > 12) {
        this.steerAngle = Math.max(-0.65, Math.min(0.65, (this.steerAngle || 0) + 0.045 * dt));
      }
    }

    this.braking = brake > 0.1 || handbrake;
    if (this.brakeHeat === undefined) this.brakeHeat = 0;
    const brakeHpNow = parts.brakeSystem ? parts.brakeSystem.hp : 100;
    if (this.braking && this.speedKmh > 22 && this.lastGroundedWheels > 0) {
      const wornHeatBoost = brakeHpNow < 35 ? (1.0 + (35 - brakeHpNow) * 0.045) : 1.0;
      const heatRate = (0.28 + Math.min(1.5, this.speedKmh / 140)) * (handbrake ? 1.25 : 1.0) * wornHeatBoost;
      this.brakeHeat = Math.min(1.0, this.brakeHeat + dt * heatRate * 0.55);
    } else {
      const coolRate = 0.14 + Math.min(0.35, this.speedKmh / 240);
      this.brakeHeat = Math.max(0.0, this.brakeHeat - dt * coolRate);
    }
    this.reversing = this.gear === -1;

    const gears = tun.gears;
    const gearRatio = this.gear === -1
      ? (prof.reverseGearRatio !== null ? prof.reverseGearRatio : -(gears[0] * 0.92))
      : (this.gear === 0 ? 0 : (gears[Math.min(gears.length - 1, this.gear - 1)] || 1.0));
    const lowRangeMult = isLowRange ? 2.55 : 1.0;
    const totalRatio = Math.abs(gearRatio) * tun.finalDrive * lowRangeMult;
    const mudTiresActive = !!(upg.mudTires && !(vs.stowedUpgrades && vs.stowedUpgrades.mudTires));
    const tireScale = Math.max(0.75, Math.min(1.35, (tun.tireSizeScale !== undefined ? tun.tireSizeScale : 1.0)));
    const wheelRad = (spec.wheelRadius + (mudTiresActive ? 0.06 : 0)) * tireScale;

    const outProbe = KK.computeEngineOutput(vs, this.rpm, throttle, this.boostPsi);
    const effRedline = outProbe.redline;

    // Clutch slip based on clutchPack health (severe RPM flare when clutch < 25% HP or driveshaft snapped!)
    const clutchHpNow = parts.clutchPack ? parts.clutchPack.hp : 100;
    const shaftSnapped = (parts.driveshaft ? parts.driveshaft.hp : 100) < 10;
    const clutchSlip = shaftSnapped
      ? 4.0
      : (clutchHpNow < 25 ? (1.42 + (25 - clutchHpNow) * 0.065) : (1.0 + (100 - clutchHpNow) * 0.0055));
    const wheelRpm = (Math.abs(fwdSpeed) / (2 * Math.PI * wheelRad)) * 60;
    // Couple engine RPM to actual integrated driven-wheel angular velocity (w.omega) for authentic wheelspin & burnouts!
    let drivenOmegaSum = 0, drivenOmegaCnt = 0;
    for (let wi = 0; wi < this.wheels.length; wi++) {
      const wTmp = this.wheels[wi];
      const wAxTmp = wTmp.def.axle;
      const wFrontTmp = (wAxTmp === "front" || wAxTmp === "front2");
      if (isAllWheel || (isFWD ? wFrontTmp : !wFrontTmp)) {
        drivenOmegaSum += Math.abs(wTmp.omega || 0);
        drivenOmegaCnt++;
      }
    }
    const avgDrivenWheelRpm = (drivenOmegaCnt > 0 && !isTracked) ? (drivenOmegaSum / drivenOmegaCnt) * 9.54929659 : wheelRpm;
    const effDriveWheelRpm = Math.max(wheelRpm, avgDrivenWheelRpm);
    let targetRpm = 0;
    if (this.engineRunning) {
      if (this.gear === 0) {
        targetRpm = eng.idleRpm + throttle * (effRedline - eng.idleRpm) * 0.92;
      } else if (this.lastGroundedWheels === 0) {
        targetRpm = eng.idleRpm + throttle * (effRedline - eng.idleRpm) * 0.86;
      } else {
        const isLowGear = (this.gear === 1 || this.gear === -1 || isLowRange);
        const stallBoost = (isLowGear && absSpd < 8.0)
          ? Math.max(850, (eng.peakTorqueRpm - eng.idleRpm) * 0.55) * Math.max(0.25, 1.0 - absSpd / 10.0)
          : 850;
        const stallFloor = eng.idleRpm + throttle * stallBoost;
        targetRpm = Math.max(stallFloor, effDriveWheelRpm * totalRatio * clutchSlip);
      }
      if (this.startFlareTimer > 0) {
        this.startFlareTimer = Math.max(0, this.startFlareTimer - dt);
        const peakR = this.startFlarePeakRpm || Math.min(effRedline * 0.42, eng.idleRpm + 1600);
        const flareTotal = this.startFlareTotal || 1.45;
        const elapsed = flareTotal - this.startFlareTimer;
        let flareFloor;
        if (elapsed < 0.24) {
          // Crisp ignition surge UP to startup flare peak
          const p = elapsed / 0.24;
          flareFloor = eng.idleRpm + (peakR - eng.idleRpm) * Math.sin(p * Math.PI * 0.5);
        } else {
          // Smooth exponential settle from peak -> fast-idle -> normal idle
          const dFrac = Math.min(1.0, (elapsed - 0.24) / Math.max(0.2, flareTotal - 0.24));
          flareFloor = eng.idleRpm + (peakR - eng.idleRpm) * Math.pow(1.0 - dFrac, 1.85);
        }
        targetRpm = Math.max(targetRpm, flareFloor);
      }
      targetRpm = Math.min(effRedline * 1.025, targetRpm);
    }
    this.rpm += (targetRpm - this.rpm) * Math.min(1, dt * (7.5 + flywheelPerf * 4.0));

    // Automatic Rev-Match Downshift Blip (Auto & Manual!) + Crisp Exhaust Pop!
    if (this.engineRunning && this._prevGear !== undefined && this.gear >= 1 && this.gear < this._prevGear && this.speedKmh > 16) {
      const matchRpm = Math.min(effRedline * 0.94, Math.max(this.rpm + 850, wheelRpm * totalRatio * 1.10));
      this.rpm = Math.max(this.rpm, matchRpm);
      if (this.rpm > effRedline * 0.44 && (eng.antiLag || isSportTrack || isRallySport || upg.turboKit || upg.twinTurboKit)) {
        this.backfireTimer = 0.16;
        this.justBackfired = true;
        const rmTail = this._tmpTailPos.set(spec.bodyWidth * 0.24, 0.24, -spec.bodyLen * 0.52).applyQuaternion(this.quat).add(this.pos);
        const rmBack = this._tmpBackDir.copy(forward).negate();
        this.emit("backfire", { pos: rmTail, backDir: rmBack });
      }
    }
    this._prevGear = this.gear;

    // Seamless Clutch-Kick (Quick <0.24s [Space] tap while on throttle in a turn spikes RPM & rear torque to initiate drifts!)
    if (this._clutchKickTimer > 0) this._clutchKickTimer = Math.max(0, this._clutchKickTimer - dt);
    if (handbrake && !this.parkingBrake) {
      this._hbHoldTime = (this._hbHoldTime || 0) + dt;
    } else {
      if ((this._hbHoldTime || 0) > 0.01 && (this._hbHoldTime || 0) < 0.24 && this.engineRunning && !isTracked && !isFWD && throttle > 0.45 && Math.abs(this.steerAngle) > 0.07 && this.speedKmh > 15) {
        this._clutchKickTimer = 0.26;
        this.rpm = Math.min(effRedline * 0.96, this.rpm + 1350);
      }
      this._hbHoldTime = 0;
    }

    // Antilag Launch Control & Sharp Rev-Limiter Bounce (works in BOTH Auto and Manual!)
    if (this.engineRunning && this.gear > 0) {
      if (launchHeld) {
        const lcTarget = effRedline * 0.68;
        this.rpm = lcTarget + Math.sin(performance.now() * 0.09) * 320;
        this.boostPsi = Math.min(eng.maxBoost || 18, (this.boostPsi || 0) + dt * 26);
        if (Math.random() < dt * 10.5) {
          this.backfireTimer = 0.16;
          this.justBackfired = true;
          const lcTail = this._tmpTailPos.set(0, 0.24, -spec.bodyLen * 0.50).applyQuaternion(this.quat).add(this.pos).clone();
          this.emit("backfire", { pos: lcTail, backDir: forward.clone().negate() });
        }
      }
      if (this.rpm >= effRedline * 0.985 && throttle > 0.4) {
        this.rpm = effRedline * (0.94 + Math.random() * 0.045);
        if (this.backfireTimer <= 0 && Math.random() < dt * 11.0) { this.backfireTimer = 0.12; this.justBackfired = true; }
      }
    }

    if (this._autoShiftCd > 0) this._autoShiftCd = Math.max(0, this._autoShiftCd - dt);
    if (this.autoShift && this.gear > 0 && this.engineRunning && !(this._autoShiftCd > 0)) {
      const canShiftUnderSlip = (this.wheelSlipRatio < 0.65 || wheelRpm * totalRatio > effRedline * 0.80 || this.rpm > effRedline * 0.96);
      if (this.rpm > effRedline * 0.91 && this.gear < gears.length && throttle > 0.2 && canShiftUnderSlip) {
        this.gear++;
        this._autoShiftCd = 0.22;
        this.angVel.x -= 0.22 * throttle;
        if (throttle > 0.65) { this.backfireTimer = 0.14; this.justBackfired = true; }
      }
      else if (this.rpm < eng.idleRpm + (effRedline - eng.idleRpm) * 0.26 && this.gear > 1) {
        this.gear--;
        this._autoShiftCd = 0.18;
      }
    }

    // Turbo boost governed by Intercooler & Exhaust Manifold health!
    const icEff = Math.max(0.45, Math.min(1.25, KK.getPartPerf(vs, "intercooler")));
    const exhEff = Math.max(0.45, Math.min(1.25, KK.getPartPerf(vs, "exhaustManifold")));
    const hasTurbo = !!(upg.turboKit || upg.twinTurboKit);
    const maxBoost = (hasTurbo ? Math.max(0, tun.boostPsi) : (eng.stockTurbo ? Math.min(eng.stockBoostPsi || 14, tun.boostPsi) : 0)) * Math.min(1.12, (icEff + exhEff) * 0.5);
    const spoolFactor = Math.max(0, (this.rpm - eng.idleRpm * 1.30) / (effRedline * 0.40));
    const targetBoost = (this.engineRunning && throttle > 0.1) ? maxBoost * Math.min(1, spoolFactor) * throttle : 0;
    this.boostPsi += (targetBoost - this.boostPsi) * Math.min(1, dt * (targetBoost > this.boostPsi ? (2.6 + exhEff * 1.4) : 9.0));

    const upgMods = KK.UpgradeRegistry ? KK.UpgradeRegistry.computeModifiers(vs, spec) : null;
    const out = this.engineRunning
      ? KK.computeEngineOutput(vs, this.rpm, throttle, this.boostPsi)
      : { torqueNm: 0, hp: 0, limiter: false };
    if (upgMods && this.engineRunning) {
      out.torqueNm *= upgMods.torqueMult;
      out.hp *= upgMods.hpMult;
    }

    // Realistic Cooling, Balanced EGT & Gradual Multi-Part Wear (v13.995 Rebalance!)
    if (this.engineRunning) {
      const stockB = eng.stockTurbo ? (eng.stockBoostPsi || 12) : 0;
      const overBoost = Math.max(0, this.boostPsi - stockB);
      const rpmFrac = this.rpm / effRedline;
      const baseLoad = throttle * (0.30 + 0.70 * rpmFrac);
      const load = baseLoad * (1.0 + overBoost * 0.018);

      const radHpFrac = (parts.radiator ? parts.radiator.hp : 100) / 100;
      const icHpFrac  = (parts.intercooler ? parts.intercooler.hp : 100) / 100;
      const pumpHpFrac = (parts.waterPump ? parts.waterPump.hp : 100) / 100;
      // v16.7 REAL MULTIPLICATIVE COOLING: Dead radiator (0%) or dead water pump collapses cooling to < 4%!
      const radPerf = KK.getPartPerf(vs, "radiator") * (radHpFrac < 0.40 ? Math.max(0.03, radHpFrac / 0.40) : 1.0);
      const pumpPerf = KK.getPartPerf(vs, "waterPump") * (pumpHpFrac < 0.35 ? Math.max(0.04, pumpHpFrac / 0.35) : 1.0);
      const radEff = Math.max(0.015, radPerf * pumpPerf) * (1.0 - hlth.mudClog * 0.006);
      const fanAirflow = this.coolantTemp > 92 ? 1.25 : 0.72;
      const airflow = Math.max(fanAirflow, 0.78 + Math.min(1.45, this.speedKmh / 36));
      // High-HP torque stress (>620 Nm) builds extra thermal & drivetrain load under hard pulls — tamed by upgraded cooling/drivetrain
      const torqueStress = isTracked ? 0 : Math.max(0, (out.torqueNm - 620) / 700);
      const heatIn = (0.55 + load * 6.0 + torqueStress * baseLoad * 2.2 + (radHpFrac < 0.20 ? (3.5 + load * 4.5) : 0)) * eng.heatRate;
      const heatOut = Math.max(0, this.coolantTemp - 74) * 0.34 * radEff * airflow;
      const targetFloor = this.coolantTemp < 80 ? (82 - this.coolantTemp) * 0.14 : 0;
      this.coolantTemp = Math.max(32, Math.min(148, this.coolantTemp + (heatIn - heatOut + targetFloor) * dt));

      const realIcEff = icEff * (icHpFrac < 0.35 ? Math.max(0.18, icHpFrac / 0.35) : 1.0);
      const targetEgt = 255 + baseLoad * 335 + (overBoost * 9.5) / Math.max(0.18, realIcEff) + (icHpFrac < 0.15 ? 160 * baseLoad : 0);
      this.egtTemp += (targetEgt - this.egtTemp) * Math.min(1, dt * 1.25);

      // Toned-down passive normal-cruising wear while keeping high-HP pulls & abuse meaningful
      const driveWear = (0.0033 + load * 0.0132) * dt;
      const drvStressMult = (throttle > 0.65) ? (1.0 + torqueStress * 0.55) : 1.0;
      this._wearPart("sparkPlugs", driveWear * 1.15);
      this._wearPart("fuelInjectors", driveWear * 0.75);
      this._wearPart("fuelRails", driveWear * 0.40);
      this._wearPart("waterPump", driveWear * 0.60);
      this._wearPart("camshaft", driveWear * (0.45 + (rpmFrac > 0.88 ? 1.25 : 0)));
      this._wearPart("crankshaft", driveWear * (0.35 + (rpmFrac > 0.92 ? 1.50 : 0)));
      this._wearPart("pistons", driveWear * (0.40 + overBoost * 0.075 + torqueStress * 0.25));
      this._wearPart("exhaustManifold", driveWear * (0.45 + overBoost * 0.092));
      this._wearPart("intercooler", driveWear * (0.30 + overBoost * 0.058));
      this._wearPart("flywheel", driveWear * 0.45 * drvStressMult);
      this._wearPart("gearboxGears", driveWear * 0.55 * drvStressMult);
      if (!isRWDOnly && !isFWD) {
        const tfWearMult = isLowRange ? 0.95 : (isAllWheel ? 0.52 : 0.14);
        this._wearPart("transferCase", driveWear * tfWearMult * drvStressMult);
      }
      this._wearPart("driveshaft", driveWear * 0.50 * drvStressMult);
      this._wearPart("wheelHubs", (this.speedKmh / 85) * 0.0072 * dt);

      if (this.coolantTemp > 110) {
        const ohSev = (this.coolantTemp - 110) * dt;
        this._wearPart("headGasket",      ohSev * 0.12);
        this._wearPart("pistons",         ohSev * 0.085);
        this._wearPart("crankshaft",      ohSev * 0.060);
        this._wearPart("camshaft",        ohSev * 0.055);
        this._wearPart("sparkPlugs",      ohSev * 0.075);
        this._wearPart("waterPump",       ohSev * 0.065);
        this._wearPart("radiator",        ohSev * 0.045);
        this._wearPart("fuelRails",       ohSev * 0.045);
        this._wearPart("fuelInjectors",   ohSev * 0.050);
        this._wearPart("intercooler",     ohSev * 0.055);
        this._wearPart("exhaustManifold", ohSev * (hasTurbo || eng.stockTurbo ? 0.085 : 0.050));
      }
      if (this.egtTemp > 940) {
        this._wearPart("headGasket", (this.egtTemp - 935) * 0.008 * dt);
        this._wearPart("exhaustManifold", (this.egtTemp - 935) * 0.012 * dt);
      }
      if (throttle > 0.85 && this.speedKmh < 18 && this.gear > 0) {
        this._wearPart("clutchPack", 0.14 * (1.0 + torqueStress * 0.65) * dt);
      }
      if ((brake > 0.25 || handbrake) && this.speedKmh > 10) {
        const heatWear = 1.0 + Math.max(0, (this.brakeHeat || 0) - 0.35) * 2.2;
        const brkAmt = Math.max(brake, handbrake ? 0.85 : 0);
        this._wearPart("brakeSystem", brkAmt * (this.speedKmh / 42) * 0.42 * heatWear * dt);
      }

      const fuelEff = Math.max(0.75, Math.min(1.25, KK.getPartPerf(vs, "fuelInjectors")));
      vs.fuel = Math.max(0, vs.fuel - ((0.0014 + load * 0.0082 + overBoost * 0.00028) * (spec.massKg / 2000) / fuelEff) * dt);
    } else {
      // Cools down gradually toward ambient (32°C) when ignition is OFF — dims engine thermal signature in FLIR!
      this.coolantTemp += (32 - this.coolantTemp) * dt * 0.12;
      this.egtTemp += (45 - this.egtTemp) * dt * 0.32;
    }

    const totalForce = this._totalForce.set(0, -9.81 * mass, 0);
    const totalTorque = this._totalTorque.set(0, 0, 0);

    if (this.cargoCount > 0 && !this.cargoStrapped) {
      this.cargoTilt += (Math.max(-0.45, Math.min(0.45, -latSpeed * 0.055)) - this.cargoTilt) * Math.min(1, dt * 6);
    } else { this.cargoTilt *= 0.85; }

    let drivenCount = 0;
    for (let i = 0; i < this.wheels.length; i++) {
      const wAx = this.wheels[i].def.axle;
      const wFront = (wAx === "front" || wAx === "front2");
      if (isAllWheel || (isFWD ? wFront : !wFront)) drivenCount++;
    }
    const driveSign = this.gear === -1 ? -1 : 1;

    // Transmission & Drivetrain mechanical efficiency (snapped driveshaft, burned clutch, stripped gearbox, busted transfer case!)
    const driveshaftHp = parts.driveshaft ? parts.driveshaft.hp : 100;
    const gearboxHp = parts.gearboxGears ? parts.gearboxGears.hp : 100;
    const tcaseHp = parts.transferCase ? parts.transferCase.hp : 100;
    // Busted transfer case (<15% HP) drops 4WD/AWD to 2WD limp!
    const tcaseBroken = !(isRWDOnly || isFWD) && tcaseHp < 15;
    if (tcaseBroken && isAllWheel) {
      drivenCount = 0;
      for (let i = 0; i < this.wheels.length; i++) {
        const wAx = this.wheels[i].def.axle;
        const wFront = (wAx === "front" || wAx === "front2");
        if (!wFront) drivenCount++;
      }
    }
    // Stripped gearbox (<16% HP) can pop out of gear into Neutral under hard throttle!
    if (gearboxHp < 16 && this.gear > 0 && throttle > 0.65 && Math.random() < dt * (16 - gearboxHp) * 0.14) {
      this.gear = 0;
    }
    const transEff = (isRWDOnly || isFWD)
      ? (KK.getPartPerf(vs, "clutchPack") * 0.35 + KK.getPartPerf(vs, "gearboxGears") * 0.40 + KK.getPartPerf(vs, "driveshaft") * 0.25)
      : (KK.getPartPerf(vs, "clutchPack") * 0.30 + KK.getPartPerf(vs, "gearboxGears") * 0.30 + KK.getPartPerf(vs, "transferCase") * 0.20 + KK.getPartPerf(vs, "driveshaft") * 0.20);
    const clutchTransmit = clutchHpNow < 10
      ? (0.05 * (clutchHpNow / 10))
      : (clutchHpNow < 25 ? (0.05 + 0.55 * ((clutchHpNow - 10) / 15)) : 1.0);
    const shaftAlive = driveshaftHp < 10 ? 0.0 : (driveshaftHp < 25 ? (0.25 + 0.75 * ((driveshaftHp - 10) / 15)) : 1.0);
    const gearAlive = gearboxHp < 8 ? (0.06 * (gearboxHp / 8)) : (gearboxHp < 22 ? (0.06 + 0.64 * ((gearboxHp - 8) / 14)) : 1.0);
    // Realistic drivetrain efficiency: 2WD ~88%, AWD/4WD ~85% stock, up to ~94% with billet race internals (no phantom >100% power gain!)
    const baseDrvEff = isTracked ? 1.0 : ((isRWDOnly || isFWD) ? 0.88 : 0.85);
    const transHealth = Math.min(1.0, transEff);
    const transBonus = Math.max(0, Math.min(0.08, (transEff - 1.0) * 0.22));
    const effDrv = (0.06 + (baseDrvEff - 0.06) * transHealth) + transBonus;
    const rawWheelTorqueTotal = out.torqueNm * totalRatio * effDrv * clutchTransmit * shaftAlive * gearAlive;
    // Phase 1: Real Engine Compression Braking (off-throttle in gear — scales naturally with RPM & 4L low-range!)
    let engineBrakeTorqueTotal = 0;
    if (this.engineRunning && this.gear !== 0 && !launchHeld && throttle < 0.06 && !handbrake && !shaftSnapped) {
      const rpmOverIdle = Math.max(0, (this.rpm - eng.idleRpm) / Math.max(500, effRedline - eng.idleRpm));
      const peakTq = eng.peakTorqueNm || eng.maxTorqueNm || 260;
      const offFrac = 1.0 - throttle / 0.06;
      engineBrakeTorqueTotal = peakTq * (0.14 + 0.14 * rpmOverIdle) * totalRatio * offFrac * clutchTransmit * shaftAlive;
    }

    const liftHeight = Math.max(-0.08, Math.min(upg.hdSuspension ? 0.28 : 0.16, tun.rideHeight));
    const effectiveRest = spec.restLength + liftHeight;
    const effectiveMaxTravel = spec.maxTravel + Math.max(0, liftHeight * 0.65);

    const springPartMult = KK.getPartPerf(vs, "coilSprings");
    const arbPartMult = KK.getPartPerf(vs, "antiRollBar");
    const hubPartMult = KK.getPartPerf(vs, "wheelHubs");
    const brakePartMult = KK.getPartPerf(vs, "brakeSystem");
    const shockPartIds = this._shockPartIds;

    let maxWater = 0, topWaterY = -9999, maxPotholeImpact = 0, groundedWheels = 0;
    let onDirtySurface = false;
    let dominantSurface = "gravel";
    this.onBridgeId = null;

    if (!this._wheelForcesY || this._wheelForcesY.length !== this.wheels.length) {
      this._wheelForcesY = new Float32Array(this.wheels.length);
    }
    const wheelForcesY = this._wheelForcesY;
    for (let i = 0; i < this.wheels.length; i++) {
      const w = this.wheels[i];
      w.prevCompression = w.compression;
      const wOffX = (!spec.isTracked && typeof tun.wheelOffset === "number") ? Math.max(-0.18, Math.min(0.20, tun.wheelOffset)) : 0;
      const wSide = w.def.x < 0 ? -1 : 1;
      const localMount = this._localMount.set(w.def.x + wSide * wOffX, w.def.y, w.def.z);
      const worldMount = this._worldMount.copy(localMount).applyQuaternion(this.quat).add(this.pos);
      const tInfo = world.getTerrainInfo(worldMount.x, worldMount.z, true, worldMount.y);
      w.surface = tInfo.surface; w.waterDepth = tInfo.waterDepth; w.mudDepth = tInfo.mudDepth;
      dominantSurface = tInfo.surface;
      // v16.3 True Altitude-Aware Submersion: Compare water surface Y against actual chassis altitude!
      const actualSub = (tInfo.waterDepth > 0.05 && tInfo.waterSurfaceY > -5000) ? Math.max(0, tInfo.waterSurfaceY - (this.pos.y - spec.wheelRadius)) : 0;
      if (actualSub > maxWater) { maxWater = actualSub; topWaterY = Math.max(topWaterY, tInfo.waterSurfaceY); }
      if (tInfo.surface === "dirt" || tInfo.surface === "mud" || tInfo.surface === "gravel" || tInfo.surface === "shale" || tInfo.surface === "bad_road" || tInfo.surface === "grass" || tInfo.surface === "sand" || tInfo.surface === "volcanic") onDirtySurface = true;

      if ((tInfo.mudDepth > 0.15 || tInfo.waterDepth > 0.25) && this.speedKmh > 6) {
        hlth.mudClog = Math.min(100, hlth.mudClog + (1.4 / Math.max(0.7, KK.getPartPerf(vs, "radiator"))) * dt);
      }
      if (tInfo.onBridge && tInfo.bridgeHit) {
        this.onBridgeId = tInfo.bridgeHit.bridge.id;
        if (world.stressBridgePlank(tInfo.bridgeHit.bridge.id, tInfo.bridgeHit.plankIdx, mass, Math.abs(fwdSpeed), dt)) {
          this.emit("plank_break", { bridgeId: tInfo.bridgeHit.bridge.id, plankIdx: tInfo.bridgeHit.plankIdx, bridgeName: tInfo.bridgeHit.bridge.name });
        }
      }

      const isBlown = !!(vs.blownTires && vs.blownTires[i]);
      const baseWRad = wheelRad * (w.def.radiusScale || 1.0);
      const trackGone = spec.isTracked && ((w.def.x < 0 && (hlth.trackL !== undefined ? hlth.trackL : 100) < 15) || (w.def.x >= 0 && (hlth.trackR !== undefined ? hlth.trackR : 100) < 15));
      const effWheelRad = isBlown ? Math.max(0.20, baseWRad - 0.14) : (trackGone ? Math.max(0.20, baseWRad - 0.08) : baseWRad);
      const distToGround = worldMount.y - tInfo.height;
      const fullDrop = effectiveRest + effWheelRad;
      if (up.y > 0.25 && distToGround < fullDrop) {
        w.grounded = true; groundedWheels++;
        const rawComp = fullDrop - distToGround;
        w.compression = Math.min(effectiveMaxTravel + 0.18, rawComp);
        const compVel = (w.compression - w.prevCompression) / dt;
        w.visualOffsetY = -(effectiveRest - Math.min(effectiveMaxTravel, w.compression));
        w.worldContact.set(worldMount.x, tInfo.height, worldMount.z);
        // Phase 3: Sample true terrain surface normal (uses tInfo.normal if provided, else finite-difference)
        if (tInfo.normal && Number.isFinite(tInfo.normal.y)) {
          w.groundNormal.copy(tInfo.normal).normalize();
        } else if (tInfo.onBridge) {
          w.groundNormal.copy(up);
        } else {
          const nEps = 0.35;
          const hX = world.getTerrainInfo(worldMount.x + nEps, worldMount.z, true, worldMount.y).height;
          const hZ = world.getTerrainInfo(worldMount.x, worldMount.z + nEps, true, worldMount.y).height;
          const dhx = hX - tInfo.height;
          const dhz = hZ - tInfo.height;
          if (Math.abs(dhx) < 1.0 && Math.abs(dhz) < 1.0) {
            w.groundNormal.set(-dhx / nEps, 1.0, -dhz / nEps).normalize();
          } else {
            w.groundNormal.copy(up);
          }
        }

        const sId = shockPartIds[i] || "shockRL";
        const shockPerf = KK.getPartPerf(vs, sId);
        const isFrontSusp = (w.def.axle === "front" || w.def.axle === "front2");
        const springTun = isFrontSusp
          ? (typeof tun.springStiffnessF === "number" ? tun.springStiffnessF : tun.springStiffness)
          : (typeof tun.springStiffnessR === "number" ? tun.springStiffnessR : tun.springStiffness);
        const kSpring = spec.baseSpringK * springTun * (0.25 + 0.75 * springPartMult);
        // Phase 4A: 4-Way Split Damping with independent Bump & Rebound tuning + high-speed blow-off valve!
        const dampBumpTun = (typeof tun.damperBump === "number") ? tun.damperBump : tun.damperRebound;
        const dampRebTun  = (typeof tun.damperRebound === "number") ? tun.damperRebound : 1.0;
        const cBase = spec.baseDamperC * (0.08 + 0.92 * shockPerf);
        const cSlow = (compVel >= 0)
          ? (cBase * prof.bumpDampMult * dampBumpTun)
          : (cBase * prof.reboundDampMult * dampRebTun);
        const kneeVel = 1.45; // m/s high-speed blow-off threshold for sharp kerb/pothole hits
        const absCv = Math.abs(compVel);
        const damperF = (absCv <= kneeVel)
          ? (cSlow * compVel)
          : (Math.sign(compVel) * (cSlow * kneeVel + cSlow * 0.42 * (absCv - kneeVel)));
        let fNormal = kSpring * w.compression + damperF;

        // Phase 4B: Progressive Polyurethane Bump Stop (smooth quadratic ramp over final 15% of travel)
        const bumpStart = effectiveMaxTravel * 0.85;
        if (rawComp > bumpStart) {
          const bumpPen = rawComp - bumpStart;
          const bumpSpan = Math.max(0.03, effectiveMaxTravel * 0.15);
          const bumpNorm = bumpPen / bumpSpan;
          fNormal += kSpring * bumpSpan * 1.15 * bumpNorm * bumpNorm;
        }

        // Phase X-1: Flat-spot rhythmic wheel-hop vibration (if wheel was locked up with ABS off!)
        if (w.flatSpot > 0.02 && this.speedKmh > 18) {
          const hopAmp = w.flatSpot * Math.min(1.0, this.speedKmh / 110) * (mass * 0.48);
          fNormal += Math.sin(w.spinAngle) * hopAmp;
        }

        // Phase X-2: Soft-terrain rutting/sinkage visual drop on mud & sand
        if (w.sinkDepth > 0.002) {
          w.visualOffsetY -= w.sinkDepth * 0.65;
        }

        if (w._impactCd > 0) w._impactCd = Math.max(0, w._impactCd - dt);
        if (rawComp > effectiveMaxTravel) {
          const excess = rawComp - effectiveMaxTravel;
          fNormal += kSpring * 2.4 * excess + Math.max(0, compVel) * cBase * 1.1;
          const impactSeverity = (tInfo.potholeDepth * 2.5 + Math.max(0, compVel - 1.8) * 0.40) * (this.speedKmh / 46);
          if (impactSeverity > 0.48 && !(w._impactCd > 0)) {
            // 0.35s per-wheel cooldown so 1 pothole = 1 fair hit instead of 5-10 stacked 120Hz substep hits!
            w._impactCd = 0.35;
            maxPotholeImpact = Math.max(maxPotholeImpact, impactSeverity);
            const dmg = Math.min(9.5, impactSeverity * 3.4);
            this._wearPart(sId, dmg);
            this._wearPart("coilSprings", dmg * 0.22);
            // Pothole pinch-flats (<16 PSI at speed) or overinflated blowouts (>38 PSI)!
            const wPsi = w.def.axle === "front" ? tun.frontPsi : tun.rearPsi;
            const psiRisk = (wPsi < 16 && this.speedKmh > 52) ? 1.85 : ((wPsi > 38 && this.speedKmh > 60) ? 1.65 : 1.0);
            if (impactSeverity > 0.72 && this.speedKmh > 48) {
              const tireDmg = Math.min(18, impactSeverity * 7.2 * psiRisk);
              this._damageTire(i, tireDmg, "pothole");
            }

            // Tie-rod bending ONLY on genuinely brutal high-speed slams (>55 km/h!) — never from cornering compression on short-travel sports cars!
            const tieRodThresh = (spec.maxTravel <= 0.24) ? 1.85 : 0.92;
            if (!prof.tieRodImmune && w.def.steer && this.speedKmh > 55 && impactSeverity > tieRodThresh) {
              this._wearPart("tieRods", dmg * 0.9);
              if (impactSeverity > 1.25) {
                const prevGl2 = hlth.glass !== undefined ? hlth.glass : 100;
                hlth.glass = Math.max(0, prevGl2 - impactSeverity * 18);
                if (!this.spec.isTracked && prevGl2 >= 55 && hlth.glass < 55) this.emit("toast", "💥 WINDSHIELD CRACKED FROM HARD LANDING!");
              }
              const shockId = i === 0 ? "shockFL" : (i === 1 ? "shockFR" : (i === 2 ? "shockRL" : "shockRR"));
              const shockHp = (parts[shockId] ? parts[shockId].hp : 100);
              if (shockHp < 28) { this._wearPart("tieRods", 1.8); this._wearPart("wheelHubs", 1.5); vs.health.body = Math.max(5, vs.health.body - 0.6); }
              const bendChance = (shockHp < 28 ? 0.45 : 0.22) * KK.getPartWearMult(vs, "tieRods");
              if (Math.random() < bendChance) {
                const bendDir = (i === 0 ? -1 : 1) * (0.03 + Math.random() * 0.045);
                hlth.tieRodBias = Math.max(-0.18, Math.min(0.18, hlth.tieRodBias + bendDir));
                
              }
            }
          }
        }
        wheelForcesY[i] = Math.max(0, fNormal);
      } else {
        w.grounded = false; w.compression = 0;
        w.groundNormal.copy(this._upAxis);
        w.slipAngleState *= Math.exp(-12.0 * dt);
        w.sinkDepth *= Math.exp(-4.0 * dt);
        w.visualOffsetY += (-effectiveRest - w.visualOffsetY) * Math.min(1, dt * 14);
        wheelForcesY[i] = 0;
      }
    }

    // Dynamic Body & Tire Dirt Accumulation + Dusty Air Filter Wear + River Rinse!
    if (this.speedKmh > 4) {
      const spdFactor = Math.min(2.2, this.speedKmh / 36);
      if (maxWater > 0.28) {
        vs.dirtLevel = Math.max(0.08, vs.dirtLevel - 0.11 * dt);
        vs.snowLevel = Math.max(0, (vs.snowLevel || 0) - 0.16 * dt);
      } else if (weatherName === "snow" || dominantSurface === "snow" || dominantSurface === "ice") {
        const snowRate = (dominantSurface === "snow" ? 0.052 : 0.032) * Math.min(2.2, this.speedKmh / 32);
        vs.snowLevel = Math.min(1.0, (vs.snowLevel || 0) + snowRate * dt);
        vs.dirtLevel = Math.max(0, (vs.dirtLevel || 0) - (0.065 + 0.045 * spdFactor) * dt);
      } else if (onDirtySurface || weatherName === "rain" || weatherName === "storm") {
        const surfBase = dominantSurface === "mud" ? 0.11 : ((dominantSurface === "dirt" || dominantSurface === "bad_road") ? 0.068 : ((dominantSurface === "gravel" || dominantSurface === "shale" || dominantSurface === "sand" || dominantSurface === "volcanic") ? 0.052 : 0.036));
        const dirtRate = surfBase * (weatherName === "rain" || weatherName === "storm" ? 1.85 : 1.0) * Math.max(0.45, this.speedKmh / 34);
        vs.dirtLevel = Math.min(1.0, vs.dirtLevel + dirtRate * dt);
        vs.snowLevel = Math.max(0, (vs.snowLevel || 0) - (0.075 + 0.05 * spdFactor) * dt);
        if (dominantSurface === "gravel" || dominantSurface === "shale") {
          this._wearPart("airFilter", 0.028 * (this.speedKmh / 50) * dt);
        }
      } else {
        if ((vs.snowLevel || 0) > 0) {
          vs.snowLevel = Math.max(0, vs.snowLevel - 0.025 * dt);
        }
        if ((vs.dirtLevel || 0) > 0.08) {
          vs.dirtLevel = Math.max(0.08, vs.dirtLevel - 0.012 * dt);
        }
      }
    }

    for (let i = 0; i < this.wheels.length; i += 2) {
      const wL = this.wheels[i], wR = this.wheels[i + 1];
      if (!wL || !wR) continue;
      const isFrontArb = (wL.def.axle === "front" || wL.def.axle === "front2");
      const arbTun = isFrontArb
        ? (typeof tun.antiRollF === "number" ? tun.antiRollF : tun.antiRoll)
        : (typeof tun.antiRollR === "number" ? tun.antiRollR : tun.antiRoll);
      const arbForce = (wL.compression - wR.compression) * spec.baseAntiRoll * arbTun * (0.12 + 0.88 * arbPartMult);
      if (wL.grounded) wheelForcesY[i] = Math.max(0, wheelForcesY[i] + arbForce);
      if (wR.grounded) wheelForcesY[i + 1] = Math.max(0, wheelForcesY[i + 1] - arbForce);
    }

    let groundedDriveCount = 0, frontWheelCnt = 0, rearWheelCnt = 0;
    for (let i = 0; i < this.wheels.length; i++) {
      const wAx0 = this.wheels[i].def.axle;
      if (wAx0 === "front" || wAx0 === "front2") frontWheelCnt++;
      else rearWheelCnt++;
      if (this.wheels[i].grounded && wheelForcesY[i] > 0) groundedDriveCount++;
    }
    const brakeBias = Math.max(0.45, Math.min(0.85, (typeof tun.brakeBias === "number" ? tun.brakeBias : 0.68)));
    // Nonlinear hydraulic brake failure: drops sharply below 30% HP down to 6% metal-on-metal grinding at 0%!
    const hydBrakeEff = brakeHpNow < 10
      ? (0.05 + 0.05 * (brakeHpNow / 10))
      : (brakeHpNow < 35 ? (0.10 + 0.55 * ((brakeHpNow - 10) / 25)) * Math.max(0.45, brakePartMult) : brakePartMult);
    // Mechanical cable handbrake stays usable at ~32% as a weak emergency backup when hydraulic brakes fail!
    const mechHbEff = Math.max(0.32, brakePartMult);
    const frontBrakePerWheel = (spec.brakeForce * brakeBias / Math.max(1, frontWheelCnt)) * hydBrakeEff;
    const rearBrakePerWheel  = (spec.brakeForce * (1.0 - brakeBias) / Math.max(1, rearWheelCnt)) * hydBrakeEff;
    const hbRearBaseBrake    = (spec.brakeForce * 0.50 / Math.max(1, rearWheelCnt)) * mechHbEff;
    const hbFrontBaseBrake   = (spec.brakeForce * 0.50 / Math.max(1, frontWheelCnt)) * hydBrakeEff;
    const tCompMeta = KK.TIRE_COMPOUNDS[vs.tireCompound] || KK.TIRE_COMPOUNDS.all_terrain;
    const optTireC = tCompMeta.optTemp || 82;
    const getTireTempGrip = (tC) => {
      const lowC = optTireC - 22;
      const highC = optTireC + 24;
      if (tC < lowC) return 0.92 + Math.max(0, (tC - 25) / Math.max(15, lowC - 25)) * 0.08;
      if (tC <= highC) return 1.00 + Math.sin(((tC - lowC) / Math.max(20, highC - lowC)) * Math.PI) * 0.06;
      return Math.max(0.84, 1.00 - (tC - highC) * 0.005);
    };
    const tempGripF = isTracked ? 1.0 : getTireTempGrip(this.tireTempF || 35);
    const tempGripR = isTracked ? 1.0 : getTireTempGrip(this.tireTempR || 35);
    let tireHeatInputF = 0, tireHeatInputR = 0;
    const frontTrackW = (this.wheels.length >= 2) ? Math.max(0.8, Math.abs(this.wheels[0].def.x - this.wheels[1].def.x)) : (spec.bodyWidth * 0.82);
    const nominalLoad = (mass * 9.81) / Math.max(1, this.wheels.length);
    const loadSensK = prof.loadSensitivityK;
    const ackermannPct = prof.ackermannPct;
    const relaxLen = prof.relaxLen;
    const engCogZ = isTracked ? 0 : (engLayout === "rear" ? -wheelbase * 0.090 : (engLayout === "mid" ? -wheelbase * 0.055 : wheelbase * (isFWD ? 0.065 : 0.045)));
    const cogShift = this._cogShift.set(
      this.cargoTilt * 0.45,
      spec.cogOffsetY + liftHeight * 0.65 + (this.cargoCount * 0.04),
      engCogZ
    ).applyQuaternion(this.quat);
    const engineWheelOmega = (this.rpm / Math.max(1.0, totalRatio)) * 0.10471976; // rad/s
    let drivenSlipSum = 0, drivenGroundedCnt = 0;
    let rearSlipSum = 0, rearGroundedCnt = 0;
    // Phase 5: Compute front/rear axle average angular velocities for emergent Part-Time 4H/4L center coupling
    let avgFrontOmega = 0, avgRearOmega = 0;
    for (let i = 0; i < this.wheels.length; i++) {
      const wAxTmp = this.wheels[i].def.axle;
      if (wAxTmp === "front" || wAxTmp === "front2") avgFrontOmega += (this.wheels[i].omega || 0);
      else avgRearOmega += (this.wheels[i].omega || 0);
    }
    avgFrontOmega /= Math.max(1, frontWheelCnt);
    avgRearOmega  /= Math.max(1, rearWheelCnt);
    const maxEngineOmega = (effRedline / Math.max(1.0, totalRatio)) * 0.10471976;

    for (let i = 0; i < this.wheels.length; i++) {
      const w = this.wheels[i], fN = wheelForcesY[i];
      const isFrontAxle = (w.def.axle === "front" || w.def.axle === "front2");
      const isRear = !isFrontAxle;
      const isDriven = (isAllWheel || (isFWD ? isFrontAxle : !isFrontAxle)) && drivenCount > 0;
      if (!w.grounded || fN <= 0) {
        if (isDriven && this.engineRunning && this.gear !== 0 && throttle > 0.08 && !launchHeld) {
          const targetAirOmega = driveSign * engineWheelOmega;
          w.omega += (targetAirOmega - (w.omega || 0)) * Math.min(1.0, dt * 12.0);
        } else {
          w.omega = (w.omega || 0) * Math.exp(-1.5 * dt);
        }
        w.slipRatio = 0;
        w.spinAngle += w.omega * dt;
        continue;
      }

      const wOffX2 = (!spec.isTracked && typeof tun.wheelOffset === "number") ? Math.max(-0.18, Math.min(0.20, tun.wheelOffset)) : 0;
      const wSide2 = w.def.x < 0 ? -1 : 1;
      const localMount = this._localMount.set(w.def.x + wSide2 * wOffX2, w.def.y + w.visualOffsetY, w.def.z);
      const rWorld = this._rWorld.copy(localMount).applyQuaternion(this.quat);
      const patchVel = this._patchVel.crossVectors(this.angVel, rWorld).add(this.vel);

      const sideSign = w.def.x < 0 ? -1 : 1;
      let stScale = w.def.steerScale !== undefined ? w.def.steerScale : 1.0;
      // Speed-sensitive Rear-Axle Steer (e.g. Porsche 99X): counter-steers <50 km/h for agility, steers in-phase >70 km/h for stability!
      if (prof.hasRearAxleSteer && isRear && w.def.steer) {
        const rasBlend = Math.max(0, Math.min(1, (this.speedKmh - 48) / 47));
        stScale = -0.10 + rasBlend * 0.145; // -0.10 -> +0.045
      }
      let baseSteer = w.def.steer ? (this.steerAngle * stScale) : 0;
      // Phase 2: True Ackermann steering geometry (front wheels only — inner wheel turns sharper to eliminate low-speed scrub!)
      if (w.def.steer && isFrontAxle && !isTracked && Math.abs(baseSteer) > 0.002) {
        const halfTrack = frontTrackW * 0.5 * ackermannPct;
        const turnR = wheelbase / Math.tan(Math.abs(baseSteer));
        const isInner = (baseSteer * sideSign) > 0;
        const denom = isInner ? Math.max(0.45, turnR - halfTrack) : (turnR + halfTrack);
        baseSteer = Math.sign(baseSteer) * Math.atan(wheelbase / denom);
      }
      const wSteer = baseSteer + sideSign * ((tun.toeDeg * Math.PI) / 180) * (w.def.steer ? 1 : 0.25);
      const cosS = Math.cos(wSteer), sinS = Math.sin(wSteer);
      // Phase 3: Project wheel forward/right axes onto the actual terrain surface plane
      const gNorm = this._gNorm.copy(w.groundNormal);
      const wFwd = this._wFwd.copy(forward).multiplyScalar(cosS).addScaledVector(right, sinS);
      wFwd.addScaledVector(gNorm, -wFwd.dot(gNorm));
      if (wFwd.lengthSq() > 0.0001) wFwd.normalize();
      else wFwd.copy(forward);
      const wRight = this._wRight.crossVectors(gNorm, wFwd);
      if (wRight.lengthSq() > 0.0001) wRight.normalize();
      else wRight.copy(right);

      const vLong = patchVel.dot(wFwd), vLat = patchVel.dot(wRight);
      const psi = isFrontAxle ? tun.frontPsi : tun.rearPsi;
      const hubHp = parts.wheelHubs ? parts.wheelHubs.hp : 100;
      const hubBearingDrag = hubHp < 25 ? (25 - hubHp) * 0.0065 : 0;
      let mu = 0.78, rollingDrag = (0.018 / Math.max(0.25, hubPartMult)) + hubBearingDrag + Math.max(0, (28 - psi) * 0.0014);
      const mudUpgradeScale = (vs.tireCompound === "mud_terrain") ? 0.45 : 1.0;

      if (w.surface === "race_tarmac" || w.surface === "tarmac_line") {
        mu = 1.04; // High-grip proving grounds / circuit tarmac
        rollingDrag = 0.009 + hubBearingDrag + Math.max(0, (28 - psi) * 0.0008);
      } else if (w.surface === "kerb") {
        mu = 0.92;
      } else if (w.surface === "bad_road") {
        mu = 0.44 + Math.max(0, (30 - psi) / 22) * 0.25 + (mudTiresActive ? 0.24 * mudUpgradeScale : 0);
        rollingDrag += 0.26;
      } else if (w.surface === "asphalt") {
        mu = 0.94;
      } else if (w.surface === "pavement" || w.surface === "sidewalk") {
        mu = 0.91;
        rollingDrag = 0.012 + hubBearingDrag + Math.max(0, (28 - psi) * 0.0009);
      } else if (w.surface === "wood") mu = 0.84;
      else if (w.surface === "gravel") mu = 0.82;
      else if (w.surface === "shale") mu = 0.66;
      else if (w.surface === "volcanic") {
        mu = 0.70 + Math.max(0, (32 - psi) / 22) * 0.22 + (mudTiresActive ? 0.14 * mudUpgradeScale : 0);
        rollingDrag += 0.05;
      } else if (w.surface === "sand") {
        mu = 0.60 + Math.max(0, (32 - psi) / 22) * 0.28 + (mudTiresActive ? 0.16 * mudUpgradeScale : 0);
        rollingDrag += 0.08 + (cMods ? cMods.quicksand * 0.45 : 0) + w.sinkDepth * 1.85;
      } else if (w.surface === "mud") {
        // LETHAL MUD BOGS: High-PSI street tires & open diffs bog down hard!
        // Air down to 12 PSI, lock diffs [2]/[3], use 4L [V], Mud-Tires, or a 6x6/8x8 to conquer!
        const heavyBonus = (spec.driveType === "8WD_FULL" || spec.driveType === "6WD_FULL" || spec.driveType === "6WD_LOCK") ? 0.24 : 0.0;
        const lowPsiBonus = Math.max(0, (30 - psi) / 20) * 0.36;
        const mudTireBonus = mudTiresActive ? (0.42 * mudUpgradeScale) : 0.0;
        mu = 0.17 + lowPsiBonus + mudTireBonus + heavyBonus;
        const sinkDrag = (mudTiresActive || heavyBonus > 0) ? 0.28 : 0.62;
        rollingDrag += sinkDrag + w.mudDepth * 0.78 + w.sinkDepth * 2.6;
      } else if (w.surface === "rock") {
        mu = 0.72 + Math.max(0, (32 - psi) / 22) * 0.25 + (mudTiresActive ? 0.15 * mudUpgradeScale : 0);
      }

      const iceFactor = cMods && cMods.ice > 0 ? (1.0 - cMods.ice * 0.72) : 1.0;
      const wBlown = !!(vs.blownTires && vs.blownTires[i]);
      const wTireHp = (vs.tiresHP && vs.tiresHP[i] !== undefined) ? vs.tiresHP[i] : 100;
      const tCompObj = tCompMeta;
      const tBrndObj = KK.TIRE_BRANDS[vs.tireBrand] || KK.TIRE_BRANDS.volgaworks;
      if (wBlown) {
        mu *= 0.34; // Bare metal rim skids violently!
        rollingDrag += 0.38;
        if (this.speedKmh > 14 && Math.random() < dt * 16) {
          this.emit("rim_spark", { x: w.worldContact.x, y: w.worldContact.y + 0.08, z: w.worldContact.z });
        }
      } else if (wTireHp < 12) {
        rollingDrag += 0.10;
      } else if (this.speedKmh > 12) {
        // Gentle realistic tire wear on rough rocky/volcanic/shale trails
        const surfWear = (w.surface === "volcanic" || w.surface === "rock") ? 0.055 : (w.surface === "shale" ? 0.028 : 0.008);
        this._damageTire(i, surfWear * (this.speedKmh / 50) * (tCompObj.wearRate || 1.0) * dt, "wear");
      }
      const isTarmacSurf = (w.surface === "asphalt" || w.surface === "race_tarmac" || w.surface === "tarmac_line" || w.surface === "kerb" || w.surface === "pavement" || w.surface === "sidewalk");
      const isRainyWeather = (weatherName === "rain" || weatherName === "storm" || weatherName === "hurricane");
      let wetTarmacFactor = 1.0;
      if (isTarmacSurf && isRainyWeather) {
        const heavyRain = (weatherName === "storm" || weatherName === "hurricane");
        const hydroSpeed = Math.max(0, (this.speedKmh - (heavyRain ? 55 : 70)) / 140);
        const hydroLoss = Math.min(heavyRain ? 0.24 : 0.18, hydroSpeed * (heavyRain ? 0.24 : 0.18));
        wetTarmacFactor = Math.max(0.28, ((heavyRain ? 0.58 : 0.72) - hydroLoss) * (tCompObj.wetMult || 1.0));
      }
      // Realistic Tarmac PSI curve: optimal 28-32 PSI; low PSI adds launch bite but softens cornering; high PSI (>33) shrinks patch for crisper/driftier breakaway!
      let psiLongMult = 1.0, psiLatMult = 1.0, psiStiffMult = 1.0;
      if (isTarmacSurf && !isTracked) {
        if (psi < 28) {
          const under = 28 - psi;
          psiLongMult = psi >= 18 ? (1.0 + Math.min(0.035, (28 - psi) * 0.005)) : Math.max(0.84, 1.0 - (18 - psi) * 0.018);
          psiLatMult = Math.max(0.80, 1.0 - under * 0.006 - Math.max(0, 18 - psi) * 0.012);
          psiStiffMult = Math.max(0.76, 1.0 - under * 0.014);
        } else if (psi > 32) {
          const over = psi - 32;
          psiLongMult = Math.max(0.86, 1.0 - over * 0.011);
          psiLatMult = Math.max(0.86, 1.0 - over * 0.012);
          psiStiffMult = Math.min(1.08, 1.0 + over * 0.008);
        }
      } else if (!isTracked && psi < 16) {
        psiStiffMult = 0.80;
      }
      const tireCondGrip = wTireHp < 12 ? (0.24 + 0.36 * (wTireHp / 12)) : (0.55 + 0.45 * (wTireHp / 100));
      mu *= weatherGrip * wetTarmacFactor * iceFactor * tireCondGrip * (0.55 + 0.45 * hubPartMult);

      const surfGripKey = (w.surface === "tarmac_line" || w.surface === "kerb") ? "race_tarmac" : ((w.surface === "pavement" || w.surface === "sidewalk") ? "asphalt" : (w.surface || "dirt"));
      const compGripMult = (tCompObj.grip && tCompObj.grip[surfGripKey]) ? tCompObj.grip[surfGripKey] : 1.0;
      const tireCompTotal = compGripMult * (tBrndObj.gripMult || 1.0);
      rollingDrag *= (tCompObj.dragMult || 1.0);
      if (isTracked) {
        // v14.1P REAL TANK STEEL GROUSER TRACTION: Continuous wide tracks bite mechanically into mud, snow, sand, gravel & rock!
        const tankWeather = 0.84 + 0.16 * weatherGrip;
        const grouserFloor = prof.grouserFloor;
        mu = Math.max(mu * tireCompTotal * 1.48, grouserFloor * tankWeather * iceFactor);
        if (w.surface === "mud" || w.surface === "snow" || w.surface === "sand" || w.surface === "bad_road" || w.surface === "volcanic") {
          rollingDrag *= prof.trackDragMult;
        }
      } else {
        mu *= tireCompTotal;
      }

      // Phase 4C: Signed Dynamic Camber (front/rear split! Negative camber up to -3.2° boosts cornering; positive or extreme stance camber loses grip!)
      const isIndepSusp = prof.indepSusp;
      const compFrac = Math.min(1.0, w.compression / Math.max(0.08, effectiveMaxTravel));
      const baseCamber = isFrontAxle
        ? (typeof tun.camberDegF === "number" ? tun.camberDegF : tun.camberDeg)
        : (typeof tun.camberDegR === "number" ? tun.camberDegR : tun.camberDeg);
      const dynCamberDeg = baseCamber - (isIndepSusp ? compFrac * 1.85 : 0);
      let camberLatMult = 1.0;
      if (dynCamberDeg < 0) {
        const neg = -dynCamberDeg;
        if (neg <= 3.2) camberLatMult = 1.0 + (neg / 3.2) * 0.065;
        else camberLatMult = Math.max(0.76, 1.065 - (neg - 3.2) * 0.042);
      } else if (dynCamberDeg > 0) {
        camberLatMult = Math.max(0.72, 1.0 - dynCamberDeg * 0.036);
      }
      const camberLongMult = Math.max(0.74, 1.0 - Math.abs(dynCamberDeg) * 0.026);
      const tTempMult = isFrontAxle ? tempGripF : tempGripR;
      // Phase 3: Tire Load Sensitivity (diminishing grip returns under heavy vertical load -> real weight-transfer balance!)
      const loadRatio = Math.max(0.25, Math.min(2.8, fN / Math.max(100, nominalLoad)));
      const loadSensMult = isTracked ? 1.0 : Math.pow(loadRatio, -loadSensK);
      const longMu = mu * tTempMult * loadSensMult * camberLongMult * psiLongMult;
      const latMu = mu * tTempMult * loadSensMult * camberLatMult * psiLatMult;

      // Authentic Open Diff vs. Factory LSD vs. Locked Diff + Slip-Reactive AWD Torque Split!
      const axleLocked = isTracked || (isFrontAxle ? this.frontLock : this.rearLock);
      const hasFactoryLsd = isFrontAxle ? !!spec.factoryFrontLsd : !!spec.factoryRearLsd;
      const dryHighGripTurn = (isTarmacSurf && !isRainyWeather && !isTracked && Math.abs(this.steerAngle) > 0.12);
      if (dryHighGripTurn) {
        // Realistic driveline bind on dry pavement when diffs or part-time 4WD transfer case are locked!
        const turnSev = Math.min(1.0, (Math.abs(this.steerAngle) - 0.12) / 0.35);
        if (axleLocked) {
          rollingDrag += (isFrontAxle ? 0.085 : 0.045) * turnSev;
          if (this.speedKmh > 6) this._wearPart("driveshaft", 0.012 * turnSev * dt);
        }
        if (isPartTimeLockedCenter) {
          rollingDrag += 0.032 * turnSev;
          if (this.speedKmh > 6) this._wearPart("transferCase", 0.018 * turnSev * dt);
        }
      }

      let driveForce = 0;
      if (isDriven && this.engineRunning && this.gear !== 0) {
        // Left/Right axle mate coupling: open diffs bleed torque to the spinning/airborne wheel!
        let diffEff = 1.0;
        if (!isTracked) {
          const mateIdx = (i % 2 === 0) ? (i + 1) : (i - 1);
          const wMate = this.wheels[mateIdx];
          const fNMate = (wMate && mateIdx < wheelForcesY.length) ? wheelForcesY[mateIdx] : fN;
          if (axleLocked) {
            // Locked diff transfers torque to whichever wheel has traction (up to 1.8x if opposite wheel is lifted!)
            const mateUnloaded = (!wMate || !wMate.grounded || fNMate < fN * 0.25);
            diffEff = mateUnloaded ? 1.75 : 1.0;
          } else {
            const mateAirborne = (!wMate || !wMate.grounded || fNMate <= 10);
            if (mateAirborne) {
              diffEff = hasFactoryLsd ? 0.56 : 0.10;
            } else {
              const mateSurfRough = (wMate.surface === "mud") ? 0.32 : (wMate.surface === "sand" || wMate.surface === "shale" ? 0.68 : 1.0);
              const mySurfRough = (w.surface === "mud") ? 0.32 : (w.surface === "sand" || w.surface === "shale" ? 0.68 : 1.0);
              const tractionRatio = Math.min(1.0, (fNMate * mateSurfRough) / Math.max(1.0, fN * mySurfRough));
              if (hasFactoryLsd) {
                diffEff = Math.max(0.68, Math.min(1.0, 0.58 + 0.42 * tractionRatio));
              } else {
                const surfSlipLoss = (w.surface === "mud") ? 0.52 : (weatherGrip < 0.65 ? 0.78 : 1.0);
                diffEff = Math.max(0.18, Math.min(1.0, tractionRatio * 1.05)) * surfSlipLoss;
              }
            }
          }
        }

        let axleSplit = isTracked ? (1.0 / Math.max(2, groundedDriveCount)) : (1.0 / drivenCount);
        if (isAllWheel && isAWD && this.wheels.length === 4) {
          const customFrontBias = (typeof tun.awdFrontBias === "number" && Number.isFinite(tun.awdFrontBias))
            ? Math.max(0.10, Math.min(0.50, tun.awdFrontBias))
            : null;
          if (customFrontBias !== null) {
            // Player-tuned AWD Center Split (10% Front Drift -> 50% Front Max Grip, plus light slip transfer!)
            const baseF = customFrontBias * 0.5; // per front wheel (0.05..0.25)
            const slipAdd = Math.min(0.25 - baseF, (this._rearSlipEst || 0) * 0.12);
            const frontPerWheel = baseF + slipAdd;
            axleSplit = isFrontAxle ? frontPerWheel : (0.5 - frontPerWheel);
          } else if (isAttesaAwd) {
            // Authentic ATTESA E-TS Pro (GT-R R35 NISMO/TRAMO):
            // Keeps front torque low at apex lock so front tires retain full lateral grip (no power-on understeer),
            // ramps front drive smoothly on straight-line launch, corner-exit unwind, rear slip, or loose surfaces (3:97 -> 50:50),
            // and actively vectors rear torque to the outside wheel under throttle to rotate cleanly around the apex!
            const steerNorm = Math.min(1.0, Math.abs(this.steerAngle) / 0.16);
            const straightFactor = 1.0 - steerNorm * 0.85;
            const launchPreload = (throttle > 0.55 && absSpd < 24) ? (0.45 * (1.0 - steerNorm * 0.78)) : 0;
            const exitPreload = throttle * 0.24 * straightFactor;
            const slipTransfer = (this._rearSlipEst || 0) * (1.55 - steerNorm * 0.45);
            const looseSurfBias = (mu < 0.78) ? 0.32 : 0;
            const maxCornerFront = 0.25 - steerNorm * 0.11;
            const slipDemand = Math.min(1.0, launchPreload + exitPreload + slipTransfer + looseSurfBias);
            const frontPerWheel = Math.min(maxCornerFront, 0.015 + slipDemand * 0.235); // 3:97 -> 50:50
            axleSplit = isFrontAxle ? frontPerWheel : (0.5 - frontPerWheel);
            if (isRear && throttle > 0.12 && Math.abs(this.steerAngle) > 0.03) {
              const outsideSign = (this.steerAngle > 0) ? -1 : 1;
              const tvShift = Math.min(0.065, Math.abs(this.steerAngle) * 0.26 * throttle);
              axleSplit += (sideSign === outsideSign ? tvShift : -tvShift);
            }
          } else if (isSupercarAwd) {
            // v6.1 Proactive Haldex / Supercar AWD (Toroferro V10/V12): 15:85 -> 40:60 under throttle, cornering & slip
            const cornerLoad = Math.min(1.0, Math.abs(this.steerAngle) * 2.0 + latMag * 0.16);
            const slipDemand = Math.min(1.0, (this._rearSlipEst || 0) * 1.40 + throttle * (0.35 + 0.35 * cornerLoad) + (mu < 0.78 ? 0.25 : 0));
            const frontPerWheel = 0.075 + slipDemand * 0.125; // 15:85 -> 40:60
            axleSplit = isFrontAxle ? frontPerWheel : (0.5 - frontPerWheel);
          } else if (isRallySport) {
            // v6.1 Symmetrical Rally AWD: WRX STI (35:65 -> 50:50 DCCD) & Evo IX (45:55 ACD + proactive throttle/slip lock!)
            const looseBias = Math.min(1.0, (mu < 0.85 ? 0.35 : 0) + (this._rearSlipEst || 0) * 0.9 + throttle * Math.min(0.45, latMag * 0.12));
            const baseFront = prof.hasAyc ? 0.225 : 0.175;
            const frontPerWheel = Math.min(0.25, baseFront + looseBias * (0.25 - baseFront));
            axleSplit = isFrontAxle ? frontPerWheel : (0.5 - frontPerWheel);
            // Active Yaw Control (AYC): shifts rear torque toward outside wheel under throttle!
            if (prof.hasAyc && isRear && throttle > 0.15 && Math.abs(this.steerAngle) > 0.04) {
              const outsideSign = (this.steerAngle > 0) ? -1 : 1; // +steer turns right (+X) -> left wheel (-X) is outside
              const aycShift = Math.min(0.05, Math.abs(this.steerAngle) * 0.16 * throttle);
              axleSplit += (sideSign === outsideSign ? aycShift : -aycShift);
            }
          } else {
            axleSplit = isFrontAxle ? 0.22 : 0.28;
          }
        }
        const thisRad = wheelRad * (w.def.radiusScale || 1.0);
        const trackTorqueBoost = prof.trackTorqueBoost;
        const clutchKickBoost = (this._clutchKickTimer > 0 && isRear && !isTracked && !isFWD) ? 1.36 : 1.0;
        driveForce = (rawWheelTorqueTotal * trackTorqueBoost * clutchKickBoost * axleSplit / thisRad) * driveSign * (isTracked ? 1.0 : diffEff);
        if (engineBrakeTorqueTotal > 0 && vLong * driveSign > 0.45) {
          const ebForce = (engineBrakeTorqueTotal * axleSplit / thisRad) * (isTracked ? 1.0 : diffEff);
          driveForce -= driveSign * ebForce;
        }
      }

      const axleBrakePerWheel = isFrontAxle ? frontBrakePerWheel : rearBrakePerWheel;
      // When pulling handbrake, cut rear drive force & clamp rear brakes (FWD keeps front drive for handbrake turns!)
      // v15.9 Destroyable Tank Tracks: Snapped track (<15% HP) kills drive & drags that side!
      const trackBrokenSide = isTracked && ((w.def.x < 0 && (hlth.trackL !== undefined ? hlth.trackL : 100) < 15) || (w.def.x >= 0 && (hlth.trackR !== undefined ? hlth.trackR : 100) < 15));
      const effDrive = trackBrokenSide ? 0 : ((handbrake && isRear) ? 0 : ((handbrake && !isFWD) ? driveForce * 0.25 : driveForce));
      let brakeF = (brake > 0.05 ? brake * axleBrakePerWheel * 1.45 : 0);
      if (handbrake || trackBrokenSide) {
        // Strong rear lockup + assistive front hold only at low speed / non-FWD
        brakeF += isRear ? (hbRearBaseBrake * 3.4) : (Math.abs(vLong) < 4.5 ? hbFrontBaseBrake * 1.8 : (isFWD ? 0 : hbFrontBaseBrake * 0.45));
      }
      const maxLong = fN * longMu * (isTracked ? (handbrake ? 2.1 : 1.85) : (handbrake ? 1.38 : 1.06));
      const brakeFade = (this.brakeHeat > 0.85) ? (1.0 - (this.brakeHeat - 0.85) * 2.2) : 1.0;
      const thisRadW = wheelRad * (w.def.radiusScale || 1.0);
      let wheelBrakeLocked = false;
      let fLong = 0;
      let wSlip = 0;

      if (isTracked) {
        // Tracked tanks keep direct high-traction steel grouser model
        const stopClamp = Math.abs(vLong) * mass * (handbrake ? 14.0 : 6.5) * brakeFade;
        fLong = effDrive - Math.sign(vLong) * Math.min(stopClamp, brakeF) - vLong * rollingDrag * (fN * 0.055);
        fLong = Math.max(-maxLong, Math.min(maxLong, fLong));
        w.omega = vLong / Math.max(0.15, thisRadW);
        w.slipRatio = 0;
      } else {
        // Phase 5: Coupled Wheel Inertia (including reflected engine+flywheel inertia through current gear ratio), Emergent Differentials, Longitudinal Pacejka & Real Pulsing ABS!
        const drivenWheelCount = isAllWheel ? this.wheels.length : Math.max(1, this.wheels.length * 0.5);
        const reflectedEngineInertia = (isDriven && this.gear !== 0 && !launchHeld)
          ? Math.min(18.0, (0.14 * totalRatio * totalRatio) / drivenWheelCount)
          : 0;
        const wheelInertia = Math.max(0.85, 0.011 * spec.massKg * thisRadW * thisRadW) + reflectedEngineInertia;
        const driveTorque = effDrive * thisRadW;
        let brakeTorque = brakeF * thisRadW * brakeFade;

        // Emergent Speed-Coupled Differentials (Left/Right mate + Part-Time 4H/4L center lock)
        let diffTorque = 0;
        const mateIdx5 = (i % 2 === 0) ? (i + 1) : (i - 1);
        const wMate5 = this.wheels[mateIdx5];
        if (isDriven && wMate5) {
          const dOmega = (wMate5.omega || 0) - (w.omega || 0);
          if (axleLocked) {
            diffTorque += Math.max(-2400, Math.min(2400, dOmega * 320.0));
          } else if (hasFactoryLsd) {
            diffTorque += Math.max(-850, Math.min(850, dOmega * 75.0));
          }
        }
        if (isPartTimeLockedCenter && isDriven) {
          const otherAxleOmega = isFrontAxle ? avgRearOmega : avgFrontOmega;
          diffTorque += Math.max(-1800, Math.min(1800, (otherAxleOmega - (w.omega || 0)) * 220.0));
        }

        // True Longitudinal Slip Ratio: kappa = (omega * R - vLong) / max(|vLong|, 1.2)
        const vSurf = (w.omega || 0) * thisRadW;
        const rawKappa = (vSurf - vLong) / Math.max(Math.abs(vLong), 1.2);
        const kappa = Math.max(-1.5, Math.min(1.5, rawKappa));
        w.slipRatio = kappa;

        // Real Pulsing ABS (modulates brake torque rapidly around optimal -0.13 slip peak when ON)
        if (!handbrake && brake > 0.25 && Math.abs(vLong) > 3.0) {
          if (assists.abs) {
            const brakeSlip = -kappa * Math.sign(vLong || 1);
            if (brakeSlip > 0.13) {
              const absMod = Math.max(0.18, 1.0 - (brakeSlip - 0.13) * 4.5);
              brakeTorque *= absMod;
            }
          } else if (Math.abs(w.omega) < Math.abs(vLong / thisRadW) * 0.25 && brakeF > maxLong * 0.85) {
            wheelBrakeLocked = true;
          }
        }

        // Longitudinal Pacejka curve (peaks ~11-13% slip, progressive ~0.83 post-peak so RWD wheelspin is smoky & fun without bogging on keyboard!)
        const longC = 1.38;
        const longB = (w.surface === "race_tarmac" || w.surface === "asphalt") ? 10.5 : 7.5;
        const fLongTire = maxLong * Math.sin(longC * Math.atan(longB * kappa));
        const fRoll = -vLong * rollingDrag * (fN * 0.055);
        fLong = Math.max(-maxLong, Math.min(maxLong, fLongTire + fRoll));

        // Semi-implicit wheel integration (unconditionally stable at standstill — eliminates 60Hz omega oscillation!)
        const curOmega = w.omega || 0;
        const omegaRoll = vLong / Math.max(0.15, thisRadW);
        const dOmegaRoll = curOmega - omegaRoll;
        const tireReactionTorque = fLongTire * thisRadW;
        const slipDen = Math.max(Math.abs(vLong), 1.2);
        const kTire = (Math.abs(dOmegaRoll) > 1e-3)
          ? Math.abs(tireReactionTorque / dOmegaRoll)
          : (maxLong * longC * longB * thisRadW * thisRadW / slipDen);
        const kRollDamp = rollingDrag * 2.2;
        const invI = dt / wheelInertia;
        const implDenom = 1.0 + (kTire + kRollDamp) * invI;
        let nextOmega = (curOmega + (driveTorque + diffTorque) * invI + kTire * invI * omegaRoll) / implDenom;

        if (brakeTorque > 0.1) {
          const maxBrakeDv = brakeTorque * invI;
          if (Math.abs(nextOmega) <= maxBrakeDv) {
            nextOmega = 0;
            if (Math.abs(vLong) > 3.0 && !assists.abs) wheelBrakeLocked = true;
          } else {
            nextOmega -= Math.sign(nextOmega) * maxBrakeDv;
          }
        }
        // Clean standstill deadzone: zero out micro-jitter & phantom wheel spin when parked
        if (Math.abs(vLong) < 0.08 && Math.abs(driveTorque) < 15 && Math.abs(nextOmega) < 0.25) {
          nextOmega = 0;
          fLong = 0;
          w.slipRatio = 0;
        }
        // Cap wheel spin to engine redline when in gear (prevents runaway wheel omega during burnouts)
        if (isDriven && this.gear !== 0 && !launchHeld) {
          const omegaCap = Math.max(Math.abs(vLong / thisRadW) * 1.15, maxEngineOmega * 1.08);
          nextOmega = Math.max(-omegaCap, Math.min(omegaCap, nextOmega));
        }
        w.omega = nextOmega;

        // Real physical slip ratio drives tire smoke, mud roosting, ATTESA E-TS & turbo spool!
        if (isDriven) {
          drivenGroundedCnt++;
          if (this.engineRunning && this.gear !== 0 && !launchHeld && !handbrake && throttle > 0.08 && brake < 0.2) {
            wSlip = Math.min(1.0, Math.max(0, (Math.abs(kappa) - 0.07) * 1.35));
          }
          drivenSlipSum += wSlip;
          if (isRear) { rearSlipSum += wSlip; rearGroundedCnt++; }
        }
      }

      // Phase 3: Tire relaxation length (smooth lateral slip buildup over 0.28-0.42m of tire travel)
      // Phase 1: Scripted rwdThrottleDrift removed — RWD oversteer emerges naturally from load sensitivity & Kamm circle!
      const slipDenom = Math.max(Math.abs(vLong), 1.2);
      const rawSlipAngle = Math.atan2(vLat, slipDenom);
      const relaxRate = Math.max(Math.abs(vLong), 1.5) / relaxLen;
      w.slipAngleState += (rawSlipAngle - w.slipAngleState) * Math.min(1.0, dt * relaxRate);
      const slipAngle = w.slipAngleState;
      const slipLatDrop = (isDriven && wSlip > 0.08 && !isTracked) ? Math.max(0.62, 1.0 - (wSlip - 0.08) * 0.42) : 1.0;
      const lockBindLat = (dryHighGripTurn && isFrontAxle && (axleLocked || isPartTimeLockedCenter))
        ? (axleLocked ? 0.86 : 0.94)
        : 1.0;
      const absLockLat = wheelBrakeLocked ? 0.55 : 1.0;
      const hbDriftScale = ((handbrake && isRear && this.speedKmh > 16 && !isTracked) ? 0.26 : 1.0) * slipLatDrop * lockBindLat * absLockLat;
      // v6.1 + Phase 6: Normalized axle tire grip (data-driven staggered rear tire capacity)
      const frontBite = isFrontAxle ? 1.00 : prof.staggeredRearGrip;
      const wetStiffMult = (isTarmacSurf && isRainyWeather) ? (weatherName === "rain" ? 0.66 : 0.54) : 1.0;
      const baseStiff = isTracked ? 11.5 : ((w.surface === "race_tarmac" ? 8.8 : (w.surface === "asphalt" ? 7.4 : 5.0)) * psiStiffMult * wetStiffMult);
      const cornerStiff = baseStiff * frontBite;

      // Pacejka-style slip-angle lateral force curve (Drift compound uses softer C=1.46 for forgiving progressive breakaway!)
      const pacejkaC = isTracked ? 1.25 : (tCompObj.pacejkaC || 1.62);
      const pacejkaB = Math.max(3.8, Math.min(13.0, cornerStiff * 0.92));
      const maxLat = fN * latMu * (isTracked ? 1.95 : 1.04) * frontBite * hbDriftScale;
      const rawPacejkaLat = -maxLat * Math.sin(pacejkaC * Math.atan(pacejkaB * slipAngle));
      const maxStopLat = (Math.abs(vLat) * (fN / 9.81) / Math.max(dt, 0.004)) * 0.65;
      let fLat = Math.abs(rawPacejkaLat) > maxStopLat ? Math.sign(rawPacejkaLat) * maxStopLat : rawPacejkaLat;

      // Combined Kamm friction circle clamp so RWD oversteer, FWD understeer & trail-braking emerge naturally!
      if (maxLong > 0.01 && maxLat > 0.01) {
        const combined = Math.hypot(fLong / maxLong, fLat / maxLat);
        if (combined > 1.0) {
          const invComb = 1.0 / combined;
          fLong *= invComb;
          fLat *= invComb;
        }
      }

      // Phase 3: Apply tire normal force along true terrain surface normal!
      const fNProj = fN * Math.max(0.35, up.dot(gNorm));
      const fWorld = this._fWorld.copy(gNorm).multiplyScalar(fNProj)
        .addScaledVector(wFwd, fLong)
        .addScaledVector(wRight, fLat);
      totalForce.add(fWorld);

      // Vertical (fNProj) + lateral (fLat) act at suspension/roll-center leverArm;
      // Longitudinal (fLong: braking & acceleration) acts at the tire contact patch (-wheelRad below hub)
      // so braking always pitches the nose FORWARD (dive) and acceleration squats the rear, even on low-CG cars!
      const leverArm = this._tmpV1.copy(rWorld).sub(cogShift);
      const fVertLat = this._tmpV3.copy(gNorm).multiplyScalar(fNProj).addScaledVector(wRight, fLat);
      const wheelTorque = this._tmpV2.crossVectors(leverArm, fVertLat);
      totalTorque.add(wheelTorque);

      const contactDrop = wheelRad * (w.def.radiusScale || 1.0);
      const longLeverArm = this._tmpV1.addScaledVector(gNorm, -contactDrop);
      const fLongVec = this._tmpV3.copy(wFwd).multiplyScalar(fLong);
      wheelTorque.crossVectors(longLeverArm, fLongVec);
      totalTorque.add(wheelTorque);

      // Phase 5: Visual wheel rotation driven directly by real integrated angular velocity w.omega!
      w.spinAngle += (w.omega || 0) * dt;

      // Phase X-1: Shave flat-spot onto tire when locked up at speed (>45 km/h) with ABS off
      if (wheelBrakeLocked && !isTracked && this.speedKmh > 45 && isTarmacSurf) {
        w.flatSpot = Math.min(1.0, (w.flatSpot || 0) + dt * (this.speedKmh / 140) * 0.35);
      } else if (w.flatSpot > 0 && wTireHp >= 99) {
        w.flatSpot = 0; // Freshly repaired/swapped tire clears flat-spot
      }
      // Gentle burnout & drift tire wear (accelerates when tires overheat >110°C; allows several minutes of fun drifting!)
      if (!isTracked && !wBlown && wTireHp > 2) {
        const slipWear = (wSlip > 0.14 ? (wSlip - 0.14) * 0.24 : 0)
          + ((Math.abs(slipAngle) > 0.24 && this.speedKmh > 25) ? Math.min(0.28, (Math.abs(slipAngle) - 0.24) * 0.26) : 0);
        if (slipWear > 0.005) {
          const axleTemp = isFrontAxle ? (this.tireTempF || 35) : (this.tireTempR || 35);
          const overheatWear = axleTemp > 108 ? (1.0 + (axleTemp - 108) * 0.035) : 1.0;
          this._damageTire(i, slipWear * overheatWear * (tCompObj.wearRate || 1.0) * dt, "burnout");
        }
      }
      // Phase X-2: Soft-terrain rutting — wheelspin digs into mud/sand; airing down & crawling smoothly climbs out!
      if ((w.surface === "mud" || w.surface === "sand") && !isTracked) {
        const floatFactor = Math.max(0.25, (psi - 10) / 22) * (mudTiresActive ? 0.55 : 1.0);
        if (wSlip > 0.12) {
          const digRate = (w.surface === "mud" ? 0.16 : 0.11) * wSlip * floatFactor;
          w.sinkDepth = Math.min(0.24, (w.sinkDepth || 0) + digRate * dt);
        } else if (Math.abs(vLong) > 0.6) {
          w.sinkDepth = Math.max(0, (w.sinkDepth || 0) - 0.09 * dt);
        }
      } else {
        w.sinkDepth = Math.max(0, (w.sinkDepth || 0) - 0.35 * dt);
      }

      // Accumulate per-axle tire heat from rolling flex, sliding, wheelspin, and brake lockups (scaled by compound heatRate)!
      const wHeat = ((Math.abs(vLong) * 0.06) + (Math.abs(vLat) * 0.52) + (wSlip * 12.5) + (wheelBrakeLocked ? 14.0 : 0) + ((handbrake && isRear && this.speedKmh > 12) ? 9.0 : 0)) * (tCompObj.heatRate || 1.0);
      if (isFrontAxle) tireHeatInputF += wHeat;
      else tireHeatInputR += wHeat;
    }

    // Update front & rear tire temperatures (cold -> optimal 65-105°C -> overheated greasy >110°C!)
    const isWetWeather = (weatherName === "rain" || weatherName === "storm" || weatherName === "hurricane");
    const ambTireC = (weatherName === "snow" || dominantSurface === "snow" || dominantSurface === "ice") ? 12 : (isWetWeather ? 20 : 30);
    const coolMult = (maxWater > 0.15 ? 4.5 : (isWetWeather ? 1.8 : 1.0)) * (0.045 + Math.min(0.12, this.speedKmh * 0.0007));
    const avgHeatF = tireHeatInputF / Math.max(1, frontWheelCnt);
    const avgHeatR = tireHeatInputR / Math.max(1, rearWheelCnt);
    this.tireTempF = Math.max(ambTireC, Math.min(145, (this.tireTempF || 35) + (avgHeatF * 0.48 - ((this.tireTempF || 35) - ambTireC) * coolMult) * dt));
    this.tireTempR = Math.max(ambTireC, Math.min(145, (this.tireTempR || 35) + (avgHeatR * 0.48 - ((this.tireTempR || 35) - ambTireC) * coolMult) * dt));
    this.tireTemp  = (this.tireTempF + this.tireTempR) * 0.5;

    const rawRearSlip = (rearGroundedCnt > 0 && this.engineRunning && this.gear !== 0 && !launchHeld && throttle > 0.08)
      ? (rearSlipSum / rearGroundedCnt)
      : 0;
    this._rearSlipEst += (rawRearSlip - (this._rearSlipEst || 0)) * Math.min(1, dt * 10.0);

    const rawSlip = (drivenGroundedCnt > 0 && this.engineRunning && this.gear !== 0 && !launchHeld && throttle > 0.08)
      ? (drivenSlipSum / drivenGroundedCnt)
      : 0;
    this.wheelSlipRatio += (rawSlip - this.wheelSlipRatio) * Math.min(1, dt * (rawSlip > this.wheelSlipRatio ? 7.5 : 5.5));
    if (this.wheelSlipRatio < 0.001) this.wheelSlipRatio = 0;

    this.currentSurface = dominantSurface;
    const latDrift = (groundedWheels > 0 && this.speedKmh > 14)
      ? Math.min(1.0, Math.max(0, (Math.abs(latSpeed) - 1.4) / 6.5))
      : 0;
    const targetDrift = Math.min(1.0, Math.max(latDrift, this.wheelSlipRatio * 0.85));
    this.driftIntensity += (targetDrift - this.driftIntensity) * Math.min(1, dt * 8.0);

    this.inWaterDepth = maxWater;
    const speedSq = this.vel.lengthSq();
    if (speedSq > 0.01) {
      const aeroTrim = (typeof tun.aeroTrim === "number" && Number.isFinite(tun.aeroTrim)) ? Math.max(0.50, Math.min(1.50, tun.aeroTrim)) : 1.0;
      const baseAeroCl = (typeof spec.aeroDownforceCl === "number") ? spec.aeroDownforceCl : 0.06;
      const wingDragMult = (baseAeroCl >= 0.15) ? (1.0 + (aeroTrim - 1.0) * 0.24) : 1.0;
      const aeroCd = prof.aeroCd * wingDragMult;
      const frontalArea = spec.bodyWidth * spec.bodyHeight;
      // Phase 1: Real aerodynamic drag F_drag = 0.5 * rho (1.225) * Cd * A * v^2
      const airDrag = 0.6125 * aeroCd * frontalArea;
      const waterDrag = maxWater > 0.1 ? (maxWater * (spec.isTracked ? 185 : 480)) : 0;
      const spd = Math.sqrt(speedSq);
      const dragMag = -(airDrag * speedSq + waterDrag * spd);
      totalForce.addScaledVector(this.vel, dragMag / spd);

      // REALISTIC AERODYNAMIC DOWNFORCE: F_down = 0.5 * rho * Cl * A * v_fwd^2 + real front/rear wing pitch balance!
      const fwdAirSpd = Math.max(0, this.vel.dot(forward));
      if (fwdAirSpd > 8.0 && !isTracked) {
        // Phase X-3: Ground-Effect Ride-Height Sensitivity (closer to tarmac = stronger diffuser suction; airborne/lifted stalls!)
        let groundEffectMult = 1.0;
        if (baseAeroCl >= 0.15) {
          let avgComp = 0;
          for (let wi = 0; wi < this.wheels.length; wi++) avgComp += this.wheels[wi].compression;
          avgComp /= Math.max(1, this.wheels.length);
          const rideClearancePenalty = Math.max(-0.12, Math.min(0.28, liftHeight));
          groundEffectMult = (groundedWheels >= 2)
            ? Math.max(0.65, Math.min(1.18, 1.02 + (avgComp / Math.max(0.1, effectiveMaxTravel)) * 0.16 - rideClearancePenalty * 1.15))
            : 0.58;
        }
        // Active airbrake boost on high-aero cars under heavy braking > 120 km/h
        const activeAirbrake = (isSportTrack && baseAeroCl >= 0.15 && brake > 0.5 && this.speedKmh > 120) ? 1.22 : 1.0;
        const aeroCl = baseAeroCl * (baseAeroCl >= 0.15 ? aeroTrim : 1.0) * groundEffectMult * activeAirbrake;
        // 0.5 * 1.225 kg/m^3 * Cl * A * v^2, capped at 0.95 * vehicle weight so suspension never collapses at 350+ km/h
        const rawDownN = 0.6125 * aeroCl * frontalArea * (fwdAirSpd * fwdAirSpd);
        const downforceN = Math.min(mass * 9.81 * 0.95, rawDownN);
        totalForce.addScaledVector(up, -downforceN);
        // Real front/rear aero balance: rear wing plants the tail harder than the nose at high speed (extra rear bias under airbrake)!
        const aeroRearBias = ((typeof spec.aeroRearBias === "number") ? spec.aeroRearBias : 0.55) + (activeAirbrake > 1.0 ? 0.08 : 0);
        const copZ = (0.50 - aeroRearBias) * wheelbase * 0.42;
        totalTorque.addScaledVector(right, downforceN * copZ);
        // Subtle high-speed roll damping for low-slung aero sports cars
        if (isSportTrack && groundedWheels >= 2) {
          const rollRate = this.angVel.dot(forward);
          totalTorque.addScaledVector(forward, -rollRate * mass * (0.38 + Math.min(0.55, fwdAirSpd * 0.007)));
        }
      }
    }

    // AMPHIBIOUS BUOYANCY & WATER-JET THRUST (BTR-80 8x8 floats & swims across Great Krasnaya River!)
    if (spec.amphibious && maxWater > 0.45 && topWaterY > -5000) {
      const floatTargetY = topWaterY - 0.12;
      const submerge = floatTargetY - this.pos.y;
      if (submerge > -0.35) {
        // Strong upward Archimedes buoyancy + vertical wave damping
        const buoyF = Math.max(0, (submerge + 0.35) * mass * 22.0) - this.vel.y * mass * 3.2;
        totalForce.y += buoyF;
        // Self-righting hull stability in water
        const tiltAxis = this._tmpV1.crossVectors(up, this._upAxis);
        totalTorque.addScaledVector(tiltAxis, mass * 16.0);
        // Twin Rear Water-Jet Propulsion + Rudder Steering!
        if (this.engineRunning) {
          const jetDir = this.gear === -1 ? -1 : 1;
          const jetThrust = throttle * mass * 6.8 * jetDir;
          totalForce.addScaledVector(forward, jetThrust);
          totalTorque.y += input.steer * mass * 7.5;
        }
        // Smooth hydrodynamic water drag
        totalForce.x -= this.vel.x * mass * 0.85;
        totalForce.z -= this.vel.z * mass * 0.85;
      }
    } else {
      const stw = vs.stowedUpgrades || {};
      const t72SnorkelAdd = (spec.isTracked && upg.t72Snorkel && !stw.t72Snorkel) ? 7.50 : 0;
      const intakeH = spec.intakeHeight + liftHeight + ((upg.snorkel && !stw.snorkel) ? 1.15 : 0) + t72SnorkelAdd + (upgMods ? upgMods.intakeHeightAdd : 0);
      if (maxWater > intakeH && this.engineRunning && !this.hydrolocked) {
        this.hydrolocked = true; this.engineRunning = false;
        this._wearPart("headGasket", 20);
        this._wearPart("pistons", 15);
        this.emit("hydrolock", { depth: maxWater, intakeH });
      }
    }

    if (this.winch.active) {
      let anchor = this.winch.anchorPos;
      if (this.winch.targetPeerId && remotePlayersMap && remotePlayersMap.has(this.winch.targetPeerId)) {
        const rp = remotePlayersMap.get(this.winch.targetPeerId);
        if (anchor && typeof anchor.set === "function") {
          anchor.set(rp.gx, rp.gy + 0.8, rp.gz);
        } else {
          anchor = new THREE.Vector3(rp.gx, rp.gy + 0.8, rp.gz);
          this.winch.anchorPos = anchor;
        }
      }
      if (anchor) {
        const localAtt = this.winch.localAttach || this._tmpV3.set(0, 0.6, spec.bodyLen * 0.5);
        const winchOrigin = this._tmpV1.copy(localAtt).applyQuaternion(this.quat).add(this.pos);
        const diff = this._tmpV2.copy(anchor).sub(winchOrigin);
        const dist = diff.length();
        const maxReach = upg.hdWinch ? 120 : 55;
        if (dist > maxReach + 12) {
          this.winch.active = false;
          this.winch.targetPeerId = null;
          if (window.__GAME__ && window.__GAME__.network && window.__GAME__.network.send) {
            window.__GAME__.network.send({ type: "winch_update", active: false });
          }
          this.emit("toast", "Winch cable snapped (overstretched)!");
        } else {
          if (this.winch.reeling < 0) this.winch.length = Math.max(2.2, this.winch.length - (upg.hdWinch ? 28.0 : 18.0) * dt);
          else if (this.winch.reeling > 0) this.winch.length = Math.min(maxReach, this.winch.length + 14.0 * dt);
          const isComradeWinch = !!this.winch.targetPeerId;
          if (isComradeWinch) {
            // SMART COMRADE RECOVERY: Reeling [T] pulls your COMRADE toward YOU!
            if (this.winch.reeling < 0 || dist > this.winch.length + 0.6) {
              const pullForce = upg.hdWinch ? 52.0 : 35.0;
              this.emit("winch_pull_peer", {
                targetPeerId: this.winch.targetPeerId,
                px: this.pos.x, py: this.pos.y + 0.8, pz: this.pos.z,
                strength: pullForce * dt
              });
              if (!handbrake && this.speedKmh < 8) {
                this.vel.x *= Math.max(0.5, 1.0 - dt * 5.0);
                this.vel.z *= Math.max(0.5, 1.0 - dt * 5.0);
              } else if (!handbrake && dist > this.winch.length && dist > 0.001) {
                const gentleMag = Math.min(6500, (dist - this.winch.length) * 2400);
                totalForce.addScaledVector(diff, gentleMag / dist);
              }
            }
          } else if (dist > this.winch.length && dist > 0.001) {
            const stretch = dist - this.winch.length;
            const pullStrength = upg.hdWinch ? 180000 : 98000;
            const fMag = Math.min(pullStrength, stretch * 36000 + (this.winch.reeling < 0 ? pullStrength * 0.80 : 0));
            const fWinch = this._tmpV3.copy(diff).multiplyScalar(fMag / dist);
            totalForce.add(fWinch);
            const wArm = this._tmpV1.sub(this.pos);
            const wTrq = this._tmpV2.crossVectors(wArm, fWinch);
            totalTorque.addScaledVector(wTrq, 0.82);
          }
        }
      }
    }

    const prevVel = this._prevVel.copy(this.vel);
    this.vel.addScaledVector(totalForce, dt / mass);

    // TRUE MECHANICAL HANDBRAKE STATIC HOLD (Stops coasting dead on hills & flats!)
    if (handbrake && groundedWheels >= 2) {
      const horizSpd = Math.hypot(this.vel.x, this.vel.z);
      if (horizSpd < 2.8 && throttle < 0.08) {
        const holdDamp = Math.exp(-18.0 * dt);
        this.vel.x *= holdDamp;
        this.vel.z *= holdDamp;
        if (horizSpd < 0.30) {
          this.vel.x = 0;
          this.vel.z = 0;
          this.angVel.y *= 0.5;
        }
      } else if (horizSpd >= 2.8 && throttle < 0.08) {
        // Extra crisp handbrake deceleration above 2.8 m/s
        const decel = Math.max(0, 1.0 - (4.8 * dt) / horizSpd);
        this.vel.x *= decel;
        this.vel.z *= decel;
      }
    }

    const invQuat = this._invQuat.copy(this.quat).invert();
    const localTorque = this._tmpV1.copy(totalTorque).applyQuaternion(invQuat);
    const worldAngAccel = this._tmpV2.set(localTorque.x / Ix, localTorque.y / Iy, localTorque.z / Iz).applyQuaternion(this.quat);
    // REAL TRACKED TANK NEUTRAL-PIVOT SKID-STEERING (Rotate cleanly in place or at low speed!)
    if (spec.isTracked && groundedWheels >= 4 && this.engineRunning && Math.abs(input.steer || 0) > 0.05) {
      const steerIn = input.steer;
      const pivotRate = Math.abs(fwdSpeed) < 3.5 ? 1.05 : (0.85 / (1.0 + Math.abs(fwdSpeed) * 0.06));
      const targetYaw = steerIn * (fwdSpeed < -0.5 ? -pivotRate : pivotRate);
      this.angVel.y += (targetYaw - this.angVel.y) * Math.min(1, dt * 5.2);
      // Spin opposite tracks in opposite directions during neutral pivot!
      if (Math.abs(fwdSpeed) < 2.2) {
        for (let i = 0; i < this.wheels.length; i++) {
          const w = this.wheels[i];
          w.spinAngle += (w.def.x < 0 ? -steerIn : steerIn) * 3.8 * dt;
        }
      }
    }

    // Phase 1: Removed artificial turn-in yaw-brake & scripted AWD yaw lerp — Pacejka tires & real torque-split govern yaw!
    if (groundedWheels >= 2 && Math.abs(fwdSpeed) > 2.0) {
      const steerInput = input.steer || 0;
      const isStraight = Math.abs(steerInput) < 0.05 && !handbrake;
      const slideFrac = Math.min(1.0, Math.max(0, (Math.abs(latSpeed) - 1.2) / 2.6));
      const driftFreedom = 1.0 - slideFrac;
      if (isStraight && driftFreedom > 0.1) {
        // Subtle straight-line castor tracking when hands are off the wheel
        const gyroK = (isAllWheel ? 1.1 : 0.75) * driftFreedom;
        this.angVel.y *= Math.exp(-gyroK * dt);
      }
    }

    if (!this.angVel || !this.angVel.addScaledVector) this.angVel = new THREE.Vector3(0, 0, 0);
    this.angVel.addScaledVector(worldAngAccel, dt);
    this.lastGroundedWheels = groundedWheels;
    if (groundedWheels > 0) {
      vs.odometerM = (vs.odometerM || 0) + Math.abs(fwdSpeed) * dt;
      const rpDamp = Math.exp(-3.6 * dt);
      // Optional ESC stabilization from Options menu (OFF by default so drifting stays unrestricted!)
      if (assists.esc && !isTracked && !handbrake && groundedWheels >= 3 && Math.abs(latSpeed) > 1.8 && this.speedKmh > 20) {
        this.angVel.y *= Math.exp(-3.8 * dt);
        this.vel.addScaledVector(right, -latSpeed * 1.15 * dt);
      }
      // v6.1: Light physical yaw damping — planted high-speed transitions without sluggish turn-in!
      const baseYawDamp = isTracked ? 1.85 : (isAttesaAwd ? 0.44 : (isAllWheel ? 0.55 : (isRWDOnly ? 0.42 : 0.48)));
      const yawDamp = Math.exp(-baseYawDamp * dt);
      this.angVel.x *= rpDamp; this.angVel.y *= yawDamp; this.angVel.z *= rpDamp;
    } else {
      this.angVel.multiplyScalar(Math.exp(-0.9 * dt));
    }
    if (this.angVel.length() > 5.5) this.angVel.setLength(5.5);

    const stepDist = this.vel.length() * dt;
    this.distanceMetersFrame += stepDist;
    this.pos.addScaledVector(this.vel, dt);

    const angSpeed = this.angVel.length();
    if (angSpeed > 0.0001) {
      const axis = this._tmpV1.copy(this.angVel).divideScalar(angSpeed);
      this._dq.setFromAxisAngle(axis, angSpeed * dt);
      this.quat.premultiply(this._dq).normalize();
    }

    // 0. FORTIFIED BASE WALL COLLISIONS (Buttons' Mesa Perimeter Blast Walls!)
    if (world.staticColliders && world.staticColliders.length > 0) {
      const vehRadW = Math.max(spec.bodyWidth, spec.bodyLen * 0.44) * 0.52;
      const wCols = world.staticColliders;
      for (let wi = 0; wi < wCols.length; wi++) {
        const c = wCols[wi];
        const dx = this.pos.x - c.x, dz = this.pos.z - c.z;
        const sumR = vehRadW + c.r;
        if (Math.abs(dx) > sumR || Math.abs(dz) > sumR) continue;
        const d2 = dx * dx + dz * dz;
        if (d2 >= sumR * sumR || d2 < 0.0001) continue;
        if (this.pos.y > c.y + c.h + 0.5 || this.pos.y < c.y - 2.0) continue;
        const d = Math.sqrt(d2);
        const nx = dx / d, nz = dz / d;
        const overlap = sumR - d;
        this.pos.x += nx * overlap;
        this.pos.z += nz * overlap;
        const vDotN = this.vel.x * nx + this.vel.z * nz;
        if (vDotN < 0) {
          this.vel.x -= nx * vDotN * 1.32;
          this.vel.z -= nz * vDotN * 1.32;
          if (-vDotN > 4.5) this.emit("impact", { speed: -vDotN, surface: "rock" });
        }
      }
    }

    // 1. DESTRUCTIBLE TREES & HEAVY HIGH-SPEED BOULDER COLLISIONS!
    if (world.activeColliders && world.activeColliders.length > 0) {
      const vehRad = Math.max(spec.bodyWidth, spec.bodyLen * 0.44) * 0.52;
      const cols = world.activeColliders;
      for (let ci = 0; ci < cols.length; ci++) {
        const c = cols[ci];
        if (c.broken) continue;
        const dx = this.pos.x - c.x;
        const dz = this.pos.z - c.z;
        const sumR = vehRad + c.r;
        if (Math.abs(dx) > sumR || Math.abs(dz) > sumR) continue;
        const d2 = dx * dx + dz * dz;
        if (d2 >= sumR * sumR || d2 < 0.0001) continue;
        if (this.pos.y > c.y + c.h + 0.45) continue;

        const d = Math.sqrt(d2);
        const nx = dx / d, nz = dz / d;
        const vDotN = this.vel.x * nx + this.vel.z * nz;
        const impactSpd = vDotN < 0 ? -vDotN : 0;
        const tankArmor = prof.treeArmorMult;
        const bullShield = ((upg.bullbar && !(vs.stowedUpgrades && vs.stowedUpgrades.bullbar)) ? 0.35 : 1.0) * tankArmor;

        // DESTRUCTIBLE TREES: Tanks crush straight through trees at 16 km/h with near-zero damage!
        const smashSpd = spec.isTracked ? 4.5 : ((mass > 2500 || (upg.bullbar && !(vs.stowedUpgrades && vs.stowedUpgrades.bullbar))) ? 8.2 : 13.0);
        if (c.kind === "tree" && impactSpd >= smashSpd) {
          c.broken = true;
          this.vel.x *= spec.isTracked ? 0.94 : 0.80;
          this.vel.z *= spec.isTracked ? 0.94 : 0.80;
          const treeDmg = Math.min(18, impactSpd * 0.72 * bullShield);
          this._applyDirectionalImpactDamage(treeDmg, -nx, -nz, {
            radMult: spec.isTracked ? 0.15 : 0.45,
            icMult: spec.isTracked ? 0.15 : 0.30,
            lightMult: 1.4,
            rearMult: spec.isTracked ? 0.15 : 0.45
          });
          hlth.body = Math.max(0, hlth.body - treeDmg * 0.65);
          this.emit("tree_break", { treeId: c.id, x: c.x, y: c.y, z: c.z, dirX: this.vel.x, dirZ: this.vel.z });
          this.emit("impact", Math.min(0.95, impactSpd / 16));
          this.emit("crash_burst", { x: c.x, y: c.y + 0.9, z: c.z, strength: 1.0, surface: "gravel" });
          continue;
        }

        // Solid bounce off boulders OR slow-speed tree impacts
        const pen = sumR - d;
        this.pos.x += nx * pen;
        this.pos.z += nz * pen;

        if (vDotN < 0) {
          const bounce = 1.40;
          this.vel.x -= bounce * vDotN * nx;
          this.vel.z -= bounce * vDotN * nz;
          this.vel.x *= 0.70;
          this.vel.z *= 0.70;

          const sideSign = (forward.x * nz - forward.z * nx);
          this.angVel.y += sideSign * Math.min(4.2, impactSpd * 0.25);

          if (impactSpd > 3.2 && this.treeHitCooldown <= 0) {
            this.treeHitCooldown = 0.45;
            const isRock = (c.kind === "rock");
            // High-speed boulder impacts deal REAL directional damage to the impacted end of the vehicle!
            const hitDmg = Math.min(42, (impactSpd - 2.2) * (isRock ? 2.15 : 1.45) * bullShield);
            const hitZone = this._applyDirectionalImpactDamage(hitDmg, -nx, -nz, {
              radMult: 0.75,
              icMult: 0.55,
              lightMult: spec.isTracked ? 0.45 : 1.6,
              allowTrackedLights: impactSpd > 14.0,
              rearMult: 0.65,
              shockMult: impactSpd > 10.5 ? 0.55 : 0
            });
            if (impactSpd > 8.5 && (hitZone === "front" || impactSpd > 13.5)) {
              const prevGl = hlth.glass !== undefined ? hlth.glass : 100;
              hlth.glass = Math.max(0, prevGl - hitDmg * (hitZone === "front" ? 1.45 : 0.65));
              if (!this.spec.isTracked && prevGl >= 55 && hlth.glass < 55) this.emit("toast", "💥 WINDSHIELD CRACKED ON IMPACT!");
            }
            if (impactSpd > 10.5) {
              if (hitZone !== "rear") {
                this._wearPart("tieRods", hitDmg * (spec.isTracked ? 0.25 : 0.65));
                if (isRock && !spec.isTracked && Math.random() < 0.45 * bullShield) {
                  hlth.tieRodBias = Math.max(-0.18, Math.min(0.18, hlth.tieRodBias + (Math.random() - 0.5) * 0.08));
                }
              }
              if (isRock && impactSpd > 13.5 && this.wheels.length > 0) {
                const hitCorner = hitZone === "rear"
                  ? (sideSign >= 0 ? Math.max(0, this.wheels.length - 1) : Math.max(0, this.wheels.length - 2))
                  : (sideSign >= 0 ? 1 : 0);
                this._damageTire(Math.min(this.wheels.length - 1, hitCorner), hitDmg * 2.2, "boulder");
              }
            }
            hlth.body = Math.max(0, hlth.body - hitDmg * 0.95);
            this.emit("impact", Math.min(1.0, impactSpd / 16));
            if (this.tutorialSensitiveDmg && impactSpd > 2.8 && !this._bridgeIntro && this.pos && this.pos.x > 540) { this._wearPart(hitZone === "rear" ? "exhaustManifold" : "radiator", 16); this.emit("tutorial_first_dmg"); }
            this.emit("crash_burst", { x: c.x, y: c.y + 0.6, z: c.z, strength: Math.min(1.5, impactSpd / 11), surface: isRock ? "rock" : "gravel" });
            if (impactSpd > 10.0 && !spec.isTracked) {
              const zoneLbl = hitZone === "rear" ? "rear-end" : (hitZone === "side" ? "side" : "front-end");
              this.emit("toast", isRock ? `BRUTAL BOULDER SLAM (-${Math.round(hitDmg)}% ${zoneLbl})!` : "THUD! Hit a tree — hit it >48 km/h to smash through!");
            }
          }
        }
      }
    }

    // 1B. BREAKABLE ROADSIDE FENCES & GUARDRAILS (v15.1.8 Exact Thin OBB Hitbox!)
    if (world.activeFences && world.activeFences.length > 0) {
      const fVehRad = spec.bodyWidth * 0.44;
      const fList = world.activeFences;
      for (let fi = 0; fi < fList.length; fi++) {
        const fn = fList[fi];
        if (fn.broken) continue;
        const dx = this.pos.x - fn.x, dz = this.pos.z - fn.z;
        const broad = fVehRad + (fn.halfLen || 2.65) + 0.5;
        if (Math.abs(dx) > broad || Math.abs(dz) > broad) continue;
        if (Math.abs(this.pos.y - fn.y) > 2.2) continue;

        // Transform vehicle offset into fence's local (along-rail, perpendicular) coordinates!
        const ux = fn.ux !== undefined ? fn.ux : 1;
        const uz = fn.uz !== undefined ? fn.uz : 0;
        const hLen = fn.halfLen || 2.65;
        const hThk = fn.halfThick || 0.16;
        const along = dx * ux + dz * uz;
        const perp  = -dx * uz + dz * ux;
        const clA = Math.max(-hLen, Math.min(hLen, along));
        const clP = Math.max(-hThk, Math.min(hThk, perp));
        const offA = along - clA, offP = perp - clP;
        const d2 = offA * offA + offP * offP;
        if (d2 >= fVehRad * fVehRad) continue;

        const curSpd = Math.hypot(this.vel.x, this.vel.z);
        if (curSpd > 2.8) {
          // SMASH straight through the wooden ranch fence or metal guardrail!
          fn.broken = true;
          const dragKeep = fn.isMetal ? 0.88 : 0.94;
          this.vel.x *= dragKeep;
          this.vel.z *= dragKeep;
          const fDmg = (fn.isMetal ? 3.5 : 1.2) * ((upg.bullbar && !(vs.stowedUpgrades && vs.stowedUpgrades.bullbar)) ? 0.25 : 1.0);
          hlth.body = Math.max(0, hlth.body - fDmg);
          this.emit("fence_break", { fenceId: fn.id, isMetal: fn.isMetal, x: fn.x, y: fn.y, z: fn.z, dirX: this.vel.x, dirZ: this.vel.z });
          this.emit("crash_burst", { x: fn.x, y: fn.y + 0.7, z: fn.z, strength: 0.45, surface: "gravel" });
        } else {
          // Gentle slow bump pushes car cleanly off the thin rail normal!
          const d = Math.sqrt(d2);
          let nxW = -uz * (perp >= 0 ? 1 : -1), nzW = ux * (perp >= 0 ? 1 : -1);
          if (d > 0.001) {
            const locNx = offA / d, locNp = offP / d;
            nxW = locNx * ux - locNp * uz;
            nzW = locNx * uz + locNp * ux;
          }
          const pen = Math.max(0.05, (fVehRad - d) * 0.55);
          this.pos.x += nxW * pen;
          this.pos.z += nzW * pen;
          this.vel.x *= 0.65; this.vel.z *= 0.65;
        }
      }
    }

    // 1B. v15.4.3 SOLID CLOSED SHIP RAMP & CARGO BULWARK COLLISIONS!
    if (world.boatsRef && world.boatsRef.resolveDeckWallCollisions) {
      const dHit = world.boatsRef.resolveDeckWallCollisions(this);
      if (dHit && dHit.hitWall && this.lastImpactFx <= 0) {
        this.lastImpactFx = 0.45;
        this._hitClosedRampFlag = !!dHit.hitRamp;
      }
    }

    // 1C. v15.0.1 SOLID BUILDING, HOUSE, SKYSCRAPER, PORT & REACTOR COLLISIONS!
    const bList = world.getNearbyBuildingColliders
      ? world.getNearbyBuildingColliders(this.pos.x, this.pos.z)
      : world.buildingColliders;
    if (bList && bList.length > 0) {
      const bRad = Math.max(spec.bodyWidth, spec.bodyLen * 0.45) * 0.50;
      const tankArmB = prof.buildingArmorMult;
      for (let bi = 0; bi < bList.length; bi++) {
        const b = bList[bi];
        if (this.pos.x + bRad < b.minX || this.pos.x - bRad > b.maxX) continue;
        if (this.pos.z + bRad < b.minZ || this.pos.z - bRad > b.maxZ) continue;
        if (this.pos.y + 1.8 < b.yMin || this.pos.y > b.yMax) continue;

        const cx = Math.max(b.minX, Math.min(this.pos.x, b.maxX));
        const cz = Math.max(b.minZ, Math.min(this.pos.z, b.maxZ));
        const dx = this.pos.x - cx;
        const dz = this.pos.z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 >= bRad * bRad) continue;

        let nx = 0, nz = 1, pen = 0;
        if (d2 > 0.0001) {
          const d = Math.sqrt(d2);
          nx = dx / d; nz = dz / d;
          pen = bRad - d;
        } else {
          const dl = Math.abs(this.pos.x - b.minX), dr = Math.abs(b.maxX - this.pos.x);
          const df = Math.abs(this.pos.z - b.minZ), db = Math.abs(b.maxZ - this.pos.z);
          const m = Math.min(dl, dr, df, db);
          if (m === dl) { nx = -1; nz = 0; pen = dl + bRad; }
          else if (m === dr) { nx = 1; nz = 0; pen = dr + bRad; }
          else if (m === df) { nx = 0; nz = -1; pen = df + bRad; }
          else { nx = 0; nz = 1; pen = db + bRad; }
        }

        this.pos.x += nx * (pen + 0.02);
        this.pos.z += nz * (pen + 0.02);
        const vDotN = this.vel.x * nx + this.vel.z * nz;
        if (vDotN < 0) {
          const impactSpd = -vDotN;
          this.vel.x -= 1.32 * vDotN * nx;
          this.vel.z -= 1.32 * vDotN * nz;
          this.vel.x *= 0.72;
          this.vel.z *= 0.72;
          if (impactSpd > 2.2 && this.treeHitCooldown <= 0) {
            this.treeHitCooldown = 0.35;
            const bDmg = Math.min(36, Math.max(2.0, (impactSpd - 1.8) * 1.85) * ((upg.bullbar && !(vs.stowedUpgrades && vs.stowedUpgrades.bullbar)) ? 0.45 : 1.0) * tankArmB);
            hlth.body = Math.max(0, hlth.body - bDmg * 0.85);
            this._applyDirectionalImpactDamage(bDmg, -nx, -nz, {
              radMult: 0.55,
              icMult: 0.30,
              lightMult: 1.4,
              rearMult: 0.55,
              shockMult: impactSpd > 9.0 ? 0.40 : 0
            });
            this.emit("impact", Math.min(1.0, Math.max(0.28, impactSpd / 13)));
            this.emit("crash_burst", { x: cx, y: this.pos.y + 0.85, z: cz, strength: Math.min(1.65, Math.max(0.55, impactSpd / 10)), surface: "rock" });
          }
        }
      }
    }

    // 2. MULTIPLAYER CAR-TO-CAR & ARMORED VEHICLE RAMMING COLLISIONS!
    if (remotePlayersMap && remotePlayersMap.size > 0) {
      const myRad = Math.max(spec.bodyWidth, spec.bodyLen * 0.56) * 0.50;
      const myTier = this.getArmorTier(spec);
      for (const rp of remotePlayersMap.values()) {
        if (!rp || rp.onFoot) continue;
        const rSpec = KK.VEHICLES[rp.vehicleId] || KK.VEHICLES.uaz452;
        const otherRad = Math.max(rSpec.bodyWidth, rSpec.bodyLen * 0.56) * 0.50;
        const dx = this.pos.x - rp.gx;
        const dy = this.pos.y - rp.gy;
        const dz = this.pos.z - rp.gz;
        const sumR = myRad + otherRad;
        if (Math.abs(dx) > sumR || Math.abs(dz) > sumR || Math.abs(dy) > 2.8) continue;
        const d2 = dx * dx + dz * dz;
        if (d2 >= sumR * sumR || d2 < 0.001) continue;

        const d = Math.sqrt(d2);
        const nx = dx / d, nz = dz / d;
        const pen = sumR - d;
        const otherTier = this.getArmorTier(rSpec);
        const otherMass = rSpec.massKg || 2000;
        const totalM = mass + otherMass;
        const myShare = otherMass / totalM;
        const otherShare = mass / totalM;
        const isArmoredClash = (myTier >= 2 || otherTier >= 2);
        const penShare = isArmoredClash ? Math.max(0.10, Math.min(0.92, myShare * 1.12)) : 0.55;
        this.pos.x += nx * pen * penShare;
        this.pos.z += nz * pen * penShare;

        const rvx = rp.vx || 0, rvz = rp.vz || 0;
        const relVx = this.vel.x - rvx;
        const relVz = this.vel.z - rvz;
        const relDotN = relVx * nx + relVz * nz;
        const tx = -nz, tz = nx;
        const relDotT = relVx * tx + relVz * tz;

        // Continuous metallic grind sparks when armored hulls rub together at speed
        if (isArmoredClash && Math.abs(relDotT) > 4.2 && this.lastImpactFx <= 0) {
          this.lastImpactFx = 0.14;
          const midX = (this.pos.x + rp.gx) * 0.5;
          const midZ = (this.pos.z + rp.gz) * 0.5;
          this.emit("rim_spark", { x: midX, y: this.pos.y + 0.85, z: midZ });
          this.emit("rim_spark", { x: midX + tx * 0.35, y: this.pos.y + 0.65, z: midZ + tz * 0.35 });
        }

        if (relDotN < 0) {
          const impactMag = -relDotN;
          const sideSpin = (forward.x * nz - forward.z * nx);
          const dotFwdN = forward.x * nx + forward.z * nz;
          const rightDotN = right.x * nx + right.z * nz;
          const sideHitFactor = 1.0 - Math.abs(dotFwdN);

          let e = 1.38;
          let localImpulseMult = 1.0;
          let remoteShoveMult = 1.15;
          let localHop = Math.min(4.5, impactMag * 0.14 * myShare);
          let remoteHop = Math.min(6.5, impactMag * 0.22 * otherShare);
          let localYawKick = sideSpin * Math.min(4.5, impactMag * 0.24);
          let remoteYawKick = -sideSpin * Math.min(5.0, impactMag * 0.30);

          if (myTier >= 2 && otherTier === 1) {
            // Tank/APC plowing through a light civilian car: low restitution, minimal recoil, violent shove to lighter car!
            e = 1.08;
            localImpulseMult = (myTier === 3) ? 0.85 : 0.95;
            remoteShoveMult = (myTier === 3) ? 1.55 : 1.35;
            localHop = Math.min(myTier === 3 ? 0.55 : 1.1, impactMag * 0.03 * myShare);
            remoteHop = Math.min(7.5, impactMag * 0.30 * otherShare);
            localYawKick = sideSpin * Math.min(1.1, impactMag * 0.07 * Math.max(0.25, myShare * 2.0));
            remoteYawKick = -sideSpin * Math.min(7.2, impactMag * 0.46 * Math.max(0.6, otherShare));
          } else if (myTier === 1 && otherTier >= 2) {
            // Light civilian car hit by or slamming into a Tank/APC: violent crunch & spin!
            e = 1.08;
            localImpulseMult = (otherTier === 3) ? 1.24 : 1.14;
            remoteShoveMult = 0.90;
            localHop = Math.min(6.2, impactMag * 0.25 * myShare);
            remoteHop = Math.min(0.8, impactMag * 0.04 * otherShare);
            localYawKick = sideSpin * Math.min(6.4, impactMag * 0.40);
            remoteYawKick = -sideSpin * Math.min(1.4, impactMag * 0.10 * Math.max(0.2, otherShare));
          } else if (myTier >= 2 && otherTier >= 2) {
            // Tank vs Tank / Armored vs Armored: realistic heavy low-bounce metallic grind & mass-weighted momentum!
            e = 1.12;
            localImpulseMult = 1.0;
            remoteShoveMult = 1.02;
            localHop = Math.min(1.4, impactMag * 0.045 * myShare);
            remoteHop = Math.min(1.4, impactMag * 0.045 * otherShare);
            // Tangential metallic grind damping
            const scrapeImp = Math.sign(relDotT) * Math.min(Math.abs(relDotT) * 0.28, impactMag * 0.22) * myShare;
            this.vel.x -= tx * scrapeImp;
            this.vel.z -= tz * scrapeImp;
            const glanceYaw = (sideSpin * Math.min(2.6, impactMag * 0.16) + Math.max(-1.6, Math.min(1.6, relDotT * 0.08))) * Math.max(0.35, myShare * 1.45);
            localYawKick = glanceYaw;
            remoteYawKick = -sideSpin * Math.min(2.8, impactMag * 0.18) * Math.max(0.35, otherShare * 1.45);
          }

          this.vel.x += nx * impactMag * e * myShare * localImpulseMult;
          this.vel.z += nz * impactMag * e * myShare * localImpulseMult;
          this.vel.y += localHop;
          this.angVel.y += localYawKick;

          if (impactMag > 2.2 && this.carHitCooldown <= 0) {
            this.carHitCooldown = 0.28;
            const bullShield = (upg.bullbar && !(vs.stowedUpgrades && vs.stowedUpgrades.bullbar)) ? 0.35 : 1.0;
            const midX = (this.pos.x + rp.gx) * 0.5;
            const midY = this.pos.y + 0.85;
            const midZ = (this.pos.z + rp.gz) * 0.5;

            if (myTier >= 2 && otherTier === 1) {
              // Armored rig vs civilian car: tiny armor scratch (* 0.08 for Heavy MBT)
              const scratchScale = (myTier === 3) ? 0.08 : 0.14;
              const dmg = Math.min(8, impactMag * 0.9 * scratchScale * bullShield);
              hlth.body = Math.max(0, hlth.body - dmg);
              this._applyDirectionalImpactDamage(dmg, -nx, -nz, {
                radMult: 0.12, icMult: 0, lightMult: impactMag > 12.0 ? 0.8 : 0, rearMult: 0.12
              });
            } else if (myTier === 1 && otherTier >= 2) {
              // Light civilian car crunched by Tank/APC: heavy directional damage!
              const dmg = Math.min(44, impactMag * (otherTier === 3 ? 2.35 : 1.75) * bullShield);
              hlth.body = Math.max(0, hlth.body - dmg);
              const carZone = this._applyDirectionalImpactDamage(dmg, -nx, -nz, {
                radMult: 0.55, icMult: 0.35, lightMult: 2.0, rearMult: 0.65, shockMult: 0.45
              });
              if (impactMag > 8.0 && (carZone === "front" || impactMag > 13.0)) {
                const prevGlR = hlth.glass !== undefined ? hlth.glass : 100;
                hlth.glass = Math.max(0, prevGlR - dmg * (carZone === "front" ? 0.95 : 0.45));
                if (!this.spec.isTracked && prevGlR >= 55 && hlth.glass < 55) this.emit("toast", "💥 WINDSHIELD SHATTERED BY ARMORED COLLISION!");
              }
              if (impactMag > 6.5 && this.wheels.length > 0) {
                const isFrontImpact = dotFwdN < 0.15;
                const isLeftSide = rightDotN >= 0;
                let wIdx = isFrontImpact ? (isLeftSide ? 0 : 1) : (isLeftSide ? Math.max(0, this.wheels.length - 2) : this.wheels.length - 1);
                if (wIdx >= this.wheels.length) wIdx = 0;
                this._damageTire(wIdx, dmg * 1.45, "armor_ram");
              }
            } else if (myTier >= 2 && otherTier >= 2) {
              // Tank vs Tank / Armored vs Armored: steel crunch + side/high-speed track stress!
              const tierDmgMult = (myTier === 3 && otherTier === 2) ? 0.28 : ((myTier === 2 && otherTier === 3) ? 1.15 : 0.58);
              const sturmBladeMult = (spec.isSchreckensfurst && upg.sturmKit && dotFwdN < -0.35) ? 0.45 : 1.0;
              const eraRamMult = upg.t72Kontakt5 ? 0.78 : 1.0;
              const dmg = Math.min(28, impactMag * 0.88 * tierDmgMult * sturmBladeMult * eraRamMult);
              hlth.body = Math.max(0, hlth.body - dmg);
              this._applyDirectionalImpactDamage(dmg, -nx, -nz, {
                radMult: 0.24, icMult: 0, lightMult: 0.85, rearMult: 0.24
              });
              this._wearPart("gearboxGears", dmg * 0.20);
              if (!spec.isTracked) {
                if (otherTier === 3 && impactMag > 8.5 && this.wheels.length > 0) {
                  const isLeftSide = rightDotN >= 0;
                  const wIdx = (dotFwdN < 0.15) ? (isLeftSide ? 0 : 1) : (isLeftSide ? Math.max(0, this.wheels.length - 2) : this.wheels.length - 1);
                  this._damageTire(Math.min(this.wheels.length - 1, wIdx), dmg * 1.1, "armor_ram");
                }
              } else if (sideHitFactor > 0.35 || impactMag > 9.0) {
                // Hard side-ram or high-speed armored collision wears exposed tank tracks!
                const massRatio = Math.max(0.45, Math.min(2.2, otherMass / Math.max(1000, mass)));
                const trackDmg = Math.min(34, (impactMag - 1.8) * (sideHitFactor > 0.35 ? 1.85 : 0.95) * massRatio * prof.trackDmgMult);
                if (trackDmg > 1.0) {
                  const prevL = hlth.trackL !== undefined ? hlth.trackL : 100;
                  const prevR = hlth.trackR !== undefined ? hlth.trackR : 100;
                  if (rightDotN > 0.15) {
                    hlth.trackL = Math.max(0, prevL - trackDmg);
                    if (prevL >= 15 && hlth.trackL < 15) this.emit("toast", "💥 LEFT TRACK SNAPPED IN ARMORED RAM! Field Repair [X]!");
                  } else if (rightDotN < -0.15) {
                    hlth.trackR = Math.max(0, prevR - trackDmg);
                    if (prevR >= 15 && hlth.trackR < 15) this.emit("toast", "💥 RIGHT TRACK SNAPPED IN ARMORED RAM! Field Repair [X]!");
                  } else {
                    hlth.trackL = Math.max(0, prevL - trackDmg * 0.55);
                    hlth.trackR = Math.max(0, prevR - trackDmg * 0.55);
                    if ((prevL >= 15 && hlth.trackL < 15) || (prevR >= 15 && hlth.trackR < 15)) {
                      this.emit("toast", "💥 TRACK SNAPPED IN HIGH-SPEED ARMORED RAM! Field Repair [X]!");
                    }
                  }
                }
              }
            } else {
              // Civilian vs Civilian: classic multiplayer metal crunch!
              const dmg = Math.min(20, impactMag * 0.9 * bullShield);
              hlth.body = Math.max(0, hlth.body - dmg);
              this._applyDirectionalImpactDamage(dmg, -nx, -nz, {
                radMult: 0.35, icMult: 0.20, lightMult: 1.5, rearMult: 0.45, shockMult: 0.25
              });
            }

            // Send opposing ram impulse straight to your friend's PC over LAN!
            this.emit("vehicle_ram", {
              targetPeerId: rp.peerId,
              callsign: rp.callsign,
              dvx: +(-nx * impactMag * e * otherShare * remoteShoveMult).toFixed(2),
              dvy: +remoteHop.toFixed(2),
              dvz: +(-nz * impactMag * e * otherShare * remoteShoveMult).toFixed(2),
              spin: +remoteYawKick.toFixed(2)
            });
            this.emit("car_crash", {
              strength: Math.min(1.0, Math.max(0.30, impactMag / (isArmoredClash ? 12 : 14))),
              targetType: "player",
              isArmored: isArmoredClash,
              isHeavy: isArmoredClash || mass > 5500 || otherMass > 5500
            });
            this.emit("crash_burst", { x: midX, y: midY, z: midZ, strength: Math.min(1.5, impactMag / (isArmoredClash ? 8.5 : 10)), surface: "rock" });
            if (isArmoredClash) {
              const sparkCnt = Math.min(6, Math.max(2, Math.round(impactMag * 0.45)));
              for (let si = 0; si < sparkCnt; si++) {
                this.emit("rim_spark", {
                  x: midX + (Math.random() - 0.5) * 0.9,
                  y: midY + (Math.random() - 0.3) * 0.6,
                  z: midZ + (Math.random() - 0.5) * 0.9
                });
              }
              this.emit("armor_ram", {
                impactMag: +impactMag.toFixed(2),
                myTier,
                otherTier,
                targetCallsign: rp.callsign
              });
            } else if (impactMag > 7.5) {
              this.emit("toast", `CRASH!! You slammed into ${rp.callsign}!`);
            }
          }
        }
      }
    }

    // 2B. ZOLOTOY CITY ARTICULATED ELECTRIC TRAM PHYSICS COLLISION (36-Ton Steel Railcar!)
    if (world.tramState && world.tramState.mesh) {
      const tr = world.tramState;
      const dx = this.pos.x - tr.gx;
      const dz = this.pos.z - tr.gz;
      if (Math.abs(dx) < 18.0 && Math.abs(dz) < 18.0 && Math.abs(this.pos.y - tr.gy) < 4.5) {
        const yaw = tr.yaw || 0;
        const tFwdX = Math.sin(yaw), tFwdZ = Math.cos(yaw);
        const tRgtX = Math.cos(yaw), tRgtZ = -Math.sin(yaw);
        const relX = dx * tRgtX + dz * tRgtZ;
        const relZ = dx * tFwdX + dz * tFwdZ;
        const vehRadT = Math.max(spec.bodyWidth, spec.bodyLen * 0.46) * 0.48;
        const hx = (tr.halfWidth || 1.45) + vehRadT;
        const hz = (tr.halfLen || 11.8) + vehRadT;
        if (Math.abs(relX) < hx && Math.abs(relZ) < hz) {
          const penX = hx - Math.abs(relX);
          const penZ = hz - Math.abs(relZ);
          let locNx = 0, locNz = 0, pen = 0;
          if (penX < penZ) {
            locNx = relX >= 0 ? 1 : -1;
            pen = penX + 0.08;
          } else {
            locNz = relZ >= 0 ? 1 : -1;
            pen = penZ + 0.08;
          }
          const nx = locNx * tRgtX + locNz * tFwdX;
          const nz = locNx * tRgtZ + locNz * tFwdZ;
          this.pos.x += nx * pen;
          this.pos.z += nz * pen;

          const tramSpd = (tr.curSpeed !== undefined) ? tr.curSpeed : (tr.speed || 0);
          const tvx = tFwdX * tramSpd;
          const tvz = tFwdZ * tramSpd;
          const relVx = this.vel.x - tvx;
          const relVz = this.vel.z - tvz;
          const relDotN = relVx * nx + relVz * nz;
          if (relDotN < 0) {
            const tramMass = 36000;
            const myShare = tramMass / (mass + tramMass);
            const impactMag = -relDotN;
            const myTier = this.getArmorTier(spec);
            const eTram = (myTier >= 2) ? 1.12 : 1.18;
            this.vel.x += nx * impactMag * eTram * myShare;
            this.vel.z += nz * impactMag * eTram * myShare;
            this.vel.y += Math.min(myTier >= 2 ? 1.2 : 3.6, impactMag * (myTier >= 2 ? 0.05 : 0.16) * myShare);
            const sideSpinT = (forward.x * nz - forward.z * nx);
            this.angVel.y += sideSpinT * Math.min(myTier >= 2 ? 2.2 : 4.8, impactMag * (myTier >= 2 ? 0.14 : 0.28) * myShare);

            if (impactMag > 2.4 && this.tramHitCooldown <= 0) {
              this.tramHitCooldown = 0.40;
              const bullShield = (upg.bullbar && !(vs.stowedUpgrades && vs.stowedUpgrades.bullbar)) ? 0.40 : 1.0;
              const armorScale = (myTier === 3) ? 0.25 : ((myTier === 2) ? 0.55 : 1.35);
              const tDmg = Math.min(34, impactMag * 1.15 * armorScale * bullShield);
              hlth.body = Math.max(0, hlth.body - tDmg);
              this._applyDirectionalImpactDamage(tDmg, -nx, -nz, {
                radMult: 0.35, icMult: 0.20, lightMult: 1.4, rearMult: 0.45, shockMult: 0.30
              });
              const hitX = this.pos.x - nx * vehRadT;
              const hitZ = this.pos.z - nz * vehRadT;
              this.emit("impact", Math.min(1.0, impactMag / 13));
              this.emit("crash_burst", { x: hitX, y: this.pos.y + 0.85, z: hitZ, strength: Math.min(1.4, impactMag / 10), surface: "rock" });
              for (let si = 0; si < 3; si++) {
                this.emit("rim_spark", { x: hitX + (Math.random() - 0.5) * 0.6, y: this.pos.y + 0.8, z: hitZ + (Math.random() - 0.5) * 0.6 });
              }
              if (myTier >= 2) {
                this.emit("armor_ram", { impactMag: +impactMag.toFixed(2), myTier, otherTier: 2, targetCallsign: "Zolotoy Electric Tram" });
              } else if (impactMag > 5.0) {
                this.emit("toast", "🚊 CRUNCH! Clear the rails — Zolotoy Electric Tram coming through!");
              }
            }
          }
        }
      }
    }

    // 2C. 6-LANE SAVANNA MEGA-BRIDGE STEEL GUARDRAIL SAFETY CLAMP (Safe 250+ km/h Crossing!)
    if (world.getMegaBridgeInfo) {
      const mb = world.getMegaBridgeInfo(this.pos.x, this.pos.z);
      if (mb && (mb.onDeck || mb.onApproach)) {
        const halfW = mb.halfWidth || 16.0;
        const maxLat = Math.max(2.0, halfW - spec.bodyWidth * 0.55);
        if (Math.abs(mb.latOffset) > maxLat && this.pos.y >= mb.deckY - 2.0 && this.pos.y <= mb.deckY + 4.0) {
          const rx = (mb.rightX !== undefined) ? mb.rightX : (-mb.dirZ || 0);
          const rz = (mb.rightZ !== undefined) ? mb.rightZ : (mb.dirX || 0);
          if (rx * rx + rz * rz > 0.01) {
            const sideSign = mb.latOffset >= 0 ? 1 : -1;
            const excess = Math.abs(mb.latOffset) - maxLat;
            this.pos.x -= sideSign * rx * (excess + 0.04);
            this.pos.z -= sideSign * rz * (excess + 0.04);

            const vOut = (this.vel.x * rx + this.vel.z * rz) * sideSign;
            if (vOut > 0) {
              // Smooth low-bounce deflection off the steel outer guardrail
              const deflect = vOut * 1.14;
              this.vel.x -= sideSign * rx * deflect;
              this.vel.z -= sideSign * rz * deflect;
              // Gentle tangential rail scrape drag so 250+ km/h momentum survives a light brush
              const railDrag = Math.max(0.92, 1.0 - Math.min(0.06, vOut * 0.008));
              this.vel.x *= railDrag;
              this.vel.z *= railDrag;
            }

            // Gently self-straighten nose parallel to the bridge span if grinding into the rail at speed
            const dirX = mb.dirX || 0, dirZ = mb.dirZ || 0;
            const alongSpd = Math.abs(this.vel.x * dirX + this.vel.z * dirZ);
            if (alongSpd > 8.0 && (dirX * dirX + dirZ * dirZ) > 0.01) {
              const travelSign = (forward.x * dirX + forward.z * dirZ) >= 0 ? 1 : -1;
              const tDirX = dirX * travelSign;
              const tDirZ = dirZ * travelSign;
              const alignCrossY = forward.z * tDirX - forward.x * tDirZ;
              this.angVel.y += Math.max(-2.2, Math.min(2.2, alignCrossY * 3.0)) * Math.min(1.0, dt * 10.0);
            }

            const sparkX = this.pos.x + sideSign * rx * (spec.bodyWidth * 0.48);
            const sparkY = this.pos.y + 0.55;
            const sparkZ = this.pos.z + sideSign * rz * (spec.bodyWidth * 0.48);
            if (vOut > 4.5 && this.lastImpactFx <= 0) {
              this.lastImpactFx = 0.22;
              const railDmg = Math.min(10, (vOut - 3.0) * 0.52 * (spec.isTracked ? 0.22 : ((upg.bullbar && !(vs.stowedUpgrades && vs.stowedUpgrades.bullbar)) ? 0.45 : 1.0)));
              hlth.body = Math.max(0, hlth.body - railDmg);
              this.emit("impact", Math.min(0.85, vOut / 16));
              this.emit("crash_burst", { x: sparkX, y: sparkY, z: sparkZ, strength: Math.min(0.9, vOut / 12), surface: "rock" });
              for (let si = 0; si < 3; si++) {
                this.emit("rim_spark", { x: sparkX, y: sparkY + (Math.random() - 0.3) * 0.35, z: sparkZ });
              }
            } else if (this.speedKmh > 45 && Math.random() < dt * 28) {
              this.emit("rim_spark", { x: sparkX, y: sparkY, z: sparkZ });
            }
          }
        }
      }
    }

    const bound = KK.HALF_WORLD - 150;
    this.pos.x = Math.max(-bound, Math.min(bound, this.pos.x));
    this.pos.z = Math.max(-bound, Math.min(bound, this.pos.z));

    // MULTI-POINT ANTI-UNDERGROUND FLOOR GUARD (Center + Front Bumper + Rear Bumper!)
    // Guarantees the chassis can NEVER clip into steep mountains or bridge edges!
    const halfLenG = spec.bodyLen * 0.44;
    const fPt = this._fPt.set(0, 0.22,  halfLenG).applyQuaternion(this.quat).add(this.pos);
    const rPt = this._rPt.set(0, 0.22, -halfLenG).applyQuaternion(this.quat).add(this.pos);
    const centerTerrain = world.getTerrainInfo(this.pos.x, this.pos.z, true, this.pos.y);
    const frontTerrain  = world.getTerrainInfo(fPt.x, fPt.z, true, fPt.y);
    const rearTerrain   = world.getTerrainInfo(rPt.x, rPt.z, true, rPt.y);

    // Derive floor guard from actual full-bump suspension height so vehicles with high wheel-mount Y
    // (BM-21 Grad, Shilka, BTR-80) or lowered sports cars never scrape the floor guard on flat ground!
    const refWheelY = (this.wheels.length > 0 && this.wheels[0].def) ? this.wheels[0].def.y : 0.24;
    const fullBumpPosY = wheelRad + Math.max(0.02, effectiveRest - effectiveMaxTravel) - refWheelY;
    const floorGuardY = (up.y < 0.25) ? 0.36 : Math.max(0.06, Math.min(0.28, fullBumpPosY - 0.04));

    let maxPen = (centerTerrain.height + floorGuardY) - this.pos.y;
    const penF = (frontTerrain.height + 0.22) - fPt.y;
    const penR = (rearTerrain.height  + 0.22) - rPt.y;
    if (penF > maxPen) maxPen = penF;
    if (penR > maxPen) maxPen = penR;

    if (maxPen > 0) {
      const slamVel = Math.max(0, -this.vel.y);
      this.pos.y += maxPen;
      if (this.vel.y < 0) this.vel.y *= -0.15;
      // Gentle pitch-up response if front bumper dug into a steep mountain incline!
      if (penF > 0.08 && penF > penR) {
        this.angVel.addScaledVector(right, -Math.min(2.2, penF * 3.5));
      } else if (penR > 0.08 && penR > penF) {
        this.angVel.addScaledVector(right, Math.min(2.2, penR * 3.5));
      }
      this.vel.x *= Math.exp(-2.8 * dt); this.vel.z *= Math.exp(-2.8 * dt);
      if (slamVel > 2.8) {
        maxPotholeImpact = Math.max(maxPotholeImpact, slamVel * 0.28);
        hlth.body = Math.max(0, hlth.body - slamVel * 1.4);
        if (this.lastImpactFx <= 0) {
          this.lastImpactFx = 0.25;
          this.emit("crash_burst", { x: this.pos.x, y: centerTerrain.height, z: this.pos.z, strength: Math.min(1.5, slamVel * 0.16), surface: centerTerrain.surface });
        }
      }
    }

    const deltaV = this._tmpV1.copy(this.vel).sub(prevVel).length() / dt;
    const gForce = Math.max(0, (deltaV / 9.81) - 1.0);
    this.lastGForce = this.lastGForce * 0.85 + gForce * 0.15;
    if (gForce > this.peakGForce) this.peakGForce = gForce;
    this.peakGForce = Math.max(0, this.peakGForce - dt * 1.2);
    if (maxPotholeImpact > 0.42) this.emit("impact", Math.min(1.0, maxPotholeImpact));

    if (this._cargoShockCd > 0) this._cargoShockCd = Math.max(0, this._cargoShockCd - dt);
    if (this.cargoCount > 0) {
      const cDef = KK.CARGO_TYPES[this.cargoType] || KK.CARGO_TYPES.standard;
      // Fair dt-scaled & cooldown-gated cargo shock so a single bump never wipes 50% of early-game freight!
      if (gForce > 3.25 && !(this._cargoShockCd > 0)) {
        this._cargoShockCd = 0.30;
        const shockLoss = Math.min(9.5, (gForce - 3.25) * 1.15 * cDef.fragility * (this.cargoStrapped ? 0.65 : 1.65));
        this.cargoIntegrity = Math.max(0, this.cargoIntegrity - shockLoss);
      }
      if (!this.cargoStrapped && !spec.enclosedCargo && (up.y < 0.56 || gForce > 5.0)) {
        this.cargoCount = Math.max(0, this.cargoCount - 1);
        this.emit("cargo_spill", { x: this.pos.x + (Math.random() - 0.5) * 3, y: this.pos.y + 1.8, z: this.pos.z + (Math.random() - 0.5) * 3, cargoType: this.cargoType });
      }
    }
  }
};
