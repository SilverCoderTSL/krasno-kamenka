// ============================================================================
// js/core/garage_and_tuning.js — Garage Operations, Vehicle Customization, Tuning, Repairs, Trailers, Contracts & Co-op Pit Crew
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
    if (KK.StateContainers) KK.StateContainers.resetOnVehicleSwitch(this, vid);
    if (this._megaBridgeGhost) this._disposeMegaBridgeGhost();
    if (this.vehicleRig) { this.scene.remove(this.vehicleRig.root); this._disposeObject3D(this.vehicleRig.root); }
    this.vehicle.swapVehicleState(this.ownedVehicles[vid], true);
    this.vehicleRig = KK.VehicleBuilder.buildVehicle(vid, this.vehicle.vState, true);
    this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
    this.scene.add(this.vehicleRig.root);
    if (!silent) {
      // #6 Always deliver/teleport switched vehicle to the garage the player is currently in!
      const movedToBay = this._recallVehicleToActiveGarage(true, false);
      let borkaValeted = false;
      if (this.housingDistrict && this.housingDistrict.isMilitaryVehicle && this.housingDistrict.isInsideResortZone) {
        const vxChk = (this.vehicle && this.vehicle.pos) ? this.vehicle.pos.x : 0;
        const vzChk = (this.vehicle && this.vehicle.pos) ? this.vehicle.pos.z : 0;
        const pxChk = (this.onFoot && this.playerFoot) ? this.playerFoot.x : vxChk;
        const pzChk = (this.onFoot && this.playerFoot) ? this.playerFoot.z : vzChk;
        if (this.housingDistrict.isMilitaryVehicle(vid, KK.VEHICLES[vid]) &&
            (this.housingDistrict.isInsideResortZone(vxChk, vzChk) || this.housingDistrict.isInsideResortZone(pxChk, pzChk))) {
          const drop = this.housingDistrict.getMainlandGateDropPos();
          const dropY = (this.world && this.world.getTerrainInfo) ? this.world.getTerrainInfo(drop.x, drop.z, false).height : this.housingDistrict.baseH;
          this.vehicle.pos.set(drop.x, dropY + 0.8, drop.z);
          this.vehicle.vel.set(0, 0, 0);
          this.vehicle.yaw = drop.yaw;
          if (this.vehicle.angVel && this.vehicle.angVel.set) this.vehicle.angVel.set(0, 0, 0);
          if (this.onFoot && this.playerFoot) {
            this.playerFoot.x = drop.x - 4.5;
            this.playerFoot.z = drop.z + 3.5;
            this.playerFoot.y = (this.world && this.world.getTerrainInfo) ? this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, false).height : dropY;
            this.playerFoot.vx = 0; this.playerFoot.vy = 0; this.playerFoot.vz = 0;
          }
          if (this.audio && this.audio.playDogBark) this.audio.playDogBark(true);
          borkaValeted = true;
        }
      }
      this._saveProgress();
      this.ui.renderGarage();
      const swEng = KK.ENGINES[this.vehicle.vState.engineId];
      if (borkaValeted) {
        this.ui.toast(`🐕🚔 Inspector Borka: "No armor on the resort lawn! Valeted your ${KK.VEHICLES[vid].name} to the Mainland Gate!"`, true);
      } else {
        this.ui.toast(`Active Rig: ${KK.VEHICLES[vid].name} (${swEng.stockHp} HP ${swEng.layout})${movedToBay ? " — Delivered to Garage!" : ""}`);
      }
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
    const grime = Math.max(this.vehicle.vState.dirtLevel || 0, this.vehicle.vState.snowLevel || 0);
    if (grime < 0.02) { this.ui.toast("Your rig is already spotless!"); return; }
    const cost = this.getWashCost();
    if (this.money < cost) { this.ui.toast(`Need $${cost} for Car Wash!`, true); return; }
    this.money -= cost;
    this.vehicle.vState.dirtLevel = 0; this.vehicle.vState.snowLevel = 0;
    this.vehicle.vState.health.mudClog = 0;
    this.audio.playCash();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(`Pressure-washed mud, snow & radiator spotless (-$${cost})!`);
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

  _rebuildActiveVehicleMesh() {
    if (this.vehicleRig) { this.scene.remove(this.vehicleRig.root); this._disposeObject3D(this.vehicleRig.root); }
    this.vehicleRig = KK.VehicleBuilder.buildVehicle(this.activeVehicleId, this.vehicle.vState, true);
    this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
    this.scene.add(this.vehicleRig.root);
  },

  setRimColor(hex, skipSave = false) {
    if (!hex || !this.vehicle || !this.vehicle.vState || (this.vehicle.spec && this.vehicle.spec.isTracked)) return;
    this.vehicle.vState.rimColor = hex;
    if (this.vehicleRig && this.vehicleRig.applyUpgrades) this.vehicleRig.applyUpgrades(this.vehicle.vState);
    if (KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) KK.GarageBlueprint.refreshRigVisuals(this.vehicle.vState, false);
    const pk = document.getElementById("cos-rim-picker");
    if (pk && pk.value.toLowerCase() !== String(hex).toLowerCase()) pk.value = hex;
    if (!skipSave) this._saveProgress();
  },

  setCaliperColor(hex, skipSave = false) {
    if (!hex || !this.vehicle || !this.vehicle.vState || (this.vehicle.spec && this.vehicle.spec.isTracked)) return;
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
    if (!KK.RIM_STYLES || !KK.RIM_STYLES[rimId] || !this.vehicle || !this.vehicle.vState || (this.vehicle.spec && this.vehicle.spec.isTracked)) return;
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

  setTune(key, val) {
    const t = this.vehicle.vState.tuning;
    t[key] = val;
    if (key === "springStiffnessF" || key === "springStiffnessR") {
      t.springStiffness = +(((t.springStiffnessF ?? 1.0) + (t.springStiffnessR ?? 1.0)) * 0.5).toFixed(2);
    } else if (key === "antiRollF" || key === "antiRollR") {
      t.antiRoll = +(((t.antiRollF ?? 1.0) + (t.antiRollR ?? 1.0)) * 0.5).toFixed(2);
    } else if (key === "camberDegF" || key === "camberDegR") {
      t.camberDeg = +(((t.camberDegF ?? -0.5) + (t.camberDegR ?? -0.5)) * 0.5).toFixed(1);
    }
    this._saveProgress();
    if (key === "tireSizeScale" && this.vehicleRig && this.vehicleRig.setTireSizeScale) {
      this.vehicleRig.setTireSizeScale(val);
    }
    if (key === "wheelOffset" && this.vehicleRig && this.vehicleRig.setWheelOffset) {
      this.vehicleRig.setWheelOffset(val);
    }
    if ((key === "tireSizeScale" || key === "wheelOffset" || key === "camberDegF" || key === "camberDegR" || key === "rideHeight") && KK.GarageBlueprint && KK.GarageBlueprint.refreshRigVisuals) {
      KK.GarageBlueprint.refreshRigVisuals(this.vehicle.vState, false);
    }
    const bEl = document.getElementById("val-boost"); if (bEl) bEl.textContent = t.boostPsi.toFixed(1) + " PSI";
    const fdEl = document.getElementById("val-fd"); if (fdEl) fdEl.textContent = t.finalDrive.toFixed(2) + " : 1";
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
        rideHeight: 0, springStiffness: 1.0, springStiffnessF: 1.0, springStiffnessR: 1.0,
        damperBump: 1.0, damperRebound: 1.0, antiRoll: 1.0, antiRollF: 1.0, antiRollR: 1.0,
        camberDeg: -0.5, camberDegF: -0.5, camberDegR: -0.5, toeDeg: 0.0, frontPsi: 30, rearPsi: 30,
        finalDrive: def.finalDrive, gears: def.gears.slice()
      });
      this.ui.toast("Applied Factory Stock setup!");
    } else if (preset === "tarmac") {
      Object.assign(vs.tuning, {
        rideHeight: -0.06, springStiffness: 1.60, springStiffnessF: 1.65, springStiffnessR: 1.55,
        damperBump: 1.45, damperRebound: 1.60, antiRoll: 1.75, antiRollF: 1.80, antiRollR: 1.70,
        camberDeg: -2.5, camberDegF: -2.8, camberDegR: -2.2, toeDeg: 0.2, frontPsi: 30, rearPsi: 30,
        finalDrive: Math.max(2.90, +(def.finalDrive * 0.88).toFixed(2)),
        boostPsi: maxBoost
      });
      this.ui.toast("Applied Track Grip setup! (Low, balanced F/R camber, 30 PSI, max boost)");
    } else if (preset === "drift") {
      Object.assign(vs.tuning, {
        rideHeight: -0.05, springStiffness: 1.45, springStiffnessF: 1.70, springStiffnessR: 1.20,
        damperBump: 1.35, damperRebound: 1.50, antiRoll: 1.50, antiRollF: 1.85, antiRollR: 1.15,
        camberDeg: -2.3, camberDegF: -3.8, camberDegR: -0.8, toeDeg: -0.4, frontPsi: 30, rearPsi: 38,
        finalDrive: Math.min(6.20, +(def.finalDrive * 1.12).toFixed(2)),
        boostPsi: maxBoost
      });
      this.ui.toast("Applied Drift setup! (Front bite -3.8° camber, 38 PSI rear breakaway, short gears)");
    } else if (preset === "mud") {
      Object.assign(vs.tuning, {
        rideHeight: maxLift, springStiffness: 0.82, springStiffnessF: 0.82, springStiffnessR: 0.82,
        damperBump: 0.80, damperRebound: 0.85, antiRoll: 0.55, antiRollF: 0.55, antiRollR: 0.55,
        camberDeg: 0.0, camberDegF: 0.0, camberDegR: 0.0, toeDeg: 0.0, frontPsi: 12, rearPsi: 12,
        finalDrive: Math.min(7.40, +(def.finalDrive * 1.24).toFixed(2))
      });
      this.ui.toast("Applied Deep Mud Crawler setup! (Max lift, soft articulation, 12 PSI, short gears)");
    } else if (preset === "dune") {
      Object.assign(vs.tuning, {
        rideHeight: Math.min(maxLift, 0.18), springStiffness: 1.15, springStiffnessF: 1.15, springStiffnessR: 1.15,
        damperBump: 1.25, damperRebound: 1.40, antiRoll: 0.90, antiRollF: 0.90, antiRollR: 0.90,
        camberDeg: -1.0, camberDegF: -1.0, camberDegR: -1.0, toeDeg: 0.0, frontPsi: 16, rearPsi: 16,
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
    Object.assign(this.vehicle.vState.tuning, {
      rideHeight: def.rideHeight, springStiffness: def.springStiffness, springStiffnessF: def.springStiffnessF, springStiffnessR: def.springStiffnessR,
      damperBump: def.damperBump, damperRebound: def.damperRebound, antiRoll: def.antiRoll, antiRollF: def.antiRollF, antiRollR: def.antiRollR,
      camberDeg: def.camberDeg, camberDegF: def.camberDegF, camberDegR: def.camberDegR, toeDeg: def.toeDeg, frontPsi: def.frontPsi, rearPsi: def.rearPsi
    });
    this._saveProgress(); this.ui.renderGarage(); this.ui.toast("Suspension reset to factory spec.");
  },

  installEngine(eid) {
    const eng = KK.ENGINES[eid];
    const spec = KK.VEHICLES[this.vehicle.vState.vehicleId];
    const cost = (spec && spec.stockEngineId === eid) ? 0 : eng.price;
    if (!eng || this.money < cost) { this.ui.toast("Insufficient funds!", true); return; }
    this.money -= cost;
    this.vehicle.vState.engineId = eid;
    if (!this.vehicle.vState.stowedUpgrades) this.vehicle.vState.stowedUpgrades = {};
    // Petrol-only Twin-Turbo Kit is automatically stowed if swapping to a diesel engine
    if (eng.fuelType !== "petrol" && this.vehicle.vState.upgrades.twinTurboKit) {
      this.vehicle.vState.upgrades.twinTurboKit = false;
      this.vehicle.vState.stowedUpgrades.twinTurboKit = true;
    }
    if (eng.isTwinTurbo && eng.fuelType === "petrol") {
      this.vehicle.vState.upgrades.twinTurboKit = true;
      this.vehicle.vState.upgrades.turboKit = true;
    }
    if (eng.stockTurbo) {
      this.vehicle.vState.upgrades.turboKit = true;
      this.vehicle.vState.tuning.boostPsi = eng.stockBoostPsi || 12;
    } else if (!this.vehicle.vState.upgrades.turboKit) {
      this.vehicle.vState.tuning.boostPsi = 0;
    } else {
      const newMaxB = this.vehicle.vState.upgrades.twinTurboKit ? 30 : 24;
      if (this.vehicle.vState.tuning.boostPsi > newMaxB) this.vehicle.vState.tuning.boostPsi = newMaxB;
    }
    this.vehicle.rpm = eng.idleRpm;
    this.audio.playCash(); this._saveProgress(); this.ui.renderGarage();
    this.ui.toast(`Swapped engine to ${eng.name} (${eng.stockHp} HP)!`);
  },

  buyUpgrade(uid) {
    const reg = KK.UpgradeRegistry;
    const u = reg ? reg.get(uid) : KK.UPGRADES[uid];
    if (!u || this.vehicle.vState.upgrades[uid]) return;
    const vs = this.vehicle.vState;
    if (reg) {
      const check = reg.canApplyTo(u, this.vehicle.spec || this.activeVehicleId, vs);
      if (!check.ok) {
        this.ui.toast(check.reason || "Upgrade not compatible with this vehicle!", true);
        return;
      }
    }
    const isFreeReinstall = !!(vs.stowedUpgrades && vs.stowedUpgrades[uid]);
    if (!isFreeReinstall) {
      if (this.money < u.price) { this.ui.toast("Insufficient funds!", true); return; }
      this.money -= u.price;
    } else {
      vs.stowedUpgrades[uid] = false;
    }
    vs.upgrades[uid] = true;
    if (typeof u.onInstall === "function") u.onInstall(this, vs);
    if (u.requiresRebuild) {
      if (this.vehicleRig) { this.scene.remove(this.vehicleRig.root); this._disposeObject3D(this.vehicleRig.root); }
      this.vehicleRig = KK.VehicleBuilder.buildVehicle(this.activeVehicleId, vs, true);
      this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
      this.scene.add(this.vehicleRig.root);
    } else if (this.vehicleRig && this.vehicleRig.applyUpgrades) {
      this.vehicleRig.applyUpgrades(vs);
    }
    if (isFreeReinstall) this.audio.playWrench(); else this.audio.playCash();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast(isFreeReinstall ? `Re-installed ${u.name} (FREE)!` : ("Installed: " + u.name));
    if (this.events) this.events.emit("upgrade:installed", { uid, upgrade: u, vehicleId: this.activeVehicleId });
    if (!this.tutorialComplete && this.tutorialStep === 4) {
      this._completeTutorialStep4();
    }
  },

  detuneTwinTurbo() {
    const vs = this.vehicle.vState;
    if (!vs || !vs.upgrades || !vs.upgrades.twinTurboKit) return;
    if (!vs.stowedUpgrades) vs.stowedUpgrades = {};
    vs.upgrades.twinTurboKit = false;
    vs.stowedUpgrades.twinTurboKit = true;
    const curEng = KK.ENGINES && KK.ENGINES[vs.engineId];
    const maxB = vs.upgrades.turboKit ? 24 : (curEng && curEng.stockTurbo ? (curEng.stockBoostPsi || 14) : 0);
    if (vs.tuning && vs.tuning.boostPsi > maxB) vs.tuning.boostPsi = maxB;
    if (this.vehicleRig && this.vehicleRig.applyUpgrades) this.vehicleRig.applyUpgrades(vs);
    this.audio.playWrench();
    this._saveProgress();
    this.ui.renderGarage();
    this.ui.toast("Twin-Turbo Kit removed / detuned! (Free to re-install on petrol engines)");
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
    if (part === "tires" && this.vehicle.spec.isTracked) part = "tracks";
    if (part === "tracks") {
      const tL = vs.health.trackL ?? 100, tR = vs.health.trackR ?? 100;
      if (tL >= 99 && tR >= 99) { this.ui.toast("Both tracks are already intact!"); return; }
      this.ui.closeModal();
      const trackSteps = [
        { label: "Jacking hull & aligning broken track links...", dur: 1.8, sfx: "wrench" },
        { label: "Driving steel track pins with sledgehammer...", dur: 2.4, sfx: "impact" },
        { label: "Tensioning idler wheel & testing drive sprocket...", dur: 1.6, sfx: "wrench" }
      ];
      this.startTimedWork("ROADSIDE TRACK REPAIR", trackSteps, () => {
        this._finishFieldRepair("tracks");
      });
      return;
    }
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
      if (vs.burnedOut) { vs.burnedOut = false; vs.fuel = Math.max(vs.fuel || 0, 28); vs.health.body = Math.max(vs.health.body || 0, 45); }
      else if ((vs.health.body !== undefined ? vs.health.body : 100) <= 10) { vs.health.body = 35; }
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
    } else if (part === "tracks") {
      vs.health.trackL = 100;
      vs.health.trackR = 100;
      this._trkAlreadySnapped = {};
      this.ui.toast("Re-pinned & tensioned tank tracks to 100%!");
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
    const vehSlots = (cDef.requiresTrailerOrHeavy && !canBedLogs) ? 0 : (this.vehicle.spec.cargoSlots || 0);
    const trSlots = (this.trailer && this.trailer.hitched && this.trailer.spec && this.trailer.spec.cargoSlots > 0) ? this.trailer.spec.cargoSlots : 0;
    if (vehSlots + trSlots <= 0) {
      this.ui.toast("This vehicle has 0 cargo slots! Switch to a truck/car or hitch a cargo trailer.", true);
      return;
    }

    const ratePerUnit = c.ratePerUnit || Math.round(c.reward / Math.max(1, c.units || 1));
    const maxUnits = c.maxUnits || Math.max(12, (c.units || 4) * 3);
    this.activeContract = Object.assign({}, c, { pickedUp: false, ratePerUnit, maxUnits });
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
      this.network.send({ type: "convoy_create", convoyId: cid, title: c.title, fromTown: c.fromTown, toTown: c.toTown, toBar: !!c.toBar, reward: c.reward, ratePerUnit, maxUnits, cargoType: c.cargoType });
      this.ui.addChatLine("DISPATCH", `Created LAN Convoy "${c.title}" — Meet at ${orig.name} dock!`, true);
    }
    this.ui.closeModal();
    if (distToOrig < 65) {
      this.pickupContractCargo();
    } else {
      this.ui.toast(`Contract accepted: Drive to ${orig.name} dock (${(distToOrig / 1000).toFixed(1)} km) & press [F] to load!`);
    }
  },

  pickupContractCargo() {
    if (!this.activeContract) return;
    const c = this.activeContract;
    const orig = KK.TOWNS[c.fromTown] || KK.TOWNS[0];
    if (Math.hypot(orig.x - this.vehicle.pos.x, orig.z - this.vehicle.pos.z) > 70) {
      this.ui.toast(`Drive to ${orig.name} dock to load this cargo!`, true);
      return;
    }
    const cDef = KK.CARGO_TYPES[c.cargoType] || KK.CARGO_TYPES.standard;
    const hasLogTrailer = !!(this.trailer && this.trailer.hitched && this.trailer.spec.canCarryLogs);
    const hasCargoTrailer = !!(this.trailer && this.trailer.hitched && this.trailer.spec && this.trailer.spec.cargoSlots > 0);
    const canBedLogs = !!this.vehicle.spec.canCarryLogsInBed;
    if (cDef.requiresTrailerOrHeavy && !canBedLogs && !hasLogTrailer) {
      this.ui.toast("Giant Logs require a Hitched Log Trailer OR the Kamstroy K-4310 6x6!", true);
      return;
    }

    const vehSlots = (cDef.requiresTrailerOrHeavy && !canBedLogs) ? 0 : (this.vehicle.spec.cargoSlots || 0);
    const trSlots = hasCargoTrailer ? (this.trailer.spec.cargoSlots || 0) : 0;
    const maxCap = Math.min(c.maxUnits || 16, vehSlots + trSlots);
    if (maxCap <= 0) {
      this.ui.toast("0 cargo slots available! Switch to a cargo rig or hitch a trailer.", true);
      return;
    }

    c.pickedUp = true;
    this.vehicle.cargoIntegrity = 100;
    this.vehicle.cargoType = c.cargoType;
    this.vehicle.cargoStrapped = true;

    let trUnits = 0, vehUnits = 0;
    if (hasCargoTrailer) {
      trUnits = Math.min(maxCap, trSlots);
      vehUnits = Math.min(maxCap - trUnits, vehSlots);
      this.trailer.cargoType = c.cargoType;
      this.trailer.cargoCount = trUnits;
      this.trailerRig.setCargoVisual(trUnits, c.cargoType, true);
    } else {
      vehUnits = Math.min(maxCap, vehSlots);
      if (this.trailer) { this.trailer.cargoCount = 0; this.trailerRig.setCargoVisual(0, c.cargoType, true); }
    }
    this.vehicle.cargoCount = vehUnits;
    this.vehicleRig.setCargoVisual(vehUnits, c.cargoType, true);

    const totalLoaded = vehUnits + trUnits;
    const rate = c.ratePerUnit || Math.round(c.reward / Math.max(1, c.units || 1));
    const estPay = Math.round(rate * totalLoaded);

    const dest = c.toBar
      ? { name: KK.CAPTAIN_SLOW_BAR.name, x: KK.CAPTAIN_SLOW_BAR.dockX, z: KK.CAPTAIN_SLOW_BAR.dockZ }
      : (KK.TOWNS[c.toTown] || KK.TOWNS[1]);
    this.setWaypoint(dest.x, dest.z, dest.name);
    this.audio.playImpact(0.35);
    this.ui.toast(`LOADED ${totalLoaded}× ${cDef.name} ($${estPay.toLocaleString()} est.) — Haul to ${dest.name}!`);
  },

  joinLanConvoy(convoyId) {
    const cv = this.network.convoys.find((x) => x.id === convoyId);
    if (!cv) return;
    this.network.send({ type: "convoy_join", convoyId });
    this.activeConvoyId = convoyId;
    const ratePerUnit = cv.ratePerUnit || Math.round((cv.reward || 12000) / 3);
    this.activeContract = { id: cv.id, title: cv.title, fromTown: cv.fromTown, toTown: cv.toTown, toBar: !!cv.toBar, cargoType: cv.cargoType, units: Math.max(1, this.vehicle.spec.cargoSlots || 1), maxUnits: cv.maxUnits || 16, ratePerUnit, reward: cv.reward, pickedUp: false };
    const orig = KK.TOWNS[cv.fromTown] || KK.TOWNS[0];
    this.setWaypoint(orig.x, orig.z, "PICKUP: " + orig.name);
    this.ui.closeModal();
    if (Math.hypot(orig.x - this.vehicle.pos.x, orig.z - this.vehicle.pos.z) < 68) this.pickupContractCargo();
    else this.ui.toast(`Joined LAN Convoy "${cv.title}"! Meet at ${orig.name} dock & press [F] to load!`);
  },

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
    const homePayMult = this.getHomeDeliveryPayMult ? this.getHomeDeliveryPayMult() : 1.0;
    const ratePerUnit = c.ratePerUnit || Math.round(c.reward / Math.max(1, c.units || 1));
    const payout = Math.round(ratePerUnit * deliveredUnits * intScale * rankMult * rookieBonusMult * homePayMult);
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
    const homeBonusTag = homePayMult > 1.01 ? ` (🏡 +${Math.round((homePayMult - 1) * 100)}% HOME/MEAL BOOST!)` : "";
    this.ui.toast(`DELIVERY COMPLETE! Earned $${payout.toLocaleString()}${isRookieSigning ? " (🎓 +50% ROOKIE BONUS & 2× XP!)" : ""}${homeBonusTag} (Cargo ${this.vehicle.cargoIntegrity.toFixed(0)}% intact)!`);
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
    if (this.vehicle && this.vehicle.spec && this.vehicle.spec.isTracked) return;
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
    if (this.vehicle && this.vehicle.spec && this.vehicle.spec.isTracked) return;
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
