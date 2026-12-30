// ============================================================================
// js/core/ballistics_and_armor.js — Tracer Beams, FCS/OBB Raycasting, Armor Penetration, Thermal/Smoke, LWR & Armor Viewer
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.Game.prototype, {
  _spawnTracerBeam(x0, y0, z0, x1, y1, z1, colorHex = 0xffbe0b, rad = 0.055) {
    if (!this._tracerUnitGeo) this._tracerUnitGeo = new THREE.CylinderGeometry(1, 1, 1, 6);
    if (!this._tracerP0) {
      this._tracerP0 = new THREE.Vector3();
      this._tracerP1 = new THREE.Vector3();
      this._tracerDir = new THREE.Vector3();
      this._tracerUp = new THREE.Vector3(0, 1, 0);
    }
    if (!this._tracerPool) {
      this._tracerPool = [];
      for (let i = 0; i < 96; i++) {
        const m = new THREE.Mesh(
          this._tracerUnitGeo,
          new THREE.MeshBasicMaterial({ color: 0xffbe0b, transparent: true, opacity: 0.94 })
        );
        m.visible = false;
        m.frustumCulled = false;
        this.scene.add(m);
        this._tracerPool.push(m);
      }
      this._tracerPoolCursor = 0;
    }
    const p0 = this.world.toLocal(x0, y0, z0, this._tracerP0);
    const p1 = this.world.toLocal(x1, y1, z1, this._tracerP1);
    const dir = this._tracerDir.subVectors(p1, p0);
    const len = Math.max(1, dir.length());
    let mesh = null;
    let stolen = false;
    for (let i = 0; i < this._tracerPool.length; i++) {
      const idx = (this._tracerPoolCursor + i) % this._tracerPool.length;
      if (!this._tracerPool[idx].visible) {
        mesh = this._tracerPool[idx];
        this._tracerPoolCursor = (idx + 1) % this._tracerPool.length;
        break;
      }
    }
    if (!mesh) {
      mesh = this._tracerPool[this._tracerPoolCursor];
      this._tracerPoolCursor = (this._tracerPoolCursor + 1) % this._tracerPool.length;
      stolen = true;
    }
    mesh.material.color.setHex(colorHex);
    mesh.scale.set(rad, len, rad);
    mesh.position.copy(p0).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(this._tracerUp, dir.normalize());
    mesh.visible = true;
    const newLife = rad > 0.1 ? 0.24 : 0.14;
    mesh.userData._tracerLife = newLife;
    mesh.userData._pooledTracer = true;
    if (stolen) {
      let updated = false;
      for (let i = 0; i < this.tracers.length; i++) {
        if (this.tracers[i].mesh === mesh) { this.tracers[i].life = newLife; updated = true; break; }
      }
      if (!updated) this.tracers.push({ mesh, life: newLife });
    } else {
      this.tracers.push({ mesh, life: newLife });
    }
  },

  _spawnBallisticTracerArc(x0, y0, z0, dx, dy, dz, dist, v0 = 850, grav = 9.81, colorHex = 0xffbe0b, rad = 0.055) {
    const tof = dist / Math.max(80, v0);
    const totalDrop = 0.5 * grav * tof * tof;
    if (totalDrop < 0.35 || dist < 25) {
      this._spawnTracerBeam(x0, y0, z0, x0 + dx * dist, y0 + dy * dist - totalDrop, z0 + dz * dist, colorHex, rad);
      return;
    }
    const segs = 4;
    let px = x0, py = y0, pz = z0;
    for (let i = 1; i <= segs; i++) {
      const s = (i / segs) * dist;
      const t = s / Math.max(80, v0);
      const nx = x0 + dx * s;
      const ny = y0 + dy * s - 0.5 * grav * t * t;
      const nz = z0 + dz * s;
      this._spawnTracerBeam(px, py, pz, nx, ny, nz, colorHex, rad);
      px = nx; py = ny; pz = nz;
    }
  },

  resupplyTankAmmo() {
    const hasArmedOwned = Object.keys(this.ownedVehicles || {}).some((k) => {
      const sp = KK.VEHICLES[k];
      return !!(sp && (sp.isTonkMuseum || sp.isAaVehicle || sp.isSchreckensfurst || sp.isTracked));
    });
    if (!hasArmedOwned && !this.ownedVehicles.t72 && !this.ownedVehicles.bm21 && !this.ownedVehicles.shilka && !this.ownedVehicles.harimau && !this.ownedVehicles.komodo_std && !this.ownedVehicles.komodo_turret && !this.ownedVehicles.humvee_turret && !this.ownedVehicles.btr80) return;
    const cost = (this.vehicle && this.vehicle.spec && (this.vehicle.spec.isSchreckensfurst || this.vehicle.spec.devOnly)) ? 0 : 1800;
    if (this.money < cost) { this.ui.toast(`Need $${cost.toLocaleString()} to resupply armored ordnance!`, true); return; }
    this.money -= cost;
    if (this.ownedVehicles.t72) {
      const tSt = this.ownedVehicles.t72;
      tSt.t72HeAmmo = 18; tSt.t72ApAmmo = 14; tSt.t72CoaxAmmo = 300; tSt.t72SmokeCharges = 4;
      if (tSt.upgrades && tSt.upgrades.t72SeismicFcs) tSt.t72ThermAmmo = 10;
    }
    if (this.ownedVehicles.bm21) this.ownedVehicles.bm21.bm21Rockets = 40;
    if (this.ownedVehicles.tos1a) this.ownedVehicles.tos1a.bm21Rockets = 24;
    if (this.ownedVehicles.spg_koalitsiya) { this.ownedVehicles.spg_koalitsiya.spgShells = 32; this.ownedVehicles.spg_koalitsiya.t72CoaxAmmo = 450; }
    if (this.ownedVehicles.shilka) { this.ownedVehicles.shilka.shilkaAmmo = 800; this.ownedVehicles.shilka.shilkaSamAmmo = 4; }
    if (this.ownedVehicles.btr80) this.ownedVehicles.btr80.btrAmmo = 300;
    if (this.ownedVehicles.komodo_std) this.ownedVehicles.komodo_std.btrAmmo = 400;
    if (this.ownedVehicles.komodo_turret) this.ownedVehicles.komodo_turret.btrAmmo = 180;
    if (this.ownedVehicles.humvee_turret) this.ownedVehicles.humvee_turret.btrAmmo = 240;
    if (this.ownedVehicles.harimau) { const h = this.ownedVehicles.harimau; h.t72HeAmmo = 22; h.t72ApAmmo = 16; h.t72CoaxAmmo = 400; h.t72SmokeCharges = 6; }
    for (const k of Object.keys(this.ownedVehicles || {})) {
      const spK = KK.VEHICLES[k];
      const capK = KK.getVehicleCaps ? KK.getVehicleCaps(k) : null;
      if (capK && capK.isAaVehicle) {
        const aaSt = this.ownedVehicles[k];
        if (capK.hasAaCannon) aaSt.shilkaAmmo = capK.aaCannonAmmoMax || 800;
        if (capK.hasSamLauncher) aaSt.shilkaSamAmmo = capK.samAmmoMax || 4;
      } else if (spK && spK.isTonkMuseum) {
        const tmSt = this.ownedVehicles[k];
        tmSt.t72ApAmmo = 35; tmSt.t72HeAmmo = 25; tmSt.t72CoaxAmmo = 600;
        tmSt.t72SmokeCharges = 6;
        tmSt._tmAmmoInited = true;
      } else if (spK && spK.isSchreckensfurst) {
        this.ownedVehicles[k].apsCharges = this._getApsMaxCharges(k);
      }
    }
    this.ammoRackLIntact = true; this.ammoRackRIntact = true;
    if (this.ownedVehicles.pzkpfw_140a4) { const p = this.ownedVehicles.pzkpfw_140a4; p.p140ApAmmo = 14; p.p140HeshAmmo = 10; p.p140ThermAmmo = 8; p.p140RlgAmmo = 8; p.p140AutoAmmo = 240; p.apsCharges = this._getApsMaxCharges("pzkpfw_140a4"); }
    if (this.ownedVehicles.pzkpfw_140_2) { const e = this.ownedVehicles.pzkpfw_140_2; e.p140ApAmmo = 28; e.p140HeshAmmo = 20; e.p140ThermAmmo = 16; e.p140RlgAmmo = 16; e.p140SiegeRockets = 18; e.p140AutoAmmo = 600; e.apsCharges = this._getApsMaxCharges("pzkpfw_140_2"); }
    if (this.ownedVehicles.pzkpfw_maus_m) { const m = this.ownedVehicles.pzkpfw_maus_m; m.p140ApAmmo = 28; m.p140HeshAmmo = 20; m.p140ThermAmmo = 16; m.p140RlgAmmo = 16; m.p140AutoAmmo = 450; m.apsCharges = this._getApsMaxCharges("pzkpfw_maus_m"); }
    if (this.ownedVehicles.pzkpfw_tiger_m) { const t = this.ownedVehicles.pzkpfw_tiger_m; t.p140ApAmmo = 20; t.p140HeshAmmo = 14; t.p140ThermAmmo = 10; t.p140RlgAmmo = 10; t.p140AutoAmmo = 350; t.apsCharges = this._getApsMaxCharges("pzkpfw_tiger_m"); }
    if (this.ownedVehicles.pzkpfw_kingtiger_m) { const kt = this.ownedVehicles.pzkpfw_kingtiger_m; kt.p140ApAmmo = 24; kt.p140HeshAmmo = 16; kt.p140ThermAmmo = 12; kt.p140RlgAmmo = 12; kt.p140AutoAmmo = 400; kt.apsCharges = this._getApsMaxCharges("pzkpfw_kingtiger_m"); }
    if (this.ownedVehicles.p1000_ratte) { const rt = this.ownedVehicles.p1000_ratte; rt.p140ApAmmo = 64; rt.p140HeshAmmo = 48; rt.p140ThermAmmo = 32; rt.p140RlgAmmo = 32; rt.p140SiegeRockets = 40; rt.p140AutoAmmo = 1200; rt.apsCharges = this._getApsMaxCharges("p1000_ratte"); }
    const curVs = this.vehicle.vState;
    const curSp = this.vehicle && this.vehicle.spec;
    if (curSp && curSp.isSchreckensfurst) {
      curVs.apsCharges = this._getApsMaxCharges(curVs.vehicleId);
      this._apsCharges = curVs.apsCharges;
    }
    const curCap = KK.getVehicleCaps ? KK.getVehicleCaps(curVs.vehicleId) : null;
    let toastMsg = "Armored Ordnance Resupplied (-$1,800)!";
    if (curVs.vehicleId === "shilka" || (curCap && curCap.isAaVehicle)) {
      if (curCap && curCap.hasAaCannon) curVs.shilkaAmmo = curCap.aaCannonAmmoMax || 800;
      if (curCap && curCap.hasSamLauncher) curVs.shilkaSamAmmo = curCap.samAmmoMax || 4;
      if (this.vehicleRig && this.vehicleRig.shilkaSamMissiles) {
        for (const m of this.vehicleRig.shilkaSamMissiles) m.visible = true;
      }
      const bits = [];
      if (curCap && curCap.hasAaCannon) bits.push(`${curVs.shilkaAmmo}x ${curCap.aaGunLabel || "AA"}`);
      if (curCap && curCap.hasSamLauncher) bits.push(`${curVs.shilkaSamAmmo}x ${curCap.samName || "SAM"}`);
      toastMsg = `${(curCap && curCap.aaLabel) || "AA"} FULL RESUPPLY: ${bits.join(" + ")}${cost === 0 ? " (FREE)" : " (-$1,800)"}!`;
    } else if (curSp && curSp.isTonkMuseum) {
      curVs.t72ApAmmo = 35; curVs.t72HeAmmo = 25; curVs.t72CoaxAmmo = 600;
      curVs.t72SmokeCharges = 6;
      toastMsg = `${curSp.gunName} RESUPPLIED: 35x ${curSp.ammoLabelAP}, 25x ${curSp.ammoLabelHE}, 600x Coax & 6x Smoke (-$1,800)!`;
    } else if (curVs.vehicleId === "komodo_turret") {
      curVs.btrAmmo = 180;
      toastMsg = "RESUPPLIED KOMODO CPWS 30mm: 180 rds (-$1,800)!";
    } else if (curVs.vehicleId === "komodo_std") {
      curVs.btrAmmo = 400;
      toastMsg = "RESUPPLIED KOMODO 12.7mm SMB-2 HMG: 400 rds (-$1,800)!";
    } else if (curVs.vehicleId === "harimau") {
      curVs.t72HeAmmo = 22; curVs.t72ApAmmo = 16; curVs.t72CoaxAmmo = 400; curVs.t72SmokeCharges = 6;
      toastMsg = "HARIMAU 105mm BUSTLE RELOADED: 22x M393 HE, 16x M1060 APFSDS, 400x 7.62mm & 6x Smoke (-$1,800)!";
    } else if (curVs.vehicleId === "t72") {
      curVs.t72HeAmmo = 18; curVs.t72ApAmmo = 14; curVs.t72CoaxAmmo = 300; curVs.t72SmokeCharges = 4;
      if (curVs.upgrades.t72SeismicFcs) curVs.t72ThermAmmo = 10;
      toastMsg = "T-72B Carousel Reloaded: 18x HE-Frag, 14x APFSDS, 300x 14.5mm & 4x Smoke Salvos (-$1,800)!";
    } else if (curVs.vehicleId === "bm21") {
      curVs.bm21Rockets = 40;
      toastMsg = "BM-21 GRAD Reloaded: 40x 122mm Rockets (-$1,800)!";
    } else if (curVs.vehicleId === "tos1a") {
      curVs.bm21Rockets = 24;
      toastMsg = "TOS-1A SOLNTSEPYOK Reloaded: 24x 220mm Thermobaric Rockets (-$1,800)!";
    } else if (curVs.vehicleId === "spg_koalitsiya") {
      curVs.spgShells = 32; curVs.t72CoaxAmmo = 450;
      toastMsg = "2S35 KOALITSIYA-SV Reloaded: 32x 152mm Shells + 450x 12.7mm Kord RWS (-$1,800)!";
    } else if (curVs.vehicleId === "pzkpfw_140a4") {
      curVs.p140ApAmmo = 14; curVs.p140HeshAmmo = 10; curVs.p140ThermAmmo = 8; curVs.p140RlgAmmo = 8; curVs.p140AutoAmmo = 240;
      toastMsg = "PzKpfw 140A4 FULL RESUPPLY: 14x APFSDS, 10x HESH, 8x Thermo, 8x RLG-140K & 240x 40mm (FREE)!";
    } else if (curVs.vehicleId === "pzkpfw_140_2") {
      curVs.p140ApAmmo = 28; curVs.p140HeshAmmo = 20; curVs.p140ThermAmmo = 16; curVs.p140RlgAmmo = 16; curVs.p140SiegeRockets = 18; curVs.p140AutoAmmo = 600;
      toastMsg = "PzKpfw 140-II EISENKOLOSS FULL RESUPPLY: Twin-140mm + 18x 122mm Siege Rockets + 600x 30mm CIWS (FREE)!";
    } else if (curVs.vehicleId === "pzkpfw_maus_m") {
      curVs.p140ApAmmo = 28; curVs.p140HeshAmmo = 20; curVs.p140ThermAmmo = 16; curVs.p140RlgAmmo = 16; curVs.p140AutoAmmo = 450;
      toastMsg = "PzKpfw VIII MAUS-M FULL RESUPPLY: 128mm KwK 44/M ETC + 450x 30mm RWS (FREE)!";
    } else if (curVs.vehicleId === "p1000_ratte") {
      curVs.p140ApAmmo = 64; curVs.p140HeshAmmo = 48; curVs.p140ThermAmmo = 32; curVs.p140RlgAmmo = 32; curVs.p140SiegeRockets = 40; curVs.p140AutoAmmo = 1200;
      toastMsg = "LANDKREUZER P.1000 RATTE FULL RESUPPLY: Twin-280mm Battleship Shells + Rear Maus 128mm + Auto-Flak (FREE)!";
    }
    this._resetEraCharges();
    this.audio.playCash(); this.audio.playWrench();
    this._saveProgress(true);
    if (this.ui.activeModal === "garage") this.ui.renderGarage();
    this.ui.toast(toastMsg);
  },

  toggleT72ShellType() {
    if (this.onFoot) return;
    if (this.vehicle.vState.vehicleId === "bm21" || this.vehicle.vState.vehicleId === "tos1a") {
      const vs = this.vehicle.vState;
      const isTos = (vs.vehicleId === "tos1a");
      vs.bm21FireMode = (vs.bm21FireMode === "salvo") ? "single" : "salvo";
      this.audio.playWrench();
      this.ui.toast(vs.bm21FireMode === "salvo"
        ? (isTos ? "TOS-1A FIRE MODE [R]: 8-ROCKET THERMOBARIC SALVO!" : "BM-21 GRAD FIRE MODE [R]: FULL KATYUSHA RIPPLE SALVO (10-Rocket Barrage!)")
        : (isTos ? "TOS-1A FIRE MODE [R]: PRECISION SINGLE 220mm ROCKET" : "BM-21 GRAD FIRE MODE [R]: PRECISION SINGLE ROCKET"));
      return;
    }
    if (this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst) {
      const vs = this.vehicle.vState;
      const ord = vs.vehicleId === "pzkpfw_140_2"
        ? ["ap140", "hesh140", "therm140", "rlg140", "siege122"]
        : ["ap140", "hesh140", "therm140", "rlg140"];
      vs.p140ShellType = ord[(ord.indexOf(vs.p140ShellType) + 1) % ord.length];
      if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
      if (vs.vehicleId === "pzkpfw_140_2" && this.ui) {
        const lbls = { ap140: "TWIN 140mm DU-APFSDS", hesh140: "TWIN 140mm HESH", therm140: "TWIN 140mm THERMOBARIC", rlg140: "TWIN RLG-140K GUIDED", siege122: "6-TUBE 122mm SIEGE ROCKETS" };
        this.ui.toast(`⚙️ EISENKOLOSS ORDNANCE [R]: ${lbls[vs.p140ShellType] || vs.p140ShellType.toUpperCase()}`);
      }
      return;
    }
    const isTmSh = !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isTonkMuseum);
    if (this.vehicle.vState.vehicleId !== "t72" && this.vehicle.vState.vehicleId !== "harimau" && !isTmSh) return;
    const vs = this.vehicle.vState;
    const isHar = (vs.vehicleId === "harimau" || isTmSh);
    const order = (!isHar && vs.upgrades.t72SeismicFcs) ? ["ap", "he", "therm"] : ["ap", "he"];
    const nextIdx = (order.indexOf(vs.t72ShellType) + 1) % order.length;
    vs.t72ShellType = order[nextIdx];
    if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
  },

  selectTankShellSlot(slotNum) {
    if (!this.vehicle || this.onFoot || this.ridingWithPeerId) return false;
    const vs = this.vehicle.vState;
    const vid = vs.vehicleId;
    if (this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst) {
      const slots = vid === "pzkpfw_140_2"
        ? ["ap140", "hesh140", "therm140", "rlg140", "siege122"]
        : ["ap140", "hesh140", "therm140", "rlg140"];
      if (slotNum >= 1 && slotNum <= slots.length) {
        vs.p140ShellType = slots[slotNum - 1];
        if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
        return true;
      }
      return false;
    }
    const isTmSl = !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isTonkMuseum);
    if (vid === "t72" || vid === "harimau" || isTmSl) {
      const isHar = (vid === "harimau" || isTmSl);
      const slots = (!isHar && vs.upgrades && vs.upgrades.t72SeismicFcs) ? ["ap", "he", "therm"] : ["ap", "he"];
      if (slotNum >= 1 && slotNum <= slots.length) {
        vs.t72ShellType = slots[slotNum - 1];
        if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
        return true;
      }
      return false;
    }
    return false;
  },

  cycleThermalVision() {
    if (this.onFoot || this.ridingWithPeerId) return;
    const apNow = this.planes && this.planes.activePlane;
    const vs = this.vehicle.vState;
    const sp = this.vehicle && this.vehicle.spec;
    if (!apNow && sp && sp.isTonkMuseum) {
      if (!sp.nvdMode) {
        this.ui.toast(`Historical ${sp.name} — WW2 Daylight Optics only (No NVD/Thermal)!`, true);
        return;
      }
      if (sp.nvdMode === "green_ir") {
        this.thermalMode = (this.thermalMode === 2) ? 0 : 2;
        this.audio.playThermalClick();
        this._applyThermalVisuals();
        this.ui.toast(this.thermalMode === 2 ? "Optics: GEN-1 ACTIVE IR GREEN NVD" : "Optics: DAYLIGHT");
        return;
      }
      this.thermalMode = (this.thermalMode + 1) % 3;
      this.audio.playThermalClick();
      this._applyThermalVisuals();
      this.ui.toast(["Optics: DAYLIGHT", "Optics: THERMAL IMAGING (TOGS/EMES)", "Optics: GREEN NIGHT-VISION"][this.thermalMode]);
      return;
    }
    const hasOptic = (apNow && apNow.spec && apNow.spec.military) ||
      (vs.vehicleId === "t72" || vs.vehicleId === "harimau" || vs.vehicleId === "komodo_recon" || vs.vehicleId === "komodo_turret" || vs.vehicleId === "humvee_recon" || vs.vehicleId === "humvee_turret" || vs.vehicleId === "shilka" || (sp && sp.isSchreckensfurst)) ||
      (vs.vehicleId === "btr80" && !!vs.upgrades.btrTurret);
    if (!hasOptic) {
      this.ui.toast("Thermal / IR Optics [Z] are installed on Military Jets, Cold War/Modern Tanks & rearmed BTR-80!", true);
      return;
    }
    this.thermalMode = (this.thermalMode + 1) % 3;
    this.audio.playThermalClick();
    this._applyThermalVisuals();
    const is140 = !apNow && !!(sp && sp.isSchreckensfurst);
    this.ui.toast(is140 ? ["Optics: DAYLIGHT", "Optics: TRI-BAND FLIR THERMAL", "Optics: CRIMSON RED NVD"][this.thermalMode] : ["Optics: DAYLIGHT", "Optics: FLIR WHITE-HOT THERMAL", "Optics: GREEN NIGHT-VISION"][this.thermalMode]);
  },

  _applyThermalVisuals() {
    const mode = this.thermalMode || 0;
    const isRedNvd = (mode === 2 && this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst);
    const cv = document.getElementById("game-canvas");
    const ov = document.getElementById("thermal-overlay");
    if (cv) {
      cv.classList.toggle("flir-canvas", mode === 1);
      cv.classList.toggle("nvg-canvas", mode === 2 && !isRedNvd);
      cv.classList.toggle("red-nvd-canvas", isRedNvd);
    }
    if (ov) {
      ov.classList.toggle("active", mode > 0);
      ov.classList.toggle("flir", mode === 1);
      ov.classList.toggle("nvg", mode === 2 && !isRedNvd);
      ov.classList.toggle("red-nvd", isRedNvd);
    }
    if (this.weather) {
      this.weather.opticMode = mode === 0 ? 0 : (mode === 1 ? 1 : (isRedNvd ? 3 : 2));
    }
    if (this.cryptids && this.cryptids.setThermalMode) this.cryptids.setThermalMode(mode === 1);
    if (this.oceanCryptids && this.oceanCryptids.setThermalMode) this.oceanCryptids.setThermalMode(mode === 1);
    if (this.entities && this.entities.setThermalMode) this.entities.setThermalMode(mode === 1);
    if (this.townNpcs && this.townNpcs.setThermalMode) this.townNpcs.setThermalMode(mode === 1);
    if (this.skinwalker && this.skinwalker.setThermalMode) this.skinwalker.setThermalMode(mode === 1);
    if (this.plakuchiy && this.plakuchiy.setThermalMode) this.plakuchiy.setThermalMode(mode === 1);
    if (this.planes && this.planes.setThermalMode) this.planes.setThermalMode(mode === 1);
  },

  _getSmokePuffTexture() {
    if (this._smokePuffTex) return this._smokePuffTex;
    if (typeof document === "undefined") return null;
    const cv = document.createElement("canvas");
    cv.width = 128; cv.height = 128;
    const ctx = cv.getContext("2d");
    if (!ctx) return null;
    ctx.clearRect(0, 0, 128, 128);
    // Layered offset soft cloud lobes for an organic, fuzzy billow with zero hard sphere edge!
    const lobes = [
      [64, 64, 54, 0.42], [48, 54, 38, 0.36], [80, 56, 36, 0.34],
      [56, 78, 38, 0.32], [76, 74, 34, 0.30], [64, 46, 32, 0.28],
      [42, 68, 30, 0.25], [84, 66, 28, 0.24], [64, 64, 28, 0.38]
    ];
    for (let i = 0; i < lobes.length; i++) {
      const [lx, ly, r, a] = lobes[i];
      const g = ctx.createRadialGradient(lx, ly, r * 0.08, lx, ly, r);
      g.addColorStop(0.0, `rgba(255,255,255,${a})`);
      g.addColorStop(0.45, `rgba(240,244,248,${(a * 0.58).toFixed(3)})`);
      g.addColorStop(0.78, `rgba(220,226,234,${(a * 0.16).toFixed(3)})`);
      g.addColorStop(1.0, "rgba(210,218,226,0.0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(cv);
    this._smokePuffTex = tex;
    return tex;
  },

  _spawnSmokeScreenAt(gx, gy, gz, yaw) {
    const canGeo = this._smokeCanGeo || (this._smokeCanGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.28, 6));
    const canMat = this._smokeCanMat || (this._smokeCanMat = new THREE.MeshBasicMaterial({ color: 0x3b4238 }));
    const windAng = yaw + Math.PI * 0.35;
    const windX = Math.sin(windAng) * 0.55;
    const windZ = Math.cos(windAng) * 0.55;
    // Fan 6x 81mm thermal aerosol smoke canisters in a ~75° protective arc in front of the turret!
    for (let k = 0; k < 6; k++) {
      const frac = (k / 5) * 2 - 1; // -1 .. +1
      const ang = yaw + frac * 0.64 + (Math.random() - 0.5) * 0.05;
      const tgtDist = 16.5 + Math.abs(frac) * 3.0 + Math.random() * 2.0;
      const fuse = 0.38 + Math.abs(frac) * 0.06 + Math.random() * 0.04;
      const hSpd = tgtDist / fuse;
      const sy0 = gy + 2.05;
      const canMesh = new THREE.Mesh(canGeo, canMat);
      canMesh.rotation.x = Math.PI * 0.35;
      this.world.toLocal(gx, sy0, gz, canMesh.position);
      this.scene.add(canMesh);
      this.smokeClouds.push({
        popped: false,
        fuse,
        age: 0,
        gx: gx + Math.sin(ang) * 1.4,
        gy: sy0,
        gz: gz + Math.cos(ang) * 1.4,
        vx: Math.sin(ang) * hSpd,
        vy: 3.8 + Math.random() * 1.1,
        vz: Math.cos(ang) * hSpd,
        windX, windZ,
        trailCd: 0,
        canisterMesh: canMesh,
        puffs: null,
        radius: 0,
        scale: 0.2,
        life: 20.0 + Math.random() * 2.0,
        maxLife: 20.0
      });
    }
  },

  launchT72Smoke() {
    const sp = this.vehicle && this.vehicle.spec;
    const vid = this.vehicle && this.vehicle.vState ? this.vehicle.vState.vehicleId : "";
    const isNonApsTank = !!(sp && sp.isTracked && !sp.isSchreckensfurst && vid !== "bm21");
    if (this.onFoot || (vid !== "t72" && vid !== "harimau" && !isNonApsTank)) return;
    const vs = this.vehicle.vState;
    if (vs.t72SmokeCharges === undefined) vs.t72SmokeCharges = (vid === "t72") ? 4 : 6;
    if ((vs.t72SmokeCharges || 0) <= 0) {
      this.ui.toast("Out of 81mm Smoke Grenades! Resupply at a Town Garage!", true); return;
    }
    vs.t72SmokeCharges--;
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(this.vehicle.quat);
    const yaw = Math.atan2(fwd.x, fwd.z) + (this.btrTurretYaw || 0);
    const px = this.vehicle.pos.x, py = this.vehicle.pos.y, pz = this.vehicle.pos.z;
    this._spawnSmokeScreenAt(px, py, pz, yaw);
    if (this.audio && this.audio.playSmokePop) this.audio.playSmokePop();
    // Tactical thermal-aerosol countermeasures: spoof incoming enemy guided missiles & kamikaze optical locks!
    let spoofedCount = 0;
    if (this.planes && Array.isArray(this.planes.activeMissiles)) {
      for (let i = 0; i < this.planes.activeMissiles.length; i++) {
        const m = this.planes.activeMissiles[i];
        if (!m || m.fromLocal || m.fromPlayer || m.spoofedByFlare) continue;
        if (Math.hypot(m.gx - px, m.gy - py, m.gz - pz) < 340) {
          m.spoofedByFlare = true;
          m.targetRef = null;
          spoofedCount++;
        }
      }
    }
    if (this.aiFortress && this.aiFortress.brain && Array.isArray(this.aiFortress.brain.kamikazes)) {
      for (let k = 0; k < this.aiFortress.brain.kamikazes.length; k++) {
        const km = this.aiFortress.brain.kamikazes[k];
        if (!km || km.dead || km.fixedTarget) continue;
        if (Math.hypot(km.gx - px, km.gy - py, km.gz - pz) < 360) {
          km.yaw += (Math.random() < 0.5 ? -1 : 1) * (0.75 + Math.random() * 0.45);
          km.phase = "cruise";
          spoofedCount++;
        }
      }
    }
    // Smoke screen masks you from Klaxon Stalker, Yeti & T-Rex!
    if (this.cryptids) {
      for (const k of ["sirenhead", "yeti", "trex"]) this.cryptids.applyRemoteCounter(k, 2.5);
      if (this.skinwalker) this.skinwalker.repel(this.audio);
    }
    if (this.network) this.network.send({ type: "smoke_pop", x: +px.toFixed(1), y: +py.toFixed(1), z: +pz.toFixed(1), yaw: +yaw.toFixed(2) });
    if (this.ui) {
      const extra = spoofedCount > 0 ? ` — ${spoofedCount} LOCK(S) BROKEN!` : "";
      this.ui.toast(`💨 81mm THERMAL SMOKE DEPLOYED (${vs.t72SmokeCharges} salvos left)${extra}`);
    }
  },

  // PRIMARY: 125mm 2A46M SMOOTHBORE CANNON + 6.5s MECHANICAL CAROUSEL AUTOLOADER!
  // v13.995 HF: Exact Physical Gun Barrel Tip Position & World Direction!
  // Computed directly from live turret yaw (`btrTurretYaw`), gun pitch (`btrAimPitch`) & hull quat
  // so dirt shockwaves spawn DIRECTLY UNDER THE BARREL TIP and recoil matches gun angle 100%!
  // Returns the real world direction the traversed turret barrel is pointing (converges to crosshair once aligned!)
  _getBarrelAimWorldDir(yawOverride = null) {
    const yaw = (yawOverride !== null) ? yawOverride : (this.btrTurretYaw || 0);
    const vid = this.vehicle.vState.vehicleId;
    const isModTank = (vid === "harimau" || !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst));
    const isT72Lim = (vid === "t72");
    const minP = isModTank ? -0.175 : (isT72Lim ? -0.12 : -0.14);
    const maxP = (vid === "shilka") ? 1.48 : (vid === "bm21" ? 0.78 : (isModTank ? 0.38 : (isT72Lim ? 0.35 : 0.55)));
    const pitch = Math.max(minP, Math.min(maxP, this.btrAimPitch || 0));
    const dirLocal = new THREE.Vector3(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch)
    ).normalize();
    return dirLocal.applyQuaternion(this.vehicle.quat).normalize();
  },

  _getActiveMuzzleTransform() {
    const vid = this.vehicle.vState.vehicleId;
    const yaw = this.btrTurretYaw || 0;
    const isModTank = (vid === "harimau" || !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst));
    const isT72Mz = (vid === "t72");
    const minP = isModTank ? -0.175 : (isT72Mz ? -0.12 : -0.14);
    const maxP = (vid === "shilka") ? 1.48 : (vid === "spg_koalitsiya" ? 1.22 : (vid === "tos1a" ? 0.96 : (vid === "bm21" ? 0.78 : (isModTank ? 0.38 : (isT72Mz ? 0.35 : 0.55)))));
    const pitch = Math.max(minP, Math.min(maxP, this.btrAimPitch || 0));

    // Local barrel direction inside chassis space (+Z forward, +Y up)
    const dirLocal = new THREE.Vector3(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch)
    ).normalize();

    let pivotLocal, barrelLen, evacLen = 0;
    if ((vid === "p1000_ratte" || vid === "spg_koalitsiya") && this.vehicleRig && this.vehicleRig.tankMainFlash && this.vehicleRig.tankGunPitch) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const tipS = new THREE.Vector3();
      const pivS = new THREE.Vector3();
      const qGP  = new THREE.Quaternion();
      this.vehicleRig.tankMainFlash.getWorldPosition(tipS);
      this.vehicleRig.tankGunPitch.getWorldPosition(pivS);
      this.vehicleRig.tankGunPitch.getWorldQuaternion(qGP);
      const dirW = new THREE.Vector3(0, 0, 1).applyQuaternion(qGP).normalize();
      const pivotWorld = new THREE.Vector3(pivS.x + this.world.originX, pivS.y, pivS.z + this.world.originZ);
      // For 2S35, tankMainFlash sits slightly ahead of the muzzle brake (z=10.7 vs bore z=8.92); place tip cleanly at bore mouth!
      const tipWorld = (vid === "spg_koalitsiya")
        ? pivotWorld.clone().addScaledVector(dirW, 9.05)
        : new THREE.Vector3(tipS.x + this.world.originX, tipS.y, tipS.z + this.world.originZ);
      const evacWorld  = pivotWorld.clone().addScaledVector(dirW, vid === "spg_koalitsiya" ? 3.88 : 6.2);
      return { tipWorld, evacWorld, pivotWorld, dirWorld: dirW };
    } else if ((vid === "tos1a" || vid === "bm21") && this.vehicleRig && this.vehicleRig.gradPodPitch) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const pivS = new THREE.Vector3();
      const qGP  = new THREE.Quaternion();
      this.vehicleRig.gradPodPitch.getWorldPosition(pivS);
      this.vehicleRig.gradPodPitch.getWorldQuaternion(qGP);
      const dirW = new THREE.Vector3(0, 0, 1).applyQuaternion(qGP).normalize();
      const pivotWorld = new THREE.Vector3(pivS.x + this.world.originX, pivS.y + (vid === "tos1a" ? 0.65 : 0.45), pivS.z + this.world.originZ);
      const tipWorld = pivotWorld.clone().addScaledVector(dirW, vid === "tos1a" ? 2.85 : 2.15);
      return { tipWorld, evacWorld: pivotWorld.clone(), pivotWorld, dirWorld: dirW };
    } else if (this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst) {
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 2.08, 2.16, -0.38 + Math.cos(yaw) * 2.08);
      barrelLen = 6.35;
      evacLen = 3.08;
    } else if (vid === "spg_koalitsiya") {
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 1.26, 2.40, -0.42 + Math.cos(yaw) * 1.26);
      barrelLen = 9.05;
      evacLen = 3.88;
    } else if (vid === "tos1a") {
      pivotLocal = new THREE.Vector3(0, 2.48, 0.12);
      barrelLen = 2.85;
    } else if (vid === "harimau") {
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 1.56, 2.02, 0.14 + Math.cos(yaw) * 1.56);
      barrelLen = 5.50;
      evacLen = 2.42;
    } else if (vid === "komodo_turret") {
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 0.80, 2.53, -0.32 + Math.cos(yaw) * 0.80);
      barrelLen = 3.46;
    } else if (vid === "komodo_std") {
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 0.54, 2.69, -0.22 + Math.cos(yaw) * 0.54);
      barrelLen = 2.08;
    } else if (vid === "humvee_turret") {
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 0.14, 2.44, -0.10 + Math.cos(yaw) * 0.14);
      barrelLen = 2.18;
    } else if (vid === "t72") {
      // Exact T-72B trunnion: turret(0,1.62,0.16) + gunPitch(0,0.44,1.56 rotated by yaw) -> tip +4.43m along barrel!
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 1.56, 2.06, 0.16 + Math.cos(yaw) * 1.56);
      barrelLen = 4.43;
      evacLen = 2.42;
    } else if (vid === "shilka") {
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 1.18, 1.90, -0.05 + Math.cos(yaw) * 1.18);
      barrelLen = 2.65;
    } else if (vid === "bm21") {
      pivotLocal = new THREE.Vector3(0, 2.36, -2.05);
      barrelLen = 1.95;
    } else {
      // BTR-80 KPVT 14.5mm
      pivotLocal = new THREE.Vector3(0, 2.34, 0.92);
      barrelLen = 3.25;
    }

    const tipLocal  = pivotLocal.clone().addScaledVector(dirLocal, barrelLen);
    const evacLocal = pivotLocal.clone().addScaledVector(dirLocal, evacLen);
    const dirWorld  = dirLocal.clone().applyQuaternion(this.vehicle.quat).normalize();
    const pivotWorld = pivotLocal.clone().applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
    const tipWorld  = tipLocal.applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
    const evacWorld = evacLocal.applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
    return { tipWorld, evacWorld, pivotWorld, dirWorld };
  },

  // True Gunner & 3rd-Person Crosshair Convergence: exact ground/bridge/building/target raycast (zero parallax miss!)
  _getConvergedAimDir(rayOrig, maxRange, fallbackDir) {
    if ((!this.mouseAimHeld && !this.pointerLocked) || !this.camera || (this.turretSlewErrorDeg || 0) > 10.0) return fallbackDir;
    const cDir = new THREE.Vector3();
    this.camera.getWorldDirection(cDir);
    const oxW = (this.world && this.world.originX) || 0;
    const ozW = (this.world && this.world.originZ) || 0;
    const cOrigX = this.camera.position.x + oxW;
    const cOrigY = this.camera.position.y;
    const cOrigZ = this.camera.position.z + ozW;

    let bestT = maxRange;
    let aimX = cOrigX + cDir.x * maxRange;
    let aimY = cOrigY + cDir.y * maxRange;
    let aimZ = cOrigZ + cDir.z * maxRange;

    // 1. Remote players (exact OBB)
    if (this._raycastRemotePlayersOBB) {
      const obbC = this._raycastRemotePlayersOBB(cOrigX, cOrigY, cOrigZ, cDir.x, cDir.y, cDir.z, bestT);
      if (obbC && obbC.t > 1.5 && obbC.t < bestT) {
        bestT = obbC.t; aimX = obbC.x; aimY = obbC.y; aimZ = obbC.z;
      }
    }

    // 2. Buildings / solid structures
    if (this.world && this.world.raycastBuildingColliders) {
      const wallC = this.world.raycastBuildingColliders(cOrigX, cOrigY, cOrigZ, cDir.x, cDir.y, cDir.z, bestT);
      if (wallC && wallC.t > 1.5 && wallC.t < bestT) {
        bestT = wallC.t; aimX = wallC.x; aimY = wallC.y; aimZ = wallC.z;
      }
    }

    // 3. Active Police / Militia Patrols
    if (Array.isArray(this.militiaPatrols) && this.militiaPatrols.length > 0) {
      for (let pi = 0; pi < this.militiaPatrols.length; pi++) {
        const p = this.militiaPatrols[pi];
        if (!p || p.dead) continue;
        const px = p.gx - cOrigX, py = (p.gy + 1.15) - cOrigY, pz = p.gz - cOrigZ;
        const proj = px * cDir.x + py * cDir.y + pz * cDir.z;
        if (proj < 2.0 || proj >= bestT) continue;
        const rad = p.isTank ? 3.4 : (p.isHeavy ? 2.9 : 2.2);
        const perp2 = (px - cDir.x * proj) ** 2 + (py - cDir.y * proj) ** 2 + (pz - cDir.z * proj) ** 2;
        if (perp2 <= rad * rad) {
          bestT = proj;
          aimX = cOrigX + cDir.x * proj;
          aimY = cOrigY + cDir.y * proj;
          aimZ = cOrigZ + cDir.z * proj;
        }
      }
    }

    // 4. Precision Ground & Bridge Raycast (2m start, 4m coarse step + 6-step binary search => ~0.06m accuracy!)
    if (this.world && this.world.getTerrainInfo) {
      const step = 4.0;
      let prevS = 2.0;
      for (let s = 2.0; s <= bestT; s += step) {
        const tx = cOrigX + cDir.x * s, ty = cOrigY + cDir.y * s, tz = cOrigZ + cDir.z * s;
        const gh = this.world.getTerrainInfo(tx, tz, true).height;
        if (ty <= gh) {
          let lo = prevS, hi = s;
          for (let it = 0; it < 6; it++) {
            const mid = (lo + hi) * 0.5;
            const mx = cOrigX + cDir.x * mid, my = cOrigY + cDir.y * mid, mz = cOrigZ + cDir.z * mid;
            const mGh = this.world.getTerrainInfo(mx, mz, true).height;
            if (my <= mGh) hi = mid; else lo = mid;
          }
          const hitS = (lo + hi) * 0.5;
          if (hitS < bestT) {
            bestT = hitS;
            aimX = cOrigX + cDir.x * hitS;
            aimZ = cOrigZ + cDir.z * hitS;
            aimY = this.world.getTerrainInfo(aimX, aimZ, true).height;
          }
          break;
        }
        prevS = s;
      }
    }

    const conv = new THREE.Vector3(aimX - rayOrig.x, aimY - rayOrig.y, aimZ - rayOrig.z);
    if (conv.lengthSq() < 1.0) return fallbackDir;
    conv.normalize();
    if (conv.dot(fallbackDir) < 0.90) return fallbackDir; // Respect physical barrel traverse/depression limits
    return conv;
  },

  _showHitmarker(kind, tagText = "") {
    const el = this._elHitmarker || (this._elHitmarker = document.getElementById("combat-hitmarker"));
    const tagEl = this._elHitmarkerTag || (this._elHitmarkerTag = document.getElementById("combat-hitmarker-tag"));
    if (!el) return;
    const cssKind = (kind === "kill") ? "crit" : (kind || "pen");
    el.className = "combat-hitmarker " + cssKind;
    if (tagEl) tagEl.textContent = tagText || "";
    if (this._hitmarkerTimer) clearTimeout(this._hitmarkerTimer);
    this._hitmarkerTimer = setTimeout(() => {
      el.classList.add("hidden");
    }, (cssKind === "crit") ? 1350 : 850);
  },

  showCombatHitmarker(kind, tagText = "") {
    this._showHitmarker(kind, tagText);
  },

  // v18.4 DIRECTIONAL ARMOR ZONES, OVERMATCH, SLOPED RHA, KONTAKT-5 ERA, DONNERSCHILD APS & SHELL SPALL MODEL!
  _onArmorHitAck(msg) {
    if (!msg) return;
    const victim = msg.victimCallsign || "Target";
    const zone = msg.zone || "ARMOR";
    if (msg.outcome === "ricochet") {
      if (this.audio && this.audio.playArmorRicochet) this.audio.playArmorRicochet(0.55);
      const trackNote = msg.trackSnapped ? " (TRACK SNAPPED!)" : "";
      this._showHitmarker(msg.trackSnapped ? "pen" : "ricochet", `RICOCHET • ${msg.penMm || "?"}/${msg.effArmorMm || "?"}mm`);
      if (this.ui) this.ui.toast(`🛡 RICOCHET on ${victim}'s ${zone} (${msg.effArmorMm || "?"}mm eff vs ${msg.penMm || "?"}mm)${trackNote}`);
    } else if (msg.outcome === "aps") {
      if (this.audio && this.audio.playApsIntercept) this.audio.playApsIntercept();
      this._showHitmarker("aps", "APS INTERCEPT");
      if (this.ui) this.ui.toast(`⚡ ${victim}'s DONNERSCHILD APS intercepted your ${msg.cal || ""}mm round!`);
    } else if (msg.outcome === "era") {
      if (this.audio && this.audio.playEraDetonation) this.audio.playEraDetonation();
      this._showHitmarker("pen", `ERA HIT • ${zone}`);
      if (this.ui) this.ui.toast(`⚡ KONTAKT-5 ERA detonated on ${victim}'s ${zone} (-55% pen)!`);
    } else if (msg.outcome === "track_snap") {
      if (this.audio) this.audio.playImpact(0.75);
      this._showHitmarker("crit", `TRACK SNAPPED • ${zone}`);
      if (this.ui) this.ui.toast(`🎯 TRACK SNAPPED on ${victim} (${zone})!`);
    } else {
      if (this.audio) this.audio.playImpact(0.8);
      const isCrit = !!(msg.cookoff || msg.breechShock || msg.trackSnapped);
      const extra = msg.cookoff === "cosmonaut" ? " • 🚀 T-72 AMMO DETONATION!"
        : (msg.cookoff === "blowout" ? " • 🔥 BLOW-OUT RACK COOK-OFF!"
        : (msg.cookoff === "grad" ? " • 💥 GRAD ROCKET RACK DETONATED!"
        : (msg.breechShock ? " • BREECH SHOCK (+3.0s RELOAD!)" : (msg.trackSnapped ? " • TRACK SNAPPED!" : ""))));
      const tag = msg.cookoff ? "AMMO DETONATION!" : (msg.breechShock ? `CRIT BREECH • ${zone}` : `PEN ${zone} (${msg.penMm || "?"}/${msg.effArmorMm || "?"}mm)`);
      this._showHitmarker(isCrit ? "crit" : "pen", tag);
      if (this.ui) this.ui.toast(`🎯 PENETRATED ${victim}'s ${zone} (${msg.penMm || "?"}mm vs ${msg.effArmorMm || "?"}mm eff)${extra}!`);
    }
  },

  _sendArmorHitAck(shooterPeerId, payload) {
    if (!shooterPeerId || !this.network || this.network.mode === "offline") return;
    if (shooterPeerId === this.network.peerId) return;
    this.network.send(Object.assign({
      type: "armor_hit_ack",
      targetPeerId: shooterPeerId,
      victimCallsign: this.network.callsign || "Target"
    }, payload));
  },

  // ==========================================================================
  // v18.3 PER-ZONE ARMOR PROFILES, SEMICOLON [;] ARMOR VIEWER & [`] FCS/LWR
  // ==========================================================================
  // ==========================================================================
  // v18.3 TANK COMBAT CORE: STATE RESET, EXACT RAY-vs-OBB HITBOXES & LWR/FCS
  // ==========================================================================
  _resetTankCombatState(resetAmmoRacks = true) {
    if (this.armorViewerActive) this.toggleArmorViewer();
    this.tankModules = { turretRing: 100, gunBreech: 100, gunBarrel: 100, lwsSensor: 100, secBarrel: 100 };
    this.tankCrew = { driver: 100, gunner: 100, commander: 100, loader: 100, swapTimer: 0, swapRole: null, incapacitated: false };
    this.turretPopActive = false;
    this.turretPopX = 0;
    this.turretPopY = 0;
    this.turretPopZ = 0;
    this.turretPopVx = 0;
    this.turretPopVy = 0;
    this.turretPopVz = 0;
    this.turretPopPitch = 0;
    this.turretPopRoll = 0;
    this.turretPopSpinX = 0;
    this.turretPopSpinZ = 0;
    this.turretPopBounced = false;
    this._tankGunBlownOff = false;
    this.cookoffJetTimer = 0;
    this._cookoffPopCd = 0;
    this._trkAlreadySnapped = {};
    this.fcsLaserOn = false;
    this.lwrAlertTimer = 0;
    this.fcsLockedTarget = null;
    if (resetAmmoRacks) {
      this.ammoRackLIntact = true;
      this.ammoRackRIntact = true;
    }
  },

  // Plane-scale catastrophic tank ammo-rack explosion: huge masking 3D fireball + shockwave + dense black smoke veil
  // that conceals the vehicle then clears to reveal the blackened burnt wreck, with a ~42% chance to rip the tank apart
  // (flying severed main gun barrel, torn armor slabs, spinning roadwheels & hatches!).
  _spawnTankCatastrophicExplosion(gx, gy, gz, opts = {}) {
    if (!this.scene || !this.world) return;
    if (!this._tankCatFx) this._tankCatFx = [];
    const ripApart = !!opts.ripApart;

    // 1. Huge plane-scale particle fireball + dense opaque black smoke cloud that masks the entire tank!
    if (this.particles) {
      const wx = this.weather ? this.weather.weather : "clear";
      this.particles.emitCrashBurst(gx, gy + 1.8, gz, 9.5, "rock", wx);
      this.particles.emitCrashBurst(gx, gy + 4.8, gz, 6.8, "sand", wx);
      for (let k = 0; k < 56; k++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 4 + Math.random() * 34;
        const isCore = k < 14;
        const isFire = k < 34;
        this.particles.emitRGB(
          gx + (Math.random() - 0.5) * 5.2, gy + 1.4 + Math.random() * 3.8, gz + (Math.random() - 0.5) * 5.2,
          Math.cos(ang) * spd, (isFire ? 8 : 5) + Math.random() * (isFire ? 24 : 14), Math.sin(ang) * spd,
          isCore ? 1.0 : (isFire ? 1.0 : 0.10),
          isCore ? 0.96 : (isFire ? (0.30 + Math.random() * 0.45) : 0.10),
          isCore ? 0.72 : (isFire ? 0.05 : 0.11),
          isCore ? 2.4 : (isFire ? (3.8 + Math.random() * 2.8) : (5.2 + Math.random() * 3.5)),
          isFire ? -4.5 : 1.8,
          isCore ? 3.8 : (isFire ? 3.4 : 5.4)
        );
      }
    }

    // 2. Volumetric 3D expanding fireball dome + ground pressure shockwave ring + masking dark smoke cloud!
    const fxGrp = new THREE.Group();
    this.world.toLocal(gx, gy + 1.6, gz, fxGrp.position);

    const matCore = new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.96, depthWrite: false });
    const fireCore = new THREE.Mesh(new THREE.SphereGeometry(2.4, 14, 10), matCore);
    fxGrp.add(fireCore);

    const matOuter = new THREE.MeshBasicMaterial({ color: 0xff5a12, transparent: true, opacity: 0.88, depthWrite: false });
    const fireOuter = new THREE.Mesh(new THREE.SphereGeometry(3.2, 14, 10), matOuter);
    fxGrp.add(fireOuter);

    const matSmoke = new THREE.MeshBasicMaterial({ color: 0x161618, transparent: true, opacity: 0.92, depthWrite: false });
    const smokeShroud = new THREE.Mesh(new THREE.SphereGeometry(3.8, 12, 10), matSmoke);
    smokeShroud.position.y = 1.2;
    fxGrp.add(smokeShroud);

    const matRing = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false });
    const shockRing = new THREE.Mesh(new THREE.RingGeometry(1.8, 3.1, 24), matRing);
    shockRing.rotation.x = -Math.PI * 0.5;
    shockRing.position.y = -1.2;
    fxGrp.add(shockRing);

    this.scene.add(fxGrp);
    this._tankCatFx.push({ kind: "blast", grp: fxGrp, gx, gy, gz, fireCore, fireOuter, smokeShroud, shockRing, age: 0, maxAge: 3.6 });

    // 3. Catastrophic rip-apart debris (~42% chance — gun barrel, torn armor slabs, spinning roadwheels & cupola!)
    if (ripApart) {
      if (!this._tankDebrisAssets) {
        this._tankDebrisAssets = {
          matChar: new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.92, metalness: 0.45 }),
          matSteel: new THREE.MeshStandardMaterial({ color: 0x383a3e, roughness: 0.72, metalness: 0.78 }),
          geoBarrel: new THREE.CylinderGeometry(0.085, 0.115, 4.4, 8),
          geoPlate: new THREE.BoxGeometry(1.0, 0.12, 1.0),
          geoWheel: new THREE.CylinderGeometry(0.42, 0.42, 0.28, 12),
          geoCupola: new THREE.CylinderGeometry(0.36, 0.38, 0.24, 10)
        };
      }
      const da = this._tankDebrisAssets;
      const spawnChunk = (mesh, speedH, speedV, lifeSec = 10.0) => {
        const ang = Math.random() * Math.PI * 2;
        this.world.toLocal(gx, gy + 1.8, gz, mesh.position);
        this.scene.add(mesh);
        this._tankCatFx.push({
          kind: "debris", mesh, sharedAssets: true,
          gx: gx + (Math.random() - 0.5) * 1.4, gy: gy + 1.8 + Math.random() * 0.8, gz: gz + (Math.random() - 0.5) * 1.4,
          vx: Math.cos(ang) * speedH, vy: speedV, vz: Math.sin(ang) * speedH,
          rx: (Math.random() - 0.5) * 9, ry: (Math.random() - 0.5) * 9, rz: (Math.random() - 0.5) * 9,
          bounced: false, age: 0, maxAge: lifeSec
        });
      };

      const brl = new THREE.Mesh(da.geoBarrel, da.matSteel);
      brl.rotation.x = Math.PI * 0.5;
      spawnChunk(brl, 10 + Math.random() * 9, 13 + Math.random() * 8, 12.0);

      for (let a = 0; a < 4; a++) {
        const plate = new THREE.Mesh(da.geoPlate, da.matChar);
        plate.scale.set(1.1 + Math.random() * 0.9, 1.0, 0.9 + Math.random() * 0.8);
        spawnChunk(plate, 9 + Math.random() * 14, 11 + Math.random() * 12, 11.0);
      }

      for (let w = 0; w < 5; w++) {
        const whl = new THREE.Mesh(da.geoWheel, da.matChar);
        whl.rotation.z = Math.PI * 0.5;
        spawnChunk(whl, 11 + Math.random() * 15, 8 + Math.random() * 10, 11.0);
      }

      const cup = new THREE.Mesh(da.geoCupola, da.matChar);
      spawnChunk(cup, 8 + Math.random() * 10, 16 + Math.random() * 9, 10.0);
    }
  },

  _updateTankCatastrophicFx(dt) {
    if (!this._tankCatFx || this._tankCatFx.length === 0) return;
    for (let i = this._tankCatFx.length - 1; i >= 0; i--) {
      const fx = this._tankCatFx[i];
      fx.age += dt;
      if (fx.kind === "blast") {
        const t = fx.age;
        this.world.toLocal(fx.gx, fx.gy + 1.6, fx.gz, fx.grp.position);
        const fCore = Math.min(1, t / 0.85);
        fx.fireCore.scale.setScalar(1.0 + fCore * 4.4);
        fx.fireCore.material.opacity = Math.max(0, 0.96 * (1.0 - Math.pow(Math.min(1, t / 0.95), 1.6)));
        const fOut = Math.min(1, t / 1.55);
        fx.fireOuter.scale.setScalar(1.0 + fOut * 3.8);
        fx.fireOuter.position.y = t * 2.2;
        fx.fireOuter.material.opacity = Math.max(0, 0.88 * (1.0 - Math.pow(Math.min(1, t / 1.65), 1.4)));
        const fSmk = Math.min(1, t / 2.2);
        fx.smokeShroud.scale.setScalar(0.9 + fSmk * 3.6);
        fx.smokeShroud.position.y = 1.0 + t * 3.4;
        fx.smokeShroud.material.opacity = t < 0.25 ? (t / 0.25) * 0.92 : Math.max(0, 0.92 * (1.0 - (t - 0.25) / 3.35));
        const fRing = Math.min(1, t / 0.58);
        fx.shockRing.scale.setScalar(1.0 + fRing * 9.5);
        fx.shockRing.material.opacity = Math.max(0, 0.82 * (1.0 - fRing));
        if (t >= fx.maxAge) {
          this.scene.remove(fx.grp);
          fx.grp.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
          this._tankCatFx.splice(i, 1);
        }
      } else if (fx.kind === "debris") {
        fx.vy -= 21.0 * dt;
        fx.gx += fx.vx * dt;
        fx.gy += fx.vy * dt;
        fx.gz += fx.vz * dt;
        fx.mesh.rotation.x += fx.rx * dt;
        fx.mesh.rotation.y += fx.ry * dt;
        fx.mesh.rotation.z += fx.rz * dt;
        const gh = this.world.getTerrainInfo ? this.world.getTerrainInfo(fx.gx, fx.gz, false).height : 0;
        if (fx.gy <= gh + 0.22 && fx.vy < 0) {
          fx.gy = gh + 0.22;
          if (!fx.bounced && Math.abs(fx.vy) > 4.5) {
            fx.bounced = true;
            fx.vy = Math.abs(fx.vy) * 0.34;
            fx.vx *= 0.48; fx.vz *= 0.48;
            fx.rx *= 0.45; fx.ry *= 0.45; fx.rz *= 0.45;
            if (this.particles) this.particles.emitCrashBurst(fx.gx, gh + 0.2, fx.gz, 1.1, "rock", this.weather ? this.weather.weather : "clear");
          } else {
            fx.vy = 0; fx.vx *= Math.exp(-6 * dt); fx.vz *= Math.exp(-6 * dt);
            fx.rx *= Math.exp(-6 * dt); fx.ry *= Math.exp(-6 * dt); fx.rz *= Math.exp(-6 * dt);
          }
        }
        this.world.toLocal(fx.gx, fx.gy, fx.gz, fx.mesh.position);
        if (fx.age < 3.5 && this.particles && Math.random() < dt * 14) {
          this.particles.emitRGB(fx.gx, fx.gy, fx.gz, (Math.random() - 0.5) * 1.4, 2.2, (Math.random() - 0.5) * 1.4, 0.14, 0.14, 0.15, 0.65, 1.4, 0.9);
        }
        if (fx.age >= fx.maxAge) {
          this.scene.remove(fx.mesh);
          if (!fx.sharedAssets) {
            if (fx.mesh.geometry) fx.mesh.geometry.dispose();
            if (fx.mesh.material) fx.mesh.material.dispose();
          }
          this._tankCatFx.splice(i, 1);
        }
      }
    }
  },

  _handleIncomingLwrPing(msg) {
    if (!this.vehicle || this.onFoot || !msg) return;
    const vid = this.vehicle.vState ? this.vehicle.vState.vehicleId : "";
    const hasLwr = (!!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst) || vid === "harimau" || vid === "t72" || vid === "shilka" || vid === "btr80" || vid === "komodo_turret" || vid === "humvee_recon" || vid === "humvee_turret");
    if (!hasLwr) return;
    if (this.tankModules && this.tankModules.lwsSensor < 25) return;
    const dx = (msg.sx || 0) - this.vehicle.pos.x;
    const dz = (msg.sz || 0) - this.vehicle.pos.z;
    const invQ = this._tmpInvQuat.copy(this.vehicle.quat).invert();
    const loc = new THREE.Vector3(dx, 0, dz).applyQuaternion(invQ);
    let deg = Math.atan2(loc.x, loc.z) * (180 / Math.PI);
    if (deg < 0) deg += 360;
    const clock = Math.round(deg / 30) || 12;
    this.lwrAlertBearing = `${clock} O'CLOCK (${Math.round(Math.hypot(dx, dz))}m)`;
    this.lwrAlertTimer = 2.6;
    const nowMs = performance.now();
    if (!this._lastLwrBeepMs || nowMs - this._lastLwrBeepMs > 420) {
      this._lastLwrBeepMs = nowMs;
      if (this.audio && this.audio.playLwrBeep) this.audio.playLwrBeep();
    }
  },

  _isBeamBlockedBySmoke(ox, oy, oz, dx, dy, dz, maxDist) {
    if (!this.smokeClouds || !this.smokeClouds.length) return false;
    for (let i = 0; i < this.smokeClouds.length; i++) {
      const sc = this.smokeClouds[i];
      if (!sc || !sc.popped || sc.life <= 2.2) continue;
      const rad = Math.max(5.0, sc.radius || ((sc.scale || 1.0) * 6.5));
      const sx = sc.gx - ox, sy = (sc.gy + 2.4) - oy, sz = sc.gz - oz;
      const t = sx * dx + sy * dy + sz * dz;
      if (t < 0 || t > maxDist) continue;
      const px = ox + dx * t - sc.gx, py = oy + dy * t - (sc.gy + 2.4), pz = oz + dz * t - sc.gz;
      if (px * px + py * py + pz * pz <= rad * rad) return true;
    }
    return false;
  },

  // Returns true if target (tx,ty,tz) is inside any dense smoke cloud OR if LOS from (ox,oy,oz) passes through one
  isConcealedBySmoke(tx, ty, tz, ox = null, oy = null, oz = null) {
    if (!this.smokeClouds || !this.smokeClouds.length) return false;
    for (let i = 0; i < this.smokeClouds.length; i++) {
      const sc = this.smokeClouds[i];
      if (!sc || !sc.popped || sc.life <= 2.2) continue;
      const rad = Math.max(5.0, sc.radius || 7.5);
      const dxC = tx - sc.gx, dyC = ty - (sc.gy + 2.4), dzC = tz - sc.gz;
      if (dxC * dxC + dyC * dyC + dzC * dzC <= (rad + 2.0) * (rad + 2.0)) return true;
    }
    if (ox !== null && oy !== null && oz !== null) {
      const rx = tx - ox, ry = ty - oy, rz = tz - oz;
      const d = Math.hypot(rx, ry, rz);
      if (d > 2.0 && this._isBeamBlockedBySmoke(ox, oy, oz, rx / d, ry / d, rz / d, d)) return true;
    }
    return false;
  },

  // Exact Ray-vs-OBB (Hull Box + Turret-Yaw-Rotated Turret Box in target's quaternion frame) — returns exact face normal & local hit!
  _raycastRemotePlayersOBB(ox, oy, oz, dx, dy, dz, maxDist) {
    if (!this.network || !this.network.remotePlayers || this.network.remotePlayers.size === 0) return null;
    let bestHit = null;
    let bestT = maxDist;
    const rayBoxNormal = (roX, roY, roZ, rdX, rdY, rdZ, minX, minY, minZ, maxX, maxY, maxZ) => {
      let tmin = 0.05, tmax = bestT;
      let hitNx = 0, hitNy = 0, hitNz = 1;
      const slab = (ro, rd, bmin, bmax, ax) => {
        if (Math.abs(rd) < 1e-6) return (ro >= bmin && ro <= bmax);
        let t1 = (bmin - ro) / rd, t2 = (bmax - ro) / rd;
        let sign = -1;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sign = 1; }
        if (t1 > tmin) {
          tmin = t1;
          hitNx = ax === 0 ? sign : 0;
          hitNy = ax === 1 ? sign : 0;
          hitNz = ax === 2 ? sign : 0;
        }
        tmax = Math.min(tmax, t2);
        return tmin <= tmax;
      };
      if (!slab(roX, rdX, minX, maxX, 0)) return null;
      if (!slab(roY, rdY, minY, maxY, 1)) return null;
      if (!slab(roZ, rdZ, minZ, maxZ, 2)) return null;
      if (tmin >= 0.05 && tmin < bestT) return { t: tmin, nx: hitNx, ny: hitNy, nz: hitNz };
      return null;
    };

    const invQ = this._tmpObbQ || (this._tmpObbQ = new THREE.Quaternion());
    const roL  = this._tmpObbRo || (this._tmpObbRo = new THREE.Vector3());
    const rdL  = this._tmpObbRd || (this._tmpObbRd = new THREE.Vector3());
    for (const rp of this.network.remotePlayers.values()) {
      if (!rp.rig || rp.plane || rp.boat || rp.inTutorial) continue;
      const sp = (KK.VEHICLES && KK.VEHICLES[rp.vehicleId]) ? KK.VEHICLES[rp.vehicleId] : null;
      const hw = ((sp && sp.bodyWidth) || 2.8) * 0.54;
      const hl = ((sp && sp.bodyLen) || 5.8) * 0.53;
      const rideOff = (typeof rp.rideHeight === "number") ? rp.rideHeight : 0;
      const hullTop = ((sp && sp.isSchreckensfurst) ? 1.38 : ((sp && sp.isTracked) ? 1.32 : 1.72)) + rideOff;
      invQ.set(rp.qx || 0, rp.qy || 0, rp.qz || 0, rp.qw || 1).normalize().invert();
      roL.set(ox - (rp.gx || 0), oy - (rp.gy || 0), oz - (rp.gz || 0)).applyQuaternion(invQ);
      rdL.set(dx, dy, dz).applyQuaternion(invQ).normalize();

      let chosen = null;
      const hHit = rayBoxNormal(roL.x, roL.y, roL.z, rdL.x, rdL.y, rdL.z, -hw, -0.25, -hl, hw, hullTop, hl);
      if (hHit) {
        chosen = {
          t: hHit.t, part: "hull",
          lx: roL.x + rdL.x * hHit.t, ly: roL.y + rdL.y * hHit.t, lz: roL.z + rdL.z * hHit.t,
          nx: hHit.nx, ny: hHit.ny, nz: hHit.nz
        };
      }
      const isArm = !!(sp && (sp.isTracked || sp.id === "bm21" || sp.id === "btr80" || sp.id === "komodo_turret"));
      if (isArm) {
        const is140 = !!(sp && sp.isSchreckensfurst);
        const tw = is140 ? 1.66 : (hw * 0.72);
        const tlF = is140 ? 2.28 : (hl * 0.56);
        const tlR = is140 ? 2.58 : (hl * 0.56);
        const tZOff = is140 ? -0.38 : (sp.id === "btr80" ? 0.90 : 0.12);
        const tYaw = rp.turretYaw || 0;
        const cT = Math.cos(-tYaw), sT = Math.sin(-tYaw);
        // Transform ray into turret's rotated local frame!
        const roTx = (roL.x) * cT - (roL.z - tZOff) * sT;
        const roTz = (roL.x) * sT + (roL.z - tZOff) * cT;
        const rdTx = rdL.x * cT - rdL.z * sT;
        const rdTz = rdL.x * sT + rdL.z * cT;
        const turMinY = hullTop - 0.04;
        const turMaxY = hullTop + (is140 ? 1.02 : 0.96);
        const tHit = rayBoxNormal(roTx, roL.y, roTz, rdTx, rdL.y, rdTz, -tw, turMinY, -tlR, tw, turMaxY, tlF);
        if (tHit && (!chosen || tHit.t < chosen.t)) {
          chosen = {
            t: tHit.t, part: "turret",
            lx: roL.x + rdL.x * tHit.t, ly: roL.y + rdL.y * tHit.t, lz: roL.z + rdL.z * tHit.t,
            nx: tHit.nx, ny: tHit.ny, nz: tHit.nz // Exact turret-frame face normal (front/side/rear/roof!)
          };
        }
      }
      if (chosen && chosen.t < bestT) {
        bestT = chosen.t;
        bestHit = {
          rp, t: chosen.t,
          x: ox + dx * chosen.t, y: oy + dy * chosen.t, z: oz + dz * chosen.t,
          lx: chosen.lx, ly: chosen.ly, lz: chosen.lz,
          part: chosen.part,
          nx: chosen.nx, ny: chosen.ny, nz: chosen.nz
        };
      }
    }
    return bestHit;
  },

  // Unified LRF / FCS Target Raycast: Remote Players, Police Cars / Militia Patrols,
  // NPC Traffic, Land & Ocean Cryptids, Skinwalker, Savanna Mechas, Wildlife & Town NPCs!
  _raycastFcsTargets(ox, oy, oz, dx, dy, dz, maxT = 900) {
    let bestT = maxT;
    let best = null;

    const testSphere = (ref, label, gx, gy, gz, aimYOff, r, vx, vy, vz, hasVel, isRemotePlayer = false, rp = null) => {
      const ex = gx - ox, ey = (gy + aimYOff) - oy, ez = gz - oz;
      const proj = ex * dx + ey * dy + ez * dz;
      if (proj < 2.0 || proj - r > bestT) return;
      const rx = ex - dx * proj, ry = ey - dy * proj, rz = ez - dz * proj;
      const d2 = rx * rx + ry * ry + rz * rz;
      if (d2 <= r * r) {
        const hitT = Math.max(2.0, proj - Math.sqrt(Math.max(0, r * r - d2)));
        if (hitT < bestT) {
          bestT = hitT;
          best = { t: hitT, ref, label, gx, gy, gz, aimYOff, vx, vy, vz, hasVel, isRemotePlayer, rp };
        }
      }
    };

    // 1. Remote Player Vehicles (exact OBB) & On-Foot Remote Players
    const obb = this._raycastRemotePlayersOBB(ox, oy, oz, dx, dy, dz, bestT);
    if (obb && obb.t < bestT) {
      bestT = obb.t;
      const rp = obb.rp;
      best = {
        t: obb.t, ref: rp, label: rp.callsign || "TARGET",
        gx: rp.gx, gy: rp.gy, gz: rp.gz, aimYOff: 1.4,
        vx: rp.vx || 0, vy: 0, vz: rp.vz || 0, hasVel: true,
        isRemotePlayer: true, rp
      };
    }
    if (this.network && this.network.remotePlayers) {
      for (const [, rp] of this.network.remotePlayers.entries()) {
        if (!rp.onFoot || rp.ridingWithPeerId || rp.ridingPlanePeerId || rp.plane || rp.boat || rp.playerDead) continue;
        const fx = rp.footX !== undefined ? rp.footX : rp.gx;
        const fy = rp.footY !== undefined ? rp.footY : rp.gy;
        const fz = rp.footZ !== undefined ? rp.footZ : rp.gz;
        testSphere(rp, rp.callsign || "PLAYER", fx, fy, fz, 1.0, 1.35, rp.vx || 0, 0, rp.vz || 0, true, true, rp);
      }
    }

    // 2. Local Police Cars & Militia Patrols (Militsiya, Zolotoy Police Lambo, OMON BTR-80, Spetsnaz T-72B)
    if (this.militiaPatrols && this.militiaPatrols.length > 0) {
      for (let i = 0; i < this.militiaPatrols.length; i++) {
        const p = this.militiaPatrols[i];
        if (!p || p.dead) continue;
        const lbl = p.tier === "toroferro_v12" ? "POLICE LAMBO" : (p.isTank ? "SPETSNAZ T-72B" : (p.isHeavy ? "OMON BTR-80" : "MILITSIYA"));
        const rad = p.isTank ? 3.8 : (p.isHeavy ? 3.3 : 2.6);
        const yOff = p.isTank ? 1.5 : 1.2;
        const pvx = p.vx || (Math.sin(p.yaw || 0) * (p.spd || 0));
        const pvz = p.vz || (Math.cos(p.yaw || 0) * (p.spd || 0));
        testSphere(p, lbl, p.gx, p.gy, p.gz, yOff, rad, pvx, 0, pvz, true);
      }
    }

    // 3. Remote Synced Police Patrols (LAN Multiplayer)
    if (this.remotePolicePatrols && this.remotePolicePatrols.size > 0) {
      for (const [, arr] of this.remotePolicePatrols.entries()) {
        for (let i = 0; i < arr.length; i++) {
          const p = arr[i];
          if (!p || p.dead) continue;
          const lbl = p.tier === "toroferro_v12" ? "POLICE LAMBO" : (p.isTank ? "SPETSNAZ T-72B" : (p.isHeavy ? "OMON BTR-80" : "MILITSIYA"));
          const rad = p.isTank ? 3.8 : (p.isHeavy ? 3.3 : 2.6);
          const yOff = p.isTank ? 1.5 : 1.2;
          const pvx = Math.sin(p.yaw || 0) * (p.spd || 0);
          const pvz = Math.cos(p.yaw || 0) * (p.spd || 0);
          testSphere(p, lbl, p.gx, p.gy, p.gz, yOff, rad, pvx, 0, pvz, true);
        }
      }
    }

    // 4. NPC Traffic Cars & Wildlife (EntityManager)
    if (this.entities) {
      if (this.entities.npcTraffic) {
        const cars = this.entities.npcTraffic;
        for (let i = 0; i < cars.length; i++) {
          const c = cars[i];
          if (!c || !c.active || c.exploded) continue;
          const lbl = c.pers === "police_savanna" ? "ZOLOTOY POLICE" : (c.name ? c.name.toUpperCase() : "NPC VEHICLE");
          const rad = c.pers === "trucker" ? 3.2 : 2.6;
          const cvx = Math.sin(c.yaw || 0) * (c.curSpd || 0) + (c.knockVx || 0);
          const cvz = Math.cos(c.yaw || 0) * (c.curSpd || 0) + (c.knockVz || 0);
          testSphere(c, lbl, c.gx, c.gy, c.gz, 1.2, rad, cvx, 0, cvz, true);
        }
      }
      const wildlifeGroups = [
        [this.entities.deers, "DEER", 1.1, 1.8],
        [this.entities.goats, "GOAT", 0.9, 1.6],
        [this.entities.camels, "CAMEL", 1.5, 2.1],
        [this.entities.zebras, "ZEBRA", 1.2, 1.8],
        [this.entities.giraffes, "GIRAFFE", 2.5, 2.5],
        [this.entities.boars, "BOAR", 0.8, 1.5],
        [this.entities.polarBears, "POLAR BEAR", 1.2, 2.2],
        [this.entities.radWolves, "RAD-WOLF", 0.8, 1.6]
      ];
      for (let g = 0; g < wildlifeGroups.length; g++) {
        const [arr, lbl, yOff, rad] = wildlifeGroups[g];
        if (!arr) continue;
        for (let i = 0; i < arr.length; i++) {
          const a = arr[i];
          if (!a || a.dead || (a.mesh && !a.mesh.visible)) continue;
          testSphere(a, lbl, a.gx, a.gy, a.gz, yOff, rad, 0, 0, 0, false);
        }
      }
    }

    // 5. Land Cryptids (Yeti, Frost Giant, Sandwyrm, Klaxon Stalker, Vulkan T-Rex, Tetsujira, Brachiosaurus)
    if (this.cryptids) {
      if (this.cryptids.allList) {
        for (let i = 0; i < this.cryptids.allList.length; i++) {
          const c = this.cryptids.allList[i];
          if (!c || c.state === "dormant" || c.state === "submerged" || c.state === "resting") continue;
          if (c.mesh && !c.mesh.visible) continue;
          let lbl = "CRYPTID", yOff = 4.0, rad = 5.0;
          if (c.kind === "godzilla")       { lbl = "TETSUJIRA";      yOff = 24.0; rad = 22.0; }
          else if (c.kind === "sandworm")  { lbl = "SANDWYRM";       yOff = 8.0;  rad = 18.0; }
          else if (c.kind === "sirenhead") { lbl = "KLAXON STALKER"; yOff = 9.0;  rad = 6.5;  }
          else if (c.kind === "trex")      { lbl = "VULKAN T-REX";   yOff = 5.5;  rad = 6.5;  }
          else if (c.kind === "yeti")      { lbl = "YETI";           yOff = 2.4;  rad = 3.2;  }
          else if (c.kind === "snowman")   { lbl = "FROST GIANT";    yOff = 3.2;  rad = 3.5;  }
          else if (c.kind === "moroz")     { lbl = "MOROZ-WRAITH";   yOff = 2.6;  rad = 3.4;  }
          testSphere(c, lbl, c.gx, c.gy, c.gz, yOff, rad, 0, 0, 0, false);
        }
      }
      if (this.cryptids.brachios) {
        for (let i = 0; i < this.cryptids.brachios.length; i++) {
          const b = this.cryptids.brachios[i];
          if (!b || (b.mesh && !b.mesh.visible)) continue;
          testSphere(b, "BRACHIOSAURUS", b.gx, b.gy, b.gz, 8.0, 6.5, 0, 0, 0, false);
        }
      }
    }

    // 6. Ocean Cryptids (Ghost Yamato, El Gran Maja Megalodon, The Bloop Kraken)
    if (this.oceanCryptids) {
      const oc = this.oceanCryptids;
      if (oc.yamato && oc.yamato.state !== "dormant" && (!oc.yamato.mesh || oc.yamato.mesh.visible)) {
        testSphere(oc.yamato, "GHOST YAMATO", oc.yamato.gx, oc.yamato.gy, oc.yamato.gz, 14.0, 36.0, 0, 0, 0, false);
      }
      if (oc.megalodon && oc.megalodon.state !== "dormant" && (!oc.megalodon.mesh || oc.megalodon.mesh.visible)) {
        testSphere(oc.megalodon, "EL GRAN MAJA", oc.megalodon.gx, oc.megalodon.gy, oc.megalodon.gz, 2.5, 14.0, 0, 0, 0, false);
      }
      if (oc.kraken && oc.kraken.state !== "dormant" && (!oc.kraken.mesh || oc.kraken.mesh.visible)) {
        testSphere(oc.kraken, "THE BLOOP", oc.kraken.gx, oc.kraken.gy, oc.kraken.gz, 10.0, 26.0, 0, 0, 0, false);
      }
    }

    // 7. Skinwalker (Local & Remote)
    if (this.skinwalker) {
      const sw = this.skinwalker;
      if (sw.state && sw.state !== "dormant") {
        testSphere(sw, "SKINWALKER", sw.gx, sw.gy, sw.gz, 1.6, 2.2, 0, 0, 0, false);
      }
      if (sw.remoteSkinwalkers && sw.remoteSkinwalkers.size > 0) {
        for (const [, rsw] of sw.remoteSkinwalkers.entries()) {
          if (!rsw || rsw.state === "dormant") continue;
          testSphere(rsw, "SKINWALKER", rsw.gx, rsw.gy, rsw.gz, 1.6, 2.2, 0, 0, 0, false);
        }
      }
    }

    // 7b. Anomaly-09 "Plakuchiy" (Site-140 Wraith)
    const plk = KK._activePlakuchiy;
    if (plk && plk.alive && plk.mesh && plk.mesh.visible) {
      const pvx = Math.sin(plk.yaw || 0) * (plk._lastMoveSpd || 0);
      const pvz = Math.cos(plk.yaw || 0) * (plk._lastMoveSpd || 0);
      testSphere(plk, "ANOMALY-09 PLAKUCHIY", plk.gx, plk.gy, plk.gz, 1.65, 2.2, pvx, 0, pvz, true);
    }

    // 8. Savanna Mechas (EINHEIT-01/02/03)
    if (this.savannaMechas && this.savannaMechas.mechas) {
      const mechas = this.savannaMechas.mechas;
      for (let i = 0; i < mechas.length; i++) {
        const m = mechas[i];
        if (!m || (m.root && !m.root.visible)) continue;
        const gyM = m.gy !== undefined ? m.gy : this.world.getTerrainInfo(m.gx, m.gz, false).height;
        testSphere(m, (m.id || "EINHEIT").toUpperCase(), m.gx, gyM, m.gz, 32.0, 18.0, 0, 0, 0, false);
      }
    }

    // 9. Town NPCs
    if (this.townNpcs && this.townNpcs.npcs) {
      const npcs = this.townNpcs.npcs;
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        if (!n || (n.mesh && !n.mesh.visible)) continue;
        testSphere(n, "CITIZEN", n.gx, n.gy, n.gz, 1.0, 1.3, n.vx || 0, n.vy || 0, n.vz || 0, true);
      }
    }

    return best;
  },

  // #19 Unified Tank / Autocannon Raycast vs Town NPCs, Police Patrols, Wildlife & On-Foot Players
  _raycastGroundCombatTargets(ox, oy, oz, dx, dy, dz, maxT, cal, dmg, label) {
    let bestT = maxT;
    let hit = null;
    if (this.townNpcs && this.townNpcs.applyBulletHit) {
      const nH = this.townNpcs.applyBulletHit(ox, oy, oz, dx, dy, dz, bestT, dmg, this.audio, this.particles, this.ui, this, label);
      if (nH && nH.hit) { bestT = nH.t; hit = { kind: "npc", t: nH.t, x: nH.hx, y: nH.hy, z: nH.hz }; }
    }
    if (this.northIslands && this.northIslands.applyBulletHit) {
      const niH = this.northIslands.applyBulletHit(ox, oy, oz, dx, dy, dz, bestT, dmg, this.audio, this.particles, this.ui, this);
      if (niH && niH.hit) { bestT = niH.dist; hit = { kind: "npc", t: niH.dist, x: ox + dx * niH.dist, y: oy + dy * niH.dist, z: oz + dz * niH.dist }; }
    }
    if (this.militiaPatrols && this.militiaPatrols.length > 0) {
      for (const pat of this.militiaPatrols) {
        if (pat.dead) continue;
        const vx = pat.gx - ox, vy = (pat.gy + 1.2) - oy, vz = pat.gz - oz;
        const pr = vx * dx + vy * dy + vz * dz;
        if (pr < 1.5 || pr > bestT) continue;
        const p2 = (vx - dx * pr) ** 2 + (vy - dy * pr) ** 2 + (vz - dz * pr) ** 2;
        const r = pat.isTank ? 3.4 : (pat.isHeavy ? 2.9 : 2.4);
        if (p2 < r * r) { bestT = pr; hit = { kind: "patrol", t: pr, x: ox + dx * pr, y: oy + dy * pr, z: oz + dz * pr, pat }; }
      }
    }
    if (this.entities && this.entities.npcTraffic) {
      for (const tc of this.entities.npcTraffic) {
        if (!tc || tc.exploded) continue;
        // Check dismounted NPC driver / police officer on foot
        if (tc.driver && !tc.driver.dead) {
          const vx = tc.driver.gx - ox, vy = (tc.driver.gy + 1.05) - oy, vz = tc.driver.gz - oz;
          const pr = vx * dx + vy * dy + vz * dz;
          if (pr >= 1.2 && pr <= bestT) {
            const p2 = (vx - dx * pr) ** 2 + (vy - dy * pr) ** 2 + (vz - dz * pr) ** 2;
            const rad = cal >= 100 ? 1.55 : 0.95;
            if (p2 < rad * rad) {
              bestT = pr;
              hit = { kind: "npc_driver", t: pr, x: ox + dx * pr, y: oy + dy * pr, z: oz + dz * pr, tc };
            }
          }
        }
        // Check NPC vehicle body
        const vx = tc.gx - ox, vy = (tc.gy + 1.1) - oy, vz = tc.gz - oz;
        const pr = vx * dx + vy * dy + vz * dz;
        if (pr >= 1.5 && pr <= bestT) {
          const p2 = (vx - dx * pr) ** 2 + (vy - dy * pr) ** 2 + (vz - dz * pr) ** 2;
          const r = 2.6;
          if (p2 < r * r) {
            bestT = pr;
            hit = { kind: "npc_car", t: pr, x: ox + dx * pr, y: oy + dy * pr, z: oz + dz * pr, tc };
          }
        }
      }
    }
    if (this.network && this.network.remotePlayers) {
      for (const [pid, rp] of this.network.remotePlayers.entries()) {
        if (!rp.onFoot || rp.inTutorial || rp.ridingWithPeerId || rp.ridingPlanePeerId || rp.plane || rp.boat || rp.playerDead) continue;
        const tx = rp.footX !== undefined ? rp.footX : rp.gx;
        const ty = (rp.footY !== undefined ? rp.footY : rp.gy) + 1.0;
        const tz = rp.footZ !== undefined ? rp.footZ : rp.gz;
        const vx = tx - ox, vy = ty - oy, vz = tz - oz;
        const pr = vx * dx + vy * dy + vz * dz;
        if (pr < 1.5 || pr > bestT) continue;
        const ex = vx - dx * pr, ey = vy - dy * pr, ez = vz - dz * pr;
        const rad = cal >= 100 ? 1.45 : 0.90;
        if (ex * ex + ez * ez < rad * rad && Math.abs(ey) < 1.35) {
          bestT = pr;
          hit = { kind: "remote_foot", t: pr, x: ox + dx * pr, y: oy + dy * pr, z: oz + dz * pr, pid, rp };
        }
      }
    }
    if (this.planes && this.planes.checkLocalSpawnedPlaneRayHit) {
      const lpH = this.planes.checkLocalSpawnedPlaneRayHit(ox, oy, oz, dx, dy, dz, bestT, cal, dmg, this, label, false);
      if (lpH && lpH.t < bestT) {
        bestT = lpH.t;
        hit = lpH;
      }
    }
    if (hit) {
      if (hit.kind === "local_plane" && this.planes && this.planes._applyLocalSpawnedPlaneHit) {
        this.planes._applyLocalSpawnedPlaneHit(hit, cal, dmg, this, label);
      } else if (hit.kind === "patrol" && hit.pat) {
        const pat = hit.pat;
        // v32.8.0 WAR THUNDER DIRECTIONAL ARMOR & WEAKSPOTS FOR AI TANKS / BTRs!
        if ((pat.isTank || pat.isHeavy) && cal >= 20) {
          const pYaw = pat.yaw || 0;
          const fx = Math.sin(pYaw), fz = Math.cos(pYaw);
          const rx = Math.cos(pYaw), rz = -Math.sin(pYaw);
          const relX = hit.x - pat.gx, relY = hit.y - (pat.gy || 0), relZ = hit.z - pat.gz;
          const locZ = relX * fx + relZ * fz;
          const locX = relX * rx + relZ * rz;
          const toShX = -dx, toShZ = -dz;
          const sLocZ = toShX * fx + toShZ * fz;
          const sLocX = toShX * rx + toShZ * rz;
          let zName = "FRONT GLACIS", zRha = pat.isTank ? 460 : 26, zNormZ = 1, zNormX = 0, sideKey = "front";
          if (relY > (pat.isTank ? 1.85 : 1.75)) {
            zName = "TURRET"; zRha = pat.isTank ? 520 : 22; sideKey = "turret";
          } else if (Math.abs(sLocX) > Math.abs(sLocZ) * 0.85) {
            zName = "SIDE HULL"; zRha = pat.isTank ? 95 : 16; zNormZ = 0; zNormX = Math.sign(sLocX) || 1; sideKey = "side";
          } else if (sLocZ < 0) {
            zName = "REAR ENGINE"; zRha = pat.isTank ? 50 : 12; zNormZ = -1; sideKey = "rear";
          } else if (relY < 0.95 && pat.isTank) {
            zName = "LOWER GLACIS"; zRha = 220; sideKey = "front";
          }
          const cosA = Math.max(0.15, Math.min(1.0, Math.abs(sLocZ * zNormZ + sLocX * zNormX) / Math.max(0.01, Math.hypot(sLocX, sLocZ))));
          const angDeg = Math.acos(cosA) * (180 / Math.PI) + (sideKey === "front" && pat.isTank ? 28 : 0);
          const shKey = this._inferShellProfileId(cal, label);
          const ev = this.evaluateArmorHit(zRha, angDeg, shKey, hit.t, pat.isTank && sideKey === "front", sideKey);
          if (ev.verdict === "RICOCHET" || ev.verdict === "NON-PENETRATION") {
            if (this.audio && this.audio.playArmorRicochet) this.audio.playArmorRicochet(cal);
            if (this.particles) this.particles.emitCrashBurst(hit.x, hit.y, hit.z, 0.9, "rock", this.weather ? this.weather.weather : "clear");
            if (this.showCombatHitmarker) this.showCombatHitmarker("ricochet", `${ev.verdict} (${Math.round(ev.effArmor)}mm)`);
            this.showTankHitCam({
              verdict: ev.verdict, targetName: pat.isTank ? "SPETSNAZ T-72B" : "OMON BTR-80",
              zone: zName, penMm: ev.penAtRange, effMm: ev.effArmor, angleDeg: ev.rawAngle,
              sideKey, locX, locZ, modules: []
            });
          } else {
            const baseEffDmg = Math.round(dmg * (ev.penAtRange > ev.effArmor * 1.4 ? 2.4 : 1.65));
            const autoRackChance = cal >= 75 ? 1.0 : (cal >= 35 ? 0.48 : 0.30);
            const ammoRackKill = !!(pat.isTank && cal >= 20 && (sideKey === "side" || zName === "LOWER GLACIS" || (sideKey === "front" && relY < 1.35) || (pat.hp - baseEffDmg <= 0)) && ev.penAtRange > ev.effArmor * 0.98 && Math.random() < autoRackChance);
            const effDmg = ammoRackKill ? (pat.hp * 4 + 2500) : baseEffDmg;
            const modsHit = [];
            if (ammoRackKill) modsHit.push("AMMO RACK", "TURRET POP");
            else if (sideKey === "rear") modsHit.push("ENGINE", "RADIATOR");
            else if (sideKey === "turret") modsHit.push("GUN BREECH", "GUNNER");
            else if (sideKey === "side") modsHit.push("FUEL TANK", "CAROUSEL");
            else modsHit.push("DRIVER", "TRANSMISSION");
            if (ammoRackKill) {
              const ripApart = Math.random() < 0.42;
              pat.ammoRacked = true;
              const angPop = Math.random() * Math.PI * 2;
              const latSpd = 2.8 + Math.random() * 3.2;
              pat.turretPopVx = Math.cos(angPop) * latSpd;
              pat.turretPopVz = Math.sin(angPop) * latSpd;
              pat.turretPopVy = 14.5 + Math.random() * 5.0;
              pat.turretPopSpinX = (Math.random() < 0.5 ? -1 : 1) * (1.3 + Math.random() * 1.7);
              pat.turretPopSpinZ = (Math.random() < 0.5 ? -1 : 1) * (1.1 + Math.random() * 1.5);
              pat.turretPopBounced = false;
              pat.cookoffTimer = 6.5;
              pat._cookoffPopCd = 0.45;
              if (this._spawnTankCatastrophicExplosion) {
                this._spawnTankCatastrophicExplosion(pat.gx, pat.gy || 0, pat.gz, { ripApart });
              }
              if (this.audio && this.audio.playArtilleryExplosion) this.audio.playArtilleryExplosion(1.0);
              if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
            } else if (this.audio && this.audio.playArmorClang) {
              this.audio.playArmorClang(cal, false);
            }
            if (this._damageMilitiaPatrolsAt) this._damageMilitiaPatrolsAt(pat.gx, typeof pat.gy === "number" ? pat.gy : 0, pat.gz, cal >= 100 ? 6.0 : 3.5, effDmg);
            if (ammoRackKill && !pat.dead) {
              pat.hp = 0;
              pat.dead = true;
              pat.deadTimer = 18.0;
            }
            const killed = pat.dead || pat.hp <= 0;
            if (killed && this.planes && this.planes.showCritBanner) {
              const cash = pat.isTank ? 3500 : 1800;
              const xp = pat.isTank ? 200 : 110;
              this.money = (this.money || 0) + cash;
              if (this.progression && this.progression.addXp) this.progression.addXp(xp, `Destroyed ${pat.isTank ? "T-72B" : "BTR-80"}`);
              this.planes.showCritBanner("💥 TARGET DESTROYED", "kill", `${pat.isTank ? "SPETSNAZ T-72B" : "OMON BTR-80"}${ammoRackKill ? " (AMMO RACK)" : ""}  •  +$${cash.toLocaleString()}  •  +${xp} XP`);
            }
            if (this.showCombatHitmarker) this.showCombatHitmarker(killed ? "kill" : "pen", ammoRackKill ? "AMMO RACK!" : `PEN ${Math.round(ev.penAtRange)}mm`);
            this.showTankHitCam({
              verdict: killed ? (ammoRackKill ? "AMMO RACK DETONATION" : "TARGET DESTROYED") : "PENETRATION", isKill: killed,
              targetName: pat.isTank ? "SPETSNAZ T-72B" : "OMON BTR-80",
              zone: zName, penMm: ev.penAtRange, effMm: ev.effArmor, angleDeg: ev.rawAngle,
              sideKey, locX, locZ, modules: modsHit
            });
          }
        } else if (this._damageMilitiaPatrolsAt) {
          this._damageMilitiaPatrolsAt(hit.x, hit.y, hit.z, cal >= 100 ? 7.5 : 4.2, dmg);
          if (this.showCombatHitmarker) this.showCombatHitmarker("crit", `MILITIA -${dmg}`);
        }
      } else if (hit.kind === "npc_driver" && this.entities && this.entities.damageNpcCarDriver) {
        this.entities.damageNpcCarDriver(hit.tc, dmg, hit.x, hit.y, hit.z, this, label);
        if (this.showCombatHitmarker) this.showCombatHitmarker("crit", `NPC -${dmg}`);
      } else if (hit.kind === "npc_car" && this.entities && this.entities.damageNpcTraffic) {
        this.entities.damageNpcTraffic(hit.tc, dmg, hit.x, hit.y, hit.z, this, label);
        if (this.showCombatHitmarker) this.showCombatHitmarker("crit", `${hit.tc.name || "VEHICLE"} -${dmg}`);
      } else if (hit.kind === "animal" && this.entities && this.entities.hitAnimalAt) {
        this.entities.hitAnimalAt(hit.x, hit.y, hit.z, 3.8, dmg, label);
        if (this.showCombatHitmarker) this.showCombatHitmarker("crit", "TARGET HIT");
      } else if (hit.kind === "npc") {
        if (this.showCombatHitmarker) this.showCombatHitmarker("crit", "NPC HIT");
      } else if (hit.kind === "remote_foot") {
        if (this.showCombatHitmarker) this.showCombatHitmarker("crit", `HIT ${hit.rp.callsign || "PLAYER"}`);
      }
    }
    // Check all naval vessels (local spawned ships, remote PvP ships & enemy AI warships)
    if (this.boats && this.boats.raycastBoatHit) {
      const bHit = this.boats.raycastBoatHit(ox, oy, oz, dx, dy, dz, bestT, { cal, dmg, label, game: this });
      if (bHit && bHit.hit && bHit.t <= bestT) {
        return bHit;
      }
    }
    return hit;
  },

  // v32.8.0 UNIFIED WAR THUNDER SHELL PROFILES & SINGLE-SOURCE ARMOR SOLVER!

  _applyIncomingOrdnanceDamage(hx, hy, hz, shell = "he", caliberMm = 125, fromSelf = false, ox = undefined, oy = undefined, oz = undefined, shooterPeerId = null, hitInfo = null) {
    // v19.8 TANK / ROCKET / MISSILE / AUTOCANNON BLASTS VS TOWN NPCS & MILITIA PATROLS (With Militia Fines!)
    if (fromSelf) {
      const blastRad = (shell === "therm" || shell === "therm140") ? 28.0 : ((shell === "rocket122" || shell === "rlg140") ? 22.0 : (caliberMm >= 100 ? 16.5 : (caliberMm >= 23 ? 8.5 : 4.5)));
      const blastPwr = caliberMm >= 100 ? 1.45 : (caliberMm >= 23 ? 0.90 : 0.65);
      const srcLbl = `${Math.round(caliberMm)}mm ${String(shell).toUpperCase()}`;
      if (this.townNpcs && this.townNpcs.applyExplosionBlast) {
        this.townNpcs.applyExplosionBlast(hx, hy, hz, blastRad, blastPwr, this.audio, this.particles, this.ui, this, srcLbl);
      }
      if (this.northIslands && this.northIslands.applyExplosionBlast) {
        this.northIslands.applyExplosionBlast(hx, hy, hz, blastRad, caliberMm >= 100 ? 180 : 65, this.audio, this.particles, this.ui, this);
      }
      if (this._damageMilitiaPatrolsAt) {
        this._damageMilitiaPatrolsAt(hx, hy, hz, blastRad, caliberMm >= 100 ? 160 : (caliberMm >= 23 ? 48 : 25));
      }
      if (this.entities && this.entities.npcTraffic) {
        const ordDmg = caliberMm >= 100 ? 220 : (caliberMm >= 23 ? 65 : 32);
        for (const tc of this.entities.npcTraffic) {
          if (!tc || tc.exploded) continue;
          const dCar = Math.hypot(tc.gx - hx, tc.gz - hz);
          if (dCar <= blastRad && this.entities.damageNpcTraffic) {
            const fall = Math.max(0.25, 1.0 - dCar / blastRad);
            this.entities.damageNpcTraffic(tc, Math.round(ordDmg * fall), hx, hy, hz, this, srcLbl);
          }
          if (tc.driver && !tc.driver.dead && this.entities.damageNpcCarDriver) {
            const dDr = Math.hypot(tc.driver.gx - hx, tc.driver.gz - hz);
            if (dDr <= blastRad) {
              const fall = Math.max(0.3, 1.0 - dDr / blastRad);
              this.entities.damageNpcCarDriver(tc, Math.round(ordDmg * fall), hx, hy, hz, this, srcLbl);
            }
          }
        }
      }
    }
    // v19.2 AIRCRAFT DAMAGE ROUTING (Shilka AA flak, tank cannons, RPG-7V, fighter cannons & AAMs vs local planes!)
    if (this.planes && this.planes.activePlane) {
      if (fromSelf && !this.onFoot) return;
      const ap = this.planes.activePlane;
      const isDirectAir = !!(hitInfo && hitInfo.hitPeerId && this.network && hitInfo.hitPeerId === this.network.peerId);
      const dAir = Math.hypot(hx - ap.gx, hy - ap.gy, hz - ap.gz);
      const flakRad = (caliberMm >= 100) ? 26.0 : ((caliberMm >= 80) ? 18.0 : ((caliberMm >= 20) ? 16.0 : 9.0));
      if (isDirectAir || dAir <= flakRad) {
        const dmg = (caliberMm >= 100) ? 95 : ((caliberMm >= 80) ? 72 : ((caliberMm >= 23) ? 26 : Math.max(10, caliberMm * 0.9)));
        const srcLbl = caliberMm === 23 ? "ZSU-23-4 SHILKA FLAK" : `${Math.round(caliberMm)}mm ${String(shell).toUpperCase()}`;
        this.planes.damageLocalPlane(dmg, srcLbl, this);
      }
      return;
    }
    // Also route ordnance blast damage to any local parked/spawned aircraft nearby (e.g. RPG-7V / tank shell hitting parked plane!)
    if (this.planes && Array.isArray(this.planes.spawnedPlanes) && this.planes.spawnedPlanes.length > 0) {
      const planeRad = (caliberMm >= 100) ? 22.0 : ((caliberMm >= 80) ? 15.0 : 10.0);
      for (const spPlane of this.planes.spawnedPlanes) {
        if (!spPlane || spPlane === this.planes.activePlane) continue;
        const dPl = Math.hypot(hx - spPlane.gx, hy - spPlane.gy, hz - spPlane.gz);
        const spanPad = spPlane.spec ? Math.min(20, (spPlane.spec.wingspan || 14) * 0.35) : 5;
        if (dPl <= planeRad + spanPad) {
          const fall = Math.max(0.35, 1.0 - dPl / (planeRad + spanPad + 2));
          const pDmg = Math.round(((caliberMm >= 100) ? 95 : ((caliberMm >= 80) ? 75 : 32)) * fall);
          if (this.planes.damagePlaneInstance) {
            this.planes.damagePlaneInstance(spPlane, pDmg, `${Math.round(caliberMm)}mm ${String(shell).toUpperCase()}`, this);
          } else if (spPlane.modules) {
            for (const mk of Object.keys(spPlane.modules)) {
              if (spPlane.modules[mk] && typeof spPlane.modules[mk].hp === "number") {
                spPlane.modules[mk].hp = Math.max(0, spPlane.modules[mk].hp - pDmg * 0.45);
              }
            }
          }
        }
      }
    }
    if (this.onFoot && !this.playerDead) {
      const dExpF = Math.hypot(hx - this.playerFoot.x, hz - this.playerFoot.z);
      const expRad = caliberMm >= 100 ? 18.0 : (caliberMm >= 80 ? 10.0 : (caliberMm >= 23 ? 8.5 : 4.0));
      if (dExpF < expRad) {
        const splashDmg = (caliberMm >= 100 ? 95 : 42) * Math.max(0.25, 1.0 - dExpF / expRad);
        const kAng = Math.atan2(this.playerFoot.x - hx, this.playerFoot.z - hz);
        this.damageLocalPlayer(splashDmg, `${Math.round(caliberMm)}mm Blast`, { x: Math.sin(kAng) * 11, y: 5.5, z: Math.cos(kAng) * 11 }, true, shooterPeerId);
      }
      // Do NOT skip parked vehicle damage if explosion is near the player's own vehicle (e.g. RPG-7V fired on foot!)
      const nearOwnVeh = !!(this.vehicle && Math.hypot(hx - this.vehicle.pos.x, hz - this.vehicle.pos.z) <= 14.0);
      if (!nearOwnVeh && (!hitInfo || !hitInfo.hitPeerId || !this.network || hitInfo.hitPeerId !== this.network.peerId)) return;
    }
    if (!this.vehicle) return;
    const isDirectHit = !!(hitInfo && (hitInfo.selfDirect || (hitInfo.hitPeerId && this.network && hitInfo.hitPeerId === this.network.peerId)));
    if (this.onFoot && !isDirectHit && Math.hypot(hx - this.vehicle.pos.x, hz - this.vehicle.pos.z) > 14.0) return;
    const vs = this.vehicle.vState, spec = this.vehicle.spec;
    const vx = this.vehicle.pos.x, vy = this.vehicle.pos.y + 1.0, vz = this.vehicle.pos.z;
    const dist = Math.hypot(hx - vx, hz - vz);
    const dy = Math.abs(hy - vy);

    const isAp     = (shell === "ap" || shell === "ap140");
    const isHesh   = (shell === "hesh140" || shell === "hesh");
    const isTherm  = (shell === "therm" || shell === "therm140");
    const isHeat   = (shell === "heat");
    const isRocket = (shell === "rocket122" || shell === "rlg140" || isHeat);
    const isHe     = (shell === "he" || isHesh || shell === "rocket122" || shell === "rlg140");
    const isAuto   = (shell === "auto40" || shell === "auto30" || shell === "auto23" || shell === "mg" || (!isAp && !isHe && !isHeat && !isTherm && caliberMm <= 45));
    if (isAp && fromSelf) return;
    if (isDirectHit) {
      if (dist > 28.0 || dy > 14.0) return;
    } else {
      const hullApRad = Math.max(4.6, (spec.bodyLen || 6.5) * 0.65);
      const maxRad = (isAp || isHeat) ? hullApRad : (isTherm ? 32.0 : (shell === "rocket122" ? 30.0 : (caliberMm >= 180 ? 28.0 : (isHe ? 19.0 : (caliberMm >= 35 ? 6.2 : 4.2)))));
      if (dist > maxRad || dy > ((isAp || isHeat) ? 4.2 : 12.0)) return;
    }

    const vCaps = KK.getVehicleCaps ? KK.getVehicleCaps(spec) : null;
    const is140 = !!spec.isSchreckensfurst;
    const isTank = vCaps ? vCaps.isTank : !!spec.isTracked;
    const hasK5 = (spec.id === "t72" && !!(vs.upgrades && vs.upgrades.t72Kontakt5 && !(vs.stowedUpgrades && vs.stowedUpgrades.t72Kontakt5)));
    const hasSturm = !!(vs.upgrades && vs.upgrades.sturmKit && !(vs.stowedUpgrades && vs.stowedUpgrades.sturmKit));
    const hasEra = is140 || hasK5 || hasSturm;
    const isArmored = vCaps ? vCaps.isArmored : (is140 || isTank || spec.id === "btr80" || spec.id === "komodo_turret" || spec.id === "komodo_std" || spec.id === "komodo_recon" || spec.id === "shilka" || spec.id === "harimau");

    const origX = (ox !== undefined && ox !== null && isFinite(ox)) ? ox : hx;
    const origY = (oy !== undefined && oy !== null && isFinite(oy)) ? oy : hy;
    const origZ = (oz !== undefined && oz !== null && isFinite(oz)) ? oz : hz;

    // 1. AUTOMATIC DONNERSCHILD HARD-KILL APS INTERCEPT (mid-air directional EFP intercept of HE/HESH/Thermobaric/Rocket/ATGM!)
    if (is140 && !fromSelf && (isHe || isTherm || isRocket)) {
      const toSrc = new THREE.Vector3(origX - vx, origY - vy, origZ - vz);
      if (toSrc.lengthSq() < 0.25) toSrc.set(hx - vx, Math.max(1.5, hy - vy), hz - vz);
      if (toSrc.lengthSq() < 0.01) toSrc.set(0, 1, 1);
      toSrc.normalize();
      const ix = vx + toSrc.x * 7.2, iy = vy + 1.6 + Math.max(0.2, toSrc.y * 4.5), iz = vz + toSrc.z * 7.2;
      const apsOk = (this._fireDirectionalApsIntercept && this._fireDirectionalApsIntercept(ix, iy, iz, `${Math.round(caliberMm)}mm ${shell.toUpperCase()}`, { auto: true }));
      if (apsOk) {
        this._sendArmorHitAck(shooterPeerId, { outcome: "aps", zone: "APS", shell, cal: Math.round(caliberMm) });
        return;
      }
    }

    // 2. TRANSFORM INCOMING SHOT VECTOR INTO LOCAL VEHICLE FRAME (Exact OBB Face Normals + Directional Zones!)
    const invQuat = this._tmpInvQuat.copy(this.vehicle.quat).invert();
    const toShooterW = new THREE.Vector3(origX - hx, origY - hy, origZ - hz);
    if (toShooterW.lengthSq() < 0.25) {
      toShooterW.set(hx - vx, hy - vy, hz - vz);
      if (toShooterW.lengthSq() < 0.04) toShooterW.set(0, 0.2, 1).applyQuaternion(this.vehicle.quat);
    }
    toShooterW.normalize();
    const shotDirW = toShooterW.clone().negate();
    const toShooterL = toShooterW.clone().applyQuaternion(invQuat).normalize();

    const prof = this._getArmorProfile(spec, vs);
    const hasExactObb = isDirectHit && isFinite(hitInfo.lx) && isFinite(hitInfo.ly) && isFinite(hitInfo.lz) && isFinite(hitInfo.nx);
    const hitLocalPt = hasExactObb
      ? new THREE.Vector3(hitInfo.lx, hitInfo.ly, hitInfo.lz)
      : new THREE.Vector3(hx - vx, hy - this.vehicle.pos.y, hz - vz).applyQuaternion(invQuat);
    const hitH = hitLocalPt.y;
    const hitLocalZ = hitLocalPt.z;

    let zone = "FRONT";
    let zoneLabel = "FRONT GLACIS";
    let zoneRha = prof.front;
    let eraFace = "front";
    let sideSign = hitLocalPt.x < 0 ? -1 : 1;
    let isSideHit = false;
    const zoneNormalL = new THREE.Vector3(0, 0.34, 0.94).normalize();

    if (hasExactObb) {
      const fnx = hitInfo.nx, fny = hitInfo.ny, fnz = hitInfo.nz;
      if (hitInfo.part === "turret") {
        zone = "TURRET";
        // hitInfo normal is already in turret-local space (fnx=side, fny=roof, fnz=front/rear)!
        const tYaw = this.btrTurretYaw || 0;
        const cT = Math.cos(tYaw), sT = Math.sin(tYaw);
        if (fny > 0.72) {
          zone = "ROOF"; zoneLabel = "TURRET ROOF"; zoneRha = prof.roof; eraFace = null;
          zoneNormalL.set(0, 1, 0);
        } else if (Math.abs(fnx) > 0.65) {
          isSideHit = true;
          sideSign = fnx < 0 ? -1 : 1;
          zoneLabel = (sideSign < 0 ? "LEFT " : "RIGHT ") + "TURRET SIDE";
          zoneRha = prof.turretSide;
          eraFace = sideSign < 0 ? "left" : "right";
          // Rotate turret-side normal into hull local space for exact impact angle!
          zoneNormalL.set(fnx * cT + fnz * sT, 0.14, -fnx * sT + fnz * cT).normalize();
        } else if (fnz >= 0) {
          zoneLabel = "TURRET FRONT / MANTLET";
          zoneRha = prof.turretFront;
          eraFace = "front";
          zoneNormalL.set(fnx * cT + fnz * sT, 0.24, -fnx * sT + fnz * cT).normalize();
        } else {
          zoneLabel = "TURRET REAR / BUSTLE";
          zoneRha = prof.turretRear;
          eraFace = null;
          zoneNormalL.set(fnx * cT + fnz * sT, 0.08, -fnx * sT + fnz * cT).normalize();
        }
      } else {
        // Exact HULL OBB hit!
        if (fny > 0.72) {
          zone = "ROOF"; zoneLabel = "HULL DECK / ROOF"; zoneRha = prof.roof; eraFace = null;
          zoneNormalL.set(0, 1, 0);
        } else if (fny < -0.72) {
          zone = "BELLY"; zoneLabel = "BELLY PLATE"; zoneRha = prof.belly; eraFace = null;
          zoneNormalL.set(0, -1, 0);
        } else if (Math.abs(fnx) > 0.65) {
          isSideHit = true;
          sideSign = fnx < 0 ? -1 : 1;
          zoneRha = (hitLocalZ >= 0) ? prof.sideFront : prof.sideRear;
          eraFace = sideSign < 0 ? "left" : "right";
          if (isTank && hitH < 0.90) {
            zone = "TRACKS";
            zoneLabel = (sideSign < 0 ? "LEFT TRACK / LOWER SIDE" : "RIGHT TRACK / LOWER SIDE");
            zoneNormalL.set(sideSign, 0.04, 0).normalize();
          } else {
            zone = "SIDE";
            zoneLabel = (sideSign < 0 ? "LEFT " : "RIGHT ") + (hitLocalZ >= 0 ? "FRONT-SIDE HULL" : "REAR-SIDE HULL");
            zoneNormalL.set(sideSign, 0.06, 0).normalize();
          }
        } else if (fnz >= 0) {
          zone = "FRONT"; zoneLabel = "FRONT GLACIS"; zoneRha = prof.front; eraFace = "front";
          zoneNormalL.set(0, isTank ? 0.42 : 0.24, isTank ? 0.91 : 0.97).normalize();
        } else {
          zone = "REAR"; zoneLabel = "REAR ENGINE DECK"; zoneRha = prof.rear; eraFace = null;
          zoneNormalL.set(0, 0.12, -0.99).normalize();
        }
      }
    } else {
      // Fallback for blast/splash or legacy hits without OBB face metadata
      const ax = toShooterL.x, az = toShooterL.z;
      isSideHit = Math.abs(ax) > Math.abs(az) * 0.85;
      sideSign = ax < 0 ? -1 : 1;
      const isDirectBelly = (dist < 2.8 && hitH < -0.10);
      if (hitH > 2.35 && dist < 3.6) {
        zone = "ROOF"; zoneLabel = "ROOF ARMOR"; zoneRha = prof.roof; eraFace = null;
        zoneNormalL.set(0, 1, 0);
      } else if (isDirectBelly) {
        zone = "BELLY"; zoneLabel = "BELLY PLATE"; zoneRha = prof.belly; eraFace = null;
        zoneNormalL.set(0, -1, 0);
      } else if (isTank && isSideHit && hitH < 0.95) {
        zone = "TRACKS"; zoneLabel = sideSign < 0 ? "LEFT TRACK" : "RIGHT TRACK";
        zoneRha = (hitLocalZ >= 0) ? prof.sideFront : prof.sideRear;
        eraFace = sideSign < 0 ? "left" : "right";
        zoneNormalL.set(sideSign, 0.04, 0).normalize();
      } else if (isArmored && hitH > 1.50) {
        zone = "TURRET";
        if (isSideHit) {
          zoneLabel = (sideSign < 0 ? "LEFT " : "RIGHT ") + "TURRET SIDE";
          zoneRha = prof.turretSide;
          eraFace = sideSign < 0 ? "left" : "right";
          zoneNormalL.set(sideSign, 0.14, 0).normalize();
        } else if (az >= 0) {
          zoneLabel = "TURRET FRONT / MANTLET";
          zoneRha = prof.turretFront;
          eraFace = "front";
          zoneNormalL.set(0, 0.24, 0.97).normalize();
        } else {
          zoneLabel = "TURRET REAR / BUSTLE";
          zoneRha = prof.turretRear;
          eraFace = null;
          zoneNormalL.set(0, 0.10, -0.99).normalize();
        }
      } else if (isSideHit) {
        zone = "SIDE";
        zoneLabel = (sideSign < 0 ? "LEFT " : "RIGHT ") + (hitLocalZ >= 0 ? "FRONT-SIDE HULL" : "REAR-SIDE HULL");
        zoneRha = (hitLocalZ >= 0) ? prof.sideFront : prof.sideRear;
        eraFace = sideSign < 0 ? "left" : "right";
        zoneNormalL.set(sideSign, 0.06, 0).normalize();
      } else if (az >= 0) {
        zone = "FRONT"; zoneLabel = "FRONT GLACIS"; zoneRha = prof.front; eraFace = "front";
        zoneNormalL.set(0, isTank ? 0.42 : 0.24, isTank ? 0.91 : 0.97).normalize();
      } else {
        zone = "REAR"; zoneLabel = "REAR ENGINE DECK"; zoneRha = prof.rear; eraFace = null;
        zoneNormalL.set(0, 0.12, -0.99).normalize();
      }
    }

    // 3. REALISTIC SLOPED RHA + LONG-ROD APFSDS NORMALIZATION & CALIBER OVERMATCH!
    const rawCosTheta = Math.max(0.0, Math.min(1.0, Math.abs(toShooterL.dot(zoneNormalL))));
    const rawAngleDeg = Math.acos(Math.min(1.0, rawCosTheta)) * (180 / Math.PI);
    const overmatchRatio = caliberMm / Math.max(8, zoneRha);
    // Long-rod APFSDS normalizes into thin plates (caliber overmatch!) — e.g. 140mm APFSDS slices through Harimau 65-105mm side armor!
    const normDeg = isAp
      ? (4.0 + Math.min(18.0, Math.max(0, overmatchRatio - 0.85) * 14.0))
      : (isAuto ? Math.min(8.0, Math.max(0, overmatchRatio - 1.0) * 6.0) : 0);
    const impactAngleDeg = Math.max(0, rawAngleDeg - normDeg);
    const effCosTheta = Math.cos(impactAngleDeg * (Math.PI / 180));
    const fullSlopeFactor = 1.0 / Math.max(0.28, effCosTheta);
    // HESH plastic explosive squashes onto angled steel — ignores HALF of the slope angling bonus!
    const effSlopeFactor = isHesh ? (1.0 + (fullSlopeFactor - 1.0) * 0.5) : fullSlopeFactor;
    const upgModsArm = KK.UpgradeRegistry ? KK.UpgradeRegistry.computeModifiers(vs, spec) : null;
    const baseArmorMm = (zoneRha + (upgModsArm ? upgModsArm.armorBonusMm : 0)) * effSlopeFactor;

    const shotRangeM = Math.hypot(hx - origX, hy - origY, hz - origZ);
    const keFalloff = isAp ? Math.max(0.45, 1.0 - 0.11 * (shotRangeM / 1000)) : 1.0;
    const rawWeaponPen = (caliberMm >= 200) ? (isAp ? 1150 : 285)
      : (caliberMm >= 140) ? (isAp ? 920 : (isHesh ? 210 : (isTherm ? 110 : 65)))
      : (caliberMm >= 120 ? (isAp ? 540 : (isHeat ? 600 : 52))
      : (caliberMm >= 100 ? (isAp ? 440 : 48)
      : (isHeat || caliberMm >= 80 ? 320
      : (caliberMm >= 35 ? 145
      : (caliberMm >= 28 ? 82
      : (caliberMm >= 20 ? 48
      : (caliberMm >= 14 ? 32 : 20)))))));
    const weaponPenMm = rawWeaponPen * keFalloff;

    // 4. KONTAKT-5 / STURM ERA PER-SIDE REACTIVE DETONATION (Matches evaluateArmorHit: +115mm KE / +360mm HEAT / +180mm HE!)
    let eraTriggered = false;
    let eraDmgMult = 1.0;
    let eraBonusMm = 0;
    if (!this._eraCharges) this._resetEraCharges();
    if (hasEra && eraFace && this._eraCharges[eraFace] > 0 && (isHe || isHeat || isHesh || isTherm || isRocket || isAp)) {
      this._eraCharges[eraFace]--;
      eraTriggered = true;
      eraBonusMm = isAp ? 115 : (isHeat ? 360 : 180);
      eraDmgMult = isAp ? 0.80 : 0.48;
      if (this.particles) {
        this.particles.emitCrashBurst(hx, hy + 0.4, hz, 1.35, "rock", this.weather.weather);
        for (let k = 0; k < 14; k++) {
          this.particles.emitRGB(
            hx + (Math.random() - 0.5) * 1.1, hy + 0.3 + Math.random() * 0.7, hz + (Math.random() - 0.5) * 1.1,
            toShooterW.x * (5 + Math.random() * 7) + (Math.random() - 0.5) * 7,
            2.2 + Math.random() * 5.2,
            toShooterW.z * (5 + Math.random() * 7) + (Math.random() - 0.5) * 7,
            1.0, 0.68 + Math.random() * 0.25, 0.16, 0.38 + Math.random() * 0.25, -7.5, 1.4
          );
        }
      }
      if (this.audio && this.audio.playEraDetonation) this.audio.playEraDetonation();
      if (this.ui) this.ui.toast(`⚡ ERA DETONATED (${eraFace.toUpperCase()})! (${this._eraCharges[eraFace]} left)`);
    }

    const effArmorMm = baseArmorMm + eraBonusMm;
    const effPenMm = weaponPenMm;
    const hlth = vs.health;

    // 5. AUTO-RICOCHET & HEAVY MBT NON-PENETRATION (with caliber overmatch, HEAT oblique bounce & exposed track/optic chip!)
    const apRicochetAngle = (overmatchRatio >= 1.75) ? 89 : (overmatchRatio >= 1.15 ? 81 : 76);
    const heOverpressure = (caliberMm >= 180 && (isHe || isTherm));
    const apObliqueBounce = isAp && isArmored && (rawAngleDeg > apRicochetAngle || effPenMm < effArmorMm);
    const heatObliqueBounce = isHeat && isArmored && (rawAngleDeg > 80 || effPenMm < effArmorMm);
    const heNonPen = ((isHe || isTherm) && isArmored && !heOverpressure) && (effPenMm < effArmorMm * 0.92);
    const autoBounce = isAuto && (effPenMm < effArmorMm * 0.92);
    if (apObliqueBounce || heatObliqueBounce || heNonPen || autoBounce) {
      let trackSnapped = false;
      if (isAuto && isTank && (zone === "TRACKS" || (isSideHit && hitH < 1.15))) {
        const tKey = sideSign < 0 ? "trackL" : "trackR";
        const tDmg = caliberMm >= 35 ? 36 : (caliberMm >= 28 ? 26 : (caliberMm >= 20 ? 18 : 11));
        const prevT1 = (hlth[tKey] !== undefined ? hlth[tKey] : 100);
        hlth[tKey] = Math.max(0, prevT1 - tDmg);
        if (prevT1 >= 15 && hlth[tKey] < 15) {
          trackSnapped = true;
          if (this.ui) this.ui.toast(`💥 ${zoneLabel} SNAPPED BY ${Math.round(caliberMm)}mm FIRE! Repair with [X]!`, true);
        }
      } else if (isAuto && isArmored && (zone === "TURRET" || zone === "FRONT") && Math.random() < 0.35) {
        hlth.glass = Math.max(15, (hlth.glass !== undefined ? hlth.glass : 100) - (caliberMm >= 23 ? 12 : 6));
        if (this.vehicle.damageHeadlights) this.vehicle.damageHeadlights(16, 0);
      }

      const zoneNormalW = zoneNormalL.clone().applyQuaternion(this.vehicle.quat).normalize();
      const refl = shotDirW.clone().reflect(zoneNormalW).normalize();
      refl.y = Math.max(0.22, refl.y + 0.16);
      refl.normalize();
      const bounceDist = isAp ? 68 : 38;
      this._spawnTracerBeam(
        hx, hy, hz,
        hx + refl.x * bounceDist, hy + refl.y * bounceDist, hz + refl.z * bounceDist,
        isAp ? 0x7df9ff : 0xffe066,
        isAp ? 0.11 : 0.055
      );
      if (this.particles) {
        for (let k = 0; k < (isAp ? 20 : 12); k++) {
          this.particles.emitRGB(
            hx, hy + 0.15, hz,
            refl.x * (7 + Math.random() * 12) + (Math.random() - 0.5) * 7,
            2.4 + Math.random() * 5.8,
            refl.z * (7 + Math.random() * 12) + (Math.random() - 0.5) * 7,
            1.0, 0.86, 0.34, 0.34 + Math.random() * 0.22, -9.0, 1.35
          );
        }
      }
      if (this.audio && this.audio.playArmorRicochet) this.audio.playArmorRicochet(isAp ? 0.95 : 0.65);
      else if (this.audio) this.audio.playImpact(0.32);
      if (this.audio && this.audio.playArmorClang) this.audio.playArmorClang(caliberMm, true);
      if (fromSelf && (isDirectHit || (this.onFoot && dist < 8.0)) && isArmored) {
        const skRic = zone === "TURRET" ? "turret" : (zone === "SIDE" || zone === "TRACKS" ? "side" : (zone === "REAR" ? "rear" : "front"));
        this.showTankHitCam({
          verdict: "NON-PENETRATION", isKill: false,
          targetName: spec.name, zone: zoneLabel,
          penMm: Math.round(effPenMm), effMm: Math.round(effArmorMm), angleDeg: rawAngleDeg,
          sideKey: skRic, modules: trackSnapped ? ["TRACK SNAPPED"] : []
        });
        if (this.ui) this.ui.toast(`🛡️ ${zoneLabel} HELD! (${Math.round(effPenMm)}mm vs ${Math.round(effArmorMm)}mm RHAe)`);
      }
      if (!fromSelf) this._sendArmorHitAck(shooterPeerId, {
        outcome: "ricochet",
        zone: zoneLabel,
        shell,
        cal: Math.round(caliberMm),
        effArmorMm: Math.round(effArmorMm),
        penMm: Math.round(effPenMm),
        angleDeg: Math.round(rawAngleDeg),
        trackSnapped
      });
      return;
    }

    // 6. PENETRATION & DISTINCT SHELL / MODULE DAMAGE!
    const falloff = (isAp || isDirectHit) ? 1.0 : Math.max(0.18, 1.0 - (dist / Math.max(6, isTherm ? 32.0 : (caliberMm >= 180 ? 28.0 : 19.0))));
    const calMult = isAuto ? 1.0 : Math.pow(Math.max(14, caliberMm) / 125.0, 1.35);
    const maxArmMult = (!isArmored && !isTank) ? 1.45 : 1.25;
    let armorMult = Math.max(heOverpressure ? 0.36 : 0.18, Math.min(maxArmMult, effPenMm / Math.max(10, effArmorMm)));
    if (is140) armorMult = Math.min(armorMult, isTherm ? 0.58 : (heOverpressure ? 0.42 : (isHe ? 0.44 : 0.78)));
    else if (isTank) armorMult = Math.min(armorMult, isTherm ? 0.78 : (heOverpressure ? 0.68 : (isHe ? 0.64 : 1.05)));
    armorMult *= eraDmgMult;

    const baseDmg = isTherm ? 78 : (isHesh ? 64 : (isHe ? 54 : (isAp ? 58 : (caliberMm >= 35 ? 24 : (caliberMm >= 28 ? 17 : (caliberMm >= 20 ? 13 : (caliberMm >= 12 ? 9 : 6)))))));
    const dmg = baseDmg * calMult * falloff * armorMult;
    if (heOverpressure && isTank && this.ui) {
      this.ui.toast(`💥 ${Math.round(caliberMm)}mm COASTAL ARTILLERY OVERPRESSURE HIT!`, true);
    }

    if ((is140 || isTank || isArmored) && this.audio) {
      if (this.audio.playArmorClang) this.audio.playArmorClang(caliberMm, false);
      if (caliberMm >= 90 && this.audio.playConcussionMuffle) this.audio.playConcussionMuffle();
    }
    // Vision blur ONLY on actual armor penetration / overpressure while inside the vehicle (never on ricochet/non-pen!)
    if (!this.onFoot && !(this.planes && this.planes.activePlane) && !(this.boats && this.boats.activeBoat) && this.triggerShellShock && dmg >= 8) {
      this.triggerShellShock(Math.min(1.0, 0.48 + Math.min(0.52, dmg * 0.012)), caliberMm >= 80 || dmg >= 28);
    }
    // LOCATION-ACCURATE DAMAGEABLE MODULES & AMMO STOWAGE COOK-OFFS (Direct hits only for carousel/rack detonation!)
    let cookoffKind = null;
    if ((isArmored || (spec && spec.isAaVehicle)) && caliberMm >= 20) {
      const tYawRel = (this.btrTurretYaw || 0);
      const ctR = Math.cos(-tYawRel), stR = Math.sin(-tYawRel);
      const tLocX = hitLocalPt.x * ctR - hitLocalPt.z * stR;
      const tLocZ = hitLocalPt.x * stR + hitLocalPt.z * ctR;
      if (isArmored && (zone === "TURRET" || zone === "ROOF")) {
        this.tankModules.turretRing = Math.max(0, this.tankModules.turretRing - dmg * 0.90);
        this.tankModules.gunBreech  = Math.max(0, this.tankModules.gunBreech  - dmg * 0.72);
        if (Math.abs(tLocX) < 0.75 && tLocZ > 0.2) {
          this.tankModules.gunBarrel = Math.max(0, this.tankModules.gunBarrel - dmg * 0.95);
        }
        if (Math.random() < 0.35) this.tankModules.lwsSensor = Math.max(0, this.tankModules.lwsSensor - 65);
        if (Math.random() < 0.32) this.tankModules.secBarrel = Math.max(0, this.tankModules.secBarrel - 70);
      }
      const aaAmmoLeft = (vs.shilkaAmmo || 0) + (vs.shilkaSamAmmo || 0);
      const canIgniteAmmo = (caliberMm >= 80 && dmg > 14 && (isDirectHit || dist < 4.8)) ||
        (isAuto && caliberMm >= 20 && dmg > 7 && isDirectHit);
      if (canIgniteAmmo) {
        const autoIgniteScale = isAuto ? (caliberMm >= 35 ? 0.52 : 0.36) : 1.0;
        const t72AmmoLeft = (spec.id === "tm_m42_duster")
          ? (vs.shilkaAmmo || 0)
          : ((vs.t72HeAmmo || 0) + (vs.t72ApAmmo || 0) + (vs.t72ThermAmmo || 0));
        const isT72RackHit = (spec.id === "t72" && hitLocalPt.y < 1.85 && Math.abs(hitLocalPt.z) < 1.75 && zone !== "REAR" && zone !== "TURRET");
        const isTmRackHit = (spec.isTonkMuseum && ((zone === "SIDE" && Math.abs(hitLocalPt.z) < 1.8) || (zone === "TURRET" && tLocZ < -0.2)));
        const ammoFillFrac = Math.min(1.0, t72AmmoLeft / (spec.id === "tm_m42_duster" ? 120 : 24));
        const rackCookChance = (0.28 + 0.72 * ammoFillFrac) * autoIgniteScale;
        if ((isT72RackHit || isTmRackHit) && !this.turretPopActive && t72AmmoLeft > 0 && Math.random() < rackCookChance) {
          const ripApart = Math.random() < 0.42;
          this.turretPopActive = true;
          this._tankGunBlownOff = ripApart;
          const popAng = Math.random() * Math.PI * 2;
          const latSpd = 3.0 + Math.random() * 3.2;
          this.turretPopX = 0; this.turretPopY = 0; this.turretPopZ = 0;
          this.turretPopVx = Math.cos(popAng) * latSpd;
          this.turretPopVy = 15.0 + Math.random() * 5.0;
          this.turretPopVz = Math.sin(popAng) * latSpd;
          this.turretPopSpinX = (Math.random() < 0.5 ? -1 : 1) * (1.4 + Math.random() * 1.4);
          this.turretPopSpinZ = (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 1.4);
          this.turretPopBounced = false;
          vs.burnedOut = true;
          vs.t72HeAmmo = 0; vs.t72ApAmmo = 0; vs.t72ThermAmmo = 0; vs.t72CoaxAmmo = 0; vs.shilkaAmmo = 0;
          this.cookoffJetTimer = 6.8;
          this._cookoffPopCd = 0.42;
          cookoffKind = "cosmonaut";
          this.cameraShake = Math.max(this.cameraShake || 0, 2.8);
          if (this._spawnTankCatastrophicExplosion) {
            this._spawnTankCatastrophicExplosion(vx, vy, vz, { ripApart, isPlayer: true });
          }
          if (this.audio && this.audio.playTank125mmBlast) this.audio.playTank125mmBlast(155);
          if (this.audio && this.audio.playArtilleryExplosion) this.audio.playArtilleryExplosion(1.0);
          if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
          if (this.ui) this.ui.toast(
            ripApart
              ? "💥 CATASTROPHIC AMMO DETONATION!! Tank ripped apart — barrel & armor blown off!"
              : "💥 CATASTROPHIC AMMO RACK DETONATION!! Turret blown clear — hull gutted!",
            true
          );
        } else if (is140 && zone === "TURRET" && tLocZ < -0.10 && Math.random() < autoIgniteScale) {
          const hitLeft = (tLocX < 0);
          const throughBoth = isAp && Math.abs(toShooterL.x) > 0.75;
          const halve140 = () => {
            vs.p140ApAmmo = Math.floor((vs.p140ApAmmo || 0) * 0.5);
            vs.p140HeshAmmo = Math.floor((vs.p140HeshAmmo || 0) * 0.5);
            vs.p140ThermAmmo = Math.floor((vs.p140ThermAmmo || 0) * 0.5);
            vs.p140RlgAmmo = Math.floor((vs.p140RlgAmmo || 0) * 0.5);
          };
          if (throughBoth && (this.ammoRackLIntact || this.ammoRackRIntact)) {
            this.ammoRackLIntact = false; this.ammoRackRIntact = false;
            vs.p140ApAmmo = 0; vs.p140HeshAmmo = 0; vs.p140ThermAmmo = 0; vs.p140RlgAmmo = 0;
            this.cookoffJetTimer = 3.8; cookoffKind = "blowout";
            if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
            if (this.ui) this.ui.toast("🔥 BOTH 140A4 BLOW-OUT RACKS COOKED OFF! Crew safe — 0 shells left!", true);
          } else if (hitLeft && this.ammoRackLIntact) {
            this.ammoRackLIntact = false; halve140();
            this.cookoffJetTimer = 3.5; cookoffKind = "blowout";
            if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
            if (this.ui) this.ui.toast("🔥 LEFT BLOW-OUT RACK COOK-OFF! 50% ammo lost — Right rack still operational!", true);
          } else if (!hitLeft && this.ammoRackRIntact) {
            this.ammoRackRIntact = false; halve140();
            this.cookoffJetTimer = 3.5; cookoffKind = "blowout";
            if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
            if (this.ui) this.ui.toast("🔥 RIGHT BLOW-OUT RACK COOK-OFF! 50% ammo lost — Left rack still operational!", true);
          }
        } else if ((spec.id === "bm21" || spec.id === "tos1a") && ((typeof vs.bm21Rockets === "number" ? vs.bm21Rockets : (spec.id === "tos1a" ? 24 : 40)) > 0) && (zone === "TURRET" || (hitLocalPt.z < 1.2 && hitLocalPt.y > 1.15)) && Math.random() < autoIgniteScale) {
          vs.bm21Rockets = 0;
          vs.burnedOut = true;
          this.cookoffJetTimer = 5.5; cookoffKind = "grad";
          if (spec.id === "tos1a" && !this.turretPopActive) {
            this.turretPopActive = true;
            const popAng = Math.random() * Math.PI * 2;
            const latSpd = 3.2 + Math.random() * 3.0;
            this.turretPopX = 0; this.turretPopY = 0; this.turretPopZ = 0;
            this.turretPopVx = Math.cos(popAng) * latSpd;
            this.turretPopVy = 16.5 + Math.random() * 5.0;
            this.turretPopVz = Math.sin(popAng) * latSpd;
            this.turretPopSpinX = (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 1.4);
            this.turretPopSpinZ = (Math.random() < 0.5 ? -1 : 1) * (1.3 + Math.random() * 1.4);
            this.turretPopBounced = false;
            this.cameraShake = Math.max(this.cameraShake || 0, 3.0);
            if (this._spawnTankCatastrophicExplosion) this._spawnTankCatastrophicExplosion(vx, vy, vz, { ripApart: true, isPlayer: true });
          }
          if (this.particles) this.particles.emitCrashBurst(vx, vy + 1.8, vz, spec.id === "tos1a" ? 5.2 : 3.2, "rock", this.weather.weather);
          if (this.audio && this.audio.playTank125mmBlast) this.audio.playTank125mmBlast(155);
          if (this.audio && this.audio.playArtilleryExplosion) this.audio.playArtilleryExplosion(1.0);
          if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
          if (this.ui) this.ui.toast(spec.id === "tos1a" ? "💥 TOS-1A THERMOBARIC POD DETONATED!! CATASTROPHIC COOK-OFF!" : "💥 BM-21 GRAD ROCKET RACK DETONATED!! MASSIVE SECONDARY EXPLOSION!", true);
        } else if (spec.id === "spg_koalitsiya" && ((typeof vs.spgShells === "number" ? vs.spgShells : 32) > 0) && ((zone === "TURRET" && tLocZ < 0.25) || (hitLocalPt.y < 1.85 && Math.abs(hitLocalPt.z) < 1.6)) && Math.random() < autoIgniteScale) {
          vs.spgShells = 0;
          vs.burnedOut = true;
          this.cookoffJetTimer = 5.8; cookoffKind = "cosmonaut";
          if (!this.turretPopActive) {
            this.turretPopActive = true;
            const popAng = Math.random() * Math.PI * 2;
            const latSpd = 2.8 + Math.random() * 3.0;
            this.turretPopX = 0; this.turretPopY = 0; this.turretPopZ = 0;
            this.turretPopVx = Math.cos(popAng) * latSpd;
            this.turretPopVy = 15.5 + Math.random() * 4.5;
            this.turretPopVz = Math.sin(popAng) * latSpd;
            this.turretPopSpinX = (Math.random() < 0.5 ? -1 : 1) * (1.4 + Math.random() * 1.3);
            this.turretPopSpinZ = (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 1.3);
            this.turretPopBounced = false;
            this.cameraShake = Math.max(this.cameraShake || 0, 2.8);
            if (this._spawnTankCatastrophicExplosion) this._spawnTankCatastrophicExplosion(vx, vy, vz, { ripApart: false, isPlayer: true });
          }
          if (this.audio && this.audio.playTank125mmBlast) this.audio.playTank125mmBlast(155);
          if (this.audio && this.audio.playArtilleryExplosion) this.audio.playArtilleryExplosion(1.0);
          if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
          if (this.ui) this.ui.toast("💥 2S35 152mm AMMO RACK DETONATION!! Turret blown clear!", true);
        } else if (spec.isAaVehicle && aaAmmoLeft > 0 && (zone === "TURRET" || zone === "ROOF" || hitLocalPt.z < -0.4) && Math.random() < autoIgniteScale) {
          vs.shilkaAmmo = 0; vs.shilkaSamAmmo = 0;
          if (this.vehicleRig && this.vehicleRig.shilkaSamMissiles) {
            for (const m of this.vehicleRig.shilkaSamMissiles) m.visible = false;
          }
          this.cookoffJetTimer = 4.2; cookoffKind = "grad";
          this.cameraShake = Math.max(this.cameraShake || 0, 2.2);
          if (this.particles) this.particles.emitCrashBurst(vx, vy + 2.0, vz, 2.8, "rock", this.weather.weather);
          if (this.audio && this.audio.playTank125mmBlast) this.audio.playTank125mmBlast(125);
          if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
          if (this.ui) this.ui.toast("💥 SAM / AA AMMO RACK DETONATED!! Ordnance cooked off!", true);
        } else if (((spec.id === "harimau" && t72AmmoLeft > 0 && zone === "TURRET" && tLocZ < -0.1) || ((spec.id === "shilka" || spec.id === "komodo_turret") && zone === "TURRET")) && Math.random() < autoIgniteScale) {
          vs.t72HeAmmo = 0; vs.t72ApAmmo = 0; vs.t72ThermAmmo = 0; vs.shilkaAmmo = 0; vs.btrAmmo = 0;
          this.cookoffJetTimer = 3.5; cookoffKind = "blowout";
          if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
          if (this.ui) this.ui.toast("🔥 AMMO RACK BLOW-OUT! Crew survived — all ammo cooked off!", true);
        }
      }
    }
    hlth.body = Math.max(0, (hlth.body !== undefined ? hlth.body : 100) - dmg * 0.85);
    if (isArmored && !isTank && !vs.burnedOut && (hlth.body <= 0 || (caliberMm >= 80 && dmg >= 34 && isDirectHit))) {
      vs.burnedOut = true;
      vs.btrAmmo = 0;
      hlth.body = 0;
      this.cookoffJetTimer = 4.4;
      cookoffKind = "armored_burnout";
      this.cameraShake = Math.max(this.cameraShake || 0, 2.3);
      if (this._spawnTankCatastrophicExplosion) {
        this._spawnTankCatastrophicExplosion(vx, vy, vz, { ripApart: false, isPlayer: true });
      } else if (this.particles) {
        this.particles.emitCrashBurst(vx, vy + 1.6, vz, 3.8, "rock", this.weather ? this.weather.weather : "clear");
      }
      if (this.audio && this.audio.playTank125mmBlast) this.audio.playTank125mmBlast(125);
      if (this.audio && this.audio.playArtilleryExplosion) this.audio.playArtilleryExplosion(0.85);
      if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
    }
    const p = vs.parts;
    let trackSnapped = false;
    let breechShock = false;

    if (isAp) {
      // APFSDS: Pinpoint directional internal spall (+ track-to-hull punch-through when overmatching lower side!)
      let apTargets = ["radiator", "gearboxGears", "pistons", "tieRods"];
      if (zone === "REAR") {
        apTargets = ["radiator", "pistons", "headGasket", "crankshaft"];
        this.vehicle.coolantTemp = Math.min(132, (this.vehicle.coolantTemp || 85) + 24);
      } else if (zone === "SIDE") {
        apTargets = ["gearboxGears", "transferCase", "driveshaft", "pistons"];
        vs.fuel = Math.max(0, (vs.fuel || 0) - Math.min(22, 10 + dmg * 0.26));
      } else if (zone === "TURRET") {
        apTargets = ["sparkPlugs", "radiator"];
        breechShock = true;
        this.t72ReloadTimer = Math.max(this.t72ReloadTimer || 0, 0) + 3.0;
        hlth.glass = Math.max(0, (hlth.glass !== undefined ? hlth.glass : 100) - 38);
      } else if (zone === "TRACKS") {
        const punchesThrough = (effPenMm > effArmorMm * 1.35);
        apTargets = punchesThrough
          ? ["shockFL", "shockFR", "shockRL", "shockRR", "gearboxGears", "transferCase", "driveshaft"]
          : ["shockFL", "shockFR", "shockRL", "shockRR", "wheelHubs"];
        if (punchesThrough) {
          vs.fuel = Math.max(0, (vs.fuel || 0) - Math.min(18, 8 + dmg * 0.20));
        }
      }
      if (p) {
        for (const id of apTargets) {
          if (p[id]) p[id].hp = Math.max(4, p[id].hp - dmg * 1.08);
        }
      }
      if (isTank && zone === "TRACKS") {
        const tKey = sideSign < 0 ? "trackL" : "trackR";
        hlth[tKey] = Math.max(0, (hlth[tKey] !== undefined ? hlth[tKey] : 100) - Math.max(48, dmg * 1.8));
        if ((hlth[tKey] !== undefined ? hlth[tKey] : 100) < 15 && !this._trkAlreadySnapped?.[tKey]) { trackSnapped = true; if (!this._trkAlreadySnapped) this._trkAlreadySnapped = {}; this._trkAlreadySnapped[tKey] = true; }
      }
    } else if (isHe || isTherm) {
      // HE / HESH / 122mm Rockets / Thermobaric: Overpressure shockwave, heavy track snapping & optic shatter!
      const blastTargets = isTherm
        ? ["pistons", "radiator", "intercooler", "sparkPlugs", "fuelInjectors", "shockFL", "shockFR", "shockRL", "shockRR", "tieRods", "brakeSystem"]
        : ["radiator", "intercooler", "shockFL", "shockFR", "shockRL", "shockRR", "tieRods"];
      if (p) {
        for (const id of blastTargets) {
          if (p[id]) p[id].hp = Math.max(4, p[id].hp - dmg * (isHesh ? 0.80 : 0.68));
        }
      }
      hlth.glass = Math.max(0, (hlth.glass !== undefined ? hlth.glass : 100) - Math.min(80, 28 + dmg * 1.1));
      if (this.vehicle.damageHeadlights) this.vehicle.damageHeadlights(55 * falloff, 0);
      if (isTherm) this.vehicle.coolantTemp = Math.min(132, (this.vehicle.coolantTemp || 85) + 24 * falloff);
      if (isTank) {
        const trackDmg = (zone === "TRACKS" ? 72 : (zone === "SIDE" ? 56 : 38)) * falloff * (isHesh ? 1.15 : 1.0) * eraDmgMult;
        const prevHL = hlth.trackL !== undefined ? hlth.trackL : 100;
        const prevHR = hlth.trackR !== undefined ? hlth.trackR : 100;
        if (sideSign < 0 || zone === "FRONT" || zone === "REAR") hlth.trackL = Math.max(0, prevHL - trackDmg);
        if (sideSign >= 0 || zone === "FRONT" || zone === "REAR") hlth.trackR = Math.max(0, prevHR - trackDmg);
        if (!this._trkAlreadySnapped) this._trkAlreadySnapped = {};
        if (prevHL >= 15 && hlth.trackL < 15 && !this._trkAlreadySnapped.trackL) { trackSnapped = true; this._trkAlreadySnapped.trackL = true; }
        if (prevHR >= 15 && hlth.trackR < 15 && !this._trkAlreadySnapped.trackR) { trackSnapped = true; this._trkAlreadySnapped.trackR = true; }
      } else if (this.vehicle._damageTire) {
        this.vehicle._damageTire(Math.floor(Math.random() * this.vehicle.wheels.length), 68 * falloff, "shrapnel");
      }
    } else {
      // Autocannons (23/30/40mm) & 14.5mm penetrating light armor & thin civilian sheet-metal cars!
      if (p) {
        let autoTargets;
        if (!isArmored && !isTank) {
          // Thin-skinned cars suffer heavy internal spall across engine/drivetrain/fuel!
          autoTargets = zone === "REAR"
            ? ["fuelInjectors", "driveshaft", "shockRL", "shockRR", "brakeSystem"]
            : (zone === "SIDE"
              ? ["gearboxGears", "transferCase", "driveshaft", "clutchPack", "fuelInjectors", "pistons"]
              : ["radiator", "intercooler", "pistons", "headGasket", "crankshaft", "sparkPlugs", "tieRods"]);
          if (zone === "FRONT") this.vehicle.coolantTemp = Math.min(132, (this.vehicle.coolantTemp || 85) + Math.min(14, dmg * 0.45));
          if (zone === "SIDE" || zone === "REAR") vs.fuel = Math.max(0, (vs.fuel || 0) - Math.min(10, dmg * 0.22));
        } else {
          autoTargets = zone === "REAR"
            ? ["radiator", "pistons", "headGasket", "crankshaft"]
            : (zone === "SIDE" ? ["gearboxGears", "transferCase", "driveshaft", "fuelInjectors"] : ["radiator", "intercooler", "pistons", "tieRods"]);
        }
        const spallMult = (!isArmored && !isTank) ? 1.15 : 0.90;
        for (const id of autoTargets) {
          if (p[id]) p[id].hp = Math.max(4, p[id].hp - dmg * spallMult);
        }
      }
      hlth.glass = Math.max(0, (hlth.glass !== undefined ? hlth.glass : 100) - Math.min(45, dmg * 1.4));
      if (Math.random() < 0.45 && this.vehicle.damageHeadlights) this.vehicle.damageHeadlights(35, 0);
      if (isTank) {
        const tKey = sideSign < 0 ? "trackL" : "trackR";
        hlth[tKey] = Math.max(0, (hlth[tKey] !== undefined ? hlth[tKey] : 100) - dmg * 1.6);
        if ((hlth[tKey] !== undefined ? hlth[tKey] : 100) < 15 && !this._trkAlreadySnapped?.[tKey]) { trackSnapped = true; if (!this._trkAlreadySnapped) this._trkAlreadySnapped = {}; this._trkAlreadySnapped[tKey] = true; }
      } else if (vs.blownTires && vs.blownTires.length > 0) {
        // Blow tyres primarily on low wheel-level hits instead of every hood/roof hit
        const isLowWheelHit = (hitLocalPt.y < 0.72 || zone === "TRACKS");
        if (Math.random() < (isLowWheelHit ? 0.42 : 0.12)) {
          const wi = Math.floor(Math.random() * vs.blownTires.length);
          vs.blownTires[wi] = true;
        }
      }
    }

    // Phase 4: Real 3D Spall-Cone Tank Crew Damage (works on ALL penetrating zones & on-foot RPG self-tests!) & Car Driver Damage
    if (dmg > 4) {
      if (isTank && this.tankCrew) {
        const tc = this.tankCrew;
        const hasLoader = !!(spec.isTonkMuseum || spec.id === "pzkpfw_maus_m" || spec.id === "pzkpfw_tiger_m" || spec.id === "pzkpfw_kingtiger_m");
        const isRearCap = (spec.id === "pzkpfw_140a4" || spec.id === "pzkpfw_140_2");
        // Crew seat positions in vehicle-local space (matches X-Ray stations!)
        const seats = isRearCap
          ? [
              { role: "driver",    x: -0.52, y: 1.05, z: -2.05 },
              { role: "gunner",    x:  0.00, y: 1.08, z: -2.05 },
              { role: "commander", x:  0.52, y: 1.08, z: -2.05 }
            ]
          : [
              { role: "driver",    x: spec.id === "tm_m48_patton" ? 0.0 : -0.52, y: 0.92, z: 1.65 },
              { role: "gunner",    x: -0.50, y: 1.82, z:  0.34 },
              { role: "commander", x:  0.48, y: 1.94, z: -0.38 },
              ...(hasLoader ? [{ role: "loader", x: 0.52, y: 1.84, z: -0.10 }] : [])
            ];
        // Spall cone travels into the hull opposite to toShooterL
        const sDirX = -toShooterL.x, sDirY = -toShooterL.y, sDirZ = -toShooterL.z;
        const baseCDmg = dmg * (caliberMm >= 80 ? 1.85 : 1.15) * (isHeat ? 1.15 : 1.0);
        let anyCrewHit = false;
        for (let si = 0; si < seats.length; si++) {
          const st = seats[si];
          const dx = st.x - hitLocalPt.x, dy = st.y - hitLocalPt.y, dz = st.z - hitLocalPt.z;
          const distS = Math.hypot(dx, dy, dz);
          if (distS > 3.6) continue;
          const invD = 1 / Math.max(0.05, distS);
          const forwardDot = (dx * sDirX + dy * sDirY + dz * sDirZ) * invD;
          // Direct spall cone (forwardDot > 0.35) or close internal overpressure/fragmentation (<1.15m)
          if (forwardDot > 0.35 || distS < 1.15) {
            const coneW = Math.max(0.28, (forwardDot > 0.35 ? (0.45 + 0.55 * forwardDot) : 0.40) * Math.max(0.25, 1.0 - distS / 4.2));
            tc[st.role] = Math.max(0, (tc[st.role] !== undefined ? tc[st.role] : 100) - baseCDmg * coneW);
            anyCrewHit = true;
          }
        }
        // Fallback: if penetrating shot missed all cones slightly, clip nearest crewman lightly
        if (!anyCrewHit && zone !== "REAR") {
          let nearSt = seats[0], nearD = Infinity;
          for (const st of seats) {
            const d = Math.hypot(st.x - hitLocalPt.x, st.y - hitLocalPt.y, st.z - hitLocalPt.z);
            if (d < nearD) { nearD = d; nearSt = st; }
          }
          if (nearSt && nearD < 3.8) {
            tc[nearSt.role] = Math.max(0, (tc[nearSt.role] !== undefined ? tc[nearSt.role] : 100) - baseCDmg * 0.45);
          }
        }
        const aliveCnt = (tc.driver > 0 ? 1 : 0) + (tc.gunner > 0 ? 1 : 0) + (tc.commander > 0 ? 1 : 0) + (hasLoader && tc.loader > 0 ? 1 : 0);
        if (aliveCnt <= 1) {
          tc.incapacitated = true;
          tc.swapTimer = 0;
          tc.swapRole = null;
        } else if (tc.swapTimer <= 0) {
          if (tc.driver <= 0) { tc.swapTimer = 5.0; tc.swapRole = "driver"; }
          else if (tc.gunner <= 0) { tc.swapTimer = 5.0; tc.swapRole = "gunner"; }
        }
      } else if (!this.onFoot && !isTank && !isArmored && this.damageLocalPlayer) {
        // Penetrating hit into a civilian car cab hurts the driver directly (bypassVehicle = true)!
        const cabDmg = Math.max(4, Math.min(42, Math.round(dmg * 0.48)));
        this.damageLocalPlayer(cabDmg, `${Math.round(caliberMm)}mm ${shell.toUpperCase()}`, null, false, shooterPeerId || null, true);
      }
    }

    // Physical blast impulse (heavy HE/Thermobaric ordnance only, mass-scaled so autocannons NEVER fling tanks!)
    if (!isAp && !isAuto && caliberMm >= 75) {
      const ang = Math.atan2(vx - hx, vz - hz);
      const massKg = Math.max(1500, (spec && spec.massKg) || 2600);
      const massScale = Math.min(1.0, 2600 / massKg);
      const imp = (isTherm ? 24 : (isHe ? 15 : 8)) * falloff * eraDmgMult * massScale * (isTank ? 0.55 : 1.0);
      this.vehicle.applyExternalImpulse(
        Math.sin(ang) * imp,
        imp * (isTank ? 0.14 : 0.35),
        Math.cos(ang) * imp,
        (Math.random() - 0.5) * 2.4 * falloff * massScale
      );
    }
    this.cameraShake = Math.max(this.cameraShake, Math.min(1.1, 0.35 + falloff * 0.7));
    if (this.audio && this.audio.playImpact) this.audio.playImpact(Math.min(1.0, 0.45 + falloff * 0.55));

    if (this.ui && !fromSelf) {
      if (breechShock) {
        this.ui.toast(`💥 ${zoneLabel} PENETRATED! Breech shock (+3.0s reload delay)!`, true);
      } else if (trackSnapped) {
        this.ui.toast(`💥 ${zoneLabel} HIT — TANK TRACK SNAPPED! Repair with [X]!`, true);
      } else if (!eraTriggered) {
        this.ui.toast(`💥 ${zoneLabel} PENETRATED! ${Math.round(caliberMm)}mm ${shell.toUpperCase()} (${Math.round(effPenMm)}mm vs ${Math.round(effArmorMm)}mm eff)`, true);
      }
    }

    if (fromSelf && isArmored && (isDirectHit || (this.onFoot && dist < 10.0))) {
      const skHit = zone === "TURRET" ? "turret" : (zone === "SIDE" || zone === "TRACKS" ? "side" : (zone === "REAR" ? "rear" : "front"));
      const hitMods = [];
      if (cookoffKind) hitMods.push("AMMO RACK DETONATION");
      if (trackSnapped) hitMods.push("TRACK SNAPPED");
      if (breechShock) hitMods.push("GUN BREECH");
      if (zone === "REAR") hitMods.push("ENGINE", "RADIATOR");
      else if (zone === "TURRET") hitMods.push("TURRET RING", "CREW");
      else if (hitMods.length === 0) hitMods.push("INTERNAL SPALL");
      this.showTankHitCam({
        verdict: cookoffKind ? "AMMO RACK DETONATION" : "PENETRATION",
        isKill: !!cookoffKind,
        targetName: spec.name,
        zone: zoneLabel,
        penMm: Math.round(effPenMm),
        effMm: Math.round(effArmorMm),
        angleDeg: rawAngleDeg,
        sideKey: skHit,
        modules: hitMods
      });
    }

    if (!fromSelf) {
      this._sendArmorHitAck(shooterPeerId, {
        outcome: eraTriggered ? "era" : (trackSnapped ? "track_snap" : "pen"),
        zone: zoneLabel,
        shell,
        cal: Math.round(caliberMm),
        effArmorMm: Math.round(effArmorMm),
        penMm: Math.round(effPenMm),
        breechShock,
        trackSnapped,
        cookoff: cookoffKind
      });
    }
  },

  _applyTreeBallistics(gx, gy, gz, dmg, blastRad = 0, dirX = 1, dirZ = 0) {
    if (!this.world || !this.world.damageTreesAt) return { hit: false, broken: [] };
    const tr = this.world.damageTreesAt(gx, gy, gz, dmg, blastRad, dirX, dirZ);
    if (tr.broken && tr.broken.length > 0) {
      if (this.audio && this.audio.playWoodSnap) this.audio.playWoodSnap();
      for (const b of tr.broken) {
        if (this.particles) this.particles.emitCrashBurst(b.x, b.y + 1.4, b.z, 1.2, "gravel", this.weather.weather);
        if (this.network) this.network.send({ type: "tree_break", treeId: b.treeId, x: +b.x.toFixed(1), y: +b.y.toFixed(1), z: +b.z.toFixed(1), dirX: +(b.dirX || 1).toFixed(2), dirZ: +(b.dirZ || 0).toFixed(2) });
      }
    } else if (tr.hit && blastRad <= 0.5 && this.particles) {
      this.particles.emitCrashBurst(gx, gy, gz, 0.45, "gravel", this.weather.weather);
    }
    return tr;
  },

  _getApsMaxCharges(vid) {
    if (vid === "p1000_ratte") return 32;
    if (vid === "pzkpfw_140_2" || vid === "pzkpfw_maus_m") return 20;
    return 16;
  },

  _getApsCharges(vsOverride = null) {
    const vs = vsOverride || (this.vehicle && this.vehicle.vState);
    const vid = vs ? vs.vehicleId : "";
    const maxC = this._getApsMaxCharges(vid);
    if (vs) {
      if (typeof vs.apsCharges !== "number") vs.apsCharges = maxC;
      this._apsCharges = vs.apsCharges;
      return vs.apsCharges;
    }
    if (typeof this._apsCharges !== "number") this._apsCharges = maxC;
    return this._apsCharges;
  },

  _selectClosestApsQuadrant(threatX, threatY, threatZ) {
    const vx = this.vehicle ? this.vehicle.pos.x : 0;
    const vy = this.vehicle ? this.vehicle.pos.y : 0;
    const vz = this.vehicle ? this.vehicle.pos.z : 0;
    const invQ = this._tmpInvQuat ? this._tmpInvQuat.copy(this.vehicle.quat).invert() : this.vehicle.quat.clone().invert();
    const toThreatLocal = new THREE.Vector3(threatX - vx, threatY - (vy + 2.2), threatZ - vz);
    if (toThreatLocal.lengthSq() < 0.01) toThreatLocal.set(0, 0.2, 1);
    toThreatLocal.applyQuaternion(invQ);
    // Rotate into turret-local frame (undo turret yaw around +Y)
    const ty = -(this.btrTurretYaw || 0);
    const cY = Math.cos(ty), sY = Math.sin(ty);
    const tx = toThreatLocal.x * cY + toThreatLocal.z * sY;
    const tz = -toThreatLocal.x * sY + toThreatLocal.z * cY;
    const tDir = new THREE.Vector3(tx, Math.max(-0.2, toThreatLocal.y), tz).normalize();

    // Standard 4 turret corner emitters matching buildHardKillApsRig: 0=FL, 1=FR, 2=RL, 3=RR
    const corners = [
      { idx: 0, label: "FL", x: -1.45, y: 2.35, z:  1.35 },
      { idx: 1, label: "FR", x:  1.45, y: 2.35, z:  1.35 },
      { idx: 2, label: "RL", x: -1.45, y: 2.35, z: -1.75 },
      { idx: 3, label: "RR", x:  1.45, y: 2.35, z: -1.75 }
    ];
    let best = corners[0], bestDot = -Infinity;
    for (let i = 0; i < corners.length; i++) {
      const c = corners[i];
      const out = new THREE.Vector3(c.x, 0.22, c.z).normalize();
      const d = out.dot(tDir);
      if (d > bestDot) { bestDot = d; best = c; }
    }
    // Transform selected corner muzzle back into world coordinates
    const turYaw = this.btrTurretYaw || 0;
    const cT = Math.cos(turYaw), sT = Math.sin(turYaw);
    const mxL = best.x * cT + best.z * sT;
    const mzL = -best.x * sT + best.z * cT;
    const muzzle = new THREE.Vector3(mxL, best.y, mzL).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
    const dirW = new THREE.Vector3(threatX - muzzle.x, threatY - muzzle.y, threatZ - muzzle.z);
    if (dirW.lengthSq() < 0.04) {
      const outL = new THREE.Vector3(best.x * cT + best.z * sT, 0.25, -best.x * sT + best.z * cT).normalize();
      dirW.copy(outL).applyQuaternion(this.vehicle.quat).normalize();
    } else {
      dirW.normalize();
    }
    return { idx: best.idx, label: best.label, muzzle, dirW };
  },

  _fireDirectionalApsIntercept(threatX, threatY, threatZ, threatLabel = "THREAT", opts = {}) {
    if (!this.vehicle || !this.vehicle.vState) return false;
    const now = performance.now() * 0.001;
    const vs = this.vehicle.vState;
    const maxC = this._getApsMaxCharges(vs.vehicleId);
    const curC = this._getApsCharges(vs);
    if (curC <= 0) {
      if (!opts.auto && this.ui) this.ui.toast(`⚡ DONNERSCHILD APS DEPLETED (0/${maxC}) — Rearm at Garage!`, true);
      return false;
    }
    if (this._apsCooldownUntil && now < this._apsCooldownUntil) return false;

    vs.apsCharges = curC - 1;
    this._apsCharges = vs.apsCharges;
    this._apsCooldownUntil = now + (opts.auto ? 0.65 : 1.15);

    const quad = this._selectClosestApsQuadrant(threatX, threatY, threatZ);
    this.apsActiveIdx = quad.idx;
    this.apsFlashTimer = 0.55;
    if (this.audio && this.audio.playApsIntercept) this.audio.playApsIntercept();
    this.cameraShake = Math.max(this.cameraShake || 0, 0.28);

    // Directional Hard-Kill EFP Counter-Munition: single tracer + focused tungsten shrapnel fan + airburst!
    const mx = quad.muzzle.x, my = quad.muzzle.y, mz = quad.muzzle.z;
    const dist = Math.hypot(threatX - mx, threatY - my, threatZ - mz);
    const clampDist = Math.max(5.5, Math.min(dist, 24.0));
    const ix = mx + quad.dirW.x * clampDist;
    const iy = my + quad.dirW.y * clampDist;
    const iz = mz + quad.dirW.z * clampDist;

    if (this._spawnTracerBeam) {
      this._spawnTracerBeam(mx, my, mz, ix, iy, iz, 0x80f0ff, 0.09);
      this._spawnTracerBeam(mx, my, mz, ix, iy, iz, 0xffd166, 0.055);
    }
    if (this.particles) {
      this.particles.emitCrashBurst(ix, iy, iz, 1.55, "rock", this.weather ? this.weather.weather : "clear");
      // Focused tungsten shrapnel + cyan-gold plasma flash at the intercept point
      for (let k = 0; k < 14; k++) {
        const cyan = (k % 3 === 0);
        this.particles.emitRGB(
          ix + (Math.random() - 0.5) * 0.9, iy + (Math.random() - 0.5) * 0.8, iz + (Math.random() - 0.5) * 0.9,
          quad.dirW.x * (9 + Math.random() * 11) + (Math.random() - 0.5) * 8,
          1.4 + Math.random() * 5.2,
          quad.dirW.z * (9 + Math.random() * 11) + (Math.random() - 0.5) * 8,
          cyan ? 0.45 : 1.0, cyan ? 0.96 : (0.76 + Math.random() * 0.22), cyan ? 1.0 : 0.26,
          0.34 + Math.random() * 0.22, -6.5, 0.85
        );
      }
      // Crisp cordite airburst smoke puff at launcher & intercept
      this.particles.emitRGB(mx, my, mz, quad.dirW.x * 2.5, 1.2, quad.dirW.z * 2.5, 0.78, 0.78, 0.76, 1.4, 0.35, 0.95);
      this.particles.emitRGB(ix, iy, iz, quad.dirW.x * 1.8, 1.8, quad.dirW.z * 1.8, 0.72, 0.72, 0.70, 2.4, 0.45, 1.45);
    }
    if (this.ui && !opts.silent) {
      const modeTag = opts.auto ? "AUTO-APS" : "APS";
      this.ui.toast(`🛡️ ${modeTag} [${quad.label}] INTERCEPTED ${threatLabel}! (${vs.apsCharges}/${maxC} rds)`);
    }
    return true;
  },

  triggerDonnerschildAps() {
    if (!this.vehicle || !this.vehicle.vState) return;
    const vx = this.vehicle.pos.x, vy = this.vehicle.pos.y, vz = this.vehicle.pos.z;
    // Find nearest threat within 55m so manual [G] fires ONLY the closest corner launcher toward it!
    let bestThreat = null, bestDist = Infinity;
    if (this.cryptids && Array.isArray(this.cryptids.projectiles)) {
      for (let i = 0; i < this.cryptids.projectiles.length; i++) {
        const pr = this.cryptids.projectiles[i];
        const d = Math.hypot(pr.gx - vx, pr.gz - vz);
        if (d < 52 && d < bestDist) {
          bestDist = d;
          bestThreat = { kind: "cryptid", idx: i, obj: pr, x: pr.gx, y: pr.gy, z: pr.gz, label: "PROJECTILE" };
        }
      }
    }
    if (this.aiFortress && Array.isArray(this.aiFortress.activeShells)) {
      for (let i = 0; i < this.aiFortress.activeShells.length; i++) {
        const sh = this.aiFortress.activeShells[i];
        const d = Math.hypot(sh.gx - vx, sh.gz - vz);
        if (d < 55 && d < bestDist) {
          bestDist = d;
          bestThreat = { kind: "fortress", idx: i, obj: sh, x: sh.gx, y: sh.gy, z: sh.gz, label: "COASTAL SHELL" };
        }
      }
    }
    if (this.planes && Array.isArray(this.planes.activeMissiles)) {
      for (let i = 0; i < this.planes.activeMissiles.length; i++) {
        const ms = this.planes.activeMissiles[i];
        if (!ms || ms.fromLocalTank || ms.fromLocal || ms.fromPlayer) continue;
        const mx = ms.gx !== undefined ? ms.gx : (ms.x || 0);
        const my = ms.gy !== undefined ? ms.gy : (ms.y || vy + 2);
        const mz = ms.gz !== undefined ? ms.gz : (ms.z || 0);
        const d = Math.hypot(mx - vx, mz - vz);
        if (d < 58 && d < bestDist) {
          bestDist = d;
          bestThreat = { kind: "missile", idx: i, obj: ms, x: mx, y: my, z: mz, label: "MISSILE" };
        }
      }
    }

    if (bestThreat) {
      if (this._fireDirectionalApsIntercept(bestThreat.x, bestThreat.y, bestThreat.z, bestThreat.label, { auto: false })) {
        if (bestThreat.kind === "cryptid") {
          if (bestThreat.obj.mesh) this.scene.remove(bestThreat.obj.mesh);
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
        } else if (bestThreat.kind === "missile") {
          if (bestThreat.obj.mesh) this.scene.remove(bestThreat.obj.mesh);
          this.planes.activeMissiles.splice(bestThreat.idx, 1);
        }
        if (this.skinwalker) this.skinwalker.repel(this.audio);
      }
      return;
    }

    // No active projectile nearby: fire a single directional counter-measure pulse along turret aim direction
    const turYaw = this.btrTurretYaw || 0;
    const fwdL = new THREE.Vector3(Math.sin(turYaw) * 9.0 + 1.2, 2.8, Math.cos(turYaw) * 9.0).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
    if (this._fireDirectionalApsIntercept(fwdL.x, fwdL.y, fwdL.z, "FORWARD SECTOR", { auto: false })) {
      if (this.skinwalker) this.skinwalker.repel(this.audio);
    }
  },

  _hitOceanCryptids(rx, ry, rz, dmg = 22) {
    if (!this.oceanCryptids) return { hit: false };
    const ab = this.boats ? this.boats.activeBoat : null;
    const ax = ab ? ab.gx : this.vehicle.pos.x;
    const az = ab ? ab.gz : this.vehicle.pos.z;
    return this.oceanCryptids.applyWeaponHit(rx, ry, rz, dmg, ax, az, this.network ? this.network.peerId : "__local__", this.audio, this.ui, this.network);
  }
});
