// ============================================================================
// KRASNO-KAMENKA — ARMOR, BALLISTICS, CANNONS & SPECIAL WORLD EVENTS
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
    const p0 = this.world.toLocal(x0, y0, z0, this._tracerP0);
    const p1 = this.world.toLocal(x1, y1, z1, this._tracerP1);
    const dir = this._tracerDir.subVectors(p1, p0);
    const len = Math.max(1, dir.length());
    const mesh = new THREE.Mesh(
      this._tracerUnitGeo,
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.94 })
    );
    mesh.scale.set(rad, len, rad);
    mesh.position.copy(p0).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(this._tracerUp, dir.normalize());
    this.scene.add(mesh);
    this.tracers.push({ mesh, life: rad > 0.1 ? 0.24 : 0.14 });
  },

  resupplyTankAmmo() {
    if (!this.ownedVehicles.t72 && !this.ownedVehicles.bm21 && !this.ownedVehicles.shilka && !this.ownedVehicles.pzkpfw_140a4 && !this.ownedVehicles.harimau && !this.ownedVehicles.komodo_std && !this.ownedVehicles.komodo_turret && !this.ownedVehicles.btr80) return;
    const cost = (this.vehicle.vState.vehicleId === "pzkpfw_140a4") ? 0 : 1800;
    if (this.money < cost) { this.ui.toast(`Need $${cost.toLocaleString()} to resupply Soviet armored ordnance!`, true); return; }
    this.money -= cost;
    if (this.ownedVehicles.t72) {
      const tSt = this.ownedVehicles.t72;
      tSt.t72HeAmmo = 18; tSt.t72ApAmmo = 14; tSt.t72CoaxAmmo = 300; tSt.t72SmokeCharges = 4;
      if (tSt.upgrades && tSt.upgrades.t72SeismicFcs) tSt.t72ThermAmmo = 10;
    }
    if (this.ownedVehicles.bm21) this.ownedVehicles.bm21.bm21Rockets = 40;
    if (this.ownedVehicles.shilka) this.ownedVehicles.shilka.shilkaAmmo = 800;
    if (this.ownedVehicles.btr80) this.ownedVehicles.btr80.btrAmmo = 300;
    if (this.ownedVehicles.komodo_std) this.ownedVehicles.komodo_std.btrAmmo = 400;
    if (this.ownedVehicles.komodo_turret) this.ownedVehicles.komodo_turret.btrAmmo = 180;
    if (this.ownedVehicles.harimau) { const h = this.ownedVehicles.harimau; h.t72HeAmmo = 22; h.t72ApAmmo = 16; h.t72CoaxAmmo = 400; h.t72SmokeCharges = 6; }
    this.ammoRackLIntact = true; this.ammoRackRIntact = true;
    if (this.ownedVehicles.pzkpfw_140a4) { const p = this.ownedVehicles.pzkpfw_140a4; p.p140ApAmmo = 14; p.p140HeshAmmo = 10; p.p140ThermAmmo = 8; p.p140RlgAmmo = 8; p.p140AutoAmmo = 240; }
    const curVs = this.vehicle.vState;
    let toastMsg = "Armored Ordnance Resupplied (-$1,800)!";
    if (curVs.vehicleId === "komodo_turret") {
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
    } else if (curVs.vehicleId === "shilka") {
      curVs.shilkaAmmo = 800;
      toastMsg = "ZSU-23-4 SHILKA Reloaded: 800x Quad-23mm (-$1,800)!";
    } else if (curVs.vehicleId === "pzkpfw_140a4") {
      curVs.p140ApAmmo = 14; curVs.p140HeshAmmo = 10; curVs.p140ThermAmmo = 8; curVs.p140RlgAmmo = 8; curVs.p140AutoAmmo = 240;
      toastMsg = "PzKpfw 140A4 FULL RESUPPLY: 14x APFSDS, 10x HESH, 8x Thermo, 8x RLG-140K & 240x 40mm (FREE)!";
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
    if (this.vehicle.vState.vehicleId === "pzkpfw_140a4") {
      const vs = this.vehicle.vState;
      const ord = ["ap140", "hesh140", "therm140", "rlg140"];
      vs.p140ShellType = ord[(ord.indexOf(vs.p140ShellType) + 1) % ord.length];
      this.audio.playWrench();
      const pLabels = {
        ap140: `140mm Selected: PzFz-140 APFSDS (${vs.p140ApAmmo || 0} rds — 880mm RHAe Pen!)`,
        hesh140: `140mm Selected: HESH-140 (${vs.p140HeshAmmo || 0} rds — Anti-Slope Spall!)`,
        therm140: `140mm Selected: THERMO-140 (${vs.p140ThermAmmo || 0} rds — Heavy Overpressure!)`,
        rlg140: `140mm Selected: RLG-140K GUIDED (${vs.p140RlgAmmo || 0} rds — Laser-Guided ATGM!)`
      };
      this.ui.toast(pLabels[vs.p140ShellType] || vs.p140ShellType);
      return;
    }
    if (this.vehicle.vState.vehicleId !== "t72" && this.vehicle.vState.vehicleId !== "harimau") return;
    const vs = this.vehicle.vState;
    const isHar = (vs.vehicleId === "harimau");
    const order = (!isHar && vs.upgrades.t72SeismicFcs) ? ["he", "ap", "therm"] : ["he", "ap"];
    const nextIdx = (order.indexOf(vs.t72ShellType) + 1) % order.length;
    vs.t72ShellType = order[nextIdx];
    this.audio.playWrench();
    if (isHar) {
      if (vs.t72ShellType === "ap") this.ui.toast(`105mm Bustle Selected: M1060 APFSDS-T (${vs.t72ApAmmo || 0} rds — 480mm RHAe!)`);
      else this.ui.toast(`105mm Bustle Selected: M393 HE-FRAG (${vs.t72HeAmmo || 0} rds — Wide Blast!)`);
    } else if (vs.t72ShellType === "therm") {
      this.ui.toast(`125mm Carousel Selected: 3BK-THERM THERMOBARIC (${vs.t72ThermAmmo || 0} rds — 12.5s Tetsujira Stagger / 65s Monster Panic!)`);
    } else if (vs.t72ShellType === "ap") {
      this.ui.toast(`125mm Carousel Selected: 3BM42 APFSDS-T (${vs.t72ApAmmo || 0} rds — 620mm RHAe!)`);
    } else {
      this.ui.toast(`125mm Carousel Selected: 3OF26 HE-FRAG (${vs.t72HeAmmo || 0} rds — Wide Blast / Sandwyrm Thumper!)`);
    }
  },

  cycleThermalVision() {
    if (this.onFoot || this.ridingWithPeerId) return;
    const apNow = this.planes && this.planes.activePlane;
    const vs = this.vehicle.vState;
    const hasOptic = (apNow && apNow.spec && apNow.spec.military) ||
      (vs.vehicleId === "t72" || vs.vehicleId === "harimau" || vs.vehicleId === "komodo_recon" || vs.vehicleId === "komodo_turret" || vs.vehicleId === "shilka" || vs.vehicleId === "pzkpfw_140a4") ||
      (vs.vehicleId === "btr80" && !!vs.upgrades.btrTurret);
    if (!hasOptic) {
      this.ui.toast("Thermal / IR Optics [Z] are installed on Military Jets, T-72B, Shilka, Harimau, 140A4 & rearmed BTR-80!", true);
      return;
    }
    this.thermalMode = (this.thermalMode + 1) % 3;
    this.audio.playThermalClick();
    this._applyThermalVisuals();
    const is140 = !apNow && this.vehicle.vState.vehicleId === "pzkpfw_140a4";
    this.ui.toast(is140 ? ["Optics: DAYLIGHT", "Optics: TRI-BAND FLIR THERMAL", "Optics: CRIMSON RED NVD"][this.thermalMode] : ["Optics: DAYLIGHT", "Optics: FLIR WHITE-HOT THERMAL", "Optics: GREEN NIGHT-VISION"][this.thermalMode]);
  },

  _applyThermalVisuals() {
    const mode = this.thermalMode || 0;
    const isRedNvd = (mode === 2 && this.vehicle && this.vehicle.vState.vehicleId === "pzkpfw_140a4");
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
    if (this.planes && this.planes.setThermalMode) this.planes.setThermalMode(mode === 1);
  },

  _spawnSmokeScreenAt(gx, gy, gz, yaw) {
    const matSmoke = new THREE.MeshStandardMaterial({ color: 0xdce4eb, transparent: true, opacity: 0.72, roughness: 1.0, depthWrite: false });
    const geo = this._smokeCloudGeo || (this._smokeCloudGeo = new THREE.SphereGeometry(2.6, 8, 7));
    for (let i = -2; i <= 2; i++) {
      const ang = yaw + i * 0.24;
      const dist = 10 + Math.abs(i) * 2.5;
      const sx = gx + Math.sin(ang) * dist, sz = gz + Math.cos(ang) * dist;
      const sy = this.world.getTerrainInfo(sx, sz, false).height + 2.4;
      const m = new THREE.Mesh(geo, matSmoke.clone());
      this.scene.add(m);
      this.smokeClouds.push({ gx: sx, gy: sy, gz: sz, scale: 0.6, life: 16.0, maxLife: 16.0, mesh: m });
    }
  },

  launchT72Smoke() {
    if (this.onFoot || (this.vehicle.vState.vehicleId !== "t72" && this.vehicle.vState.vehicleId !== "harimau")) return;
    const vs = this.vehicle.vState;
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
    const isModTank = (vid === "harimau" || vid === "pzkpfw_140a4");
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
    const isModTank = (vid === "harimau" || vid === "pzkpfw_140a4");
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
    if (vid === "pzkpfw_140a4") {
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
    this.turretPopActive = false;
    this.turretPopY = 0;
    this.turretPopVy = 0;
    this.turretPopPitch = 0;
    this.turretPopRoll = 0;
    this.cookoffJetTimer = 0;
    this._trkAlreadySnapped = {};
    this.fcsLaserOn = false;
    this.lwrAlertTimer = 0;
    this.fcsLockedTarget = null;
    if (resetAmmoRacks) {
      this.ammoRackLIntact = true;
      this.ammoRackRIntact = true;
    }
  },

  _handleIncomingLwrPing(msg) {
    if (!this.vehicle || this.onFoot || !msg) return;
    const vid = this.vehicle.vState ? this.vehicle.vState.vehicleId : "";
    const hasLwr = (vid === "pzkpfw_140a4" || vid === "harimau" || vid === "t72" || vid === "shilka" || vid === "btr80" || vid === "komodo_turret");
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

    const invQ = new THREE.Quaternion();
    const roL = new THREE.Vector3();
    const rdL = new THREE.Vector3();
    for (const rp of this.network.remotePlayers.values()) {
      if (!rp.rig || rp.plane || rp.boat) continue;
      const sp = (KK.VEHICLES && KK.VEHICLES[rp.vehicleId]) ? KK.VEHICLES[rp.vehicleId] : null;
      const hw = ((sp && sp.bodyWidth) || 2.8) * 0.58;
      const hl = ((sp && sp.bodyLen) || 5.8) * 0.55;
      const hullH = (sp && sp.isSchreckensfurst) ? 1.68 : ((sp && sp.isTracked) ? 1.58 : 1.95);
      invQ.set(rp.qx || 0, rp.qy || 0, rp.qz || 0, rp.qw || 1).normalize().invert();
      roL.set(ox - (rp.gx || 0), oy - (rp.gy || 0), oz - (rp.gz || 0)).applyQuaternion(invQ);
      rdL.set(dx, dy, dz).applyQuaternion(invQ).normalize();

      let chosen = null;
      const hHit = rayBoxNormal(roL.x, roL.y, roL.z, rdL.x, rdL.y, rdL.z, -hw, -0.25, -hl, hw, hullH, hl);
      if (hHit) {
        chosen = {
          t: hHit.t, part: "hull",
          lx: roL.x + rdL.x * hHit.t, ly: roL.y + rdL.y * hHit.t, lz: roL.z + rdL.z * hHit.t,
          nx: hHit.nx, ny: hHit.ny, nz: hHit.nz
        };
      }
      const isArm = !!(sp && (sp.isTracked || sp.id === "bm21" || sp.id === "btr80" || sp.id === "komodo_turret"));
      if (isArm) {
        const tw = hw * 0.72, tl = hl * 0.56;
        const tZOff = (sp.id === "pzkpfw_140a4") ? -0.40 : (sp.id === "btr80" ? 0.90 : 0.10);
        const tYaw = rp.turretYaw || 0;
        const cT = Math.cos(-tYaw), sT = Math.sin(-tYaw);
        // Transform ray into turret's rotated local frame!
        const roTx = (roL.x) * cT - (roL.z - tZOff) * sT;
        const roTz = (roL.x) * sT + (roL.z - tZOff) * cT;
        const rdTx = rdL.x * cT - rdL.z * sT;
        const rdTz = rdL.x * sT + rdL.z * cT;
        const tHit = rayBoxNormal(roTx, roL.y, roTz, rdTx, rdL.y, rdTz, -tw, hullH - 0.12, -tl, tw, hullH + 1.18, tl);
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
        if (!rp.onFoot || rp.ridingWithPeerId || rp.ridingPlanePeerId || rp.plane || rp.boat || rp.playerDead) continue;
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
    if (hit) {
      if (hit.kind === "patrol" && this._damageMilitiaPatrolsAt) {
        this._damageMilitiaPatrolsAt(hit.x, hit.y, hit.z, cal >= 100 ? 7.5 : 4.2, dmg);
        if (this.showCombatHitmarker) this.showCombatHitmarker("crit", `MILITIA -${dmg}`);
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
    return hit;
  },

  _getArmorProfile(spec, vs) {
    const id = spec ? spec.id : "";
    const hasK5 = (id === "t72" && !!(vs && vs.upgrades && vs.upgrades.t72Kontakt5));
    if (spec && spec.isSchreckensfurst) {
      return { front: 900, turret: 950, turretFront: 950, turretSide: 420, turretRear: 180, sideFront: 460, sideRear: 200, rear: 180, roof: 85, belly: 65 };
    }
    if (id === "t72") {
      return { front: hasK5 ? 560 : 460, turret: hasK5 ? 640 : 540, turretFront: hasK5 ? 640 : 540, turretSide: hasK5 ? 240 : 190, turretRear: 95, sideFront: 120, sideRear: 80, rear: 50, roof: 45, belly: 35 };
    }
    if (id === "harimau") {
      return { front: 210, turret: 230, turretFront: 230, turretSide: 105, turretRear: 60, sideFront: 95, sideRear: 65, rear: 45, roof: 35, belly: 30 };
    }
    if (id === "shilka") {
      return { front: 28, turret: 24, turretFront: 24, turretSide: 18, turretRear: 15, sideFront: 18, sideRear: 16, rear: 15, roof: 12, belly: 10 };
    }
    if (id === "btr80" || id === "komodo_turret" || id === "komodo_std" || id === "komodo_recon") {
      return { front: 26, turret: 22, turretFront: 22, turretSide: 16, turretRear: 14, sideFront: 16, sideRear: 14, rear: 12, roof: 10, belly: 10 };
    }
    return { front: 6, turret: 6, turretFront: 6, turretSide: 6, turretRear: 5, sideFront: 6, sideRear: 6, rear: 6, roof: 5, belly: 5 };
  },

  toggleArmorViewer() {
    if (!this.vehicle || !this.vehicleRig || !this.vehicleRig.setArmorViewerMode) return;
    this.armorViewerActive = !this.armorViewerActive;
    const prof = this._getArmorProfile(this.vehicle.spec, this.vehicle.vState);
    this.vehicleRig.setArmorViewerMode(this.armorViewerActive, prof);
    const ban = document.getElementById("armor-viewer-banner");
    const tip = document.getElementById("armor-viewer-tooltip");
    if (ban) ban.classList.toggle("hidden", !this.armorViewerActive);
    if (tip && !this.armorViewerActive) tip.classList.add("hidden");
  },

  _updateArmorViewerTooltip() {
    const tip = document.getElementById("armor-viewer-tooltip");
    if (!tip || !this.armorViewerActive || !this.vehicleRig || !this.camera) return;
    this._armorRaycaster.setFromCamera(this._armorMouseNdc, this.camera);
    const rawHits = this._armorRaycaster.intersectObject(this.vehicleRig.root, true);
    const hit = rawHits.find((h) => {
      const o = h.object;
      if (!o || !o.visible || o.renderOrder >= 10) return false;
      const m0 = Array.isArray(o.material) ? o.material[0] : o.material;
      return !!(m0 && !m0.transparent && m0.depthWrite !== false);
    });
    if (!hit) { tip.classList.add("hidden"); return; }
    const sp = this.vehicle.spec;
    const prof = this._getArmorProfile(sp, this.vehicle.vState);
    const localPt = this.vehicleRig.root.worldToLocal(hit.point.clone());
    const halfW = (sp.bodyWidth || 3.2) * 0.42;
    const halfL = (sp.bodyLen || 6.2) * 0.34;
    const turretY = sp.isSchreckensfurst ? 1.52 : (sp.isTracked ? 1.46 : 1.65);
    const roofY   = sp.isSchreckensfurst ? 2.48 : (sp.isTracked ? 2.28 : 2.30);
    let zoneName = "FRONT GLACIS", nominal = prof.front;
    if (localPt.y > roofY) { zoneName = "ROOF ARMOR"; nominal = prof.roof; }
    else if (localPt.y > turretY) {
      const tSideW = halfW * 0.62, tRearZ = -halfL * 0.55;
      if (localPt.z < tRearZ) { zoneName = "TURRET REAR / BUSTLE"; nominal = prof.turretRear; }
      else if (Math.abs(localPt.x) > tSideW && localPt.z < halfL * 0.45) { zoneName = "TURRET SIDE"; nominal = prof.turretSide; }
      else { zoneName = "TURRET FRONT / MANTLET"; nominal = prof.turretFront; }
    }
    else if (localPt.y < 0.34) { zoneName = "BELLY PLATE"; nominal = prof.belly; }
    else if (Math.abs(localPt.x) > halfW) {
      zoneName = localPt.z >= 0 ? "FRONT-SIDE HULL" : "REAR-SIDE HULL";
      nominal = localPt.z >= 0 ? prof.sideFront : prof.sideRear;
    } else if (localPt.z < -halfL) { zoneName = "REAR HULL / ENGINE DECK"; nominal = prof.rear; }

    let angleDeg = 0;
    if (hit.face && hit.object) {
      const worldN = hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize();
      const viewDir = this.camera.position.clone().sub(hit.point).normalize();
      const cosT = Math.max(0.15, Math.min(1.0, Math.abs(worldN.dot(viewDir))));
      angleDeg = Math.acos(cosT) * (180 / Math.PI);
    }
    const effMm = Math.round(nominal / Math.max(0.28, Math.cos(angleDeg * Math.PI / 180)));
    tip.innerHTML = `<div style="color:#38bdf8;font-weight:900;">${zoneName}</div>`
      + `<div>Nominal: <b>${nominal} mm</b> RHA</div>`
      + `<div>Impact Angle: <b>${angleDeg.toFixed(1)}°</b></div>`
      + `<div style="color:#fde047;">Effective LOS: <b>${effMm} mm</b></div>`;
    tip.style.left = Math.min(window.innerWidth - 230, this._armorMousePx.x + 16) + "px";
    tip.style.top = Math.min(window.innerHeight - 110, this._armorMousePx.y + 16) + "px";
    tip.classList.remove("hidden");
  },

  toggleFcsLaser() {
    if (!this.vehicle || this.onFoot) return;
    const vid = this.vehicle.vState.vehicleId;
    if (vid !== "pzkpfw_140a4" && vid !== "harimau" && vid !== "t72") {
      this.ui.toast("FCS & 2-Axis Gun Stabilizer is equipped on PzKpfw 140A4, Harimau & T-72B!", true);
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
    this.ui.toast(this.fcsLaserOn
      ? "🎯 FCS & 2-AXIS STABILIZER ACTIVE (Gun stays level on rough terrain!)"
      : "🔇 FCS & Stabilizer OFF (Manual Turret Mode)");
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
    // v19.2 AIRCRAFT DAMAGE ROUTING (Shilka AA flak, tank cannons, fighter cannons & AAMs vs active local plane!)
    if (this.planes && this.planes.activePlane) {
      if (fromSelf) return;
      const ap = this.planes.activePlane;
      const isDirectAir = !!(hitInfo && hitInfo.hitPeerId && this.network && hitInfo.hitPeerId === this.network.peerId);
      const dAir = Math.hypot(hx - ap.gx, hy - ap.gy, hz - ap.gz);
      const flakRad = (caliberMm >= 100) ? 26.0 : ((caliberMm >= 20) ? 16.0 : 9.0);
      if (isDirectAir || dAir <= flakRad) {
        const dmg = (caliberMm >= 100) ? 95 : ((caliberMm >= 23) ? 26 : Math.max(10, caliberMm * 0.9));
        const srcLbl = caliberMm === 23 ? "ZSU-23-4 SHILKA FLAK" : `${Math.round(caliberMm)}mm ${String(shell).toUpperCase()}`;
        this.planes.damageLocalPlane(dmg, srcLbl, this);
      }
      return;
    }
    if (this.onFoot && !this.playerDead) {
      const dExpF = Math.hypot(hx - this.playerFoot.x, hz - this.playerFoot.z);
      const expRad = caliberMm >= 100 ? 18.0 : (caliberMm >= 23 ? 8.5 : 4.0);
      if (dExpF < expRad + 12) {
        const prox = Math.max(0, 1.0 - dExpF / (expRad + 12));
        this.triggerShellShock(Math.min(1.0, 0.45 + prox * 0.65), dExpF < expRad);
      }
      if (dExpF < expRad) {
        const splashDmg = (caliberMm >= 100 ? 95 : 42) * Math.max(0.25, 1.0 - dExpF / expRad);
        const kAng = Math.atan2(this.playerFoot.x - hx, this.playerFoot.z - hz);
        this.damageLocalPlayer(splashDmg, `${Math.round(caliberMm)}mm Blast`, { x: Math.sin(kAng) * 11, y: 5.5, z: Math.cos(kAng) * 11 }, true, shooterPeerId);
      }
      if (!hitInfo || !hitInfo.hitPeerId || !this.network || hitInfo.hitPeerId !== this.network.peerId) return;
    }
    if (!this.vehicle) return;
    const isDirectHit = !!(hitInfo && hitInfo.hitPeerId && this.network && hitInfo.hitPeerId === this.network.peerId);
    if (this.onFoot && !isDirectHit && Math.hypot(hx - this.vehicle.pos.x, hz - this.vehicle.pos.z) > 14.0) return;
    const vs = this.vehicle.vState, spec = this.vehicle.spec;
    const vx = this.vehicle.pos.x, vy = this.vehicle.pos.y + 1.0, vz = this.vehicle.pos.z;
    const dist = Math.hypot(hx - vx, hz - vz);
    const dy = Math.abs(hy - vy);

    const isAp     = (shell === "ap" || shell === "ap140");
    const isHesh   = (shell === "hesh140" || shell === "hesh");
    const isTherm  = (shell === "therm" || shell === "therm140");
    const isRocket = (shell === "rocket122" || shell === "rlg140");
    const isHe     = (shell === "he" || isHesh || isRocket);
    const isAuto   = (shell === "auto40" || shell === "auto30" || shell === "auto23" || shell === "mg" || (!isAp && !isHe && !isTherm && caliberMm <= 45));
    if (isAp && fromSelf) return;
    if (isDirectHit) {
      if (dist > 28.0 || dy > 14.0) return;
    } else {
      const hullApRad = Math.max(4.6, (spec.bodyLen || 6.5) * 0.65);
      const maxRad = isAp ? hullApRad : (isTherm ? 32.0 : (shell === "rocket122" ? 30.0 : (isHe ? 19.0 : (caliberMm >= 35 ? 6.2 : 4.2))));
      if (dist > maxRad || dy > (isAp ? 4.2 : 12.0)) return;
    }

    const is140 = !!spec.isSchreckensfurst;
    const isTank = !!spec.isTracked;
    const hasK5 = (spec.id === "t72" && !!(vs.upgrades && vs.upgrades.t72Kontakt5));
    const hasEra = is140 || hasK5;
    const isArmored = is140 || isTank || spec.id === "btr80" || spec.id === "komodo_turret" || spec.id === "komodo_std" || spec.id === "komodo_recon" || spec.id === "shilka" || spec.id === "harimau";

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
    const fullSlopeFactor = 1.0 / Math.max(0.32, effCosTheta);
    // HESH plastic explosive squashes onto angled steel — ignores HALF of the slope angling bonus!
    const effSlopeFactor = isHesh ? (1.0 + (fullSlopeFactor - 1.0) * 0.5) : fullSlopeFactor;
    const effArmorMm = zoneRha * effSlopeFactor;

    const weaponPenMm = (caliberMm >= 140) ? (isAp ? 880 : (isHesh ? 490 : 520))
      : (caliberMm >= 120 ? (isAp ? 620 : 380)
      : (caliberMm >= 100 ? (isAp ? 480 : 340)
      : (caliberMm >= 35 ? 115
      : (caliberMm >= 28 ? 72
      : (caliberMm >= 20 ? 46
      : (caliberMm >= 14 ? 32 : 20))))));

    // 4. KONTAKT-5 ERA PER-SIDE REACTIVE DETONATION (T-72B w/ Kontakt-5 or PzKpfw 140A4)
    let eraTriggered = false;
    let eraDmgMult = 1.0;
    if (!this._eraCharges) this._resetEraCharges();
    if (hasEra && !fromSelf && eraFace && this._eraCharges[eraFace] > 0 && (isHe || isHesh || isTherm || isRocket)) {
      this._eraCharges[eraFace]--;
      eraTriggered = true;
      eraDmgMult = 0.45; // Cuts penetration & damage by 55%!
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
      if (this.ui) this.ui.toast(`⚡ KONTAKT-5 ERA DETONATED (${eraFace.toUpperCase()})! (${this._eraCharges[eraFace]} left)`);
    }

    const effPenMm = weaponPenMm * eraDmgMult;
    const hlth = vs.health;

    // 5. AUTO-RICOCHET & HEAVY MBT NON-PENETRATION (with caliber overmatch & exposed track/optic chip!)
    // Overmatch >= 1.75x (e.g. 140mm vs <80mm plate) NEVER auto-ricochets!
    const apRicochetAngle = (overmatchRatio >= 1.75) ? 89 : (overmatchRatio >= 1.15 ? 82 : 75);
    const apObliqueBounce = isAp && isArmored && (rawAngleDeg > apRicochetAngle || effPenMm < effArmorMm);
    const heNonPen = (isHe && !isTherm && isArmored) && (effPenMm < effArmorMm * 0.92);
    const autoBounce = isAuto && (effPenMm < effArmorMm * 0.92);
    if (apObliqueBounce || heNonPen || autoBounce) {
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
        for (let k = 0; k < (isAp ? 14 : 8); k++) {
          this.particles.emitRGB(
            hx, hy + 0.15, hz,
            refl.x * (6 + Math.random() * 10) + (Math.random() - 0.5) * 6,
            2.2 + Math.random() * 5.0,
            refl.z * (6 + Math.random() * 10) + (Math.random() - 0.5) * 6,
            1.0, 0.85, 0.32, 0.32 + Math.random() * 0.2, -9.0, 1.2
          );
        }
      }
      if (this.audio && this.audio.playArmorRicochet) this.audio.playArmorRicochet(isAp ? 0.95 : 0.65);
      else if (this.audio) this.audio.playImpact(0.32);
      if (this.audio && this.audio.playArmorClang) this.audio.playArmorClang(caliberMm, true);
      if (!trackSnapped && this.ui) {
        this.ui.toast(`🛡 ${zoneLabel} RICOCHET! ${Math.round(effArmorMm)}mm eff vs ${Math.round(effPenMm)}mm ${shell.toUpperCase()}`);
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
    const falloff = (isAp || isDirectHit) ? 1.0 : Math.max(0.18, 1.0 - (dist / Math.max(6, isTherm ? 32.0 : 19.0)));
    const calMult = Math.pow(Math.max(14, caliberMm) / 125.0, 1.35);
    let armorMult = Math.max(0.18, Math.min(1.25, effPenMm / Math.max(10, effArmorMm)));
    if (is140) armorMult = Math.min(armorMult, isTherm ? 0.58 : (isHe ? 0.44 : 0.78));
    else if (isTank) armorMult = Math.min(armorMult, isTherm ? 0.78 : (isHe ? 0.64 : 1.05));
    armorMult *= eraDmgMult;

    const baseDmg = isTherm ? 78 : (isHesh ? 64 : (isHe ? 54 : (isAp ? 58 : (caliberMm >= 35 ? 22 : (caliberMm >= 28 ? 15 : (caliberMm >= 20 ? 11 : 7))))));
    const dmg = baseDmg * calMult * falloff * armorMult;

    if ((is140 || isTank || isArmored) && this.audio) {
      if (this.audio.playArmorClang) this.audio.playArmorClang(caliberMm, false);
      if (caliberMm >= 90 && this.audio.playConcussionMuffle) this.audio.playConcussionMuffle();
    }
    // LOCATION-ACCURATE DAMAGEABLE MODULES & AMMO STOWAGE COOK-OFFS (Direct hits only for carousel detonation!)
    let cookoffKind = null;
    if (isArmored && caliberMm >= 20) {
      if (zone === "TURRET" || zone === "ROOF") {
        this.tankModules.turretRing = Math.max(0, this.tankModules.turretRing - dmg * 0.90);
        this.tankModules.gunBreech  = Math.max(0, this.tankModules.gunBreech  - dmg * 0.72);
        if (Math.abs(hitLocalPt.x) < 0.75 && hitLocalPt.z > 0.2) {
          this.tankModules.gunBarrel = Math.max(0, this.tankModules.gunBarrel - dmg * 0.95);
        }
        if (Math.random() < 0.35) this.tankModules.lwsSensor = Math.max(0, this.tankModules.lwsSensor - 65);
        if (Math.random() < 0.32) this.tankModules.secBarrel = Math.max(0, this.tankModules.secBarrel - 70);
      }
      if (caliberMm >= 90 && dmg > 16 && (isDirectHit || dist < 4.5)) {
        if (spec.id === "t72" && !this.turretPopActive && Math.abs(hitLocalPt.z) < 1.65 && zone !== "REAR" && zone !== "TRACKS") {
          this.turretPopActive = true;
          this.turretPopVy = 19.5;
          vs.burnedOut = true;
          this.cookoffJetTimer = 3.6;
          cookoffKind = "cosmonaut";
          if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
          if (this.ui) this.ui.toast("🚀 T-72 CAROUSEL COOK-OFF!! Turret launched — exit [F] or recover to any Garage!", true);
        } else if (is140 && zone === "TURRET" && hitLocalPt.z < -0.10) {
          const hitLeft = (hitLocalPt.x < 0);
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
        } else if (spec.id === "bm21" && (vs.bm21Rockets || 0) > 0 && hitLocalPt.z < 0.2 && hitLocalPt.y > 1.15) {
          vs.bm21Rockets = 0;
          vs.burnedOut = true;
          this.cookoffJetTimer = 4.5; cookoffKind = "grad";
          if (this.particles) this.particles.emitCrashBurst(vx, vy + 1.8, vz, 3.2, "rock", this.weather.weather);
          if (this.audio && this.audio.playTank125mmBlast) this.audio.playTank125mmBlast(155);
          if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
          if (this.ui) this.ui.toast("💥 BM-21 GRAD ROCKET RACK DETONATED!! MASSIVE SECONDARY EXPLOSION!", true);
        } else if ((spec.id === "harimau" && zone === "TURRET" && hitLocalPt.z < -0.1) || ((spec.id === "shilka" || spec.id === "komodo_turret") && zone === "TURRET")) {
          vs.t72HeAmmo = 0; vs.t72ApAmmo = 0; vs.shilkaAmmo = 0; vs.btrAmmo = 0;
          this.cookoffJetTimer = 3.5; cookoffKind = "blowout";
          if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
          if (this.ui) this.ui.toast("🔥 AMMO RACK BLOW-OUT! Crew survived — all ammo cooked off!", true);
        }
      }
    }
    hlth.body = Math.max(4, (hlth.body !== undefined ? hlth.body : 100) - dmg * 0.85);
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
      // Autocannons (23/30/40mm) & 14.5mm penetrating light armor (BTR/Komodo/Shilka/civilian)
      if (p) {
        const autoTargets = zone === "REAR"
          ? ["radiator", "pistons", "headGasket"]
          : (zone === "SIDE" ? ["gearboxGears", "transferCase", "fuelInjectors"] : ["radiator", "intercooler", "tieRods"]);
        for (const id of autoTargets) {
          if (p[id]) p[id].hp = Math.max(4, p[id].hp - dmg * 0.85);
        }
      }
      hlth.glass = Math.max(0, (hlth.glass !== undefined ? hlth.glass : 100) - Math.min(45, dmg * 1.4));
      if (Math.random() < 0.45 && this.vehicle.damageHeadlights) this.vehicle.damageHeadlights(35, 0);
      if (isTank) {
        const tKey = sideSign < 0 ? "trackL" : "trackR";
        hlth[tKey] = Math.max(0, (hlth[tKey] !== undefined ? hlth[tKey] : 100) - dmg * 1.6);
        if ((hlth[tKey] !== undefined ? hlth[tKey] : 100) < 15 && !this._trkAlreadySnapped?.[tKey]) { trackSnapped = true; if (!this._trkAlreadySnapped) this._trkAlreadySnapped = {}; this._trkAlreadySnapped[tKey] = true; }
      } else if (vs.blownTires && vs.blownTires.length > 0 && Math.random() < 0.55) {
        const wi = Math.floor(Math.random() * vs.blownTires.length);
        vs.blownTires[wi] = true;
        if (this.ui) this.ui.toast("💥 TIRE SHOT OUT! Swap spare or Field Repair [X]!", true);
      }
    }

    // Physical blast impulse (none on pinpoint APFSDS!)
    if (!isAp) {
      const ang = Math.atan2(vx - hx, vz - hz);
      const imp = (isTherm ? 28 : (isHe ? 18 : 5)) * falloff * eraDmgMult * (isTank ? 0.42 : 1.0);
      this.vehicle.applyExternalImpulse(Math.sin(ang) * imp, imp * 0.45, Math.cos(ang) * imp, (Math.random() - 0.5) * 3.2 * falloff);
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
    this.apsFlashTimer = 0.65;
    if (this.audio.playApsIntercept) this.audio.playApsIntercept();
    if (this.cryptids && this.cryptids.projectiles) {
      for (let i = this.cryptids.projectiles.length - 1; i >= 0; i--) {
        const pr = this.cryptids.projectiles[i];
        if (Math.hypot(pr.gx - this.vehicle.pos.x, pr.gz - this.vehicle.pos.z) < 42) {
          this.particles.emitCrashBurst(pr.gx, pr.gy, pr.gz, 1.4, "rock", this.weather.weather);
          this.scene.remove(pr.mesh);
          this.cryptids.projectiles.splice(i, 1);
        }
      }
    }
    if (this.skinwalker) this.skinwalker.repel(this.audio);
  },

  _hitOceanCryptids(rx, ry, rz, dmg = 22) {
    if (!this.oceanCryptids) return { hit: false };
    const ab = this.boats ? this.boats.activeBoat : null;
    const ax = ab ? ab.gx : this.vehicle.pos.x;
    const az = ab ? ab.gz : this.vehicle.pos.z;
    return this.oceanCryptids.applyWeaponHit(rx, ry, rz, dmg, ax, az, this.network ? this.network.peerId : "__local__", this.audio, this.ui, this.network);
  },

  fireP140MainCannon() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    if (vs.vehicleId !== "pzkpfw_140a4" || this.t72ReloadTimer > 0) return;
    if (this.tankModules && this.tankModules.gunBarrel < 15) { this.ui.toast("🚫 140mm BARREL DESTROYED! Repair at front hood [F] or Garage!", true); return; }
    if (this.tankModules && this.tankModules.gunBreech < 18 && Math.random() < 0.35) {
      if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
      this.ui.toast("⚠ BREECH MISFIRE! Damaged breech failed to ignite — pull trigger again!", true);
      return;
    }
    const sh = vs.p140ShellType || "ap140";
    const keyMap = { ap140: "p140ApAmmo", hesh140: "p140HeshAmmo", therm140: "p140ThermAmmo", rlg140: "p140RlgAmmo" };
    const ammoKey = keyMap[sh] || "p140ApAmmo";
    if ((vs[ammoKey] || 0) <= 0) {
      this.ui.toast(`OUT OF ${sh.toUpperCase()} — Press [R] to switch shell or Resupply at any Garage!`, true);
      return;
    }
    vs[ammoKey]--;
    const brPen140 = this.tankModules ? (1.0 + Math.max(0, (100 - this.tankModules.gunBreech) / 100) * 0.85) : 1.0;
    this.t72ReloadTotal = +(4.8 * brPen140).toFixed(2);
    this.t72ReloadTimer = this.t72ReloadTotal;
    this.t72BarrelRecoil = 1.0;
    this.t72MainFlash = 0.18;

    const mz = this._getActiveMuzzleTransform();
    const aimDir = this._getBarrelAimWorldDir();
    this.vehicle.applyRecoilTorque(mz.dirWorld, 2.35, 1.15, 2.05);
    this.particles.emitMuzzleShockwave(mz.tipWorld, mz.dirWorld, this.world, this.weather.weather, 1.85, false);
    this.barrelSmokeTimer = Math.max(this.barrelSmokeTimer, 8.0);
    this.barrelHeat = Math.min(1.0, this.barrelHeat + 0.65);
    if (this.audio.play140mmEtcBlast) this.audio.play140mmEtcBlast();
    if (this.audio.playLinearAutoloader) this.audio.playLinearAutoloader();
    this.cameraShake = Math.max(this.cameraShake, 0.72);

    if (sh === "rlg140") {
      const mGrp = new THREE.Group();
      const mBody = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 2.1, 8), new THREE.MeshBasicMaterial({ color: 0xe63946 }));
      mBody.rotation.x = Math.PI / 2; mGrp.add(mBody);
      const mPlume = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.8, 7), new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.92 }));
      mPlume.rotation.x = -Math.PI / 2; mPlume.position.z = -1.6; mGrp.add(mPlume);
      this.scene.add(mGrp);
      const spd = 165;
      this.guidedMissiles.push({
        gx: mz.tipWorld.x, gy: mz.tipWorld.y, gz: mz.tipWorld.z,
        vx: aimDir.x * spd, vy: aimDir.y * spd, vz: aimDir.z * spd,
        speed: spd, life: 6.5, mesh: mGrp
      });
      return;
    }

    const maxRange = sh === "ap140" ? 560 : 450;
    const rayStart140 = mz.pivotWorld || mz.tipWorld;
    const convDir140 = this._getConvergedAimDir(rayStart140, maxRange, aimDir);
    if (this.tankModules && this.tankModules.gunBarrel < 50) {
      const spr = (50 - this.tankModules.gunBarrel) * 0.0009;
      convDir140.x += (Math.random() - 0.5) * spr; convDir140.y += (Math.random() - 0.5) * spr; convDir140.z += (Math.random() - 0.5) * spr;
      convDir140.normalize();
    }
    const obbHit140 = this._raycastRemotePlayersOBB(rayStart140.x, rayStart140.y, rayStart140.z, convDir140.x, convDir140.y, convDir140.z, maxRange);
    let effMax140 = obbHit140 ? obbHit140.t : maxRange;
    let endPt = obbHit140 ? new THREE.Vector3(obbHit140.x, obbHit140.y, obbHit140.z) : rayStart140.clone().addScaledVector(convDir140, maxRange);
    let hitRemote140 = obbHit140;
    const mHit140 = this.savannaMechas ? this.savannaMechas.checkProjectileHit(rayStart140.x, rayStart140.y, rayStart140.z, convDir140.x, convDir140.y, convDir140.z, effMax140, 140, this.particles, this.audio) : null;
    if (mHit140) { effMax140 = mHit140.t; endPt.set(mHit140.x, mHit140.y, mHit140.z); hitRemote140 = null; }
    const fHit140 = this.aiFortress ? this.aiFortress.checkProjectileHit(rayStart140.x, rayStart140.y, rayStart140.z, convDir140.x, convDir140.y, convDir140.z, effMax140, 220, 140, this) : null;
    if (fHit140) { effMax140 = fHit140.t; endPt.set(fHit140.x, fHit140.y, fHit140.z); hitRemote140 = null; }
    let hitFoot140 = null;
    const gHit140 = this._raycastGroundCombatTargets(rayStart140.x, rayStart140.y, rayStart140.z, convDir140.x, convDir140.y, convDir140.z, effMax140, 140, 240, "140mm ETC Cannon");
    if (gHit140) {
      effMax140 = gHit140.t; endPt.set(gHit140.x, gHit140.y, gHit140.z); hitRemote140 = null;
      if (gHit140.kind === "remote_foot") hitFoot140 = gHit140;
    }
    const isAp140 = (sh === "ap140");
    for (let s = 3.5; s < effMax140; s += (isAp140 ? 3.5 : 5)) {
      const rx = rayStart140.x + convDir140.x * s, ry = rayStart140.y + convDir140.y * s, rz = rayStart140.z + convDir140.z * s;
      let cHit = this.cryptids.applyCannonHit(rx, ry, rz, sh, this.audio, 140); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, 65);
      if (cHit.hit) { endPt.set(rx, ry, rz); hitRemote140 = null; break; }
      if (this.skinwalker && this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network).hit) { endPt.set(rx, ry, rz); hitRemote140 = null; break; }
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, isAp140 ? 1.5 : 6.5, this, false)) { endPt.set(rx, ry, rz); hitRemote140 = null; break; }
      if (this._applyTreeBallistics(rx, ry, rz, 160, 0, convDir140.x, convDir140.z).hit) { endPt.set(rx, ry, rz); hitRemote140 = null; break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) {
        endPt.set(rx, gh, rz); hitRemote140 = null;
        this.cryptids.applyCannonHit(rx, gh, rz, sh, this.audio, 140);
        if (this.gasStations) this.gasStations.checkProjectileHit(rx, gh, rz, isAp140 ? 1.5 : 7.5, this, false);
        if (sh === "hesh140" || sh === "therm140") {
          const cr = sh === "therm140" ? 8.2 : 5.8, cd = sh === "therm140" ? 2.4 : 1.6;
          if (this.world.addCrater(rx, rz, cr, cd)) {
            this.network.send({ type: "crater_add", x: +rx.toFixed(1), z: +rz.toFixed(1), r: cr, d: cd });
          }
        }
        break;
      }
    }
    const beamCol = sh === "ap140" ? 0x7df9ff : (sh === "therm140" ? 0xff4500 : 0xffbe0b);
    this._spawnTracerBeam(mz.tipWorld.x, mz.tipWorld.y, mz.tipWorld.z, endPt.x, endPt.y, endPt.z, beamCol, 0.22);
    this.particles.emitCrashBurst(endPt.x, endPt.y + 1.0, endPt.z, isAp140 ? 0.75 : 2.8, "rock", this.weather.weather);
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
    if (vs.vehicleId !== "pzkpfw_140a4" || this.t72CoaxCd > 0) return;
    if (this.tankModules && this.tankModules.secBarrel < 20) { this.ui.toast("🚫 40mm AUTOKANONE BARREL SILENCED! Repair [F]!", true); return; }
    if ((vs.p140AutoAmmo || 0) <= 0) return;
    this.t72CoaxCd = 0.22;
    this.t72CoaxFlash = 0.09;
    this.autoBarrelHeat = Math.min(1.0, this.autoBarrelHeat + 0.095);
    vs.p140AutoAmmo--;

    let muzzleG, aimDir;
    if (this.vehicleRig && this.vehicleRig.p140RwsMuzzleTip && this.vehicleRig.p140RwsGunPitch) {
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
    const obb40 = this._raycastRemotePlayersOBB(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, 360);
    let lim40 = obb40 ? obb40.t : 360;
    let endPt = obb40 ? new THREE.Vector3(obb40.x, obb40.y, obb40.z) : muzzleG.clone().addScaledVector(aimDir, 360);
    let hitRemote40 = obb40;
    const mHit40 = this.savannaMechas ? this.savannaMechas.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, lim40, 40, this.particles, this.audio) : null;
    if (mHit40) { lim40 = mHit40.t; endPt.set(mHit40.x, mHit40.y, mHit40.z); hitRemote40 = null; }
    const fHit40 = this.aiFortress ? this.aiFortress.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, lim40, 68, 40, this) : null;
    if (fHit40) { lim40 = fHit40.t; endPt.set(fHit40.x, fHit40.y, fHit40.z); hitRemote40 = null; }
    let hitFoot40 = null;
    const gHit40 = this._raycastGroundCombatTargets(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, lim40, 40, 95, "40mm AutoKanone");
    if (gHit40) { lim40 = gHit40.t; endPt.set(gHit40.x, gHit40.y, gHit40.z); hitRemote40 = null; if (gHit40.kind === "remote_foot") hitFoot40 = gHit40; }
    for (let s = 2.5; s < lim40; s += 4.5) {
      const rx = muzzleG.x + aimDir.x * s, ry = muzzleG.y + aimDir.y * s, rz = muzzleG.z + aimDir.z * s;
      let cHit = this.cryptids.applyBulletHit(rx, ry, rz, this.audio, true, 40); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, 28);
      if (cHit.hit) { endPt.set(rx, ry, rz); hitRemote40 = null; this.particles.emitCrashBurst(rx, ry, rz, 1.1, "rock", this.weather.weather); break; }
      if (this.skinwalker && this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network).hit) { endPt.set(rx, ry, rz); hitRemote40 = null; break; }
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, 4.5, this, false)) { endPt.set(rx, ry, rz); hitRemote40 = null; break; }
      if (this._applyTreeBallistics(rx, ry, rz, 42, 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitRemote40 = null; break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) { endPt.set(rx, gh, rz); hitRemote40 = null; this.particles.emitCrashBurst(rx, gh + 0.3, rz, 0.9, "rock", this.weather.weather); break; }
    }
    this._spawnTracerBeam(muzzleG.x, muzzleG.y, muzzleG.z, endPt.x, endPt.y, endPt.z, 0xff9f1c, 0.11);
    if (this.audio.play40mmAutoKanone) this.audio.play40mmAutoKanone();
    this.cameraShake = Math.max(this.cameraShake, 0.12);
    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 25)) this.fatApeFarm.triggerRage(this.ui, this.audio);
    const pkt40 = {
      type: "weapon_fire", cal: 40,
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
    if (hitFoot40 && hitFoot40.pid) { pkt40.hitPid = hitFoot40.pid; pkt40.hitDmg = 85; }
    this.network.send(pkt40);
  },

  fireT72MainCannon() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    if (vs.vehicleId === "pzkpfw_140a4") { this.fireP140MainCannon(); return; }
    if (vs.vehicleId !== "t72" && vs.vehicleId !== "harimau") return;
    if (this.tankModules && this.tankModules.gunBarrel < 15) { this.ui.toast("🚫 MAIN GUN BARREL DESTROYED! Field Repair [F] or Garage!", true); return; }
    if (this.tankModules && this.tankModules.gunBreech < 18 && Math.random() < 0.35) {
      if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
      this.ui.toast("⚠ BREECH MISFIRE! Damaged breech failed to ignite!", true);
      return;
    }
    if (this.t72ReloadTimer > 0) {
      this.ui.toast(`Carousel Autoloader cycling... (${this.t72ReloadTimer.toFixed(1)}s)`);
      return;
    }
    const shell = (vs.t72ShellType === "therm" && vs.upgrades.t72SeismicFcs) ? "therm" : (vs.t72ShellType === "ap" ? "ap" : "he");
    const ammoKey = shell === "therm" ? "t72ThermAmmo" : (shell === "ap" ? "t72ApAmmo" : "t72HeAmmo");
    if ((vs[ammoKey] || 0) <= 0) {
      this.ui.toast(`OUT OF 125mm ${shell.toUpperCase()} SHELLS! Press [R] to switch shell or Resupply at a Town Garage!`, true);
      return;
    }
    vs[ammoKey]--;
    const brPenT = this.tankModules ? (1.0 + Math.max(0, (100 - this.tankModules.gunBreech) / 100) * 0.85) : 1.0;
    this.t72ReloadTotal = +(((vs.vehicleId === "harimau") ? 5.0 : (vs.upgrades.t72SeismicFcs ? 4.8 : 6.5)) * brPenT).toFixed(2);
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

    const maxRange = shell === "ap" ? 460 : 380;
    const rayStartT = mzMain.pivotWorld || muzzleG;
    aimDir = this._getConvergedAimDir(rayStartT, maxRange, aimDir);
    if (this.tankModules && this.tankModules.gunBarrel < 50) {
      const spr = (50 - this.tankModules.gunBarrel) * 0.0009;
      aimDir.x += (Math.random() - 0.5) * spr; aimDir.y += (Math.random() - 0.5) * spr; aimDir.z += (Math.random() - 0.5) * spr;
      aimDir.normalize();
    }
    const tankCalNow = (vs.vehicleId === "harimau") ? 105 : 125;
    const obbHitT = this._raycastRemotePlayersOBB(rayStartT.x, rayStartT.y, rayStartT.z, aimDir.x, aimDir.y, aimDir.z, maxRange);
    let effMaxT = obbHitT ? obbHitT.t : maxRange;
    let endPt = obbHitT ? new THREE.Vector3(obbHitT.x, obbHitT.y, obbHitT.z) : rayStartT.clone().addScaledVector(aimDir, maxRange);
    let hitRemoteT = obbHitT;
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
    const gHitT = this._raycastGroundCombatTargets(rayStartT.x, rayStartT.y, rayStartT.z, aimDir.x, aimDir.y, aimDir.z, effMaxT, tankCalNow, 180, `${tankCalNow}mm Cannon`);
    if (gHitT) {
      effMaxT = gHitT.t; endPt.set(gHitT.x, gHitT.y, gHitT.z); hitRemoteT = null;
      if (gHitT.kind === "remote_foot") hitFootT = gHitT;
    }
    let hitRes = { hit: false };

    for (let s = 3.0; s < effMaxT; s += 4.5) {
      const rx = rayStartT.x + aimDir.x * s;
      const ry = rayStartT.y + aimDir.y * s;
      const rz = rayStartT.z + aimDir.z * s;
      let cHit = this.cryptids.applyCannonHit(rx, ry, rz, shell, this.audio, tankCalNow); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, 52);
      if (!cHit.hit && this.skinwalker) this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network);
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, 4.2, this, false)) { endPt.set(rx, ry, rz); hitRemoteT = null; break; }
      if (this._applyTreeBallistics(rx, ry, rz, 20, 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitRemoteT = null; break; }
      if (cHit.hit) { endPt.set(rx, ry, rz); hitRes = cHit; hitRemoteT = null; break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) {
        endPt.set(rx, gh, rz); hitRemoteT = null;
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

    const mzBeam = this._getActiveMuzzleTransform();
    this._spawnTracerBeam(mzBeam.tipWorld.x, mzBeam.tipWorld.y, mzBeam.tipWorld.z, endPt.x, endPt.y, endPt.z, shell === "therm" ? 0xff4500 : (shell === "ap" ? 0x00f5ff : 0xffbe0b), shell === "therm" ? 0.24 : 0.15);
    this.particles.emitCrashBurst(endPt.x, endPt.y + 1.0, endPt.z, shell === "he" ? 2.4 : 1.5, "rock", this.weather.weather);

    // COLOSSAL 125mm BLAST + 6.5s MULTI-STAGE MECHANICAL CAROUSEL AUTOLOADER SOUND!
    this.audio.playTank125mmBlast(vs && vs.vehicleId === "harimau" ? 105 : 125);
    this.audio.playTankAutoloader();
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

  // SECONDARY: T-72B ROOF-MOUNTED 14.5mm HEAVY MACHINE GUN (Middle-Click OR Hold [Shift]!)
  fireT72Coax145() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    if (vs.vehicleId === "pzkpfw_140a4") { this.fireP140AutoKanone40mm(); return; }
    if ((vs.vehicleId !== "t72" && vs.vehicleId !== "harimau") || this.t72CoaxCd > 0) return;
    if (this.tankModules && this.tankModules.secBarrel < 20) { this.ui.toast("🚫 SECONDARY 14.5mm BARREL SILENCED! Repair [F]!", true); return; }
    if ((vs.t72CoaxAmmo || 0) <= 0) {
      this.ui.toast("OUT OF 14.5mm SECONDARY AMMO! Resupply at a Town Garage!", true); return;
    }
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
    } else {
      muzzleG = new THREE.Vector3(0.58, 2.96, 0.18).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
      aimDir = this._getBarrelAimWorldDir(this.p140RwsYaw);
    }
    const obbCx = this._raycastRemotePlayersOBB(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, 240);
    let limCx = obbCx ? obbCx.t : 240;
    let endPt = obbCx ? new THREE.Vector3(obbCx.x, obbCx.y, obbCx.z) : muzzleG.clone().addScaledVector(aimDir, 240);
    let hitRemoteCx = obbCx;
    const mHitCx = this.savannaMechas ? this.savannaMechas.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limCx, 14.5, this.particles, this.audio) : null;
    if (mHitCx) { limCx = mHitCx.t; endPt.set(mHitCx.x, mHitCx.y, mHitCx.z); hitRemoteCx = null; }
    const fHitCx = this.aiFortress ? this.aiFortress.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limCx, 26, 14.5, this) : null;
    if (fHitCx) { limCx = fHitCx.t; endPt.set(fHitCx.x, fHitCx.y, fHitCx.z); hitRemoteCx = null; }
    let hitFootCx = null;
    const gHitCx = this._raycastGroundCombatTargets(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limCx, 14.5, 42, "Tank Coax MG");
    if (gHitCx) { limCx = gHitCx.t; endPt.set(gHitCx.x, gHitCx.y, gHitCx.z); hitRemoteCx = null; if (gHitCx.kind === "remote_foot") hitFootCx = gHitCx; }
    let hitRes = { hit: false };
    for (let s = 2.5; s < limCx; s += 4.5) {
      const rx = muzzleG.x + aimDir.x * s, ry = muzzleG.y + aimDir.y * s, rz = muzzleG.z + aimDir.z * s;
      let cHit = this.cryptids.applyBulletHit(rx, ry, rz, this.audio, !!(vs.upgrades && vs.upgrades.t72AcousticJammer)); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, 14);
      if (!cHit.hit && this.skinwalker) this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network);
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, 4.2, this, false)) { endPt.set(rx, ry, rz); hitRemoteCx = null; break; }
      if (this._applyTreeBallistics(rx, ry, rz, 20, 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitRemoteCx = null; break; }
      if (cHit.hit) { endPt.set(rx, ry, rz); hitRes = cHit; hitRemoteCx = null; this.particles.emitCrashBurst(rx, ry, rz, 0.7, "rock", this.weather.weather); break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) { endPt.set(rx, gh, rz); hitRemoteCx = null; this.particles.emitCrashBurst(rx, gh + 0.3, rz, 0.5, "rock", this.weather.weather); break; }
    }
    const coaxCal = (vs.vehicleId === "harimau") ? 7.62 : 14.5;
    this._spawnTracerBeam(muzzleG.x, muzzleG.y, muzzleG.z, endPt.x, endPt.y, endPt.z, 0xffd166, 0.055);
    this.audio.playKPVTShot(coaxCal, 0);
    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 25)) this.fatApeFarm.triggerRage(this.ui, this.audio);
    const pktCx = {
      type: "weapon_fire", cal: coaxCal,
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
    if (hitFootCx && hitFootCx.pid) { pktCx.hitPid = hitFootCx.pid; pktCx.hitDmg = 38; }
    this.network.send(pktCx);
  },

  fireBtrTurret() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    const isKomodo30 = (vs.vehicleId === "komodo_turret");
    const isKomodoMg = (vs.vehicleId === "komodo_std");
    if (!isKomodo30 && !isKomodoMg && (vs.vehicleId !== "btr80" || !vs.upgrades.btrTurret)) return;
    if (this.btrFireCd > 0) return;
    if ((vs.btrAmmo || 0) <= 0) {
      this.ui.toast(isKomodo30 ? "OUT OF 30mm AMMO! Resupply at any Town Garage!" : (isKomodoMg ? "OUT OF 12.7mm HMG AMMO! Resupply at any Town Garage!" : "OUT OF 14.5mm AMMO! Visit Buttons on his Desert Mesa to reload ($600)!"), true);
      return;
    }
    this.btrFireCd = isKomodoMg ? 0.115 : (isKomodo30 ? 0.21 : 0.20);
    this.btrFlashTimer = isKomodoMg ? 0.065 : 0.095;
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
      muzzleLocal = new THREE.Vector3(0, 2.48, (isKomodo30 || isKomodoMg) ? 0.20 : 0.92).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
      aimDir = this._getBarrelAimWorldDir();
    }

    const maxRange = 240;
    const obbBtr = this._raycastRemotePlayersOBB(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, aimDir.x, aimDir.y, aimDir.z, maxRange);
    let limBtr = obbBtr ? obbBtr.t : maxRange;
    let endPt = obbBtr ? new THREE.Vector3(obbBtr.x, obbBtr.y, obbBtr.z) : muzzleLocal.clone().addScaledVector(aimDir, maxRange);
    let hitRemoteBtr = obbBtr;
    const mHitBtr = this.savannaMechas ? this.savannaMechas.checkProjectileHit(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, aimDir.x, aimDir.y, aimDir.z, limBtr, isKomodo30 ? 30 : 14.5, this.particles, this.audio) : null;
    if (mHitBtr) { limBtr = mHitBtr.t; endPt.set(mHitBtr.x, mHitBtr.y, mHitBtr.z); hitRemoteBtr = null; }
    const fHitBtr = this.aiFortress ? this.aiFortress.checkProjectileHit(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, aimDir.x, aimDir.y, aimDir.z, limBtr, isKomodo30 ? 55 : 26, isKomodo30 ? 30 : 14.5, this) : null;
    if (fHitBtr) { limBtr = fHitBtr.t; endPt.set(fHitBtr.x, fHitBtr.y, fHitBtr.z); hitRemoteBtr = null; }
    let hitFootBtr = null;
    const gHitBtr = this._raycastGroundCombatTargets(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, aimDir.x, aimDir.y, aimDir.z, limBtr, isKomodo30 ? 30 : 14.5, isKomodo30 ? 68 : 42, isKomodo30 ? "30mm Autocannon" : "14.5mm KPVT");
    if (gHitBtr) { limBtr = gHitBtr.t; endPt.set(gHitBtr.x, gHitBtr.y, gHitBtr.z); hitRemoteBtr = null; if (gHitBtr.kind === "remote_foot") hitFootBtr = gHitBtr; }
    let hitRes = { hit: false };

    for (let s = 2.5; s < limBtr; s += 4.5) {
      const rx = muzzleLocal.x + aimDir.x * s;
      const ry = muzzleLocal.y + aimDir.y * s;
      const rz = muzzleLocal.z + aimDir.z * s;
      if (this.aiEntities && this.aiEntities.hitAnimalAt) {
        const aHit = this.aiEntities.hitAnimalAt(rx, ry, rz, 3.6, 85, "gunfire");
        if (aHit) {
          endPt.set(rx, ry, rz); hitRemoteBtr = null;
          if (aHit.killed) this.ui.toast(`🎯 ${aHit.label} eliminated!`);
          break;
        }
      }
      let cHit = this.cryptids.applyBulletHit(rx, ry, rz, this.audio, !!(vs.upgrades && vs.upgrades.t72AcousticJammer)); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, 14);
      if (!cHit.hit && this.skinwalker) this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network);
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, 4.2, this, false)) { endPt.set(rx, ry, rz); hitRemoteBtr = null; break; }
      if (this._applyTreeBallistics(rx, ry, rz, 20, 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitRemoteBtr = null; break; }
      if (cHit.hit) {
        endPt.set(rx, ry, rz); hitRemoteBtr = null;
        hitRes = cHit;
        this.particles.emitCrashBurst(rx, ry, rz, 0.75, "rock", this.weather.weather);
        break;
      }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) {
        endPt.set(rx, gh, rz); hitRemoteBtr = null;
        this.particles.emitCrashBurst(rx, gh + 0.3, rz, 0.55, "rock", this.weather.weather);
        break;
      }
    }

    const btrCalAudio = isKomodo30 ? 30 : (isKomodoMg ? 12.7 : 14.5);
    this._spawnTracerBeam(muzzleLocal.x, muzzleLocal.y, muzzleLocal.z, endPt.x, endPt.y, endPt.z);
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
    if (!vs.stowedUpgrades) vs.stowedUpgrades = {};
    vs.stowedUpgrades[uid] = !vs.stowedUpgrades[uid];
    if (uid === "mudTires") {
      if (this.vehicleRig) { this.scene.remove(this.vehicleRig.root); this._disposeObject3D(this.vehicleRig.root); }
      this.vehicleRig = KK.VehicleBuilder.buildVehicle(this.activeVehicleId, vs, true);
      this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
      this.scene.add(this.vehicleRig.root);
    } else {
      this.vehicleRig.applyUpgrades(vs);
    }
    this.audio.playWrench();
    this._saveProgress();
    if (this.ui.activeModal === "garage") this.ui.renderGarage();
    this.ui.toast(vs.stowedUpgrades[uid] ? `${KK.UPGRADES[uid].name}: REMOVED / STOWED (Free to remount anytime!)` : `${KK.UPGRADES[uid].name}: MOUNTED!`);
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

  // ZSU-23-4 "SHILKA" QUAD-23mm CRYPTID SHREDDER!
  fireShilka23mm() {
    if (this.onFoot || this.ridingWithPeerId || this.ui.activeModal) return;
    const vs = this.vehicle.vState;
    if (vs.vehicleId !== "shilka" || this.shilkaFireCd > 0) return;
    if ((vs.shilkaAmmo || 0) <= 0) {
      this.ui.toast("ZSU-23-4 SHILKA OUT OF 23mm AMMO! Resupply at any Town Garage ($1,800)!", true); return;
    }
    this.shilkaFireCd = 0.085; // Blistering ~12 rounds/sec alternating quad autocannon!
    this.shilkaFlashTimer = 0.075;
    this.shilkaActiveBarrel = (this.shilkaActiveBarrel + 1) % 4;
    vs.shilkaAmmo--;

    let muzzleG;
    if (this.vehicleRig && this.vehicleRig.shilkaMuzzleTips && this.vehicleRig.shilkaMuzzleTips[this.shilkaActiveBarrel]) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const tipW = new THREE.Vector3();
      this.vehicleRig.shilkaMuzzleTips[this.shilkaActiveBarrel].getWorldPosition(tipW);
      muzzleG = new THREE.Vector3(tipW.x + this.world.originX, tipW.y, tipW.z + this.world.originZ);
    } else {
      const bOff = [[-0.34, 0.12], [0.34, 0.12], [-0.34, -0.12], [0.34, -0.12]][this.shilkaActiveBarrel];
      muzzleG = new THREE.Vector3(bOff[0], 1.92 + bOff[1], 3.80).applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
    }
    let aimDir;
    if (this.vehicleRig && this.vehicleRig.shilkaGunPitch) {
      this.vehicleRig.root.updateMatrixWorld(true);
      const qShW = new THREE.Quaternion();
      this.vehicleRig.shilkaGunPitch.getWorldQuaternion(qShW);
      aimDir = new THREE.Vector3(0, 0, 1).applyQuaternion(qShW).normalize();
    } else {
      aimDir = this._getBarrelAimWorldDir();
    }
    aimDir.x += (Math.random() - 0.5) * 0.016;
    aimDir.y += (Math.random() - 0.5) * 0.016;
    aimDir.z += (Math.random() - 0.5) * 0.016;
    aimDir.normalize();

    const shRange = 1650;
    const obbSh = this._raycastRemotePlayersOBB(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, shRange);
    let limSh = obbSh ? obbSh.t : shRange;
    let endPt = obbSh ? new THREE.Vector3(obbSh.x, obbSh.y, obbSh.z) : muzzleG.clone().addScaledVector(aimDir, shRange);
    let hitRemoteSh = obbSh;
    // ZSU-23-4 SHILKA PROXIMITY-FLAK ANTI-AIR INTERCEPT (Shreds Jets & Drones up to 1.65km!)
    const airHitSh = this.planes ? this.planes.checkAirTargetRayHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limSh, 9.5, 23, 24, this, true) : null;
    if (airHitSh) {
      limSh = airHitSh.t;
      endPt.set(airHitSh.x, airHitSh.y, airHitSh.z);
      hitRemoteSh = (airHitSh.kind === "remote_plane") ? { rp: airHitSh.rp, lx: 0, ly: 0, lz: 0, part: "hull", nx: 0, ny: 1, nz: 0 } : null;
    }
    const mHitSh = this.savannaMechas ? this.savannaMechas.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limSh, 23, this.particles, this.audio) : null;
    if (mHitSh) { limSh = mHitSh.t; endPt.set(mHitSh.x, mHitSh.y, mHitSh.z); hitRemoteSh = null; }
    const fHitSh = this.aiFortress ? this.aiFortress.checkProjectileHit(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, limSh, 34, 23, this) : null;
    if (fHitSh) { limSh = fHitSh.t; endPt.set(fHitSh.x, fHitSh.y, fHitSh.z); hitRemoteSh = null; }
    let hitFootSh = null;
    const gHitSh = this._raycastGroundCombatTargets(muzzleG.x, muzzleG.y, muzzleG.z, aimDir.x, aimDir.y, aimDir.z, Math.min(limSh, 420), 23, 52, "ZSU-23-4 Shilka 23mm");
    if (gHitSh) { limSh = gHitSh.t; endPt.set(gHitSh.x, gHitSh.y, gHitSh.z); hitRemoteSh = null; if (gHitSh.kind === "remote_foot") hitFootSh = gHitSh; }
    let hitRes = { hit: false };
    const groundCheckLim = Math.min(limSh, 420);
    for (let s = 2.5; s < groundCheckLim; s += 4.5) {
      const rx = muzzleG.x + aimDir.x * s, ry = muzzleG.y + aimDir.y * s, rz = muzzleG.z + aimDir.z * s;
      let cHit = this.cryptids.applyBulletHit(rx, ry, rz, this.audio, true, 23); if (!cHit.hit) cHit = this._hitOceanCryptids(rx, ry, rz, 18);
      if (!cHit.hit && this.skinwalker) this.skinwalker.applyHit(rx, ry, rz, this.audio, this.network);
      if (this.gasStations && this.gasStations.checkProjectileHit(rx, ry, rz, 4.2, this, false)) { endPt.set(rx, ry, rz); hitRemoteSh = null; break; }
      if (this._applyTreeBallistics(rx, ry, rz, 20, 0, aimDir.x, aimDir.z).hit) { endPt.set(rx, ry, rz); hitRemoteSh = null; break; }
      if (cHit.hit) { endPt.set(rx, ry, rz); hitRes = cHit; hitRemoteSh = null; this.particles.emitCrashBurst(rx, ry, rz, 0.85, "rock", this.weather.weather); break; }
      const gh = this.world.getTerrainInfo(rx, rz, false).height;
      if (ry <= gh) { endPt.set(rx, gh, rz); hitRemoteSh = null; this.particles.emitCrashBurst(rx, gh + 0.25, rz, 0.55, "rock", this.weather.weather); break; }
    }

    this._spawnTracerBeam(muzzleG.x, muzzleG.y, muzzleG.z, endPt.x, endPt.y, endPt.z, 0xffd166, 0.068);
    this.audio.playShilka23mm();
    this.cameraShake = Math.max(this.cameraShake, 0.08);
    const mzSh = this._getActiveMuzzleTransform();
    this.vehicle.applyRecoilTorque(mzSh.dirWorld, 0.20, 0.12, 0.22);
    if (this.shilkaActiveBarrel % 2 === 0) {
      this.particles.emitMuzzleShockwave(mzSh.tipWorld, mzSh.dirWorld, this.world, this.weather.weather, 0.38, false);
    }
    this.barrelSmokeTimer = Math.max(this.barrelSmokeTimer, 3.4);
    this.barrelHeat = Math.min(1.0, this.barrelHeat + 0.055);
    this.autoBarrelHeat = Math.min(1.0, this.autoBarrelHeat + 0.048);
    if (this.fatApeFarm && this.fatApeFarm.isInsideSanctuary(endPt.x, endPt.z, 25)) this.fatApeFarm.triggerRage(this.ui, this.audio);

    const pktSh = {
      type: "weapon_fire", cal: 23,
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

  emergencyTowNearestTown() {
    let best = KK.TOWNS[0], bestD = 9999999;
    for (const tw of KK.TOWNS) { const d = Math.hypot(tw.x - this.vehicle.pos.x, tw.z - this.vehicle.pos.z); if (d < bestD) { bestD = d; best = tw; } }
    this.money = Math.max(0, this.money - 350);
    const ty = this.world.getTerrainInfo(best.garageX, best.garageZ, true).height;
    if (this.boats) this.boats.activeBoat = null;
    this.walkingOnBoat = null;
    this.vehicle.pos.set(best.garageX, ty + 1.5, best.garageZ); this.vehicle.vel.set(0, 0, 0); this.vehicle.angVel.set(0, 0, 0); this.vehicle.quat.identity();
    this.onFoot = false; this.localAvatar.visible = false; this.ui.closeModal(); this.ui.toast("Towed to " + best.name + " Garage (-$350)!");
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
