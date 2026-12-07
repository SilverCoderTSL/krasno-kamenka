// ============================================================================
// KRASNO-KAMENKA — GARAGE, TUNING, WANTED/POLICE, CONTRACTS & SLEEP
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.Game.prototype, {
  // ==========================================================================
  // CPM2 GARAGE, BRANDED PARTS, CAR WASH & FLEET ACTIONS
  // ==========================================================================
  _resetEraCharges() {
    this._eraCharges = { front: 2, left: 2, right: 2 };
  },

  _disposeObject3D(root) {
    if (!root) return;
    const sharedTex = new Set([
      KK.VehicleBuilder && KK.VehicleBuilder._glowTexWarm,
      KK.VehicleBuilder && KK.VehicleBuilder._glowTexCool,
      KK.VehicleBuilder && KK.VehicleBuilder._groundGlowTex,
      KK.VehicleBuilder && KK.VehicleBuilder._mudSplotchTex,
      KK.VehicleBuilder && KK.VehicleBuilder._paintEnvMap,
      ...(KK.VehicleBuilder && KK.VehicleBuilder._paintFinishTexCache ? Object.values(KK.VehicleBuilder._paintFinishTexCache).flatMap((p) => p ? [p.map, p.bump] : []) : []),
      KK.CockpitBuilder && KK.CockpitBuilder._crackedGlassTex,
      ...(KK.VehicleBuilder && KK.VehicleBuilder._tireTreadTexCache ? Object.values(KK.VehicleBuilder._tireTreadTexCache) : []),
      ...(KK.VehicleBuilder && KK.VehicleBuilder._clothTexCache ? Array.from(KK.VehicleBuilder._clothTexCache.values()) : []),
      ...(KK.VehicleBuilder && KK.VehicleBuilder._faceTexCache ? Object.values(KK.VehicleBuilder._faceTexCache) : []),
      ...(this._militsiyaDecalCache ? Object.values(this._militsiyaDecalCache).map((m) => m && m.map) : [])
    ].filter(Boolean));
    const sharedMats = new Set([
      KK.VehicleBuilder && KK.VehicleBuilder._matWellDark,
      KK.CockpitBuilder && KK.CockpitBuilder._matBayDark,
      ...(KK.VehicleBuilder && KK.VehicleBuilder._tireBrandMatCache ? Object.values(KK.VehicleBuilder._tireBrandMatCache) : []),
      ...(this._militsiyaSharedMats ? Object.values(this._militsiyaSharedMats) : []),
      ...(this._militsiyaDecalCache ? Object.values(this._militsiyaDecalCache) : [])
    ].filter(Boolean));
    const disposedGeos = new Set();
    const disposedMats = new Set();
    root.traverse((obj) => {
      if (obj.geometry && !disposedGeos.has(obj.geometry)) {
        disposedGeos.add(obj.geometry);
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (!m || sharedMats.has(m) || disposedMats.has(m)) continue;
          disposedMats.add(m);
          for (const k of ["map", "bumpMap", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap", "alphaMap"]) {
            if (m[k] && !sharedTex.has(m[k]) && typeof m[k].dispose === "function") m[k].dispose();
          }
          m.dispose();
        }
      }
    });
  },

  switchVehicle(vid, silent = false) {
    if (!this.ownedVehicles[vid]) return;
    this.activeVehicleId = vid;
    this._resetEraCharges();
    this._resetTankCombatState(true);
    if (this._megaBridgeGhost) this._disposeMegaBridgeGhost();
    if (this.vehicleRig) { this.scene.remove(this.vehicleRig.root); this._disposeObject3D(this.vehicleRig.root); }
    this.vehicle.swapVehicleState(this.ownedVehicles[vid], true);
    this.vehicleRig = KK.VehicleBuilder.buildVehicle(vid, this.vehicle.vState, true);
    this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
    this.scene.add(this.vehicleRig.root);
    if (!silent) {
      // #6 Always deliver/teleport switched vehicle to the garage the player is currently in!
      const movedToBay = this._recallVehicleToActiveGarage(true, false);
      this._saveProgress();
      this.ui.renderGarage();
      const swEng = KK.ENGINES[this.vehicle.vState.engineId];
      this.ui.toast(`Active Rig: ${KK.VEHICLES[vid].name} (${swEng.stockHp} HP ${swEng.layout})${movedToBay ? " — Delivered to Garage!" : ""}`);
      const swSpec = KK.VEHICLES[vid];
      if (swSpec && (swSpec.isTracked || vid === "btr80" || vid === "bm21" || vid === "komodo_turret")) {
        this.showContextualTip("armored", "🛡 FIELD TIP — ARMORED COMBAT SYSTEMS", [
          "* Heavy metal! Move the mouse to aim your turret, [LMB] fires primary cannon/rockets, hold [RMB] for Gunner Scope, [MMB] freezes turret, [R] swaps shells, and hold [Shift] for secondary roof MG.",
          "* Tactical suite: [Z] cycles Day/FLIR/NVD optics, [G] deploys smoke/APS/radar, [;] opens the live Armor Viewer, and [`] toggles Laser Rangefinder / FCS!"
        ]);
      }
    }
  },

  buyVehicle(vid) {
    const s = KK.VEHICLES[vid];
    if (!s || this.ownedVehicles[vid]) return;
    if (this.money < s.price) { this.ui.toast("Not enough cash! Deliver more freight!", true); return; }
    this.money -= s.price;
    this.ownedVehicles[vid] = KK.createDefaultVehicleState(vid);
    this.audio.playCash(); this.switchVehicle(vid);
  },

  getPlayerLevel() {
    return (this.progression && this.progression.getRankInfo) ? this.progression.getRankInfo().level : 1;
  },

  isRookieProtected() {
    return this.getPlayerLevel() <= 5;
  },

  getEffectiveRepairMult(spec) {
    const base = (spec && spec.repairCostMult !== undefined) ? spec.repairCostMult : 1.0;
    const rookieMult = this.isRookieProtected() ? 0.5 : 1.0;
    const rankMult = (this.progression && this.progression.getCostDiscountMult) ? this.progression.getCostDiscountMult() : 1.0;
    return base * rookieMult * rankMult;
  },

  getEffectiveFuelMult(spec) {
    const base = (spec && spec.fuelCostMult !== undefined) ? spec.fuelCostMult : 1.0;
    const rookieMult = this.isRookieProtected() ? 0.5 : 1.0;
    const rankMult = (this.progression && this.progression.getCostDiscountMult) ? this.progression.getCostDiscountMult() : 1.0;
    return base * rookieMult * rankMult;
  },

  getWashCost() {
    const spec = (this.vehicle && this.vehicle.spec) || {};
    const base = (spec.washCost !== undefined) ? spec.washCost : 50;
    return Math.max(5, Math.round(base * (this.isRookieProtected() ? 0.5 : 1.0)));
  },

  getTireRestockCost() {
    const spec = (this.vehicle && this.vehicle.spec) || {};
    const base = (spec.tireRestockCost !== undefined) ? spec.tireRestockCost : 300;
    return Math.max(25, Math.round(base * (this.isRookieProtected() ? 0.5 : 1.0)));
  },

  getFieldJerrycanCost() {
    const spec = (this.vehicle && this.vehicle.spec) || {};
    const base = (spec.fieldJerrycanCost !== undefined) ? spec.fieldJerrycanCost : 120;
    return Math.max(10, Math.round(base * (this.isRookieProtected() ? 0.5 : 1.0)));
  },

  canClaimReliefGrant() {
    if ((this.money || 0) >= 1500) return { eligible: false, cooldownSec: 0 };
    const now = Date.now();
    const remMs = Math.max(0, (this._lastReliefGrantMs || 0) + 600000 - now);
    return { eligible: remMs <= 0, cooldownSec: Math.ceil(remMs / 1000) };
  },

  claimReliefGrant() {
    const st = this.canClaimReliefGrant();
    if (!st.eligible) {
      if ((this.money || 0) >= 1500) this.ui.toast("Oblast Relief Grant is only available when cash is under $1,500!", true);
      else this.ui.toast(`Relief Grant on cooldown (${st.cooldownSec}s remaining).`, true);
      return;
    }
    this._lastReliefGrantMs = Date.now();
    this.money += 2500;
    if (this.audio) this.audio.playCash();
    this._saveProgress(true);
    if (this.ui && this.ui.activeModal === "garage") this.ui.renderGarage();
    this.ui.toast("🏛 OBLAST RELIEF STIPEND: +$2,500 deposited! Keep rolling, comrade.");
  },

  freeRookieTowToNearestTown() {
    if (!this.isRookieProtected() && (this.money || 0) >= 500) {
      this.ui.toast("Free Roadside Rescue is for Rookie Drivers (Lv 1–5) or emergencies under $500!", true);
      return;
    }
    if (!this.vehicle) return;
    let bestTown = KK.TOWNS[0], bestD = Infinity;
    for (const tw of KK.TOWNS) {
      const d = Math.hypot(tw.x - this.vehicle.pos.x, tw.z - this.vehicle.pos.z);
      if (d < bestD) { bestD = d; bestTown = tw; }
    }
    const tx = (bestTown.garageX !== undefined) ? bestTown.garageX : bestTown.x;
    const tz = (bestTown.garageZ !== undefined) ? (bestTown.garageZ + 12) : (bestTown.z + 18);
    const ty = this.world.getTerrainInfo(tx, tz, true).height;
    if (this.planes && this.planes.activePlane) this.planes.activePlane = null;
    if (this.boats && this.boats.activeBoat) this.boats.activeBoat = null;
    this.onFoot = false;
    if (this.localAvatar) this.localAvatar.visible = false;
    this.vehicle.pos.set(tx, ty + 1.35, tz);
    this.vehicle.vel.set(0, 0, 0);
    this.vehicle.angVel.set(0, 0, 0);
    this.vehicle.quat.set(0, 0, 0, 1);
    this.vehicle.hydrolocked = false;
    this.vehicle.engineRunning = true;
    this.world.updateChunks(tx, tz, true);
    if (this.ui) this.ui.closeModal();
    this.ui.toast(`🛟 FREE ROOKIE RESCUE TOW: Recovered to ${bestTown.name} ($0)!`);
  },

  washVehicle() {
    if ((this.vehicle.vState.dirtLevel || 0) < 0.02) { this.ui.toast("Your rig is already spotless!"); return; }
    const cost = this.getWashCost();
    if (this.money < cost) { this.ui.toast(`Need $${cost} for Car Wash!`, true); return; }
    this.money -= cost;
    this.vehicle.vState.dirtLevel = 0; this.vehicle.vState.snowLevel = 0;
    this.vehicle.vState.health.mudClog = 0;
    this.audio.playCash();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Pressure-washed body, tires & radiator spotless (-$${cost})!`);
  },

  installBrandedPart(partId, brandId) {
    const def = KK.PARTS_CATALOG[partId];
    const br = KK.BRANDS[brandId];
    if (!def || !br) return;
    const price = KK.getPartPrice(partId, brandId);
    if (this.money < price) { this.ui.toast(`Need $${price.toLocaleString()} for ${br.name} ${def.name}!`, true); return; }
    this.money -= price;
    this.vehicle.vState.parts[partId] = { brand: brandId, hp: 100 };
    if (partId === "tieRods") this.vehicle.vState.health.tieRodBias = 0;
    if (partId === "headGasket" || partId === "pistons" || partId === "crankshaft") {
      this.vehicle.hydrolocked = false;
      this.vehicle.engineRunning = true;
    }
    this.audio.playWrench();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Installed ${br.name} ${def.name} (100% HP)!`);
  },

  repairSinglePart(partId, cost) {
    if (this.money < cost) { this.ui.toast("Not enough cash to repair part!", true); return; }
    this.money -= cost;
    this.vehicle.vState.parts[partId].hp = 100;
    if (partId === "tieRods") this.vehicle.vState.health.tieRodBias = 0;
    this.audio.playWrench();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Repaired ${KK.PARTS_CATALOG[partId].name} to 100%!`);
  },

  // v18.3 GUNFIRE DAMAGE TO TIRES, HEADLIGHTS, GLASS & TANK TRACKS!
  applyGunfireHitToLocalVehicle(hx, hy, hz, caliber = 14) {
    if (!this.vehicle || !this.vehicle.vState) return;
    const d = Math.hypot(hx - this.vehicle.pos.x, hz - this.vehicle.pos.z);
    const hitRad = (this.vehicle.spec.bodyLen || 4.6) * 0.62 + (caliber >= 35 ? 3.2 : 0.8);
    if (d > hitRad) return;
    const vs = this.vehicle.vState;
    const hlth = vs.health;
    const dmg = caliber >= 100 ? 65 : (caliber >= 30 ? 32 : 16);
    hlth.body = Math.max(5, (hlth.body || 100) - dmg * 0.35);
    hlth.glass = Math.max(0, (hlth.glass !== undefined ? hlth.glass : 100) - dmg * 1.1);
    if (Math.random() < 0.55) {
      if (Math.random() < 0.5) hlth.headlightL = 0; else hlth.headlightR = 0;
    }
    if (this.vehicle.spec.isTracked) {
      if (Math.random() < 0.5) hlth.trackL = Math.max(0, (hlth.trackL !== undefined ? hlth.trackL : 100) - dmg * 1.3);
      else hlth.trackR = Math.max(0, (hlth.trackR !== undefined ? hlth.trackR : 100) - dmg * 1.3);
      if (hlth.trackL < 15 || hlth.trackR < 15) this.ui.toast("💥 TANK TRACK SNAPPED BY GUNFIRE! Repair with [X] Field Repair!", true);
    } else if (vs.blownTires && vs.blownTires.length > 0 && Math.random() < 0.65) {
      const wi = Math.floor(Math.random() * vs.blownTires.length);
      vs.blownTires[wi] = true;
      this.ui.toast("💥 TIRE SHOT OUT! Swap spare or Field Repair [X]!", true);
    }
    if (this.audio) this.audio.playImpact(0.75);
  },

  _rebuildActiveVehicleMesh() {
    if (this.vehicleRig) { this.scene.remove(this.vehicleRig.root); this._disposeObject3D(this.vehicleRig.root); }
    this.vehicleRig = KK.VehicleBuilder.buildVehicle(this.activeVehicleId, this.vehicle.vState, true);
    this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
    this.scene.add(this.vehicleRig.root);
  },

  setRimColor(hex, skipSave = false) {
    if (!hex || !this.vehicle || !this.vehicle.vState) return;
    this.vehicle.vState.rimColor = hex;
    if (this.vehicleRig && this.vehicleRig.applyUpgrades) this.vehicleRig.applyUpgrades(this.vehicle.vState);
    if (KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) KK.GarageBlueprint.refreshRigVisuals(this.vehicle.vState, false);
    const pk = document.getElementById("cos-rim-picker");
    if (pk && pk.value.toLowerCase() !== String(hex).toLowerCase()) pk.value = hex;
    if (!skipSave) this._saveProgress();
  },

  setCaliperColor(hex, skipSave = false) {
    if (!hex || !this.vehicle || !this.vehicle.vState) return;
    this.vehicle.vState.caliperColor = hex;
    if (this.vehicleRig && this.vehicleRig.applyUpgrades) this.vehicleRig.applyUpgrades(this.vehicle.vState);
    if (KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) KK.GarageBlueprint.refreshRigVisuals(this.vehicle.vState, false);
    const pk = document.getElementById("cos-caliper-picker");
    if (pk && pk.value.toLowerCase() !== String(hex).toLowerCase()) pk.value = hex;
    if (!skipSave) this._saveProgress();
  },

  setLicensePlate(text, style, skipSave = false) {
    if (!this.vehicle || !this.vehicle.vState) return;
    const vs = this.vehicle.vState;
    if (text !== undefined && text !== null) {
      const clean = String(text).replace(/[^a-zA-Z0-9 \-_.]/g, "").toUpperCase().slice(0, 9);
      vs.customPlate = clean.trim() ? clean : "";
    }
    if (style !== undefined && style !== null) {
      vs.plateStyle = ["white", "black", "gold", "red", "green"].includes(style) ? style : "white";
    }
    if (this.vehicleRig && this.vehicleRig.setLicensePlate) {
      this.vehicleRig.setLicensePlate(vs.customPlate, vs.plateStyle);
    }
    if (KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) {
      KK.GarageBlueprint.refreshRigVisuals(vs, false);
    }
    if (!skipSave) this._saveProgress();
  },

  resetLicensePlate() {
    if (!this.vehicle || !this.vehicle.vState) return;
    this.vehicle.vState.customPlate = "";
    this.vehicle.vState.plateStyle = "white";
    this.setLicensePlate("", "white", false);
    const inp = document.getElementById("cos-plate-input");
    if (inp) inp.value = "";
    document.querySelectorAll(".plate-style-chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.pstyle === "white");
    });
    if (this.ui) this.ui.toast("License plate restored to factory!");
  },

  setRimStyle(rimId) {
    if (!KK.RIM_STYLES || !KK.RIM_STYLES[rimId] || !this.vehicle || !this.vehicle.vState) return;
    this.vehicle.vState.rimStyle = rimId;
    this._rebuildActiveVehicleMesh();
    if (KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) KK.GarageBlueprint.refreshRigVisuals(this.vehicle.vState, true);
    const lbl = document.getElementById("val-rimstyle-cos");
    if (lbl) lbl.textContent = KK.RIM_STYLES[rimId].name;
    this._saveProgress();
    this.ui.toast(`Installed Rims: ${KK.RIM_STYLES[rimId].name}!`);
  },

  setPaintColor(hex, skipSave = false) {
    if (!hex || !this.vehicle || !this.vehicle.vState) return;
    this.vehicle.vState.paintColor = hex;
    if (this.vehicleRig && this.vehicleRig.applyUpgrades) this.vehicleRig.applyUpgrades(this.vehicle.vState);
    if (KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) KK.GarageBlueprint.refreshRigVisuals(this.vehicle.vState, false);
    if (this.wantedStars > 0) {
      const zcP = KK.ZOLOTOY_CITY;
      const inZolP = !!(zcP && this.vehicle && Math.hypot(this.vehicle.pos.x - zcP.cx, this.vehicle.pos.z - zcP.cz) < 17500);
      const zolClose = inZolP && this.militiaPatrols && this.militiaPatrols.some((p) => !p.dead && Math.hypot(p.gx - this.vehicle.pos.x, p.gz - this.vehicle.pos.z) < 120);
      if (zolClose) {
        if (this.ui) this.ui.toast("🚔 ZOLOTOY POLICE HAVE VISUAL (<120m)! Break line of sight before repainting!", true);
      } else {
        if (this.progression) this.progression.unlock("pay_n_spray");
        this.clearWantedLevel("🎨 PAY 'N' SPRAY! Fresh paint fooled the Police — Wanted Level CLEARED!");
      }
    }
    if (!skipSave) this._saveProgress();
  },

  setPaintFinish(finishId) {
    if (!KK.PAINT_FINISHES || !KK.PAINT_FINISHES[finishId]) return;
    this.vehicle.vState.paintFinish = finishId;
    this.vehicleRig.applyUpgrades(this.vehicle.vState);
    if (KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) KK.GarageBlueprint.refreshRigVisuals(this.vehicle.vState, false);
    this._saveProgress();
    if (this.ui && this.ui.toast) this.ui.toast(`Paint Material: ${KK.PAINT_FINISHES[finishId].name}!`);
  },

  // ==========================================================================
  // v19.9 SELF & ENEMY GUN DAMAGE TO LOCAL VEHICLE (Tires, Glass, Engine, Body)
  // ==========================================================================
  _raycastLocalVehicle(ox, oy, oz, rx, ry, rz, maxDist = 260) {
    if (!this.vehicle || !this.vehicle.spec) return null;
    const v = this.vehicle, sp = v.spec;
    const invQ = this._tmpQ1.copy(v.quat).invert();
    const relO = new THREE.Vector3(ox - v.pos.x, oy - v.pos.y, oz - v.pos.z).applyQuaternion(invQ);
    const relD = new THREE.Vector3(rx, ry, rz).applyQuaternion(invQ).normalize();

    // 1. Check individual tires/wheels first so players can snipe out tires!
    if (!sp.isTracked && Array.isArray(sp.wheels)) {
      let bestW = null;
      const wRad = (sp.wheelRadius || 0.42) + 0.14;
      for (let wi = 0; wi < sp.wheels.length; wi++) {
        const w = sp.wheels[wi];
        const wy = (v.wheels && v.wheels[wi] ? v.wheels[wi].visualOffsetY : w.y);
        const vx = w.x - relO.x, vy = wy - relO.y, vz = w.z - relO.z;
        const proj = vx * relD.x + vy * relD.y + vz * relD.z;
        if (proj < 0.35 || proj > maxDist) continue;
        const perp2 = (vx - relD.x * proj) ** 2 + (vy - relD.y * proj) ** 2 + (vz - relD.z * proj) ** 2;
        if (perp2 < wRad * wRad && (!bestW || proj < bestW.t)) {
          bestW = { t: proj, part: "wheel", wheelIdx: wi, lx: relO.x + relD.x * proj, ly: relO.y + relD.y * proj, lz: relO.z + relD.z * proj };
        }
      }
      if (bestW) return bestW;
    }

    // 2. OBB slab raycast against chassis hull
    const hw = (sp.bodyWidth || 2.0) * 0.52;
    const hh = (sp.bodyHeight || 1.7) * 0.58;
    const hl = (sp.bodyLen || 4.4) * 0.52;
    const minY = -0.15, maxY = hh * 2.0 + 0.15;
    let tMin = 0.35, tMax = maxDist;
    const checkAxis = (o, d, bMin, bMax) => {
      if (Math.abs(d) < 1e-6) return (o >= bMin && o <= bMax);
      let t1 = (bMin - o) / d, t2 = (bMax - o) / d;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      tMin = Math.max(tMin, t1); tMax = Math.min(tMax, t2);
      return tMin <= tMax;
    };
    if (!checkAxis(relO.x, relD.x, -hw, hw)) return null;
    if (!checkAxis(relO.y, relD.y, minY, maxY)) return null;
    if (!checkAxis(relO.z, relD.z, -hl, hl)) return null;
    if (tMin < 0.35 || tMin > maxDist) return null;

    const lx = relO.x + relD.x * tMin;
    const ly = relO.y + relD.y * tMin;
    const lz = relO.z + relD.z * tMin;
    let part = "body";
    if (ly > hh * 1.15 && Math.abs(lz) < hl * 0.65) part = "glass";
    else if (lz > hl * 0.72 && ly < hh * 1.15 && Math.abs(lx) > hw * 0.45) part = (lx < 0 ? "headlightR" : "headlightL");
    else if (sp.rearEngine ? (lz < -hl * 0.35) : (lz > hl * 0.35)) part = "engine";
    return { t: tMin, part, wheelIdx: -1, lx, ly, lz };
  },

  _applyGunHitToLocalVehicle(hx, hy, hz, rx, ry, rz, dmg = 30, calMm = 7.62, hitMeta = null, sourceLabel = "gunfire") {
    if (!this.vehicle || !this.vehicle.vState) return { tag: "HIT", crit: false, ricochet: false };
    const v = this.vehicle, vs = v.vState, sp = v.spec;
    // v20.0 TRUE ARMOR ENGINE INTEGRATION (PzKpfw 140A4 Near-Invulnerable Fortress, MBTs Immune to Small Arms/14.5mm!)
    const is140 = !!(sp.isSchreckensfurst || sp.id === "pzkpfw_140a4");
    const isMbt = !!(sp.id === "t72" || sp.id === "harimau");
    const isApc = !!(sp.id === "btr80" || sp.id === "komodo_std" || sp.id === "komodo_turret" || sp.id === "shilka" || sp.id === "bm21");

    if (is140 && calMm < 45) {
      if (this.particles) this.particles.emitCrashBurst(hx, hy, hz, 0.30, "rock", this.weather ? this.weather.weather : "clear");
      if (this.audio && this.audio.playImpact) this.audio.playImpact(0.28);
      return { tag: "RICOCHET • 140A4 ARMOR", crit: false, ricochet: true };
    }
    if (isMbt && calMm < 20) {
      if (this.particles) this.particles.emitCrashBurst(hx, hy, hz, 0.30, "rock", this.weather ? this.weather.weather : "clear");
      if (this.audio && this.audio.playImpact) this.audio.playImpact(0.30);
      return { tag: "RICOCHET • MBT ARMOR", crit: false, ricochet: true };
    }
    if (isApc && calMm < 12.7) {
      if (this.particles) this.particles.emitCrashBurst(hx, hy, hz, 0.28, "rock", this.weather ? this.weather.weather : "clear");
      if (this.audio && this.audio.playImpact) this.audio.playImpact(0.28);
      return { tag: "RICOCHET • APC ARMOR", crit: false, ricochet: true };
    }

    const hasK5 = (sp.id === "t72" && !!(vs.upgrades && vs.upgrades.t72Kontakt5));
    const mult = is140 ? 0.08 : (isMbt ? (hasK5 ? 0.20 : 0.36) : (isApc ? (calMm < 35 ? 0.24 : 0.65) : 1.0));
    const part = (hitMeta && hitMeta.part) ? hitMeta.part : "body";
    if (this.particles) this.particles.emitCrashBurst(hx, hy, hz, 0.48, "rock", this.weather ? this.weather.weather : "clear");
    if (this.audio && this.audio.playImpact) this.audio.playImpact(Math.min(0.85, 0.30 + calMm * 0.025));

    let tag = is140 ? "140A4 COMPOSITE HELD (-3%)" : `CAR BODY -${Math.round(dmg * 0.30 * mult)}`;
    let crit = false;
    const hitLabels = [];

    // 3D LOCATIONAL BALLISTIC PENETRATION + SPALL CONE (damages ONLY the actual parts near the impact & inward spall!)
    const invQ = v.quat.clone().invert();
    const locHit = new THREE.Vector3(hx - v.pos.x, hy - v.pos.y, hz - v.pos.z).applyQuaternion(invQ);
    const locDir = new THREE.Vector3(rx || 0, (typeof ry === "number" ? ry : 0), rz || 0);
    if (locDir.lengthSq() > 0.0001) locDir.normalize().applyQuaternion(invQ);
    else locDir.set(0, 0, -Math.sign(locHit.z || 1));

    const penDepth = calMm >= 100 ? 1.35 : (calMm >= 14 ? 0.85 : 0.48);
    const spallR   = calMm >= 100 ? 1.65 : (calMm >= 14 ? 1.05 : 0.68);
    const spallCenter = locHit.clone().addScaledVector(locDir, penDepth * 0.55);
    const halfL = (sp.bodyLen || 4.2) * 0.5;
    const isRearEng = !!sp.rearEngine;
    const baseDmg = dmg * 0.34 * mult;
    vs.health.body = Math.max(is140 ? 50 : 5, (vs.health.body || 100) - baseDmg * 0.85);

    if (part === "wheel" && hitMeta && hitMeta.wheelIdx >= 0 && !sp.isTracked && !isApc) {
      if (!vs.blownTires) vs.blownTires = sp.wheels.map(() => false);
      if (!vs.blownTires[hitMeta.wheelIdx]) {
        vs.blownTires[hitMeta.wheelIdx] = true;
        if (vs.tiresHP) vs.tiresHP[hitMeta.wheelIdx] = 0;
        if (this.audio && this.audio.playTirePop) this.audio.playTirePop();
        const wLbl = (sp.wheels[hitMeta.wheelIdx] && sp.wheels[hitMeta.wheelIdx].id) || "TIRE";
        this.ui.toast(`🛞 ${wLbl} TIRE SHOT OUT (${sourceLabel})!`, true);
        if (this.onFoot && this.progression) this.progression.unlock("self_sabotage");
        hitLabels.push(`${wLbl} TIRE`); crit = true;
      }
    } else if (part === "glass" && !is140 && !isMbt) {
      vs.health.glass = Math.max(0, (vs.health.glass !== undefined ? vs.health.glass : 100) - dmg * 0.75 * mult);
      hitLabels.push("GLASS"); crit = true;
    } else if ((part === "headlightL" || part === "headlightR") && !is140 && !isMbt) {
      vs.health[part] = Math.max(0, (vs.health[part] !== undefined ? vs.health[part] : 100) - dmg * 1.4 * mult);
      hitLabels.push("HEADLIGHT"); crit = true;
    }

    // Distance from a 3D component (cx, cy, cz) to the entry-to-spall penetration segment
    const spallFalloff = (cx, cy, cz, extraR = 0) => {
      const rEff = spallR + extraR;
      const d1 = Math.hypot(cx - locHit.x, cy - locHit.y, cz - locHit.z);
      const d2 = Math.hypot(cx - spallCenter.x, cy - spallCenter.y, cz - spallCenter.z);
      const dMin = Math.min(d1, d2);
      return dMin < rEff ? (1.0 - dMin / rEff) : 0;
    };

    if (!is140 && vs.parts) {
      const frontAxleZ = (sp.wheels && sp.wheels[0]) ? sp.wheels[0].z : (halfL * 0.60);
      const engZ = isRearEng ? (-halfL * 0.54) : (halfL * 0.54);
      const radZ = halfL * 0.86;
      const gbxZ = isRearEng ? -0.45 : 0.22;
      const fuelZ = isRearEng ? (halfL * 0.52) : (-halfL * 0.62);

      // 1. Wheels, Shocks & Brakes at exact wheel coordinates
      const shockKeys = ["shockFL", "shockFR", "shockRL", "shockRR"];
      if (sp.wheels) {
        for (let wi = 0; wi < Math.min(4, sp.wheels.length); wi++) {
          const w = sp.wheels[wi];
          const fW = spallFalloff(w.x, w.y + 0.15, w.z, 0.18);
          if (fW > 0.05) {
            const sk = shockKeys[wi];
            if (vs.parts[sk]) {
              vs.parts[sk].hp = Math.max(5, vs.parts[sk].hp - baseDmg * 1.15 * fW);
              if (fW > 0.35) hitLabels.push(sk.toUpperCase());
            }
            if (vs.parts.brakeSystem) vs.parts.brakeSystem.hp = Math.max(5, vs.parts.brakeSystem.hp - baseDmg * 0.85 * fW);
            if (!sp.isTracked && !isApc && vs.tiresHP && vs.tiresHP[wi] !== undefined && fW > 0.32) {
              vs.tiresHP[wi] = Math.max(0, vs.tiresHP[wi] - baseDmg * 1.45 * fW);
              if (vs.tiresHP[wi] <= 0 && vs.blownTires && !vs.blownTires[wi]) {
                vs.blownTires[wi] = true;
                if (this.audio && this.audio.playTirePop) this.audio.playTirePop();
                hitLabels.push(`${w.id || "TIRE"} BLOWN`); crit = true;
              }
            }
          }
        }
      }

      // 2. Internal Mechanical Assemblies in true 3D local positions
      const modules = [
        { k: "radiator",        lbl: "RADIATOR",    x: 0, y: 0.62, z: radZ,   w: 1.15 },
        { k: "intercooler",     lbl: "INTERCOOLER", x: 0, y: 0.44, z: radZ,   w: 0.95 },
        { k: "waterPump",       lbl: "WATER PUMP",  x: 0, y: 0.60, z: radZ - 0.25, w: 0.85 },
        { k: "tieRods",         lbl: "STEERING",    x: 0, y: 0.34, z: frontAxleZ,   w: 1.05 },
        { k: "pistons",         lbl: "ENGINE",      x: 0, y: 0.68, z: engZ,   w: 0.95 },
        { k: "crankshaft",      lbl: "CRANK",       x: 0, y: 0.48, z: engZ,   w: 0.75 },
        { k: "sparkPlugs",      lbl: "IGNITION",    x: 0, y: 0.82, z: engZ,   w: 1.00 },
        { k: "exhaustManifold", lbl: "TURBO/EXH",   x: 0.28, y: 0.62, z: engZ - 0.15, w: 0.90 },
        { k: "clutchPlate",     lbl: "CLUTCH",      x: 0, y: 0.42, z: gbxZ + 0.18, w: 1.05 },
        { k: "gearboxGears",    lbl: "GEARBOX",     x: 0, y: 0.42, z: gbxZ,   w: 0.95 },
        { k: "transferCase",    lbl: "4WD CASE",    x: 0, y: 0.38, z: gbxZ - 0.28, w: 0.90 },
        { k: "driveshaft",      lbl: "DRIVESHAFT",  x: 0, y: 0.32, z: -0.35,  w: 0.95 }
      ];
      for (let mi = 0; mi < modules.length; mi++) {
        const mod = modules[mi];
        if (!vs.parts[mod.k]) continue;
        const fM = spallFalloff(mod.x, mod.y, mod.z, 0.12);
        if (fM > 0.05) {
          vs.parts[mod.k].hp = Math.max(0, vs.parts[mod.k].hp - baseDmg * mod.w * fM);
          if (fM > 0.28 && hitLabels.length < 3) { hitLabels.push(mod.lbl); crit = true; }
        }
      }

      // 3. Fuel Tank puncture (rear underbody on front-engine cars!)
      const fFuel = spallFalloff(0, 0.44, fuelZ, 0.18);
      if (fFuel > 0.25 && vs.fuel > 0) {
        vs.fuel = Math.max(0, vs.fuel - (3.5 + calMm * 0.22) * fFuel);
        if (hitLabels.length < 3) hitLabels.push("FUEL LEAK");
        crit = true;
      }
    }

    if (hitLabels.length > 0) {
      tag = hitLabels.slice(0, 2).join(" + ") + " SPALL!";
    }
    if (v.applyExternalImpulse) {
      const imp = Math.min(2.4, (0.35 + calMm * 0.08) * (is140 ? 0.12 : (isMbt ? 0.30 : 1.0)));
      v.applyExternalImpulse(rx * imp, 0.15 * mult, rz * imp, (Math.random() - 0.5) * 0.3 * mult);
    }
    if (this.vehicleRig && this.vehicleRig.applyUpgrades) this.vehicleRig.applyUpgrades(vs);
    return { tag, crit, ricochet: false };
  },

  // ==========================================================================
  // v20.0 OBLAST PURSUIT: HEALTH/ARMOR, WASTED/BUSTED, HOLDUPS, BOUNTIES & MP POLICE!
  // ==========================================================================
  buyBodyArmor(tierId = "militsiya_tac") {
    const def = (KK.BODY_ARMORS && KK.BODY_ARMORS[tierId]) || (KK.BODY_ARMORS && KK.BODY_ARMORS.militsiya_tac) || { id: "militsiya_tac", name: "Tactical Vest", price: 1100, maxAp: 130, ballisticMit: 0.20, blastMit: 0.12 };
    const isRefill = (this.playerArmorTier === def.id && (this.playerArmor || 0) > 0);
    if (isRefill && (this.playerArmor || 0) >= def.maxAp) {
      this.ui.toast(`🛡️ ${def.name} is already at 100% (${def.maxAp} AP)!`);
      return;
    }
    const cost = isRefill ? Math.round(def.price * 0.65) : def.price;
    if (this.money < cost) {
      this.ui.toast(`Need $${cost.toLocaleString()} for ${def.name}!`, true);
      return;
    }
    this.money -= cost;
    this.playerArmorTier = def.id;
    this.playerArmorMax = def.maxAp;
    this.playerArmor = def.maxAp;
    if (this.audio && this.audio.playCash) this.audio.playCash();
    this._saveProgress();
    if (this.ui && this.ui.activeModal === "gunshop") this.ui.renderGunShop();
    this.ui.toast(`🛡️ Equipped ${def.name} (${def.maxAp} AP • -${Math.round(def.ballisticMit * 100)}% Ballistic)!`);
  },

  buyMedkit() {
    if ((this.playerHp || 100) >= 100) { this.ui.toast("🩹 Health is already 100%!"); return; }
    if (this.money < 150) { this.ui.toast("Need $150 for Field Medkit!", true); return; }
    this.money -= 150;
    this.playerHp = 100;
    if (this.audio && this.audio.playCash) this.audio.playCash();
    this._saveProgress();
    if (this.ui && this.ui.activeModal === "gunshop") this.ui.renderGunShop();
    this.ui.toast("🩹 Used Field Medkit — Health restored to 100%!");
  },

  triggerShellShock(intensity = 0.65, veryClose = false) {
    const pwr = Math.max(0.25, Math.min(1.0, Number(intensity) || 0.6));
    this._shellShockPower = Math.max(this._shellShockPower || 0, pwr);
    this._shellShockTimer = Math.max(this._shellShockTimer || 0, veryClose ? 3.2 : 1.5);
    if (this.audio && this.audio.playBulletCrack) this.audio.playBulletCrack(veryClose);
    if (veryClose) {
      if (this.audio && this.audio.playTinnitusRing) this.audio.playTinnitusRing(pwr);
      if (this.progression) this.progression.unlock("shell_shocked");
    }
  },

  damageLocalPlayer(dmg = 15, sourceLabel = "gunfire", knockVec = null, isBlast = false, killerPeerId = null, bypassVehicle = false) {
    // STRICT RULE: If inside ANY car/truck/tank/boat/plane, player HP takes ZERO damage (unless a cryptid rips through a wrecked cab!)
    const inAnyVeh = !bypassVehicle && (!this.onFoot || !!this.ridingWithPeerId || !!this.ridingPlanePeerId || !!(this.planes && this.planes.activePlane) || !!(this.boats && this.boats.activeBoat));
    if (inAnyVeh || this.playerDead || this._wastedTimer > 0) return;

    let rem = Math.max(2, Number(dmg) || 12);
    if ((this.playerArmor || 0) > 0) {
      const armDef = (this.playerArmorTier && KK.BODY_ARMORS) ? KK.BODY_ARMORS[this.playerArmorTier] : null;
      const mit = armDef ? (isBlast ? (armDef.blastMit || 0.1) : (armDef.ballisticMit || 0.15)) : 0.12;
      rem = Math.max(1, rem * (1.0 - mit));
      const absorb = Math.min(this.playerArmor, rem);
      this.playerArmor = Math.max(0, this.playerArmor - absorb);
      rem = Math.max(0, rem - absorb);
      if (this.playerArmor <= 0) this.playerArmorTier = null;
    }
    if (rem > 0) {
      this.playerHp = Math.max(0, (this.playerHp !== undefined ? this.playerHp : 100) - rem);
    }
    this._lastPlayerDmgAt = performance.now();
    this._bloodFlashTimer = Math.min(0.85, (this._bloodFlashTimer || 0) + 0.42);
    this.cameraShake = Math.max(this.cameraShake || 0, Math.min(0.85, 0.22 + (dmg || 15) * 0.012));
    this.triggerShellShock(Math.min(1.0, 0.45 + (dmg || 15) * 0.012), (dmg || 15) >= 22);
    if (knockVec && !this._knockRagdoll) {
      this._footKnock = { vx: knockVec.x || 0, vy: knockVec.y || 2.0, vz: knockVec.z || 0, yOff: Math.max(0.05, this._footKnock ? this._footKnock.yOff : 0.05) };
    }
    if (this.playerHp <= 0) {
      this._knockRagdoll = null;
      if (killerPeerId && this.playerBounty > 0 && this.network && this.network.send) {
        const kRp = this.network.remotePlayers ? this.network.remotePlayers.get(killerPeerId) : null;
        this.network.send({ type: "bounty_event", action: "claim", targetPeerId: this.network.peerId, hunterPeerId: killerPeerId, hunterCallsign: (kRp && kRp.callsign) || sourceLabel, amount: this.playerBounty });
      }
      this._triggerStatusOverlay("ELIMINATED", `Taken down by ${sourceLabel} — Recovering at nearest Garage (-$400)`, 400, knockVec);
    }
  },

  _respawnAtNearestGarage() {
    const liveP = this._getLiveListenerPos();
    let bestTown = KK.TOWNS[0], bestD = Infinity;
    for (const tw of KK.TOWNS) {
      const gxT = tw.garageX !== undefined ? tw.garageX : tw.x;
      const gzT = tw.garageZ !== undefined ? tw.garageZ : tw.z;
      const d = Math.hypot(gxT - liveP.x, gzT - liveP.z);
      if (d < bestD) { bestD = d; bestTown = tw; }
    }
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const gPadX = bestTown.garageX !== undefined ? bestTown.garageX : bestTown.x;
    const gPadZ = bestTown.garageZ !== undefined ? bestTown.garageZ : bestTown.z;

    // v20.1 RESPAWN OUTSIDE GARAGE TRIGGER ZONE!
    // Place player & recovered vehicle in the open yard ~22–28m away from Garage/Dock/Armory pads
    // so pressing [F] boards your vehicle cleanly instead of opening the Garage Menu!
    let rx = bestTown.isMetro ? (gPadX + 4.5) : (bestTown.x + 8.0);
    let rz = bestTown.isMetro ? (gPadZ + 22.0) : (bestTown.z + 18.0);
    let cx = bestTown.isMetro ? (gPadX - 1.5) : (bestTown.x + 2.5);
    let cz = rz;
    const isSpotClear = (px, pz) => {
      const h = this.world.getTerrainInfo(px, pz, false).height;
      if (h < seaL + 0.5) return false;
      if (Math.hypot(px - gPadX, pz - gPadZ) < 16.5) return false;
      if (this.world.getNearbyTownInteraction && this.world.getNearbyTownInteraction(px, pz)) return false;
      return true;
    };
    if (!isSpotClear(rx, rz) || !isSpotClear(cx, cz)) {
      for (let k = 0; k < 12; k++) {
        const ang = (k / 12) * Math.PI * 2;
        const tx = gPadX + Math.cos(ang) * 23.0;
        const tz = gPadZ + Math.sin(ang) * 23.0;
        const vtx = tx - Math.sin(ang) * 5.2;
        const vtz = tz + Math.cos(ang) * 5.2;
        if (isSpotClear(tx, tz) && isSpotClear(vtx, vtz)) {
          rx = tx; rz = tz; cx = vtx; cz = vtz;
          break;
        }
      }
    }
    const ry = Math.max(seaL, this.world.getTerrainInfo(rx, rz, false).height);

    this.playerDead = false;
    this._ragdollState = null;
    this._knockRagdoll = null;
    this.playerHp = 100;
    this.playerArmor = 0;
    this.playerArmorMax = 100;
    this.playerArmorTier = null;
    this.playerParachute = null;
    this._footJumpY = 0; this._footJumpVy = 0;
    this._footFallStartY = null; this._footWasAirborne = false;
    this._footKnock = null;
    this.onFoot = true;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.walkingOnBoat = null;
    this.playerFoot.x = rx;
    this.playerFoot.y = ry;
    this.playerFoot.z = rz;
    if (this.localAvatar) {
      this.localAvatar.visible = true;
      this.localAvatar.rotation.set(0, this.playerFoot.yaw || 0, 0);
      this.world.toLocal(rx, ry, rz, this.localAvatar.position);
    }
    // Pull parked vehicle neatly onto the open yard beside you if stranded far away OR sitting inside a Garage/Dock/Armory trigger pad!
    if (this.vehicle) {
      const vehDist = Math.hypot(this.vehicle.pos.x - rx, this.vehicle.pos.z - rz);
      const vehInPad = (Math.hypot(this.vehicle.pos.x - gPadX, this.vehicle.pos.z - gPadZ) < 15.5) ||
        !!(this.world.getNearbyTownInteraction && this.world.getNearbyTownInteraction(this.vehicle.pos.x, this.vehicle.pos.z));
      if (vehDist > 65 || vehInPad) {
        const cy = Math.max(seaL, this.world.getTerrainInfo(cx, cz, false).height) + 0.9;
        this.vehicle.pos.set(cx, cy, cz);
        this.vehicle.vel.set(0, 0, 0);
        this.vehicle.angVel.set(0, 0, 0);
        this.vehicle.quat.identity();
      }
    }
    this.ui.toast(`🏥 Discharged near ${bestTown.name} Garage! Full health restored — press [F] beside your vehicle to board.`);
  },

  _triggerStatusOverlay(kind = "ELIMINATED", subtitle = "", fee = 400, knockVec = null) {
    if (this._wastedTimer > 0) return;
    const isElim = (kind === "ELIMINATED" || kind === "WASTED");
    this._wastedTimer = 3.1;
    this._pendingGarageRespawn = isElim;
    const lv = this.getPlayerLevel ? this.getPlayerLevel() : 1;
    const rookieWaived = (lv <= 3);
    const rookieHalf = (!rookieWaived && lv <= 5);
    const effFee = rookieWaived ? 0 : (rookieHalf ? Math.round((fee || 0) * 0.5) : (fee || 0));
    const paid = Math.min(this.money || 0, effFee);
    this.money = Math.max(0, (this.money || 0) - paid);
    if (this.activeHeist) this.activeHeist = null;
    this.clearWantedLevel();
    this.footAiming = false;
    this.footFireHeld = false;
    this.mouseFireHeld = false;
    this.closeRadialEmoteWheel();
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (_) {}
    }
    this.playerDead = isElim;
    if (this.playerDead) {
      this._ragdollState = {
        vx: (knockVec && knockVec.x) ? knockVec.x : (Math.random() - 0.5) * 4,
        vy: (knockVec && knockVec.y) ? Math.max(2.5, knockVec.y) : 3.2,
        vz: (knockVec && knockVec.z) ? knockVec.z : (Math.random() - 0.5) * 4,
        rotX: 0, rotZ: 0,
        spinX: 4.5 + Math.random() * 3,
        spinZ: (Math.random() - 0.5) * 5
      };
      if (this.progression) this.progression.unlock("wasted_first");
    } else if (kind === "BUSTED") {
      if (!this.onFoot && this.vehicle) this.vehicle.vel.multiplyScalar(0.15);
      if (this.progression) this.progression.unlock("busted_first");
    }
    const ov = document.getElementById("status-overlay");
    const ttl = document.getElementById("status-title");
    const sub = document.getElementById("status-sub");
    if (ttl) {
      ttl.textContent = kind;
      ttl.style.color = kind === "BUSTED" ? "#38bdf8" : "#ff3b5c";
    }
    if (sub) sub.textContent = subtitle || (kind === "BUSTED" ? `Paid $${paid.toLocaleString()} bail & released` : `Hospital bill $${paid.toLocaleString()}`);
    if (ov) ov.classList.remove("hidden");
    if (this.audio && this.audio.playWastedSting) this.audio.playWastedSting();
    else if (this.audio && this.audio.playImpact) this.audio.playImpact(0.85);
    this._saveProgress();
  },

  placeBountyOnPeer(peerId, callsign, amount = 2500) {
    if (!peerId || !this.network || this.network.mode === "offline") {
      this.ui.toast("Connect to Online/LAN room to place bounties on other players!", true);
      return;
    }
    const amt = Math.max(500, Math.round(Number(amount) || 2500));
    if (this.money < amt) { this.ui.toast(`Need $${amt.toLocaleString()} to place a bounty!`, true); return; }
    this.money -= amt;
    if (this.audio && this.audio.playCash) this.audio.playCash();
    this.network.send({ type: "bounty_event", action: "set", targetPeerId: peerId, targetCallsign: callsign, setterCallsign: this.network.callsign, amount: amt });
    this.ui.toast(`🎯 Placed a $${amt.toLocaleString()} BOUNTY on ${callsign}!`);
    if (this.ui.activeModal === "players") this.ui.renderOnlinePlayers();
  },

  _applyBountyEvent(msg) {
    if (!msg) return;
    if (msg.action === "set") {
      if (msg.targetPeerId === this.network.peerId) {
        this.playerBounty = (this.playerBounty || 0) + (msg.amount || 2500);
        this.ui.toast(`🎯 ${msg.setterCallsign || "Someone"} placed a $${this.playerBounty.toLocaleString()} BOUNTY on YOUR head! Watch out!`, true);
      } else {
        const rp = this.network.remotePlayers.get(msg.targetPeerId);
        if (rp) rp.bounty = (rp.bounty || 0) + (msg.amount || 2500);
        this.ui.toast(`🎯 BOUNTY ALERT: $${(msg.amount || 2500).toLocaleString()} on ${msg.targetCallsign || "a player"}! Tag them to collect!`);
      }
    } else if (msg.action === "claim") {
      if (msg.targetPeerId === this.network.peerId && this.playerBounty > 0) {
        this.playerBounty = 0;
        this.ui.toast(`💀 ${msg.hunterCallsign || "A hunter"} claimed the bounty on your head!`, true);
      }
      if (msg.hunterPeerId === this.network.peerId) {
        const reward = Math.max(500, Number(msg.amount) || 2500);
        this.money += reward;
        if (this.audio && this.audio.playCash) this.audio.playCash();
        if (this.progression) { this.progression.addXp(180, "Bounty Hunter Claim"); this.progression.unlock("bounty_hunter"); }
        this.ui.toast(`💰 BOUNTY CLAIMED! Collected +$${reward.toLocaleString()}!`);
        this._saveProgress();
      }
      const rp = this.network.remotePlayers.get(msg.targetPeerId);
      if (rp) rp.bounty = 0;
    }
  },

  startArmoryHoldup() {
    if (!this.onFoot || this.ridingWithPeerId || this.ridingPlanePeerId) return;
    if (!this.equippedWeaponId) { this.ui.toast("🔫 Equip a firearm [E] before attempting a holdup!", true); return; }
    if (this.activeHeist && this.activeHeist.active) { this.ui.toast("Holdout already in progress — stay near the vault!", true); return; }
    const near = this.world.getNearbyTownInteraction(this.playerFoot.x, this.playerFoot.z);
    if (!near || (near.type !== "armory" && near.type !== "garage")) {
      this.ui.toast("Walk up to any village Gun Shop / Armory [F] pad to hold up the register!", true);
      return;
    }
    const nowMs = performance.now();
    this._heistCooldowns = this._heistCooldowns || {};
    if ((this._heistCooldowns[near.town.id] || 0) > nowMs) {
      this.ui.toast(`Vault at ${near.town.name} is empty — try another village!`, true);
      return;
    }
    this._heistCooldowns[near.town.id] = nowMs + 120000;
    const payout = 4500 + Math.floor(Math.random() * 4000);
    this.activeHeist = {
      active: true,
      townId: near.town.id,
      townName: near.town.name,
      gx: this.playerFoot.x,
      gz: this.playerFoot.z,
      timer: 12.0,
      payout
    };
    this.addWantedStars(3, `Armed Holdup at ${near.town.name}`);
    if (this.network && this.network.send) {
      this.network.send({ type: "heist_alert", townName: near.town.name, callsign: this.network.callsign });
    }
    this.ui.toast(`💰 HOLDUP STARTED at ${near.town.name}! Hold ground for 12s to grab $${payout.toLocaleString()} — OMON incoming!`, true);
  },

  _spawnCashDrop(gx, gy, gz, amount = 450) {
    const grp = new THREE.Group();
    const matCash = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x0f5132, emissiveIntensity: 0.65, roughness: 0.5 });
    const stack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.34), matCash);
    stack.position.y = 0.45; grp.add(stack);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.36), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }));
    band.position.y = 0.45; grp.add(band);
    this.world.toLocal(gx, gy, gz, grp.position);
    this.scene.add(grp);
    this.cashDrops.push({ gx, gy, gz, amount, timer: 45, mesh: grp });
  },

  _updateCashDropsAndHeist(dt, focusGx, focusGy, focusGz) {
    // 1. Wasted/Busted Ragdoll + Cinematic Overlay Countdown -> Respawn at Nearest Garage!
    if (this._wastedTimer > 0) {
      this._wastedTimer = Math.max(0, this._wastedTimer - dt);
      if (this.playerDead && this._ragdollState && this.localAvatar) {
        const rg = this._ragdollState;
        rg.vy -= 18.5 * dt;
        this.playerFoot.x += rg.vx * dt;
        this.playerFoot.y += rg.vy * dt;
        this.playerFoot.z += rg.vz * dt;
        const ghR = Math.max(KK.SEA_LEVEL || -32, this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, false).height);
        if (this.playerFoot.y <= ghR + 0.15) {
          this.playerFoot.y = ghR + 0.15;
          rg.vy = 0; rg.vx *= Math.exp(-6 * dt); rg.vz *= Math.exp(-6 * dt);
          rg.spinX *= Math.exp(-6 * dt); rg.spinZ *= Math.exp(-6 * dt);
        }
        rg.rotX = Math.min(Math.PI * 0.48, rg.rotX + rg.spinX * dt);
        rg.rotZ += rg.spinZ * dt;
        this.world.toLocal(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, this.localAvatar.position);
        this.localAvatar.rotation.set(rg.rotX, this.playerFoot.yaw || 0, rg.rotZ);
        if (this.localAvatar.userData && this.localAvatar.userData.animate) {
          this.localAvatar.userData.animate(0, false, false, false, false, null, { isDead: true });
        }
      }
      if (this._wastedTimer <= 0) {
        const ov = document.getElementById("status-overlay");
        if (ov) ov.classList.add("hidden");
        if (this._pendingGarageRespawn) {
          this._pendingGarageRespawn = false;
          this._respawnAtNearestGarage();
        } else {
          this.ui.toast("🚔 Bail posted! Wanted level cleared — you are free to go.");
        }
      }
    }

    // 1B. Shell-Shock Vision Blur/Vignette & Blood Flash Decay (display:none when idle = zero compositor blur cost!)
    const ssEl = this._elShellShock || (this._elShellShock = document.getElementById("shellshock-overlay"));
    if (this._shellShockTimer > 0) {
      this._shellShockTimer = Math.max(0, this._shellShockTimer - dt);
      const op = Math.min(0.88, (this._shellShockPower || 0.5) * Math.min(1.0, this._shellShockTimer / 1.1));
      if (ssEl) {
        if (ssEl.style.display !== "block") ssEl.style.display = "block";
        ssEl.style.opacity = op.toFixed(2);
      }
      if (this._shellShockTimer <= 0) this._shellShockPower = 0;
    } else if (ssEl && ssEl.style.display !== "none") {
      ssEl.style.opacity = "0";
      ssEl.style.display = "none";
    }
    const blEl = this._elBloodVig || (this._elBloodVig = document.getElementById("blood-vignette"));
    if (this._bloodFlashTimer > 0) {
      this._bloodFlashTimer = Math.max(0, this._bloodFlashTimer - dt * 1.4);
      if (blEl) {
        if (blEl.style.display !== "block") blEl.style.display = "block";
        blEl.style.opacity = Math.min(0.85, this._bloodFlashTimer * 1.25).toFixed(2);
      }
    } else if (blEl && blEl.style.display !== "none") {
      blEl.style.opacity = "0";
      blEl.style.display = "none";
    }

    // 1C. On-Foot Monster / Cryptid & Skinwalker Lethality (STRICTLY ZERO player HP dmg inside any vehicle!)
    if (this._monsterDmgCd > 0) this._monsterDmgCd = Math.max(0, this._monsterDmgCd - dt);
    if (this.onFoot && !this.playerDead && !this.ridingWithPeerId && !this.ridingPlanePeerId && this._monsterDmgCd <= 0) {
      const fx = this.playerFoot.x, fy = this.playerFoot.y, fz = this.playerFoot.z;
      if (this.cryptids && this.cryptids.allList) {
        for (const c of this.cryptids.allList) {
          if (!c || c.state === "dormant") continue;
          const dC = Math.hypot((c.gx || 0) - fx, (c.gz || 0) - fz);
          const hitR = (c.kind === "godzilla") ? 11.5 : ((c.kind === "trex" || c.kind === "sandworm") ? 5.2 : 3.0);
          if (dC < hitR && Math.abs((c.gy || 0) - fy) < 7.0) {
            this._monsterDmgCd = 1.65;
            const lethal = (c.kind === "godzilla" || c.kind === "trex" || c.kind === "sandworm");
            const kAng = Math.atan2(fx - (c.gx || 0), fz - (c.gz || 0));
            this.damageLocalPlayer(lethal ? 120 : 42, (c.name || c.kind || "Cryptid").toUpperCase(), { x: Math.sin(kAng) * 14, y: 7.5, z: Math.cos(kAng) * 14 });
            break;
          }
        }
      }
      if (this._monsterDmgCd <= 0 && this.skinwalker && this.skinwalker.active) {
        const dSw = Math.hypot((this.skinwalker.gx || 0) - fx, (this.skinwalker.gz || 0) - fz);
        if (dSw < 2.8 && Math.abs((this.skinwalker.gy || 0) - fy) < 3.5) {
          this._monsterDmgCd = 1.65;
          const kAng = Math.atan2(fx - this.skinwalker.gx, fz - this.skinwalker.gz);
          this.damageLocalPlayer(48, "SKINWALKER", { x: Math.sin(kAng) * 9, y: 4.5, z: Math.cos(kAng) * 9 });
        }
      }
    }

    // 2. Passive out-of-combat health regeneration up to 50 HP
    if (!this.playerDead && (this.playerHp || 100) < 50 && (performance.now() - (this._lastPlayerDmgAt || 0)) > 6500) {
      this.playerHp = Math.min(50, this.playerHp + dt * 5.0);
    }
    // 3. Auto-trigger Armory Holdup if aiming gun directly at Armory pad for 1.4s!
    if (this.onFoot && !this.playerDead && this.footAiming && this.equippedWeaponId && !(this.activeHeist && this.activeHeist.active)) {
      const nearA = this.world.getNearbyTownInteraction(this.playerFoot.x, this.playerFoot.z);
      if (nearA && nearA.type === "armory") {
        this._armoryAimHold = (this._armoryAimHold || 0) + dt;
        if (this._armoryAimHold >= 1.4) { this._armoryAimHold = 0; this.startArmoryHoldup(); }
      } else { this._armoryAimHold = 0; }
    } else { this._armoryAimHold = 0; }

    // 4. Active Village Armory / Vault Holdup holdout timer
    if (this.activeHeist && this.activeHeist.active) {
      const h = this.activeHeist;
      const dH = Math.hypot(focusGx - h.gx, focusGz - h.gz);
      if (dH > 32) {
        this.activeHeist = null;
        this.ui.toast(`❌ Fled ${h.townName} before clearing the vault — Holdup aborted!`, true);
      } else {
        h.timer -= dt;
        if (h.timer <= 0) {
          this.money += h.payout;
          this._heistCount = (this._heistCount || 0) + 1;
          if (this.audio && this.audio.playAchievementChime) this.audio.playAchievementChime(true);
          if (this.progression) {
            this.progression.addXp(240, `Armory Holdup (${h.townName})`);
            this.progression.unlock("first_holdup");
            if (this._heistCount >= 3) this.progression.unlock("heist_master");
          }
          this.ui.toast(`💰 VAULT CLEARED! Bagged +$${h.payout.toLocaleString()} at ${h.townName}! ESCAPE THE MILITSIYA!`);
          this.activeHeist = null;
          this._saveProgress();
        }
      }
    }

    // 5. Spinning collectible cash drops!
    for (let i = this.cashDrops.length - 1; i >= 0; i--) {
      const cd = this.cashDrops[i];
      cd.timer -= dt;
      if (cd.mesh) {
        this.world.toLocal(cd.gx, cd.gy, cd.gz, cd.mesh.position);
        cd.mesh.rotation.y += dt * 2.8;
      }
      const dC = Math.hypot(cd.gx - focusGx, cd.gz - focusGz);
      if (dC < 3.6 && Math.abs(cd.gy - focusGy) < 3.5) {
        this.money += cd.amount;
        if (this.audio && this.audio.playCash) this.audio.playCash();
        this.ui.toast(`💵 Picked up $${cd.amount.toLocaleString()} cash stack!`);
        if (cd.mesh) { this.scene.remove(cd.mesh); if (this._disposeObject3D) this._disposeObject3D(cd.mesh); }
        this.cashDrops.splice(i, 1);
      } else if (cd.timer <= 0) {
        if (cd.mesh) { this.scene.remove(cd.mesh); if (this._disposeObject3D) this._disposeObject3D(cd.mesh); }
        this.cashDrops.splice(i, 1);
      }
    }
  },

  _clearPoliceRoadblocks() {
    for (const rb of this.policeRoadblocks) {
      if (rb.lights) {
        for (const lc of rb.lights) {
          if (lc && lc.rig && lc.rig.root) {
            if (rb.group) rb.group.remove(lc.rig.root);
            this.scene.add(lc.rig.root);
            this._releasePoliceRig("jimny", lc);
          }
        }
      }
      if (rb.group) { this.scene.remove(rb.group); if (this._disposeObject3D) this._disposeObject3D(rb.group); }
    }
    this.policeRoadblocks = [];
  },

  _spawnPoliceRoadblock(focusGx, focusGz, dirYaw) {
    if (this.policeRoadblocks.length >= 2) return;
    const dist = 280 + Math.random() * 100;
    const gx = focusGx + Math.sin(dirYaw) * dist;
    const gz = focusGz + Math.cos(dirYaw) * dist;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const gy = this.world.getTerrainInfo(gx, gz, false).height;
    if (gy < seaL + 1.0) return;

    const grp = new THREE.Group();
    const perpYaw = dirYaw + Math.PI * 0.5;
    const c1 = this._buildMilitiaPatrolRig("jimny");
    c1.rig.root.position.set(-4.8, 0.52, 0);
    c1.rig.root.rotation.y = 0.25;
    grp.add(c1.rig.root);
    const c2 = this._buildMilitiaPatrolRig("jimny");
    c2.rig.root.position.set(4.8, 0.52, 0);
    c2.rig.root.rotation.y = -0.25;
    grp.add(c2.rig.root);

    // Striped barrier + glowing red road flares + 4★+ TIRE-POPPING SPIKE STRIP across center gap!
    const hasSpikes = (this.wantedStars >= 4);
    const barMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.9, 0.25), barMat);
    bar.position.set(0, 0.55, 0); grp.add(bar);
    let spikeMesh = null;
    if (hasSpikes) {
      spikeMesh = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 0.55), new THREE.MeshStandardMaterial({ color: 0x1e2226, metalness: 0.85, roughness: 0.35 }));
      spikeMesh.position.set(0, 0.08, 1.4); grp.add(spikeMesh);
    }
    const flareMat = new THREE.MeshBasicMaterial({ color: 0xff2233 });
    for (const fx of [-3.2, 0, 3.2]) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), flareMat);
      fl.position.set(fx, 0.22, 2.2); grp.add(fl);
    }

    this.world.toLocal(gx, gy, gz, grp.position);
    grp.rotation.y = dirYaw;
    this.scene.add(grp);
    this.policeRoadblocks.push({ gx, gy, gz, yaw: dirYaw, hasSpikes, spikesUsed: false, group: grp, lights: [c1, c2] });
    // #21 Roadblock flares & flashing lights show ahead without text spam
  },

  cycleRadioStation() {
    this.radioStation = ((this.radioStation || 0) + 1) % 5;
    const names = [
      "🔇 Radio OFF",
      "📻 OBLAST SYNTH FM",
      "📻 ZOLOTOY HARDBASS 104.5",
      "📻 TAIGA NIGHT LO-FI",
      "🎻 OBLAST SYMPHONY 107.7 (ODE TO JOY & ANTHEM)"
    ];
    if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
    this.ui.toast(`Radio [.]: ${names[this.radioStation]}`);
  },

  addWantedStars(delta = 1, reason = "Crime") {
    if (KK.RaceTimer && KK.RaceTimer.isRacingOrStaged && KK.RaceTimer.isRacingOrStaged(this)) return;
    const prev = this.wantedStars || 0;
    this.wantedStars = Math.min(5, Math.max(prev, prev + (delta || 1)));
    this.wantedDecayTimer = 38 + this.wantedStars * 8;
    this.bustedTimer = 0;
    if (this.progression) {
      if (this.wantedStars >= 1) this.progression.unlock("wanted_1");
      if (this.wantedStars >= 3) this.progression.unlock("wanted_3");
      if (this.wantedStars >= 5) this.progression.unlock("wanted_5");
    }
    if (this.wantedStars > prev && this.ui) {
      const starsStr = "★".repeat(this.wantedStars) + "☆".repeat(5 - this.wantedStars);
      this.ui.toast(`🚨 WANTED ${starsStr} (${reason}) — Evade Soviet Militsiya or Respray at a Garage!`, true);
    }
    if (this.audio && this.audio.playMilitiaSirenPulse) this.audio.playMilitiaSirenPulse(0.65, 1.0, this.wantedStars >= 3);
  },

  _releasePoliceRig(tier, builtObj) {
    if (!builtObj || !builtObj.rig || !builtObj.rig.root) return;
    builtObj.rig.root.visible = false;
    const pool = this._policeRigPool[tier];
    if (pool && pool.length < 5) {
      pool.push(builtObj);
    } else {
      this.scene.remove(builtObj.rig.root);
      if (this._disposeObject3D) this._disposeObject3D(builtObj.rig.root);
    }
  },

  clearWantedLevel(toastMsg = null) {
    this.wantedStars = 0;
    this.wantedDecayTimer = 0;
    this.bustedTimer = 0;
    for (const p of this.militiaPatrols) {
      if (p._built) this._releasePoliceRig(p.tier || "jimny", p._built);
      else if (p.rig && p.rig.root) { this.scene.remove(p.rig.root); if (this._disposeObject3D) this._disposeObject3D(p.rig.root); }
    }
    this.militiaPatrols = [];
    this._clearPoliceRoadblocks();
    if (this.network && this.network.mode !== "offline" && this.network.send) {
      this.network.send({ type: "police_sync", patrols: [] });
    }
    if (toastMsg && this.ui) this.ui.toast(toastMsg);
  },

  _buildMilitiaPatrolRig(tier = "jimny") {
    // v20.0 POOLED & GPU-OPTIMIZED REAL IN-GAME VEHICLE MODELS (0 Dynamic SpotLights, 0 EngineBay Bloat, 0 Shadow Overhead!):
    const vid = (tier === true) ? "btr80" : ((tier === false) ? "jimny" : tier);
    const pool = this._policeRigPool && this._policeRigPool[vid];
    if (pool && pool.length > 0) {
      const reused = pool.pop();
      reused.rig.root.position.set(0, 0, 0);
      reused.rig.root.rotation.set(0, 0, 0);
      reused.rig.root.visible = true;
      return reused;
    }
    const isHeavy   = (vid === "btr80");
    const isTank    = (vid === "t72");
    const isLambo   = (vid === "toroferro_v12");
    const isGtr     = (vid === "gtr_r35");
    const isRover   = (vid === "rangerover");
    const isKomodo  = (vid === "komodo_turret");
    const isZolotoy = isLambo || isGtr || isRover || isKomodo;
    const fakeState = KK.createDefaultVehicleState(vid);
    fakeState.paintColor = isLambo ? "#f8fafc"
      : (isGtr ? "#0f172a"
      : (isRover ? "#064e3b"
      : (isKomodo ? "#111827"
      : (isTank ? "#1f2822" : (isHeavy ? "#2e3d2e" : "#e8b923")))));
    fakeState.upgrades.ledLightbar = false;
    if (isHeavy) fakeState.upgrades.btrTurret = true;

    // 4th arg isStaticProp = true skips heavy PointLight/SpotLight & hidden EngineBay meshes (80% faster!)
    const rig = KK.VehicleBuilder.buildVehicle(vid, fakeState, false, true);
    rig.root.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });

    const parentTarget = rig.chassis || rig.root;
    if (!this._militsiyaSharedMats) {
      this._militsiyaSharedMats = {
        blue: new THREE.MeshStandardMaterial({ color: 0x154c9e, roughness: 0.42, metalness: 0.18 }),
        bar:  new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.55, metalness: 0.65 }),
        zolGreen: new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.30, metalness: 0.35 }),
        zolGold:  new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.28, metalness: 0.65 })
      };
    }
    const matBlue   = this._militsiyaSharedMats.blue;
    const matBar    = this._militsiyaSharedMats.bar;
    const matLightB = new THREE.MeshBasicMaterial({ color: 0x1ea8ff });
    const matLightR = new THREE.MeshBasicMaterial({ color: 0xff2233 });

    if (!this._militsiyaDecalCache[vid]) {
      const dCv = document.createElement("canvas");
      dCv.width = 256; dCv.height = 64;
      const dCtx = dCv.getContext("2d");
      dCtx.fillStyle = isZolotoy ? "#065f46" : (isTank ? "#7f1d1d" : "#154c9e");
      dCtx.fillRect(0, 0, 256, 64);
      dCtx.fillStyle = isZolotoy ? "#fcd34d" : "#ffffff";
      dCtx.font = "bold 30px sans-serif"; dCtx.textAlign = "center"; dCtx.textBaseline = "middle";
      dCtx.fillText(
        isZolotoy ? "ZOLOTOY POLICE" : (isTank ? "СПЕЦНАЗ • Т-72Б" : (isHeavy ? "ОМОН • МИЛИЦИЯ" : "МИЛИЦИЯ  02")),
        128, 34
      );
      this._militsiyaDecalCache[vid] = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(dCv), roughness: 0.45 });
    }
    const decalMat = this._militsiyaDecalCache[vid];

    if (vid === "jimny") {
      for (const sx of [-0.85, 0.85]) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 3.10), matBlue);
        stripe.position.set(sx, 0.72, -0.02); parentTarget.add(stripe);
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.30), decalMat);
        sign.position.set(sx + (sx > 0 ? 0.02 : -0.02), 0.72, 0.05);
        sign.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        parentTarget.add(sign);
      }
      const hoodStr = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.03, 0.42), matBlue);
      hoodStr.position.set(0, 1.07, 1.18); parentTarget.add(hoodStr);
      const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.26), matBar);
      barBase.position.set(0, 1.88, 0.08); parentTarget.add(barBase);
      const bulbL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.17, 0.24), matLightB);
      bulbL.position.set(-0.36, 1.97, 0.08); parentTarget.add(bulbL);
      const bulbR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.17, 0.24), matLightR);
      bulbR.position.set(0.36, 1.97, 0.08); parentTarget.add(bulbR);
      const speaker = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.22), matBar);
      speaker.position.set(0, 1.95, 0.10); parentTarget.add(speaker);
    } else if (isZolotoy) {
      const matPolGreen = this._militsiyaSharedMats.zolGreen;
      const matPolGold  = this._militsiyaSharedMats.zolGold;
      const sideX   = isKomodo ? 1.24 : (isRover ? 1.05 : (isGtr ? 0.98 : 0.99));
      const stripeY = isKomodo ? 1.18 : (isRover ? 0.88 : (isGtr ? 0.62 : 0.56));
      const stripeL = isKomodo ? 3.40 : (isRover ? 3.20 : 2.80);
      for (const sx of [-sideX, sideX]) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, stripeL), isRover ? matPolGold : matPolGreen);
        stripe.position.set(sx, stripeY, 0.0); parentTarget.add(stripe);
        if (isRover || isKomodo) {
          const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.32), decalMat);
          sign.position.set(sx + (sx > 0 ? 0.025 : -0.025), stripeY + 0.12, 0.0);
          sign.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
          parentTarget.add(sign);
        }
      }
      const barY = isKomodo ? 2.26 : (isRover ? 1.88 : (isGtr ? 1.38 : 1.18));
      const barZ = isKomodo ? 0.95 : (isRover ? 0.12 : (isGtr ? -0.12 : -0.10));
      const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.20), matBar);
      barBase.position.set(0, barY, barZ); parentTarget.add(barBase);
      const bulbL = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.12, 0.18), matLightB);
      bulbL.position.set(-0.34, barY + 0.06, barZ); parentTarget.add(bulbL);
      const bulbR = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.12, 0.18), matLightR);
      bulbR.position.set(0.34, barY + 0.06, barZ); parentTarget.add(bulbR);
    } else if (isHeavy) {
      for (const sx of [-1.46, 1.46]) {
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 0.44), decalMat);
        sign.position.set(sx, 1.28, -0.2);
        sign.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        parentTarget.add(sign);
      }
      const bulbB = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.22, 8), matLightB);
      bulbB.position.set(-0.78, 2.16, 1.45); parentTarget.add(bulbB);
      const bulbR = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.22, 8), matLightR);
      bulbR.position.set(0.78, 2.16, 1.45); parentTarget.add(bulbR);
    } else if (isTank) {
      const bulbB = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 8), matLightB);
      bulbB.position.set(-0.95, 2.48, -0.9); parentTarget.add(bulbB);
      const bulbR = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 8), matLightR);
      bulbR.position.set(0.95, 2.48, -0.9); parentTarget.add(bulbR);
    }

    const tagLbl = isLambo ? "🚔 ZOLOTOY INTERCEPTOR V12"
      : (isGtr ? "🚔 ZOLOTOY GT-R PURSUIT"
      : (isRover ? "🚔 ZOLOTOY SWAT 4x4"
      : (isKomodo ? "🚔 ZOLOTOY KOMODO 30mm"
      : (isTank ? "★★★★★ SPETSNAZ T-72B" : (isHeavy ? "OMON BTR-80" : "МИЛИЦИЯ 02")))));
    const tagCol = isKomodo ? "#fbbf24" : (isZolotoy ? "#34d399" : (isTank ? "#ff2a48" : (isHeavy ? "#ff9f1c" : "#60a5fa")));
    const tag = KK.VehicleBuilder.createNameSprite(tagLbl, tagCol);
    tag.position.set(0, isKomodo ? 3.55 : (isRover ? 2.75 : (isZolotoy ? 2.25 : (isTank ? 3.8 : (isHeavy ? 3.45 : 2.65)))), 0);
    rig.root.add(tag);
    this.scene.add(rig.root);

    return { rig, matLightB, matLightR, spec: KK.VEHICLES[vid], vid };
  },

  _spawnMilitiaPatrol(focusGx, focusGz) {
    const zc = KK.ZOLOTOY_CITY;
    const inZolotoy = !!(zc && Math.hypot(focusGx - zc.cx, focusGz - zc.cz) < 17500);
    const intel = this._pursuitIntel;
    let tier = "jimny";
    if (inZolotoy) {
      // DEDICATED ELITE ZOLOTOY TASK FORCE FLEET (Never downgrades to mainland Jimnys or slow OMON BTRs!)
      if (this.wantedStars >= 4 && Math.random() < 0.40 && KK.VEHICLES && KK.VEHICLES.komodo_turret) {
        tier = "komodo_turret"; // Zolotoy 30mm Komodo SWAT APC!
      } else if (intel && intel.offroadMode && KK.VEHICLES && KK.VEHICLES.rangerover) {
        tier = "rangerover"; // Zolotoy Tactical SWAT Range Rover (200 km/h off-road pursuit!)
      } else if (Math.random() < 0.42 && KK.VEHICLES && KK.VEHICLES.gtr_r35) {
        tier = "gtr_r35"; // Zolotoy GT-R R35 Highway Interceptor!
      } else {
        tier = "toroferro_v12"; // Zolotoy Police Toroferro V12 Interceptor!
      }
    } else {
      if (this.wantedStars >= 5 && !this.militiaPatrols.some((p) => p.isTank && !p.dead)) tier = "t72";
      else if ((this.wantedStars >= 3 || (intel && intel.antiRam && this.wantedStars >= 2)) && Math.random() < 0.65) tier = "btr80";
    }
    const isHeavy = (tier === "btr80" || tier === "komodo_turret");
    const isTank  = (tier === "t72");
    const isZolotoyUnit = inZolotoy;
    // Safe spawn distance (450–640m away) & NEVER spawn directly ahead of a moving player's nose!
    let ang = Math.random() * Math.PI * 2;
    const dist = 450 + Math.random() * 190;
    if (this.vehicle && this.vehicle.vel) {
      const pv = Math.hypot(this.vehicle.vel.x || 0, this.vehicle.vel.z || 0);
      if (pv > 15) {
        const pYaw = Math.atan2(this.vehicle.vel.x || 0, this.vehicle.vel.z || 0);
        let dA = ang - pYaw;
        while (dA > Math.PI) dA -= Math.PI * 2;
        while (dA < -Math.PI) dA += Math.PI * 2;
        if (Math.abs(dA) < 0.65) ang = pYaw + (dA >= 0 ? 0.95 : -0.95);
      }
    }
    const gx = focusGx + Math.cos(ang) * dist;
    const gz = focusGz + Math.sin(ang) * dist;
    // Never spawn police inside any racetrack perimeter!
    for (const tz of (KK.SMOOTH_TARMAC_ZONES || [])) {
      if (tz && tz.isGpCircuit && Math.hypot(gx - tz.cx, gz - tz.cz) < Math.max(tz.rx || 1200, tz.rz || 1200) + 150) return;
    }
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const gy = this.world.getTerrainInfo(gx, gz, true).height;
    if (gy < seaL + 0.8) return;
    if (this.world.resolveBuildingCollision && this.world.resolveBuildingCollision(gx, gz, gy, 3.0, 3.0).hit) return;
    const built = this._buildMilitiaPatrolRig(tier);
    this.world.toLocal(gx, gy + 0.55, gz, built.rig.root.position);
    const wCnt = (built.spec && built.spec.wheels) ? built.spec.wheels.length : 4;
    const unitHp = isTank ? 1200 : (tier === "komodo_turret" ? 950 : (isHeavy ? 680 : (isZolotoyUnit ? 600 : 280)));
    const unitSpd = isTank ? 22 : (tier === "komodo_turret" ? 48 : (isHeavy ? 29 : (tier === "rangerover" ? 58 : ((tier === "toroferro_v12" || tier === "gtr_r35") ? 93 : 42))));
    this.militiaPatrols.push({
      id: this._nextPatrolId++,
      _built: built,
      tier, isHeavy, isTank, isZolotoyUnit,
      rig: built.rig,
      spec: built.spec,
      matLightB: built.matLightB,
      matLightR: built.matLightR,
      gx, gy, gz,
      vx: 0, vz: 0, spd: 0,
      yaw: Math.atan2(focusGx - gx, focusGz - gz),
      pitch: 0, roll: 0, desPitch: 0, desRoll: 0,
      slopeTick: 0,
      steerAngle: 0,
      wheelSpin: 0,
      wheelOffsets: new Array(wCnt).fill(-0.22),
      wheelSpins: new Array(wCnt).fill(0),
      turretYaw: 0,
      gunPitch: 0,
      fireCd: isZolotoyUnit ? (0.85 + Math.random() * 0.55) : (1.4 + Math.random() * 1.1),
      burstLeft: 0,
      empLockSec: 0,
      empCd: 0,
      flankSide: Math.random() < 0.5 ? -1 : 1,
      hp: unitHp,
      maxHp: unitHp,
      maxSpd: unitSpd,
      spinVel: 0,
      stuckTime: 0,
      reverseTimer: 0,
      dead: false, deadTimer: 0
    });
  },

  _damageMilitiaPatrolsAt(gx, gy, gz, radius = 8, dmg = 50) {
    if (this.militiaPatrols && this.militiaPatrols.length > 0) {
      for (const pat of this.militiaPatrols) {
        if (pat.dead) continue;
        const d = Math.hypot(pat.gx - gx, pat.gz - gz);
        if (d > radius + 3.0 || Math.abs(pat.gy - gy) > radius + 5) continue;
        pat.hp -= dmg * Math.max(0.35, 1.0 - d / (radius + 3.4));
        if (pat.hp <= 0) {
          pat.dead = true;
          pat.deadTimer = 7.5;
          if (this.particles) this.particles.emitCrashBurst(pat.gx, pat.gy + 1.5, pat.gz, pat.isTank ? 3.2 : 2.4, "rock", this.weather ? this.weather.weather : "clear");
          if (this.audio && this.audio.playTank125mmBlast) {
            const lpP = this._getLiveListenerPos ? this._getLiveListenerPos() : this.vehicle.pos;
            this.audio.playTank125mmBlast(pat.isTank ? 125 : 95, Math.hypot(pat.gx - lpP.x, pat.gz - lpP.z));
          }
          this._spawnCashDrop(pat.gx, pat.gy, pat.gz, pat.isTank ? 1200 : (pat.isHeavy ? 650 : 350));
          if (this.progression) {
            if (pat.isTank) this.progression.unlock("tank_duelist");
            else if (pat.isHeavy) this.progression.unlock("btr_killer");
            else this.progression.unlock("cop_breaker");
          }
          this.addWantedStars(1, `Destroyed ${pat.isTank ? "Spetsnaz T-72B" : (pat.isHeavy ? "OMON BTR-80" : "Militsiya Jimny")}`);
          this.ui.toast(`💥 ${pat.isTank ? "SPETSNAZ T-72B" : (pat.isHeavy ? "OMON BTR-80" : "MILITSIYA JIMNY")} DISABLED! Grab the cash drop!`, true);
        }
      }
    }
    if (this.remotePolicePatrols && this.remotePolicePatrols.size > 0 && this.network && this.network.send) {
      for (const [ownerPid, arr] of this.remotePolicePatrols.entries()) {
        for (const rp of arr) {
          if (rp.dead) continue;
          const d = Math.hypot(rp.gx - gx, rp.gz - gz);
          if (d <= radius + 3.0 && Math.abs(rp.gy - gy) <= radius + 5) {
            this.network.send({ type: "police_hit", ownerPeerId: ownerPid, patrolId: rp.id, dmg: Math.round(dmg) });
          }
        }
      }
    }
  },

  _applyRemotePoliceHit(msg) {
    if (!msg || !this.militiaPatrols) return;
    const pat = this.militiaPatrols.find((p) => p.id === msg.patrolId && !p.dead);
    if (!pat) return;
    pat.hp -= (Number(msg.dmg) || 40);
    if (pat.hp <= 0) {
      pat.dead = true; pat.deadTimer = 7.5;
      if (this.particles) this.particles.emitCrashBurst(pat.gx, pat.gy + 1.5, pat.gz, 2.5, "rock", this.weather ? this.weather.weather : "clear");
      if (this.audio && this.audio.playTank125mmBlast) {
        const lpP = this._getLiveListenerPos ? this._getLiveListenerPos() : this.vehicle.pos;
        this.audio.playTank125mmBlast(95, Math.hypot(pat.gx - lpP.x, pat.gz - lpP.z));
      }
      this._spawnCashDrop(pat.gx, pat.gy, pat.gz, pat.isTank ? 1200 : (pat.isHeavy ? 650 : 350));
      this.ui.toast(`💥 Ally disabled your pursuing ${pat.isTank ? "T-72B" : (pat.isHeavy ? "OMON BTR-80" : "Militsiya Jimny")}!`);
    }
  },

  _clearRemotePoliceForPeer(peerId) {
    const arr = this.remotePolicePatrols.get(peerId);
    if (arr) {
      for (const p of arr) {
        if (p.rig && p.rig.root) { this.scene.remove(p.rig.root); if (this._disposeObject3D) this._disposeObject3D(p.rig.root); }
      }
      this.remotePolicePatrols.delete(peerId);
    }
  },

  _applyRemotePoliceSync(msg) {
    if (!msg || !msg.peerId || !Array.isArray(msg.patrols)) return;
    const pid = msg.peerId;
    if (msg.patrols.length === 0) { this._clearRemotePoliceForPeer(pid); return; }
    let arr = this.remotePolicePatrols.get(pid) || [];
    const seen = new Set();
    for (const d of msg.patrols) {
      seen.add(d.id);
      let entry = arr.find((x) => x.id === d.id);
      if (!entry || entry.tier !== d.t) {
        if (entry && entry.rig && entry.rig.root) { this.scene.remove(entry.rig.root); if (this._disposeObject3D) this._disposeObject3D(entry.rig.root); }
        const built = this._buildMilitiaPatrolRig(d.t || "jimny");
        this.scene.add(built.rig.root);
        const wCnt = (built.spec && built.spec.wheels) ? built.spec.wheels.length : 4;
        const fresh = {
          id: d.id, tier: d.t || "jimny", isHeavy: d.t === "btr80", isTank: d.t === "t72",
          rig: built.rig, spec: built.spec, matLightB: built.matLightB, matLightR: built.matLightR,
          gx: d.x, gy: d.y, gz: d.z, tx: d.x, ty: d.y, tz: d.z,
          yaw: d.yw || 0, pitch: d.pt || 0, roll: d.rl || 0, spd: d.sp || 0,
          turretYaw: d.ty || 0, gunPitch: d.gp || 0, dead: !!d.dd,
          wheelSpin: 0, wheelOffsets: new Array(wCnt).fill(-0.22), wheelSpins: new Array(wCnt).fill(0),
          lastSeen: performance.now()
        };
        if (entry) arr[arr.indexOf(entry)] = fresh; else arr.push(fresh);
      } else {
        entry.tx = d.x; entry.ty = d.y; entry.tz = d.z;
        entry.yaw = d.yw || 0; entry.pitch = d.pt || 0; entry.roll = d.rl || 0;
        entry.spd = d.sp || 0; entry.turretYaw = d.ty || 0; entry.gunPitch = d.gp || 0;
        entry.dead = !!d.dd; entry.lastSeen = performance.now();
      }
    }
    for (let i = arr.length - 1; i >= 0; i--) {
      if (!seen.has(arr[i].id)) {
        if (arr[i].rig && arr[i].rig.root) { this.scene.remove(arr[i].rig.root); if (this._disposeObject3D) this._disposeObject3D(arr[i].rig.root); }
        arr.splice(i, 1);
      }
    }
    this.remotePolicePatrols.set(pid, arr);
  },

  _updateRemotePolicePatrols(dt) {
    if (!this.remotePolicePatrols || this.remotePolicePatrols.size === 0) return;
    const nowMs = performance.now();
    const blinkPhase = Math.floor(nowMs / 155) % 2;
    const fLerp = Math.min(1, dt * 10);
    for (const [pid, arr] of Array.from(this.remotePolicePatrols.entries())) {
      for (let i = arr.length - 1; i >= 0; i--) {
        const p = arr[i];
        if (nowMs - (p.lastSeen || 0) > 6500) {
          if (p.rig && p.rig.root) { this.scene.remove(p.rig.root); if (this._disposeObject3D) this._disposeObject3D(p.rig.root); }
          arr.splice(i, 1);
          continue;
        }
        p.gx += (p.tx - p.gx) * fLerp;
        p.gy += (p.ty - p.gy) * fLerp;
        p.gz += (p.tz - p.gz) * fLerp;
        p.wheelSpin += (p.spd / 0.44) * dt;
        for (let wi = 0; wi < p.wheelSpins.length; wi++) p.wheelSpins[wi] = p.wheelSpin;
        if (p.rig) {
          this.world.toLocal(p.gx, p.gy + (p.isTank ? 0.65 : (p.isHeavy ? 0.62 : 0.56)), p.gz, p.rig.root.position);
          p.rig.root.rotation.order = "YXZ";
          p.rig.root.rotation.set(p.pitch, p.yaw, p.roll);
          if (p.rig.updateVisuals) {
            p.rig.updateVisuals(dt, {
              wheelOffsets: p.wheelOffsets, wheelSpins: p.wheelSpins, blownTires: [], steerAngle: 0,
              camberDeg: 0, toeDeg: 0, headlights: true, glassHp: 100, lightbar: false, hasLightbar: false,
              headlightL: 100, headlightR: 100, wipersOn: false, inCockpitCam: false, isEmpty: false,
              hasPassenger: true, passengerCount: 1, hasBtrTurret: p.isHeavy || p.isTank, turretYaw: p.turretYaw, gunPitch: p.gunPitch,
              braking: false, reversing: false, hazards: false, hoodOpen: false, smokeLevel: p.dead ? 1.0 : 0,
              dirtLevel: 0.2, snowLevel: 0, backfireTimer: 0, cargoTilt: 0, rideHeight: 0,
              thermalMode: this.thermalMode || 0, coolantTemp: 88, egtTemp: 380, barrelHeat: 0, speedKmh: p.spd * 3.6
            });
          }
          if (p.matLightB && p.matLightR) {
            p.matLightB.color.setHex(blinkPhase === 0 ? 0x1ea8ff : 0x091d3b);
            p.matLightR.color.setHex(blinkPhase === 1 ? 0xff1e38 : 0x3b0a12);
          }
        }
      }
      if (arr.length === 0) this.remotePolicePatrols.delete(pid);
    }
  },

  _updateWantedAndPatrols(dt, focusGx, focusGy, focusGz) {
    if (this.wantedStars <= 0) {
      this._pursuitIntel = null;
      return;
    }
    const inPlane = !!(this.planes && this.planes.activePlane);
    const inBoat  = !!(this.boats && this.boats.activeBoat);
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    // ADAPTIVE POLICE COMMANDER INTEL: Learns suspect's live tactics (brake-checks, off-roading, ramming, high-speed, juke bias)!
    if (!this._pursuitIntel) {
      this._pursuitIntel = {
        brakeChecks: 0, antiBrakeCheck: false,
        ramCount: 0, antiRam: false,
        offroadSec: 0, offroadMode: false,
        highSpeedSec: 0, interceptAhead: false,
        jukeBias: 0, prevPlayerSpd: 0, prevPlayerYaw: 0,
        radioCd: 0
      };
    }
    const intel = this._pursuitIntel;
    // Silent adaptation — player infers police counter-tactics purely from their behavior on the road!
    const announceAdapt = () => {};
    if (!this.onFoot && !inPlane && !inBoat && this.vehicle) {
      const curSpdMs = Math.hypot(this.vehicle.vel.x || 0, this.vehicle.vel.z || 0);
      const curKmh = curSpdMs * 3.6;
      // 1. Detect heavy vehicle / aggressive rammer immediately
      if (!intel.antiRam && this.vehicle.spec && (this.vehicle.spec.massKg || 1500) > 3800) {
        intel.antiRam = true;
        announceAdapt("📻 DISPATCH: Suspect in heavy armored/freight rig — DO NOT close-ram! Standoff & target tires!");
      }
      // 2. Detect sudden brake-checking when police are close behind
      if ((intel.prevPlayerSpd - curSpdMs) > 10.5 && curSpdMs < 18 && this.militiaPatrols.some((p) => !p.dead && Math.hypot(p.gx - focusGx, p.gz - focusGz) < 34)) {
        intel.brakeChecks++;
        if (intel.brakeChecks >= 2 && !intel.antiBrakeCheck) {
          intel.antiBrakeCheck = true;
          announceAdapt("📻 DISPATCH: Suspect brake-checking pursuers! Widening flanks & holding 16m rear buffer!");
        }
      }
      intel.prevPlayerSpd += (curSpdMs - intel.prevPlayerSpd) * Math.min(1, dt * 4.0);
      // 3. Detect off-road flight
      const surf = this.vehicle.currentSurface || "asphalt";
      const isOffroad = (surf !== "asphalt" && surf !== "race_tarmac");
      intel.offroadSec = isOffroad ? (intel.offroadSec + dt) : Math.max(0, intel.offroadSec - dt * 0.5);
      if (intel.offroadSec > 8.0 && !intel.offroadMode) {
        intel.offroadMode = true;
        announceAdapt("📻 DISPATCH: Suspect fled off-road! Re-tasking 4x4 Jimny & BTR-80 interceptors!");
      }
      // 4. Detect sustained high-speed highway runner
      intel.highSpeedSec = (curKmh > 175) ? (intel.highSpeedSec + dt) : Math.max(0, intel.highSpeedSec - dt * 0.4);
      if (intel.highSpeedSec > 7.0 && !intel.interceptAhead) {
        intel.interceptAhead = true;
        announceAdapt("📻 DISPATCH: High-speed runner (>175 km/h)! Units cutting ahead to ambush & block!");
      }
      // 5. Learn player's preferred juke side (Left vs Right) when police are close
      const curYaw = Math.atan2(this.vehicle.vel.x || 0, this.vehicle.vel.z || 1);
      if (curSpdMs > 10) {
        let dPY = curYaw - intel.prevPlayerYaw;
        while (dPY > Math.PI) dPY -= Math.PI * 2;
        while (dPY < -Math.PI) dPY += Math.PI * 2;
        if (Math.abs(dPY) > 0.03) intel.jukeBias = Math.max(-1, Math.min(1, intel.jukeBias * 0.96 + Math.sign(dPY) * 0.14));
      }
      intel.prevPlayerYaw = curYaw;
    }

    // 1. Spawn pursuing units (Zolotoy Task Force deploys elite 5-6 unit packs at 4-5★; mainland caps at 4!)
    const zcNow = KK.ZOLOTOY_CITY;
    const inZolotoyNow = !!(zcNow && Math.hypot(focusGx - zcNow.cx, focusGz - zcNow.cz) < 17500);
    const maxPatrols = inZolotoyNow
      ? Math.min(6, Math.ceil(this.wantedStars * 1.25))
      : Math.min(4, Math.ceil(this.wantedStars * 0.8));
    const alivePatrols = this.militiaPatrols.filter((p) => !p.dead);
    if (!inPlane && !inBoat && alivePatrols.length < maxPatrols && Math.random() < dt * (inZolotoyNow ? 0.65 : 0.45)) {
      this._spawnMilitiaPatrol(focusGx, focusGz);
    }
    // Spawn 3★+ Police Roadblocks (up to 2 staggered roadblocks in Zolotoy with full-lane 9.5m spike strips!)
    const maxRoadblocks = inZolotoyNow ? 2 : 1;
    if (this.wantedStars >= 3 && !this.onFoot && !inPlane && !inBoat && this.vehicle && (this.vehicle.speedKmh || 0) > 35 && this.policeRoadblocks.length < maxRoadblocks && Math.random() < dt * (inZolotoyNow ? 0.22 : 0.14)) {
      const fwdV = this._tmpLoopV1.set(0, 0, 1).applyQuaternion(this.vehicle.quat);
      this._spawnPoliceRoadblock(focusGx, focusGz, Math.atan2(fwdV.x, fwdV.z));
    }

    // Update roadblocks (lights, spike-strip tire pop & cleanup when far behind)
    const blinkPhase = Math.floor(performance.now() / 155) % 2;
    for (let ri = this.policeRoadblocks.length - 1; ri >= 0; ri--) {
      const rb = this.policeRoadblocks[ri];
      const dRb = Math.hypot(rb.gx - focusGx, rb.gz - focusGz);
      if (dRb > 680) {
        if (rb.lights) {
          for (const lc of rb.lights) {
            if (lc && lc.rig && lc.rig.root) {
              if (rb.group) rb.group.remove(lc.rig.root);
              this.scene.add(lc.rig.root);
              this._releasePoliceRig("jimny", lc);
            }
          }
        }
        if (rb.group) { this.scene.remove(rb.group); if (this._disposeObject3D) this._disposeObject3D(rb.group); }
        this.policeRoadblocks.splice(ri, 1);
        continue;
      }
      if (rb.group) this.world.toLocal(rb.gx, rb.gy, rb.gz, rb.group.position);
      for (const lc of rb.lights) {
        if (lc.matLightB && lc.matLightR) {
          lc.matLightB.color.setHex(blinkPhase === 0 ? 0x1ea8ff : 0x091d3b);
          lc.matLightR.color.setHex(blinkPhase === 1 ? 0xff1e38 : 0x3b0a12);
        }
      }
      const spikeRad = inZolotoyNow ? 9.5 : 4.8;
      if (rb.hasSpikes && !rb.spikesUsed && !this.onFoot && !inPlane && !inBoat && this.vehicle && !this.vehicle.spec.isTracked && dRb < spikeRad) {
        rb.spikesUsed = true;
        if (!this.vehicle.vState.blownTires) this.vehicle.vState.blownTires = this.vehicle.spec.wheels.map(() => false);
        this.vehicle.vState.blownTires[0] = true;
        if (this.vehicle.vState.blownTires.length > 1) this.vehicle.vState.blownTires[1] = true;
        if (this.audio && this.audio.playTirePop) this.audio.playTirePop();
        this.ui.toast(inZolotoyNow ? "🛞 HIT ZOLOTOY FULL-LANE SPIKE STRIP! Front tires shredded!" : "🛞 HIT MILITSIYA SPIKE STRIP! Front tires shredded!", true);
      }
    }

    // 2. Realistic driving physics, terrain slope alignment, PIT flanking & live BTR-80 / T-72B combat!
    let closestDist = 9999;
    const tgtVx = (!this.onFoot && !inPlane && !inBoat && this.vehicle) ? (this.vehicle.vel.x || 0) : 0;
    const tgtVz = (!this.onFoot && !inPlane && !inBoat && this.vehicle) ? (this.vehicle.vel.z || 0) : 0;

    for (let i = this.militiaPatrols.length - 1; i >= 0; i--) {
      const p = this.militiaPatrols[i];
      const rootObj = p.rig ? p.rig.root : null;
      if (p.dead) {
        p.deadTimer -= dt;
        p.spd *= Math.exp(-3.5 * dt);
        if (this.particles && Math.random() < dt * 9) {
          this.particles.emitRGB(p.gx, p.gy + 1.4, p.gz, (Math.random() - 0.5) * 1.4, 4.2, (Math.random() - 0.5) * 1.4, 0.22, 0.22, 0.22, 0.65, 1.4, 1.3);
        }
        if (p.deadTimer <= 0) {
          if (p._built) this._releasePoliceRig(p.tier || "jimny", p._built);
          else if (rootObj) { this.scene.remove(rootObj); if (this._disposeObject3D) this._disposeObject3D(rootObj); }
          this.militiaPatrols.splice(i, 1);
        }
        continue;
      }

      const rawDx = focusGx - p.gx, rawDz = focusGz - p.gz;
      const dist = Math.hypot(rawDx, rawDz);
      if (dist > 780) {
        if (p._built) this._releasePoliceRig(p.tier || "jimny", p._built);
        else if (rootObj) { this.scene.remove(rootObj); if (this._disposeObject3D) this._disposeObject3D(rootObj); }
        this.militiaPatrols.splice(i, 1);
        continue;
      }
      if (dist < closestDist) closestDist = dist;

      // ADAPTIVE SQUAD-COMMANDER TACTICS (Dynamically adapts roles & counters brake-checks, ramming, high-speed & juke bias!)
      const isLambo = (p.tier === "toroferro_v12");
      const tgtSpdNow = Math.hypot(tgtVx, tgtVz);
      const tgtUx = tgtSpdNow > 1.5 ? (tgtVx / tgtSpdNow) : (rawDx / Math.max(1, dist));
      const tgtUz = tgtSpdNow > 1.5 ? (tgtVz / tgtSpdNow) : (rawDz / Math.max(1, dist));
      const tgtRx = -tgtUz, tgtRz = tgtUx;
      // Dynamic role based on relative position (unit ahead becomes Rolling Blocker; trailing units PIT or Flank!)
      const relAlong = (p.gx - focusGx) * tgtUx + (p.gz - focusGz) * tgtUz;
      const role = (relAlong > 8 && dist < 85) ? 2 : ((p.id || i) % 2);
      const leadScale = (intel && intel.interceptAhead) ? 2.25 : 1.35;
      const leadT = Math.min(leadScale, dist / (isLambo ? 42 : 32));
      let goalX = focusGx + tgtVx * leadT;
      let goalZ = focusGz + tgtVz * leadT;
      const biasSide = (intel && Math.abs(intel.jukeBias) > 0.25) ? Math.sign(intel.jukeBias) : p.flankSide;
      if (!p.isHeavy && !p.isTank && dist < 68) {
        if (intel && intel.antiRam) {
          // Learned suspect is a rammer/heavy rig -> hold smart standoff flanking orbit & shoot tires!
          goalX += -tgtUx * 14.0 + tgtRx * (p.flankSide * 11.5);
          goalZ += -tgtUz * 14.0 + tgtRz * (p.flankSide * 11.5);
        } else if (role === 0) {
          // PIT Interceptor (or wide staggered rear flank if suspect has been brake-checking!)
          const backOff = (intel && intel.antiBrakeCheck) ? 14.5 : 4.2;
          const sideOff = (intel && intel.antiBrakeCheck) ? (p.flankSide * 6.5) : (biasSide * 2.5);
          goalX += -tgtUx * backOff + tgtRx * sideOff;
          goalZ += -tgtUz * backOff + tgtRz * sideOff;
        } else if (role === 1) {
          // Escape-Cut Flanker: preemptively shades toward player's learned favorite juke side!
          goalX += tgtUx * 3.5 + tgtRx * (biasSide * 4.4);
          goalZ += tgtUz * 3.5 + tgtRz * (biasSide * 4.4);
        } else {
          // Front Rolling Block / Cut-Off: pulls ahead in player's lane & forces deceleration!
          goalX += tgtUx * 16.0 + tgtRx * (biasSide * 2.2);
          goalZ += tgtUz * 16.0 + tgtRz * (biasSide * 2.2);
        }
      }

      // ACTIVE FORWARD OBSTACLE-AVOIDANCE WHISKER STEERING (Weaves around trees, boulders & civilian cars!)
      const fxPre = Math.sin(p.yaw), fzPre = Math.cos(p.yaw);
      const rxPre = -fzPre, rzPre = fxPre;
      const scanDist = Math.max(10, Math.min(30, Math.abs(p.spd) * 0.65));
      let avoidSteer = 0;
      if (!p.isTank && dist < 420 && this.world && this.world.activeColliders) {
        const colsA = this.world.activeColliders;
        for (let ci = 0; ci < colsA.length; ci++) {
          const ob = colsA[ci];
          const ox = ob.x - p.gx, oz = ob.z - p.gz;
          if (Math.abs(ox) > scanDist || Math.abs(oz) > scanDist) continue;
          const fwdD = ox * fxPre + oz * fzPre;
          if (fwdD <= 1.0 || fwdD > scanDist) continue;
          const latD = ox * rxPre + oz * rzPre;
          const clearW = (ob.r || 0.9) + 2.4;
          if (Math.abs(latD) < clearW) {
            const urgency = (1.0 - fwdD / scanDist) * 1.4;
            avoidSteer += (latD >= 0 ? -1 : 1) * urgency;
          }
        }
      }
      if (!p.isTank && this.entities && this.entities.npcTraffic) {
        const trA = this.entities.npcTraffic;
        for (let ti = 0; ti < trA.length; ti++) {
          const nc = trA[ti];
          if (!nc || !nc.active) continue;
          const ox = nc.gx - p.gx, oz = nc.gz - p.gz;
          const fwdD = ox * fxPre + oz * fzPre;
          if (fwdD <= 2.0 || fwdD > scanDist) continue;
          const latD = ox * rxPre + oz * rzPre;
          if (Math.abs(latD) < 3.4) {
            avoidSteer += (latD >= 0 ? -1 : 1) * (1.0 - fwdD / scanDist) * 1.25;
          }
        }
      }
      avoidSteer = Math.max(-1.15, Math.min(1.15, avoidSteer));

      const gDx = goalX - p.gx, gDz = goalZ - p.gz;
      const desYaw = Math.atan2(gDx, gDz) + avoidSteer;
      let dy = desYaw - p.yaw;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;

      // Smart Unstuck Reverse Recovery if pinned against a rock/tree/building!
      if (p.reverseTimer > 0) {
        p.reverseTimer = Math.max(0, p.reverseTimer - dt);
        p.spd = -9.5;
        p.yaw += (p.flankSide || 1) * 1.9 * dt;
        p.steerAngle = (p.flankSide || 1) * -0.5;
      } else if (Math.abs(p.spinVel || 0) > 0.08) {
        p.yaw += p.spinVel * dt;
        p.spinVel *= Math.max(0, 1 - dt * 3.2);
      } else {
        p.spinVel = 0;
        const baseTurn = p.isTank ? 1.05 : (p.isHeavy ? 1.35 : (isLambo ? 2.85 : 2.10));
        const speedTurnDamp = p.isTank ? 1.0 : (1.0 / (1.0 + Math.abs(p.spd) * (isLambo ? 0.022 : 0.034)));
        const maxTurnRate = baseTurn * speedTurnDamp;
        const turnAmt = Math.max(-maxTurnRate * dt, Math.min(maxTurnRate * dt, dy));
        p.steerAngle = Math.max(-0.55, Math.min(0.55, dy * 0.9));
        if (p.spd > 0.6 || p.isTank) p.yaw += turnAmt * (p.isTank ? 1.0 : Math.min(1.0, p.spd / 4.0));
      }

      // High-adrenaline per-tier speed & blistering 320 km/h Zolotoy V12 interceptor acceleration!
      const tierCapSpd = p.isTank ? 22.0 : (p.isHeavy ? 29.0 : (isLambo ? 89.0 : 42.0));
      const effMaxSpd = Math.min(p.maxSpd || tierCapSpd, tierCapSpd);
      const standOff = (intel && intel.antiRam && !p.isHeavy && !p.isTank) ? 20.0 : (p.isTank ? 36.0 : (p.isHeavy ? 22.0 : (role === 2 ? 3.5 : 5.5)));
      const desiredSpd = dist < standOff
        ? Math.min(effMaxSpd, Math.max(14, tgtSpdNow * (role === 0 ? 1.08 : 1.00)))
        : Math.min(effMaxSpd, 20 + (dist - standOff) * 0.78 + this.wantedStars * 3.0);
      const sharpTurnSlow = Math.max(isLambo ? 0.56 : 0.42, 1.0 - Math.abs(dy) * (isLambo ? 0.34 : 0.42));
      const tgtSpd = (p.reverseTimer > 0) ? -10.5 : (desiredSpd * sharpTurnSlow);
      const braking = (tgtSpd < p.spd - 2.0 && p.reverseTimer <= 0);
      const accelMs2 = braking ? (isLambo ? 34.0 : 26.0) : (p.isTank ? 8.0 : (p.isHeavy ? 11.5 : (isLambo ? 31.5 : 15.0)));
      if (p.reverseTimer <= 0) {
        if (p.spd < tgtSpd) p.spd = Math.min(tgtSpd, p.spd + accelMs2 * dt);
        else p.spd = Math.max(tgtSpd, p.spd - accelMs2 * dt);
      }

      // Visual smoke when police unit is damaged (<45% HP) so takedowns feel earned!
      if (this.particles && p.maxHp && p.hp < p.maxHp * 0.45 && Math.random() < dt * 7) {
        const dark = p.hp < p.maxHp * 0.22 ? 0.18 : 0.72;
        this.particles.emitRGB(p.gx, p.gy + 1.05, p.gz, (Math.random() - 0.5) * 0.8, 2.4, (Math.random() - 0.5) * 0.8, dark, dark, dark, 0.48, 0.9, 0.9);
      }

      // Finite lateral tire grip (Zolotoy interceptors have active aero + AWD track grip!)
      const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
      const desVx = fx * p.spd, desVz = fz * p.spd;
      const gripRate = p.isTank ? 8.0 : (p.isHeavy ? 4.2 : (Math.abs(p.spinVel || 0) > 0.2 ? 1.6 : (isLambo ? 5.2 : 3.3)));
      const gripAlpha = Math.min(1, dt * gripRate);
      p.vx = (p.vx || 0) + (desVx - (p.vx || 0)) * gripAlpha;
      p.vz = (p.vz || 0) + (desVz - (p.vz || 0)) * gripAlpha;

      // Real Hard Police-vs-Police Collisions (cops slamming into each other take damage, spin out & spark!)
      let sepX = 0, sepZ = 0;
      const myRad = (p.isTank || p.isHeavy) ? 3.8 : 2.35;
      for (let j = 0; j < this.militiaPatrols.length; j++) {
        if (j === i) continue;
        const o = this.militiaPatrols[j];
        if (!o || o.dead) continue;
        const ox = p.gx - o.gx, oz = p.gz - o.gz;
        const od = Math.hypot(ox, oz);
        const minSep = myRad + ((o.isTank || o.isHeavy) ? 3.8 : 2.35);
        if (od < minSep && od > 0.01) {
          const nxP = ox / od, nzP = oz / od;
          const push = (minSep - od) * 0.60;
          sepX += nxP * push;
          sepZ += nzP * push;
          const relCopSpd = Math.hypot((p.vx || 0) - (o.vx || 0), (p.vz || 0) - (o.vz || 0));
          const bothZolotoy = !!(p.isZolotoyUnit && o.isZolotoyUnit);
          if (!bothZolotoy && relCopSpd > 8.0 && !(p._copHitCd > 0)) {
            p._copHitCd = 0.75; o._copHitCd = 0.75;
            p.hp -= relCopSpd * 1.45;
            o.hp -= relCopSpd * 1.45;
            p.vx += nxP * Math.min(12, relCopSpd * 0.45);
            p.vz += nzP * Math.min(12, relCopSpd * 0.45);
            o.vx -= nxP * Math.min(12, relCopSpd * 0.45);
            o.vz -= nzP * Math.min(12, relCopSpd * 0.45);
            p.spinVel = (Math.random() < 0.5 ? 1 : -1) * Math.min(4.2, relCopSpd * 0.16);
            o.spinVel = -p.spinVel;
            p.spd = Math.max(8, p.spd * 0.62);
            o.spd = Math.max(8, o.spd * 0.62);
            if (this.particles) this.particles.emitCrashBurst((p.gx + o.gx) * 0.5, p.gy + 1.0, (p.gz + o.gz) * 0.5, 0.95, "rock", this.weather ? this.weather.weather : "clear");
            if (this.audio && this.audio.playCrash && dist < 90) {
              this.audio.playCrash(Math.min(0.85, relCopSpd / 28), "npc", { isPolice: true, isHeavy: !!(p.isHeavy || p.isTank), distAtten: Math.max(0.15, 1.0 - dist / 90) });
            }
          } else if ((o.gx - p.gx) * fx + (o.gz - p.gz) * fz > 0.5) {
            p.spd *= bothZolotoy ? 0.96 : 0.90;
          }
        }
      }
      if (p._copHitCd > 0) p._copHitCd = Math.max(0, p._copHitCd - dt);

      // Police-vs-Roadside Fences & Guardrails (police smash through fences with flying debris!)
      if (dist < 420 && this.world && this.world.activeFences && this.world.activeFences.length > 0) {
        const fList = this.world.activeFences;
        for (let fi = 0; fi < fList.length; fi++) {
          const fn = fList[fi];
          if (fn.broken) continue;
          const dxF = p.gx - fn.x, dzF = p.gz - fn.z;
          const broadF = 3.6;
          if (Math.abs(dxF) > broadF || Math.abs(dzF) > broadF) continue;
          if (Math.abs(p.gy - fn.y) > 2.4) continue;
          const pSpdF = Math.hypot(p.vx, p.vz);
          if (pSpdF > 3.5) {
            fn.broken = true;
            if (this.world.smashFence) this.world.smashFence(fn.id, p.vx, p.vz);
            p.vx *= fn.isMetal ? 0.84 : 0.94;
            p.vz *= fn.isMetal ? 0.84 : 0.94;
            p.spd *= fn.isMetal ? 0.86 : 0.95;
            if (fn.isMetal && !p.isTank) p.hp -= Math.min(18, pSpdF * 0.45);
            if (this.particles) this.particles.emitCrashBurst(fn.x, fn.y + 0.7, fn.z, 0.45, "gravel", this.weather ? this.weather.weather : "clear");
            if (this.audio && dist < 80) {
              if (fn.isMetal && this.audio.playImpact) this.audio.playImpact(0.45);
              else if (this.audio.playWoodSnap) this.audio.playWoodSnap();
            }
            break;
          }
        }
      }

      // Police-vs-Civilian NPC Traffic Collisions (baiting cops into traffic damages/slows them & spins the NPC!)
      if (this.entities && this.entities.npcTraffic && !p.isTank) {
        const traffic = this.entities.npcTraffic;
        for (let ti = 0; ti < traffic.length; ti++) {
          const nc = traffic[ti];
          if (!nc || !nc.active) continue;
          const dxN = p.gx - nc.gx, dzN = p.gz - nc.gz;
          const dN = Math.hypot(dxN, dzN);
          if (dN < 3.4 && dN > 0.01) {
            const pSpdNow = Math.hypot(p.vx, p.vz);
            const nxN = dxN / dN, nzN = dzN / dN;
            sepX += nxN * (3.4 - dN) * 0.6;
            sepZ += nzN * (3.4 - dN) * 0.6;
            if (pSpdNow > 10 && !(p._obsHitCd > 0)) {
              p._obsHitCd = 0.85;
              p.hp -= Math.max(14, (pSpdNow - 8) * 1.4);
              p.spd *= 0.48; p.vx *= 0.45; p.vz *= 0.45;
              p.spinVel = (Math.random() < 0.5 ? 1 : -1) * Math.min(3.8, pSpdNow * 0.14);
              // Spin out the civilian NPC car too!
              nc.knockVx = -nxN * Math.min(20, pSpdNow * 0.72);
              nc.knockVz = -nzN * Math.min(20, pSpdNow * 0.72);
              nc.spinVel = (Math.random() < 0.5 ? 1 : -1) * Math.min(6.5, pSpdNow * 0.22);
              nc.wreckTimer = Math.max(nc.wreckTimer || 0, 5.5);
              if (this.particles) this.particles.emitCrashBurst(nc.gx, nc.gy + 1.0, nc.gz, 1.0, "rock", this.weather ? this.weather.weather : "clear");
              if (this.audio && this.audio.playCrash && dist < 85) {
                this.audio.playCrash(Math.min(0.85, pSpdNow / 28), "npc", { isPolice: true, distAtten: Math.max(0.15, 1.0 - dist / 85) });
              }
            }
          }
        }
      }

      // Police-vs-Tree & Boulder Collisions (lure speeding cops into trees/rocks to wreck them!)
      if (p._obsHitCd > 0) p._obsHitCd = Math.max(0, p._obsHitCd - dt);
      if (dist < 420 && this.world && this.world.activeColliders && !p.isTank && !(p._obsHitCd > 0)) {
        const cols = this.world.activeColliders;
        for (let ci = 0; ci < cols.length; ci++) {
          const ob = cols[ci];
          const dxO = p.gx - ob.x, dzO = p.gz - ob.z;
          const hitR = (ob.r || 0.8) + 1.45;
          if (dxO * dxO + dzO * dzO < hitR * hitR) {
            const pSpdNow = Math.hypot(p.vx, p.vz);
            const dO = Math.hypot(dxO, dzO) || 1;
            sepX += (dxO / dO) * (hitR - dO + 0.35);
            sepZ += (dzO / dO) * (hitR - dO + 0.35);
            if (pSpdNow > 10.5) {
              p._obsHitCd = 0.90;
              p.hp -= Math.max(18, (pSpdNow - 8) * 1.9);
              p.spd *= 0.35; p.vx *= 0.30; p.vz *= 0.30;
              p.spinVel = (Math.random() < 0.5 ? 1 : -1) * Math.min(4.5, pSpdNow * 0.16);
              p.reverseTimer = 0.95;
              if (this.particles) this.particles.emitCrashBurst(p.gx, p.gy + 1.0, p.gz, 1.1, "rock", this.weather ? this.weather.weather : "clear");
              if (this.audio && this.audio.playCrash && dist < 95) {
                this.audio.playCrash(Math.min(0.9, pSpdNow / 26), "npc", { isPolice: true, distAtten: Math.max(0.15, 1.0 - dist / 95) });
              }
            }
            break;
          }
        }
      }
      if (p.hp <= 0) {
        this._damageMilitiaPatrolsAt(p.gx, p.gy, p.gz, 3.0, 999);
        continue;
      }

      // Sample terrain WITH bridges enabled (`true`) so police drive cleanly OVER bridges!
      const nx = p.gx + p.vx * dt + sepX;
      const nz = p.gz + p.vz * dt + sepZ;
      const nInfo = this.world.getTerrainInfo(nx, nz, true);
      const nTerr = nInfo.height;
      if (p.isHeavy || nInfo.onBridge || nTerr > seaL + 0.35) {
        p.gx = nx; p.gz = nz;
        p.gy = p.isHeavy ? Math.max(seaL + 0.15, nTerr) : nTerr;
      } else {
        p.spd *= 0.4; p.vx *= 0.35; p.vz *= 0.35;
        p.yaw += 1.8 * dt * p.flankSide;
      }
      // Solid Building Wall Collision for Police Patrols (no driving through buildings!)
      if (this.world && this.world.resolveBuildingCollision) {
        const bRad = (p.isTank || p.isHeavy) ? 2.65 : 1.75;
        const bHit = this.world.resolveBuildingCollision(p.gx, p.gz, p.gy, bRad, 3.2);
        if (bHit.hit) {
          p.gx = bHit.x; p.gz = bHit.z;
          const into = p.vx * bHit.nx + p.vz * bHit.nz;
          if (into < 0) {
            p.vx -= bHit.nx * into * 1.15;
            p.vz -= bHit.nz * into * 1.15;
            const hitSpd = -into;
            if (hitSpd > 9.0 && !(p._obsHitCd > 0)) {
              p._obsHitCd = 0.85;
              if (!p.isTank) p.hp -= Math.max(12, (hitSpd - 7) * 1.5);
              p.spd *= 0.35;
              p.reverseTimer = 0.85;
              if (this.particles) this.particles.emitCrashBurst(p.gx, p.gy + 1.0, p.gz, 0.9, "rock", this.weather ? this.weather.weather : "clear");
              if (this.audio && this.audio.playCrash && dist < 95) {
                this.audio.playCrash(Math.min(0.85, hitSpd / 28), "npc", { isPolice: true, distAtten: Math.max(0.15, 1.0 - dist / 95) });
              }
            } else {
              p.spd *= 0.72;
            }
          }
        }
      }

      const hLen = (p.isHeavy || p.isTank) ? 2.6 : 1.35;
      const hWid = (p.isHeavy || p.isTank) ? 1.25 : 0.82;
      // v20.0 PERF: Sample 4-point terrain slope at 20Hz ONLY when within 320m (skips off-chunk analytical queries!)
      p.slopeTick = ((p.slopeTick || 0) + 1) % 3;
      if (p.slopeTick === 0 && dist < 320) {
        const rxS = Math.cos(p.yaw), rzS = -Math.sin(p.yaw);
        const hFwd  = Math.max(seaL, this.world.getTerrainInfo(p.gx + fx * hLen, p.gz + fz * hLen, true).height);
        const hRear = Math.max(seaL, this.world.getTerrainInfo(p.gx - fx * hLen, p.gz - fz * hLen, true).height);
        const hLft  = Math.max(seaL, this.world.getTerrainInfo(p.gx + rxS * hWid, p.gz + rzS * hWid, true).height);
        const hRgt  = Math.max(seaL, this.world.getTerrainInfo(p.gx - rxS * hWid, p.gz - rzS * hWid, true).height);
        p.desPitch = Math.max(-0.48, Math.min(0.48, -Math.atan2(hFwd - hRear, hLen * 2)));
        p.desRoll  = Math.max(-0.42, Math.min(0.42,  Math.atan2(hLft - hRgt, hWid * 2)));
      } else if (dist >= 320) {
        p.desPitch = 0; p.desRoll = 0;
      }
      p.pitch += ((p.desPitch || 0) - p.pitch) * Math.min(1, dt * 8);
      p.roll  += ((p.desRoll  || 0) - p.roll)  * Math.min(1, dt * 8);

      const colRad = p.isTank ? 5.8 : (p.isHeavy ? 5.0 : 3.4);
      if (p._ramCd > 0) p._ramCd = Math.max(0, p._ramCd - dt);
      if (!this.onFoot && !inPlane && !inBoat && this.vehicle && dist < colRad && Math.abs(p.gy - focusGy) < 3.2) {
        const pushX = rawDx / Math.max(0.5, dist), pushZ = rawDz / Math.max(0.5, dist);
        const relSpd = Math.hypot(tgtVx - p.vx, tgtVz - p.vz);
        if (relSpd > 6.5 && !(p._ramCd > 0)) {
          p._ramCd = 0.75;
          // Realistic glancing vs heavy T-bone damage (cops no longer die from a tiny poke!)
          const closingDot = Math.abs(((tgtVx - p.vx) * pushX + (tgtVz - p.vz) * pushZ) / Math.max(1, relSpd));
          const copDmg = relSpd < 14 ? (8 + relSpd * 0.5) : (16 + (relSpd - 14) * 2.2 * (0.45 + 0.55 * closingDot));
          this._damageMilitiaPatrolsAt(p.gx, p.gy, p.gz, 4.5, copDmg);
          if (intel && relSpd > 15.5) {
            intel.ramCount++;
            if (intel.ramCount >= 2 && !intel.antiRam) {
              intel.antiRam = true;
              announceAdapt("📻 DISPATCH: Suspect aggressively ramming units! Holding standoff & shooting tires!");
            }
          }
          const vsP = this.vehicle.vState;
          if (vsP) {
            const bullMult = (vsP.upgrades && vsP.upgrades.bullbar) ? 0.45 : 1.0;
            const dmgScale = (p.isTank ? 1.8 : (p.isHeavy ? 1.25 : 0.85)) * bullMult;
            if (vsP.health) vsP.health.chassis = Math.max(5, (vsP.health.chassis ?? 100) - relSpd * 0.48 * dmgScale);
            if (vsP.parts && vsP.parts.radiator) vsP.parts.radiator.hp = Math.max(5, vsP.parts.radiator.hp - relSpd * 0.25 * dmgScale);
            if (vsP.parts && vsP.parts.shockRL) vsP.parts.shockRL.hp = Math.max(10, vsP.parts.shockRL.hp - relSpd * 0.35 * dmgScale);
            if (vsP.parts && vsP.parts.shockRR) vsP.parts.shockRR.hp = Math.max(10, vsP.parts.shockRR.hp - relSpd * 0.35 * dmgScale);
          }
          // Optimized PIT-maneuver yaw impulse: clipping rear quarter applies crisp spinout torque without sticky clipping!
          const sideSign = ((p.gx - focusGx) * tgtRx + (p.gz - focusGz) * tgtRz) >= 0 ? 1 : -1;
          const pFwdNow = this._tmpLoopV1.set(0, 0, 1).applyQuaternion(this.vehicle.quat);
          const rearDot = ((p.gx - focusGx) * pFwdNow.x + (p.gz - focusGz) * pFwdNow.z) / Math.max(0.5, dist);
          const isCleanPit = (rearDot < -0.15 && (p.isZolotoyUnit || this.wantedStars >= 2));
          if (this.vehicle.angVel) {
            const pitMult = isCleanPit ? (p.isZolotoyUnit ? 1.55 : 1.25) : 0.85;
            this.vehicle.angVel.y += sideSign * Math.min(3.2, relSpd * 0.095 * pitMult) * (p.isTank ? 1.5 : 1.0);
          }
          if (!p.isTank) {
            p.vx -= pushX * Math.min(14, relSpd * (p.isZolotoyUnit ? 0.36 : 0.55));
            p.vz -= pushZ * Math.min(14, relSpd * (p.isZolotoyUnit ? 0.36 : 0.55));
            p.spinVel = -sideSign * Math.min(p.isZolotoyUnit ? 2.4 : 4.8, relSpd * (p.isZolotoyUnit ? 0.09 : 0.16));
            p.spd = Math.max(12, Math.hypot(p.vx, p.vz) * (p.isZolotoyUnit ? 0.84 : 0.72));
          }
          if (this.audio && this.audio.playCrash) {
            this.audio.playCrash(Math.min(1.0, Math.max(0.32, relSpd * 0.048)), "npc", { isPolice: true, isHeavy: !!(p.isHeavy || p.isTank) });
          }
          if (this.particles) this.particles.emitCrashBurst((p.gx + focusGx) * 0.5, focusGy + 1.0, (p.gz + focusGz) * 0.5, 0.9, "rock", this.weather ? this.weather.weather : "clear");
        }
        const pushF = p.isTank ? 18.0 : (p.isHeavy ? 12.0 : (p.isZolotoyUnit ? 10.5 : 8.5));
        this.vehicle.vel.x += pushX * pushF * dt;
        this.vehicle.vel.z += pushZ * pushF * dt;
        const sep = Math.min(1.2, (colRad - dist) * 0.72);
        p.gx -= pushX * sep; p.gz -= pushZ * sep;
      }

      // v29.8 ZOLOTOY TASK FORCE EMP KILL-SWITCH PULSE (3★+ Interceptor holds <26m for 3.5s -> cuts engine for 3.0s!)
      if (p.isZolotoyUnit && !p.isHeavy && !p.isTank && this.wantedStars >= 3 && !this.onFoot && !inPlane && !inBoat && this.vehicle && !this.playerDead) {
        if (p.empCd > 0) p.empCd = Math.max(0, p.empCd - dt);
        if (dist < 26 && p.empCd <= 0) {
          p.empLockSec = (p.empLockSec || 0) + dt;
          if (p.empLockSec >= 1.2 && p.empLockSec - dt < 1.2 && this.ui) {
            this.ui.toast("⚡ WARNING: ZOLOTOY INTERCEPTOR LOCKING EMP KILL-SWITCH! BREAK RANGE (>26m)!", true);
          }
          if (p.empLockSec >= 3.5) {
            p.empLockSec = 0;
            p.empCd = 16.0;
            this.vehicle.empStallTimer = Math.max(this.vehicle.empStallTimer || 0, 3.0);
            this.vehicle.vel.multiplyScalar(0.65);
            if (this.audio && this.audio.playEmpZap) this.audio.playEmpZap();
            if (this.ui) this.ui.toast("⚡ ZOLOTOY EMP PULSE HIT! Engine electronics disrupted for 3s!", true);
          }
        } else {
          p.empLockSec = Math.max(0, (p.empLockSec || 0) - dt * 1.5);
        }
      }

      // LIVE BTR-80 14.5mm, KOMODO 30mm, 5★ T-72B 125mm & ZOLOTOY PRECISION TIRE-SHREDDER BURSTS!
      const aimWorldYaw = Math.atan2(rawDx, rawDz);
      let relTurYaw = aimWorldYaw - p.yaw;
      while (relTurYaw > Math.PI) relTurYaw -= Math.PI * 2;
      while (relTurYaw < -Math.PI) relTurYaw += Math.PI * 2;
      let tDiff = relTurYaw - p.turretYaw;
      while (tDiff > Math.PI) tDiff -= Math.PI * 2;
      while (tDiff < -Math.PI) tDiff += Math.PI * 2;
      p.turretYaw += Math.max(-(p.isTank ? 1.2 : 1.8) * dt, Math.min((p.isTank ? 1.2 : 1.8) * dt, tDiff));
      const dElev = Math.atan2((focusGy + 1.1) - (p.gy + 2.35), Math.max(4, dist));
      p.gunPitch = Math.max(-0.12, Math.min(0.45, dElev));

      p.fireCd -= dt;
      const zolShootRange = p.isZolotoyUnit ? 85 : 56;
      const canShoot = !this.playerDead && ((p.isTank && dist < 195 && Math.abs(tDiff) < 0.22) || (p.isHeavy && dist < 145 && Math.abs(tDiff) < 0.25) || (!p.isHeavy && !p.isTank && this.wantedStars >= 2 && dist < zolShootRange));
      if (canShoot && p.fireCd <= 0) {
        if (p.isTank) {
          p.fireCd = 4.4 + Math.random() * 1.4;
        } else if (p.isHeavy) {
          if (p.burstLeft <= 0) p.burstLeft = 3;
          p.burstLeft--;
          p.fireCd = p.burstLeft > 0 ? 0.16 : (1.50 + Math.random() * 0.8);
        } else if (p.isZolotoyUnit) {
          if (p.burstLeft <= 0) p.burstLeft = 3;
          p.burstLeft--;
          p.fireCd = p.burstLeft > 0 ? 0.14 : (1.20 + Math.random() * 0.55);
          // Zolotoy Precision Tire-Shredder Bursts (actively shreds tires within 58m!)
          if (!this.onFoot && !inPlane && !inBoat && this.vehicle && dist < 58 && Math.random() < 0.34) {
            const vsT = this.vehicle.vState;
            if (vsT && Array.isArray(vsT.tiresHP) && vsT.tiresHP.length >= 4 && !this.vehicle.spec.isTracked) {
              const tIdx = Math.random() < 0.5 ? 2 : 3;
              vsT.tiresHP[tIdx] = Math.max(0, vsT.tiresHP[tIdx] - 42);
              if (vsT.tiresHP[tIdx] <= 0 && vsT.blownTires && !vsT.blownTires[tIdx]) {
                vsT.blownTires[tIdx] = true;
                if (this.audio && this.audio.playTirePop) this.audio.playTirePop();
                if (this.ui) this.ui.toast("🚔 ZOLOTOY INTERCEPTOR SHREDDED YOUR REAR TIRE!", true);
              }
            }
          }
        } else {
          p.fireCd = 2.0 + Math.random() * 1.2;
          // At 2+ stars within 40m, officers actively aim for your rear tires to stop you!
          if (!this.onFoot && !inPlane && !inBoat && this.vehicle && dist < 40 && Math.random() < 0.26) {
            const vsT = this.vehicle.vState;
            if (vsT && Array.isArray(vsT.tiresHP) && vsT.tiresHP.length >= 4 && !this.vehicle.spec.isTracked) {
              const tIdx = Math.random() < 0.5 ? 2 : 3;
              vsT.tiresHP[tIdx] = Math.max(0, vsT.tiresHP[tIdx] - 34);
              if (vsT.tiresHP[tIdx] <= 0 && vsT.blownTires && !vsT.blownTires[tIdx]) {
                vsT.blownTires[tIdx] = true;
                if (this.audio && this.audio.playTirePop) this.audio.playTirePop();
                if (this.ui) this.ui.toast("🚔 POLICE SHOT OUT YOUR REAR TIRE!", true);
              }
            }
          }
        }
        const mOx = p.gx + Math.sin(aimWorldYaw) * (p.isTank ? 3.2 : (p.isHeavy ? 1.8 : 0.8));
        const mOy = p.gy + (p.isTank ? 2.25 : (p.isHeavy ? 2.42 : 1.55));
        const mOz = p.gz + Math.cos(aimWorldYaw) * (p.isTank ? 3.2 : (p.isHeavy ? 1.8 : 0.8));
        const spreadA = p.isTank ? 0.048 : (p.isHeavy ? 0.036 : (p.isZolotoyUnit ? 0.032 : 0.068));
        const aimTgtY = focusGy + (this.onFoot ? 1.02 : 1.15);
        const toX = focusGx - mOx, toY = aimTgtY - mOy, toZ = focusGz - mOz;
        const toL = Math.hypot(toX, toY, toZ) || 1;
        const dirX = toX / toL + (Math.random() - 0.5) * spreadA;
        const dirY = toY / toL + (Math.random() - 0.5) * spreadA * 0.5;
        const dirZ = toZ / toL + (Math.random() - 0.5) * spreadA;
        const dLen = Math.hypot(dirX, dirY, dirZ) || 1;
        const rxB = dirX / dLen, ryB = dirY / dLen, rzB = dirZ / dLen;
        const calB = p.isTank ? 125 : (p.tier === "komodo_turret" ? 30 : (p.isHeavy ? 14.5 : (p.isZolotoyUnit ? 9.39 : 9.0)));
        const dmgB = p.isTank ? 72 : (p.tier === "komodo_turret" ? 36 : (p.isHeavy ? 28 : (p.isZolotoyUnit ? 18 : 14)));

        let hitT = Math.min(220, dist + 14);
        let hitCar = null;
        let hitFootDirect = false;
        let footPerp = 999;

        if (!this.onFoot && !inPlane && !inBoat && this.vehicle && this._raycastLocalVehicle) {
          hitCar = this._raycastLocalVehicle(mOx, mOy, mOz, rxB, ryB, rzB, hitT);
          if (hitCar) hitT = hitCar.t;
        } else if (this.onFoot && !inPlane && !inBoat && !this.playerDead) {
          // EXACT RAY-TO-PLAYER-CYLINDER HIT & NEAR-MISS CHECK (Fixes HP not going down!)
          const vxF = this.playerFoot.x - mOx, vyF = (this.playerFoot.y + 1.0) - mOy, vzF = this.playerFoot.z - mOz;
          const projF = vxF * rxB + vyF * ryB + vzF * rzB;
          if (projF > 0.4 && projF < hitT) {
            const dxF = vxF - rxB * projF, dyF = vyF - ryB * projF, dzF = vzF - rzB * projF;
            footPerp = Math.hypot(dxF, dyF, dzF);
            const hitRadF = p.isTank ? 4.8 : (p.isHeavy ? 1.15 : 0.95);
            if (footPerp < hitRadF) {
              hitFootDirect = true;
              hitT = projF;
            }
          }
        }
        const hxB = mOx + rxB * hitT, hyB = mOy + ryB * hitT, hzB = mOz + rzB * hitT;
        if (this._spawnTracerBeam) this._spawnTracerBeam(mOx, mOy, mOz, hxB, hyB, hzB, p.isTank ? 0xff4500 : (p.isHeavy ? 0xff9f1c : 0xffe89e), p.isTank ? 0.14 : (p.isHeavy ? 0.055 : 0.028));
        if (p.isTank && this.audio && this.audio.playTank125mmBlast) this.audio.playTank125mmBlast(125, dist);
        else if (this.audio && this.audio.playRealisticGunshot) this.audio.playRealisticGunshot(calB, dist);
        else if (this.audio && this.audio.playKPVTShot) this.audio.playKPVTShot(calB, dist);
        if (p.isHeavy && p.rig && p.rig.triggerBtrFlash) p.rig.triggerBtrFlash();

        if (hitCar) {
          const resH = this._applyGunHitToLocalVehicle(hxB, hyB, hzB, rxB, ryB, rzB, dmgB, calB, hitCar, p.isTank ? "Spetsnaz T-72B 125mm" : (p.isHeavy ? "OMON BTR-80 14.5mm" : "Militsiya Cruiser"));
          if (p.isTank && this.particles) this.particles.emitCrashBurst(hxB, hyB + 0.5, hzB, 2.0, "rock", this.weather ? this.weather.weather : "clear");
          this.cameraShake = Math.max(this.cameraShake || 0, p.isTank ? 0.55 : (p.isHeavy ? 0.24 : 0.08));
          if (p.isTank) this.triggerShellShock(0.62, false);
          if (resH.crit && !this._btrWarnCd) {
            this._btrWarnCd = 2.5;
            this.ui.toast(`💥 ${p.isTank ? "SPETSNAZ T-72B 125mm" : (p.isHeavy ? "OMON BTR-80 14.5mm" : "MILITSIYA")} HIT YOUR RIG (${resH.tag})!`, true);
          }
        } else if (hitFootDirect) {
          if (p.isTank && this.particles) this.particles.emitCrashBurst(hxB, hyB + 0.4, hzB, 2.0, "rock", this.weather ? this.weather.weather : "clear");
          this.damageLocalPlayer(
            dmgB,
            p.isTank ? "Spetsnaz T-72B 125mm" : (p.isHeavy ? "OMON BTR-80 14.5mm" : "Militsiya Cruiser"),
            { x: rxB * (p.isTank ? 12 : 6), y: p.isTank ? 5.5 : 2.2, z: rzB * (p.isTank ? 12 : 6) }
          );
        } else {
          // Near-miss shell shock & tinnitus when bullets crack past your head!
          if (this.onFoot && footPerp < 5.5) {
            this.triggerShellShock(footPerp < 2.2 ? 0.78 : 0.38, footPerp < 2.2);
          }
          if (this.particles) {
            this.particles.emitCrashBurst(hxB, hyB + 0.15, hzB, p.isTank ? 1.8 : 0.35, "rock", this.weather ? this.weather.weather : "clear");
          }
        }
      }

      const wRad = (p.spec && p.spec.wheelRadius) ? p.spec.wheelRadius : 0.42;
      p.wheelSpin += (p.spd / Math.max(0.25, wRad)) * dt;
      for (let wi = 0; wi < p.wheelSpins.length; wi++) {
        p.wheelSpins[wi] = p.wheelSpin;
        p.wheelOffsets[wi] = -0.22 + Math.sin(p.wheelSpin * 2 + wi) * 0.03;
      }
      if (p.rig) {
        this.world.toLocal(p.gx, p.gy + (p.isTank ? 0.65 : (p.isHeavy ? 0.62 : 0.56)), p.gz, p.rig.root.position);
        p.rig.root.rotation.order = "YXZ";
        p.rig.root.rotation.set(p.pitch, p.yaw, p.roll);
        if (p.rig.updateVisuals) {
          p.rig.updateVisuals(dt, {
            wheelOffsets: p.wheelOffsets, wheelSpins: p.wheelSpins, blownTires: [], steerAngle: p.steerAngle,
            camberDeg: 0, toeDeg: 0, headlights: true, glassHp: 100, lightbar: false, hasLightbar: false,
            headlightL: 100, headlightR: 100, wipersOn: false, inCockpitCam: false, isEmpty: false,
            hasPassenger: true, passengerCount: 1, hasBtrTurret: p.isHeavy || p.isTank, turretYaw: p.turretYaw, gunPitch: p.gunPitch,
            braking, reversing: false, hazards: false, hoodOpen: false, smokeLevel: p.hp < 45 ? 0.75 : 0,
            dirtLevel: 0.18, snowLevel: 0, backfireTimer: 0, cargoTilt: 0, rideHeight: 0,
            thermalMode: this.thermalMode || 0, coolantTemp: 88, egtTemp: 380, barrelHeat: 0, speedKmh: p.spd * 3.6
          });
        }
        if (p.matLightB && p.matLightR) {
          p.matLightB.color.setHex(blinkPhase === 0 ? 0x1ea8ff : 0x091d3b);
          p.matLightR.color.setHex(blinkPhase === 1 ? 0xff1e38 : 0x3b0a12);
        }
      }
      if (this.particles && p.spd > 8 && Math.random() < dt * 10) {
        this.particles.emitCrashBurst(p.gx - fx * 1.4, p.gy + 0.25, p.gz - fz * 1.4, 0.22, "dirt", this.weather ? this.weather.weather : "clear");
      }
    }
    if (this._btrWarnCd > 0) this._btrWarnCd = Math.max(0, this._btrWarnCd - dt);

    // 2B. v20.0 SOLID POLICE-TO-POLICE CRASH COLLISIONS (Zero Phasing — Realistic Pursuit Chase Pileups!)
    for (let a = 0; a < this.militiaPatrols.length; a++) {
      const pa = this.militiaPatrols[a];
      for (let b = a + 1; b < this.militiaPatrols.length; b++) {
        const pb = this.militiaPatrols[b];
        const dxP = pb.gx - pa.gx, dzP = pb.gz - pa.gz;
        const minSep = (pa.isTank || pb.isTank) ? 6.4 : ((pa.isHeavy || pb.isHeavy) ? 5.2 : 3.9);
        const d2 = dxP * dxP + dzP * dzP;
        if (d2 < minSep * minSep && d2 > 1e-4) {
          const dP = Math.sqrt(d2);
          const nx = dxP / dP, nz = dzP / dP;
          const overlap = (minSep - dP) * 0.55;
          pa.gx -= nx * overlap; pa.gz -= nz * overlap;
          pb.gx += nx * overlap; pb.gz += nz * overlap;
          const relS = Math.hypot((pa.vx || 0) - (pb.vx || 0), (pa.vz || 0) - (pb.vz || 0));
          pa.spd *= 0.72; pb.spd *= 0.72;
          pa.yaw -= 0.18; pb.yaw += 0.18;
          if (relS > 7.5 && (!pa._colCd || performance.now() > pa._colCd)) {
            pa._colCd = performance.now() + 700;
            if (this.audio && this.audio.playImpact && closestDist < 120) this.audio.playImpact(Math.min(0.65, relS * 0.03));
            if (this.particles) this.particles.emitCrashBurst((pa.gx + pb.gx) * 0.5, pa.gy + 1.0, (pa.gz + pb.gz) * 0.5, 0.55, "rock", this.weather ? this.weather.weather : "clear");
            if (!pa.dead && !pa.isTank) pa.hp -= relS * 0.8;
            if (!pb.dead && !pb.isTank) pb.hp -= relS * 0.8;
          }
        }
      }
    }

    // Broadcast active police pursuit positions at 3.3 Hz ONLY when patrols exist (or once on clear) and peers are connected!
    const hasPatrols = this.militiaPatrols.length > 0;
    if ((hasPatrols || this._hadSyncedPolice) && this.network && this.network.mode !== "offline" && this.network.send) {
      this._policeSyncAccum = (this._policeSyncAccum || 0) + dt;
      if (!hasPatrols || this._policeSyncAccum >= 0.30) {
        this._policeSyncAccum = 0;
        this._hadSyncedPolice = hasPatrols;
        this.network.send({
          type: "police_sync",
          patrols: this.militiaPatrols.map((p) => ({
            id: p.id, t: p.tier, x: +p.gx.toFixed(1), y: +p.gy.toFixed(1), z: +p.gz.toFixed(1),
            yw: +p.yaw.toFixed(2), pt: +p.pitch.toFixed(2), rl: +p.roll.toFixed(2),
            sp: +p.spd.toFixed(1), ty: +p.turretYaw.toFixed(2), gp: +p.gunPitch.toFixed(2), dd: p.dead ? 1 : 0
          }))
        });
      }
    }

    // 3. Realistic Doppler-shifted Soviet Militsiya Dual-Tone & SGU-60 Yelp Siren!
    if (this._militiaSirenCd > 0) this._militiaSirenCd -= dt;
    if (closestDist < 175 && this._militiaSirenCd <= 0 && this.audio && this.audio.playMilitiaSirenPulse) {
      const yelpMode = (closestDist < 42 || this.wantedStars >= 3);
      this._militiaSirenCd = yelpMode ? 0.56 : 0.78;
      const dopp = 1.0 + Math.max(-0.08, Math.min(0.10, (this._prevPolDist !== undefined ? (this._prevPolDist - closestDist) / 22 : 0)));
      this._prevPolDist = closestDist;
      this.audio.playMilitiaSirenPulse(Math.max(0.12, 1.0 - closestDist / 180), dopp, yelpMode);
    }

    // 4. BUSTED arrest check (cornered at low speed within 11.5m for 3.5s) vs Evade Cooldown!
    const playerSpd = inPlane ? 200 : (inBoat ? 40 : (this.onFoot ? 6 : (this.vehicle ? this.vehicle.speedKmh : 0)));
    if (!inPlane && !inBoat && !this.playerDead && closestDist < 11.5 && playerSpd < 11.0) {
      this.bustedTimer = (this.bustedTimer || 0) + dt;
      if (this.bustedTimer >= 3.5) {
        const bail = this.wantedStars * 600;
        this._triggerStatusOverlay("BUSTED", `Arrested by Soviet Militsiya — Paid $${Math.min(this.money || 0, bail).toLocaleString()} bail`, bail);
        if (this.audio && this.audio.playCash) this.audio.playCash();
        return;
      }
    } else {
      this.bustedTimer = Math.max(0, (this.bustedTimer || 0) - dt * 1.4);
    }

    // 5. Wanted cooldown when patrols are far away (> 80m or airborne/at sea)
    if (closestDist > 80 || inPlane || inBoat) {
      this.wantedDecayTimer -= dt;
      if (this.wantedDecayTimer <= 0) {
        const xpGain = this.wantedStars * 45;
        if (this.progression) {
          this.progression.addXp(xpGain, "Evaded Soviet Militsiya");
          this.progression.unlock("escape_militia");
        }
        this.clearWantedLevel(`✅ ESCAPED MILITSIYA! Wanted Level Cleared (+${xpGain} XP)!`);
      }
    } else {
      this.wantedDecayTimer = Math.max(this.wantedDecayTimer, 28);
    }
  },

  setTune(key, val) {
    this.vehicle.vState.tuning[key] = val; this._saveProgress();
    if (key === "tireSizeScale" && this.vehicleRig && this.vehicleRig.setTireSizeScale) {
      this.vehicleRig.setTireSizeScale(val);
    }
    if (key === "wheelOffset" && this.vehicleRig && this.vehicleRig.setWheelOffset) {
      this.vehicleRig.setWheelOffset(val);
    }
    if ((key === "tireSizeScale" || key === "wheelOffset") && KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) {
      KK.GarageBlueprint.refreshRigVisuals(this.vehicle.vState, false);
    }
    const bEl = document.getElementById("val-boost"); if (bEl) bEl.textContent = this.vehicle.vState.tuning.boostPsi.toFixed(1) + " PSI";
    const fdEl = document.getElementById("val-fd"); if (fdEl) fdEl.textContent = this.vehicle.vState.tuning.finalDrive.toFixed(2) + " : 1";
    if (document.getElementById("dyno-canvas")) this.ui.drawDynoChart();
  },

  installCategoryBrand(cat, brandId) {
    const br = KK.BRANDS[brandId]; if (!br) return;
    const vs = this.vehicle.vState;
    const targets = Object.values(KK.PARTS_CATALOG).filter((p) => p.cat === cat && vs.parts[p.id].brand !== brandId);
    if (targets.length === 0) { this.ui.toast(`All ${cat} parts are already ${br.name}!`); return; }
    let totalCost = 0;
    for (const p of targets) totalCost += KK.getPartPrice(p.id, brandId);
    if (this.money < totalCost) { this.ui.toast(`Need $${totalCost.toLocaleString()} to batch-upgrade ${targets.length} ${cat} parts to ${br.short}!`, true); return; }
    this.money -= totalCost;
    for (const p of targets) {
      vs.parts[p.id] = { brand: brandId, hp: 100 };
      if (p.id === "tieRods") vs.health.tieRodBias = 0;
    }
    this.audio.playCash();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Upgraded ${targets.length} ${cat.toUpperCase()} modules to ${br.name} (-$${totalCost.toLocaleString()})!`);
  },

  applyTuningPreset(preset) {
    const vs = this.vehicle.vState;
    const def = KK.createDefaultVehicleState(vs.vehicleId).tuning;
    const maxLift = vs.upgrades.hdSuspension ? 0.28 : 0.16;
    const eng = KK.ENGINES[vs.engineId];
    const maxBoost = vs.upgrades.twinTurboKit ? 30 : (vs.upgrades.turboKit ? 24 : (eng.stockTurbo ? (eng.stockBoostPsi || 14) : 0));

    if (preset === "stock") {
      Object.assign(vs.tuning, {
        rideHeight: 0, springStiffness: 1.0, damperRebound: 1.0, antiRoll: 1.0,
        camberDeg: -0.5, toeDeg: 0.0, frontPsi: 30, rearPsi: 30,
        finalDrive: def.finalDrive, gears: def.gears.slice()
      });
      this.ui.toast("Applied Factory Stock setup!");
    } else if (preset === "tarmac") {
      Object.assign(vs.tuning, {
        rideHeight: -0.06, springStiffness: 1.65, damperRebound: 1.55, antiRoll: 1.85,
        camberDeg: -3.5, toeDeg: 0.4, frontPsi: 34, rearPsi: 36,
        finalDrive: Math.max(2.90, +(def.finalDrive * 0.86).toFixed(2)),
        boostPsi: maxBoost
      });
      this.ui.toast("Applied Krasny-Ring Tarmac / Drift setup! (Low, stiff, high PSI, max boost)");
    } else if (preset === "mud") {
      Object.assign(vs.tuning, {
        rideHeight: maxLift, springStiffness: 0.82, damperRebound: 0.85, antiRoll: 0.55,
        camberDeg: 0.0, toeDeg: 0.0, frontPsi: 12, rearPsi: 12,
        finalDrive: Math.min(7.40, +(def.finalDrive * 1.24).toFixed(2))
      });
      this.ui.toast("Applied Deep Mud Crawler setup! (Max lift, soft articulation, 12 PSI, short gears)");
    } else if (preset === "dune") {
      Object.assign(vs.tuning, {
        rideHeight: Math.min(maxLift, 0.18), springStiffness: 1.15, damperRebound: 1.35, antiRoll: 0.90,
        camberDeg: -1.0, toeDeg: 0.0, frontPsi: 16, rearPsi: 16,
        finalDrive: def.finalDrive, boostPsi: maxBoost
      });
      this.ui.toast("Applied Desert Dune Raid setup! (High travel, 16 PSI sand bite, max boost)");
    }
    this.audio.playWrench();
    this._saveProgress();
    this.ui.renderGarage();
  },

  setGearRatio(idx, val) {
    this.vehicle.vState.tuning.gears[idx] = val;
    this._saveProgress();
    const el = document.getElementById("val-gear-" + idx);
    if (el) el.textContent = val.toFixed(2);
  },

  resetSuspensionDefaults() {
    const def = KK.createDefaultVehicleState(this.vehicle.vState.vehicleId).tuning;
    Object.assign(this.vehicle.vState.tuning, { rideHeight: def.rideHeight, springStiffness: def.springStiffness, damperRebound: def.damperRebound, antiRoll: def.antiRoll, camberDeg: def.camberDeg, toeDeg: def.toeDeg, frontPsi: def.frontPsi, rearPsi: def.rearPsi });
    this._saveProgress(); this.ui.renderGarage(); this.ui.toast("Suspension reset to factory spec.");
  },

  installEngine(eid) {
    const eng = KK.ENGINES[eid];
    const spec = KK.VEHICLES[this.vehicle.vState.vehicleId];
    const cost = (spec && spec.stockEngineId === eid) ? 0 : eng.price;
    if (!eng || this.money < cost) { this.ui.toast("Insufficient funds!", true); return; }
    this.money -= cost;
    this.vehicle.vState.engineId = eid;
    if (eng.stockTurbo) {
      this.vehicle.vState.upgrades.turboKit = true;
      this.vehicle.vState.tuning.boostPsi = eng.stockBoostPsi || 12;
    } else if (!this.vehicle.vState.upgrades.turboKit) {
      this.vehicle.vState.tuning.boostPsi = 0;
    }
    this.vehicle.rpm = eng.idleRpm;
    this.audio.playCash(); this._saveProgress(); this.ui.renderGarage();
    this.ui.toast(`Swapped engine to ${eng.name} (${eng.stockHp} HP)!`);
  },

  buyUpgrade(uid) {
    const u = KK.UPGRADES[uid];
    if (!u || this.vehicle.vState.upgrades[uid]) return;
    if (this.money < u.price) { this.ui.toast("Insufficient funds!", true); return; }
    this.money -= u.price; this.vehicle.vState.upgrades[uid] = true;
    if (uid === "turboKit" && this.vehicle.vState.tuning.boostPsi < 10) this.vehicle.vState.tuning.boostPsi = 14;
    if (uid === "twinTurboKit") {
      this.vehicle.vState.upgrades.turboKit = true;
      this.vehicle.vState.tuning.boostPsi = Math.max(20, this.vehicle.vState.tuning.boostPsi);
    }
    if (uid === "t72SeismicFcs") {
      this.vehicle.vState.t72ThermAmmo = 10;
      this.vehicle.vState.t72ShellType = "therm";
    }
    if (uid === "mudTires") {
      if (this.vehicleRig) { this.scene.remove(this.vehicleRig.root); this._disposeObject3D(this.vehicleRig.root); }
      this.vehicleRig = KK.VehicleBuilder.buildVehicle(this.activeVehicleId, this.vehicle.vState, true);
      this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
      this.scene.add(this.vehicleRig.root);
    } else { this.vehicleRig.applyUpgrades(this.vehicle.vState); }
    this.audio.playCash(); this._saveProgress(); this.ui.renderGarage(); this.ui.toast("Installed: " + u.name);
    if (!this.tutorialComplete && this.tutorialStep === 4) {
      this._completeTutorialStep4();
    }
  },

  garageFullRepair(cost) {
    if (this.money < cost) { this.ui.toast("Not enough cash!", true); return; }
    this.ui.closeModal();
    this.startTimedWork("GARAGE FULL MECHANICAL OVERHAUL", [
      { label: "Lifting rig on workshop hoist & draining fluids...", dur: 2.0, sfx: "wrench" },
      { label: "Rebuilding worn Engine, Gearbox & Suspension components...", dur: 2.4, sfx: "impact" },
      { label: "Laser-aligning tie-rods, headlights & fresh tires...", dur: 2.0, sfx: "impact" }
    ], () => {
      if (this.money < cost) return;
      this.money -= cost;
      const vs = this.vehicle.vState;
      for (const pid of Object.keys(KK.PARTS_CATALOG)) vs.parts[pid].hp = 100;
      vs.burnedOut = false;
      vs.health.mudClog = 0; vs.health.tieRodBias = 0; vs.health.tires = 100; vs.health.body = 100;
      vs.health.headlightL = 100; vs.health.headlightR = 100; vs.health.trackL = 100; vs.health.trackR = 100; this._trkAlreadySnapped = {}; vs.health.glass = 100; vs.health.lightbar = 100; vs.health.taillightL = 100; vs.health.taillightR = 100;
      for (let i = 0; i < vs.blownTires.length; i++) { vs.blownTires[i] = false; vs.tiresHP[i] = 100; }
      vs.spareTires = this.vehicle.spec.wheels.length >= 6 ? 3 : 2;
      this.vehicle.hydrolocked = false; this.vehicle.engineRunning = this.vehicle.ignitionOn; this.vehicle.coolantTemp = 82;
      this._resetEraCharges();
      this._resetTankCombatState(true);
      this.audio.playCash(); this._saveProgress(true);
      this.ui.toast("Garage Overhaul Complete — Every part, light & ERA block restored to 100%!");
    });
  },

  // v18.3 TIMED WORKSHOP SYSTEM REPAIR (Engine / Cooling / Drivetrain / Suspension / Body+Glass / Tires+Tracks)
  garageRepairSystem(sysKey, cost = 80) {
    const c = Math.max(0, Math.round(Number(cost) || 0));
    if (this.money < c) { this.ui.toast(`Need $${c.toLocaleString()} to repair ${sysKey}!`, true); return; }
    const labelMap = {
      engine: "ENGINE BLOCK & FUEL SYSTEM",
      cooling: "RADIATOR & EXHAUST SYSTEM",
      drivetrain: "GEARBOX & DRIVETRAIN",
      suspension: "SUSPENSION & BRAKE SYSTEM",
      body_lights: "BODYWORK, GLASS & LIGHTS",
      tires_tracks: "TIRES & TRACK ASSEMBLY"
    };
    const niceLabel = labelMap[sysKey] || sysKey.replace("_", " / ").toUpperCase();
    this.ui.closeModal();
    this.startTimedWork(`GARAGE REPAIR: ${niceLabel}`, [
      { label: `Inspecting & stripping worn ${niceLabel.toLowerCase()}...`, dur: 1.4, sfx: "wrench" },
      { label: `Fitting new OEM parts & torquing to spec...`, dur: 1.8, sfx: "impact" }
    ], () => {
      if (this.money < c) return;
      this.money -= c;
      const vs = this.vehicle.vState, p = vs.parts || {}, h = vs.health || {};
      const fixIds = (ids) => { for (const id of ids) if (p[id]) p[id].hp = 100; };
      if (sysKey === "engine") {
        fixIds(["airFilter", "fuelRails", "fuelInjectors", "sparkPlugs", "pistons", "crankshaft", "camshaft", "headGasket", "turbocharger"]);
        vs.burnedOut = false;
        this.vehicle.hydrolocked = false;
        this.vehicle.engineRunning = this.vehicle.ignitionOn;
        this._resetTankCombatState(false);
      } else if (sysKey === "cooling") {
        fixIds(["radiator", "waterPump", "intercooler", "exhaustManifold"]);
        h.mudClog = 0;
        this.vehicle.coolantTemp = 82;
      } else if (sysKey === "drivetrain") {
        fixIds(["flywheel", "clutchPack", "gearboxGears", "transferCase", "driveshaft"]);
      } else if (sysKey === "suspension") {
        fixIds(["shockFL", "shockFR", "shockRL", "shockRR", "tieRods", "wheelHubs", "brakePads", "brakeSystem"]);
        h.tieRodBias = 0;
      } else if (sysKey === "body_lights") {
        h.body = 100; h.glass = 100; h.headlightL = 100; h.headlightR = 100;
        h.taillightL = 100; h.taillightR = 100; h.lightbar = 100;
        this._resetEraCharges();
      } else if (sysKey === "tires_tracks") {
        h.tires = 100; h.trackL = 100; h.trackR = 100; this._trkAlreadySnapped = {};
        if (vs.blownTires) { for (let i = 0; i < vs.blownTires.length; i++) { vs.blownTires[i] = false; vs.tiresHP[i] = 100; } }
        vs.spareTires = this.vehicle.spec.wheels.length >= 6 ? 3 : 2;
      }
      if (this.audio) this.audio.playCash();
      this._saveProgress(true);
      if (this.ui) {
        this.ui.toast(`✅ ${niceLabel} restored to 100%!`);
      }
    });
  },

  garageRefuel(cost) {
    if (this.money < cost) { this.ui.toast("Not enough cash!", true); return; }
    this.money -= cost; this.vehicle.vState.fuel = this.vehicle.spec.fuelCapacity; this.vehicle.engineRunning = true;
    this.audio.playCash(); this._saveProgress(); this.ui.renderGarage(); this.ui.toast("Fuel tank topped off!");
  },

  doFieldRepair(part) {
    const vs = this.vehicle.vState, p = vs.parts;
    if (part === "tires") {
      const flatIdx = (vs.blownTires || []).findIndex(Boolean);
      if (flatIdx < 0) { this.ui.toast("All tires are already inflated!"); return; }
      this.ui.closeModal();
      this.swapTireAtWheel(flatIdx);
      return;
    }
    this.ui.closeModal();
    const steps = (part === "fuel")
      ? [{ label: "Unstrapping emergency jerrycan & funnel...", dur: 1.5, sfx: "wrench" }, { label: "Pouring +18L fuel into tank...", dur: 2.2, sfx: "wrench" }]
      : [
          { label: "Inspecting damaged components under hood...", dur: 2.0, sfx: "wrench" },
          { label: "Wrenching & applying roadside Soviet field patch...", dur: 2.6, sfx: "impact" },
          { label: "Tightening clamps & testing system...", dur: 1.8, sfx: "wrench" }
        ];
    this.startTimedWork("ROADSIDE FIELD REPAIR (" + part.toUpperCase() + ")", steps, () => {
      this._finishFieldRepair(part);
    });
  },

  _finishFieldRepair(part) {
    const vs = this.vehicle.vState, p = vs.parts;
    this.audio.playCash();
    if (part === "engine") {
      vs.health.trackL = 100; vs.health.trackR = 100; this._trkAlreadySnapped = {}; vs.health.glass = 100;
      this._resetEraCharges();
      this._resetTankCombatState(false);
      if (vs.burnedOut) { vs.burnedOut = false; vs.fuel = Math.max(vs.fuel || 0, 28); vs.health.body = Math.max(vs.health.body || 4, 45); }
      this.vehicle.hydrolocked = false; this.vehicle.engineRunning = true;
      for (const id of ["airFilter", "fuelRails", "fuelInjectors", "sparkPlugs", "pistons", "crankshaft", "camshaft", "headGasket"]) {
        p[id].hp = Math.max(p[id].hp, 65);
      }
      this.ui.toast("Drained water & roadside-patched Engine subsystems to 65%!");
    } else if (part === "radiator") {
      vs.health.mudClog = 0; vs.health.headlightL = Math.max(vs.health.headlightL ?? 0, 85); vs.health.headlightR = Math.max(vs.health.headlightR ?? 0, 85); p.radiator.hp = Math.max(p.radiator.hp, 72); p.waterPump.hp = Math.max(p.waterPump.hp, 72);
      p.intercooler.hp = Math.max(p.intercooler.hp, 72); p.exhaustManifold.hp = Math.max(p.exhaustManifold.hp, 72);
      this.vehicle.coolantTemp = 84;
      this.ui.toast("Scraped mud off radiator & patched cooling system!");
    } else if (part === "transmission") {
      for (const id of ["flywheel", "clutchPack", "gearboxGears", "transferCase", "driveshaft"]) {
        p[id].hp = Math.max(p[id].hp, 65);
      }
      this.ui.toast("Adjusted clutch & drivetrain linkages to 65%!");
    } else if (part === "suspension") {
      vs.health.tieRodBias = 0;
      for (const id of ["coilSprings", "shockFL", "shockFR", "shockRL", "shockRR", "tieRods", "antiRollBar", "wheelHubs", "brakeSystem"]) {
        p[id].hp = Math.max(p[id].hp, 65);
      }
      this.ui.toast("Hammered tie-rod straight & patched shocks/brakes to 65%!");
    } else if (part === "tires") {
      let swapped = 0;
      for (let i = 0; i < vs.blownTires.length; i++) {
        if (vs.blownTires[i] && (vs.spareTires || 0) > 0) {
          vs.blownTires[i] = false; vs.tiresHP[i] = 100; vs.spareTires--; swapped++;
        }
      }
      if (swapped > 0) this.ui.toast(`Swapped ${swapped} blown tire(s) with Spares! (${vs.spareTires} left)`);
      else this.ui.toast(vs.blownTires.some(Boolean) ? "No spare tires left — visit a Support Trailer or Garage!" : "All tires are already inflated!", true);
    } else if (part === "fuel") {
      const fCost = this.getFieldJerrycanCost();
      if (this.money < fCost) { this.ui.toast(`Need $${fCost} for emergency jerrycan!`, true); return; }
      this.money -= fCost; vs.fuel = Math.min(this.vehicle.spec.fuelCapacity, vs.fuel + 18); this.vehicle.engineRunning = true;
      this.ui.toast(`Poured +18L emergency fuel (-$${fCost})!`);
    }
    if (this.progression && part !== "fuel") this.progression.addXp(35, "Field Repair");
    this._saveProgress(); if (this.ui.activeModal === 'field_repair') this.ui.renderFieldRepair();
  },

  buyOrSpawnTrailer(trailerId) {
    const spec = KK.TRAILERS[trailerId];
    if (!spec) return;
    if (!this.ownedTrailers[trailerId]) {
      if (this.money < spec.price) { this.ui.toast(`Need $${spec.price.toLocaleString()} for ${spec.name}!`, true); return; }
      this.money -= spec.price;
      this.ownedTrailers[trailerId] = true;
      this.audio.playCash();
    }
    if (this.trailerRig) { this.scene.remove(this.trailerRig.root); if (this._disposeObject3D) this._disposeObject3D(this.trailerRig.root); }
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(this.vehicle.quat);
    const yaw = Math.atan2(fwd.x, fwd.z);
    const backDist = this.vehicle.spec.bodyLen * 0.5 + spec.hitchDist + 0.35;
    const tx = this.vehicle.pos.x - Math.sin(yaw) * backDist;
    const tz = this.vehicle.pos.z - Math.cos(yaw) * backDist;
    const ty = this.world.getTerrainInfo(tx, tz, true).height;
    this.trailer = new KK.TrailerPhysics(trailerId, tx, ty, tz, yaw);
    this.trailer.hitched = true;
    this.trailerRig = KK.TrailerBuilder.buildTrailer(trailerId);
    this.scene.add(this.trailerRig.root);
    this._saveProgress(true);
    this.ui.toast(`Spawned & Hitched ${spec.name}! Press [1] anytime to unhitch/hitch!`);
    if (this.ui.activeModal === "contracts") this.ui.renderContracts();
  },

  despawnTrailer() {
    if (this.trailerRig) { this.scene.remove(this.trailerRig.root); if (this._disposeObject3D) this._disposeObject3D(this.trailerRig.root); }
    this.trailer = null; this.trailerRig = null;
    this.ui.toast("Trailer stored back at depot.");
    if (this.ui.activeModal === "contracts") this.ui.renderContracts();
  },

  toggleTrailerHitch() {
    if (!this.trailer) {
      this.ui.toast("No trailer spawned! Buy/spawn a Log Trailer inside Contracts [J]!", true);
      return;
    }
    if (this.trailer.hitched) {
      this.trailer.hitched = false;
      this.audio.playWrench();
      this.ui.toast("Trailer UNHITCHED! Back up near its tongue and press [1] to re-hitch.");
    } else {
      const hPos = this.trailer.getRearHitchWorldPos(this.vehicle);
      const tTongueX = this.trailer.pos.x + Math.sin(this.trailer.yaw) * this.trailer.spec.hitchDist;
      const tTongueZ = this.trailer.pos.z + Math.cos(this.trailer.yaw) * this.trailer.spec.hitchDist;
      if (Math.hypot(hPos.x - tTongueX, hPos.z - tTongueZ) > 3.8) {
        this.ui.toast("Back your rear bumper closer (<3.8m) to the trailer hitch tongue!", true);
        return;
      }
      this.trailer.hitched = true;
      this.trailer.vel.copy(this.vehicle.vel);
      this.audio.playWrench();
      this.ui.toast("Trailer HITCHED tight!");
    }
  },

  acceptContract(contractId, asLanConvoy) {
    if (!this.tutorialComplete && this.tutorialStep === 1) {
      this.tutorialStep = 2;
      this.radarFlashTimer = 4.0;
      this.showTutorialDialog([
        "* Nice! Cargo's loaded. Keep an eye on that flashing PURPLE dot on your radar — that's Kamenka Outpost East.",
        "* Quick survival cheat-sheet: [L] headlights, [V] 4WD (2H/4H/4L), [T]/[Y] winch, [R] cargo straps, [U] flip rig, and [M] for the 200 km GPS Map.",
        "* Go make your first ruble!"
      ]);
    }
    const c = this.ui.availableContracts.find((x) => x.id === contractId);
    if (!c) return;
    const cDef = KK.CARGO_TYPES[c.cargoType] || KK.CARGO_TYPES.standard;
    const hasLogTrailer = !!(this.trailer && this.trailer.hitched && this.trailer.spec.canCarryLogs);
    const canBedLogs = !!this.vehicle.spec.canCarryLogsInBed;

    if (cDef.requiresTrailerOrHeavy && !canBedLogs && !hasLogTrailer) {
      this.ui.toast("Giant Logs require a Hitched Log Trailer (buy above!) OR the Kamstroy K-4310 6x6!", true);
      return;
    }

    this.activeContract = Object.assign({}, c, { pickedUp: false });
    this.vehicle.cargoIntegrity = 100;
    this.vehicle.cargoCount = 0;
    this.vehicleRig.setCargoVisual(0, c.cargoType, true);
    if (this.trailer) { this.trailer.cargoCount = 0; this.trailerRig.setCargoVisual(0, c.cargoType, true); }

    const orig = KK.TOWNS[c.fromTown] || KK.TOWNS[0];
    this.setWaypoint(orig.x, orig.z, "PICKUP: " + orig.name);

    const distToOrig = Math.hypot(orig.x - this.vehicle.pos.x, orig.z - this.vehicle.pos.z);
    if (asLanConvoy) {
      const cid = "CONV-" + Math.floor(1000 + Math.random() * 9000);
      this.activeConvoyId = cid;
      this.network.send({ type: "convoy_create", convoyId: cid, title: c.title, fromTown: c.fromTown, toTown: c.toTown, toBar: !!c.toBar, reward: c.reward, cargoType: c.cargoType });
      this.ui.addChatLine("DISPATCH", `Created LAN Convoy "${c.title}" — Meet at ${orig.name} dock!`, true);
    }
    this.ui.closeModal();
    if (distToOrig < 58) {
      this.pickupContractCargo();
    } else {
      this.ui.toast(`Contract accepted: Drive to ${orig.name} dock (${(distToOrig / 1000).toFixed(1)} km) & press [F] to load cargo!`);
    }
  },

  pickupContractCargo() {
    if (!this.activeContract) return;
    const c = this.activeContract;
    const orig = KK.TOWNS[c.fromTown] || KK.TOWNS[0];
    if (Math.hypot(orig.x - this.vehicle.pos.x, orig.z - this.vehicle.pos.z) > 65) {
      this.ui.toast(`You must physically drive to ${orig.name} dock to load this cargo!`, true);
      return;
    }
    const cDef = KK.CARGO_TYPES[c.cargoType] || KK.CARGO_TYPES.standard;
    const hasLogTrailer = !!(this.trailer && this.trailer.hitched && this.trailer.spec.canCarryLogs);
    const canBedLogs = !!this.vehicle.spec.canCarryLogsInBed;
    if (cDef.requiresTrailerOrHeavy && !canBedLogs && !hasLogTrailer) {
      this.ui.toast("Giant Logs require a Hitched Log Trailer OR the Kamstroy K-4310 6x6!", true);
      return;
    }

    c.pickedUp = true;
    this.vehicle.cargoIntegrity = 100;
    this.vehicle.cargoType = c.cargoType;
    this.vehicle.cargoStrapped = true;

    if (hasLogTrailer && (cDef.requiresTrailerOrHeavy || c.units > this.vehicle.spec.cargoSlots)) {
      const trUnits = Math.min(c.units, this.trailer.spec.cargoSlots);
      this.trailer.cargoType = c.cargoType;
      this.trailer.cargoCount = trUnits;
      this.trailerRig.setCargoVisual(trUnits, c.cargoType, true);
      const rem = cDef.requiresTrailerOrHeavy ? 0 : Math.min(c.units - trUnits, this.vehicle.spec.cargoSlots);
      this.vehicle.cargoCount = rem;
      this.vehicleRig.setCargoVisual(rem, c.cargoType, true);
    } else {
      const units = Math.min(c.units, this.vehicle.spec.cargoSlots);
      this.vehicle.cargoCount = units;
      this.vehicleRig.setCargoVisual(units, c.cargoType, true);
      if (this.trailer) { this.trailer.cargoCount = 0; this.trailerRig.setCargoVisual(0, c.cargoType, true); }
    }

    const dest = c.toBar
      ? { name: KK.CAPTAIN_SLOW_BAR.name, x: KK.CAPTAIN_SLOW_BAR.dockX, z: KK.CAPTAIN_SLOW_BAR.dockZ }
      : (KK.TOWNS[c.toTown] || KK.TOWNS[1]);
    this.setWaypoint(dest.x, dest.z, dest.name);
    this.audio.playImpact(0.35);
    this.ui.toast(`CARGO LOADED at ${orig.name}! Haul it safely to ${dest.name} & press [F] at the dock!`);
  },

  joinLanConvoy(convoyId) {
    const cv = this.network.convoys.find((x) => x.id === convoyId);
    if (!cv) return;
    this.network.send({ type: "convoy_join", convoyId });
    this.activeConvoyId = convoyId;
    this.activeContract = { id: cv.id, title: cv.title, fromTown: cv.fromTown, toTown: cv.toTown, toBar: !!cv.toBar, cargoType: cv.cargoType, units: Math.min(4, this.vehicle.spec.cargoSlots), reward: cv.reward, pickedUp: false };
    const orig = KK.TOWNS[cv.fromTown] || KK.TOWNS[0];
    this.setWaypoint(orig.x, orig.z, "PICKUP: " + orig.name);
    this.ui.closeModal();
    if (Math.hypot(orig.x - this.vehicle.pos.x, orig.z - this.vehicle.pos.z) < 62) this.pickupContractCargo();
    else this.ui.toast(`Joined LAN Convoy "${cv.title}"! Meet at ${orig.name} dock & press [F] to load!`);
  },

  autoLoadAtDock() { this.pickupContractCargo(); },

  abandonContract() {
    this.activeContract = null; this.activeConvoyId = null; this.vehicle.cargoCount = 0;
    this.vehicleRig.setCargoVisual(0, "standard", true);
    if (this.trailer) { this.trailer.cargoCount = 0; this.trailerRig.setCargoVisual(0, "standard", true); }
    this.ui.renderContracts(); this.ui.toast("Contract abandoned.", true);
  },

  completeDelivery() {
    if (!this.activeContract) return;
    const c = this.activeContract;
    if (!c.pickedUp) {
      const orig = KK.TOWNS[c.fromTown] || KK.TOWNS[0];
      this.ui.toast(`You haven't picked up the cargo yet! Drive to ${orig.name} dock first!`, true);
      return;
    }
    const deliveredUnits = this.vehicle.cargoCount + (this.trailer && this.trailer.hitched ? this.trailer.cargoCount : 0);
    const intPct = Math.max(0, Math.min(100, this.vehicle.cargoIntegrity));
    const minFloor = this.isRookieProtected() ? 0.40 : 0.05;
    const intScale = intPct <= 0.5 ? minFloor : (minFloor + (1 - minFloor) * (intPct / 100));
    const rankMult = (this.progression && this.progression.getContractPayoutMult) ? this.progression.getContractPayoutMult() : 1.0;
    const isRookieSigning = (this.stats.deliveries || 0) < 3;
    const rookieBonusMult = isRookieSigning ? 1.5 : 1.0;
    const payout = Math.round(c.reward * intScale * Math.min(1.0, deliveredUnits / Math.max(1, c.units)) * rankMult * rookieBonusMult);
    this.money += payout;
    this.stats.deliveries += 1;
    this.audio.playCash();
    if (this.progression) {
      const baseXp = Math.max(150, Math.min(700, Math.round(payout / 85)));
      this.progression.addXp(isRookieSigning ? baseXp * 2 : baseXp, "Contract Delivery");
    }
    if (this.activeConvoyId) {
      this.network.send({ type: "convoy_complete", convoyId: this.activeConvoyId });
      this.network.send({ type: "chat_msg", sender: "DISPATCH", text: `${this.network.callsign} delivered Convoy "${c.title}" for $${payout.toLocaleString()}!`, system: true });
    }
    this.ui.toast(`DELIVERY COMPLETE! Earned $${payout.toLocaleString()}${isRookieSigning ? " (🎓 +50% ROOKIE BONUS & 2× XP!)" : ""} (Cargo ${this.vehicle.cargoIntegrity.toFixed(0)}% intact)!`);
    this.activeContract = null; this.activeConvoyId = null; this.vehicle.cargoCount = 0;
    this.vehicleRig.setCargoVisual(0, "standard", true); if (this.trailer && this.trailerRig) { this.trailer.cargoCount = 0; this.trailerRig.setCargoVisual(0, "logs", true); } this.waypoint = null;
    if (!this.tutorialComplete && this.tutorialStep >= 1 && this.tutorialStep < 4) {
      if (this.vehicle) this.vehicle.tutorialSensitiveDmg = false;
      this.tutorialStep = 4;
      this.radarFlashTimer = 4.0;
      const tEast = KK.TOWNS[1];
      const gxG = (tEast && tEast.garageX !== undefined) ? tEast.garageX : 1325;
      const gzG = (tEast && tEast.garageZ !== undefined) ? tEast.garageZ : 165;
      this.setWaypoint(gxG, gzG, "Outpost East Garage");
      this.showTutorialDialog([
        "* Boom — first paycheck! Now drive onto the GARAGE bay (follow the yellow arrow) and press [F] to open the Garage.",
        "* Stock tires slip like butter in the mud! We'll jump straight into Tab 2 (3D X-Ray Blueprint & Parts) → TIRES & PSI — grab the 37\" Oversize Lift Tires or any new Tread Compound / Brand to finish!"
      ]);
    }
    this._saveProgress(true);
  },

  canControlWorldSettings() {
    return !this.network || this.network.mode === "offline" || !!this.network.isHost;
  },

  setWaypoint(gx, gz, label, trackMechaId = null) { this.waypoint = { x: gx, z: gz, label, trackMechaId }; this.ui.toast(trackMechaId ? ("📡 LIVE GPS TRACKING: " + label) : ("GPS Waypoint set: " + label)); },
  setServerEnv(patch) {
    if (!this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can change weather or time in multiplayer!", true);
      return;
    }
    if (patch && patch.weather === "hurricane") {
      const ab = this.boats ? this.boats.activeBoat : null;
      const px = ab ? ab.gx : (this.onFoot ? this.playerFoot.x : this.vehicle.pos.x);
      const pz = ab ? ab.gz : (this.onFoot ? this.playerFoot.z : this.vehicle.pos.z);
      if (!this._isPosInOpenSea || !this._isPosInOpenSea(px, pz)) {
        if (this.ui) this.ui.toast("❌ Hurricanes only form over open ocean!", true);
        return;
      }
    } this.weather.setEnvironment(patch.timeOfDay, patch.weather, patch.timeScale); this.network.send(Object.assign({ type: "env_control" }, patch)); if (this.ui.activeModal === "env") this.ui.renderEnvControls(); },
  repairAllBridgesLAN() {
    if (!this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can rebuild world bridges in multiplayer!", true);
      return;
    }
    this.world.repairAllBridges(); this.network.send({ type: "bridge_repair", bridgeId: "__ALL__" }); this.ui.toast("Rebuilt all broken bridges across Krasno-Kamenka!");
  },

  claimLandmarkCash(lm) {
    if (!lm || this.claimedLandmarks[lm.id]) return;
    this.claimedLandmarks[lm.id] = true;
    this.money += lm.rewardCash;
    this.world.hideLandmarkBeacon(lm.id);
    this.audio.playCash();
    if (this.progression) this.progression.addXp(120, "Treasure Stash");
    this.particles.emitCrashBurst(lm.x, lm._baseH + 1.5, lm.z, 1.0, "sand", "clear");
    this._saveProgress(true);
    this.ui.toast(`TREASURE CLAIMED at ${lm.name}! +$${lm.rewardCash.toLocaleString()}!`);
    this.network.send({
      type: "chat_msg",
      sender: "DISPATCH",
      text: `${this.network.callsign} raided ${lm.name} for $${lm.rewardCash.toLocaleString()}!`,
      system: true
    });
  },

  _savePerfOpts() {
    try { localStorage.setItem("kk_perf_opts_v1", JSON.stringify(this.perfOpts)); } catch (e) {}
  },

  _applyPerfOpts(silent = false) {
    const o = this.perfOpts || (this.perfOpts = { resScale: 1.0, shadows: true, weatherFx: true, cityDetail: true, fxTrails: true, screenShake: true, ambience: true });
    const dpr = window.devicePixelRatio || 1;
    const effRatio = o.resScale <= 1.0 ? Math.max(0.5, o.resScale) : Math.min(dpr, o.resScale);
    if (this.renderer) {
      this.renderer.setPixelRatio(effRatio);
      this.renderer.shadowMap.enabled = !!o.shadows;
      this.renderer.shadowMap.needsUpdate = true;
    }
    if (this.weather) this.weather.precipEnabled = !!o.weatherFx;
    if (!o.weatherFx) {
      const wsCv = document.getElementById("windshield-canvas");
      if (wsCv) wsCv.classList.add("hidden");
    }
    if (this.world && this.world.zolotoyCityGroup) {
      this.world.zolotoyCityGroup.visible = !!o.cityDetail;
    }
    if (this.audio) this.audio.ambienceEnabled = !!o.ambience;
    const ssEl = document.getElementById("shellshock-overlay");
    if (ssEl) {
      ssEl.style.backdropFilter = o.screenShake ? "blur(3px) saturate(0.35) contrast(1.18)" : "none";
    }
    if (document.body) {
      document.body.classList.toggle("gfx-low", this.gfxPreset === "potato" || this.gfxPreset === "low");
    }
    if (!silent && this.ui && this.ui.activeModal === "env" && this.ui.renderEnvControls) {
      this.ui.renderEnvControls();
    }
  },

  togglePerfOpt(key) {
    if (!this.perfOpts || !(key in this.perfOpts)) return;
    this._userChoseGfx = true;
    this._lowFpsSec = 0; this._autoPerfApplied = false; this._autoPerfStage2 = false;
    this.perfOpts[key] = !this.perfOpts[key];
    this._savePerfOpts();
    this._applyPerfOpts(false);
    const labels = {
      shadows: "Shadows", weatherFx: "Rain/Snow & Windshield FX", cityDetail: "Zolotoy City Skyline",
      fxTrails: "Air Trails & Shell Casings", screenShake: "Screen Shake & Blur", ambience: "Biome Ambience"
    };
    if (this.ui) this.ui.toast(`${labels[key] || key}: ${this.perfOpts[key] ? "ON" : "OFF"}`);
  },

  setResolutionScale(scale) {
    const s = Math.max(0.5, Math.min(2.0, Number(scale) || 1.0));
    this._userChoseGfx = true;
    this._lowFpsSec = 0; this._autoPerfApplied = false; this._autoPerfStage2 = false;
    if (!this.perfOpts) this.perfOpts = { resScale: s, shadows: true, weatherFx: true, cityDetail: true, fxTrails: true, screenShake: true, ambience: true };
    else this.perfOpts.resScale = s;
    this._savePerfOpts();
    this._applyPerfOpts(false);
    if (this.ui) this.ui.toast(`Resolution Scale: ${s > 1.0 ? "NATIVE" : (s + "x")} (PixelRatio ${this.renderer.getPixelRatio().toFixed(2)})`);
  },

  setGraphicsPreset(preset, silent = false) {
    const p = ["potato", "low", "med", "high"].includes(preset) ? preset : "high";
    this.gfxPreset = p;
    if (!silent) {
      this._userChoseGfx = true;
      this._lowFpsSec = 0; this._autoPerfApplied = false; this._autoPerfStage2 = false;
    }
    try { localStorage.setItem("kk_gfx_preset", p); } catch (e) {}

    if (p === "potato") {
      KK.LOW_END_LOD = true;
      Object.assign(this.perfOpts, { resScale: 0.65, shadows: false, weatherFx: false, cityDetail: false, fxTrails: false, screenShake: false });
      this._shadowStride = 2;
      KK.CHUNK_RADIUS = 1;
      this.particles.setQuality("low");
    } else if (p === "low") {
      KK.LOW_END_LOD = true;
      Object.assign(this.perfOpts, { resScale: 0.85, shadows: false, weatherFx: true, cityDetail: true, fxTrails: false, screenShake: true });
      this._shadowStride = 2;
      KK.CHUNK_RADIUS = 2;
      this.particles.setQuality("low");
    } else if (p === "med") {
      KK.LOW_END_LOD = false;
      Object.assign(this.perfOpts, { resScale: 1.0, shadows: true, weatherFx: true, cityDetail: true, fxTrails: true, screenShake: true });
      this._shadowStride = 2;
      if (this.renderer && this.renderer.shadowMap) this.renderer.shadowMap.type = THREE.PCFShadowMap;
      if (this.weather && this.weather.sunLight && this.weather.sunLight.shadow) {
        this.weather.sunLight.shadow.mapSize.set(1024, 1024);
        if (this.weather.sunLight.shadow.map) { this.weather.sunLight.shadow.map.dispose(); this.weather.sunLight.shadow.map = null; }
      }
      KK.CHUNK_RADIUS = 3;
      this.particles.setQuality("med");
    } else {
      KK.LOW_END_LOD = false;
      Object.assign(this.perfOpts, { resScale: 1.0, shadows: true, weatherFx: true, cityDetail: true, fxTrails: true, screenShake: true });
      this._shadowStride = 1;
      if (this.renderer && this.renderer.shadowMap) this.renderer.shadowMap.type = KK.IS_INTEGRATED_GPU ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
      if (this.weather && this.weather.sunLight && this.weather.sunLight.shadow) {
        this.weather.sunLight.shadow.mapSize.set(2048, 2048);
        if (this.weather.sunLight.shadow.map) { this.weather.sunLight.shadow.map.dispose(); this.weather.sunLight.shadow.map = null; }
      }
      KK.CHUNK_RADIUS = 3;
      this.particles.setQuality("high");
    }
    this._savePerfOpts();
    this._applyPerfOpts(true);
    if (this.world && this.vehicle) {
      const ab = this.boats ? this.boats.activeBoat : null;
      const fx = ab ? ab.gx : this.vehicle.pos.x;
      const fz = ab ? ab.gz : this.vehicle.pos.z;
      this.world.updateChunks(fx, fz, true);
    }
    if (!silent) {
      this.ui.toast(`Graphics Preset: ${p.toUpperCase()} (PixelRatio ${this.renderer.getPixelRatio().toFixed(2)} • Shadows ${this.renderer.shadowMap.enabled ? "ON" : "OFF"} • Radius ${KK.CHUNK_RADIUS})`);
      if (this.ui.activeModal === "env" && this.ui.renderEnvControls) this.ui.renderEnvControls();
    }
  },

  setParticleQuality(mode) {
    this.particles.setQuality(mode);
    this.ui.toast("Particle Quality set to " + mode.toUpperCase() + " (Max " + this.particles.budget + " active)");
    if (this.ui.activeModal === "env") this.ui.renderEnvControls();
  },

  setAudioVolume(val) {
    this.audio.setVolume(val);
  },

  toggleAudioMute() {
    this.audio.muted = !this.audio.muted;
    this.audio.setVolume(this.audio.volume);
    this.ui.toast(this.audio.muted ? "Audio Muted" : "Audio Unmuted");
    if (this.ui.activeModal === "env") this.ui.renderEnvControls();
  },

  throwRoadFlare() {
    if (this.flareCount <= 0) {
      this.ui.toast("Out of Road Flares! Drive through any Town to restock (6 flares)!", true);
      return;
    }
    this.flareCount--;
    let sx, sy, sz, vx, vy, vz;
    if (this.ridingWithPeerId) {
      const rp = this.network.remotePlayers.get(this.ridingWithPeerId);
      sx = rp ? rp.gx : this.playerFoot.x; sy = (rp ? rp.gy : this.playerFoot.y) + 1.6; sz = rp ? rp.gz : this.playerFoot.z;
      const cd = new THREE.Vector3(); this.camera.getWorldDirection(cd);
      vx = cd.x * 16 + (rp ? (rp.vx || 0) : 0); vy = 7.0; vz = cd.z * 16 + (rp ? (rp.vz || 0) : 0);
    } else if (this.onFoot) {
      sx = this.playerFoot.x; sy = this.playerFoot.y + 1.4; sz = this.playerFoot.z;
      vx = Math.sin(this.playerFoot.yaw) * 14; vy = 6.5; vz = Math.cos(this.playerFoot.yaw) * 14;
    } else {
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(this.vehicle.quat);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.vehicle.quat);
      sx = this.vehicle.pos.x + right.x * 1.1; sy = this.vehicle.pos.y + 1.3; sz = this.vehicle.pos.z + right.z * 1.1;
      vx = this.vehicle.vel.x + (fwd.x * 11 + right.x * 7);
      vy = this.vehicle.vel.y + 6.8;
      vz = this.vehicle.vel.z + (fwd.z * 11 + right.z * 7);
    }
    this.hazards.spawnFlare(sx, sy, sz, vx, vy, vz, false);
    this.network.send({ type: "flare_throw", x: +sx.toFixed(2), y: +sy.toFixed(2), z: +sz.toFixed(2), vx: +vx.toFixed(2), vy: +vy.toFixed(2), vz: +vz.toFixed(2) });
    this.audio.playWrench();
    this.ui.toast(`Threw Road Flare! (${this.flareCount} left — lures T-Rex & lights fog!)`);
  },

  spawnTornadoNow() {
    if (!this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can summon tornadoes in multiplayer!", true);
      return;
    }
    const allP = this.hazards._collectAllPlayers(this.vehicle, this.network);
    const victim = allP[Math.floor(Math.random() * allP.length)];
    const ang = Math.random() * Math.PI * 2;
    const tx = victim.x + Math.cos(ang) * 165, tz = victim.z + Math.sin(ang) * 165;
    const drift = Math.atan2(victim.z - tz, victim.x - tx);
    if (this.network.mode !== "offline") {
      this.network.send({ type: "hazard_event", kind: "tornado", x: +tx.toFixed(1), z: +tz.toFixed(1), vx: +(Math.cos(drift) * 11.5).toFixed(2), vz: +(Math.sin(drift) * 11.5).toFixed(2), life: 72, target: victim.callsign });
    } else {
      this.hazards.spawnTornadoNear(victim.x, victim.z, this.ui, this.audio);
    }
    this.ui.closeModal();
  },

  triggerAvalancheNow() {
    if (!this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can trigger avalanches in multiplayer!", true);
      return;
    }
    this.hazards.triggerAvalancheNear(this.vehicle.pos.x, this.vehicle.pos.z, this.ui, this.audio, true);
    this.ui.closeModal();
  },

  summonMorozWraithNow() {
    if (!this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can summon cryptids in multiplayer!", true);
      return;
    }
    if (this.cryptids && this.cryptids.summonMorozNear) {
      const p = (this.onFoot && this.playerFoot) ? this.playerFoot : this.vehicle.pos;
      this.cryptids.summonMorozNear(p.x, p.z, this.audio, this.ui);
      if (this.ui) this.ui.closeModal();
    }
  },

  // Zero-GC active cryptid threat cache for Town NPCs & AI Traffic panic reactions
  getActiveCryptidThreats() {
    const now = performance.now();
    if (this._cryptidThreats && (now - (this._cryptidThreatsTs || 0)) < 120) {
      return this._cryptidThreats;
    }
    this._cryptidThreatsTs = now;
    const out = this._cryptidThreats || (this._cryptidThreats = []);
    out.length = 0;

    if (this.cryptids && this.cryptids.allList) {
      for (let i = 0; i < this.cryptids.allList.length; i++) {
        const cr = this.cryptids.allList[i];
        if (!cr || cr.state === "dormant" || cr.state === "submerged" || cr.state === "resting") continue;
        const rad = cr.kind === "godzilla" ? 340 : ((cr.kind === "trex" || cr.kind === "sandworm" || cr.kind === "sirenhead") ? 195 : 115);
        out.push({ kind: cr.kind, x: cr.gx, z: cr.gz, r: rad });
      }
    }
    if (this.skinwalker && this.skinwalker.state && this.skinwalker.state !== "dormant" && this.skinwalker.state !== "disguised") {
      out.push({ kind: "skinwalker", x: this.skinwalker.gx, z: this.skinwalker.gz, r: 115 });
    }
    if (this.savannaMechas && this.savannaMechas.mechas) {
      for (let i = 0; i < this.savannaMechas.mechas.length; i++) {
        const m = this.savannaMechas.mechas[i];
        if (m && m.isPatrol && m.mode && m.mode !== "dormant") {
          out.push({ kind: "mecha", x: m.gx, z: m.gz, r: 240 });
        }
      }
    }
    if (this.oceanCryptids) {
      const oc = this.oceanCryptids;
      for (const k of ["yamato", "megalodon", "kraken"]) {
        const c = oc[k];
        if (c && c.active && c.state && c.state !== "dormant" && c.state !== "submerged") {
          out.push({ kind: k, x: c.gx, z: c.gz, r: 210 });
        }
      }
    }
    return out;
  },

  // ============================================================================
  // v22 MOTEL ROOM RENTAL ($70/night, Night-Only, Dawn 06:30 + Full HP & Partial Armor + MP All-Sleeping Sync!)
  // ============================================================================
  rentMotelRoom(town) {
    if (this.isSleeping) {
      this.wakeUpFromMotel(true);
      return;
    }
    const tod = this.weather ? this.weather.timeOfDay : 12;
    const isNightWindow = (tod >= 19.0 || tod < 5.5);
    if (!isNightWindow) {
      this.ui.toast("☀️ Too bright to sleep! Motels accept overnight guests from 19:00 to 05:30.", true);
      return;
    }
    const NIGHT_RATE = 70;
    if ((this.money || 0) < NIGHT_RATE) {
      this.ui.toast(`Need $${NIGHT_RATE} to rent a motel room for the night!`, true);
      return;
    }
    this.money -= NIGHT_RATE;
    this._saveProgress();
    if (this.audio && this.audio.playCash) this.audio.playCash();

    this.isSleeping = true;
    this._sleepMotelName = (town && town.name) ? `${town.name} Motel` : "Oblast Motel";
    if (this.network && this.network.mode !== "offline") {
      this._updateSleepOverlay(1, 1 + (this.network.remotePlayers ? this.network.remotePlayers.size : 0), true);
      this.network.send({
        type: "sleep_state",
        sleeping: true,
        motelName: this._sleepMotelName,
        callsign: this.network.callsign
      });
    } else {
      // Solo mode: brief restful fade -> skip straight to 06:30 AM with Full HP & Partial Armor!
      this._updateSleepOverlay(1, 1, true);
      setTimeout(() => {
        if (!this.isSleeping) return;
        this._finishMotelSleep(6.5, this.weather ? this.weather.weather : "clear", this.weather ? this.weather.timeScale : 1.0);
      }, 1350);
    }
  },

  wakeUpFromMotel(earlyCancel = false) {
    if (!this.isSleeping) return;
    this.isSleeping = false;
    this._hideSleepOverlay();
    if (earlyCancel && this.network && this.network.mode !== "offline") {
      this.network.send({ type: "sleep_state", sleeping: false, callsign: this.network.callsign });
      this.ui.toast("🛏️ You got out of bed early.");
    }
  },

  _finishMotelSleep(targetTime = 6.5, weatherName = null, timeScale = null) {
    this.isSleeping = false;
    this._hideSleepOverlay();
    if (this.weather) {
      this.weather.setEnvironment(
        targetTime,
        weatherName || this.weather.weather,
        typeof timeScale === "number" ? timeScale : this.weather.timeScale
      );
    }
    // Full HP regen + partial Armor restoration (+35 armor, up to max!)
    this.playerHp = 100;
    const maxArm = Math.max(this.playerArmorMax || 100, 100);
    this.playerArmorMax = maxArm;
    this.playerArmor = Math.min(maxArm, (this.playerArmor || 0) + 35);
    if (this.ui) {
      this.ui.toast(`🌅 Good morning (06:30)! Rested at ${this._sleepMotelName || "Motel"} — Full HP (100) & +35 Armor restored!`, false);
    }
  },

  _onNetworkSleepSync(msg) {
    if (!msg) return;
    const sc = msg.sleepingCount || 0;
    const tot = msg.totalPlayers || 1;
    if (this.isSleeping) {
      this._updateSleepOverlay(sc, tot, true);
    } else if (sc > 0 && sc < tot && this.ui) {
      this.ui.toast(`🌙 ${sc} / ${tot} players are sleeping at a Motel — rent a room ($70) to skip to 06:30!`);
    }
  },

  _onNetworkSleepComplete(msg) {
    if (this.isSleeping) {
      this._finishMotelSleep(msg.timeOfDay || 6.5, msg.weather, msg.timeScale);
    } else {
      if (this.weather) this.weather.setEnvironment(msg.timeOfDay || 6.5, msg.weather || this.weather.weather, msg.timeScale);
      if (this.ui) this.ui.toast("🌅 Everyone slept! Time advanced to 06:30.");
    }
  },

  _updateSleepOverlay(sleepingCount, totalPlayers, visible) {
    let ov = document.getElementById("motel-sleep-overlay");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "motel-sleep-overlay";
      ov.style.cssText = "position:fixed;inset:0;z-index:9200;background:rgba(6,9,16,0.88);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#f1f5f9;font-family:monospace;backdrop-filter:blur(4px);";
      ov.innerHTML = `<div style="border:2px solid #f43f5e;border-radius:12px;padding:28px 36px;background:rgba(15,20,32,0.95);text-align:center;max-width:440px;">
        <div style="font-size:24px;font-weight:700;color:#fda4af;margin-bottom:10px;">🌙 RESTING IN MOTEL ROOM</div>
        <div id="motel-sleep-sub" style="font-size:14px;color:#cbd5e1;margin-bottom:16px;"></div>
        <div id="motel-sleep-cnt" style="font-size:16px;font-weight:700;color:#67e8f9;margin-bottom:20px;"></div>
        <button id="motel-wake-btn" style="padding:10px 22px;border-radius:6px;border:1px solid #f43f5e;background:#881337;color:#fff;font-family:monospace;font-weight:700;cursor:pointer;">GET OUT OF BED</button>
      </div>`;
      document.body.appendChild(ov);
      const btn = document.getElementById("motel-wake-btn");
      if (btn) btn.addEventListener("click", () => this.wakeUpFromMotel(true));
    }
    const sub = document.getElementById("motel-sleep-sub");
    const cnt = document.getElementById("motel-sleep-cnt");
    if (sub) sub.textContent = `${this._sleepMotelName || "Oblast Motel"} • Skipping to 06:30 (Full HP + Partial Armor)`;
    if (cnt) cnt.textContent = totalPlayers > 1
      ? `WAITING FOR PLAYERS: ${sleepingCount} / ${totalPlayers} SLEEPING`
      : "DRIFTING OFF TO SLEEP...";
    ov.style.display = visible ? "flex" : "none";
  },

  _hideSleepOverlay() {
    const ov = document.getElementById("motel-sleep-overlay");
    if (ov) ov.style.display = "none";
  },

  findNearbySupportTrailer(gx, gz, maxDist = 11.5) {
    if (this.trailer && this.trailer.spec.isSupportTrailer) {
      if (Math.hypot(this.trailer.pos.x - gx, this.trailer.pos.z - gz) < maxDist) {
        return { owner: "YOUR", trailer: this.trailer };
      }
    }
    for (const rp of this.network.remotePlayers.values()) {
      if (rp.trailer && rp.trailer.id === "support_trailer") {
        if (Math.hypot(rp.trailer.x - gx, rp.trailer.z - gz) < maxDist) {
          return { owner: rp.callsign + "'s", trailer: rp.trailer };
        }
      }
    }
    return null;
  },

  serviceAtSupportTrailer(ownerLabel) {
    const vs = this.vehicle.vState, spec = this.vehicle.spec;
    vs.fuel = spec.fuelCapacity;
    this.flareCount = 6;
    vs.spareTires = spec.wheels.length >= 6 ? 3 : 2;
    for (let i = 0; i < vs.blownTires.length; i++) { vs.blownTires[i] = false; vs.tiresHP[i] = 100; }
    for (const pid of Object.keys(KK.PARTS_CATALOG)) vs.parts[pid].hp = Math.max(vs.parts[pid].hp, 90);
    vs.health.mudClog = 0; vs.health.tieRodBias = 0; vs.health.tires = 100; vs.health.body = Math.max(vs.health.body, 90);
    this.vehicle.hydrolocked = false;
    this.vehicle.engineRunning = this.vehicle.ignitionOn;
    this.vehicle.coolantTemp = 82;
    this.audio.playWrench();
    this._saveProgress(true);
    this.vehicle.vState.burnedOut = false;
    this._resetTankCombatState(true);
        this.ui.toast(`SERVICED AT ${ownerLabel} SUPPORT TRAILER! 100% Fuel, Fresh Tires, Spares, 6 Flares & 90% Field Repair!`);
  },

  findNearbyBlownWheel(gx, gz, maxDist = 2.6) {
    const vs = this.vehicle.vState;
    if (!vs.blownTires) return -1;
    let bestIdx = -1, bestD = maxDist;
    for (let i = 0; i < this.vehicle.spec.wheels.length; i++) {
      if (!vs.blownTires[i]) continue;
      const wDef = this.vehicle.spec.wheels[i];
      const wPos = new THREE.Vector3(wDef.x, 0, wDef.z).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
      const d = Math.hypot(gx - wPos.x, gz - wPos.z);
      if (d < bestD) { bestD = d; bestIdx = i; }
    }
    return bestIdx;
  },

  startTimedWork(title, steps, onComplete) {
    if (this.timedWork) {
      this.ui.toast("Already working on a repair — wait or press [ESC] to cancel!", true);
      return;
    }
    let totalDur = 0;
    for (const st of steps) totalDur += st.dur;
    this.timedWork = { title, steps, stepIdx: 0, stepElapsed: 0, elapsed: 0, totalDur, onComplete };
    if (steps[0] && steps[0].sfx === "impact") this.audio.playImpactWrench();
    else this.audio.playWrench();
  },

  _updateTimedWork(dt) {
    const tw = this.timedWork;
    if (!tw) return;
    const rate = this.coopBoostTimer > 0 ? 2.0 : 1.0;
    tw.elapsed += dt * rate;
    tw.stepElapsed += dt * rate;
    if (this.onFoot) this.playerFoot.repairingTimer = 0.4;

    const cur = tw.steps[tw.stepIdx];
    if (cur && tw.stepElapsed >= cur.dur) {
      tw.stepElapsed -= cur.dur;
      tw.stepIdx++;
      if (tw.stepIdx < tw.steps.length) {
        const nxt = tw.steps[tw.stepIdx];
        if (nxt.sfx === "impact") this.audio.playImpactWrench();
        else this.audio.playWrench();
      } else {
        const done = tw.onComplete;
        this.timedWork = null;
        if (done) done();
      }
    }
  },

  swapTireAtWheel(wheelIdx) {
    const vs = this.vehicle.vState;
    if (!vs.blownTires || !vs.blownTires[wheelIdx]) return;
    if ((vs.spareTires || 0) <= 0) {
      this.ui.toast("OUT OF SPARE TIRES! Pull up to a Support Trailer or Town Garage to restock!", true);
      return;
    }
    const lbl = this.vehicle.spec.wheels[wheelIdx].id;
    this.startTimedWork(`CHANGING BLOWN ${lbl} TIRE`, [
      { label: "Setting up Winch Rig & Hydraulic Jack under axle...", dur: 3.2, sfx: "wrench" },
      { label: "Impact-wrenching lug nuts & pulling shredded flat off...", dur: 3.4, sfx: "impact" },
      { label: "Mounting fresh Spare Tire, torquing lugs & lowering jack...", dur: 3.4, sfx: "impact" }
    ], () => {
      vs.spareTires = Math.max(0, (vs.spareTires || 1) - 1);
      vs.blownTires[wheelIdx] = false;
      vs.tiresHP[wheelIdx] = 100;
      this.audio.playCash();
      this._saveProgress();
      this.ui.toast(`${lbl} Spare Tire bolted on! (${vs.spareTires} spare(s) remaining)`);
    });
  },

  garageRestockTires() {
    const cost = this.getTireRestockCost();
    if (this.money < cost) { this.ui.toast(`Need $${cost} for fresh tire set & spares!`, true); return; }
    this.money -= cost;
    const vs = this.vehicle.vState;
    for (let i = 0; i < vs.blownTires.length; i++) { vs.blownTires[i] = false; vs.tiresHP[i] = 100; }
    vs.health.tires = 100;
    vs.spareTires = this.vehicle.spec.wheels.length >= 6 ? 3 : 2;
    this.audio.playWrench();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Mounted fresh off-road tires & restocked spare tire rack (-$${cost})!`);
  },

  findNearbyRemoteBlownWheel(gx, gz, maxDist = 3.6) {
    for (const rp of this.network.remotePlayers.values()) {
      if (!rp.blownTires) continue;
      const rSpec = KK.VEHICLES[rp.vehicleId] || KK.VEHICLES.uaz452;
      const q = new THREE.Quaternion(rp.qx, rp.qy, rp.qz, rp.qw);
      for (let i = 0; i < rSpec.wheels.length; i++) {
        if (!rp.blownTires[i]) continue;
        const wDef = rSpec.wheels[i];
        const wPos = new THREE.Vector3(wDef.x, 0, wDef.z).applyQuaternion(q).add(new THREE.Vector3(rp.gx, rp.gy, rp.gz));
        if (Math.hypot(gx - wPos.x, gz - wPos.z) < maxDist) {
          return { rp, wheelIdx: i, label: wDef.id };
        }
      }
    }
    return null;
  },

  assistFriendTireSwapById(peerId, wheelIdx) {
    const rp = this.network.remotePlayers.get(peerId);
    if (!rp) return;
    const rSpec = KK.VEHICLES[rp.vehicleId] || KK.VEHICLES.uaz452;
    const lbl = (rSpec.wheels[wheelIdx] && rSpec.wheels[wheelIdx].id) || "TIRE";
    this.ui.closeModal();
    this.startTimedWork(`CO-OP TIRE SWAP (${rp.callsign} • ${lbl})`, [
      { label: `Jacking up ${rp.callsign}'s ${lbl} axle & pulling shredded flat...`, dur: 2.5, sfx: "impact" },
      { label: `Bolting fresh tire onto ${rp.callsign}'s hub...`, dur: 2.5, sfx: "impact" }
    ], () => {
      if (rp.blownTires && wheelIdx >= 0 && wheelIdx < rp.blownTires.length) rp.blownTires[wheelIdx] = 0;
      this.network.send({ type: "coop_assist", targetPeerId: peerId, sender: this.network.callsign, action: "tire_swap", wheelIdx });
      this.audio.playCash();
      this.ui.toast(`Co-op Pit Crew: Swapped ${rp.callsign}'s ${lbl} tire in 5 seconds!`);
    });
  },

  startCoopFieldRepair(peerId) {
    const rp = this.network.remotePlayers.get(peerId);
    if (!rp) return;
    this.ui.closeModal();
    this.startTimedWork(`CO-OP FIELD REPAIR (${rp.callsign})`, [
      { label: `Popping ${rp.callsign}'s hood & clearing mud/hydrolock...`, dur: 2.5, sfx: "wrench" },
      { label: `Patching engine, gearbox, shocks & headlights to 85%...`, dur: 2.5, sfx: "impact" }
    ], () => {
      this.network.send({ type: "coop_assist", targetPeerId: peerId, sender: this.network.callsign, action: "field_repair" });
      this.audio.playCash();
      this.ui.toast(`Co-op Pit Crew: Repaired ${rp.callsign}'s rig to 85%!`);
    });
  },

  sendCoopAssist(peerId, action) {
    const rp = this.network.remotePlayers.get(peerId);
    if (!rp) return;
    const vs = this.vehicle.vState;
    if (action === "fuel_share") {
      if (vs.fuel < 18) { this.ui.toast("Need at least 18L in your tank to share 15L fuel!", true); return; }
      vs.fuel -= 15;
      this.audio.playWrench();
      this.network.send({ type: "coop_assist", targetPeerId: peerId, sender: this.network.callsign, action: "fuel_share", amount: 20 });
      this.ui.toast(`Shared +20L fuel with ${rp.callsign}!`);
    } else if (action === "spare_give") {
      if ((vs.spareTires || 0) <= 0) { this.ui.toast("You have no spare tires left to give!", true); return; }
      vs.spareTires--;
      this.audio.playWrench();
      this.network.send({ type: "coop_assist", targetPeerId: peerId, sender: this.network.callsign, action: "spare_give" });
      this.ui.toast(`Handed 1 spare tire to ${rp.callsign}!`);
    } else if (action === "cash_wire") {
      if (this.money < 1000) { this.ui.toast("Need at least $1,000 to wire cash!", true); return; }
      this.money -= 1000;
      this.audio.playCash();
      this.network.send({ type: "coop_assist", targetPeerId: peerId, sender: this.network.callsign, action: "cash_wire", amount: 1000 });
      this.ui.toast(`Wired $1,000 to ${rp.callsign}!`);
    } else if (action === "repair_boost") {
      this.audio.playImpactWrench();
      this.network.send({ type: "coop_assist", targetPeerId: peerId, sender: this.network.callsign, action: "repair_boost" });
      this.ui.toast(`Helping ${rp.callsign} wrench — their repair speed is now 2x!`);
      this.ui.closeModal();
      return;
    }
    this._saveProgress();
    if (this.ui.activeModal === "coop_pit") this.ui.renderCoopPitCrew();
  },

  _handleIncomingCoopAssist(msg) {
    const who = msg.sender || "A LAN friend";
    const vs = this.vehicle.vState;
    if (msg.action === "tire_swap") {
      let idx = (typeof msg.wheelIdx === "number" && vs.blownTires && vs.blownTires[msg.wheelIdx])
        ? msg.wheelIdx
        : (vs.blownTires || []).findIndex(Boolean);
      if (idx >= 0 && vs.blownTires) {
        vs.blownTires[idx] = false; vs.tiresHP[idx] = 100;
        this.vehicle.vel.multiplyScalar(0.1);
        this.vehicle.pos.y += 0.12;
        this.audio.playImpactWrench();
        this.network.broadcastPlayerState(0, this.vehicle, this.playerFoot, this.onFoot, this.trailer, this.wipersOn, !!this.timedWork, this.btrTurretYaw, this.carriedByPeerId, true);
        this.ui.toast(`CO-OP PIT CREW: ${who} bolted a fresh tire onto your ${this.vehicle.spec.wheels[idx].id} wheel!`);
      }
    } else if (msg.action === "repair_boost") {
      this.coopBoostTimer = 14.0;
      this.audio.playImpactWrench();
      this.ui.toast(`CO-OP PIT CREW: ${who} jumped in to help — 2x repair speed!`);
    } else if (msg.action === "field_repair") {
      for (const pid of Object.keys(KK.PARTS_CATALOG)) vs.parts[pid].hp = Math.max(vs.parts[pid].hp, 85);
      vs.health.mudClog = 0; vs.health.tieRodBias = 0; vs.health.body = Math.max(vs.health.body, 85);
      vs.health.headlightL = Math.max(vs.health.headlightL ?? 0, 85);
      vs.health.headlightR = Math.max(vs.health.headlightR ?? 0, 85);
      this.vehicle.hydrolocked = false;
      this.vehicle.engineRunning = this.vehicle.ignitionOn;
      this.vehicle.coolantTemp = 82;
      this.audio.playWrench();
      this.network.broadcastPlayerState(0, this.vehicle, this.playerFoot, this.onFoot, this.trailer, this.wipersOn, !!this.timedWork, this.btrTurretYaw, this.carriedByPeerId, true);
      this.ui.toast(`CO-OP PIT CREW: ${who} wrenched your rig back to 85%!`);
    } else if (msg.action === "fuel_share") {
      vs.fuel = Math.min(this.vehicle.spec.fuelCapacity, vs.fuel + (msg.amount || 20));
      this.audio.playWrench();
      this.ui.toast(`CO-OP PIT CREW: ${who} poured +${msg.amount || 20}L fuel into your tank!`);
    } else if (msg.action === "spare_give") {
      vs.spareTires = (vs.spareTires || 0) + 1;
      this.audio.playWrench();
      this.ui.toast(`CO-OP PIT CREW: ${who} handed you a spare tire! (${vs.spareTires} total)`);
    } else if (msg.action === "cash_wire") {
      this.money += (msg.amount || 1000);
      this.audio.playCash();
      this.ui.toast(`CO-OP TRANSFER: ${who} wired you $${(msg.amount || 1000).toLocaleString()}!`);
    }
    this._saveProgress();
  },

  installTireCompound(compId) {
    const tc = KK.TIRE_COMPOUNDS[compId]; if (!tc) return;
    const vs = this.vehicle.vState;
    if (vs.tireCompound === compId) return;
    if (this.money < tc.price) { this.ui.toast(`Need $${tc.price.toLocaleString()} for ${tc.name}!`, true); return; }
    this.money -= tc.price;
    vs.tireCompound = compId;
    for (let i = 0; i < vs.tiresHP.length; i++) { vs.tiresHP[i] = 100; vs.blownTires[i] = false; }
    if (this.vehicleRig) { this.scene.remove(this.vehicleRig.root); this._disposeObject3D(this.vehicleRig.root); }
    this.vehicleRig = KK.VehicleBuilder.buildVehicle(this.activeVehicleId, vs, true);
    this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
    this.scene.add(this.vehicleRig.root);
    this.audio.playCash();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Mounted ${tc.name}!`);
    if (!this.tutorialComplete && this.tutorialStep === 4) {
      this._completeTutorialStep4();
    }
  },

  installTireBrand(brandId) {
    const tb = KK.TIRE_BRANDS[brandId]; if (!tb) return;
    const vs = this.vehicle.vState;
    if (vs.tireBrand === brandId) return;
    const price = Math.round(1150 * tb.priceMult);
    if (this.money < price) { this.ui.toast(`Need $${price.toLocaleString()} for ${tb.name}!`, true); return; }
    this.money -= price;
    vs.tireBrand = brandId;
    for (let i = 0; i < vs.tiresHP.length; i++) { vs.tiresHP[i] = 100; vs.blownTires[i] = false; }
    this.audio.playCash();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Swapped tires to ${tb.name} (Puncture Resist ${Math.round(tb.punctureResist * 100)}%)!`);
    if (!this.tutorialComplete && this.tutorialStep === 4) {
      this._completeTutorialStep4();
    }
  }

});
