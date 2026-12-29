// ============================================================================
// js/core/police_and_wanted.js — Player Damage/Respawn, Body Armor, Bounties, Heists, Wanted Stars & Zolotoy/Militia Police Patrols
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.Game.prototype, {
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

  _isInMilitaryExclusionZone(gx, gz) {
    // Outpost Vostok Allied FOB (-3400, -65700) & Bastion-140 (2000, -67500) — NO POLICE EVER!
    return Math.hypot(gx + 3400, gz + 65700) < 1650 || Math.hypot(gx - 2000, gz + 67500) < 2650;
  },

  _spawnPoliceRoadblock(focusGx, focusGz, dirYaw) {
    if (this.policeRoadblocks.length >= 2) return;
    if (this._isInMilitaryExclusionZone(focusGx, focusGz)) return;
    const dist = 280 + Math.random() * 100;
    const gx = focusGx + Math.sin(dirYaw) * dist;
    const gz = focusGz + Math.cos(dirYaw) * dist;
    if (this._isInMilitaryExclusionZone(gx, gz)) return;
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
    this.radioStation = ((this.radioStation || 0) + 1) % 7;
    const names = [
      "🔇 Radio OFF",
      "📻 Daybreak - White Bat Audio",
      "📻 Icon - White Bat Audio",
      "📻 Scorched Earth - White Bat Audio",
      "📻 Second Chance - White Bat Audio",
      "📻 Sleepless - White Bat Audio",
      "📻 Solara - White Bat Audio"
    ];
    if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
    if (this.audio && this.audio.stepRadioBeat) this.audio.stepRadioBeat(0, this.radioStation);
    this.ui.toast(`Radio [.]: ${names[this.radioStation]}`);
  },

  addWantedStars(delta = 1, reason = "Crime") {
    if (!this.tutorialComplete) { this.wantedStars = 0; this.bustedTimer = 0; return; }
    if (KK.RaceTimer && KK.RaceTimer.isRacingOrStaged && KK.RaceTimer.isRacingOrStaged(this)) return;
    const apW = this.planes && this.planes.activePlane;
    const abW = this.boats && this.boats.activeBoat;
    const wx = apW ? apW.gx : (abW ? abW.gx : (this.onFoot && this.playerFoot ? this.playerFoot.x : (this.vehicle ? this.vehicle.pos.x : 0)));
    const wz = apW ? apW.gz : (abW ? abW.gz : (this.onFoot && this.playerFoot ? this.playerFoot.z : (this.vehicle ? this.vehicle.pos.z : 0)));
    if (this._isInMilitaryExclusionZone(wx, wz)) return;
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
    const tp = builtObj.rig.tankTurretPivot || builtObj.rig.armorTurretPivot;
    if (tp && builtObj.rig.root.userData && builtObj.rig.root.userData._origTurPos) {
      tp.position.copy(builtObj.rig.root.userData._origTurPos);
      tp.rotation.set(0, 0, 0);
    }
    if (!this._policeRigPool) this._policeRigPool = {};
    const vid = builtObj.vid || ((tier === true) ? "btr80" : ((tier === false) ? "jimny" : (tier || "jimny")));
    const pool = this._policeRigPool[vid] || (this._policeRigPool[vid] = []);
    if (pool.length < 6) {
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
    if (!this._policeRigPool) this._policeRigPool = {};
    const pool = this._policeRigPool[vid] || (this._policeRigPool[vid] = []);
    if (pool.length > 0) {
      const reused = pool.pop();
      reused.rig.root.position.set(0, 0, 0);
      reused.rig.root.rotation.set(0, 0, 0);
      const tp = reused.rig.tankTurretPivot || reused.rig.armorTurretPivot;
      if (tp && reused.rig.root.userData && reused.rig.root.userData._origTurPos) {
        tp.position.copy(reused.rig.root.userData._origTurPos);
        tp.rotation.set(0, 0, 0);
      }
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
    if (rig.cockpitGrp) rig.cockpitGrp.visible = false;

    const parentTarget = rig.chassis || rig.armorChassis || rig.root;
    if (!this._militsiyaSharedMats) {
      this._militsiyaSharedMats = {
        blue: new THREE.MeshStandardMaterial({ color: 0x154c9e, roughness: 0.42, metalness: 0.18 }),
        bar:  new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.55, metalness: 0.65 }),
        zolGreen: new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.30, metalness: 0.35 }),
        zolGold:  new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.28, metalness: 0.65 }),
        lightB: new THREE.MeshBasicMaterial({ color: 0x1ea8ff }),
        lightR: new THREE.MeshBasicMaterial({ color: 0xff2233 })
      };
    }
    const matBlue   = this._militsiyaSharedMats.blue;
    const matBar    = this._militsiyaSharedMats.bar;
    const matLightB = this._militsiyaSharedMats.lightB;
    const matLightR = this._militsiyaSharedMats.lightR;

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

    // Add static livery meshes BEFORE mergeStaticGroup so they batch into the chassis (0 extra draw calls!)
    const bulbSkip = [];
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
      bulbL.position.set(-0.36, 1.97, 0.08); parentTarget.add(bulbL); bulbSkip.push(bulbL);
      const bulbR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.17, 0.24), matLightR);
      bulbR.position.set(0.36, 1.97, 0.08); parentTarget.add(bulbR); bulbSkip.push(bulbR);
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
      bulbL.position.set(-0.34, barY + 0.06, barZ); parentTarget.add(bulbL); bulbSkip.push(bulbL);
      const bulbR = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.12, 0.18), matLightR);
      bulbR.position.set(0.34, barY + 0.06, barZ); parentTarget.add(bulbR); bulbSkip.push(bulbR);
    } else if (isHeavy) {
      for (const sx of [-1.46, 1.46]) {
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 0.44), decalMat);
        sign.position.set(sx, 1.28, -0.2);
        sign.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        parentTarget.add(sign);
      }
      const bulbB = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.22, 8), matLightB);
      bulbB.position.set(-0.78, 2.16, 1.45); parentTarget.add(bulbB); bulbSkip.push(bulbB);
      const bulbR = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.22, 8), matLightR);
      bulbR.position.set(0.78, 2.16, 1.45); parentTarget.add(bulbR); bulbSkip.push(bulbR);
    } else if (isTank) {
      const bulbB = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 8), matLightB);
      bulbB.position.set(-0.95, 2.48, -0.9); parentTarget.add(bulbB); bulbSkip.push(bulbB);
      const bulbR = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 8), matLightR);
      bulbR.position.set(0.95, 2.48, -0.9); parentTarget.add(bulbR); bulbSkip.push(bulbR);
    }

    rig.root.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    const pMergeTgt = rig.chassis || rig.armorChassis;
    if (KK.mergeStaticGroup && pMergeTgt) {
      const pSkip = new Set(bulbSkip);
      if (rig.cockpitGrp) pSkip.add(rig.cockpitGrp);
      if (rig.armorTurretPivot) pSkip.add(rig.armorTurretPivot);
      if (rig.turretPivot) pSkip.add(rig.turretPivot);
      KK.mergeStaticGroup(pMergeTgt, pSkip, { castShadow: false, receiveShadow: false });
    }
    if (KK.mergeStaticGroup && Array.isArray(rig.wheelAssemblies)) {
      for (let wi = 0; wi < rig.wheelAssemblies.length; wi++) {
        const wa = rig.wheelAssemblies[wi];
        if (wa && wa.spinGroup) KK.mergeStaticGroup(wa.spinGroup, null, { castShadow: false, receiveShadow: false });
      }
    }

    const tagLbl = isLambo ? "🚔 ZOLOTOY INTERCEPTOR V12"
      : (isGtr ? "🚔 ZOLOTOY PT-R PURSUIT"
      : (isRover ? "🚔 ZOLOTOY SWAT 4x4"
      : (isKomodo ? "🚔 ZOLOTOY KOMODO 30mm"
      : (isTank ? "★★★★★ SPETSNAZ T-72B" : (isHeavy ? "OMON VTR-80" : "МИЛИЦИЯ 02")))));
    const tagCol = isKomodo ? "#fbbf24" : (isZolotoy ? "#34d399" : (isTank ? "#ff2a48" : (isHeavy ? "#ff9f1c" : "#60a5fa")));
    const tag = KK.VehicleBuilder.createNameSprite(tagLbl, tagCol);
    tag.position.set(0, isKomodo ? 3.55 : (isRover ? 2.75 : (isZolotoy ? 2.25 : (isTank ? 3.8 : (isHeavy ? 3.45 : 2.65)))), 0);
    rig.root.add(tag);
    const tpInit = rig.tankTurretPivot || rig.armorTurretPivot;
    if (tpInit) rig.root.userData._origTurPos = tpInit.position.clone();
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
    // Throttle unpooled rig construction so we never freeze the frame building multiple rigs back-to-back
    const poolForTier = this._policeRigPool && this._policeRigPool[tier];
    const nowSpawnMs = performance.now();
    if ((!poolForTier || poolForTier.length === 0) && (nowSpawnMs - (this._lastPoliceRigBuildMs || 0)) < 650) return;

    // Safe spawn distance (240–360m away, inside loaded chunks for fast baked terrain queries) & NEVER directly ahead of nose!
    let ang = Math.random() * Math.PI * 2;
    const dist = 240 + Math.random() * 120;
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
    // Never spawn police inside Outpost Vostok FOB, Bastion-140, or any racetrack perimeter!
    if (this._isInMilitaryExclusionZone && (this._isInMilitaryExclusionZone(focusGx, focusGz) || this._isInMilitaryExclusionZone(gx, gz))) return;
    for (const tz of (KK.SMOOTH_TARMAC_ZONES || [])) {
      if (tz && tz.isGpCircuit && Math.hypot(gx - tz.cx, gz - tz.cz) < Math.max(tz.rx || 1200, tz.rz || 1200) + 150) return;
    }
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const gy = this.world.getTerrainInfo(gx, gz, false).height;
    if (gy < seaL + 0.8) return;
    if (this.world.resolveBuildingCollision && this.world.resolveBuildingCollision(gx, gz, gy, 3.0, 3.0).hit) return;
    if (!poolForTier || poolForTier.length === 0) this._lastPoliceRigBuildMs = nowSpawnMs;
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
          pat.deadTimer = pat.isTank ? 18.0 : 0.28;
          if (pat.isTank && !pat.ammoRacked) {
            pat.ammoRacked = true;
            const ripApart = Math.random() < 0.42;
            const angPop = Math.random() * Math.PI * 2;
            const latSpd = 2.8 + Math.random() * 3.2;
            pat.turretPopVx = Math.cos(angPop) * latSpd;
            pat.turretPopVz = Math.sin(angPop) * latSpd;
            pat.turretPopVy = 14.5 + Math.random() * 5.0;
            pat.turretPopSpinX = (Math.random() < 0.5 ? -1 : 1) * (1.6 + Math.random() * 1.4);
            pat.turretPopSpinZ = (Math.random() < 0.5 ? -1 : 1) * (1.3 + Math.random() * 1.4);
            pat.turretPopBounced = false;
            pat.cookoffTimer = 6.5;
            pat._cookoffPopCd = 0.55;
            if (this._spawnTankCatastrophicExplosion) {
              this._spawnTankCatastrophicExplosion(pat.gx, pat.gy, pat.gz, { ripApart });
            }
            if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
          } else {
            // Fiery vehicle explosion so destruction is unmistakable, then cleanly remove vehicle
            if (this._spawnTankCatastrophicExplosion) {
              this._spawnTankCatastrophicExplosion(pat.gx, pat.gy, pat.gz, { ripApart: false });
            } else if (this.particles) {
              this.particles.emitCrashBurst(pat.gx, pat.gy + 1.4, pat.gz, 3.8, "rock", this.weather ? this.weather.weather : "clear");
              this.particles.emitCrashBurst(pat.gx, pat.gy + 2.8, pat.gz, 2.8, "sand", this.weather ? this.weather.weather : "clear");
            }
          }
          if (this.audio && this.audio.playTank125mmBlast) {
            const lpP = this._getLiveListenerPos ? this._getLiveListenerPos() : this.vehicle.pos;
            const distP = Math.hypot(pat.gx - lpP.x, pat.gz - lpP.z);
            this.audio.playTank125mmBlast(pat.isTank ? 125 : 105, distP);
            if (this.audio.playArtilleryExplosion && distP < 180) this.audio.playArtilleryExplosion(Math.max(0.25, 1.0 - distP / 180));
          }
          this._spawnCashDrop(pat.gx, pat.gy, pat.gz, pat.isTank ? 1200 : (pat.isHeavy ? 650 : 350));
          if (this.progression) {
            if (pat.isTank) this.progression.unlock("tank_duelist");
            else if (pat.isHeavy) this.progression.unlock("btr_killer");
            else this.progression.unlock("cop_breaker");
          }
          this.addWantedStars(1, `Destroyed ${pat.isTank ? "Spetsnaz K-72B" : (pat.isHeavy ? "OMON VTR-80" : "Militsiya J-40")}`);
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
      this.ui.toast(`💥 Ally disabled your pursuing ${pat.isTank ? "T-72B" : (pat.isHeavy ? "OMON VTR-80" : "Militsiya J-40")}!`);
    }
  },

  _getPoliceVisState() {
    if (!this._policeVisState) {
      this._policeVisState = {
        wheelOffsets: null, wheelSpins: null, blownTires: [], steerAngle: 0,
        camberDeg: 0, toeDeg: 0, headlights: false, glassHp: 100, lightbar: false, hasLightbar: false,
        headlightL: 100, headlightR: 100, wipersOn: false, inCockpitCam: false, isEmpty: false,
        hasPassenger: true, passengerCount: 1, hasBtrTurret: false, turretYaw: 0, gunPitch: 0,
        braking: false, reversing: false, hazards: false, hoodOpen: false, smokeLevel: 0,
        dirtLevel: 0.18, snowLevel: 0, backfireTimer: 0, cargoTilt: 0, rideHeight: 0,
        thermalMode: 0, coolantTemp: 88, egtTemp: 380, barrelHeat: 0, speedKmh: 0, skipTracks: false
      };
    }
    return this._policeVisState;
  },

  _clearRemotePoliceForPeer(peerId) {
    const arr = this.remotePolicePatrols.get(peerId);
    if (arr) {
      for (const p of arr) {
        if (p._built) this._releasePoliceRig(p.tier || "jimny", p._built);
        else if (p.rig && p.rig.root) { this.scene.remove(p.rig.root); if (this._disposeObject3D) this._disposeObject3D(p.rig.root); }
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
        if (entry) {
          if (entry._built) this._releasePoliceRig(entry.tier || "jimny", entry._built);
          else if (entry.rig && entry.rig.root) { this.scene.remove(entry.rig.root); if (this._disposeObject3D) this._disposeObject3D(entry.rig.root); }
        }
        const built = this._buildMilitiaPatrolRig(d.t || "jimny");
        if (!built.rig.root.parent) this.scene.add(built.rig.root);
        const wCnt = (built.spec && built.spec.wheels) ? built.spec.wheels.length : 4;
        const fresh = {
          id: d.id, _built: built, tier: d.t || "jimny", isHeavy: d.t === "btr80" || d.t === "komodo_turret", isTank: d.t === "t72",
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
        if (arr[i]._built) this._releasePoliceRig(arr[i].tier || "jimny", arr[i]._built);
        else if (arr[i].rig && arr[i].rig.root) { this.scene.remove(arr[i].rig.root); if (this._disposeObject3D) this._disposeObject3D(arr[i].rig.root); }
        arr.splice(i, 1);
      }
    }
    this.remotePolicePatrols.set(pid, arr);
  },

  _updateRemotePolicePatrols(dt) {
    if (!this.remotePolicePatrols || this.remotePolicePatrols.size === 0) return;
    const nowMs = performance.now();
    const blinkPhase = Math.floor(nowMs / 155) % 2;
    if (this._militsiyaSharedMats && this._militsiyaSharedMats.lightB && this._militsiyaSharedMats.lightR) {
      this._militsiyaSharedMats.lightB.color.setHex(blinkPhase === 0 ? 0x1ea8ff : 0x091d3b);
      this._militsiyaSharedMats.lightR.color.setHex(blinkPhase === 1 ? 0xff1e38 : 0x3b0a12);
    }
    const fLerp = Math.min(1, dt * 10);
    const vis = this._getPoliceVisState();
    for (const [pid, arr] of this.remotePolicePatrols.entries()) {
      for (let i = arr.length - 1; i >= 0; i--) {
        const p = arr[i];
        if (nowMs - (p.lastSeen || 0) > 6500) {
          if (p._built) this._releasePoliceRig(p.tier || "jimny", p._built);
          else if (p.rig && p.rig.root) { this.scene.remove(p.rig.root); if (this._disposeObject3D) this._disposeObject3D(p.rig.root); }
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
            vis.wheelOffsets = p.wheelOffsets; vis.wheelSpins = p.wheelSpins; vis.steerAngle = 0;
            vis.hasBtrTurret = p.isHeavy || p.isTank; vis.turretYaw = p.turretYaw; vis.gunPitch = p.gunPitch;
            vis.braking = false; vis.smokeLevel = p.dead ? 1.0 : 0; vis.dirtLevel = 0.2;
            vis.thermalMode = this.thermalMode || 0; vis.speedKmh = p.spd * 3.6; vis.skipTracks = true;
            p.rig.updateVisuals(dt, vis);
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

    // Update shared siren light materials ONCE per frame for all police units & roadblocks!
    const blinkPhase = Math.floor(performance.now() / 155) % 2;
    if (this._militsiyaSharedMats && this._militsiyaSharedMats.lightB && this._militsiyaSharedMats.lightR) {
      this._militsiyaSharedMats.lightB.color.setHex(blinkPhase === 0 ? 0x1ea8ff : 0x091d3b);
      this._militsiyaSharedMats.lightR.color.setHex(blinkPhase === 1 ? 0xff1e38 : 0x3b0a12);
    }

    // Update roadblocks (spike-strip tire pop & cleanup when far behind)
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
    const cSize = KK.CHUNK_SIZE || 180;
    const cMap = this.world && this.world._chunkIntMap;
    const vis = this._getPoliceVisState();

    for (let i = this.militiaPatrols.length - 1; i >= 0; i--) {
      const p = this.militiaPatrols[i];
      const rootObj = p.rig ? p.rig.root : null;
      if (p.dead || p.ammoRacked || p.hp <= 0) {
        if (!p.dead) {
          p.dead = true;
          if (!(p.deadTimer > 0)) p.deadTimer = p.isTank ? 18.0 : 9.0;
        }
        p.deadTimer -= dt;
        p.spd *= Math.exp(-3.5 * dt);
        const tp = p.rig && (p.rig.tankTurretPivot || p.rig.armorTurretPivot);
        if (p.ammoRacked && tp) {
          if (p._origTurY === undefined) {
            p._origTurX = tp.position.x;
            p._origTurY = tp.position.y;
            p._origTurZ = tp.position.z;
          }
          if (!p._turretSettled) {
            p.turretPopVy = (p.turretPopVy !== undefined ? p.turretPopVy : 16) - 24.0 * dt;
            tp.position.x += (p.turretPopVx || 0) * dt;
            tp.position.y += p.turretPopVy * dt;
            tp.position.z += (p.turretPopVz || 0) * dt;
            tp.rotation.x += (p.turretPopSpinX || 3.8) * dt;
            tp.rotation.z += (p.turretPopSpinZ || 2.9) * dt;
            const floorY = p._origTurY - 1.35;
            if (tp.position.y < floorY && p.turretPopVy < 0) {
              tp.position.y = floorY;
              if (!p.turretPopBounced && Math.abs(p.turretPopVy) > 7.5) {
                p.turretPopBounced = true;
                p.turretPopVy = Math.abs(p.turretPopVy) * 0.28;
                p.turretPopVx = (p.turretPopVx || 0) * 0.42;
                p.turretPopVz = (p.turretPopVz || 0) * 0.42;
                p.turretPopSpinX = (p.turretPopSpinX || 3.8) * 0.45;
                p.turretPopSpinZ = (p.turretPopSpinZ || 2.9) * 0.45;
                if (this.particles) {
                  this.particles.emitCrashBurst(p.gx + tp.position.x, p.gy + 0.3, p.gz + tp.position.z, 2.6, "rock", this.weather ? this.weather.weather : "clear");
                }
                if (this.audio && this.audio.playArmorClang) this.audio.playArmorClang(140, false);
              } else {
                p.turretPopVy = 0; p.turretPopVx = 0; p.turretPopVz = 0;
                p._turretSettled = true;
              }
            }
          }
          if (p.cookoffTimer > 0) {
            p.cookoffTimer -= dt;
            const cInt = Math.min(1.0, p.cookoffTimer / 2.2);
            if (this.particles) {
              // Roaring white-orange pressurized blowtorch flame pillar
              for (let f = 0; f < 2; f++) {
                this.particles.emitRGB(
                  p.gx + (Math.random() - 0.5) * 0.65, p.gy + 1.9, p.gz + (Math.random() - 0.5) * 0.65,
                  (Math.random() - 0.5) * 2.2, 14.0 + Math.random() * 12.0 * cInt, (Math.random() - 0.5) * 2.2,
                  1.0, 0.86 - f * 0.28, 0.38 - f * 0.18, 0.65, 2.8, 1.2 + f * 0.35
                );
              }
              if (Math.random() < dt * 24) {
                this.particles.emitRGB(p.gx, p.gy + 3.2, p.gz, (Math.random() - 0.5) * 2.8, 8.5 + Math.random() * 4.5, (Math.random() - 0.5) * 2.8, 0.11, 0.11, 0.12, 1.3, 2.0, 2.2);
              }
            }
            p._cookoffPopCd = (p._cookoffPopCd || 0) - dt;
            if (p._cookoffPopCd <= 0 && p.cookoffTimer > 0.6) {
              p._cookoffPopCd = 0.45 + Math.random() * 0.65;
              if (this.particles) {
                for (let sp = 0; sp < 12; sp++) {
                  const a = Math.random() * Math.PI * 2, s = 5 + Math.random() * 13;
                  this.particles.emitRGB(p.gx, p.gy + 2.0, p.gz, Math.cos(a) * s, 9 + Math.random() * 15, Math.sin(a) * s, 1.0, 0.72, 0.16, 0.65, -11.0, 0.9);
                }
              }
              if (this.audio && this.audio.playImpact) this.audio.playImpact(0.65);
            }
          } else if (this.particles && Math.random() < dt * 14) {
            // Persistent smoldering open-ring wreck fire
            this.particles.emitRGB(p.gx + (Math.random() - 0.5) * 0.8, p.gy + 1.8, p.gz + (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 1.2, 4.0 + Math.random() * 2.5, (Math.random() - 0.5) * 1.2, 1.0, 0.40, 0.06, 0.72, 1.2, 1.1);
          }
        }
        if (this.particles && Math.random() < dt * 11) {
          this.particles.emitRGB(p.gx, p.gy + 1.6, p.gz, (Math.random() - 0.5) * 1.6, 4.6, (Math.random() - 0.5) * 1.6, 0.14, 0.14, 0.15, 0.85, 1.5, 1.6);
        }
        if (p.deadTimer <= 0) {
          if (p.ammoRacked && tp && p._origTurY !== undefined) {
            tp.position.set(p._origTurX || 0, p._origTurY, p._origTurZ || 0);
            tp.rotation.set(0, 0, 0);
          }
          if (p._built) this._releasePoliceRig(p.tier || "jimny", p._built);
          else if (rootObj) { this.scene.remove(rootObj); if (this._disposeObject3D) this._disposeObject3D(rootObj); }
          this.militiaPatrols.splice(i, 1);
        }
        continue;
      }

      const rawDx = focusGx - p.gx, rawDz = focusGz - p.gz;
      const dist = Math.hypot(rawDx, rawDz);
      if (dist > 680) {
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

      // SINGLE-PASS LOCAL-CHUNK OBSTACLE AVOIDANCE + TREE/ROCK COLLISION (50x faster than scanning all 49 chunks!)
      if (p._obsHitCd > 0) p._obsHitCd = Math.max(0, p._obsHitCd - dt);
      const fxPre = Math.sin(p.yaw), fzPre = Math.cos(p.yaw);
      const rxPre = -fzPre, rzPre = fxPre;
      const scanDist = Math.max(10, Math.min(30, Math.abs(p.spd) * 0.65));
      let avoidSteer = 0;
      let sepX = 0, sepZ = 0;
      let obsCrashed = false;
      if (!p.isTank && dist < 360 && cMap) {
        const cx0 = Math.floor((p.gx - scanDist) / cSize);
        const cx1 = Math.floor((p.gx + scanDist) / cSize);
        const cz0 = Math.floor((p.gz - scanDist) / cSize);
        const cz1 = Math.floor((p.gz + scanDist) / cSize);
        const canCrashObs = !(p._obsHitCd > 0);
        for (let cx = cx0; cx <= cx1; cx++) {
          const kx = (cx + 32768) * 65536;
          for (let cz = cz0; cz <= cz1; cz++) {
            const ch = cMap.get(kx + (cz + 32768));
            if (!ch || !ch.colliders || ch.colliders.length === 0) continue;
            const colsA = ch.colliders;
            for (let ci = 0; ci < colsA.length; ci++) {
              const ob = colsA[ci];
              if (ob.broken) continue;
              const ox = ob.x - p.gx, oz = ob.z - p.gz;
              if (Math.abs(ox) > scanDist || Math.abs(oz) > scanDist) continue;
              // 1. Direct tree/boulder collision check
              if (canCrashObs && !obsCrashed) {
                const hitR = (ob.r || 0.8) + 1.45;
                const d2O = ox * ox + oz * oz;
                if (d2O < hitR * hitR) {
                  obsCrashed = true;
                  const pSpdNow = Math.hypot(p.vx, p.vz);
                  const dO = Math.sqrt(d2O) || 1;
                  sepX += (-ox / dO) * (hitR - dO + 0.35);
                  sepZ += (-oz / dO) * (hitR - dO + 0.35);
                  if (pSpdNow > 10.5) {
                    p._obsHitCd = 0.90;
                    p.hp -= Math.max(18, (pSpdNow - 8) * 1.9);
                    p.spd *= 0.35; p.vx *= 0.30; p.vz *= 0.30;
                    p.spinVel = (Math.random() < 0.5 ? 1 : -1) * Math.min(4.5, pSpdNow * 0.16);
                    p.reverseTimer = 0.95;
                    if (this.particles && dist < 160) this.particles.emitCrashBurst(p.gx, p.gy + 1.0, p.gz, 1.1, "rock", this.weather ? this.weather.weather : "clear");
                    if (this.audio && this.audio.playCrash && dist < 95) {
                      this.audio.playCrash(Math.min(0.9, pSpdNow / 26), "npc", { isPolice: true, distAtten: Math.max(0.15, 1.0 - dist / 95) });
                    }
                  }
                  continue;
                }
              }
              // 2. Forward whisker steering avoidance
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
      if (this.particles && dist < 160 && p.maxHp && p.hp < p.maxHp * 0.45 && Math.random() < dt * 6) {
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
            if (this.particles && dist < 160) this.particles.emitCrashBurst((p.gx + o.gx) * 0.5, p.gy + 1.0, (p.gz + o.gz) * 0.5, 0.95, "rock", this.weather ? this.weather.weather : "clear");
            if (this.audio && this.audio.playCrash && dist < 90) {
              this.audio.playCrash(Math.min(0.85, relCopSpd / 28), "npc", { isPolice: true, isHeavy: !!(p.isHeavy || p.isTank), distAtten: Math.max(0.15, 1.0 - dist / 90) });
            }
          } else if ((o.gx - p.gx) * fx + (o.gz - p.gz) * fz > 0.5) {
            p.spd *= bothZolotoy ? 0.96 : 0.90;
          }
        }
      }
      if (p._copHitCd > 0) p._copHitCd = Math.max(0, p._copHitCd - dt);

      // Police-vs-Roadside Fences & Guardrails (LOCAL CHUNK ONLY — skips scanning 48 irrelevant chunks!)
      if (dist < 320 && cMap) {
        const fCx = Math.floor(p.gx / cSize);
        const fCz = Math.floor(p.gz / cSize);
        const fCh = cMap.get((fCx + 32768) * 65536 + (fCz + 32768));
        if (fCh && fCh.fences && fCh.fences.length > 0) {
          const fList = fCh.fences;
          for (let fi = 0; fi < fList.length; fi++) {
            const fn = fList[fi];
            if (fn.broken) continue;
            const dxF = p.gx - fn.x, dzF = p.gz - fn.z;
            if (Math.abs(dxF) > 3.6 || Math.abs(dzF) > 3.6) continue;
            if (Math.abs(p.gy - fn.y) > 2.4) continue;
            const pSpdF = Math.hypot(p.vx, p.vz);
            if (pSpdF > 3.5) {
              fn.broken = true;
              if (this.world.smashFence) this.world.smashFence(fn.id, p.vx, p.vz);
              p.vx *= fn.isMetal ? 0.84 : 0.94;
              p.vz *= fn.isMetal ? 0.84 : 0.94;
              p.spd *= fn.isMetal ? 0.86 : 0.95;
              if (fn.isMetal && !p.isTank) p.hp -= Math.min(18, pSpdF * 0.45);
              if (this.particles && dist < 140) this.particles.emitCrashBurst(fn.x, fn.y + 0.7, fn.z, 0.45, "gravel", this.weather ? this.weather.weather : "clear");
              if (this.audio && dist < 80) {
                if (fn.isMetal && this.audio.playImpact) this.audio.playImpact(0.45);
                else if (this.audio.playWoodSnap) this.audio.playWoodSnap();
              }
              break;
            }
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
              if (this.particles && dist < 160) this.particles.emitCrashBurst(nc.gx, nc.gy + 1.0, nc.gz, 1.0, "rock", this.weather ? this.weather.weather : "clear");
              if (this.audio && this.audio.playCrash && dist < 85) {
                this.audio.playCrash(Math.min(0.85, pSpdNow / 28), "npc", { isPolice: true, distAtten: Math.max(0.15, 1.0 - dist / 85) });
              }
            }
          }
        }
      }

      if (p.hp <= 0) {
        this._damageMilitiaPatrolsAt(p.gx, p.gy, p.gz, 3.0, 999);
        continue;
      }

      // Fast Chunk-Aware Terrain Sampling:
      // - Inside loaded chunks: O(1) baked heightmap read (forVehicle=true ONLY if chunk has bridges/overpasses/ramps/ports!)
      // - Outside loaded chunks: throttle analytical fallback to ~5Hz and interpolate height smoothly (zero FBM lag spikes!)
      const nx = p.gx + p.vx * dt + sepX;
      const nz = p.gz + p.vz * dt + sepZ;
      const nChunk = cMap ? cMap.get((Math.floor(nx / cSize) + 32768) * 65536 + (Math.floor(nz / cSize) + 32768)) : null;
      let nTerr = p.gy;
      let nOnBridge = false;
      if (nChunk) {
        const needBridgeCheck = !!(nChunk.hasBridge || nChunk.hasMegaBridge || nChunk.hasCityOverpass || nChunk.hasRamp || nChunk.hasPort);
        const nInfo = this.world.getTerrainInfo(nx, nz, needBridgeCheck);
        nTerr = nInfo.height;
        nOnBridge = !!nInfo.onBridge;
        p._offChunkGy = nTerr;
      } else {
        p._offChunkCd = (p._offChunkCd || 0) - dt;
        if (p._offChunkCd <= 0 || p._offChunkGy === undefined) {
          p._offChunkCd = 0.22;
          const nInfo = this.world.getTerrainInfo(nx, nz, false);
          p._offChunkGy = nInfo.height;
        }
        nTerr = p.gy + (p._offChunkGy - p.gy) * Math.min(1, dt * 8);
      }
      if (p.isHeavy || nOnBridge || nTerr > seaL + 0.35) {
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
              if (this.particles && dist < 160) this.particles.emitCrashBurst(p.gx, p.gy + 1.0, p.gz, 0.9, "rock", this.weather ? this.weather.weather : "clear");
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
      // Sample 4-point terrain slope at ~15Hz ONLY when within 180m & inside loaded chunk
      p.slopeTick = ((p.slopeTick || 0) + 1) % 4;
      if (p.slopeTick === 0 && dist < 180 && nChunk) {
        const rxS = Math.cos(p.yaw), rzS = -Math.sin(p.yaw);
        const hFwd  = Math.max(seaL, this.world.getTerrainInfo(p.gx + fx * hLen, p.gz + fz * hLen, nOnBridge).height);
        const hRear = Math.max(seaL, this.world.getTerrainInfo(p.gx - fx * hLen, p.gz - fz * hLen, nOnBridge).height);
        const hLft  = Math.max(seaL, this.world.getTerrainInfo(p.gx + rxS * hWid, p.gz + rzS * hWid, nOnBridge).height);
        const hRgt  = Math.max(seaL, this.world.getTerrainInfo(p.gx - rxS * hWid, p.gz - rzS * hWid, nOnBridge).height);
        p.desPitch = Math.max(-0.48, Math.min(0.48, -Math.atan2(hFwd - hRear, hLen * 2)));
        p.desRoll  = Math.max(-0.42, Math.min(0.42,  Math.atan2(hLft - hRgt, hWid * 2)));
      } else if (dist >= 180) {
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
            this.applyVehicleBodyDamage(relSpd * 0.48 * dmgScale, 5);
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
      const smokeHidden = !!(this.isConcealedBySmoke && this.isConcealedBySmoke(focusGx, focusGy + 1.2, focusGz, p.gx, p.gy + 2.0, p.gz));
      const canShoot = !smokeHidden && !this.playerDead && !p.dead && !p.ammoRacked && p.hp > 0 && ((p.isTank && dist < 195 && Math.abs(tDiff) < 0.22) || (p.isHeavy && dist < 145 && Math.abs(tDiff) < 0.25) || (!p.isHeavy && !p.isTank && this.wantedStars >= 2 && dist < zolShootRange));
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

        let hitT = Math.min(p.isTank ? 360 : 220, dist + 16);
        let hitWallB = null;
        if (this.world && this.world.raycastBuildingColliders) {
          hitWallB = this.world.raycastBuildingColliders(mOx, mOy, mOz, rxB, ryB, rzB, hitT);
          if (hitWallB) hitT = hitWallB.t;
        }
        let hitCar = null;
        let hitFootDirect = false;
        let footPerp = 999;

        if (!this.onFoot && !inPlane && !inBoat && this.vehicle && this._raycastLocalVehicle) {
          hitCar = this._raycastLocalVehicle(mOx, mOy, mOz, rxB, ryB, rzB, hitT);
          if (hitCar) { hitT = hitCar.t; hitWallB = null; }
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
              hitWallB = null;
            }
          }
        }
        const hxB = mOx + rxB * hitT, hyB = mOy + ryB * hitT, hzB = mOz + rzB * hitT;
        if (hitWallB && this.particles) {
          this.particles.emitCrashBurst(hxB, hyB + 0.15, hzB, p.isTank ? 1.8 : 0.45, "rock", this.weather ? this.weather.weather : "clear");
        }
        if (this._spawnTracerBeam) this._spawnTracerBeam(mOx, mOy, mOz, hxB, hyB, hzB, p.isTank ? 0xff4500 : (p.isHeavy ? 0xff9f1c : 0xffe89e), p.isTank ? 0.14 : (p.isHeavy ? 0.055 : 0.028));
        if (p.isTank && this.particles) {
          this.particles.emitCrashBurst(mOx, mOy, mOz, 1.35, "sand", this.weather ? this.weather.weather : "clear");
        }
        if (p.isTank && this.audio && this.audio.playTank125mmBlast) this.audio.playTank125mmBlast(125, dist);
        else if (this.audio && this.audio.playRealisticGunshot) this.audio.playRealisticGunshot(calB, dist);
        else if (this.audio && this.audio.playKPVTShot) this.audio.playKPVTShot(calB, dist);
        if (p.isHeavy && p.rig && p.rig.triggerBtrFlash) p.rig.triggerBtrFlash();

        const unitWeaponLabel = p.isTank
          ? "Spetsnaz K-72B 125mm"
          : (p.tier === "komodo_turret" ? "Zolotoy Komodo 30mm" : (p.isHeavy ? "OMON VTR-80 14.5mm" : "Militsiya Cruiser"));
        if (hitCar) {
          if ((p.isTank || p.isHeavy) && this._applyIncomingOrdnanceDamage) {
            // Route T-72B 125mm, Zolotoy Komodo 30mm & OMON BTR-80 14.5mm through the full War Thunder armor/penetration/spall/cab solver!
            const ordShell = p.isTank ? "ap" : (p.tier === "komodo_turret" ? "auto30" : "mg");
            const hitInfo = {
              selfDirect: true,
              hitPeerId: this.network ? this.network.peerId : null,
              part: "hull",
              lx: hitCar.lx, ly: hitCar.ly, lz: hitCar.lz,
              nx: hitCar.nx, ny: hitCar.ny, nz: hitCar.nz
            };
            this._applyIncomingOrdnanceDamage(hxB, hyB, hzB, ordShell, calB, false, mOx, mOy, mOz, null, hitInfo);
            if (this.particles) this.particles.emitCrashBurst(hxB, hyB + (p.isTank ? 0.5 : 0.2), hzB, p.isTank ? 1.8 : 0.55, "rock", this.weather ? this.weather.weather : "clear");
            this.cameraShake = Math.max(this.cameraShake || 0, p.isTank ? 0.55 : 0.26);
          } else {
            const resH = this._applyGunHitToLocalVehicle(hxB, hyB, hzB, rxB, ryB, rzB, dmgB, calB, hitCar, unitWeaponLabel);
            this.cameraShake = Math.max(this.cameraShake || 0, p.isHeavy ? 0.24 : 0.08);
            if (resH.crit && !this._btrWarnCd) {
              this._btrWarnCd = 2.5;
              this.ui.toast(`💥 ${unitWeaponLabel.toUpperCase()} HIT YOUR RIG (${resH.tag})!`, true);
            }
          }
        } else if (hitFootDirect) {
          if (p.isTank && this.particles) this.particles.emitCrashBurst(hxB, hyB + 0.4, hzB, 2.0, "rock", this.weather ? this.weather.weather : "clear");
          this.damageLocalPlayer(
            dmgB,
            unitWeaponLabel,
            { x: rxB * (p.isTank ? 12 : 6), y: p.isTank ? 5.5 : 2.2, z: rzB * (p.isTank ? 12 : 6) }
          );
        } else {
          // Near-miss bullet crack audio only (no vision blur until actually hurt!)
          if (this.onFoot && footPerp < 5.5 && this.audio && this.audio.playBulletCrack) {
            this.audio.playBulletCrack(footPerp < 2.2);
          }
          if (this.particles) {
            this.particles.emitCrashBurst(hxB, hyB + 0.15, hzB, p.isTank ? 1.8 : 0.35, "rock", this.weather ? this.weather.weather : "clear");
          }
        }
      }

      const wRad = (p.spec && p.spec.wheelRadius) ? p.spec.wheelRadius : 0.42;
      p.wheelSpin += (p.spd / Math.max(0.25, wRad)) * dt;
      if (p.rig) {
        this.world.toLocal(p.gx, p.gy + (p.isTank ? 0.65 : (p.isHeavy ? 0.62 : 0.56)), p.gz, p.rig.root.position);
        p.rig.root.rotation.order = "YXZ";
        p.rig.root.rotation.set(p.pitch, p.yaw, p.roll);
        p._visTick = ((p._visTick || 0) + 1) & 3;
        const doVis = (dist < 140) || (dist < 360 && (p._visTick & 1) === 0) || !p._visInited;
        if (doVis && p.rig.updateVisuals) {
          p._visInited = true;
          for (let wi = 0; wi < p.wheelSpins.length; wi++) {
            p.wheelSpins[wi] = p.wheelSpin;
            p.wheelOffsets[wi] = -0.22 + Math.sin(p.wheelSpin * 2 + wi) * 0.03;
          }
          vis.wheelOffsets = p.wheelOffsets; vis.wheelSpins = p.wheelSpins; vis.steerAngle = p.steerAngle;
          vis.hasBtrTurret = p.isHeavy || p.isTank; vis.turretYaw = p.turretYaw; vis.gunPitch = p.gunPitch;
          vis.braking = braking; vis.smokeLevel = p.hp < 45 ? 0.75 : 0; vis.dirtLevel = 0.18;
          vis.thermalMode = this.thermalMode || 0; vis.speedKmh = p.spd * 3.6;
          vis.skipTracks = dist > 120;
          p.rig.updateVisuals(dt, vis);
        }
      }
      if (this.particles && dist < 120 && p.spd > 10 && Math.random() < dt * 4) {
        this.particles.emitRGB(
          p.gx - fx * 1.4, p.gy + 0.25, p.gz - fz * 1.4,
          (Math.random() - 0.5) * 1.6, 1.2 + Math.random() * 1.0, (Math.random() - 0.5) * 1.6,
          0.62, 0.54, 0.42, 0.45, -2.0, 1.1
        );
      }
    }
    if (this._btrWarnCd > 0) this._btrWarnCd = Math.max(0, this._btrWarnCd - dt);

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
  }
});
