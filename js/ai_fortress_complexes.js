// ============================================================================
// js/ai_fortress_complexes.js — v32.64.0 BASTION-140 PHYSICAL STRIKE COMPLEXES
// & ASYMMETRICAL OVERMIND TECH (Phase 1):
//   • 6× Reverse-Slope MSTA-140 Howitzer Park (fires beach & Vostok barrages)
//   • 3× Tactical Iskander/Bastion-K Missile Silos (hinged blast doors + cruise/AShM)
//   • 3× Geran-140 Drone Catapult Launch Bays (gates suicide swarms & UCAV respawns)
//   • 1× Autonomous Repair Foundry + shootable Repair Drones (anti-solo attrition)
//   • 2× PERESVET-140 Anti-Munition Laser CIWS (strictly fries ordnance, never planes!)
//   • Enhanced Krasukha-4 EW Suite (radar ghosts, missile soft-kill, telegraphed EMP)
//   • 1× Citadel Crown Electromagnetic Railgun (2.5s cyan charge, kinetic APS-bypass)
//   • All static geometry merged via KK.mergeStaticGroup for potato-PC 60 FPS!
// ============================================================================
(function () {
  "use strict";
  window.KK = window.KK || {};
  if (!KK.AiFortressSystem) return;

  Object.assign(KK.AiFortressSystem.prototype, {
    _getComplexSharedMats() {
      if (this._cxMats) return this._cxMats;
      this._cxMats = {
        conc:     new THREE.MeshStandardMaterial({ color: 0x4b5158, roughness: 0.90, metalness: 0.08 }),
        concDk:   new THREE.MeshStandardMaterial({ color: 0x2c3138, roughness: 0.92, metalness: 0.10 }),
        armor:    new THREE.MeshStandardMaterial({ color: 0x3b4436, roughness: 0.72, metalness: 0.36 }),
        gun:      new THREE.MeshStandardMaterial({ color: 0x202428, roughness: 0.45, metalness: 0.72 }),
        steel:    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.38, metalness: 0.78 }),
        white:    new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.35, metalness: 0.40 }),
        amber:    new THREE.MeshBasicMaterial({ color: 0xff9f1c }),
        red:      new THREE.MeshBasicMaterial({ color: 0xff2a3c }),
        cyan:     new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
        laserBm:  new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }),
        railBm:   new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }),
        empRing:  new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
        flash:    new THREE.MeshBasicMaterial({ color: 0xffc857, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
      };
      return this._cxMats;
    },

    getAliveByKind(kind) {
      const out = [];
      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (!inst.dead && inst.kind === kind) out.push(inst);
      }
      return out;
    },

    hasAliveKind(kind) {
      for (let i = 0; i < this.installations.length; i++) {
        if (!this.installations[i].dead && this.installations[i].kind === kind) return true;
      }
      return false;
    },

    _buildPhase1Complexes() {
      if (this._phase1Built) return;
      this._phase1Built = true;
      const m = this._getComplexSharedMats();
      const baseRoot = this.root;
      if (!baseRoot) return;

      this.repairDrones = [];
      this._lastDamageAt = performance.now() * 0.001;
      this._repairCheckCd = 10.0;
      this._empState = { phase: "idle", timer: 24.0, mesh: null };
      this._laserBeams = [];
      this._railChargeBeam = null;
      this.ewJamStrength = 0;
      this._ewEmpBlindUntil = 0;

      const addComplex = (cfg) => {
        const gx = this.cx + cfg.dx;
        const gz = this.cz + cfg.dz;
        const gy = this._groundY(gx, gz);
        const grp = new THREE.Group();
        grp.position.set(cfg.dx, gy, cfg.dz);

        const turret = new THREE.Group();
        const barrelPiv = new THREE.Group();
        const barrelMeshes = [];
        const muzzleFlashes = [];
        const muzzleTips = [];
        const skipSet = new Set();
        let statusLed = null, doorL = null, doorR = null, cranePiv = null;

        if (cfg.kind === "howitzer") {
          // Reverse-Slope MSTA-140 Armored Self-Propelled 155mm/203mm Howitzer + Revetment Berm
          const berm = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 10.2, 2.2, 8), m.concDk);
          berm.position.y = 1.1; grp.add(berm);
          const hull = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.2, 9.6), m.armor);
          hull.position.y = 2.4; grp.add(hull);
          turret.position.y = 3.8; grp.add(turret); skipSet.add(turret);
          const tBox = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.6, 6.2), m.armor);
          turret.add(tBox);
          barrelPiv.position.set(0, 0.4, 2.6); turret.add(barrelPiv);
          const bbl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 11.5, 8), m.gun);
          bbl.rotation.x = Math.PI * 0.5; bbl.position.z = 5.4; barrelPiv.add(bbl);
          barrelMeshes.push(bbl);
          const flash = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4.5, 7), m.flash);
          flash.rotation.x = Math.PI * 0.5; flash.position.z = 11.4; flash.visible = false;
          barrelPiv.add(flash); muzzleFlashes.push(flash);
          const tip = new THREE.Object3D(); tip.position.set(0, 0, 11.2); barrelPiv.add(tip); muzzleTips.push(tip);
          statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), m.amber);
          statusLed.position.set(0, 2.0, -1.8); turret.add(statusLed);

        } else if (cfg.kind === "tel_silo") {
          // Hardened Tactical Cruise/Anti-Ship Missile Silo w/ Hinged Armored Blast Doors!
          const pad = new THREE.Mesh(new THREE.BoxGeometry(15.0, 2.8, 15.0), m.conc);
          pad.position.y = 1.4; grp.add(pad);
          const pit = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.0, 2.2, 12), m.concDk);
          pit.position.y = 2.6; grp.add(pit);
          // 4 vertical cruise missile canisters visible when blast doors swing open
          for (const [mx, mz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) {
            const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 6.8, 8), m.gun);
            tube.position.set(mx, 4.2, mz); grp.add(tube);
            const cap = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.4, 8), m.red);
            cap.position.set(mx, 8.2, mz); grp.add(cap);
          }
          doorL = new THREE.Group(); doorL.position.set(-5.2, 3.0, 0);
          const dLm = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.85, 10.6), m.steel);
          dLm.position.x = 2.6; doorL.add(dLm); grp.add(doorL); skipSet.add(doorL);
          doorR = new THREE.Group(); doorR.position.set(5.2, 3.0, 0);
          const dRm = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.85, 10.6), m.steel);
          dRm.position.x = -2.6; doorR.add(dRm); grp.add(doorR); skipSet.add(doorR);
          const tip = new THREE.Object3D(); tip.position.set(0, 9.2, 0); grp.add(tip); muzzleTips.push(tip);
          statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.75, 8, 8), m.red);
          statusLed.position.set(6.2, 3.6, 6.2); grp.add(statusLed); skipSet.add(statusLed);

        } else if (cfg.kind === "drone_bay") {
          // Geran-140 Drone Catapult Launch Bay + Angled Steel Ramp
          const hangar = new THREE.Mesh(new THREE.BoxGeometry(14.0, 5.2, 11.0), m.conc);
          hangar.position.set(0, 2.6, -2.5); grp.add(hangar);
          const roof = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.9, 11.6), m.concDk);
          roof.position.set(0, 5.5, -2.5); grp.add(roof);
          const ramp = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.55, 13.5), m.steel);
          ramp.position.set(0, 3.8, 4.5); ramp.rotation.x = -0.34; grp.add(ramp);
          // Visible parked Geran-140 delta silhouette on rail
          const dWing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 2.2), m.gun);
          dWing.position.set(0, 5.2, 6.2); dWing.rotation.x = -0.34; grp.add(dWing);
          const tip = new THREE.Object3D(); tip.position.set(0, 6.8, 10.5); grp.add(tip); muzzleTips.push(tip);
          statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.68, 8, 8), m.amber);
          statusLed.position.set(0, 6.6, -2.5); grp.add(statusLed); skipSet.add(statusLed);

        } else if (cfg.kind === "repair_foundry") {
          // Autonomous Repair Foundry Dome + Spinning Welding Gantry
          const dome = new THREE.Mesh(new THREE.CylinderGeometry(11.0, 13.0, 7.5, 12), m.conc);
          dome.position.y = 3.75; grp.add(dome);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(10.8, 0.65, 6, 16), m.steel);
          ring.rotation.x = Math.PI * 0.5; ring.position.y = 7.6; grp.add(ring);
          cranePiv = new THREE.Group(); cranePiv.position.y = 8.4; grp.add(cranePiv); skipSet.add(cranePiv);
          const arm = new THREE.Mesh(new THREE.BoxGeometry(16.0, 1.0, 1.4), m.steel);
          cranePiv.add(arm);
          statusLed = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), m.cyan);
          statusLed.position.set(0, 9.6, 0); grp.add(statusLed); skipSet.add(statusLed);

        } else if (cfg.kind === "laser_ciws") {
          // PERESVET-140 Anti-Munition Laser CIWS Tower (White/Gunmetal Optical Gimbal)
          const tower = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.4, 7.2, 10), m.concDk);
          tower.position.y = 3.6; grp.add(tower);
          turret.position.y = 7.8; grp.add(turret); skipSet.add(turret);
          const yoke = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.4, 3.6), m.white);
          turret.add(yoke);
          barrelPiv.position.set(0, 1.6, 0); turret.add(barrelPiv);
          const orb = new THREE.Mesh(new THREE.SphereGeometry(2.1, 12, 10), m.white);
          barrelPiv.add(orb);
          const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 1.4, 10), m.amber);
          lens.rotation.x = Math.PI * 0.5; lens.position.z = 1.85; barrelPiv.add(lens);
          const tip = new THREE.Object3D(); tip.position.set(0, 0, 2.6); barrelPiv.add(tip); muzzleTips.push(tip);
          statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.62, 8, 8), m.amber);
          statusLed.position.set(0, 3.2, -1.2); turret.add(statusLed);

        } else if (cfg.kind === "railgun") {
          // Citadel Crown Electromagnetic Railgun Turret (Twin Rails + Cyan Capacitor Coils)
          const plinth = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 9.0, 5.5, 10), m.concDk);
          plinth.position.y = 2.75; grp.add(plinth);
          turret.position.y = 6.4; grp.add(turret); skipSet.add(turret);
          const tBody = new THREE.Mesh(new THREE.BoxGeometry(7.4, 3.4, 9.8), m.gun);
          turret.add(tBody);
          barrelPiv.position.set(0, 0.8, 3.2); turret.add(barrelPiv);
          for (const sx of [-0.72, 0.72]) {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.15, 15.5), m.steel);
            rail.position.set(sx, 0, 7.6); barrelPiv.add(rail); barrelMeshes.push(rail);
          }
          for (let c = 0; c < 4; c++) {
            const coil = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.32, 0.65), m.cyan);
            coil.position.set(0, 0.75, 2.4 + c * 3.1); barrelPiv.add(coil);
          }
          const tip = new THREE.Object3D(); tip.position.set(0, 0, 15.6); barrelPiv.add(tip); muzzleTips.push(tip);
          statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), m.cyan);
          statusLed.position.set(0, 2.8, -2.5); turret.add(statusLed);
        }

        if (KK.mergeStaticGroup) {
          KK.mergeStaticGroup(grp, skipSet, { castShadow: false, receiveShadow: true });
        }
        baseRoot.add(grp);

        this.installations.push({
          id: cfg.id,
          kind: cfg.kind,
          label: cfg.label,
          gx, gy, gz,
          mesh: grp,
          turret,
          barrelPiv,
          barrelMeshes,
          muzzleFlashes,
          muzzleTips,
          statusLed,
          doorL,
          doorR,
          cranePiv,
          doorOpen: 0,
          yaw: 0,
          pitch: cfg.kind === "howitzer" ? -0.58 : 0,
          hp: cfg.hp,
          maxHp: cfg.hp,
          range: cfg.range || 3200,
          fireCd: 3.0 + Math.random() * 4.0,
          fireCdMin: cfg.cdMin || 5.0,
          fireCdMax: cfg.cdMax || 9.0,
          burstLeft: 0,
          burstCd: 0,
          recoilOff: 0,
          flashTimer: 0,
          bounty: cfg.bounty || 28000,
          xp: cfg.xp || 320,
          dead: false,
          _railCharge: 0,
          _railTarget: null,
          _laserTarget: null,
          _laserDwell: 0
        });
      };

      // 1. Reverse-Slope Northern Ridge Howitzer Park (6× MSTA-140)
      const howitzers = [
        [-310, -640], [-185, -710], [-60, -760],
        [  65, -755], [ 190, -705], [315, -635]
      ];
      howitzers.forEach(([dx, dz], i) => addComplex({
        id: `howitzer_${i + 1}`, kind: "howitzer", label: `MSTA-140 HOWITZER #${i + 1}`,
        dx, dz, hp: 220, range: 6600, bounty: 24000, xp: 260
      }));

      // 2. Tactical Missile Silos (3× Iskander/Bastion-K TELs)
      [[-420, -210], [420, -210], [0, -490]].forEach(([dx, dz], i) => addComplex({
        id: `tel_silo_${i + 1}`, kind: "tel_silo", label: `BASTION-K MISSILE SILO #${i + 1}`,
        dx, dz, hp: 360, range: 7200, cdMin: 14.0, cdMax: 20.0, bounty: 42000, xp: 450
      }));

      // 3. Geran-140 Drone Catapult Launch Bays (3×)
      [[-510, -440], [510, -440], [0, -880]].forEach(([dx, dz], i) => addComplex({
        id: `drone_bay_${i + 1}`, kind: "drone_bay", label: `GERAN-140 DRONE BAY #${i + 1}`,
        dx, dz, hp: 280, range: 7000, bounty: 34000, xp: 360
      }));

      // 4. Autonomous Repair Foundry (1× Inner Citadel)
      addComplex({
        id: "repair_foundry_1", kind: "repair_foundry", label: "OVERMIND REPAIR FOUNDRY",
        dx: -165, dz: -155, hp: 480, range: 1800, bounty: 65000, xp: 680
      });

      // 5. PERESVET-140 Anti-Munition Laser CIWS (2× Inner Citadel Flanks)
      [[-210, 145], [210, 145]].forEach(([dx, dz], i) => addComplex({
        id: `laser_ciws_${i + 1}`, kind: "laser_ciws", label: `PERESVET-140 LASER CIWS #${i + 1}`,
        dx, dz, hp: 310, range: 1650, bounty: 48000, xp: 520
      }));

      // 6. Citadel Crown Electromagnetic Railgun (1×)
      addComplex({
        id: "railgun_1", kind: "railgun", label: "CITADEL CROWN RAILGUN",
        dx: 170, dz: -145, hp: 520, range: 4300, cdMin: 11.0, cdMax: 15.0, bounty: 85000, xp: 850
      });
    },

    // Pooled cylinder beam helper for Peresvet Laser & Railgun Charge Telegraph
    _ensureBeamMesh(arr, idx, mat, radius = 0.22) {
      if (!arr[idx]) {
        const geo = new THREE.CylinderGeometry(radius, radius, 1.0, 6);
        geo.rotateX(Math.PI * 0.5);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.visible = false;
        mesh.frustumCulled = false;
        this.scene.add(mesh);
        arr[idx] = mesh;
      }
      return arr[idx];
    },

    _positionBeam(mesh, ax, ay, az, bx, by, bz) {
      const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5, mz = (az + bz) * 0.5;
      const dist = Math.hypot(bx - ax, by - ay, bz - az) || 0.01;
      this.world.toLocal(mx, my, mz, mesh.position);
      this.world.toLocal(bx, by, bz, this._tmpV1);
      mesh.scale.set(1, 1, dist);
      mesh.lookAt(this._tmpV1);
      mesh.visible = true;
    },

    // 1. PERESVET-140 ANTI-MUNITION LASER CIWS (Strictly fries incoming ordnance — NEVER planes/tanks!)
    _updatePeresvetLasers(stepDt, game) {
      const m = this._getComplexSharedMats();
      const missiles = (game && game.planes && Array.isArray(game.planes.activeMissiles)) ? game.planes.activeMissiles : [];

      // Hide idle beams first
      for (let b = 0; b < this._laserBeams.length; b++) {
        if (this._laserBeams[b]) this._laserBeams[b].visible = false;
      }
      if (missiles.length === 0) return;

      let li = 0;
      for (let ii = 0; ii < this.installations.length; ii++) {
        const inst = this.installations[ii];
        if (!inst || inst.dead || inst.kind !== "laser_ciws") continue;
        const beamSlot = li++;
        let tgtM = inst._laserTarget;
        // Validate existing lock
        if (!tgtM || missiles.indexOf(tgtM) === -1 || Math.hypot(tgtM.gx - inst.gx, tgtM.gy - inst.gy, tgtM.gz - inst.gz) > inst.range) {
          tgtM = null;
          inst._laserTarget = null;
          inst._laserDwell = 0;
          let bestD = inst.range;
          for (let mi = missiles.length - 1; mi >= 0; mi--) {
            const cm = missiles[mi];
            if (!cm || !cm.fromPlayer) continue;
            if (cm.kind !== "AGM" && cm.kind !== "BOMB" && cm.kind !== "ROCKET" && cm.kind !== "AAM") continue;
            const d = Math.hypot(cm.gx - inst.gx, cm.gy - inst.gy, cm.gz - inst.gz);
            if (d < bestD && d > 30) { bestD = d; tgtM = cm; }
          }
          inst._laserTarget = tgtM;
        }
        if (!tgtM) continue;

        // Track optical gimbal onto incoming munition
        const dx = tgtM.gx - inst.gx, dy = tgtM.gy - (inst.gy + 9.4), dz = tgtM.gz - inst.gz;
        inst.yaw = Math.atan2(dx, dz);
        if (inst.turret) inst.turret.rotation.y = inst.yaw;
        if (inst.barrelPiv) {
          inst.pitch = Math.max(-1.35, Math.min(0.25, -Math.atan2(dy, Math.hypot(dx, dz) || 1)));
          inst.barrelPiv.rotation.x = inst.pitch;
        }

        const mz = this._getMuzzleWorldPos(inst);
        const beam = this._ensureBeamMesh(this._laserBeams, beamSlot, m.laserBm, 0.24);
        this._positionBeam(beam, mz.x, mz.y, mz.z, tgtM.gx, tgtM.gy, tgtM.gz);

        // Burn-down dwell: 0.42s for missiles/rockets, 0.58s for heavy bombs -> saturation salvos beat it!
        inst._laserDwell = (inst._laserDwell || 0) + stepDt;
        const burnNeeded = (tgtM.kind === "BOMB") ? 0.58 : 0.42;
        if (inst._laserDwell >= burnNeeded) {
          const mIdx = missiles.indexOf(tgtM);
          if (mIdx !== -1) {
            if (game.particles) {
              this._spawnFlakCloud(tgtM.gx, tgtM.gy, tgtM.gz, game);
              game.particles.emitCrashBurst(tgtM.gx, tgtM.gy, tgtM.gz, 2.4, "rock", "clear");
            }
            if (game.planes && game.planes._releaseProjectileMesh) {
              game.planes._releaseProjectileMesh(tgtM);
            } else if (tgtM.mesh && tgtM.mesh.parent) {
              tgtM.mesh.parent.remove(tgtM.mesh);
            }
            missiles.splice(mIdx, 1);
            if (game.showCombatHitmarker) game.showCombatHitmarker("ricochet", `🔆 ${inst.label} FRIED ${tgtM.kind} MID-AIR!`);
          }
          inst._laserTarget = null;
          inst._laserDwell = 0;
        }
      }
    },

    // 2. ENHANCED KRASUKHA-4 EW SUITE (Radar Ghosts + Guided-Munition Soft-Kill + Telegraphed EMP Ring!)
    _updateEnhancedEwSuite(stepDt, distToIsland, game) {
      const ewAlive = this.isEwJammerAlive ? this.isEwJammerAlive() : this.hasAliveKind("ew");
      const awacsEcc = !!(game && game._awacsEccmActive);
      if (!ewAlive || distToIsland > 4600) {
        this.ewJamStrength = 0;
        if (this._empState && this._empState.mesh) this._empState.mesh.visible = false;
        return;
      }

      const rawJam = Math.max(0, Math.min(1, 1.0 - (distToIsland - 1100) / 3400));
      this.ewJamStrength = awacsEcc ? rawJam * 0.22 : rawJam;

      // Guided-munition soft-kill: player AAM/AGM fired from >1.2km suffer seeker drift unless AWACS ECCM or Home-on-Jam SEAD!
      if (game && game.planes && Array.isArray(game.planes.activeMissiles) && this.ewJamStrength > 0.25) {
        const missiles = game.planes.activeMissiles;
        for (let mi = 0; mi < missiles.length; mi++) {
          const ms = missiles[mi];
          if (!ms || !ms.fromPlayer || ms.isSeadArm || ms.spoofedByFlare) continue;
          if (ms.kind !== "AAM" && ms.kind !== "AGM") continue;
          const dFort = Math.hypot(ms.gx - this.cx, ms.gz - this.cz);
          if (dFort < 3400 && (ms.traveled || 0) > 450 && Math.random() < stepDt * 0.55 * this.ewJamStrength) {
            ms.vx = (ms.vx || 0) + (Math.random() - 0.5) * 42;
            ms.vz = (ms.vz || 0) + (Math.random() - 0.5) * 42;
          }
        }
      }

      // Telegraphed EMP Ring Pulse every ~38s when raiders are within 2.2 km
      const es = this._empState;
      if (!es) return;
      if (es.phase === "idle") {
        if (distToIsland < 2200) es.timer -= stepDt;
        if (es.timer <= 0) {
          es.phase = "charging";
          es.timer = 4.0;
          if (game.ui) game.ui.toast("⚡ KRASUKHA-4 EW CHARGING EMP PULSE (4s) — BREAK OUTSIDE 1.1km OR KILL EW SPIRE!", true);
        }
      } else if (es.phase === "charging") {
        es.timer -= stepDt;
        if (!es.mesh) {
          const m = this._getComplexSharedMats();
          es.mesh = new THREE.Mesh(new THREE.RingGeometry(18, 34, 32), m.empRing);
          es.mesh.rotation.x = -Math.PI * 0.5;
          es.mesh.frustumCulled = false;
          this.scene.add(es.mesh);
        }
        const prog = 1.0 - Math.max(0, es.timer / 4.0);
        this.world.toLocal(this.cx, this.plateauY + 26, this.cz, es.mesh.position);
        es.mesh.scale.setScalar(0.6 + prog * 30.0);
        es.mesh.visible = true;
        if (es.timer <= 0) {
          es.mesh.visible = false;
          es.phase = "idle";
          es.timer = 38.0 + Math.random() * 10.0;
          if (distToIsland < 1150) {
            this._ewEmpBlindUntil = performance.now() * 0.001 + 3.2;
            if (game.planes && game.planes.lockedTarget) game.planes.lockedTarget = null;
            if (game.ui) game.ui.toast("⚡ EMP HIT! RADAR & FCS SCRAMBLED FOR 3s!", true);
          }
        }
      }
    },

    // Injects 4 phantom radar contacts when Krasukha-4 EW Spire is alive (filtered out by AWACS ECCM!)
    appendEwRadarGhosts(out, originX, originY, originZ, maxRange, game) {
      if (!this.ewJamStrength || this.ewJamStrength < 0.25) return;
      if (game && game._awacsEccmActive) return;
      const now = performance.now() * 0.0005;
      for (let g = 0; g < 4; g++) {
        const ang = now * (g % 2 === 0 ? 0.7 : -0.55) + g * 1.57;
        const rad = 750 + g * 380;
        const gx = this.cx + Math.sin(ang) * rad;
        const gz = this.cz + Math.cos(ang) * rad;
        const gy = this.plateauY + 180 + g * 85;
        const d = Math.hypot(gx - originX, gy - originY, gz - originZ);
        if (d <= maxRange) {
          out.push({
            id: `fort:ew_ghost_${g}`,
            kind: "AIR",
            source: "ew_ghost",
            name: "UNKNOWN BOGEY [JAM?]",
            gx, gy, gz, vx: 0, vy: 0, vz: 0, dist: d, hp: 1, maxHp: 1, isGhost: true
          });
        }
      }
    },

    // 3. CITADEL CROWN RAILGUN (2.5s Cyan Charge Telegraph -> 2,200 m/s Kinetic APS-Bypass Dart!)
    _updateCitadelRailgun(stepDt, game) {
      if (this._railChargeBeam) this._railChargeBeam.visible = false;
      if (!this.brain) return;
      let rg = null;
      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (inst && !inst.dead && inst.kind === "railgun") { rg = inst; break; }
      }
      if (!rg) return;
      const tgt = this.brain.pickTargetForRole("anti_ship", 0, 0, 0, 0, 0, 0);
      if (!tgt || tgt.distFort > rg.range || tgt.domain === "AIR_HIGH") {
        rg._railCharge = 0;
        return;
      }

      const dx = tgt.gx - rg.gx, dy = tgt.gy - (rg.gy + 7.2), dz = tgt.gz - rg.gz;
      rg.yaw = Math.atan2(dx, dz);
      if (rg.turret) rg.turret.rotation.y = rg.yaw;
      if (rg.barrelPiv) {
        rg.pitch = Math.max(-0.85, Math.min(0.25, -Math.atan2(dy, Math.hypot(dx, dz) || 1)));
        rg.barrelPiv.rotation.x = rg.pitch;
      }

      if (rg._railCharge > 0) {
        rg._railCharge -= stepDt;
        const mz = this._getMuzzleWorldPos(rg);
        const m = this._getComplexSharedMats();
        if (!this._railChargeBeam) {
          const geo = new THREE.CylinderGeometry(0.18, 0.18, 1.0, 6);
          geo.rotateX(Math.PI * 0.5);
          this._railChargeBeam = new THREE.Mesh(geo, m.railBm);
          this._railChargeBeam.frustumCulled = false;
          this.scene.add(this._railChargeBeam);
        }
        this._positionBeam(this._railChargeBeam, mz.x, mz.y, mz.z, tgt.gx, tgt.gy, tgt.gz);

        if (rg._railCharge <= 0) {
          this._railChargeBeam.visible = false;
          rg.fireCd = rg.fireCdMin + Math.random() * (rg.fireCdMax - rg.fireCdMin);
          // Fire hyper-velocity kinetic dart (bypasses tank APS!)
          if (game._spawnTracerBeam) {
            game._spawnTracerBeam(mz.x, mz.y, mz.z, tgt.gx, tgt.gy, tgt.gz, 0x38bdf8, 0.28);
          }
          if (this._playWw2Sound) this._playWw2Sound("coast_fire", 1.25, tgt.distFort, game);
          // Check if target moved behind cover during the 2.5s telegraph!
          const blocked = this._checkCoverSegmentHit(mz.x, mz.y, mz.z, tgt.gx, tgt.gy, tgt.gz);
          if (!blocked && tgt.isLocal) {
            const ab = game.boats && game.boats.activeBoat;
            if (ab && game.boats.applyBoatDamage) {
              game.boats.applyBoatDamage(ab, 320, { breachRate: 0.18, fireChance: 0.40, penetration: true, source: "CITADEL RAILGUN", game });
              game.cameraShake = Math.max(game.cameraShake || 0, 1.35);
            } else if (!game.onFoot && game.vehicle && game._applyIncomingOrdnanceDamage) {
              // Kinetic APFSDS dart ("ap140") — completely bypasses tank Auto-APS!
              game._applyIncomingOrdnanceDamage(tgt.gx, tgt.gy, tgt.gz, "ap140", 180, false, mz.x, mz.y, mz.z, null, { selfDirect: true });
            } else if (game.onFoot && game.damageLocalPlayer) {
              game.damageLocalPlayer(88, "CITADEL CROWN RAILGUN", { x: 0, y: 9.0, z: 0 }, true);
            }
          }
        }
        return;
      }

      rg.fireCd -= stepDt;
      if (rg.fireCd <= 0 && !(this.brain && this.brain.emconActive)) {
        rg._railCharge = 2.5;
        if (tgt.isLocal && game.ui) {
          game.ui.toast("⚡ CITADEL RAILGUN CHARGING ON YOU (2.5s) — BREAK LINE OF SIGHT NOW (BYPASSES APS)!", true);
        }
      }
    },

    // 4. TACTICAL MISSILE SILOS (Animated Blast Doors + Coordinated Anti-Ship / Vostok SEAD Strikes!)
    _updateMissileSilos(stepDt, game) {
      if (!this.brain) return;
      this._siloCoordCd = Math.max(0, (this._siloCoordCd || 0) - stepDt);
      for (let i = 0; i < this.installations.length; i++) {
        const s = this.installations[i];
        if (!s || s.dead || s.kind !== "tel_silo") continue;
        const wantOpen = s._launchPrep > 0 ? 1 : 0;
        s.doorOpen += (wantOpen - s.doorOpen) * Math.min(1, stepDt * 3.2);
        if (s.doorL) s.doorL.rotation.z = s.doorOpen * 1.35;
        if (s.doorR) s.doorR.rotation.z = -s.doorOpen * 1.35;

        if (s._launchPrep > 0) {
          s._launchPrep -= stepDt;
          if (s._launchPrep <= 0) {
            s.fireCd = 38.0 + Math.random() * 16.0;
            const seadFac = this.brain._vostokSeadAdapted ? this.brain._pickVostokDefenseTarget(game) : null;
            const tgt = seadFac || s._launchTarget || this.brain.pickTargetForRole("anti_ship", 0, 0, 0, 0, 0, 0);
            if (tgt && this.brain._launchKamikazeSwarm) {
              // Once Overmind adapts to Vostok CIWS/SAM, silos fire 2-munition saturation salvos directly onto the defense pad!
              this.brain._launchKamikazeSwarm(seadFac ? 2 : 1, tgt, game, { fromInst: s });
            }
          }
          continue;
        }

        s.fireCd -= stepDt;
        if (s.fireCd <= 0 && this._siloCoordCd <= 0 && !(this.brain && this.brain.emconActive)) {
          const tgt = this.brain.pickTargetForRole("anti_ship", 0, 0, 0, 0, 0, 0);
          if (tgt && (tgt.domain === "SHIP_BOMBARD" || tgt.domain === "STAGING_VOSTOK" || tgt.distFort < 4200)) {
            s._launchPrep = 2.5;
            s._launchTarget = tgt;
            this._siloCoordCd = 18.0; // Stagger silo launches so all 3 silos don't spam back-to-back!
            if (tgt.isLocal && game.ui) {
              game.ui.toast(`🚀 ${s.label} BLAST DOORS OPENING — CRUISE STRIKE IMMINENT!`, true);
            }
          } else {
            s.fireCd = 6.0;
          }
        }
      }
    },

    // 5. AUTONOMOUS REPAIR FOUNDRY + SHOOTABLE REPAIR DRONES (Anti-Solo Attrition!)
    _updateRepairFoundry(stepDt, game) {
      let fnd = null;
      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (inst && !inst.dead && inst.kind === "repair_foundry") {
          fnd = inst;
          if (inst.cranePiv) inst.cranePiv.rotation.y += stepDt * 0.85;
          break;
        }
      }

      const now = performance.now() * 0.001;
      if (fnd && !this.vaultUnlocked && (now - (this._lastDamageAt || 0)) >= 300.0) {
        this._repairCheckCd -= stepDt;
        if (this._repairCheckCd <= 0 && this.repairDrones.length < 2) {
          this._repairCheckCd = 16.0;
          let deadInst = null;
          for (let i = 0; i < this.installations.length; i++) {
            const x = this.installations[i];
            if (x && x.dead && x.kind !== "repair_foundry") { deadInst = x; break; }
          }
          if (deadInst) {
            const m = this._getComplexSharedMats();
            let dMesh = (this._repairDronePool && this._repairDronePool.length > 0) ? this._repairDronePool.pop() : null;
            if (!dMesh) {
              dMesh = new THREE.Mesh(new THREE.OctahedronGeometry(2.2, 0), m.cyan);
              this.scene.add(dMesh);
            } else {
              dMesh.visible = true;
            }
            this.repairDrones.push({
              id: "rd_" + (this._rdSeq = (this._rdSeq || 0) + 1),
              mesh: dMesh,
              gx: fnd.gx, gy: fnd.gy + 12, gz: fnd.gz,
              targetInst: deadInst,
              hp: 40, maxHp: 40,
              repairProg: 0,
              dead: false
            });
            if (game.ui) game.ui.toast(`🔧 OVERMIND REPAIR FOUNDRY DISPATCHED DRONE TO REBUILD ${deadInst.label}!`, true);
          }
        }
      }

      // Tick active Repair Drones
      for (let i = this.repairDrones.length - 1; i >= 0; i--) {
        const rd = this.repairDrones[i];
        if (rd.dead || !rd.targetInst || !rd.targetInst.dead) {
          if (rd.mesh) {
            if (!this._repairDronePool) this._repairDronePool = [];
            if (this._repairDronePool.length < 4) {
              rd.mesh.visible = false;
              this._repairDronePool.push(rd.mesh);
            } else {
              this.scene.remove(rd.mesh);
            }
          }
          this.repairDrones.splice(i, 1);
          continue;
        }
        const tx = rd.targetInst.gx, ty = rd.targetInst.gy + 10, tz = rd.targetInst.gz;
        const d = Math.hypot(tx - rd.gx, ty - rd.gy, tz - rd.gz);
        if (d > 6) {
          const spd = 48 * stepDt;
          rd.gx += ((tx - rd.gx) / d) * spd;
          rd.gy += ((ty - rd.gy) / d) * spd;
          rd.gz += ((tz - rd.gz) / d) * spd;
        } else {
          rd.repairProg += stepDt;
          if (rd.repairProg >= 18.0) {
            rd.targetInst.dead = false;
            rd.targetInst.hp = Math.round(rd.targetInst.maxHp * 0.75);
            if (rd.targetInst.statusLed) rd.targetInst.statusLed.visible = true;
            if (game.ui) game.ui.toast(`⚠ BASTION REPAIR DRONE REBUILT ${rd.targetInst.label}! DESTROY THE REPAIR FOUNDRY!`, true);
            rd.dead = true;
          }
        }
        this.world.toLocal(rd.gx, rd.gy, rd.gz, rd.mesh.position);
        rd.mesh.rotation.y += stepDt * 3.5;
      }
    },

    // Master Phase-1 complex update hook called from AiFortressSystem.update()
    _updatePhase1Complexes(stepDt, distToIsland, showFort, game) {
      if (!this._phase1Built) return;
      if (showFort) {
        this._updatePeresvetLasers(stepDt, game);
        this._updateCitadelRailgun(stepDt, game);
        this._updateMissileSilos(stepDt, game);
        this._updateRepairFoundry(stepDt, game);
      }
      this._updateEnhancedEwSuite(stepDt, distToIsland, game);
    }
  });
})();
