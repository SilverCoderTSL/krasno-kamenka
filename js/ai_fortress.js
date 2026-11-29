// ============================================================================
// js/ai_fortress.js — v21.2 BASTION-140 ROGUE AI FORTRESS ISLAND
//   • Located between Severnyy Proving Ground & Site-140 Black Rock (~2.1 km radius)
//   • 15 Individually Targetable Installations:
//       - 3 SAM Missile Batteries (guided flare-spoofable AAMs)
//       - 7 AA Autocannon Flak Towers (imperfect lead tracer bursts)
//       - 5 Heavy Coastal Artillery Bunkers (anti-ship & anti-vehicle barrage)
//   • 4 Patrolling Autonomous AI UCAV Combat Drones (guns + missiles)
//   • Nighttime Volumetric Tracking Spotlights
//   • Central Glowing $5,000,000 Gold Bullion Vault (unlocks when all 15 defenses fall!)
//   • Full Multiplayer Co-op Raid Sync (fortress_sync / fortress_hit / fortress_claim)
// ============================================================================
window.KK = window.KK || {};

KK.AiFortressSystem = class AiFortressSystem {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    const cfg = KK.AI_FORTRESS || { cx: 2000, cz: -67500, radius: 2100, plateauY: 22.0, wallRadius: 1520, rewardCash: 5000000 };
    this.cx = cfg.cx;
    this.cz = cfg.cz;
    this.radius = cfg.radius;
    this.plateauY = cfg.plateauY;
    this.wallRadius = cfg.wallRadius;
    this.rewardCash = cfg.rewardCash || 5000000;

    this.root = new THREE.Group();
    this.root.visible = false;
    this.scene.add(this.root);

    this.installations = []; // 3 SAM + 7 AA + 5 Coastal = 15 targetable defenses
    this.drones = [];        // 4 patrolling autonomous UCAV combat drones
    this.spotlights = [];    // 8 volumetric nighttime tracking searchlights
    this.activeShells = [];  // Coastal artillery & AA flak projectiles in flight

    this.vaultUnlocked = false;
    this.goldClaimed = false;
    this.resetTimer = 0;
    this._syncAccum = 0;
    this._smokeAccum = 0;
    this._warnedApproach = false;
    this._vaultNotified = false;
    this._tmpV1 = new THREE.Vector3();
    this._tmpV2 = new THREE.Vector3();

    this._buildFortress();
  }

  _groundY(gx, gz) {
    return this.world.getTerrainInfo(gx, gz, false).height;
  }

  _buildFortress() {
    const matConc   = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.90, metalness: 0.14 });
    const matConcDk = new THREE.MeshStandardMaterial({ color: 0x252a30, roughness: 0.88, metalness: 0.24 });
    const matArmor  = new THREE.MeshStandardMaterial({ color: 0x2a313a, roughness: 0.56, metalness: 0.62 });
    const matGun    = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.42, metalness: 0.82 });
    const matRed    = new THREE.MeshBasicMaterial({ color: 0xff2b44 });
    const matAmber  = new THREE.MeshBasicMaterial({ color: 0xffa62b });
    const matCyan   = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
    const matChar   = new THREE.MeshStandardMaterial({ color: 0x151312, roughness: 0.96, metalness: 0.20 });
    const matGold   = new THREE.MeshStandardMaterial({ color: 0xffd13b, emissive: 0xb87400, emissiveIntensity: 0.65, roughness: 0.22, metalness: 0.92 });
    const matShield = new THREE.MeshBasicMaterial({ color: 0xff2244, transparent: true, opacity: 0.16, wireframe: false, side: THREE.DoubleSide, depthWrite: false });
    const matBeam   = new THREE.MeshBasicMaterial({ color: 0xfff4cc, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const matGoldBeacon = new THREE.MeshBasicMaterial({ color: 0xffd740, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this._matChar = matChar;

    // 1. HIGH PERIMETER CURTAIN WALLS & WATCHTOWERS (ringing the 2km island with a Southern Sea-Gate!)
    const wallSegs = 20;
    const wallR = 1480;
    for (let i = 0; i < wallSegs; i++) {
      const a0 = (i / wallSegs) * Math.PI * 2;
      const a1 = ((i + 1) / wallSegs) * Math.PI * 2;
      const aMid = (a0 + a1) * 0.5;
      // Leave Southern amphibious sea-gate open around aMid ~ PI/2 (Wait: z = cos(a), x = sin(a) -> South +Z is a = 0!)
      const sinM = Math.sin(aMid), cosM = Math.cos(aMid);
      if (cosM > 0.92 && Math.abs(sinM) < 0.36) continue;

      const lx = sinM * wallR, lz = cosM * wallR;
      const gy = this._groundY(this.cx + lx, this.cz + lz);
      const segLen = 2 * wallR * Math.sin(Math.PI / wallSegs) + 18;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(segLen, 32, 16), matConc);
      wall.position.set(lx, gy + 10, lz);
      wall.rotation.y = aMid;
      this.root.add(wall);

      // Sloped brutalist buttress ribs + red AI warning beacons along wall crest
      const cap = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.96, 4.5, 20), matConcDk);
      cap.position.set(lx, gy + 26.5, lz);
      cap.rotation.y = aMid;
      this.root.add(cap);

      if (i % 2 === 0) {
        const bx = Math.sin(a0) * wallR, bz = Math.cos(a0) * wallR;
        const bgy = this._groundY(this.cx + bx, this.cz + bz);
        const tower = new THREE.Mesh(new THREE.BoxGeometry(26, 44, 26), matConcDk);
        tower.position.set(bx, bgy + 16, bz);
        tower.rotation.y = a0;
        this.root.add(tower);
        const lightTop = new THREE.Mesh(new THREE.SphereGeometry(2.2, 8, 8), matRed);
        lightTop.position.set(bx, bgy + 39.5, bz);
        this.root.add(lightTop);
      }
    }

    // 2. INNER CITADEL LANDING PAD & CENTRAL GOLD VAULT PLAZA (Flat VTOL / STOL / Amphibious Extraction Zone!)
    const padY = this._groundY(this.cx, this.cz);
    const padMesh = new THREE.Mesh(new THREE.CylinderGeometry(145, 160, 6.0, 12), matConcDk);
    padMesh.position.set(0, padY - 1.8, 0);
    this.root.add(padMesh);
    const padRing = new THREE.Mesh(new THREE.RingGeometry(118, 126, 32), matAmber);
    padRing.rotation.x = -Math.PI * 0.5;
    padRing.position.set(0, padY + 1.35, 0);
    this.root.add(padRing);

    // Inner blast walls surrounding vault plaza (4 openings for easy landing & vehicle entry)
    for (let k = 0; k < 4; k++) {
      const ang = k * Math.PI * 0.5 + Math.PI * 0.25;
      const iw = new THREE.Mesh(new THREE.BoxGeometry(115, 14, 9), matConc);
      iw.position.set(Math.sin(ang) * 185, padY + 6, Math.cos(ang) * 185);
      iw.rotation.y = ang;
      this.root.add(iw);
    }

    // 3. COLOSSAL GLOWING GOLD BULLION VAULT PILE ($5,000,000 REWARD!)
    this.vaultGroup = new THREE.Group();
    this.vaultGroup.position.set(0, padY + 1.3, 0);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(24, 28, 2.4, 8), matArmor);
    plinth.position.y = 1.2;
    this.vaultGroup.add(plinth);

    // Stacked pyramid of giant glistening solid gold bars!
    this.goldPileGroup = new THREE.Group();
    this.goldPileGroup.position.y = 2.4;
    const tiers = [
      { y: 1.0, rows: 5, cols: 4, spX: 3.4, spZ: 5.2 },
      { y: 3.0, rows: 4, cols: 3, spX: 3.4, spZ: 5.2 },
      { y: 5.0, rows: 3, cols: 2, spX: 3.4, spZ: 5.2 },
      { y: 7.0, rows: 2, cols: 1, spX: 3.4, spZ: 5.2 }
    ];
    const barGeo = new THREE.BoxGeometry(2.8, 1.8, 4.6);
    for (const tr of tiers) {
      for (let r = 0; r < tr.rows; r++) {
        for (let c = 0; c < tr.cols; c++) {
          const bar = new THREE.Mesh(barGeo, matGold);
          bar.position.set(
            (r - (tr.rows - 1) * 0.5) * tr.spX,
            tr.y,
            (c - (tr.cols - 1) * 0.5) * tr.spZ
          );
          bar.rotation.y = ((r + c) % 2 === 0 ? 0.04 : -0.04);
          this.goldPileGroup.add(bar);
        }
      }
    }
    // Glowing golden sky beacon (visible from high altitude once vault unlocks!)
    this.goldBeacon = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 16.5, 420, 14, 1, true), matGoldBeacon);
    this.goldBeacon.position.y = 210;
    this.goldBeacon.visible = false;
    this.goldPileGroup.add(this.goldBeacon);

    this.goldHalo = new THREE.Mesh(new THREE.RingGeometry(24, 30, 32), new THREE.MeshBasicMaterial({ color: 0xffd740, side: THREE.DoubleSide, transparent: true, opacity: 0.72 }));
    this.goldHalo.rotation.x = -Math.PI * 0.5;
    this.goldHalo.position.y = 0.25;
    this.goldPileGroup.add(this.goldHalo);
    this.vaultGroup.add(this.goldPileGroup);

    // Crimson AI Lock Shield Dome (shatters when all 15 defenses are destroyed!)
    this.vaultShield = new THREE.Mesh(new THREE.SphereGeometry(29, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), matShield);
    this.vaultShield.position.y = 1.0;
    this.vaultGroup.add(this.vaultShield);
    this.root.add(this.vaultGroup);

    // Helper: Build 1 of the 15 Targetable Defense Installations
    const addInstallation = (id, kind, label, lx, lz, maxHp, range, fireCdMin, fireCdMax, bounty) => {
      const gx = this.cx + lx, gz = this.cz + lz;
      const gy = this._groundY(gx, gz);
      const grp = new THREE.Group();
      grp.position.set(lx, gy, lz);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(kind === "coast" ? 13 : 9.5, kind === "coast" ? 16 : 12, kind === "coast" ? 9 : 7, 8), matConcDk);
      base.position.y = kind === "coast" ? 4.5 : 3.5;
      grp.add(base);

      const turret = new THREE.Group();
      turret.position.y = kind === "coast" ? 9.0 : 7.0;
      const barrelPiv = new THREE.Group();
      turret.add(barrelPiv);

      let radarDish = null;
      let statusLed = null;

      if (kind === "sam") {
        // SAM MISSILE BATTERY: Quad-rail missile rack + spinning acquisition radar!
        const housing = new THREE.Mesh(new THREE.BoxGeometry(8.5, 5.2, 10.5), matArmor);
        housing.position.y = 2.6; turret.add(housing);
        barrelPiv.position.set(0, 5.2, 0);
        for (const sx of [-2.8, -1.0, 1.0, 2.8]) {
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, 9.5, 8), matGun);
          tube.rotation.x = Math.PI * 0.5; tube.position.set(sx, 1.2, 1.0);
          barrelPiv.add(tube);
          const nose = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.8, 8), matRed);
          nose.rotation.x = Math.PI * 0.5; nose.position.set(sx, 1.2, 6.4);
          barrelPiv.add(nose);
        }
        barrelPiv.rotation.x = -0.48;
        radarDish = new THREE.Group();
        radarDish.position.set(0, 7.6, -3.2);
        const dish = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.6, 0.7), matArmor);
        radarDish.add(dish);
        const dishGlow = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.6, 0.8), matAmber);
        radarDish.add(dishGlow);
        turret.add(radarDish);
        statusLed = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 8), matRed);
        statusLed.position.set(0, 10.2, -3.2); turret.add(statusLed);
      } else if (kind === "aa") {
        // AA AUTOCANNON FLAK TOWER: Armored dome + twin long rapid-fire 37mm barrels!
        const dome = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 7.2, 4.8, 10), matArmor);
        dome.position.y = 2.4; turret.add(dome);
        barrelPiv.position.set(0, 3.6, 2.5);
        for (const sx of [-1.4, 1.4]) {
          const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 11.5, 8), matGun);
          b.rotation.x = Math.PI * 0.5; b.position.set(sx, 0, 5.2);
          barrelPiv.add(b);
        }
        const opt = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 2.2), matCyan);
        opt.position.set(0, 5.4, 2.4); turret.add(opt);
        statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.95, 8, 8), matRed);
        statusLed.position.set(0, 6.8, 0); turret.add(statusLed);
      } else {
        // HEAVY COASTAL ARTILLERY CASEMATE: Giant twin-barrel 203mm naval battery!
        const casa = new THREE.Mesh(new THREE.BoxGeometry(14.5, 7.5, 16.5), matArmor);
        casa.position.y = 3.8; turret.add(casa);
        barrelPiv.position.set(0, 4.4, 6.2);
        for (const sx of [-2.4, 2.4]) {
          const b = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.92, 18.5, 10), matGun);
          b.rotation.x = Math.PI * 0.5; b.position.set(sx, 0, 8.8);
          barrelPiv.add(b);
        }
        statusLed = new THREE.Mesh(new THREE.SphereGeometry(1.3, 8, 8), matAmber);
        statusLed.position.set(0, 8.8, -2.5); turret.add(statusLed);
      }

      grp.add(turret);
      this.root.add(grp);

      this.installations.push({
        id, kind, label,
        lx, lz, gx, gy: gy + 9.0, gz,
        hp: maxHp, maxHp, dead: false,
        range, fireCdMin, fireCdMax,
        fireCd: 1.5 + Math.random() * 2.5,
        burstLeft: 0, burstCd: 0,
        bounty,
        yaw: Math.atan2(lx, lz),
        pitch: -0.2,
        grp, turret, barrelPiv, radarDish, statusLed
      });
    };

    // EXACT GARRISON: 3 SAM Batteries + 7 AA Autocannon Turrets + 5 Coastal Artillery Guns = 15 Installations!
    // A. 3 SAM Missile Batteries (Inner Citadel Ring, r = 540m)
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.55;
      addInstallation(`sam_${i + 1}`, "sam", `BASTION SAM-${i + 1}`, Math.sin(a) * 540, Math.cos(a) * 540, 230, 2950, 11.5, 15.5, 14000);
    }
    // B. 7 AA Autocannon Flak Turrets (Mid Defense Ring, r = 980m)
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.22;
      addInstallation(`aa_${i + 1}`, "aa", `BASTION AA-${i + 1}`, Math.sin(a) * 980, Math.cos(a) * 980, 155, 2150, 2.8, 4.4, 9500);
    }
    // C. 5 Coastal Artillery Guns (Outer Seawall Bastions, r = 1480m)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.62;
      addInstallation(`coast_${i + 1}`, "coast", `COASTAL GUN-${i + 1}`, Math.sin(a) * 1480, Math.cos(a) * 1480, 270, 2500, 5.5, 8.2, 12500);
    }

    // 4. 8 NIGHTTIME VOLUMETRIC TRACKING SPOTLIGHTS (around AA towers & central citadel!)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = (i % 2 === 0) ? 1020 : 480;
      const lx = Math.sin(a) * r, lz = Math.cos(a) * r;
      const gy = this._groundY(this.cx + lx, this.cz + lz);
      const piv = new THREE.Group();
      piv.position.set(lx, gy + 12, lz);
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 2.6, 8), matArmor);
      lamp.rotation.x = Math.PI * 0.5;
      piv.add(lamp);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(44, 620, 12, 1, true), matBeam);
      cone.rotation.x = -Math.PI * 0.5;
      cone.position.z = 310;
      piv.add(cone);
      piv.visible = false;
      this.root.add(piv);
      this.spotlights.push({ piv, lx, lz, gx: this.cx + lx, gy: gy + 12, gz: this.cz + lz, baseAng: a, phase: i * 0.85 });
    }

    // 5. 4 PATROLLING AUTONOMOUS AI COMBAT DRONES (Stealth Flying-Wing UCAVs!)
    const matDrone = new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.48, metalness: 0.68 });
    const matDroneTrim = new THREE.MeshBasicMaterial({ color: 0xff2b44 });
    const matDroneGlow = new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending });
    for (let i = 0; i < 4; i++) {
      const dGrp = new THREE.Group();
      // Sleek flying-wing stealth UCAV silhouette
      const fuse = new THREE.Mesh(new THREE.ConeGeometry(1.45, 9.2, 5), matDrone);
      fuse.rotation.x = Math.PI * 0.5; dGrp.add(fuse);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.36, 3.6), matDrone);
      wing.position.set(0, 0, -0.8); dGrp.add(wing);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(13.7, 0.14, 0.35), matDroneTrim);
      trim.position.set(0, 0.12, 0.9); dGrp.add(trim);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.58, 8, 8), matDroneTrim);
      eye.position.set(0, 0.35, 3.2); dGrp.add(eye);
      const exh = new THREE.Mesh(new THREE.ConeGeometry(0.52, 2.8, 8), matDroneGlow);
      exh.rotation.x = -Math.PI * 0.5; exh.position.set(0, 0, -5.6); dGrp.add(exh);
      this.scene.add(dGrp);

      const orbitAng = (i / 4) * Math.PI * 2;
      const orbitR = 1350 + (i % 2) * 420;
      const orbitAlt = 200 + i * 38;
      this.drones.push({
        id: `drone_${i + 1}`,
        label: `AI UCAV DRONE-${i + 1}`,
        mesh: dGrp,
        gx: this.cx + Math.sin(orbitAng) * orbitR,
        gy: orbitAlt,
        gz: this.cz + Math.cos(orbitAng) * orbitR,
        vx: 0, vy: 0, vz: 0,
        yaw: orbitAng + Math.PI * 0.5,
        pitch: 0, roll: 0,
        orbitAng, orbitR, orbitAlt,
        orbitDir: (i % 2 === 0) ? 1 : -1,
        hp: 105, maxHp: 105, dead: false, respawnTimer: 0,
        gunCd: 2.0 + i * 0.5, mslCd: 12.0 + i * 3.0
      });
    }
  }

  getAliveDefenseCount() {
    let c = 0;
    for (let i = 0; i < this.installations.length; i++) {
      if (!this.installations[i].dead) c++;
    }
    return c;
  }

  // Register every living installation (15) & patrolling AI drone (4) on Aircraft / MANPADS / ATGM Radar!
  appendRadarTargets(out, originX, originY, originZ, maxRange, airOnly = false, passSector = null) {
    if (!airOnly) {
      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (inst.dead) continue;
        const d = Math.hypot(inst.gx - originX, inst.gy - originY, inst.gz - originZ);
        if (d <= Math.max(maxRange, 5200) && (!passSector || passSector(inst.gx, inst.gz))) {
          out.push({
            id: "fort:" + inst.id,
            kind: "GND",
            source: "fortress_inst",
            name: inst.label,
            gx: inst.gx, gy: inst.gy + 3.0, gz: inst.gz,
            vx: 0, vy: 0, vz: 0,
            dist: d, hp: inst.hp, maxHp: inst.maxHp, ref: inst
          });
        }
      }
    }
    for (let i = 0; i < this.drones.length; i++) {
      const dr = this.drones[i];
      if (dr.dead) continue;
      const d = Math.hypot(dr.gx - originX, dr.gy - originY, dr.gz - originZ);
      if (d <= Math.max(maxRange, 5200) && (!passSector || passSector(dr.gx, dr.gz))) {
        out.push({
          id: "fort:" + dr.id,
          kind: "AIR",
          source: "fortress_drone",
          name: dr.label,
          gx: dr.gx, gy: dr.gy, gz: dr.gz,
          vx: dr.vx || 0, vy: dr.vy || 0, vz: dr.vz || 0,
          dist: d, hp: dr.hp, maxHp: dr.maxHp, ref: dr
        });
      }
    }
  }

  // Direct Ray Hit Check (for Aircraft Cannons, Tank Cannons, Autocannons, Shilka, Handheld Weapons!)
  checkProjectileHit(ox, oy, oz, dx, dy, dz, maxDist, dmg, calMm, game) {
    let bestT = maxDist, best = null;
    for (let i = 0; i < this.installations.length; i++) {
      const inst = this.installations[i];
      if (inst.dead) continue;
      const vx = inst.gx - ox, vy = (inst.gy + 2.0) - oy, vz = inst.gz - oz;
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj < 2 || proj > bestT) continue;
      const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
      const rad = inst.kind === "coast" ? 13.5 : 10.5;
      if (px * px + py * py + pz * pz <= rad * rad) {
        bestT = proj;
        best = { kind: "inst", obj: inst, t: proj, x: ox + dx * proj, y: oy + dy * proj, z: oz + dz * proj };
      }
    }
    for (let i = 0; i < this.drones.length; i++) {
      const dr = this.drones[i];
      if (dr.dead) continue;
      const vx = dr.gx - ox, vy = dr.gy - oy, vz = dr.gz - oz;
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj < 2 || proj > bestT) continue;
      const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
      const rad = 10.5;
      if (px * px + py * py + pz * pz <= rad * rad) {
        bestT = proj;
        best = { kind: "drone", obj: dr, t: proj, x: ox + dx * proj, y: oy + dy * proj, z: oz + dz * proj };
      }
    }
    if (!best) return null;
    this.damageTarget(best.obj.id, dmg, game, false);
    if (game && game.particles) {
      game.particles.emitCrashBurst(best.x, best.y, best.z, calMm >= 100 ? 2.8 : 1.3, "rock", game.weather ? game.weather.weather : "clear");
    }
    return best;
  }

  // Splash Explosion Check (for AGMs, ATGMs, AAMs, Tank HE!)
  applyExplosionAt(gx, gy, gz, radius, dmg, game) {
    let anyHit = false;
    for (let i = 0; i < this.installations.length; i++) {
      const inst = this.installations[i];
      if (inst.dead) continue;
      const d = Math.hypot(inst.gx - gx, inst.gy - gy, inst.gz - gz);
      if (d <= radius + 11.0) {
        this.damageTarget(inst.id, dmg * Math.max(0.45, 1.0 - d / (radius + 14.0)), game, false);
        anyHit = true;
      }
    }
    for (let i = 0; i < this.drones.length; i++) {
      const dr = this.drones[i];
      if (dr.dead) continue;
      const d = Math.hypot(dr.gx - gx, dr.gy - gy, dr.gz - gz);
      if (d <= radius + 13.0) {
        this.damageTarget(dr.id, dmg, game, false);
        anyHit = true;
      }
    }
    return anyHit;
  }

  damageTarget(targetId, dmg, game, fromRemote = false) {
    let target = this.installations.find((x) => x.id === targetId);
    let isDrone = false;
    if (!target) {
      target = this.drones.find((x) => x.id === targetId);
      isDrone = !!target;
    }
    if (!target || target.dead) return false;

    const isAuth = !game || !game.network || game.network.mode === "offline" || game.network.isHost;
    if (!fromRemote && game && game.network && game.network.mode !== "offline" && !isAuth) {
      // Client reports hit to Host for authoritative co-op damage sync!
      game.network.send({ type: "fortress_hit", targetId, dmg: Math.round(dmg) });
    }

    target.hp = Math.max(0, target.hp - dmg);
    const killed = (target.hp <= 0);

    if (!fromRemote && game && game.showCombatHitmarker) {
      game.showCombatHitmarker(killed ? "kill" : "pen", killed ? `DESTROYED ${target.label}!` : `${target.label} (${Math.round(target.hp)} HP)`);
    }

    if (killed) {
      this._markDestroyed(target, isDrone, game, !fromRemote);
    }
    return true;
  }

  _markDestroyed(target, isDrone, game, grantReward = true) {
    if (target.dead) return;
    target.dead = true;
    target.hp = 0;
    if (isDrone) {
      target.mesh.visible = false;
      target.respawnTimer = 42.0; // Slowly rebuilds ONLY while fortress defenses remain online!
      if (game && game.planes && game.planes._spawnPlaneExplosionDebris) {
        game.planes._spawnPlaneExplosionDebris(target.gx, target.gy, target.gz, target.vx, target.vy, target.vz, "#181c22", "#ff2b44", game);
      }
      if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.8);
      if (grantReward && game) {
        game.money = (game.money || 0) + 12000;
        if (game.progression) {
          game.progression.addXp(320, `Shot down ${target.label}`);
          game.progression.unlock("fortress_drone");
        }
        if (game.ui) game.ui.toast(`💥 ${target.label} DESTROYED! +$12,000 & +320 XP!`);
      }
    } else {
      // Visually char & collapse turret (preserve original material so it restores cleanly after 15-min rebuild!)
      if (target.turret) {
        target.turret.rotation.z = 0.38;
        target.turret.rotation.x = 0.25;
        target.turret.traverse((o) => {
          if (o.isMesh) {
            if (!o.userData._origMat) o.userData._origMat = o.material;
            o.material = this._matChar;
          }
        });
      }
      if (target.statusLed) target.statusLed.visible = false;
      if (game && game.particles) {
        game.particles.emitCrashBurst(target.gx, target.gy + 4, target.gz, 6.2, "rock", game.weather ? game.weather.weather : "clear");
      }
      if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.1);
      const rem = this.getAliveDefenseCount();
      if (grantReward && game) {
        game.money = (game.money || 0) + (target.bounty || 10000);
        if (game.progression) {
          game.progression.addXp(400, `Destroyed ${target.label}`);
          if (target.kind === "sam") game.progression.unlock("fortress_sam");
          else if (target.kind === "aa") game.progression.unlock("fortress_aa");
          else if (target.kind === "coast") game.progression.unlock("fortress_coast");
        }
        if (game.ui) {
          game.ui.toast(`💥 ${target.label} DESTROYED! +$${(target.bounty || 10000).toLocaleString()} • ${rem}/15 Defenses Left!`);
        }
      }
      if (rem === 0 && !this.vaultUnlocked) {
        this._unlockGoldVault(game);
      }
    }
  }

  _unlockGoldVault(game) {
    this.vaultUnlocked = true;
    this.goldClaimed = false;
    this.resetTimer = 900.0; // Exact 15-minute (900s) Bastion-140 AI defense rebuild & vault rearm timer!
    if (this.vaultShield) this.vaultShield.visible = false;
    if (this.goldBeacon) this.goldBeacon.visible = true;
    // All remaining patrol drones lose AI command link and explode!
    for (let i = 0; i < this.drones.length; i++) {
      if (!this.drones[i].dead) this._markDestroyed(this.drones[i], true, game, false);
    }
    if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.3);
    if (game && game.progression) game.progression.unlock("fortress_clear");
    if (game && game.ui && !this._vaultNotified) {
      this._vaultNotified = true;
      game.ui.toast("🏆 BASTION-140 NEUTRALIZED! ALL 15 DEFENSES DESTROYED! Extract $5,000,000 at the Central Vault before defenses rebuild in 15:00!", false);
    }
  }

  getRebuildTimeString() {
    const s = Math.max(0, Math.ceil(this.resetTimer || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  // Check if local player is standing/landed near the Central Gold Vault!
  getVaultPrompt(px, py, pz) {
    const d = Math.hypot(px - this.cx, pz - this.cz);
    if (d > 48) return null;
    if (this.goldClaimed) {
      return { canClaim: false, label: `🏆 BASTION-140 VAULT EXTRACTED! AI Fortress rebuilds in ${this.getRebuildTimeString()}` };
    }
    if (!this.vaultUnlocked) {
      const rem = this.getAliveDefenseCount();
      return { canClaim: false, label: `🔒 VAULT SHIELD LOCKED — Destroy all ${rem}/15 Fortress Defenses to unlock $5,000,000 Gold!` };
    }
    return { canClaim: true, label: `🏆 PRESS [F] TO EXTRACT $5,000,000 GOLD BULLION! (AI Rebuild: ${this.getRebuildTimeString()})` };
  }

  tryClaimGoldVault(game) {
    if (!game) return false;
    const ap = game.planes && game.planes.activePlane;
    const ab = game.boats && game.boats.activeBoat;
    const px = ap ? ap.gx : (ab ? ab.gx : (game.onFoot ? game.playerFoot.x : game.vehicle.pos.x));
    const pz = ap ? ap.gz : (ab ? ab.gz : (game.onFoot ? game.playerFoot.z : game.vehicle.pos.z));
    if (Math.hypot(px - this.cx, pz - this.cz) > 52) return false;
    if (this.goldClaimed) {
      if (game.ui) game.ui.toast("Vault already extracted! Wait for Bastion-140 AI reboot to raid again.");
      return true;
    }
    if (!this.vaultUnlocked) {
      const rem = this.getAliveDefenseCount();
      if (game.ui) game.ui.toast(`🔒 AI SHIELD ACTIVE! Destroy remaining ${rem}/15 defenses first!`, true);
      return true;
    }
    if (ap && !ap.onGround && ap.agl > 18) {
      if (game.ui) game.ui.toast("🛬 Land or hover low (<18m) over the Gold Vault to extract the $5,000,000 bullion!", true);
      return true;
    }
    this._applyGoldClaim(game, (game.network && game.network.callsign) || "RAIDER", false);
    if (game.network && game.network.mode !== "offline") {
      game.network.send({ type: "fortress_claim", callsign: game.network.callsign || "RAIDER" });
    }
    return true;
  }

  _applyGoldClaim(game, claimerName, fromRemote = false) {
    if (this.goldClaimed) return;
    this.goldClaimed = true;
    if (this.resetTimer <= 0) this.resetTimer = 900.0; // Keep remaining 15-min countdown running!
    if (this.goldPileGroup) this.goldPileGroup.visible = false;
    if (game) {
      const ap = game.planes && game.planes.activePlane;
      const ab = game.boats && game.boats.activeBoat;
      const px = ap ? ap.gx : (ab ? ab.gx : (game.onFoot ? game.playerFoot.x : game.vehicle.pos.x));
      const pz = ap ? ap.gz : (ab ? ab.gz : (game.onFoot ? game.playerFoot.z : game.vehicle.pos.z));
      const inRaidZone = !fromRemote || (Math.hypot(px - this.cx, pz - this.cz) < 3400);
      if (inRaidZone) {
        game.money = (game.money || 0) + this.rewardCash;
        if (game.progression) {
          game.progression.addXp(2500, "Extracted Bastion-140 $5M Gold Vault");
          game.progression.unlock("fortress_gold");
        }
        if (game.audio && game.audio.playCashRegister) game.audio.playCashRegister();
        if (game.ui) {
          game.ui.toast(`💰🏆 ${claimerName} EXTRACTED BASTION-140 GOLD VAULT! +$5,000,000 CASH & +2,500 XP!`);
        }
      } else if (game.ui) {
        game.ui.toast(`🏆 ${claimerName} raided Bastion-140 and extracted the $5,000,000 Gold Vault!`);
      }
    }
  }

  _resetFortress(game = null) {
    this.vaultUnlocked = false;
    this.goldClaimed = false;
    this._vaultNotified = false;
    this.resetTimer = 0;
    if (this.vaultShield) this.vaultShield.visible = true;
    if (this.goldPileGroup) this.goldPileGroup.visible = true;
    if (this.goldBeacon) this.goldBeacon.visible = false;
    for (const inst of this.installations) {
      inst.dead = false;
      inst.hp = inst.maxHp;
      if (inst.turret) {
        inst.turret.rotation.set(0, inst.yaw, 0);
        inst.turret.traverse((o) => {
          if (o.isMesh && o.userData._origMat) o.material = o.userData._origMat;
        });
      }
      if (inst.statusLed) inst.statusLed.visible = true;
    }
    for (const dr of this.drones) {
      dr.dead = false; dr.hp = dr.maxHp; dr.respawnTimer = 0;
    }
    if (game && game.ui) {
      game.ui.toast("☠ BASTION-140 ROGUE AI REBUILT ALL 15 DEFENSES & RESTOCKED THE $5,000,000 GOLD VAULT!", true);
    }
  }

  // ==========================================================================
  // MULTIPLAYER CO-OP RAID SYNC (Host Authoritative -> Broadcast to All Peers)
  // ==========================================================================
  exportSyncState() {
    return {
      u: this.vaultUnlocked ? 1 : 0,
      c: this.goldClaimed ? 1 : 0,
      rt: Math.max(0, Math.round(this.resetTimer || 0)),
      inst: this.installations.map((x) => (x.dead ? 0 : Math.round(x.hp))),
      dr: this.drones.map((d) => (d.dead ? null : [
        Math.round(d.gx), Math.round(d.gy), Math.round(d.gz),
        +d.yaw.toFixed(2), Math.round(d.hp)
      ]))
    };
  }

  applySyncState(data, game) {
    if (!data) return;
    if (typeof data.rt === "number") this.resetTimer = data.rt;
    if (Array.isArray(data.inst)) {
      for (let i = 0; i < Math.min(data.inst.length, this.installations.length); i++) {
        const hpVal = data.inst[i];
        const inst = this.installations[i];
        if (hpVal <= 0 && !inst.dead) this._markDestroyed(inst, false, game, false);
        else if (hpVal > 0 && inst.dead) {
          inst.dead = false; inst.hp = hpVal;
          if (inst.turret) {
            inst.turret.rotation.set(0, inst.yaw, 0);
            inst.turret.traverse((o) => { if (o.isMesh && o.userData._origMat) o.material = o.userData._origMat; });
          }
          if (inst.statusLed) inst.statusLed.visible = true;
        } else {
          inst.hp = hpVal;
        }
      }
    }
    if (Array.isArray(data.dr)) {
      for (let i = 0; i < Math.min(data.dr.length, this.drones.length); i++) {
        const row = data.dr[i];
        const dr = this.drones[i];
        if (!row) {
          if (!dr.dead) this._markDestroyed(dr, true, game, false);
        } else {
          dr.dead = false;
          dr.gx += (row[0] - dr.gx) * 0.35;
          dr.gy += (row[1] - dr.gy) * 0.35;
          dr.gz += (row[2] - dr.gz) * 0.35;
          dr.yaw = row[3];
          dr.hp = row[4];
        }
      }
    }
    if (data.u && !this.vaultUnlocked) this._unlockGoldVault(game);
    if (data.c && !this.goldClaimed) {
      this.goldClaimed = true;
      if (this.goldPileGroup) this.goldPileGroup.visible = false;
    } else if (!data.u && !data.c && (this.vaultUnlocked || this.goldClaimed)) {
      this._resetFortress(game);
    }
  }

  // Spawn coastal artillery / AA flak projectile (POOLED shared GPU geometries & materials — zero VRAM churn!)
  _fireFortressShell(ox, oy, oz, vx, vy, vz, kind, game) {
    if (this.activeShells.length >= 64) return;
    if (!this._geoShellCoast) {
      this._geoShellCoast = new THREE.SphereGeometry(0.85, 6, 6);
      this._geoShellAA    = new THREE.SphereGeometry(0.45, 6, 6);
      this._matShellCoast = new THREE.MeshBasicMaterial({ color: 0xff9f1c });
      this._matShellAA    = new THREE.MeshBasicMaterial({ color: 0xff4d3b });
    }
    const col = kind === "coast" ? 0xff9f1c : 0xff4d3b;
    const mesh = new THREE.Mesh(
      kind === "coast" ? this._geoShellCoast : this._geoShellAA,
      kind === "coast" ? this._matShellCoast : this._matShellAA
    );
    this.world.toLocal(ox, oy, oz, mesh.position);
    this.scene.add(mesh);
    this.activeShells.push({
      mesh, kind, gx: ox, gy: oy, gz: oz, vx, vy, vz,
      life: kind === "coast" ? 7.5 : 3.2
    });
    if (game && game._spawnTracerBeam) {
      const tLen = kind === "coast" ? 36 : 26;
      const spd = Math.hypot(vx, vy, vz) || 1;
      game._spawnTracerBeam(ox, oy, oz, ox + (vx / spd) * tLen, oy + (vy / spd) * tLen, oz + (vz / spd) * tLen, col, kind === "coast" ? 0.14 : 0.08);
    }
  }

  update(dt, game) {
    if (!game) return;
    const stepDt = Math.min(0.05, Math.max(0.001, dt));
    const ap = game.planes && game.planes.activePlane;
    const ab = game.boats && game.boats.activeBoat;
    const px = ap ? ap.gx : (ab ? ab.gx : (game.onFoot ? game.playerFoot.x : game.vehicle.pos.x));
    const py = ap ? ap.gy : (ab ? ab.gy + 3.0 : (game.onFoot ? game.playerFoot.y + 1.4 : game.vehicle.pos.y + 1.5));
    const pz = ap ? ap.gz : (ab ? ab.gz : (game.onFoot ? game.playerFoot.z : game.vehicle.pos.z));
    const pvx = ap ? (ap.vx || 0) : (ab ? (ab.vx || 0) : (game.onFoot ? 0 : (game.vehicle.vel.x || 0)));
    const pvy = ap ? (ap.vy || 0) : 0;
    const pvz = ap ? (ap.vz || 0) : (ab ? (ab.vz || 0) : (game.onFoot ? 0 : (game.vehicle.vel.z || 0)));

    const distToIsland = Math.hypot(px - this.cx, pz - this.cz);
    const showFort = distToIsland < 6800;
    if (this.root.visible !== showFort) this.root.visible = showFort;
    if (showFort) {
      this.world.toLocal(this.cx, 0, this.cz, this.root.position);
    }

    // Approach Warning Toast
    if (distToIsland < 3100 && !this._warnedApproach && !this.vaultUnlocked) {
      this._warnedApproach = true;
      const alive = this.getAliveDefenseCount();
      if (game.ui) {
        game.ui.toast(`☠ ENTERING BASTION-140 AI FORTRESS AIRSPACE! (${alive}/15 Defenses + Patrol Drones Active • $5M Gold Vault Inside!)`, true);
      }
    } else if (distToIsland > 4200) {
      this._warnedApproach = false;
    }

    // 15-minute (900s) rebuild countdown once all 15 fortress defenses are destroyed!
    const isAuth = !game.network || game.network.mode === "offline" || game.network.isHost;
    if (isAuth && this.vaultUnlocked) {
      this.resetTimer = Math.max(0, this.resetTimer - stepDt);
      if (this.resetTimer <= 0) this._resetFortress(game);
    }

    // Animate Gold Vault pulse
    if (showFort && this.goldHalo && this.goldPileGroup && this.goldPileGroup.visible) {
      const pulse = 1.0 + Math.sin(performance.now() * 0.004) * 0.08;
      this.goldHalo.scale.setScalar(pulse);
      if (this.goldBeacon && this.goldBeacon.visible) {
        this.goldBeacon.material.opacity = 0.18 + 0.10 * Math.sin(performance.now() * 0.0035);
      }
    }

    // Update Nighttime Volumetric Tracking Spotlights!
    const isNight = !!(game.weather && (game.weather.isNight || game.weather.timeOfDay < 6.4 || game.weather.timeOfDay > 19.2));
    const aliveCnt = this.getAliveDefenseCount();
    const lightsActive = showFort && isNight && aliveCnt > 0;
    const nowSec = performance.now() * 0.001;
    for (let i = 0; i < this.spotlights.length; i++) {
      const sl = this.spotlights[i];
      sl.piv.visible = lightsActive;
      if (!lightsActive) continue;
      const dSl = Math.hypot(px - sl.gx, pz - sl.gz);
      if (dSl < 2450) {
        // Actively track intruding aircraft or ship!
        this.world.toLocal(px, py, pz, this._tmpV1);
        sl.piv.lookAt(this._tmpV1);
      } else {
        // Dramatic sweeping sky searchlight pattern!
        const swYaw = sl.baseAng + Math.sin(nowSec * 0.45 + sl.phase) * 0.85;
        const swPitch = -0.35 - Math.abs(Math.cos(nowSec * 0.32 + sl.phase)) * 0.42;
        sl.piv.rotation.set(swPitch, swYaw, 0, "YXZ");
      }
    }

    // Update 15 Defense Installations (Active Engagement when Player is within 3.2 km!)
    if (showFort && distToIsland < 3400) {
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const playerAirborne = !!(ap && (!ap.onGround || ap.agl > 6));
      const playerOnSeaOrLand = !playerAirborne;

      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (inst.dead) continue;
        if (inst.radarDish) inst.radarDish.rotation.y += stepDt * 2.4;

        const dx = px - inst.gx, dy = py - inst.gy, dz = pz - inst.gz;
        const dist = Math.hypot(dx, dy, dz);
        if (dist > inst.range) continue;

        // Turret target filtering: SAM & AA engage Aircraft; Coastal Guns engage Ships & Land Vehicles!
        const validTarget = (inst.kind === "coast") ? playerOnSeaOrLand : (playerAirborne || dist < 950);
        if (!validTarget) continue;

        // Smooth turret rotation toward target
        const tgtYaw = Math.atan2(dx, dz);
        let dY = tgtYaw - inst.yaw;
        while (dY > Math.PI) dY -= Math.PI * 2;
        while (dY < -Math.PI) dY += Math.PI * 2;
        inst.yaw += dY * Math.min(1, stepDt * (inst.kind === "aa" ? 3.2 : 1.6));
        inst.turret.rotation.y = inst.yaw;
        const horiz = Math.hypot(dx, dz) || 1;
        const tgtPitch = -Math.max(-0.15, Math.min(1.22, Math.atan2(dy, horiz)));
        inst.pitch += (tgtPitch - inst.pitch) * Math.min(1, stepDt * 2.5);
        inst.barrelPiv.rotation.x = inst.pitch;

        // Fire Logic (deliberately fair accuracy & spacing so skilled evasion wins!)
        if (inst.burstLeft > 0) {
          inst.burstCd -= stepDt;
          if (inst.burstCd <= 0) {
            inst.burstLeft--;
            inst.burstCd = 0.16;
            const projSpd = 520;
            const tof = dist / projSpd;
            // Deliberately imperfect lead spread so jinking dodges flak while flying straight risks module hits!
            const spread = 0.056;
            const lx = (px + pvx * tof * 0.72) - inst.gx;
            const ly = (py + pvy * tof * 0.72) - (inst.gy + 4.0);
            const lz = (pz + pvz * tof * 0.72) - inst.gz;
            const ll = Math.hypot(lx, ly, lz) || 1;
            const rx = lx / ll + (Math.random() - 0.5) * spread * 2;
            const ry = ly / ll + (Math.random() - 0.5) * spread * 2;
            const rz = lz / ll + (Math.random() - 0.5) * spread * 2;
            const rl = Math.hypot(rx, ry, rz) || 1;
            this._fireFortressShell(inst.gx, inst.gy + 4.5, inst.gz, (rx / rl) * projSpd, (ry / rl) * projSpd, (rz / rl) * projSpd, "aa", game);
            if (dist < 1400 && game.audio && game.audio.playFlakBurst) game.audio.playFlakBurst(Math.max(0.25, 0.8 - dist / 1600));
          }
          continue;
        }

        inst.fireCd -= stepDt;
        if (inst.fireCd <= 0) {
          inst.fireCd = inst.fireCdMin + Math.random() * (inst.fireCdMax - inst.fireCdMin);
          if (inst.kind === "sam" && ap && game.planes && game.planes._spawnGuidedMissile) {
            // Launch guided flare-spoofable Fortress SAM!
            const mSpd = 165;
            const dl = Math.hypot(dx, dy, dz) || 1;
            const tgtObj = { id: "__LOCAL_PLANE__", source: "local_plane", ref: ap };
            game.planes._spawnGuidedMissile(inst.gx, inst.gy + 8.5, inst.gz, (dx / dl) * mSpd, Math.max(0.25, dy / dl) * mSpd, (dz / dl) * mSpd, "AAM", tgtObj, false, game);
            // Slightly tune down fortress SAM turnRate/maxSpd so high-G turns & [B] flares beat it fairly!
            const lastM = game.planes.activeMissiles[game.planes.activeMissiles.length - 1];
            if (lastM) { lastM.maxSpd = 345; lastM.turnRate = 3.05; lastM.life = 9.5; lastM._fortressSam = true; }
            if (game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(true);
            if (game.ui) game.ui.toast(`🚨 RWR: ${inst.label} LAUNCHED SAM! Pop Flares [B] or pull hard high-G turn!`, true);
          } else if (inst.kind === "aa") {
            inst.burstLeft = 3 + Math.floor(Math.random() * 2);
            inst.burstCd = 0.05;
          } else if (inst.kind === "coast") {
            // Heavy Coastal Artillery Ballistic Shell with fair splash dispersion!
            const shSpd = 290;
            const tof = dist / shSpd;
            const errX = (Math.random() - 0.5) * 44;
            const errZ = (Math.random() - 0.5) * 44;
            const tx = px + pvx * tof * 0.65 + errX;
            const tz = pz + pvz * tof * 0.65 + errZ;
            const ty = Math.max(seaL, py);
            const vxS = (tx - inst.gx) / Math.max(0.4, tof);
            const vzS = (tz - inst.gz) / Math.max(0.4, tof);
            const vyS = (ty - (inst.gy + 6.0) + 0.5 * 18.0 * tof * tof) / Math.max(0.4, tof);
            this._fireFortressShell(inst.gx, inst.gy + 6.0, inst.gz, vxS, vyS, vzS, "coast", game);
            if (dist < 2200 && game.audio && game.audio.playTank125mmBlast) game.audio.playTank125mmBlast(145);
          }
        }
      }
    }

    // Smoke columns rising from destroyed installations
    this._smokeAccum += stepDt;
    if (showFort && this._smokeAccum >= 0.22 && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
      this._smokeAccum = 0;
      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (!inst.dead) continue;
        game.particles.emitRGB(inst.gx + (Math.random() - 0.5) * 3, inst.gy + 4, inst.gz + (Math.random() - 0.5) * 3, 0.8, 5.5, 0.4, 0.14, 0.14, 0.16, 4.2, 0.6, 3.2);
      }
    }

    // Update 4 Patrolling Autonomous AI Combat Drones!
    for (let i = 0; i < this.drones.length; i++) {
      const dr = this.drones[i];
      if (dr.dead) {
        dr.mesh.visible = false;
        if (isAuth && !this.vaultUnlocked && aliveCnt > 0) {
          dr.respawnTimer -= stepDt;
          if (dr.respawnTimer <= 0) {
            dr.dead = false; dr.hp = dr.maxHp;
            dr.gx = this.cx + Math.sin(dr.orbitAng) * dr.orbitR;
            dr.gy = dr.orbitAlt;
            dr.gz = this.cz + Math.cos(dr.orbitAng) * dr.orbitR;
          }
        }
        continue;
      }

      if (isAuth) {
        const dPlayer = Math.hypot(px - dr.gx, pz - dr.gz);
        const engaging = (distToIsland < 2900 && dPlayer < 2600 && !this.vaultUnlocked);
        const spd = engaging ? 102 : 76;
        let goalX, goalY, goalZ;
        if (engaging) {
          // Orbit-strafe intruder at fair dogfight speed!
          const offsetAng = Math.atan2(dr.gx - px, dr.gz - pz) + dr.orbitDir * 0.45;
          goalX = px + Math.sin(offsetAng) * 380;
          goalZ = pz + Math.cos(offsetAng) * 380;
          goalY = Math.max(this.plateauY + 95, Math.min(680, py + 45));
        } else {
          dr.orbitAng += dr.orbitDir * (spd / dr.orbitR) * stepDt;
          goalX = this.cx + Math.sin(dr.orbitAng) * dr.orbitR;
          goalZ = this.cz + Math.cos(dr.orbitAng) * dr.orbitR;
          goalY = dr.orbitAlt;
        }
        const toX = goalX - dr.gx, toY = goalY - dr.gy, toZ = goalZ - dr.gz;
        const wantYaw = Math.atan2(toX, toZ);
        let dYaw = wantYaw - dr.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        dr.yaw += dYaw * Math.min(1, stepDt * 1.45);
        dr.roll = Math.max(-0.78, Math.min(0.78, -dYaw * 1.2));
        const wantPitch = Math.max(-0.42, Math.min(0.42, -Math.atan2(toY, Math.hypot(toX, toZ) || 1)));
        dr.pitch += (wantPitch - dr.pitch) * Math.min(1, stepDt * 1.8);

        const cp = Math.cos(dr.pitch);
        dr.vx = Math.sin(dr.yaw) * cp * spd;
        dr.vy = -Math.sin(dr.pitch) * spd;
        dr.vz = Math.cos(dr.yaw) * cp * spd;
        dr.gx += dr.vx * stepDt;
        dr.gy += dr.vy * stepDt;
        dr.gz += dr.vz * stepDt;

        // Drone Weapons: Nose Autocannon + Occasional Homing AAM!
        if (engaging && dPlayer < 1450) {
          const toPx = px - dr.gx, toPy = py - dr.gy, toPz = pz - dr.gz;
          const dP3 = Math.hypot(toPx, toPy, toPz) || 1;
          const fwdDot = (dr.vx * toPx + dr.vy * toPy + dr.vz * toPz) / (spd * dP3);
          dr.gunCd -= stepDt;
          dr.mslCd -= stepDt;
          if (fwdDot > 0.72 && dr.gunCd <= 0) {
            dr.gunCd = 1.65 + Math.random() * 1.1;
            const sSpd = 540;
            const spr = 0.062;
            const rx = toPx / dP3 + (Math.random() - 0.5) * spr * 2;
            const ry = toPy / dP3 + (Math.random() - 0.5) * spr * 2;
            const rz = toPz / dP3 + (Math.random() - 0.5) * spr * 2;
            const rl = Math.hypot(rx, ry, rz) || 1;
            this._fireFortressShell(dr.gx, dr.gy, dr.gz, (rx / rl) * sSpd, (ry / rl) * sSpd, (rz / rl) * sSpd, "aa", game);
          }
          if (ap && fwdDot > 0.78 && dr.mslCd <= 0 && dP3 > 280) {
            dr.mslCd = 18.0 + Math.random() * 6.0;
            if (game.planes && game.planes._spawnGuidedMissile) {
              const tgtObj = { id: "__LOCAL_PLANE__", source: "local_plane", ref: ap };
              game.planes._spawnGuidedMissile(dr.gx, dr.gy - 1.5, dr.gz, (toPx / dP3) * 185, (toPy / dP3) * 185, (toPz / dP3) * 185, "AAM", tgtObj, false, game);
              const lastM = game.planes.activeMissiles[game.planes.activeMissiles.length - 1];
              if (lastM) { lastM.maxSpd = 355; lastM.turnRate = 3.1; lastM.life = 9.0; lastM._fortressSam = true; }
              if (game.ui) game.ui.toast(`🚨 ${dr.label} FIRED MISSILE! Pop Flares [B] & break turn!`, true);
            }
          }
        }
      }

      dr.mesh.visible = showFort;
      if (showFort) {
        this.world.toLocal(dr.gx, dr.gy, dr.gz, dr.mesh.position);
        dr.mesh.rotation.set(dr.pitch, dr.yaw, dr.roll, "YXZ");
      }
    }

    // Update Active Fortress AA Flak & Coastal Artillery Shells in Flight!
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    for (let i = this.activeShells.length - 1; i >= 0; i--) {
      const sh = this.activeShells[i];
      sh.life -= stepDt;
      if (sh.kind === "coast") sh.vy -= 18.0 * stepDt;
      sh.gx += sh.vx * stepDt;
      sh.gy += sh.vy * stepDt;
      sh.gz += sh.vz * stepDt;
      this.world.toLocal(sh.gx, sh.gy, sh.gz, sh.mesh.position);

      let hit = false;
      // Proximity hit against active plane!
      if (ap && sh.kind === "aa") {
        const dAp = Math.hypot(sh.gx - ap.gx, sh.gy - ap.gy, sh.gz - ap.gz);
        if (dAp < 13.5) {
          hit = true;
          game.planes.damageLocalPlane(16, "BASTION-140 AA FLAK", game);
          if (game.particles) game.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, 2.2, "rock", game.weather ? game.weather.weather : "clear");
        }
      }
      // Hit against active ship/boat!
      if (!hit && ab) {
        const dAb = Math.hypot(sh.gx - ab.gx, sh.gy - (ab.gy + 2.5), sh.gz - ab.gz);
        if (dAb < 15.0) {
          hit = true;
          game.cameraShake = Math.max(game.cameraShake || 0, 0.72);
          if (game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.95);
          if (game.particles) game.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, 4.2, "rock", game.weather ? game.weather.weather : "clear");
          if (ab.hp !== undefined) ab.hp = Math.max(10, ab.hp - 18);
          if (game.ui) game.ui.toast(`💥 BASTION-140 COASTAL BATTERY HIT YOUR VESSEL! Take evasive course!`, true);
        }
      }
      // Hit against ground vehicle!
      if (!hit && !ap && !ab && !game.onFoot && game.vehicle) {
        const dVeh = Math.hypot(sh.gx - game.vehicle.pos.x, sh.gy - (game.vehicle.pos.y + 1.5), sh.gz - game.vehicle.pos.z);
        if (dVeh < 12.0) {
          hit = true;
          if (game._applyIncomingOrdnanceDamage) {
            game._applyIncomingOrdnanceDamage(sh.gx, sh.gy, sh.gz, "he", 125, false, this.cx, this.plateauY + 10, this.cz, null);
          }
        }
      }
      // Terrain / Ocean Splash!
      const gh = Math.max(seaL, this.world.getTerrainInfo(sh.gx, sh.gz, false).height);
      if (!hit && (sh.gy <= gh || sh.life <= 0)) {
        hit = true;
        if (sh.kind === "coast" && game.particles) {
          const isWater = (sh.gy <= seaL + 1.0);
          if (isWater) {
            // Towering naval water-geyser splash!
            for (let k = 0; k < 10; k++) {
              game.particles.emitRGB(sh.gx + (Math.random() - 0.5) * 4, seaL + 1.2, sh.gz + (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 8, 14 + Math.random() * 18, (Math.random() - 0.5) * 8, 0.86, 0.96, 1.0, 3.2, -9.5, 2.1);
            }
          } else {
            game.particles.emitCrashBurst(sh.gx, gh + 0.6, sh.gz, 3.8, "rock", game.weather ? game.weather.weather : "clear");
          }
        }
      }

      if (hit) {
        this.scene.remove(sh.mesh);
        this.activeShells.splice(i, 1);
      }
    }

    // Host broadcasts compact co-op raid sync every 0.45s while anyone is near Bastion-140!
    if (isAuth && game.network && game.network.mode !== "offline" && (showFort || this.vaultUnlocked)) {
      this._syncAccum += stepDt;
      if (this._syncAccum >= 0.45) {
        this._syncAccum = 0;
        game.network.send({ type: "fortress_sync", data: this.exportSyncState() });
      }
    }
  }
};
