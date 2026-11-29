// ============================================================================
// js/ai_fortress.js — v22.1 BASTION-140 ALL-OUT COMBINED-ARMS AI WARZONE
//   • Located between Severnyy Proving Ground & Site-140 Black Rock (~2.1 km radius)
//   • 15 Individually Targetable Fortifications (with Exposed Ground Power Cores + [F] C4 Sabotage!):
//       - 3 SAM Missile Batteries (guided flare-spoofable AAMs)
//       - 7 AA Autocannon Flak Towers (anti-air + ground suppression fire)
//       - 5 Heavy 203mm Coastal Artillery Bunkers (twin-gun salvos w/ REAL splash vs ships, tanks & infantry!)
//   • 6 Patrolling AI Main Battle Tanks ("BASTION IRONCLAD MBT" — 125mm cannons + coax MGs!)
//   • 18 Tactical AI Garrison Infantry Troopers (rifle bursts + anti-armor RPGs, roadkillable & shootable!)
//   • 4 Autonomous UCAV Combat Drones + 2 Supersonic AI Interceptor Jets (air-to-air + ground strafing!)
//   • Beachhead Cover, Sandbag Bunkers, Czech Hedgehogs & 2 Field Resupply Caches ([F] Ammo/HP/Repair!)
//   • Central Glowing $5,000,000 Gold Bullion Vault (unlocks when all 15 core defenses fall!)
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

    this.installations = []; // 3 SAM + 7 AA + 5 Coastal = 15 targetable core defenses
    this.drones = [];        // 4 UCAV drones + 2 AI Interceptor jets = 6 air defenders
    this.tanks = [];         // 6 patrolling AI Main Battle Tanks
    this.troopers = [];      // 18 tactical AI garrison infantry troopers
    this.resupplyPads = [];  // 2 field ammo/armor/repair caches for assault players
    this.spotlights = [];    // 8 volumetric nighttime tracking searchlights
    this.activeShells = [];  // Coastal artillery, tank 125mm, RPG, AA flak & rifle projectiles
    this.plantedCharges = []; // Active [F] C4 sabotage charges ticking on bunkers

    this.vaultUnlocked = false;
    this.goldClaimed = false;
    this.resetTimer = 0;
    this._syncAccum = 0;
    this._smokeAccum = 0;
    this._warnedApproach = false;
    this._vaultNotified = false;
    this._resupplyCd = 0;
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
    const matSandbg = new THREE.MeshStandardMaterial({ color: 0x7a6c52, roughness: 0.95, metalness: 0.04 });
    const matSteel  = new THREE.MeshStandardMaterial({ color: 0x454e58, roughness: 0.52, metalness: 0.72 });
    const matRed    = new THREE.MeshBasicMaterial({ color: 0xff2b44 });
    const matAmber  = new THREE.MeshBasicMaterial({ color: 0xffa62b });
    const matCyan   = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
    const matGreen  = new THREE.MeshBasicMaterial({ color: 0x2de08b });
    const matCore   = new THREE.MeshBasicMaterial({ color: 0xff5a1f });
    const matChar   = new THREE.MeshStandardMaterial({ color: 0x151312, roughness: 0.96, metalness: 0.20 });
    const matGold   = new THREE.MeshStandardMaterial({ color: 0xffd13b, emissive: 0xb87400, emissiveIntensity: 0.65, roughness: 0.22, metalness: 0.92 });
    const matShield = new THREE.MeshBasicMaterial({ color: 0xff2244, transparent: true, opacity: 0.16, wireframe: false, side: THREE.DoubleSide, depthWrite: false });
    const matBeam   = new THREE.MeshBasicMaterial({ color: 0xfff4cc, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const matGoldBeacon = new THREE.MeshBasicMaterial({ color: 0xffd740, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this._matChar = matChar;
    this._matCore = matCore;

    // 1. HIGH PERIMETER CURTAIN WALLS & WATCHTOWERS (ringing the 2km island with a wide Southern Sea-Gate!)
    const wallSegs = 20;
    const wallR = 1480;
    for (let i = 0; i < wallSegs; i++) {
      const a0 = (i / wallSegs) * Math.PI * 2;
      const a1 = ((i + 1) / wallSegs) * Math.PI * 2;
      const aMid = (a0 + a1) * 0.5;
      const sinM = Math.sin(aMid), cosM = Math.cos(aMid);
      if (cosM > 0.90 && Math.abs(sinM) < 0.42) continue; // Wide Southern Amphibious Assault Beachhead Gate!

      const lx = sinM * wallR, lz = cosM * wallR;
      const gy = this._groundY(this.cx + lx, this.cz + lz);
      const segLen = 2 * wallR * Math.sin(Math.PI / wallSegs) + 18;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(segLen, 32, 16), matConc);
      wall.position.set(lx, gy + 10, lz);
      wall.rotation.y = aMid;
      this.root.add(wall);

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

    // 1B. SOUTHERN AMPHIBIOUS BEACHHEAD FORTIFICATIONS, SANDBAG COVER & TANK TRAPS!
    const geoHedgeBar = new THREE.BoxGeometry(0.45, 3.2, 0.45);
    const geoSandWall = new THREE.BoxGeometry(10.5, 1.45, 1.8);
    const geoBarrier  = new THREE.BoxGeometry(8.5, 2.2, 2.0);
    const placeHedgehog = (lx, lz, rotY = 0) => {
      const gy = this._groundY(this.cx + lx, this.cz + lz);
      const hg = new THREE.Group();
      hg.position.set(lx, gy + 1.15, lz);
      hg.rotation.y = rotY;
      const b1 = new THREE.Mesh(geoHedgeBar, matSteel); b1.rotation.set(0.62, 0, 0.55); hg.add(b1);
      const b2 = new THREE.Mesh(geoHedgeBar, matSteel); b2.rotation.set(-0.62, 0, 0.55); hg.add(b2);
      const b3 = new THREE.Mesh(geoHedgeBar, matSteel); b3.rotation.set(0, 0.62, -0.55); hg.add(b3);
      this.root.add(hg);
    };
    // Beachhead tank-trap line (wide gaps so friendly tanks & trucks can charge straight through!)
    for (let k = -5; k <= 5; k++) {
      if (Math.abs(k) <= 1) continue; // Center armor assault lane
      placeHedgehog(k * 36, 1380 + (k % 2) * 28, k * 0.45);
      placeHedgehog(k * 42, 1180 - (k % 2) * 22, k * 0.72);
    }
    // Infantry sandbag cover bunkers & concrete barriers along beachhead & mid-ring assault lanes!
    const coverSpots = [
      [-145, 1280, 0.15], [145, 1280, -0.15], [-75, 1120, 0.10], [75, 1120, -0.10],
      [-190, 960, 0.25],  [190, 960, -0.25],  [-90, 820, 0.05],  [90, 820, -0.05],
      [-260, 620, 0.35],  [260, 620, -0.35],  [0, 680, 0.0],     [0, 420, 0.0],
      [-420, 260, 0.8],   [420, 260, -0.8],   [-360, -280, 2.2], [360, -280, -2.2],
      [0, -440, Math.PI], [-650, -120, 1.4],  [650, -120, -1.4]
    ];
    for (let i = 0; i < coverSpots.length; i++) {
      const [cxC, czC, ryC] = coverSpots[i];
      const gyC = this._groundY(this.cx + cxC, this.cz + czC);
      const wall = new THREE.Mesh(i % 2 === 0 ? geoSandWall : geoBarrier, i % 2 === 0 ? matSandbg : matConc);
      wall.position.set(cxC, gyC + (i % 2 === 0 ? 0.72 : 1.1), czC);
      wall.rotation.y = ryC;
      this.root.add(wall);
    }

    // 1C. 2 FORWARD ASSAULT RESUPPLY CACHES (Southern Beachhead Cove + Mid-Plateau Bunker!)
    const addResupplyPad = (id, label, lx, lz) => {
      const gx = this.cx + lx, gz = this.cz + lz;
      const gy = this._groundY(gx, gz);
      const grp = new THREE.Group();
      grp.position.set(lx, gy, lz);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.45, 10.0), matConcDk);
      pad.position.y = 0.22; grp.add(pad);
      const crate1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 1.6), matSandbg);
      crate1.position.set(-2.2, 1.0, -1.8); grp.add(crate1);
      const crate2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 1.4), matArmor);
      crate2.position.set(2.1, 0.9, -1.6); grp.add(crate2);
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 5.2, 8), matSteel);
      beacon.position.set(0, 2.6, -3.5); grp.add(beacon);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.68, 8, 8), matGreen);
      orb.position.set(0, 5.4, -3.5); grp.add(orb);
      const ring = new THREE.Mesh(new THREE.RingGeometry(4.2, 5.1, 20), matGreen);
      ring.rotation.x = -Math.PI * 0.5; ring.position.y = 0.48; grp.add(ring);
      this.root.add(grp);
      this.resupplyPads.push({ id, label, lx, lz, gx, gy, gz, grp, orb });
    };
    addResupplyPad("resupply_beach", "BEACHHEAD AMMO & REPAIR CACHE", -125, 1340);
    addResupplyPad("resupply_mid", "CITADEL APPROACH SUPPLY DEPOT", 165, 760);

    // 2. INNER CITADEL LANDING PAD & CENTRAL GOLD VAULT PLAZA (Flat VTOL / STOL / Amphibious Extraction Zone!)
    const padY = this._groundY(this.cx, this.cz);
    const padMesh = new THREE.Mesh(new THREE.CylinderGeometry(145, 160, 6.0, 12), matConcDk);
    padMesh.position.set(0, padY - 1.8, 0);
    this.root.add(padMesh);
    const padRing = new THREE.Mesh(new THREE.RingGeometry(118, 126, 32), matAmber);
    padRing.rotation.x = -Math.PI * 0.5;
    padRing.position.set(0, padY + 1.35, 0);
    this.root.add(padRing);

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
    this.goldBeacon = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 16.5, 420, 14, 1, true), matGoldBeacon);
    this.goldBeacon.position.y = 210;
    this.goldBeacon.visible = false;
    this.goldPileGroup.add(this.goldBeacon);

    this.goldHalo = new THREE.Mesh(new THREE.RingGeometry(24, 30, 32), new THREE.MeshBasicMaterial({ color: 0xffd740, side: THREE.DoubleSide, transparent: true, opacity: 0.72 }));
    this.goldHalo.rotation.x = -Math.PI * 0.5;
    this.goldHalo.position.y = 0.25;
    this.goldPileGroup.add(this.goldHalo);
    this.vaultGroup.add(this.goldPileGroup);

    this.vaultShield = new THREE.Mesh(new THREE.SphereGeometry(29, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), matShield);
    this.vaultShield.position.y = 1.0;
    this.vaultGroup.add(this.vaultShield);
    this.root.add(this.vaultGroup);

    // Helper: Build 1 of the 15 Targetable Core Defense Installations (with Ground-Level Glowing Power Core Weakspots!)
    const coreBoxGeo = new THREE.BoxGeometry(2.8, 2.6, 1.2);
    const coreStripGeo = new THREE.BoxGeometry(2.2, 1.8, 1.35);
    const addInstallation = (id, kind, label, lx, lz, maxHp, range, fireCdMin, fireCdMax, bounty) => {
      const gx = this.cx + lx, gz = this.cz + lz;
      const gy = this._groundY(gx, gz);
      const grp = new THREE.Group();
      grp.position.set(lx, gy, lz);

      const baseR = kind === "coast" ? 14.5 : 10.8;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(kind === "coast" ? 13 : 9.5, kind === "coast" ? 16 : 12, kind === "coast" ? 9 : 7, 8), matConcDk);
      base.position.y = kind === "coast" ? 4.5 : 3.5;
      grp.add(base);

      // 3 EXPOSED GLOWING POWER CORE JUNCTION BOXES AT EYE LEVEL (Shoot with rifles/LMGs for 3.5x CRITICAL SABOTAGE DMG!)
      const coreMeshes = [];
      const weakspots = [];
      for (let c = 0; c < 3; c++) {
        const ca = (c / 3) * Math.PI * 2 + 0.4;
        const cxW = Math.sin(ca) * (baseR + 0.5);
        const czW = Math.cos(ca) * (baseR + 0.5);
        const frame = new THREE.Mesh(coreBoxGeo, matArmor);
        frame.position.set(cxW, 2.2, czW);
        frame.rotation.y = ca;
        grp.add(frame);
        const coreGlow = new THREE.Mesh(coreStripGeo, matCore);
        coreGlow.position.set(cxW, 2.2, czW);
        coreGlow.rotation.y = ca;
        grp.add(coreGlow);
        coreMeshes.push(coreGlow);
        weakspots.push({ gx: gx + cxW, gy: gy + 2.2, gz: gz + czW, rad: 3.1 });
      }

      // Low sandbag cover ring ~22m out so infantry can take cover while fighting/sabotaging the turret!
      for (let s = 0; s < 2; s++) {
        const sa = s * Math.PI + 0.8;
        const sb = new THREE.Mesh(geoSandWall, matSandbg);
        sb.position.set(Math.sin(sa) * (baseR + 12), 0.72, Math.cos(sa) * (baseR + 12));
        sb.rotation.y = sa;
        grp.add(sb);
      }

      const turret = new THREE.Group();
      turret.position.y = kind === "coast" ? 9.0 : 7.0;
      const barrelPiv = new THREE.Group();
      turret.add(barrelPiv);

      let radarDish = null;
      let statusLed = null;

      if (kind === "sam") {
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
        lx, lz, gx, gy: gy + 9.0, baseY: gy, gz,
        hp: maxHp, maxHp, dead: false,
        range, fireCdMin, fireCdMax,
        fireCd: 1.5 + Math.random() * 2.5,
        burstLeft: 0, burstCd: 0,
        salvoLeft: 0, salvoCd: 0,
        bounty,
        yaw: Math.atan2(lx, lz),
        pitch: -0.2,
        grp, turret, barrelPiv, radarDish, statusLed, coreMeshes, weakspots
      });
    };

    // EXACT 15 CORE DEFENSES (preserves all existing achievements & vault unlock!)
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.55;
      addInstallation(`sam_${i + 1}`, "sam", `BASTION SAM-${i + 1}`, Math.sin(a) * 540, Math.cos(a) * 540, 230, 2950, 11.5, 15.5, 14000);
    }
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.22;
      addInstallation(`aa_${i + 1}`, "aa", `BASTION AA-${i + 1}`, Math.sin(a) * 980, Math.cos(a) * 980, 155, 2150, 2.6, 4.2, 9500);
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.62;
      addInstallation(`coast_${i + 1}`, "coast", `COASTAL GUN-${i + 1}`, Math.sin(a) * 1480, Math.cos(a) * 1480, 270, 2650, 4.8, 7.2, 12500);
    }

    // 4. 8 NIGHTTIME VOLUMETRIC TRACKING SPOTLIGHTS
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

    // 5. AIR WING: 4 PATROLLING AI UCAV DRONES + 2 SUPERSONIC AI INTERCEPTOR FIGHTERS!
    const matDrone = new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.48, metalness: 0.68 });
    const matDroneTrim = new THREE.MeshBasicMaterial({ color: 0xff2b44 });
    const matDroneGlow = new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending });
    for (let i = 0; i < 6; i++) {
      const isJet = (i >= 4);
      const dGrp = new THREE.Group();
      if (isJet) {
        // Sleek twin-tail AI Interceptor Fighter
        const fuse = new THREE.Mesh(new THREE.ConeGeometry(1.25, 16.5, 6), matDrone);
        fuse.rotation.x = Math.PI * 0.5; dGrp.add(fuse);
        const wing = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.32, 4.4), matDrone);
        wing.position.set(0, 0, -1.6); dGrp.add(wing);
        const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.72, 3.4), matDroneTrim);
        canopy.position.set(0, 0.72, 2.4); dGrp.add(canopy);
        for (const sx of [-1.8, 1.8]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.8, 2.6), matDrone);
          fin.position.set(sx, 1.4, -6.2); fin.rotation.z = sx * -0.15; dGrp.add(fin);
          const exh = new THREE.Mesh(new THREE.ConeGeometry(0.55, 4.2, 8), matDroneGlow);
          exh.rotation.x = -Math.PI * 0.5; exh.position.set(sx * 0.52, 0, -9.8); dGrp.add(exh);
        }
      } else {
        // Stealth Flying-Wing UCAV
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
      }
      this.scene.add(dGrp);

      const orbitAng = (i / 6) * Math.PI * 2;
      const orbitR = isJet ? 1850 : (1280 + (i % 2) * 380);
      const orbitAlt = isJet ? (320 + (i - 4) * 65) : (185 + i * 34);
      this.drones.push({
        id: isJet ? `interceptor_${i - 3}` : `drone_${i + 1}`,
        label: isJet ? `AI INTERCEPTOR-${i - 3}` : `AI UCAV DRONE-${i + 1}`,
        isInterceptor: isJet,
        mesh: dGrp,
        gx: this.cx + Math.sin(orbitAng) * orbitR,
        gy: orbitAlt,
        gz: this.cz + Math.cos(orbitAng) * orbitR,
        vx: 0, vy: 0, vz: 0,
        yaw: orbitAng + Math.PI * 0.5,
        pitch: 0, roll: 0,
        orbitAng, orbitR, orbitAlt,
        orbitDir: (i % 2 === 0) ? 1 : -1,
        hp: isJet ? 150 : 105, maxHp: isJet ? 150 : 105, dead: false, respawnTimer: 0,
        gunCd: 1.5 + i * 0.4, mslCd: 10.0 + i * 2.5
      });
    }

    // 6. ARMORED DIVISION: 6 PATROLLING AI MAIN BATTLE TANKS ("BASTION IRONCLAD MBT")!
    const matTankHull = new THREE.MeshStandardMaterial({ color: 0x252c28, roughness: 0.68, metalness: 0.48 });
    const matTankTrk  = new THREE.MeshStandardMaterial({ color: 0x14171a, roughness: 0.92, metalness: 0.30 });
    const tankRoutes = [
      { cx: 0,    cz: 1080, rx: 220, rz: 140, ang: 0.2 },  // Southern Beachhead Defense Tank #1
      { cx: -260, cz: 780,  rx: 190, rz: 160, ang: 1.4 },  // West Assault Corridor Tank #2
      { cx: 280,  cz: 760,  rx: 190, rz: 160, ang: 2.8 },  // East Assault Corridor Tank #3
      { cx: -320, cz: -140, rx: 240, rz: 220, ang: 0.9 },  // Inner Citadel West Patrol Tank #4
      { cx: 340,  cz: -180, rx: 240, rz: 220, ang: 4.1 },  // Inner Citadel East Patrol Tank #5
      { cx: 0,    cz: 290,  rx: 260, rz: 150, ang: 3.1 }   // Citadel Gate Heavy Guard Tank #6
    ];
    for (let i = 0; i < tankRoutes.length; i++) {
      const tr = tankRoutes[i];
      const tGrp = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.35, 7.2), matTankHull);
      hull.position.y = 1.05; tGrp.add(hull);
      for (const sx of [-1.95, 1.95]) {
        const trk = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.05, 7.6), matTankTrk);
        trk.position.set(sx, 0.55, 0); tGrp.add(trk);
      }
      // Glowing rear engine / fuel drum weakspot (infantry gunfire from behind deals 2.5x CRIT!)
      const fuelDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.8, 8), matCore);
      fuelDrum.rotation.z = Math.PI * 0.5; fuelDrum.position.set(0, 1.45, -3.75); tGrp.add(fuelDrum);

      const tTurret = new THREE.Group();
      tTurret.position.set(0, 1.85, 0.25);
      const tHead = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.05, 3.6), matArmor);
      tHead.position.y = 0.52; tTurret.add(tHead);
      const tVisor = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.28, 0.35), matRed);
      tVisor.position.set(0, 0.85, 1.82); tTurret.add(tVisor);
      const tGun = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 5.8, 8), matGun);
      tGun.rotation.x = Math.PI * 0.5; tGun.position.set(0, 0.56, 4.2); tTurret.add(tGun);
      tGrp.add(tTurret);
      this.scene.add(tGrp);

      const gx = this.cx + tr.cx + Math.cos(tr.ang) * tr.rx;
      const gz = this.cz + tr.cz + Math.sin(tr.ang) * tr.rz;
      const gy = this._groundY(gx, gz);
      this.tanks.push({
        id: `tank_${i + 1}`,
        label: `IRONCLAD MBT-${i + 1}`,
        mesh: tGrp, turret: tTurret, visor: tVisor, fuelDrum,
        route: tr, phase: tr.ang, dir: (i % 2 === 0 ? 1 : -1),
        gx, gy, gz, vx: 0, vz: 0,
        yaw: 0, turretYaw: 0,
        hp: 240, maxHp: 240, dead: false, respawnTimer: 0,
        cannonCd: 2.5 + i * 0.6, mgCd: 1.2 + i * 0.3, mgBurst: 0, mgBurstCd: 0
      });
    }

    // 7. INFANTRY GARRISON: 18 AI CYBER-TROOPERS (Guarding Beachhead, Coastal Bunkers, Mid-Ring & Citadel!)
    const matTroopBody = new THREE.MeshStandardMaterial({ color: 0x1d232b, roughness: 0.72, metalness: 0.45 });
    const matTroopHelm = new THREE.MeshStandardMaterial({ color: 0x14181e, roughness: 0.52, metalness: 0.65 });
    const troopSpawns = [
      // Beachhead defense squad (6)
      [-135, 1265, false], [-55, 1240, true], [55, 1245, false], [135, 1270, false], [-80, 1110, false], [85, 1115, true],
      // Mid-plateau & cover squad (6)
      [-185, 950, false], [185, 950, true], [-95, 810, false], [95, 810, false], [-245, 610, true], [245, 610, false],
      // Inner Citadel elite guard squad (6)
      [0, 410, false], [-170, 210, true], [170, 210, false], [-140, -180, false], [140, -180, true], [0, -240, false]
    ];
    for (let i = 0; i < troopSpawns.length; i++) {
      const [lx, lz, hasRpg] = troopSpawns[i];
      const grp = new THREE.Group();
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.38), matTroopBody);
      torso.position.y = 1.15; grp.add(torso);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.44), matTroopHelm);
      head.position.y = 1.78; grp.add(head);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.10), hasRpg ? matAmber : matRed);
      visor.position.set(0, 1.80, 0.22); grp.add(visor);
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.76, 0.24), matTroopHelm);
      legL.position.set(-0.16, 0.38, 0); grp.add(legL);
      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.76, 0.24), matTroopHelm);
      legR.position.set(0.16, 0.38, 0); grp.add(legR);
      const gun = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, hasRpg ? 1.55 : 0.95), matGun);
      gun.position.set(0.34, 1.24, 0.48); grp.add(gun);
      if (hasRpg) {
        const warhead = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 6), matAmber);
        warhead.rotation.x = Math.PI * 0.5; warhead.position.set(0.34, 1.24, 1.32); grp.add(warhead);
      }
      this.scene.add(grp);

      const gx = this.cx + lx, gz = this.cz + lz;
      const gy = this._groundY(gx, gz);
      this.troopers.push({
        id: `troop_${i + 1}`,
        label: hasRpg ? `BASTION RPG-TROOPER-${i + 1}` : `BASTION TROOPER-${i + 1}`,
        hasRpg,
        mesh: grp, legL, legR,
        homeX: gx, homeZ: gz,
        gx, gy, gz,
        yaw: 0, walkPhase: Math.random() * 6.28,
        hp: hasRpg ? 65 : 50, maxHp: hasRpg ? 65 : 50,
        dead: false, respawnTimer: 0,
        fireCd: 1.0 + Math.random() * 1.5,
        burstLeft: 0, burstCd: 0,
        rpgCd: 6.5 + Math.random() * 4.5,
        strafeDir: (i % 2 === 0 ? 1 : -1),
        strafeTimer: 2.0 + Math.random() * 2.5
      });
    }
  }

  getAliveDefenseCount() {
    let c = 0;
    for (let i = 0; i < this.installations.length; i++) if (!this.installations[i].dead) c++;
    return c;
  }

  getAliveTankCount() {
    let c = 0;
    for (let i = 0; i < this.tanks.length; i++) if (!this.tanks[i].dead) c++;
    return c;
  }

  getAliveTroopCount() {
    let c = 0;
    for (let i = 0; i < this.troopers.length; i++) if (!this.troopers[i].dead) c++;
    return c;
  }

  getAliveAirCount() {
    let c = 0;
    for (let i = 0; i < this.drones.length; i++) if (!this.drones[i].dead) c++;
    return c;
  }

  // Register every living installation, AI tank, and AI aircraft on Plane / MANPADS / ATGM Radar!
  appendRadarTargets(out, originX, originY, originZ, maxRange, airOnly = false, passSector = null) {
    if (!airOnly) {
      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (inst.dead) continue;
        const d = Math.hypot(inst.gx - originX, inst.gy - originY, inst.gz - originZ);
        if (d <= Math.max(maxRange, 5200) && (!passSector || passSector(inst.gx, inst.gz))) {
          out.push({
            id: "fort:" + inst.id, kind: "GND", source: "fortress_inst",
            name: inst.label, gx: inst.gx, gy: inst.gy + 3.0, gz: inst.gz,
            vx: 0, vy: 0, vz: 0, dist: d, hp: inst.hp, maxHp: inst.maxHp, ref: inst
          });
        }
      }
      for (let i = 0; i < this.tanks.length; i++) {
        const tk = this.tanks[i];
        if (tk.dead) continue;
        const d = Math.hypot(tk.gx - originX, tk.gy - originY, tk.gz - originZ);
        if (d <= Math.max(maxRange, 4200) && (!passSector || passSector(tk.gx, tk.gz))) {
          out.push({
            id: "fort:" + tk.id, kind: "GND", source: "fortress_tank",
            name: tk.label, gx: tk.gx, gy: tk.gy + 1.8, gz: tk.gz,
            vx: tk.vx || 0, vy: 0, vz: tk.vz || 0, dist: d, hp: tk.hp, maxHp: tk.maxHp, ref: tk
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
          id: "fort:" + dr.id, kind: "AIR", source: "fortress_drone",
          name: dr.label, gx: dr.gx, gy: dr.gy, gz: dr.gz,
          vx: dr.vx || 0, vy: dr.vy || 0, vz: dr.vz || 0,
          dist: d, hp: dr.hp, maxHp: dr.maxHp, ref: dr
        });
      }
    }
  }

  // Direct Ray Hit Check (for Aircraft Cannons, Tank Cannons, Autocannons, Shilka, AND Handheld Infantry Guns!)
  checkProjectileHit(ox, oy, oz, dx, dy, dz, maxDist, dmg, calMm, game) {
    const isSmallArms = (calMm || 0) < 15;
    let bestT = maxDist, best = null;

    // 1. Installations (including Ground-Level Glowing Power Core Weakspots for 3.5x Infantry Gunfire Crits!)
    for (let i = 0; i < this.installations.length; i++) {
      const inst = this.installations[i];
      if (inst.dead) continue;
      // Check exposed glowing Power Core weakspots first (huge infantry sabotage multiplier!)
      if (inst.weakspots) {
        for (let w = 0; w < inst.weakspots.length; w++) {
          const ws = inst.weakspots[w];
          const vx = ws.gx - ox, vy = ws.gy - oy, vz = ws.gz - oz;
          const proj = vx * dx + vy * dy + vz * dz;
          if (proj < 0.8 || proj > bestT) continue;
          const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
          if (px * px + py * py + pz * pz <= ws.rad * ws.rad) {
            bestT = proj;
            best = {
              kind: "inst", obj: inst, t: proj, crit: true,
              dmgMult: isSmallArms ? 3.5 : 1.65,
              x: ox + dx * proj, y: oy + dy * proj, z: oz + dz * proj
            };
          }
        }
      }
      // Main armored turret / bunker cylinder hitbox
      const vx = inst.gx - ox, vy = (inst.gy - 1.5) - oy, vz = inst.gz - oz;
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj < 1.2 || proj > bestT) continue;
      const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
      const rad = inst.kind === "coast" ? 14.5 : 11.2;
      if (px * px + py * py + pz * pz <= rad * rad) {
        bestT = proj;
        best = {
          kind: "inst", obj: inst, t: proj, crit: false,
          dmgMult: isSmallArms ? 0.65 : 1.0,
          x: ox + dx * proj, y: oy + dy * proj, z: oz + dz * proj
        };
      }
    }

    // 2. Patrolling AI Main Battle Tanks (rear engine deck weakspot takes 2.5x crit from rifles!)
    for (let i = 0; i < this.tanks.length; i++) {
      const tk = this.tanks[i];
      if (tk.dead) continue;
      const vx = tk.gx - ox, vy = (tk.gy + 1.5) - oy, vz = tk.gz - oz;
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj < 1.0 || proj > bestT) continue;
      const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
      const rad = isSmallArms ? 3.6 : 4.6;
      if (px * px + py * py + pz * pz <= rad * rad) {
        // Check if bullet struck from rear arc (engine deck weakspot!)
        const fX = Math.sin(tk.yaw), fZ = Math.cos(tk.yaw);
        const fromRear = (dx * fX + dz * fZ) > 0.35;
        bestT = proj;
        best = {
          kind: "tank", obj: tk, t: proj, crit: isSmallArms && fromRear,
          dmgMult: isSmallArms ? (fromRear ? 2.4 : 0.45) : 1.0,
          x: ox + dx * proj, y: oy + dy * proj, z: oz + dz * proj
        };
      }
    }

    // 3. AI Garrison Infantry Troopers (headshots deal 2.5x instant kill!)
    for (let i = 0; i < this.troopers.length; i++) {
      const tr = this.troopers[i];
      if (tr.dead) continue;
      const vx = tr.gx - ox, vy = (tr.gy + 1.15) - oy, vz = tr.gz - oz;
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj < 0.6 || proj > bestT) continue;
      const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
      const rad = isSmallArms ? 1.15 : 2.1;
      if (px * px + py * py + pz * pz <= rad * rad) {
        const hitY = oy + dy * proj;
        const isHead = (hitY > tr.gy + 1.52);
        bestT = proj;
        best = {
          kind: "troop", obj: tr, t: proj, crit: isHead,
          dmgMult: isHead ? 2.5 : 1.15,
          x: ox + dx * proj, y: hitY, z: oz + dz * proj
        };
      }
    }

    // 4. Patrolling AI UCAV Drones & Interceptors
    for (let i = 0; i < this.drones.length; i++) {
      const dr = this.drones[i];
      if (dr.dead) continue;
      const vx = dr.gx - ox, vy = dr.gy - oy, vz = dr.gz - oz;
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj < 2 || proj > bestT) continue;
      const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
      const rad = dr.isInterceptor ? 12.0 : 10.5;
      if (px * px + py * py + pz * pz <= rad * rad) {
        bestT = proj;
        best = { kind: "drone", obj: dr, t: proj, crit: false, dmgMult: 1.0, x: ox + dx * proj, y: oy + dy * proj, z: oz + dz * proj };
      }
    }

    if (!best) return null;
    const finalDmg = Math.max(4, dmg * (best.dmgMult || 1.0));
    this.damageTarget(best.obj.id, finalDmg, game, false, best.crit);
    if (game && game.particles) {
      if (best.crit && best.kind === "inst") {
        // Electric blue/amber sparks when shooting exposed turret power cores!
        for (let k = 0; k < 6; k++) {
          game.particles.emitRGB(best.x, best.y, best.z, (Math.random() - 0.5) * 14, 3 + Math.random() * 8, (Math.random() - 0.5) * 14, 0.25, 0.88, 1.0, 0.55, -9.0, 0.85);
        }
      } else {
        game.particles.emitCrashBurst(best.x, best.y, best.z, calMm >= 100 ? 2.8 : (isSmallArms ? 0.55 : 1.3), "rock", game.weather ? game.weather.weather : "clear");
      }
    }
    return best;
  }

  // Splash Explosion Check (for AGMs, ATGMs, AAMs, Tank HE, Grad 122mm Rockets, C4!)
  applyExplosionAt(gx, gy, gz, radius, dmg, game) {
    let anyHit = false;
    for (let i = 0; i < this.installations.length; i++) {
      const inst = this.installations[i];
      if (inst.dead) continue;
      const d = Math.hypot(inst.gx - gx, inst.gy - gy, inst.gz - gz);
      if (d <= radius + 12.5) {
        this.damageTarget(inst.id, dmg * Math.max(0.45, 1.0 - d / (radius + 15.0)), game, false);
        anyHit = true;
      }
    }
    for (let i = 0; i < this.tanks.length; i++) {
      const tk = this.tanks[i];
      if (tk.dead) continue;
      const d = Math.hypot(tk.gx - gx, (tk.gy + 1.5) - gy, tk.gz - gz);
      if (d <= radius + 6.5) {
        this.damageTarget(tk.id, dmg * Math.max(0.45, 1.0 - d / (radius + 9.0)), game, false);
        anyHit = true;
      }
    }
    for (let i = 0; i < this.troopers.length; i++) {
      const tr = this.troopers[i];
      if (tr.dead) continue;
      const d = Math.hypot(tr.gx - gx, (tr.gy + 1.0) - gy, tr.gz - gz);
      if (d <= radius + 4.5) {
        this.damageTarget(tr.id, dmg * 1.4, game, false);
        anyHit = true;
      }
    }
    for (let i = 0; i < this.drones.length; i++) {
      const dr = this.drones[i];
      if (dr.dead) continue;
      const d = Math.hypot(dr.gx - gx, dr.gy - gy, dr.gz - gz);
      if (d <= radius + 13.5) {
        this.damageTarget(dr.id, dmg, game, false);
        anyHit = true;
      }
    }
    return anyHit;
  }

  _findTargetById(targetId) {
    let t = this.installations.find((x) => x.id === targetId);
    if (t) return { target: t, kind: "inst" };
    t = this.drones.find((x) => x.id === targetId);
    if (t) return { target: t, kind: "drone" };
    t = this.tanks.find((x) => x.id === targetId);
    if (t) return { target: t, kind: "tank" };
    t = this.troopers.find((x) => x.id === targetId);
    if (t) return { target: t, kind: "troop" };
    return null;
  }

  damageTarget(targetId, dmg, game, fromRemote = false, isCrit = false) {
    const found = this._findTargetById(targetId);
    if (!found || !found.target || found.target.dead) return false;
    const { target, kind } = found;

    const isAuth = !game || !game.network || game.network.mode === "offline" || game.network.isHost;
    if (!fromRemote && game && game.network && game.network.mode !== "offline" && !isAuth) {
      game.network.send({ type: "fortress_hit", targetId, dmg: Math.round(dmg) });
    }

    target.hp = Math.max(0, target.hp - dmg);
    const killed = (target.hp <= 0);

    if (!fromRemote && game && game.showCombatHitmarker) {
      const critPrefix = isCrit ? "⚡ CRIT " : "";
      game.showCombatHitmarker(
        killed ? "kill" : (isCrit ? "crit" : "pen"),
        killed ? `DESTROYED ${target.label}!` : `${critPrefix}${target.label} (${Math.round(target.hp)} HP)`
      );
    }

    if (killed) {
      this._markDestroyed(target, kind, game, !fromRemote);
    }
    return true;
  }

  _markDestroyed(target, kindOrIsDrone, game, grantReward = true) {
    const kind = (kindOrIsDrone === true) ? "drone" : (kindOrIsDrone === false ? "inst" : kindOrIsDrone);
    if (target.dead) return;
    target.dead = true;
    target.hp = 0;

    if (kind === "drone") {
      target.mesh.visible = false;
      target.respawnTimer = target.isInterceptor ? 55.0 : 42.0;
      if (game && game.planes && game.planes._spawnPlaneExplosionDebris) {
        game.planes._spawnPlaneExplosionDebris(target.gx, target.gy, target.gz, target.vx, target.vy, target.vz, "#181c22", "#ff2b44", game);
      }
      if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.8);
      if (grantReward && game) {
        const cash = target.isInterceptor ? 18000 : 12000;
        game.money = (game.money || 0) + cash;
        if (game.progression) {
          game.progression.addXp(target.isInterceptor ? 450 : 320, `Shot down ${target.label}`);
          game.progression.unlock("fortress_drone");
        }
        if (game.ui) game.ui.toast(`💥 ${target.label} SHOT DOWN! +$${cash.toLocaleString()}!`);
      }
    } else if (kind === "tank") {
      target.mesh.visible = false;
      target.respawnTimer = 68.0;
      if (game && game.particles) {
        game.particles.emitCrashBurst(target.gx, target.gy + 2.2, target.gz, 5.2, "rock", game.weather ? game.weather.weather : "clear");
        for (let k = 0; k < 10; k++) {
          game.particles.emitRGB(target.gx, target.gy + 2.5, target.gz, (Math.random() - 0.5) * 14, 10 + Math.random() * 14, (Math.random() - 0.5) * 14, 1.0, 0.52, 0.12, 1.8, -9.8, 1.8);
        }
      }
      if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.0);
      if (grantReward && game) {
        game.money = (game.money || 0) + 18000;
        if (game.progression) game.progression.addXp(450, `Destroyed ${target.label}`);
        if (game.ui) game.ui.toast(`💥 ${target.label} AMMO-RACKED! +$18,000 & +450 XP!`);
      }
    } else if (kind === "troop") {
      target.mesh.visible = false;
      target.respawnTimer = 48.0;
      if (game && game.particles) {
        game.particles.emitCrashBurst(target.gx, target.gy + 1.0, target.gz, 0.9, "rock", game.weather ? game.weather.weather : "clear");
      }
      if (grantReward && game) {
        game.money = (game.money || 0) + 2500;
        if (game.progression) game.progression.addXp(90, `Eliminated ${target.label}`);
      }
    } else {
      // Core Defense Installation destroyed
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
      if (target.coreMeshes) {
        for (let c = 0; c < target.coreMeshes.length; c++) target.coreMeshes[c].visible = false;
      }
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
          game.ui.toast(`💥 ${target.label} DESTROYED! +$${(target.bounty || 10000).toLocaleString()} • ${rem}/15 Core Defenses Left!`);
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
    this.resetTimer = 900.0;
    if (this.vaultShield) this.vaultShield.visible = false;
    if (this.goldBeacon) this.goldBeacon.visible = true;
    // Remaining AI air, tanks, and troopers lose command link and self-destruct!
    for (let i = 0; i < this.drones.length; i++) if (!this.drones[i].dead) this._markDestroyed(this.drones[i], "drone", game, false);
    for (let i = 0; i < this.tanks.length; i++) if (!this.tanks[i].dead) this._markDestroyed(this.tanks[i], "tank", game, false);
    for (let i = 0; i < this.troopers.length; i++) if (!this.troopers[i].dead) this._markDestroyed(this.troopers[i], "troop", game, false);
    if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.3);
    if (game && game.progression) game.progression.unlock("fortress_clear");
    if (game && game.ui && !this._vaultNotified) {
      this._vaultNotified = true;
      game.ui.toast("🏆 BASTION-140 CONQUERED! ALL 15 DEFENSES & GARRISON NEUTRALIZED! Extract $5,000,000 at the Central Vault before reboot (15:00)!", false);
    }
  }

  getRebuildTimeString() {
    const s = Math.max(0, Math.ceil(this.resetTimer || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  // Context prompt for Gold Vault, Infantry [F] Sabotage Charge, Field Resupply Cache & Live Warzone Counter!
  getVaultPrompt(px, py, pz) {
    const dCenter = Math.hypot(px - this.cx, pz - this.cz);
    if (dCenter > 2500) return null;

    // 1. Central Vault Prompt (<48m)
    if (dCenter <= 48) {
      if (this.goldClaimed) {
        return { canClaim: false, label: `🏆 BASTION-140 VAULT EXTRACTED! AI Fortress rebuilds in ${this.getRebuildTimeString()}` };
      }
      if (!this.vaultUnlocked) {
        const rem = this.getAliveDefenseCount();
        return { canClaim: false, label: `🔒 VAULT SHIELD LOCKED — Destroy all ${rem}/15 Fortress Defenses to unlock $5,000,000 Gold!` };
      }
      return { canClaim: true, label: `🏆 PRESS [F] TO EXTRACT $5,000,000 GOLD BULLION! (AI Rebuild: ${this.getRebuildTimeString()})` };
    }

    // 2. Infantry Sabotage Charge Prompt (<24m from any live SAM/AA/Coastal Gun!)
    for (let i = 0; i < this.installations.length; i++) {
      const inst = this.installations[i];
      if (inst.dead) continue;
      const dI = Math.hypot(px - inst.gx, pz - inst.gz);
      if (dI < 25) {
        const hasC4 = this.plantedCharges.some((c) => c.inst === inst);
        if (hasC4) {
          return { canClaim: false, label: `💣 C4 ARMED ON ${inst.label} — CLEAR THE BLAST ZONE!!` };
        }
        return { canClaim: true, label: `💣 [ON FOOT] PRESS [F] TO PLANT C4 ON ${inst.label} (OR SHOOT GLOWING POWER CORES!)` };
      }
    }

    // 3. Field Resupply Cache Prompt (<16m)
    for (let i = 0; i < this.resupplyPads.length; i++) {
      const rp = this.resupplyPads[i];
      if (Math.hypot(px - rp.gx, pz - rp.gz) < 16) {
        if (this._resupplyCd > 0) {
          return { canClaim: false, label: `🎒 ${rp.label} RECHARGING (${Math.ceil(this._resupplyCd)}s)` };
        }
        return { canClaim: true, label: `🎒 PRESS [F] FOR FIELD RESUPPLY (FULL AMMO + 100% HP/ARMOR + REPAIR)` };
      }
    }

    // 4. Live Warzone Garrison Counter while battling inside Bastion-140!
    if (!this.vaultUnlocked && dCenter < 2250) {
      return {
        canClaim: false,
        label: `⚔ BASTION-140 WARZONE: DEF ${this.getAliveDefenseCount()}/15 • TANKS ${this.getAliveTankCount()}/6 • AIR ${this.getAliveAirCount()}/6 • TROOPS ${this.getAliveTroopCount()}/18`
      };
    }
    return null;
  }

  // Unified [F] Interact for Bastion-140: Gold Vault + On-Foot C4 Sabotage + Field Resupply!
  tryClaimGoldVault(game) {
    if (!game) return false;
    const ap = game.planes && game.planes.activePlane;
    const ab = game.boats && game.boats.activeBoat;
    const px = ap ? ap.gx : (ab ? ab.gx : (game.onFoot ? game.playerFoot.x : game.vehicle.pos.x));
    const pz = ap ? ap.gz : (ab ? ab.gz : (game.onFoot ? game.playerFoot.z : game.vehicle.pos.z));

    // A. On-Foot C4 Sabotage Charge on any live SAM, AA, or Coastal Gun (<25m)!
    if (game.onFoot && !ap && !ab) {
      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (inst.dead) continue;
        if (Math.hypot(px - inst.gx, pz - inst.gz) < 25) {
          if (this.plantedCharges.some((c) => c.inst === inst)) {
            if (game.ui) game.ui.toast(`💣 C4 already ticking on ${inst.label} — RUN!`, true);
            return true;
          }
          const c4Mesh = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.38, 0.50), new THREE.MeshBasicMaterial({ color: 0xff2b44 }));
          const angToP = Math.atan2(px - inst.gx, pz - inst.gz);
          const bx = inst.gx + Math.sin(angToP) * (inst.kind === "coast" ? 14.8 : 11.2);
          const bz = inst.gz + Math.cos(angToP) * (inst.kind === "coast" ? 14.8 : 11.2);
          const by = (inst.baseY !== undefined ? inst.baseY : this._groundY(bx, bz)) + 1.8;
          this.world.toLocal(bx, by, bz, c4Mesh.position);
          this.scene.add(c4Mesh);
          this.plantedCharges.push({ inst, gx: bx, gy: by, gz: bz, timer: 4.0, beepCd: 0, mesh: c4Mesh });
          if (game.audio && game.audio.playStallBeep) game.audio.playStallBeep();
          if (game.ui) game.ui.toast(`💣 C4 SABOTAGE CHARGE PLANTED ON ${inst.label}! DETONATING IN 4 SECONDS — MOVE BACK!`, true);
          return true;
        }
      }
    }

    // B. Battlefield Forward Resupply Cache (<16m, on foot OR in vehicle!)
    if (!ap && !ab) {
      for (let i = 0; i < this.resupplyPads.length; i++) {
        const rp = this.resupplyPads[i];
        if (Math.hypot(px - rp.gx, pz - rp.gz) < 16) {
          if (this._resupplyCd > 0) {
            if (game.ui) game.ui.toast(`🎒 Supply crate recharging (${Math.ceil(this._resupplyCd)}s)...`);
            return true;
          }
          this._resupplyCd = 25.0;
          game.playerHp = 100;
          game.playerArmor = 100;
          if (game.ownedWeapons && KK.WEAPONS) {
            for (const wid in game.ownedWeapons) {
              const ws = KK.WEAPONS[wid];
              const ow = game.ownedWeapons[wid];
              if (ws && ow) {
                ow.mag = ws.magSize || ow.mag;
                ow.reserve = Math.max(ow.reserve || 0, (ws.magSize || 30) * 5);
              }
            }
          }
          if (game.vehicle && game.vehicle.vState) {
            const vs = game.vehicle.vState;
            if (vs.health) { vs.health.body = 100; vs.health.glass = 100; }
            if (vs.parts) { for (const k in vs.parts) if (vs.parts[k] && typeof vs.parts[k].hp === "number") vs.parts[k].hp = 100; }
            if (typeof vs.t72HeAmmo === "number") vs.t72HeAmmo = Math.max(vs.t72HeAmmo, 16);
            if (typeof vs.t72ApAmmo === "number") vs.t72ApAmmo = Math.max(vs.t72ApAmmo, 16);
            if (typeof vs.p140ApAmmo === "number") vs.p140ApAmmo = Math.max(vs.p140ApAmmo, 18);
            if (typeof vs.p140HeshAmmo === "number") vs.p140HeshAmmo = Math.max(vs.p140HeshAmmo, 14);
            if (typeof vs.btrAmmo === "number") vs.btrAmmo = Math.max(vs.btrAmmo, 120);
            if (typeof vs.gradRockets === "number") vs.gradRockets = Math.max(vs.gradRockets, 40);
          }
          if (game.audio && game.audio.playCashRegister) game.audio.playCashRegister();
          if (game.ui) game.ui.toast("🎒 FIELD RESUPPLY COMPLETE! Full Ammo, 100% HP/Armor & Vehicle Patched!");
          return true;
        }
      }
    }

    // C. Central Gold Vault Claim (<52m)
    if (Math.hypot(px - this.cx, pz - this.cz) > 52) return false;
    if (this.goldClaimed) {
      if (game.ui) game.ui.toast("Vault already extracted! Wait for Bastion-140 AI reboot to raid again.");
      return true;
    }
    if (!this.vaultUnlocked) {
      const rem = this.getAliveDefenseCount();
      if (game.ui) game.ui.toast(`🔒 AI SHIELD ACTIVE! Destroy remaining ${rem}/15 core defenses first!`, true);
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
    if (this.resetTimer <= 0) this.resetTimer = 900.0;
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
      if (inst.coreMeshes) {
        for (let c = 0; c < inst.coreMeshes.length; c++) inst.coreMeshes[c].visible = true;
      }
    }
    for (const dr of this.drones) { dr.dead = false; dr.hp = dr.maxHp; dr.respawnTimer = 0; }
    for (const tk of this.tanks)  { tk.dead = false; tk.hp = tk.maxHp; tk.respawnTimer = 0; }
    for (const tr of this.troopers) {
      tr.dead = false; tr.hp = tr.maxHp; tr.respawnTimer = 0;
      tr.gx = tr.homeX; tr.gz = tr.homeZ; tr.gy = this._groundY(tr.gx, tr.gz);
    }
    if (game && game.ui) {
      game.ui.toast("☠ BASTION-140 ROGUE AI REBUILT ALL 15 DEFENSES, ARMOR & INFANTRY GARRISON!", true);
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
      ])),
      tk: this.tanks.map((t) => (t.dead ? null : [
        Math.round(t.gx), Math.round(t.gz), +t.yaw.toFixed(2), +t.turretYaw.toFixed(2), Math.round(t.hp)
      ])),
      tr: this.troopers.map((s) => (s.dead ? 0 : Math.round(s.hp)))
    };
  }

  applySyncState(data, game) {
    if (!data) return;
    if (typeof data.rt === "number") this.resetTimer = data.rt;
    if (Array.isArray(data.inst)) {
      for (let i = 0; i < Math.min(data.inst.length, this.installations.length); i++) {
        const hpVal = data.inst[i];
        const inst = this.installations[i];
        if (hpVal <= 0 && !inst.dead) this._markDestroyed(inst, "inst", game, false);
        else if (hpVal > 0 && inst.dead) {
          inst.dead = false; inst.hp = hpVal;
          if (inst.turret) {
            inst.turret.rotation.set(0, inst.yaw, 0);
            inst.turret.traverse((o) => { if (o.isMesh && o.userData._origMat) o.material = o.userData._origMat; });
          }
          if (inst.statusLed) inst.statusLed.visible = true;
          if (inst.coreMeshes) for (let c = 0; c < inst.coreMeshes.length; c++) inst.coreMeshes[c].visible = true;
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
          if (!dr.dead) this._markDestroyed(dr, "drone", game, false);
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
    if (Array.isArray(data.tk)) {
      for (let i = 0; i < Math.min(data.tk.length, this.tanks.length); i++) {
        const row = data.tk[i];
        const tk = this.tanks[i];
        if (!row) {
          if (!tk.dead) this._markDestroyed(tk, "tank", game, false);
        } else {
          tk.dead = false;
          tk.gx += (row[0] - tk.gx) * 0.35;
          tk.gz += (row[1] - tk.gz) * 0.35;
          tk.gy = this._groundY(tk.gx, tk.gz);
          tk.yaw = row[2];
          tk.turretYaw = row[3];
          tk.hp = row[4];
        }
      }
    }
    if (Array.isArray(data.tr)) {
      for (let i = 0; i < Math.min(data.tr.length, this.troopers.length); i++) {
        const hpV = data.tr[i];
        const tr = this.troopers[i];
        if (hpV <= 0 && !tr.dead) this._markDestroyed(tr, "troop", game, false);
        else if (hpV > 0) { tr.dead = false; tr.hp = hpV; }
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

  // Spawn coastal artillery / tank 125mm / RPG / AA flak / trooper bullet (POOLED shared GPU assets!)
  _fireFortressShell(ox, oy, oz, vx, vy, vz, kind, game, srcLabel = "BASTION-140") {
    if (this.activeShells.length >= 96) return;
    if (!this._geoShellCoast) {
      this._geoShellCoast  = new THREE.SphereGeometry(0.92, 6, 6);
      this._geoShellTank   = new THREE.SphereGeometry(0.55, 6, 6);
      this._geoShellAA     = new THREE.SphereGeometry(0.42, 6, 6);
      this._geoShellBullet = new THREE.SphereGeometry(0.20, 5, 5);
      this._matShellCoast  = new THREE.MeshBasicMaterial({ color: 0xff9f1c });
      this._matShellTank   = new THREE.MeshBasicMaterial({ color: 0xffc83d });
      this._matShellAA     = new THREE.MeshBasicMaterial({ color: 0xff4d3b });
      this._matShellBullet = new THREE.MeshBasicMaterial({ color: 0xff3b5c });
    }
    const isHeavy = (kind === "coast" || kind === "tank" || kind === "rpg");
    const col = kind === "coast" ? 0xff9f1c : (kind === "tank" || kind === "rpg" ? 0xffc83d : (kind === "bullet" ? 0xff3b5c : 0xff4d3b));
    const geo = kind === "coast" ? this._geoShellCoast : (kind === "tank" || kind === "rpg" ? this._geoShellTank : (kind === "bullet" ? this._geoShellBullet : this._geoShellAA));
    const mat = kind === "coast" ? this._matShellCoast : (kind === "tank" || kind === "rpg" ? this._matShellTank : (kind === "bullet" ? this._matShellBullet : this._matShellAA));
    const mesh = new THREE.Mesh(geo, mat);
    this.world.toLocal(ox, oy, oz, mesh.position);
    this.scene.add(mesh);
    this.activeShells.push({
      mesh, kind, srcLabel, gx: ox, gy: oy, gz: oz, ox, oy, oz, vx, vy, vz,
      life: kind === "coast" ? 8.0 : (kind === "tank" || kind === "rpg" ? 5.2 : (kind === "bullet" ? 1.4 : 3.2))
    });
    if (game && game._spawnTracerBeam) {
      const tLen = isHeavy ? 34 : (kind === "bullet" ? 16 : 24);
      const spd = Math.hypot(vx, vy, vz) || 1;
      game._spawnTracerBeam(ox, oy, oz, ox + (vx / spd) * tLen, oy + (vy / spd) * tLen, oz + (vz / spd) * tLen, col, isHeavy ? 0.14 : (kind === "bullet" ? 0.045 : 0.08));
    }
  }

  // Real Explosive Blast Splash (Damages Infantry, Cars, Tanks, Boats & Low Planes!)
  _applyBlastDamage(hx, hy, hz, kind, srcLabel, game, ap, ab, seaL) {
    const isCoast = (kind === "coast");
    const isTank  = (kind === "tank");
    const isRpg   = (kind === "rpg");
    const blastR  = isCoast ? 32.0 : (isTank ? 20.0 : (isRpg ? 14.0 : 8.0));
    const calMm   = isCoast ? 155 : (isTank ? 125 : (isRpg ? 85 : 37));
    const isWater = (hy <= seaL + 1.2);

    // Visual explosion + terrain crater + booming audio!
    if (game.particles) {
      if (isWater && (isCoast || isTank)) {
        for (let k = 0; k < (isCoast ? 12 : 7); k++) {
          game.particles.emitRGB(hx + (Math.random() - 0.5) * 4, seaL + 1.2, hz + (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 9, 14 + Math.random() * 20, (Math.random() - 0.5) * 9, 0.86, 0.96, 1.0, 3.2, -9.5, 2.2);
        }
      } else {
        game.particles.emitCrashBurst(hx, hy + 0.6, hz, isCoast ? 4.6 : (isTank ? 3.2 : 2.1), "rock", game.weather ? game.weather.weather : "clear");
      }
    }
    if (!isWater && (isCoast || isTank) && game.world && game.world.addCrater) {
      game.world.addCrater(hx, hz, isCoast ? 6.2 : 4.2, isCoast ? 1.6 : 1.05);
    }

    const pxL = ap ? ap.gx : (ab ? ab.gx : (game.onFoot ? game.playerFoot.x : game.vehicle.pos.x));
    const pyL = ap ? ap.gy : (ab ? ab.gy + 2.5 : (game.onFoot ? game.playerFoot.y + 1.1 : game.vehicle.pos.y + 1.4));
    const pzL = ap ? ap.gz : (ab ? ab.gz : (game.onFoot ? game.playerFoot.z : game.vehicle.pos.z));
    const dPlayer = Math.hypot(hx - pxL, hy - pyL, hz - pzL);

    if (dPlayer < 900 && game.audio && game.audio.playArtilleryExplosion && (isCoast || isTank || isRpg)) {
      game.audio.playArtilleryExplosion(Math.max(0.18, (1.0 - dPlayer / 900) * (isCoast ? 1.2 : 0.95)));
    }
    if (dPlayer < blastR * 3.0) {
      game.cameraShake = Math.max(game.cameraShake || 0, Math.pow(Math.max(0, 1.0 - dPlayer / (blastR * 3.0)), 1.2) * (isCoast ? 1.25 : 0.85));
    }

    // 1. DAMAGE ON-FOOT INFANTRY PLAYER (Real HP + Armor + Knockback + Shellshock!)
    if (game.onFoot && !ap && !ab && dPlayer < blastR) {
      const falloff = Math.pow(1.0 - dPlayer / blastR, 1.15);
      const maxDmg = isCoast ? 78 : (isTank ? 62 : (isRpg ? 52 : 20));
      const dealt = Math.max(8, Math.round(maxDmg * falloff));
      const ang = Math.atan2(pxL - hx, pzL - hz);
      const knock = { x: Math.sin(ang) * (8 + 14 * falloff), y: 3.5 + 6.5 * falloff, z: Math.cos(ang) * (8 + 14 * falloff) };
      if (game.damageLocalPlayer) {
        game.damageLocalPlayer(dealt, srcLabel, knock);
      }
      if (game.ui && dealt >= 20) {
        game.ui.toast(`💥 ${srcLabel} BLAST HIT! -${dealt} HP — TAKE COVER!`, true);
      }
      return;
    }

    // 2. DAMAGE GROUND VEHICLES & TANKS (Uses real Armor/ERA/APS/Ordnance model + shock impulse!)
    if (!game.onFoot && !ap && !ab && game.vehicle && dPlayer < blastR) {
      const falloff = Math.pow(1.0 - dPlayer / blastR, 1.1);
      if (game._applyIncomingOrdnanceDamage) {
        game._applyIncomingOrdnanceDamage(hx, hy, hz, "he", calMm, false, this.cx, this.plateauY + 12, this.cz, null);
      }
      // Physical blast wave shove + structural body shock
      const armorScale = game.vehicle.spec && game.vehicle.spec.isSchreckensfurst ? 0.16 : (game.vehicle.spec && game.vehicle.spec.isTracked ? 0.32 : 1.0);
      const ang = Math.atan2(game.vehicle.pos.x - hx, game.vehicle.pos.z - hz);
      if (game.vehicle.applyExternalImpulse) {
        const push = (isCoast ? 20.0 : 13.5) * falloff * armorScale;
        game.vehicle.applyExternalImpulse(Math.sin(ang) * push, 4.5 * falloff * armorScale, Math.cos(ang) * push, (Math.random() - 0.5) * 3.2 * falloff * armorScale);
      }
      if (game.vehicle.vState && game.vehicle.vState.health) {
        const bodyHit = Math.round((isCoast ? 32 : (isTank ? 24 : 18)) * falloff * armorScale);
        game.vehicle.vState.health.body = Math.max(5, (game.vehicle.vState.health.body || 100) - bodyHit);
      }
      if (game.ui && (isCoast || isTank) && (!this._hitToastCd || performance.now() > this._hitToastCd)) {
        this._hitToastCd = performance.now() + 2600;
        game.ui.toast(`💥 ${srcLabel} ${isCoast ? "203mm" : "125mm"} IMPACT! Keep moving or return fire!`, true);
      }
      return;
    }

    // 3. DAMAGE SHIPS & AMPHIBIOUS LANDING CRAFT (Direct + Near-Miss Water Shock!)
    if (ab && dPlayer < blastR * 1.15) {
      const falloff = Math.pow(1.0 - dPlayer / (blastR * 1.15), 1.1);
      const bDmg = Math.max(6, Math.round((isCoast ? 26 : 16) * falloff));
      if (ab.hp !== undefined) ab.hp = Math.max(10, ab.hp - bDmg);
      const ang = Math.atan2(ab.gx - hx, ab.gz - hz);
      if (ab.vx !== undefined) {
        ab.vx += Math.sin(ang) * 10 * falloff;
        ab.vz += Math.cos(ang) * 10 * falloff;
      }
      if (game.ui && (!this._hitToastCd || performance.now() > this._hitToastCd)) {
        this._hitToastCd = performance.now() + 2600;
        game.ui.toast(`💥 ${srcLabel} HIT YOUR VESSEL (-${bDmg} HULL)! Evasive maneuvers!`, true);
      }
      return;
    }

    // 4. DAMAGE LOW-FLYING / LANDED AIRCRAFT CAUGHT IN ARTILLERY BLAST!
    if (ap && dPlayer < blastR * 0.85 && game.planes && game.planes.damageLocalPlane) {
      const pDmg = Math.max(12, Math.round((isCoast ? 42 : 28) * (1.0 - dPlayer / (blastR * 0.85))));
      game.planes.damageLocalPlane(pDmg, srcLabel, game);
    }
  }

  update(dt, game) {
    if (!game) return;
    const stepDt = Math.min(0.05, Math.max(0.001, dt));
    if (this._resupplyCd > 0) this._resupplyCd = Math.max(0, this._resupplyCd - stepDt);

    const ap = game.planes && game.planes.activePlane;
    const ab = game.boats && game.boats.activeBoat;
    const px = ap ? ap.gx : (ab ? ab.gx : (game.onFoot ? game.playerFoot.x : game.vehicle.pos.x));
    const py = ap ? ap.gy : (ab ? ab.gy + 3.0 : (game.onFoot ? game.playerFoot.y + 1.35 : game.vehicle.pos.y + 1.5));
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
        game.ui.toast(`☠ ENTERING BASTION-140 ALL-OUT WARZONE! (${alive}/15 Bunkers • ${this.getAliveTankCount()} Tanks • ${this.getAliveTroopCount()} Troops • ${this.getAliveAirCount()} Air • $5M Gold Vault!)`, true);
      }
    } else if (distToIsland > 4200) {
      this._warnedApproach = false;
    }

    const isAuth = !game.network || game.network.mode === "offline" || game.network.isHost;
    if (isAuth && this.vaultUnlocked) {
      this.resetTimer = Math.max(0, this.resetTimer - stepDt);
      if (this.resetTimer <= 0) this._resetFortress(game);
    }

    // Pulse Gold Vault, Power Core Weakspots & Resupply Beacons
    const nowMs = performance.now();
    const nowSec = nowMs * 0.001;
    if (showFort) {
      if (this.goldHalo && this.goldPileGroup && this.goldPileGroup.visible) {
        this.goldHalo.scale.setScalar(1.0 + Math.sin(nowMs * 0.004) * 0.08);
        if (this.goldBeacon && this.goldBeacon.visible) {
          this.goldBeacon.material.opacity = 0.18 + 0.10 * Math.sin(nowMs * 0.0035);
        }
      }
      if (this._matCore) {
        const cp = 0.65 + 0.35 * Math.sin(nowMs * 0.009);
        this._matCore.color.setRGB(1.0, 0.28 + cp * 0.34, 0.08);
      }
      for (let i = 0; i < this.resupplyPads.length; i++) {
        const rp = this.resupplyPads[i];
        if (rp.orb) rp.orb.position.y = 5.4 + Math.sin(nowSec * 3.0 + i) * 0.35;
      }
    }

    // Step Planted [F] C4 Sabotage Charges!
    for (let i = this.plantedCharges.length - 1; i >= 0; i--) {
      const c4 = this.plantedCharges[i];
      c4.timer -= stepDt;
      c4.beepCd -= stepDt;
      this.world.toLocal(c4.gx, c4.gy, c4.gz, c4.mesh.position);
      c4.mesh.visible = (Math.floor(nowMs / (c4.timer < 1.2 ? 90 : 210)) % 2 === 0);
      if (c4.beepCd <= 0) {
        c4.beepCd = c4.timer < 1.2 ? 0.18 : 0.48;
        if (game.audio && game.audio.playStallBeep) game.audio.playStallBeep();
      }
      if (c4.timer <= 0) {
        this.scene.remove(c4.mesh);
        this.plantedCharges.splice(i, 1);
        if (c4.inst && !c4.inst.dead) {
          this.damageTarget(c4.inst.id, c4.inst.maxHp + 50, game, false, true);
        }
        // Check blast splash if player didn't step back!
        const dC4 = Math.hypot(px - c4.gx, py - c4.gy, pz - c4.gz);
        if (dC4 < 18 && game.onFoot && game.damageLocalPlayer) {
          game.damageLocalPlayer(Math.round(45 * (1 - dC4 / 18)), "C4 SABOTAGE BLAST");
        }
        if (game.particles) game.particles.emitCrashBurst(c4.gx, c4.gy + 2, c4.gz, 6.5, "rock", game.weather ? game.weather.weather : "clear");
        if (game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.3);
        game.cameraShake = Math.max(game.cameraShake || 0, 1.15);
      }
    }

    // Update Nighttime Volumetric Tracking Spotlights!
    const isNight = !!(game.weather && (game.weather.isNight || game.weather.timeOfDay < 6.4 || game.weather.timeOfDay > 19.2));
    const aliveCnt = this.getAliveDefenseCount();
    const lightsActive = showFort && isNight && aliveCnt > 0;
    for (let i = 0; i < this.spotlights.length; i++) {
      const sl = this.spotlights[i];
      sl.piv.visible = lightsActive;
      if (!lightsActive) continue;
      const dSl = Math.hypot(px - sl.gx, pz - sl.gz);
      if (dSl < 2450) {
        this.world.toLocal(px, py, pz, this._tmpV1);
        sl.piv.lookAt(this._tmpV1);
      } else {
        const swYaw = sl.baseAng + Math.sin(nowSec * 0.45 + sl.phase) * 0.85;
        const swPitch = -0.35 - Math.abs(Math.cos(nowSec * 0.32 + sl.phase)) * 0.42;
        sl.piv.rotation.set(swPitch, swYaw, 0, "YXZ");
      }
    }

    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    // ------------------------------------------------------------------------
    // A. UPDATE 15 CORE DEFENSE INSTALLATIONS (SAM, AA FLAK, 203mm COASTAL GUNS)
    // ------------------------------------------------------------------------
    if (showFort && distToIsland < 3400 && !game.playerDead) {
      const playerAirborne = !!(ap && (!ap.onGround || ap.agl > 6));
      const playerOnSeaOrLand = !playerAirborne;

      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (inst.dead) continue;
        if (inst.radarDish) inst.radarDish.rotation.y += stepDt * 2.4;

        const dx = px - inst.gx, dy = py - inst.gy, dz = pz - inst.gz;
        const dist = Math.hypot(dx, dy, dz);
        if (dist > inst.range) continue;

        // Coastal guns engage ships, tanks, cars & infantry (outside 30m minimum depression range so C4 infiltrators can flank under their barrels!)
        const validTarget = (inst.kind === "coast")
          ? (playerOnSeaOrLand && dist > 32)
          : (playerAirborne || dist < 950);
        if (!validTarget) continue;

        const tgtYaw = Math.atan2(dx, dz);
        let dY = tgtYaw - inst.yaw;
        while (dY > Math.PI) dY -= Math.PI * 2;
        while (dY < -Math.PI) dY += Math.PI * 2;
        inst.yaw += dY * Math.min(1, stepDt * (inst.kind === "aa" ? 3.2 : 1.75));
        inst.turret.rotation.y = inst.yaw;
        const horiz = Math.hypot(dx, dz) || 1;
        const tgtPitch = -Math.max(-0.22, Math.min(1.22, Math.atan2(dy, horiz)));
        inst.pitch += (tgtPitch - inst.pitch) * Math.min(1, stepDt * 2.5);
        inst.barrelPiv.rotation.x = inst.pitch;

        // AA Flak burst firing
        if (inst.burstLeft > 0) {
          inst.burstCd -= stepDt;
          if (inst.burstCd <= 0) {
            inst.burstLeft--;
            inst.burstCd = 0.15;
            const projSpd = 520;
            const tof = dist / projSpd;
            const spread = playerAirborne ? 0.056 : 0.042;
            const lx = (px + pvx * tof * 0.72) - inst.gx;
            const ly = (py + pvy * tof * 0.72) - (inst.gy + 4.0);
            const lz = (pz + pvz * tof * 0.72) - inst.gz;
            const ll = Math.hypot(lx, ly, lz) || 1;
            const rx = lx / ll + (Math.random() - 0.5) * spread * 2;
            const ry = ly / ll + (Math.random() - 0.5) * spread * 2;
            const rz = lz / ll + (Math.random() - 0.5) * spread * 2;
            const rl = Math.hypot(rx, ry, rz) || 1;
            this._fireFortressShell(inst.gx, inst.gy + 4.5, inst.gz, (rx / rl) * projSpd, (ry / rl) * projSpd, (rz / rl) * projSpd, "aa", game, inst.label);
            if (dist < 1400 && game.audio && game.audio.playFlakBurst) game.audio.playFlakBurst(Math.max(0.25, 0.8 - dist / 1600));
          }
          continue;
        }

        // Coastal Artillery Twin-Barrel Salvo follow-up shot!
        if (inst.salvoLeft > 0) {
          inst.salvoCd -= stepDt;
          if (inst.salvoCd <= 0) {
            inst.salvoLeft--;
            inst.salvoCd = 0.34;
            const shSpd = 310;
            const tof = Math.max(0.35, dist / shSpd);
            // Tighter, deadlier coastal dispersion (18-26m) so dodging & cover matter!
            const disp = game.onFoot ? 18 : 26;
            const tx = px + pvx * tof * 0.74 + (Math.random() - 0.5) * disp;
            const tz = pz + pvz * tof * 0.74 + (Math.random() - 0.5) * disp;
            const ty = Math.max(seaL, py);
            const vxS = (tx - inst.gx) / tof;
            const vzS = (tz - inst.gz) / tof;
            const vyS = (ty - (inst.gy + 6.0) + 0.5 * 18.0 * tof * tof) / tof;
            const sideOff = (inst.salvoLeft % 2 === 0 ? 2.4 : -2.4);
            const mx = inst.gx + Math.cos(inst.yaw) * sideOff + Math.sin(inst.yaw) * 10;
            const mz = inst.gz - Math.sin(inst.yaw) * sideOff + Math.cos(inst.yaw) * 10;
            this._fireFortressShell(mx, inst.gy + 6.0, mz, vxS, vyS, vzS, "coast", game, inst.label);
            if (game.particles) game.particles.emitCrashBurst(mx, inst.gy + 6.0, mz, 1.4, "sand", game.weather ? game.weather.weather : "clear");
            if (dist < 2200 && game.audio && game.audio.playTank125mmBlast) game.audio.playTank125mmBlast(145);
          }
          continue;
        }

        inst.fireCd -= stepDt;
        if (inst.fireCd <= 0) {
          inst.fireCd = inst.fireCdMin + Math.random() * (inst.fireCdMax - inst.fireCdMin);
          if (inst.kind === "sam" && ap && game.planes && game.planes._spawnGuidedMissile) {
            const mSpd = 165;
            const dl = Math.hypot(dx, dy, dz) || 1;
            const tgtObj = { id: "__LOCAL_PLANE__", source: "local_plane", ref: ap };
            game.planes._spawnGuidedMissile(inst.gx, inst.gy + 8.5, inst.gz, (dx / dl) * mSpd, Math.max(0.25, dy / dl) * mSpd, (dz / dl) * mSpd, "AAM", tgtObj, false, game);
            const lastM = game.planes.activeMissiles[game.planes.activeMissiles.length - 1];
            if (lastM) { lastM.maxSpd = 345; lastM.turnRate = 3.05; lastM.life = 9.5; lastM._fortressSam = true; }
            if (game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(true);
            if (game.ui) game.ui.toast(`🚨 RWR: ${inst.label} LAUNCHED SAM! Pop Flares [B] or pull hard high-G turn!`, true);
          } else if (inst.kind === "aa") {
            inst.burstLeft = 3 + Math.floor(Math.random() * 2);
            inst.burstCd = 0.05;
          } else if (inst.kind === "coast") {
            inst.salvoLeft = 2;
            inst.salvoCd = 0.02;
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

    // ------------------------------------------------------------------------
    // B. UPDATE 6 PATROLLING AI MAIN BATTLE TANKS (125mm Cannon + Coax MG!)
    // ------------------------------------------------------------------------
    for (let i = 0; i < this.tanks.length; i++) {
      const tk = this.tanks[i];
      if (tk.dead) {
        tk.mesh.visible = false;
        if (isAuth && !this.vaultUnlocked && aliveCnt > 0) {
          tk.respawnTimer -= stepDt;
          if (tk.respawnTimer <= 0) { tk.dead = false; tk.hp = tk.maxHp; }
        }
        continue;
      }

      if (isAuth && showFort) {
        const dxP = px - tk.gx, dzP = pz - tk.gz;
        const dP = Math.hypot(dxP, dzP);
        const canSee = (!game.playerDead && (!ap || ap.agl < 85) && dP < 1100);
        // Patrol elliptical sector smoothly, slowing down to fight when intruder is close!
        const speedMult = (canSee && dP < 240) ? 0.35 : 1.0;
        const prevX = tk.gx, prevZ = tk.gz;
        tk.phase += tk.dir * 0.055 * speedMult * stepDt;
        const gxNew = this.cx + tk.route.cx + Math.cos(tk.phase) * tk.route.rx;
        const gzNew = this.cz + tk.route.cz + Math.sin(tk.phase) * tk.route.rz;
        const moveDx = gxNew - tk.gx, moveDz = gzNew - tk.gz;
        const moveD = Math.hypot(moveDx, moveDz) || 1;
        const maxSpd = 12.5 * speedMult;
        const stepM = Math.min(moveD, maxSpd * stepDt);
        tk.gx += (moveDx / moveD) * stepM;
        tk.gz += (moveDz / moveD) * stepM;
        tk.vx = (tk.gx - prevX) / stepDt;
        tk.vz = (tk.gz - prevZ) / stepDt;
        tk.gy = this._groundY(tk.gx, tk.gz);
        const wantHullYaw = Math.atan2(moveDx, moveDz);
        let dHY = wantHullYaw - tk.yaw;
        while (dHY > Math.PI) dHY -= Math.PI * 2;
        while (dHY < -Math.PI) dHY += Math.PI * 2;
        tk.yaw += dHY * Math.min(1, stepDt * 3.0);

        // Turret tracks player & fires 125mm HE + Coax MG bursts!
        const wantTurretWorld = canSee ? Math.atan2(dxP, dzP) : tk.yaw;
        let dTY = wantTurretWorld - tk.turretYaw;
        while (dTY > Math.PI) dTY -= Math.PI * 2;
        while (dTY < -Math.PI) dTY += Math.PI * 2;
        tk.turretYaw += dTY * Math.min(1, stepDt * 2.4);

        if (canSee && dP < 920 && Math.abs(dTY) < 0.25) {
          tk.cannonCd -= stepDt;
          if (tk.cannonCd <= 0) {
            tk.cannonCd = 4.6 + Math.random() * 2.4;
            const sSpd = 265;
            const tof = Math.max(0.2, dP / sSpd);
            const err = game.onFoot ? 11 : 14;
            const tx = px + pvx * tof * 0.70 + (Math.random() - 0.5) * err;
            const tz = pz + pvz * tof * 0.70 + (Math.random() - 0.5) * err;
            const ty = py;
            const vxS = (tx - tk.gx) / tof;
            const vzS = (tz - tk.gz) / tof;
            const vyS = (ty - (tk.gy + 2.4) + 0.5 * 14.0 * tof * tof) / tof;
            const mx = tk.gx + Math.sin(tk.turretYaw) * 5.2;
            const mz = tk.gz + Math.cos(tk.turretYaw) * 5.2;
            this._fireFortressShell(mx, tk.gy + 2.4, mz, vxS, vyS, vzS, "tank", game, tk.label);
            if (dP < 1200 && game.audio && game.audio.playTank125mmBlast) game.audio.playTank125mmBlast(125);
          }
          // Coax MG bursts vs nearby infantry & soft vehicles (<260m)
          if (dP < 260) {
            if (tk.mgBurst > 0) {
              tk.mgBurstCd -= stepDt;
              if (tk.mgBurstCd <= 0) {
                tk.mgBurst--;
                tk.mgBurstCd = 0.14;
                const bSpd = 340;
                const d3 = Math.hypot(dxP, py - (tk.gy + 2.3), dzP) || 1;
                const spr = 0.055;
                const bx = dxP / d3 + (Math.random() - 0.5) * spr * 2;
                const by = (py - (tk.gy + 2.3)) / d3 + (Math.random() - 0.5) * spr * 2;
                const bz = dzP / d3 + (Math.random() - 0.5) * spr * 2;
                const bl = Math.hypot(bx, by, bz) || 1;
                this._fireFortressShell(tk.gx + Math.sin(tk.turretYaw) * 3.0, tk.gy + 2.3, tk.gz + Math.cos(tk.turretYaw) * 3.0, (bx / bl) * bSpd, (by / bl) * bSpd, (bz / bl) * bSpd, "bullet", game, tk.label);
                if (game.audio && game.audio.playKPVTShot) game.audio.playKPVTShot(7.62);
              }
            } else {
              tk.mgCd -= stepDt;
              if (tk.mgCd <= 0) { tk.mgCd = 2.6 + Math.random() * 1.8; tk.mgBurst = 4; tk.mgBurstCd = 0.05; }
            }
          }
        }
      }

      tk.mesh.visible = showFort && distToIsland < 3800;
      if (tk.mesh.visible) {
        this.world.toLocal(tk.gx, tk.gy, tk.gz, tk.mesh.position);
        tk.mesh.rotation.y = tk.yaw;
        tk.turret.rotation.y = tk.turretYaw - tk.yaw;
      }
    }

    // ------------------------------------------------------------------------
    // C. UPDATE 18 AI GARRISON INFANTRY TROOPERS (Rifle Bursts + Anti-Armor RPGs!)
    // ------------------------------------------------------------------------
    for (let i = 0; i < this.troopers.length; i++) {
      const tr = this.troopers[i];
      if (tr.dead) {
        tr.mesh.visible = false;
        if (isAuth && !this.vaultUnlocked && aliveCnt > 0) {
          tr.respawnTimer -= stepDt;
          if (tr.respawnTimer <= 0) {
            tr.dead = false; tr.hp = tr.maxHp;
            tr.gx = tr.homeX; tr.gz = tr.homeZ; tr.gy = this._groundY(tr.gx, tr.gz);
          }
        }
        continue;
      }

      const dP = Math.hypot(px - tr.gx, pz - tr.gz);
      const visible = showFort && dP < 780;
      tr.mesh.visible = visible;
      if (!visible) continue;

      // Vehicle Roadkill Check! (Ramming AI troopers with a car or tank runs them over!)
      if (!game.onFoot && !ap && !ab && game.vehicle && (game.vehicle.speedKmh || 0) > 10 && dP < 3.4 && Math.abs(tr.gy - game.vehicle.pos.y) < 3.0) {
        this.damageTarget(tr.id, 999, game, false, true);
        if (game.audio) game.audio.playImpact(0.55);
        continue;
      }

      if (isAuth && !game.playerDead && (!ap || ap.agl < 45) && dP < 340) {
        const dxP = px - tr.gx, dzP = pz - tr.gz;
        tr.yaw = Math.atan2(dxP, dzP);
        tr.strafeTimer -= stepDt;
        if (tr.strafeTimer <= 0) {
          tr.strafeTimer = 1.6 + Math.random() * 2.2;
          tr.strafeDir = -tr.strafeDir;
        }
        // Tactical infantry movement: advance if >95m, strafe/flank if 28-95m, backpedal if <24m!
        let mvX = 0, mvZ = 0;
        const ux = dxP / Math.max(1, dP), uz = dzP / Math.max(1, dP);
        if (dP > 95 && Math.hypot(tr.gx - tr.homeX, tr.gz - tr.homeZ) < 165) {
          mvX = ux * 5.4; mvZ = uz * 5.4;
        } else if (dP > 24) {
          mvX = (-uz * tr.strafeDir) * 3.8; mvZ = (ux * tr.strafeDir) * 3.8;
        } else {
          mvX = -ux * 3.4; mvZ = -uz * 3.4;
        }
        const nx = tr.gx + mvX * stepDt, nz = tr.gz + mvZ * stepDt;
        if (Math.hypot(nx - tr.homeX, nz - tr.homeZ) < 190) {
          tr.gx = nx; tr.gz = nz;
        }
        tr.gy = this._groundY(tr.gx, tr.gz);
        const mvSpd = Math.hypot(mvX, mvZ);
        if (mvSpd > 0.4) {
          tr.walkPhase += stepDt * mvSpd * 2.2;
          const sw = Math.sin(tr.walkPhase) * 0.65;
          tr.legL.rotation.x = sw; tr.legR.rotation.x = -sw;
        }

        // Anti-Armor RPG Trooper fires RPG-7 rockets at vehicles/tanks/boats!
        if (tr.hasRpg && !game.onFoot && dP > 22 && dP < 270) {
          tr.rpgCd -= stepDt;
          if (tr.rpgCd <= 0) {
            tr.rpgCd = 7.5 + Math.random() * 4.0;
            const rSpd = 125;
            const tof = dP / rSpd;
            const tx = px + pvx * tof * 0.55 + (Math.random() - 0.5) * 9;
            const tz = pz + pvz * tof * 0.55 + (Math.random() - 0.5) * 9;
            const d3 = Math.hypot(tx - tr.gx, (py + 0.5) - (tr.gy + 1.4), tz - tr.gz) || 1;
            this._fireFortressShell(tr.gx, tr.gy + 1.45, tr.gz, ((tx - tr.gx) / d3) * rSpd, (((py + 0.5) - (tr.gy + 1.4)) / d3) * rSpd + 3.5, ((tz - tr.gz) / d3) * rSpd, "rpg", game, tr.label);
            if (game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(false);
          }
        } else if (dP < 235) {
          // Assault Rifle Tracer Bursts (fair inaccuracy so cover & movement win!)
          if (tr.burstLeft > 0) {
            tr.burstCd -= stepDt;
            if (tr.burstCd <= 0) {
              tr.burstLeft--;
              tr.burstCd = 0.16;
              const bSpd = 295;
              const d3 = Math.hypot(dxP, py - (tr.gy + 1.35), dzP) || 1;
              const spr = 0.068;
              const bx = dxP / d3 + (Math.random() - 0.5) * spr * 2;
              const by = (py - (tr.gy + 1.35)) / d3 + (Math.random() - 0.5) * spr * 2;
              const bz = dzP / d3 + (Math.random() - 0.5) * spr * 2;
              const bl = Math.hypot(bx, by, bz) || 1;
              this._fireFortressShell(tr.gx, tr.gy + 1.35, tr.gz, (bx / bl) * bSpd, (by / bl) * bSpd, (bz / bl) * bSpd, "bullet", game, tr.label);
              if (dP < 180 && game.audio && game.audio.playRealisticGunshot) game.audio.playRealisticGunshot(5.56, dP, "ak74");
            }
          } else {
            tr.fireCd -= stepDt;
            if (tr.fireCd <= 0) {
              tr.fireCd = 2.0 + Math.random() * 1.8;
              tr.burstLeft = 3;
              tr.burstCd = 0.05;
            }
          }
        }
      }

      this.world.toLocal(tr.gx, tr.gy, tr.gz, tr.mesh.position);
      tr.mesh.rotation.y = tr.yaw;
    }

    // ------------------------------------------------------------------------
    // D. UPDATE 4 AI UCAV DRONES + 2 AI INTERCEPTOR FIGHTERS (Air-to-Air + Ground Strafing!)
    // ------------------------------------------------------------------------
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
        const engaging = (!game.playerDead && distToIsland < 2950 && dPlayer < 2650 && !this.vaultUnlocked);
        const spd = dr.isInterceptor ? (engaging ? 168 : 115) : (engaging ? 105 : 78);
        let goalX, goalY, goalZ;
        if (engaging) {
          const offsetAng = Math.atan2(dr.gx - px, dr.gz - pz) + dr.orbitDir * (dr.isInterceptor ? 0.55 : 0.45);
          const orbitDist = dr.isInterceptor ? 540 : 370;
          goalX = px + Math.sin(offsetAng) * orbitDist;
          goalZ = pz + Math.cos(offsetAng) * orbitDist;
          goalY = Math.max(this.plateauY + (dr.isInterceptor ? 145 : 88), Math.min(820, py + (ap ? 45 : 115)));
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
        dr.yaw += dYaw * Math.min(1, stepDt * (dr.isInterceptor ? 1.75 : 1.45));
        dr.roll = Math.max(-0.88, Math.min(0.88, -dYaw * 1.25));
        const wantPitch = Math.max(-0.44, Math.min(0.44, -Math.atan2(toY, Math.hypot(toX, toZ) || 1)));
        dr.pitch += (wantPitch - dr.pitch) * Math.min(1, stepDt * 1.8);

        const cp = Math.cos(dr.pitch);
        dr.vx = Math.sin(dr.yaw) * cp * spd;
        dr.vy = -Math.sin(dr.pitch) * spd;
        dr.vz = Math.cos(dr.yaw) * cp * spd;
        dr.gx += dr.vx * stepDt;
        dr.gy += dr.vy * stepDt;
        dr.gz += dr.vz * stepDt;

        if (engaging && dPlayer < 1550) {
          const toPx = px - dr.gx, toPy = py - dr.gy, toPz = pz - dr.gz;
          const dP3 = Math.hypot(toPx, toPy, toPz) || 1;
          const fwdDot = (dr.vx * toPx + dr.vy * toPy + dr.vz * toPz) / (spd * dP3);
          dr.gunCd -= stepDt;
          dr.mslCd -= stepDt;
          if (fwdDot > 0.72 && dr.gunCd <= 0) {
            dr.gunCd = dr.isInterceptor ? (1.25 + Math.random() * 0.9) : (1.55 + Math.random() * 1.1);
            const sSpd = 540;
            const spr = 0.058;
            const rx = toPx / dP3 + (Math.random() - 0.5) * spr * 2;
            const ry = toPy / dP3 + (Math.random() - 0.5) * spr * 2;
            const rz = toPz / dP3 + (Math.random() - 0.5) * spr * 2;
            const rl = Math.hypot(rx, ry, rz) || 1;
            this._fireFortressShell(dr.gx, dr.gy, dr.gz, (rx / rl) * sSpd, (ry / rl) * sSpd, (rz / rl) * sSpd, "aa", game, dr.label);
          }
          if (ap && fwdDot > 0.78 && dr.mslCd <= 0 && dP3 > 280) {
            dr.mslCd = dr.isInterceptor ? (14.5 + Math.random() * 5.0) : (18.0 + Math.random() * 6.0);
            if (game.planes && game.planes._spawnGuidedMissile) {
              const tgtObj = { id: "__LOCAL_PLANE__", source: "local_plane", ref: ap };
              game.planes._spawnGuidedMissile(dr.gx, dr.gy - 1.5, dr.gz, (toPx / dP3) * 195, (toPy / dP3) * 195, (toPz / dP3) * 195, "AAM", tgtObj, false, game);
              const lastM = game.planes.activeMissiles[game.planes.activeMissiles.length - 1];
              if (lastM) { lastM.maxSpd = dr.isInterceptor ? 385 : 355; lastM.turnRate = 3.1; lastM.life = 9.0; lastM._fortressSam = true; }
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

    // ------------------------------------------------------------------------
    // E. UPDATE ALL IN-FLIGHT PROJECTILES (Coastal 203mm, Tank 125mm, RPG, AA Flak, Rifle!)
    // ------------------------------------------------------------------------
    for (let i = this.activeShells.length - 1; i >= 0; i--) {
      const sh = this.activeShells[i];
      sh.life -= stepDt;
      if (sh.kind === "coast") sh.vy -= 18.0 * stepDt;
      else if (sh.kind === "tank") sh.vy -= 14.0 * stepDt;
      else if (sh.kind === "rpg") sh.vy -= 6.5 * stepDt;
      sh.gx += sh.vx * stepDt;
      sh.gy += sh.vy * stepDt;
      sh.gz += sh.vz * stepDt;
      this.world.toLocal(sh.gx, sh.gy, sh.gz, sh.mesh.position);

      let hit = false;
      const isExplosive = (sh.kind === "coast" || sh.kind === "tank" || sh.kind === "rpg");

      // 1. Direct proximity hit against active plane (AA Flak & close explosive shells)
      if (ap && (sh.kind === "aa" || isExplosive)) {
        const dAp = Math.hypot(sh.gx - ap.gx, sh.gy - ap.gy, sh.gz - ap.gz);
        if (dAp < (isExplosive ? 15.0 : 13.5)) {
          hit = true;
          game.planes.damageLocalPlane(isExplosive ? 38 : 16, sh.srcLabel || "BASTION-140 AA FLAK", game);
          if (game.particles) game.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, isExplosive ? 3.5 : 2.2, "rock", game.weather ? game.weather.weather : "clear");
        }
      }

      // 2. Direct hit against active ship/boat
      if (!hit && ab) {
        const dAb = Math.hypot(sh.gx - ab.gx, sh.gy - (ab.gy + 2.5), sh.gz - ab.gz);
        if (dAb < (isExplosive ? 16.5 : 10.0)) {
          hit = true;
          if (isExplosive) this._applyBlastDamage(sh.gx, sh.gy, sh.gz, sh.kind, sh.srcLabel, game, ap, ab, seaL);
          else if (ab.hp !== undefined) ab.hp = Math.max(10, ab.hp - 5);
        }
      }

      // 3. Direct hit against ground vehicle / tank
      if (!hit && !ap && !ab && !game.onFoot && game.vehicle) {
        const dVeh = Math.hypot(sh.gx - game.vehicle.pos.x, sh.gy - (game.vehicle.pos.y + 1.5), sh.gz - game.vehicle.pos.z);
        if (dVeh < (isExplosive ? 10.5 : 4.2)) {
          hit = true;
          if (isExplosive) {
            this._applyBlastDamage(sh.gx, sh.gy, sh.gz, sh.kind, sh.srcLabel, game, ap, ab, seaL);
          } else if (sh.kind === "aa") {
            if (game._applyIncomingOrdnanceDamage) {
              game._applyIncomingOrdnanceDamage(sh.gx, sh.gy, sh.gz, "he", 37, false, sh.ox, sh.oy, sh.oz, null);
            }
          } else if (sh.kind === "bullet") {
            const isArmored = !!(game.vehicle.spec && (game.vehicle.spec.isTracked || game.vehicle.spec.id === "btr80" || game.vehicle.spec.id === "komodo_turret"));
            if (!isArmored && game.vehicle.vState && game.vehicle.vState.health) {
              game.vehicle.vState.health.body = Math.max(10, (game.vehicle.vState.health.body || 100) - 2.5);
              if (game.particles) game.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, 0.35, "rock", game.weather ? game.weather.weather : "clear");
            }
          }
        }
      }

      // 4. Direct hit against On-Foot Infantry Player (Rifle bullets, AA flak & direct shell hits!)
      if (!hit && !ap && !ab && game.onFoot && !game.playerDead) {
        const dFoot = Math.hypot(sh.gx - game.playerFoot.x, sh.gy - (game.playerFoot.y + 1.15), sh.gz - game.playerFoot.z);
        if (dFoot < (isExplosive ? 9.5 : (sh.kind === "aa" ? 3.2 : 1.75))) {
          hit = true;
          if (isExplosive) {
            this._applyBlastDamage(sh.gx, sh.gy, sh.gz, sh.kind, sh.srcLabel, game, ap, ab, seaL);
          } else if (game.damageLocalPlayer) {
            const dVal = sh.kind === "aa" ? 22 : 9;
            game.damageLocalPlayer(dVal, sh.srcLabel || "BASTION TROOPER");
          }
        }
      }

      // 5. Terrain / Ocean Impact (Triggers FULL Explosive Blast Splash for Coastal Artillery, Tank 125mm & RPGs!)
      const gh = Math.max(seaL, this.world.getTerrainInfo(sh.gx, sh.gz, false).height);
      if (!hit && (sh.gy <= gh || sh.life <= 0)) {
        hit = true;
        if (isExplosive) {
          this._applyBlastDamage(sh.gx, Math.max(gh, sh.gy), sh.gz, sh.kind, sh.srcLabel, game, ap, ab, seaL);
        } else if (sh.kind === "aa" && game.particles && sh.gy <= gh) {
          game.particles.emitCrashBurst(sh.gx, gh + 0.3, sh.gz, 1.1, "rock", game.weather ? game.weather.weather : "clear");
          if (game.onFoot && !ap && !ab) {
            const dSpl = Math.hypot(sh.gx - game.playerFoot.x, sh.gz - game.playerFoot.z);
            if (dSpl < 6.5 && game.damageLocalPlayer) game.damageLocalPlayer(12, sh.srcLabel || "BASTION AA FLAK");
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
