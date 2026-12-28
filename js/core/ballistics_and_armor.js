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
        tmSt.t72SmokeCharges = spK.hasSmoke ? 6 : 0;
        tmSt._tmAmmoInited = true;
      }
    }
    this.ammoRackLIntact = true; this.ammoRackRIntact = true;
    if (this.ownedVehicles.pzkpfw_140a4) { const p = this.ownedVehicles.pzkpfw_140a4; p.p140ApAmmo = 14; p.p140HeshAmmo = 10; p.p140ThermAmmo = 8; p.p140RlgAmmo = 8; p.p140AutoAmmo = 240; }
    if (this.ownedVehicles.pzkpfw_140_2) { const e = this.ownedVehicles.pzkpfw_140_2; e.p140ApAmmo = 28; e.p140HeshAmmo = 20; e.p140ThermAmmo = 16; e.p140RlgAmmo = 16; e.p140SiegeRockets = 18; e.p140AutoAmmo = 600; }
    if (this.ownedVehicles.pzkpfw_maus_m) { const m = this.ownedVehicles.pzkpfw_maus_m; m.p140ApAmmo = 28; m.p140HeshAmmo = 20; m.p140ThermAmmo = 16; m.p140RlgAmmo = 16; m.p140AutoAmmo = 450; }
    if (this.ownedVehicles.pzkpfw_tiger_m) { const t = this.ownedVehicles.pzkpfw_tiger_m; t.p140ApAmmo = 20; t.p140HeshAmmo = 14; t.p140ThermAmmo = 10; t.p140RlgAmmo = 10; t.p140AutoAmmo = 350; }
    if (this.ownedVehicles.pzkpfw_kingtiger_m) { const kt = this.ownedVehicles.pzkpfw_kingtiger_m; kt.p140ApAmmo = 24; kt.p140HeshAmmo = 16; kt.p140ThermAmmo = 12; kt.p140RlgAmmo = 12; kt.p140AutoAmmo = 400; }
    if (this.ownedVehicles.p1000_ratte) { const rt = this.ownedVehicles.p1000_ratte; rt.p140ApAmmo = 64; rt.p140HeshAmmo = 48; rt.p140ThermAmmo = 32; rt.p140RlgAmmo = 32; rt.p140SiegeRockets = 40; rt.p140AutoAmmo = 1200; }
    const curVs = this.vehicle.vState;
    const curSp = this.vehicle && this.vehicle.spec;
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
      curVs.t72SmokeCharges = curSp.hasSmoke ? 6 : 0;
      toastMsg = `${curSp.gunName} RESUPPLIED: 35x ${curSp.ammoLabelAP}, 25x ${curSp.ammoLabelHE}, 600x Coax (-$1,800)!`;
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
    if (this.vehicle.vState.vehicleId === "bm21") {
      const vs = this.vehicle.vState;
      vs.bm21FireMode = (vs.bm21FireMode === "salvo") ? "single" : "salvo";
      this.audio.playWrench();
      this.ui.toast(vs.bm21FireMode === "salvo"
        ? "BM-21 GRAD FIRE MODE [R]: FULL KATYUSHA RIPPLE SALVO (10-Rocket Barrage!)"
        : "BM-21 GRAD FIRE MODE [R]: PRECISION SINGLE ROCKET");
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

  _spawnSmokeScreenAt(gx, gy, gz, yaw) {
    const geo = this._smokeCloudGeo || (this._smokeCloudGeo = new THREE.SphereGeometry(2.6, 8, 7));
    for (let i = -2; i <= 2; i++) {
      const ang = yaw + i * 0.24;
      const dist = 10 + Math.abs(i) * 2.5;
      const sx = gx + Math.sin(ang) * dist, sz = gz + Math.cos(ang) * dist;
      const sy = this.world.getTerrainInfo(sx, sz, false).height + 2.4;
      const mat = new THREE.MeshLambertMaterial({ color: 0xdce4eb, transparent: true, opacity: 0.72, depthWrite: false });
      const m = new THREE.Mesh(geo, mat);
      this.scene.add(m);
      this.smokeClouds.push({ gx: sx, gy: sy, gz: sz, scale: 0.6, life: 16.0, maxLife: 16.0, mesh: m });
    }
  },

  launchT72Smoke() {
    const isTmSm = !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isTonkMuseum && this.vehicle.spec.hasSmoke);
    if (this.onFoot || (this.vehicle.vState.vehicleId !== "t72" && this.vehicle.vState.vehicleId !== "harimau" && !isTmSm)) return;
    const vs = this.vehicle.vState;
    if (isTmSm && vs.t72SmokeCharges === undefined) vs.t72SmokeCharges = 6;
    if ((vs.t72SmokeCharges || 0) <= 0) {
      this.ui.toast("Out of 81mm Tucha Smoke Grenades! Resupply at a Town Garage!", true); return;
    }
    vs.t72SmokeCharges--;
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(this.vehicle.quat);
    const yaw = Math.atan2(fwd.x, fwd.z) + this.btrTurretYaw;
    this._spawnSmokeScreenAt(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, yaw);
    this.audio.playSmokePop();
    // Smoke screen masks you from Klaxon Stalker, Yeti & T-Rex!
    if (this.cryptids) {
      for (const k of ["sirenhead", "yeti", "trex"]) this.cryptids.applyRemoteCounter(k, 2.5);
      if (this.skinwalker) this.skinwalker.repel(this.audio);
    }
    this.network.send({ type: "smoke_pop", x: +this.vehicle.pos.x.toFixed(1), y: +this.vehicle.pos.y.toFixed(1), z: +this.vehicle.pos.z.toFixed(1), yaw: +yaw.toFixed(2) });
    this.ui.toast(`81mm TUCHA SMOKE DEPLOYED! (${vs.t72SmokeCharges} salvos left)`);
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
    const maxP = (vid === "shilka") ? 1.48 : (vid === "bm21" ? 0.78 : (isModTank ? 0.38 : (isT72Mz ? 0.35 : 0.55)));
    const pitch = Math.max(minP, Math.min(maxP, this.btrAimPitch || 0));

    // Local barrel direction inside chassis space (+Z forward, +Y up)
    const dirLocal = new THREE.Vector3(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch)
    ).normalize();

    let pivotLocal, barrelLen, evacLen = 0;
    if (vid === "p1000_ratte" && this.vehicleRig && this.vehicleRig.tankMainFlash && this.vehicleRig.tankGunPitch) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const tipS = new THREE.Vector3();
      const pivS = new THREE.Vector3();
      const qGP  = new THREE.Quaternion();
      this.vehicleRig.tankMainFlash.getWorldPosition(tipS);
      this.vehicleRig.tankGunPitch.getWorldPosition(pivS);
      this.vehicleRig.tankGunPitch.getWorldQuaternion(qGP);
      const dirW = new THREE.Vector3(0, 0, 1).applyQuaternion(qGP).normalize();
      const tipWorld   = new THREE.Vector3(tipS.x + this.world.originX, tipS.y, tipS.z + this.world.originZ);
      const pivotWorld = new THREE.Vector3(pivS.x + this.world.originX, pivS.y, pivS.z + this.world.originZ);
      const evacWorld  = pivotWorld.clone().addScaledVector(dirW, 6.2);
      return { tipWorld, evacWorld, pivotWorld, dirWorld: dirW };
    } else if (this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst) {
      pivotLocal = new THREE.Vector3(Math.sin(yaw) * 2.08, 2.16, -0.38 + Math.cos(yaw) * 2.08);
      barrelLen = 6.35;
      evacLen = 3.08;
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

  // True Gunner Optic Zeroing: converges barrel shot onto exact crosshair target (zero parallax miss!)
  _getConvergedAimDir(rayOrig, maxRange, fallbackDir) {
    if (!this.mouseAimHeld || !this.camera || (this.turretSlewErrorDeg || 0) > 6.0) return fallbackDir;
    const cDir = new THREE.Vector3();
    this.camera.getWorldDirection(cDir);
    const cOrigX = this.camera.position.x + this.world.originX;
    const cOrigY = this.camera.position.y;
    const cOrigZ = this.camera.position.z + this.world.originZ;
    let aimX = cOrigX + cDir.x * maxRange;
    let aimY = cOrigY + cDir.y * maxRange;
    let aimZ = cOrigZ + cDir.z * maxRange;
    const obbC = this._raycastRemotePlayersOBB(cOrigX, cOrigY, cOrigZ, cDir.x, cDir.y, cDir.z, maxRange);
    if (obbC) {
      aimX = obbC.x; aimY = obbC.y; aimZ = obbC.z;
    } else {
      for (let s = 12; s <= maxRange; s += 10) {
        const tx = cOrigX + cDir.x * s, ty = cOrigY + cDir.y * s, tz = cOrigZ + cDir.z * s;
        const gh = this.world.getTerrainInfo(tx, tz, false).height;
        if (ty <= gh) { aimX = tx; aimY = gh; aimZ = tz; break; }
      }
    }
    const conv = new THREE.Vector3(aimX - rayOrig.x, aimY - rayOrig.y, aimZ - rayOrig.z);
    if (conv.lengthSq() < 1.0) return fallbackDir;
    conv.normalize();
    if (conv.dot(fallbackDir) < 0.955) return fallbackDir; // Respect physical barrel traverse/depression limits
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
      const rad = Math.max(4.5, (sc.scale || 1.0) * 6.5);
      const sx = sc.gx - ox, sy = (sc.gy + 2.2) - oy, sz = sc.gz - oz;
      const t = sx * dx + sy * dy + sz * dz;
      if (t < 0 || t > maxDist) continue;
      const px = ox + dx * t - sc.gx, py = oy + dy * t - (sc.gy + 2.2), pz = oz + dz * t - sc.gz;
      if (px * px + py * py + pz * pz <= rad * rad) return true;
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
  _getShellProfiles() {
    if (!KK.SHELL_PROFILES) {
      KK.SHELL_PROFILES = {
        pzfz140:   { id: "pzfz140",   name: "140mm PzFz-140 APFSDS",  cal: 140, type: "ap",   pen0: 920, vel: 1850, dropPerKm: 0.08 },
        nav406:    { id: "nav406",    name: "406mm B-37 Naval AP",    cal: 406, type: "ap",   pen0: 720, vel: 830,  dropPerKm: 0.05 },
        nav305:    { id: "nav305",    name: "305mm Obukhovskii AP",   cal: 305, type: "ap",   pen0: 510, vel: 762,  dropPerKm: 0.06 },
        nav127:    { id: "nav127",    name: "127mm Naval SAP-AP",     cal: 127, type: "ap",   pen0: 210, vel: 792,  dropPerKm: 0.09 },
        l27_120:   { id: "l27_120",   name: "120mm L27A1 APFSDS",     cal: 120, type: "ap",   pen0: 565, vel: 1650, dropPerKm: 0.10 },
        "3bm42":   { id: "3bm42",     name: "125mm 3BM42 APFSDS",     cal: 125, type: "ap",   pen0: 540, vel: 1700, dropPerKm: 0.11 },
        m1060:     { id: "m1060",     name: "105mm M1060 APFSDS",     cal: 105, type: "ap",   pen0: 440, vel: 1520, dropPerKm: 0.13 },
        l23_120:   { id: "l23_120",   name: "120mm L23 APFSDS",       cal: 120, type: "ap",   pen0: 410, vel: 1534, dropPerKm: 0.12 },
        dm33_105:  { id: "dm33_105",  name: "105mm DM33 APFSDS",      cal: 105, type: "ap",   pen0: 408, vel: 1455, dropPerKm: 0.13 },
        l28_105:   { id: "l28_105",   name: "105mm L28A1 APDS",       cal: 105, type: "ap",   pen0: 303, vel: 1478, dropPerKm: 0.17 },
        pzgr39_75: { id: "pzgr39_75", name: "75mm PzGr.39/42 APCBC",  cal: 75,  type: "ap",   pen0: 192, vel: 935,  dropPerKm: 0.22 },
        pzgr39_88: { id: "pzgr39_88", name: "88mm PzGr.39 APCBC",     cal: 88,  type: "ap",   pen0: 165, vel: 773,  dropPerKm: 0.21 },
        m62_76:    { id: "m62_76",    name: "76mm M62 APCBC",         cal: 76,  type: "ap",   pen0: 149, vel: 792,  dropPerKm: 0.23 },
        br365_85:  { id: "br365_85",  name: "85mm BR-365A APHEBC",    cal: 85,  type: "ap",   pen0: 148, vel: 792,  dropPerKm: 0.22 },
        "3bk29":   { id: "3bk29",     name: "125mm 3BK29 HEAT-FS",    cal: 125, type: "heat", pen0: 600, vel: 915,  dropPerKm: 0.00 },
        hesh140:   { id: "hesh140",   name: "140mm HESH-140",         cal: 140, type: "hesh", pen0: 210, vel: 780,  dropPerKm: 0.00 },
        "3of26":   { id: "3of26",     name: "125mm 3OF26 HE-FRAG",    cal: 125, type: "he",   pen0: 52,  vel: 850,  dropPerKm: 0.00 },
        pg7v:      { id: "pg7v",      name: "85mm PG-7V RPG-7 HEAT",  cal: 85,  type: "heat", pen0: 280, vel: 295,  dropPerKm: 0.00 },
        ap40:      { id: "ap40",      name: "40mm AutoKanone AP",     cal: 40,  type: "ap",   pen0: 145, vel: 1200, dropPerKm: 0.18 },
        ap30:      { id: "ap30",      name: "30mm 3UBR8 APDS",        cal: 30,  type: "ap",   pen0: 82,  vel: 970,  dropPerKm: 0.22 }
      };
    }
    return KK.SHELL_PROFILES;
  },

  _inferShellProfileId(cal, label = "") {
    const l = String(label || "").toLowerCase();
    if (l.includes("hesh")) return "hesh140";
    if (l.includes("heat") || l.includes("rpg")) return cal >= 100 ? "3bk29" : "pg7v";
    if (l.includes("he") || l.includes("frag") || l.includes("therm")) return "3of26";
    if (cal >= 135) return "pzfz140";
    if (cal >= 120) return "3bm42";
    if (cal >= 100) return "m1060";
    if (cal >= 35) return "ap40";
    return "ap30";
  },

  evaluateArmorHit(zoneRha, rawAngleDeg, shellId = "3bm42", rangeM = 500, hasEra = false, eraFace = null) {
    const profs = this._getShellProfiles();
    const sh = profs[shellId] || profs["3bm42"];
    const cal = sh.cal || 125;
    const isAp = (sh.type === "ap");
    const isHesh = (sh.type === "hesh");
    const isHeat = (sh.type === "heat");
    const isHe = (sh.type === "he");
    const penAtRange = Math.round(sh.pen0 * Math.max(0.45, 1.0 - (sh.dropPerKm || 0) * (Math.max(0, rangeM) / 1000)));
    const overmatchRatio = cal / Math.max(8, zoneRha);
    const normDeg = isAp
      ? (4.0 + Math.min(18.0, Math.max(0, overmatchRatio - 0.85) * 14.0))
      : 0;
    const clampedRaw = Math.max(0, Math.min(89, rawAngleDeg || 0));
    const impactAngle = Math.max(0, clampedRaw - normDeg);
    const cosEff = Math.cos(impactAngle * (Math.PI / 180));
    const fullSlope = 1.0 / Math.max(0.28, cosEff);
    const effSlope = isHesh ? (1.0 + (fullSlope - 1.0) * 0.5) : fullSlope;
    // Kontakt-5 / STURM heavy ERA degrades BOTH CE (+360mm) and KE (+115mm)!
    const eraActive = !!(hasEra && eraFace);
    const eraBonus = eraActive ? (isAp ? 115 : (isHeat ? 360 : 180)) : 0;
    const effArmor = Math.round(zoneRha * effSlope + eraBonus);
    const ricAngle = isAp
      ? (overmatchRatio >= 1.75 ? 89 : (overmatchRatio >= 1.15 ? 81 : 76))
      : (isHeat ? 80 : 88);
    let verdict = "NON-PENETRATION";
    let color = "#ef4444";
    if (clampedRaw >= ricAngle && !isHe) {
      verdict = "RICOCHET"; color = "#f59e0b";
    } else if (penAtRange >= effArmor * 1.10) {
      verdict = "PENETRATION"; color = "#34d399";
    } else if (penAtRange >= effArmor * 0.90) {
      verdict = "POSSIBLE"; color = "#facc15";
    }
    const ricChance = clampedRaw >= ricAngle ? 100 : (clampedRaw > ricAngle - 10 ? Math.round(((clampedRaw - (ricAngle - 10)) / 10) * 70) : 0);
    return {
      shell: sh, penAtRange, zoneRha, rawAngle: clampedRaw, normDeg,
      effArmor, eraBonus, eraActive, overmatchRatio, ricAngle, ricChance, verdict, color
    };
  },

  showTankHitCam(data) {
    const card = this._elHitCam || (this._elHitCam = document.getElementById("wt-hitcam-card"));
    if (!card || !data) return;
    const titleEl = document.getElementById("wt-hitcam-title");
    const svgEl = document.getElementById("wt-hitcam-svg");
    const mathEl = document.getElementById("wt-hitcam-math");
    const modsEl = document.getElementById("wt-hitcam-mods");
    const isRic = (data.verdict === "RICOCHET" || data.verdict === "NON-PENETRATION");
    card.classList.remove("hidden", "ricochet", "kill");
    if (data.isKill) card.classList.add("kill");
    else if (isRic) card.classList.add("ricochet");
    if (titleEl) titleEl.textContent = `${data.verdict} — ${data.zone || "HULL"}`;
    if (mathEl) {
      mathEl.textContent = `PEN ${Math.round(data.penMm || 0)}mm vs ${Math.round(data.effMm || 0)}mm RHAe (${(data.angleDeg || 0).toFixed(0)}°)`;
    }
    if (modsEl) {
      const ms = Array.isArray(data.modules) ? data.modules : [];
      modsEl.innerHTML = ms.length > 0
        ? ms.map((m) => `<span class="wt-hitcam-chip${m.includes("TRACK") ? " warn" : ""}">${m}</span>`).join("")
        : `<span class="wt-hitcam-chip warn">${isRic ? "NO INTERNAL DAMAGE" : "SPALLING"}</span>`;
    }
    if (svgEl) {
      const sk = data.sideKey || "front";
      const ix = sk === "side" ? 44 : 90;
      const iy = sk === "front" ? 26 : (sk === "rear" ? 86 : 56);
      const sx = sk === "side" ? 10 : 90;
      const sy = sk === "front" ? 4 : (sk === "rear" ? 106 : 56);
      const spallSvg = isRic
        ? `<line x1="${ix}" y1="${iy}" x2="${ix + 34}" y2="${iy - 16}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 2"/>`
        : `<polygon points="${ix},${iy} ${sk === "side" ? 124 : 74},${sk === "front" ? 78 : (sk === "rear" ? 34 : 42)} ${sk === "side" ? 124 : 106},${sk === "front" ? 78 : (sk === "rear" ? 34 : 70)}" fill="rgba(255,140,40,0.38)" stroke="#fb923c" stroke-width="1"/>`;
      svgEl.innerHTML =
        `<rect x="52" y="20" width="76" height="72" rx="6" fill="rgba(30,41,59,0.85)" stroke="#64748b" stroke-width="1.5"/>`
        + `<rect x="44" y="22" width="8" height="68" rx="2" fill="rgba(71,85,105,0.7)"/>`
        + `<rect x="128" y="22" width="8" height="68" rx="2" fill="rgba(71,85,105,0.7)"/>`
        + `<circle cx="90" cy="54" r="19" fill="rgba(51,65,85,0.9)" stroke="#94a3b8" stroke-width="1.4"/>`
        + `<line x1="90" y1="35" x2="90" y2="8" stroke="#94a3b8" stroke-width="3.2" stroke-linecap="round"/>`
        + `<rect x="74" y="72" width="32" height="14" rx="2" fill="rgba(245,158,11,0.28)" stroke="#f59e0b" stroke-width="0.9"/>`
        + spallSvg
        + `<line x1="${sx}" y1="${sy}" x2="${ix}" y2="${iy}" stroke="${isRic ? "#fbbf24" : "#34d399"}" stroke-width="2.4"/>`
        + `<circle cx="${ix}" cy="${iy}" r="4" fill="${isRic ? "#fbbf24" : "#ff4d5a"}"/>`;
    }
    if (this._hitCamTimer) clearTimeout(this._hitCamTimer);
    this._hitCamTimer = setTimeout(() => { card.classList.add("hidden"); }, data.isKill ? 4200 : 3200);
  },

  _getArmorProfile(spec, vs) {
    const id = spec ? spec.id : "";
    const hasK5 = (id === "t72" && !!(vs && vs.upgrades && vs.upgrades.t72Kontakt5 && !(vs.stowedUpgrades && vs.stowedUpgrades.t72Kontakt5)));
    const hasSturm = !!(vs && vs.upgrades && vs.upgrades.sturmKit && !(vs.stowedUpgrades && vs.stowedUpgrades.sturmKit));
    const sturmAdd = hasSturm ? 85 : 0;
    if (spec && spec.isKingTigerModern) {
      return { front: 980, turret: 1080, turretFront: 1080, turretSide: 440, turretRear: 220, sideFront: 420, sideRear: 240, rear: 200, roof: 110, belly: 120, hasEra: true };
    }
    if (spec && spec.isTigerModern) {
      return { front: 820, turret: 920, turretFront: 920, turretSide: 380, turretRear: 200, sideFront: 360, sideRear: 220, rear: 180, roof: 95, belly: 95, hasEra: true };
    }
    if (spec && spec.isMausModern) {
      return { front: 1450, turret: 1650, turretFront: 1650, turretSide: 740, turretRear: 380, sideFront: 680, sideRear: 440, rear: 360, roof: 210, belly: 260, hasEra: true };
    }
    if (spec && spec.isEisenkoloss) {
      return { front: 1180, turret: 1380, turretFront: 1380, turretSide: 580, turretRear: 260, sideFront: 560, sideRear: 320, rear: 260, roof: 165, belly: 220, hasEra: true };
    }
    if (spec && spec.isSchreckensfurst) {
      return { front: 900 + sturmAdd, turret: 950 + sturmAdd, turretFront: 950 + sturmAdd, turretSide: 420 + sturmAdd * 0.5, turretRear: 180, sideFront: 460 + sturmAdd * 0.5, sideRear: 200, rear: 180, roof: 85, belly: 65, hasEra: true };
    }
    if (id === "t72") {
      return { front: (hasK5 ? 560 : 460) + sturmAdd, turret: (hasK5 ? 640 : 540) + sturmAdd, turretFront: (hasK5 ? 640 : 540) + sturmAdd, turretSide: (hasK5 ? 240 : 190) + sturmAdd * 0.5, turretRear: 95, sideFront: 120 + sturmAdd * 0.4, sideRear: 80, rear: 50, roof: 45, belly: 35, hasEra: hasK5 || hasSturm };
    }
    if (id === "tm_sherman_fury") {
      return { front: 93, turret: 89, turretFront: 89, turretSide: 64, turretRear: 64, sideFront: 38, sideRear: 38, rear: 38, roof: 25, belly: 25, hasEra: false };
    }
    if (id === "tm_t34_85") {
      return { front: 90, turret: 90, turretFront: 90, turretSide: 75, turretRear: 52, sideFront: 45, sideRear: 45, rear: 40, roof: 20, belly: 20, hasEra: false };
    }
    if (id === "tm_panther_g") {
      return { front: 140, turret: 110, turretFront: 110, turretSide: 45, turretRear: 45, sideFront: 50, sideRear: 40, rear: 40, roof: 16, belly: 16, hasEra: false };
    }
    if (id === "tm_tiger_131") {
      return { front: 102, turret: 120, turretFront: 120, turretSide: 82, turretRear: 82, sideFront: 82, sideRear: 62, rear: 82, roof: 26, belly: 26, hasEra: false };
    }
    if (id === "tm_centurion_mk13") {
      return { front: 145, turret: 152, turretFront: 152, turretSide: 89, turretRear: 89, sideFront: 51, sideRear: 51, rear: 38, roof: 29, belly: 25, hasEra: false };
    }
    if (id === "tm_t55") {
      return { front: 190, turret: 205, turretFront: 205, turretSide: 130, turretRear: 65, sideFront: 80, sideRear: 80, rear: 45, roof: 30, belly: 20, hasEra: false };
    }
    if (id === "tm_m48_patton") {
      return { front: 175, turret: 178, turretFront: 178, turretSide: 76, turretRear: 51, sideFront: 76, sideRear: 51, rear: 35, roof: 25, belly: 25, hasEra: false };
    }
    if (id === "tm_chieftain_mk10") {
      return { front: 275, turret: 360, turretFront: 360, turretSide: 140, turretRear: 65, sideFront: 65, sideRear: 50, rear: 38, roof: 35, belly: 28, hasEra: false };
    }
    if (id === "tm_leopard_1a5") {
      return { front: 140, turret: 110, turretFront: 110, turretSide: 60, turretRear: 50, sideFront: 45, sideRear: 35, rear: 30, roof: 25, belly: 20, hasEra: false };
    }
    if (id === "tm_challenger_2") {
      return { front: 620, turret: 740, turretFront: 740, turretSide: 280, turretRear: 110, sideFront: 160, sideRear: 95, rear: 65, roof: 55, belly: 45, hasEra: false };
    }
    if (id === "harimau") {
      return { front: 210 + sturmAdd, turret: 230 + sturmAdd, turretFront: 230 + sturmAdd, turretSide: 105 + sturmAdd * 0.4, turretRear: 60, sideFront: 95 + sturmAdd * 0.4, sideRear: 65, rear: 45, roof: 35, belly: 30, hasEra: hasSturm };
    }
    if (id === "p1000_ratte") {
      return { front: 380, turret: 420, turretFront: 420, turretSide: 280, turretRear: 220, sideFront: 260, sideRear: 220, rear: 180, roof: 150, belly: 120, hasEra: true };
    }
    if (id === "pantsir_dev") {
      return { front: 55, turret: 48, turretFront: 48, turretSide: 32, turretRear: 24, sideFront: 32, sideRear: 24, rear: 20, roof: 18, belly: 18, hasEra: false };
    }
    if (id === "shilka" || id === "tm_m42_duster") {
      return { front: 28, turret: 24, turretFront: 24, turretSide: 18, turretRear: 15, sideFront: 18, sideRear: 16, rear: 15, roof: 12, belly: 10, hasEra: false };
    }
    if (id === "bm21") {
      return { front: 18, turret: 14, turretFront: 14, turretSide: 12, turretRear: 10, sideFront: 12, sideRear: 10, rear: 10, roof: 8, belly: 10, hasEra: false };
    }
    if (id === "btr80" || id === "komodo_turret" || id === "komodo_std" || id === "komodo_recon" || id === "humvee_recon" || id === "humvee_turret") {
      return { front: 26, turret: 22, turretFront: 22, turretSide: 16, turretRear: 14, sideFront: 16, sideRear: 14, rear: 12, roof: 10, belly: 10, hasEra: false };
    }
    return { front: 6, turret: 6, turretFront: 6, turretSide: 6, turretRear: 5, sideFront: 6, sideRear: 6, rear: 6, roof: 5, belly: 5, hasEra: false };
  },

  setProtectionShell(shellId) {
    this._paShellId = shellId || "3bm42";
    this._lastArmorTipHtml = "";
  },

  setProtectionRange(val) {
    this._paRangeM = Math.max(50, Math.min(2000, Number(val) || 500));
    const lbl = document.getElementById("pa-range-lbl");
    if (lbl) lbl.textContent = `${this._paRangeM}m`;
    this._lastArmorTipHtml = "";
  },

  _getNavalArmorProfile(boat) {
    const id = boat ? boat.id : "";
    if (id === "sovetsky_soyuz") {
      return { belt: 420, turret: 495, barbette: 425, deck: 155, conning: 425, bowStern: 75, superstruct: 50, hasEra: false };
    }
    if (id === "marat") {
      return { belt: 225, turret: 305, barbette: 250, deck: 76, conning: 254, bowStern: 125, superstruct: 38, hasEra: false };
    }
    if (id === "liberty") {
      return { belt: 28, turret: 35, barbette: 25, deck: 18, conning: 40, bowStern: 18, superstruct: 14, hasEra: false };
    }
    if (id === "zubr") {
      return { belt: 24, turret: 30, barbette: 22, deck: 16, conning: 28, bowStern: 18, superstruct: 14, hasEra: false };
    }
    if (id === "serna") {
      return { belt: 22, turret: 20, barbette: 18, deck: 14, conning: 24, bowStern: 16, superstruct: 12, hasEra: false };
    }
    return { belt: 10, turret: 10, barbette: 10, deck: 8, conning: 12, bowStern: 8, superstruct: 6, hasEra: false };
  },

  toggleArmorViewer() {
    const activeBoat = (this.boats && this.boats.activeBoat && !this.onFoot) ? this.boats.activeBoat : null;
    if (!activeBoat && (!this.vehicle || !this.vehicleRig || !this.vehicleRig.setArmorViewerMode)) return;
    this.armorViewerActive = !this.armorViewerActive;
    if (!this._paShellId) this._paShellId = activeBoat ? (activeBoat.id === "sovetsky_soyuz" ? "nav406" : (activeBoat.id === "marat" ? "nav305" : "nav127")) : "3bm42";
    if (!this._paRangeM) this._paRangeM = 500;
    if (activeBoat) {
      this._armorViewerBoat = this.armorViewerActive ? activeBoat : null;
      if (this.boats.setBoatArmorViewerMode) this.boats.setBoatArmorViewerMode(activeBoat, this.armorViewerActive);
      if (this.armorViewerActive && activeBoat.spec && activeBoat.spec.isBattleship) {
        const wantSh = activeBoat.id === "sovetsky_soyuz" ? "nav406" : "nav305";
        this._paShellId = wantSh;
        const sel = document.getElementById("pa-shell-sel");
        if (sel) sel.value = wantSh;
      }
      if (!this.armorViewerActive && this._paSimTimeout) {
        clearTimeout(this._paSimTimeout);
        this._paSimTimeout = null;
        if (this.boats.setBoatXray) this.boats.setBoatXray(activeBoat, false);
      }
    } else {
      if (this._armorViewerBoat && this.boats && this.boats.setBoatArmorViewerMode) {
        this.boats.setBoatArmorViewerMode(this._armorViewerBoat, false);
      }
      this._armorViewerBoat = null;
      const prof = this._getArmorProfile(this.vehicle.spec, this.vehicle.vState);
      this.vehicleRig.setArmorViewerMode(this.armorViewerActive, prof);
      if (!this.armorViewerActive && this._paSimTimeout) {
        clearTimeout(this._paSimTimeout);
        this._paSimTimeout = null;
        if (this.vehicleRig.setXrayMode) this.vehicleRig.setXrayMode(false);
      }
    }
    const ban = document.getElementById("armor-viewer-banner");
    const tip = document.getElementById("armor-viewer-tooltip");
    if (ban) ban.classList.toggle("hidden", !this.armorViewerActive);
    if (tip && !this.armorViewerActive) tip.classList.add("hidden");
  },

  _raycastArmorViewerHit() {
    if (!this.armorViewerActive || !this.camera) return null;
    const activeBoat = (this.boats && this.boats.activeBoat && !this.onFoot) ? this.boats.activeBoat : null;
    if (activeBoat && activeBoat.exteriorGroup) {
      activeBoat.mesh.updateMatrixWorld(true);
      this._armorRaycaster.setFromCamera(this._armorMouseNdc, this.camera);
      const rawHits = this._armorRaycaster.intersectObject(activeBoat.exteriorGroup, true);
      const hit = rawHits.find((h) => {
        const o = h.object;
        if (!o || !o.visible || o.renderOrder >= 10) return false;
        const m0 = Array.isArray(o.material) ? o.material[0] : o.material;
        return !!(m0 && !m0.transparent && m0.depthWrite !== false);
      });
      if (!hit) return null;
      const localPt = this._tmpArmPt || (this._tmpArmPt = new THREE.Vector3());
      localPt.copy(hit.point);
      activeBoat.mesh.worldToLocal(localPt);

      const sp = activeBoat.spec || { len: 20, width: 6, deckY: 2.0 };
      const prof = this._getNavalArmorProfile(activeBoat);
      const deckY = sp.deckY || 2.0;
      const halfL = (sp.len || 20) * 0.5;
      const halfW = (sp.width || 6) * 0.5;
      let inTurret = false;
      if (activeBoat.deckGuns) {
        for (const dg of activeBoat.deckGuns) {
          if (!dg.yawPiv) continue;
          let cur = hit.object;
          while (cur) {
            if (cur === dg.yawPiv) { inTurret = true; break; }
            if (cur === activeBoat.mesh) break;
            cur = cur.parent;
          }
          if (inTurret) break;
        }
      }
      let zoneName = "MAIN ARMORED BELT", nominal = prof.belt, sideKey = "side";
      if (inTurret) {
        zoneName = sp.isBattleship ? "MAIN BATTERY TURRET ARMOR" : "DECK GUN SHIELD";
        nominal = prof.turret;
        sideKey = "turret";
      } else if (localPt.y > deckY + (sp.isBattleship ? 6.0 : 2.2)) {
        zoneName = localPt.z > 0 ? "ARMORED CONNING TOWER / BRIDGE" : "SUPERSTRUCTURE / FUNNELS";
        nominal = localPt.z > 0 ? prof.conning : prof.superstruct;
        sideKey = "turret";
      } else if (localPt.y >= deckY - 0.5 && Math.abs(localPt.x) < halfW * 0.88) {
        zoneName = sp.isBattleship ? "ARMORED CITADEL DECK" : "WEATHER DECK";
        nominal = prof.deck;
        sideKey = "rear";
      } else if (Math.abs(localPt.z) > halfL * 0.62) {
        zoneName = localPt.z > 0 ? "BOW HULL PLATING" : "STERN HULL / STEERING GEAR";
        nominal = prof.bowStern;
        sideKey = localPt.z > 0 ? "front" : "rear";
      }

      let angleDeg = 0;
      const worldN = (this._tmpArmN || (this._tmpArmN = new THREE.Vector3())).set(0, 1, 0);
      if (hit.face && hit.object) {
        worldN.copy(hit.face.normal).transformDirection(hit.object.matrixWorld).normalize();
        const viewDir = (this._tmpArmDir || (this._tmpArmDir = new THREE.Vector3())).copy(this.camera.position).sub(hit.point).normalize();
        const cosT = Math.max(0.15, Math.min(1.0, Math.abs(worldN.dot(viewDir))));
        angleDeg = Math.acos(cosT) * (180 / Math.PI);
      }
      const ev = this.evaluateArmorHit(nominal, angleDeg, this._paShellId || "nav305", this._paRangeM || 500, false, null);
      return { hit, localPt: localPt.clone(), worldN: worldN.clone(), zoneName, inTurret, sideKey, ev, isBoat: true, boat: activeBoat };
    }

    if (!this.vehicleRig) return null;
    this.vehicleRig.root.updateMatrixWorld(true);
    this._armorRaycaster.setFromCamera(this._armorMouseNdc, this.camera);
    const rawHits = this._armorRaycaster.intersectObject(this.vehicleRig.root, true);
    const rootObj = this.vehicleRig.root;
    const isHierarchyVisible = (obj) => {
      let cur = obj;
      while (cur) {
        if (!cur.visible) return false;
        if (cur === rootObj) return true;
        cur = cur.parent;
      }
      return true;
    };
    const hit = rawHits.find((h) => {
      const o = h.object;
      if (!o || !isHierarchyVisible(o) || o.renderOrder >= 10) return false;
      const m0 = Array.isArray(o.material) ? o.material[0] : o.material;
      return !!(m0 && !m0.transparent && m0.depthWrite !== false);
    });
    if (!hit) return null;

    const sp = this.vehicle.spec;
    const prof = this._getArmorProfile(sp, this.vehicle.vState);
    const activeTurret = this.vehicleRig.armorTurretPivot || null;
    const hullRef = this.vehicleRig.armorChassis || rootObj;
    let inTurret = false;
    if (activeTurret) {
      let cur = hit.object;
      while (cur) {
        if (cur === activeTurret) { inTurret = true; break; }
        if (cur === rootObj) break;
        cur = cur.parent;
      }
    }
    const localPt = this._tmpArmPt || (this._tmpArmPt = new THREE.Vector3());
    localPt.copy(hit.point);
    (inTurret ? activeTurret : hullRef).worldToLocal(localPt);

    const halfW = (sp.bodyWidth || 3.2) * 0.42;
    const halfL = (sp.bodyLen || 6.2) * 0.34;
    const is140 = !!sp.isSchreckensfurst;
    const hullRoofY = is140 ? 1.56 : (sp.isTracked ? 1.52 : 1.72);
    const turRoofY  = is140 ? 0.78 : (sp.isTracked ? 0.68 : 0.62);
    const turSideW  = is140 ? 1.05 : Math.max(0.65, halfW * 0.56);
    const turRearZ  = is140 ? -1.15 : -Math.max(0.75, halfL * 0.45);
    const turFrontZ = is140 ? 1.05 : Math.max(0.65, halfL * 0.38);

    let zoneName = "FRONT GLACIS", nominal = prof.front, eraFace = "front", sideKey = "front";
    if (inTurret) {
      sideKey = "turret";
      if (localPt.y > turRoofY) { zoneName = "TURRET ROOF"; nominal = prof.roof; eraFace = null; }
      else if (localPt.z < turRearZ) { zoneName = "TURRET REAR / BUSTLE"; nominal = prof.turretRear; eraFace = null; }
      else if (Math.abs(localPt.x) > turSideW && localPt.z < turFrontZ) { zoneName = "TURRET SIDE"; nominal = prof.turretSide; eraFace = "side"; }
      else { zoneName = "TURRET FRONT / MANTLET"; nominal = prof.turretFront; eraFace = "front"; }
    } else {
      if (localPt.y < 0.56) { zoneName = "BELLY PLATE"; nominal = prof.belly; eraFace = null; }
      else if (localPt.y > hullRoofY && localPt.z < halfL * 0.52) { zoneName = "HULL ROOF / ENGINE DECK"; nominal = prof.roof; eraFace = null; sideKey = "rear"; }
      else if (Math.abs(localPt.x) > halfW) {
        zoneName = localPt.z >= 0 ? "FRONT-SIDE HULL" : "REAR-SIDE HULL";
        nominal = localPt.z >= 0 ? prof.sideFront : prof.sideRear;
        eraFace = localPt.z >= 0 ? "side" : null;
        sideKey = "side";
      } else if (localPt.z < -halfL) { zoneName = "REAR HULL / ENGINE DECK"; nominal = prof.rear; eraFace = null; sideKey = "rear"; }
    }

    let angleDeg = 0;
    const worldN = (this._tmpArmN || (this._tmpArmN = new THREE.Vector3())).set(0, 1, 0);
    if (hit.face && hit.object) {
      worldN.copy(hit.face.normal).transformDirection(hit.object.matrixWorld).normalize();
      const viewDir = (this._tmpArmDir || (this._tmpArmDir = new THREE.Vector3())).copy(this.camera.position).sub(hit.point).normalize();
      const cosT = Math.max(0.15, Math.min(1.0, Math.abs(worldN.dot(viewDir))));
      angleDeg = Math.acos(cosT) * (180 / Math.PI);
    }
    const ev = this.evaluateArmorHit(nominal, angleDeg, this._paShellId || "3bm42", this._paRangeM || 500, prof.hasEra, eraFace);
    return { hit, localPt: localPt.clone(), worldN: worldN.clone(), zoneName, inTurret, sideKey, ev, isBoat: false };
  },

  // v32.8.0 CLICK-TO-SIMULATE 3D X-RAY PROTECTION ANALYSIS SHOT (TANKS & SHIPS!)
  simulateProtectionShot() {
    const res = this._raycastArmorViewerHit();
    if (!res) return false;
    const { hit, worldN, zoneName, sideKey, ev, isBoat, boat } = res;
    if (!isBoat && !this.vehicleRig) return false;
    const isBounce = (ev.verdict === "RICOCHET" || ev.verdict === "NON-PENETRATION");
    const camPos = this.camera.position;
    const shotDir = hit.point.clone().sub(camPos).normalize();
    const ox = hit.point.x + this.world.originX, oy = hit.point.y, oz = hit.point.z + this.world.originZ;
    const beamLen = isBoat ? 38 : 16;
    // Incoming shell beam
    this._spawnTracerBeam(ox - shotDir.x * beamLen, oy - shotDir.y * beamLen, oz - shotDir.z * beamLen, ox, oy, oz, isBounce ? 0xfbbf24 : 0x38bdf8, isBoat ? 0.16 : 0.08);
    if (isBounce) {
      const refl = shotDir.clone().reflect(worldN).normalize();
      this._spawnTracerBeam(ox, oy, oz, ox + refl.x * (isBoat ? 30 : 14), oy + refl.y * (isBoat ? 30 : 14), oz + refl.z * (isBoat ? 30 : 14), 0xfbbf24, isBoat ? 0.14 : 0.07);
      if (this.audio && this.audio.playArmorRicochet) this.audio.playArmorRicochet(ev.shell.cal);
    } else {
      if (isBoat && boat && this.boats) {
        if (this.boats.setBoatXray) this.boats.setBoatXray(boat, true);
        if (this._paSimTimeout) clearTimeout(this._paSimTimeout);
        this._paSimTimeout = setTimeout(() => {
          if (this.boats && this.boats.setBoatXray) this.boats.setBoatXray(boat, false);
          if (this.armorViewerActive && this.boats && this.boats.setBoatArmorViewerMode) {
            this.boats.setBoatArmorViewerMode(boat, true);
          }
        }, 3200);
      } else if (this.vehicleRig && this.vehicleRig.setXrayMode) {
        this.vehicleRig.setXrayMode(true);
        if (this._paSimTimeout) clearTimeout(this._paSimTimeout);
        this._paSimTimeout = setTimeout(() => {
          if (this.vehicleRig && this.vehicleRig.setXrayMode) this.vehicleRig.setXrayMode(false);
          if (this.armorViewerActive && this.vehicleRig.setArmorViewerMode) {
            this.vehicleRig.setArmorViewerMode(true, this._getArmorProfile(this.vehicle.spec, this.vehicle.vState));
          }
        }, 3200);
      }
      const penL = isBoat ? 12.0 : 3.8;
      this._spawnTracerBeam(ox, oy, oz, ox + shotDir.x * penL, oy + shotDir.y * penL, oz + shotDir.z * penL, 0xff4d5a, isBoat ? 0.18 : 0.09);
      for (let k = 0; k < 8; k++) {
        const sp = shotDir.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.65, (Math.random() - 0.5) * 0.55, (Math.random() - 0.5) * 0.65)).normalize();
        const len = (isBoat ? 5.5 : 1.4) + Math.random() * (isBoat ? 6.5 : 1.8);
        this._spawnTracerBeam(ox, oy, oz, ox + sp.x * len, oy + sp.y * len, oz + sp.z * len, 0xfb923c, isBoat ? 0.10 : 0.045);
      }
      if (this.audio && this.audio.playArmorClang) this.audio.playArmorClang(ev.shell.cal, false);
    }
    const isTmTank = !isBoat && !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isTonkMuseum);
    const simMods = isBounce ? [] : (
      isBoat
        ? (sideKey === "turret" ? ["SHELL MAGAZINE", "BARBETTE", "MAIN GUNS"]
          : (sideKey === "side" ? ["BOILER ROOM", "SHELL MAGAZINE", "HULL BREACH"]
          : (sideKey === "rear" ? ["STEAM TURBINES", "RUDDER GEAR", "PROPELLER SHAFT"]
          : ["FWD COMPARTMENT", "FLOODING", "BULKHEAD"])))
        : (isTmTank
          ? (sideKey === "turret" ? ["GUN BREECH", "GUNNER", "LOADER", "BUSTLE RACK"]
            : (sideKey === "rear" ? ["ENGINE BLOCK", "RADIATORS", "FUEL TANKS"]
            : (sideKey === "side" ? ["SPONSON AMMO RACK", "CREW", "FUEL TANK"]
            : ["DRIVER", "TRANSMISSION", "HULL AMMO"])))
          : (sideKey === "turret" ? ["GUN BREECH", "TURRET RING", "GUNNER"]
            : (sideKey === "rear" ? ["ENGINE", "RADIATOR", "TRANSMISSION"]
            : (sideKey === "side" ? ["AMMO CAROUSEL", "FUEL TANK", "CREW"]
            : ["DRIVER", "TRANSMISSION", "AMMO RACK"]))))
    );
    const isAmmoSim = !isBounce && simMods.some((m) => m.includes("AMMO") || m.includes("RACK") || m.includes("MAGAZINE"));
    if (isAmmoSim) {
      if (this.particles) this.particles.emitCrashBurst(ox, oy + 0.4, oz, isBoat ? 5.0 : 2.2, "rock", this.weather ? this.weather.weather : "clear");
      if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
    }
    this.showTankHitCam({
      verdict: isAmmoSim ? (isBoat ? "MAGAZINE DETONATION" : "AMMO RACK DETONATION") : ev.verdict, isKill: isAmmoSim,
      targetName: isBoat ? boat.spec.name : this.vehicle.spec.name,
      zone: zoneName, penMm: ev.penAtRange, effMm: ev.effArmor, angleDeg: ev.rawAngle,
      sideKey, modules: simMods
    });
    return true;
  },

  _getArmorMaterialName(spec, isBoat, boat) {
    if (isBoat) return (boat && boat.spec && boat.spec.isBattleship) ? "Krupp Cemented Naval Steel" : "Mild Marine Hull Steel";
    if (!spec) return "Rolled Homogeneous Steel (RHA)";
    if (spec.id === "tm_challenger_2") return "Dorchester / Chobham Composite";
    if (spec.id === "tm_chieftain_mk10") return "Stillbrew Composite + Cast Steel";
    if (spec.id === "tm_sherman_fury" || spec.id === "tm_t34_85") return "Cast & Welded Homogeneous Steel";
    if (spec.isSchreckensfurst) return "Winter-Basalt NERA Composite + RHA";
    if (spec.id === "t72") return "Composite Laminate + Kontakt ERA";
    if (spec.isTracked) return "Rolled Homogeneous Steel (RHA)";
    return "Structural / Light Armor Steel";
  },

  _updateArmorViewerTooltip() {
    const tip = this._elArmorTip || (this._elArmorTip = document.getElementById("armor-viewer-tooltip"));
    const activeBoat = (this.boats && this.boats.activeBoat && !this.onFoot) ? this.boats.activeBoat : null;
    if (!tip || !this.armorViewerActive || (!activeBoat && !this.vehicleRig) || !this.camera) return;
    const mp = this._armorMousePx || { x: 0, y: 0 };
    const cp = this.camera.position, cq = this.camera.quaternion;
    const sig = `${Math.round(mp.x)},${Math.round(mp.y)}|${cp.x.toFixed(2)},${cp.y.toFixed(2)},${cp.z.toFixed(2)}|${cq.x.toFixed(3)},${cq.y.toFixed(3)},${cq.z.toFixed(3)}|${this._paShellId || ""}|${this._paRangeM || 500}|${activeBoat ? activeBoat.id : (this.activeVehicleId || "")}`;
    if (this._lastArmorRaySig === sig) return;
    this._lastArmorRaySig = sig;
    const res = this._raycastArmorViewerHit();
    if (!res) { tip.classList.add("hidden"); return; }
    const { zoneName, ev, isBoat, boat } = res;
    const matLbl = this._getArmorMaterialName(this.vehicle ? this.vehicle.spec : null, isBoat, boat);
    const eraStr = ev.eraActive ? ` <span style="color:#38bdf8;">(+${ev.eraBonus}mm ERA)</span>` : "";
    const ratioPct = Math.max(4, Math.min(100, Math.round((ev.penAtRange / Math.max(1, ev.effArmor * 1.15)) * 100)));
    const html = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">`
      + `<span style="color:${ev.color};font-weight:900;font-size:12px;">${ev.verdict}</span>`
      + `<span style="color:#94a3b8;font-size:9.5px;">${ev.shell.cal}mm ${ev.shell.type.toUpperCase()}</span></div>`
      + `<div style="color:#7dd3fc;font-weight:800;margin-top:1px;">${zoneName}</div>`
      + `<div style="color:#94a3b8;font-size:9.5px;margin-bottom:4px;">${matLbl}</div>`
      + `<div style="height:5px;background:rgba(255,255,255,0.12);border-radius:3px;overflow:hidden;margin-bottom:4px;">`
      + `<div style="height:100%;width:${ratioPct}%;background:${ev.color};"></div></div>`
      + `<div>Shell Pen @ ${this._paRangeM || 500}m: <b>${ev.penAtRange} mm</b></div>`
      + `<div style="color:#fde047;">Effective RHAe: <b>${ev.effArmor} mm</b>${eraStr}</div>`
      + `<div>Nominal: <b>${ev.zoneRha} mm</b> @ <b>${ev.rawAngle.toFixed(1)}°</b>${ev.ricChance > 0 ? ` • Ric: <b style="color:#fbbf24;">${ev.ricChance}%</b>` : ""}</div>`
      + `<div style="color:#94a3b8;font-size:9.5px;margin-top:3px;">Click plate to simulate 3D X-Ray shot</div>`;
    if (this._lastArmorTipHtml !== html) {
      this._lastArmorTipHtml = html;
      tip.innerHTML = html;
    }
    tip.style.left = Math.min(window.innerWidth - 285, mp.x + 16) + "px";
    tip.style.top = Math.min(window.innerHeight - 165, mp.y + 16) + "px";
    tip.classList.remove("hidden");
  },

  toggleFcsLaser() {
    if (!this.vehicle || this.onFoot) return;
    const vid = this.vehicle.vState.vehicleId;
    const spec = this.vehicle.spec;
    const caps = (KK.getVehicleCaps && spec) ? KK.getVehicleCaps(vid, spec) : null;
    const hasStab = !!(spec && (spec.isSchreckensfurst || spec.hasFcs)) || vid === "harimau" || vid === "t72" || !!(caps && caps.hasStabilizer);
    if (!hasStab) {
      this.ui.toast("FCS & Gun Stabilizer is only equipped on stabilized tanks!", true);
      return;
    }
    this.fcsLaserOn = !this.fcsLaserOn;
    if (this.fcsLaserOn && this.camera) {
      const cd = this._tmpCamDir;
      this.camera.getWorldDirection(cd);
      this.fcsWorldYaw = Math.atan2(cd.x, cd.z);
      this.fcsWorldPitch = Math.max(-0.75, Math.min(0.95, Math.asin(Math.max(-0.98, Math.min(0.98, cd.y)))));
    }
    this.fcsPitchClamped = "";
    if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
  },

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

    // 1. DONNERSCHILD APS ACTIVE INTERCEPT (PzKpfw 140A4 mid-air airburst intercept of HE/HESH/Thermobaric/122mm/RLG!)
    if (is140 && !fromSelf && this.apsFlashTimer > 0 && (isHe || isTherm || isRocket)) {
      const toSrc = new THREE.Vector3(origX - vx, origY - vy, origZ - vz);
      if (toSrc.lengthSq() < 0.25) toSrc.set(hx - vx, Math.max(1.5, hy - vy), hz - vz);
      if (toSrc.lengthSq() < 0.01) toSrc.set(0, 1, 1);
      toSrc.normalize();
      const ix = vx + toSrc.x * 6.5, iy = vy + 1.4 + Math.max(0.2, toSrc.y * 4.5), iz = vz + toSrc.z * 6.5;
      if (this.particles) {
        this.particles.emitCrashBurst(ix, iy, iz, 1.5, "rock", this.weather.weather);
        for (let k = 0; k < 14; k++) {
          this.particles.emitRGB(
            ix + (Math.random() - 0.5) * 1.4, iy + (Math.random() - 0.5) * 1.2, iz + (Math.random() - 0.5) * 1.4,
            (Math.random() - 0.5) * 14, 1.5 + Math.random() * 6, (Math.random() - 0.5) * 14,
            0.38, 0.96, 1.0, 0.42 + Math.random() * 0.22, -4.0, 1.8
          );
        }
      }
      if (this.audio && this.audio.playApsIntercept) this.audio.playApsIntercept();
      this.cameraShake = Math.max(this.cameraShake, 0.28);
      if (this.ui) this.ui.toast(`🛡️ DONNERSCHILD APS INTERCEPTED ${Math.round(caliberMm)}mm ${shell.toUpperCase()} IN MID-AIR!`);
      this._sendArmorHitAck(shooterPeerId, { outcome: "aps", zone: "APS", shell, cal: Math.round(caliberMm) });
      return;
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
        } else if (spec.id === "bm21" && (vs.bm21Rockets || 0) > 0 && hitLocalPt.z < 0.2 && hitLocalPt.y > 1.15 && Math.random() < autoIgniteScale) {
          vs.bm21Rockets = 0;
          vs.burnedOut = true;
          this.cookoffJetTimer = 4.5; cookoffKind = "grad";
          if (this.particles) this.particles.emitCrashBurst(vx, vy + 1.8, vz, 3.2, "rock", this.weather.weather);
          if (this.audio && this.audio.playTank125mmBlast) this.audio.playTank125mmBlast(155);
          if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
          if (this.ui) this.ui.toast("💥 BM-21 GRAD ROCKET RACK DETONATED!! MASSIVE SECONDARY EXPLOSION!", true);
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
        // Penetrating hit into a civilian car cab hurts the driver directly!
        const cabDmg = Math.max(4, Math.min(42, Math.round(dmg * 0.48)));
        this.damageLocalPlayer(cabDmg, `${Math.round(caliberMm)}mm ${shell.toUpperCase()}`, null, false);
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

  triggerDonnerschildAps() {
    const now = performance.now() * 0.001;
    if (this._apsCharges === undefined) this._apsCharges = 6;
    if (this._apsCharges <= 0) {
      if (this.ui) this.ui.toast("⚡ DONNERSCHILD APS DEPLETED (0/6) — Rearm at Garage!", true);
      return;
    }
    if (this._apsCooldownUntil && now < this._apsCooldownUntil) return;
    this._apsCharges--;
    this._apsCooldownUntil = now + 3.2;
    this.apsFlashTimer = 0.65;
    if (this.audio && this.audio.playApsIntercept) this.audio.playApsIntercept();
    this.cameraShake = Math.max(this.cameraShake || 0, 0.32);

    // Physical Hard-Kill Counter-Munition EFP Airbursts around all 4 quadrants (Trophy / Arena-M style!)
    if (this.vehicle && this.particles) {
      const vx = this.vehicle.pos.x, vy = this.vehicle.pos.y + 2.3, vz = this.vehicle.pos.z;
      for (let q = 0; q < 4; q++) {
        const ang = (q * Math.PI * 0.5) + Math.PI * 0.25 + (this.btrTurretYaw || 0);
        const dx = Math.sin(ang), dz = Math.cos(ang);
        const bx = vx + dx * 6.8, by = vy + 1.0, bz = vz + dz * 6.8;
        if (this._spawnTracerBeam) {
          this._spawnTracerBeam(vx + dx * 1.6, vy + 0.3, vz + dz * 1.6, bx, by, bz, 0xffd166, 0.075);
        }
        // Bright tungsten-shrapnel sparks + crisp cordite airburst smoke puff
        for (let k = 0; k < 8; k++) {
          this.particles.emitRGB(
            bx + (Math.random() - 0.5) * 0.9, by + (Math.random() - 0.5) * 0.8, bz + (Math.random() - 0.5) * 0.9,
            dx * (8 + Math.random() * 10) + (Math.random() - 0.5) * 9,
            1.2 + Math.random() * 4.5,
            dz * (8 + Math.random() * 10) + (Math.random() - 0.5) * 9,
            1.0, 0.78 + Math.random() * 0.2, 0.28, 0.34 + Math.random() * 0.22, -7.5, 0.75
          );
        }
        this.particles.emitRGB(bx, by, bz, dx * 2.2, 1.6, dz * 2.2, 0.76, 0.74, 0.70, 2.2, 0.4, 1.35);
      }
    }

    let intercepted = 0;
    if (this.cryptids && this.cryptids.projectiles) {
      for (let i = this.cryptids.projectiles.length - 1; i >= 0; i--) {
        const pr = this.cryptids.projectiles[i];
        if (Math.hypot(pr.gx - this.vehicle.pos.x, pr.gz - this.vehicle.pos.z) < 48) {
          this.particles.emitCrashBurst(pr.gx, pr.gy, pr.gz, 1.6, "rock", this.weather.weather);
          this.scene.remove(pr.mesh);
          this.cryptids.projectiles.splice(i, 1);
          intercepted++;
        }
      }
    }
    // Also intercept incoming Bastion-140 coastal/flak shells within 50m!
    if (this.aiFortress && Array.isArray(this.aiFortress.activeShells)) {
      for (let i = this.aiFortress.activeShells.length - 1; i >= 0; i--) {
        const sh = this.aiFortress.activeShells[i];
        if (Math.hypot(sh.gx - this.vehicle.pos.x, sh.gz - this.vehicle.pos.z) < 52) {
          if (this.particles) this.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, 2.1, "rock", this.weather.weather);
          if (sh.mesh) {
            sh.mesh.visible = false;
            const pool = this.aiFortress._shellPool && this.aiFortress._shellPool[sh.kind];
            if (pool && pool.length < 48) pool.push(sh.mesh);
            else this.scene.remove(sh.mesh);
          }
          this.aiFortress.activeShells.splice(i, 1);
          intercepted++;
        }
      }
    }
    if (this.skinwalker) this.skinwalker.repel(this.audio);
    if (intercepted > 0 && this.ui) {
      this.ui.toast(`🛡️ DONNERSCHILD HARD-KILL APS INTERCEPTED ${intercepted} INCOMING THREAT${intercepted > 1 ? "S" : ""}!`);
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
