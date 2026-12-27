// ============================================================================
// js/ai_fortress.js — v22.2 BASTION-140 (Patched: Collisions, Ocean Beachhead, Pillbox Sync & Bugfixes) "D-DAY" ROGUE AI FORTRESS ISLAND
//   • Located between Severnyy Proving Ground & Site-140 Black Rock (~2.1 km radius)
//   • REAL TACTICAL BATTLEFIELD COVER (Blocks Bullets, Shells, Splash & Enemy LOS!):
//       - 28 Coastal Granite Boulder Clusters across beachhead & plateau
//       - 7 Walkable Zig-Zag Infantry Trenches w/ Earthwork Berms, Duckboards & Sandbags
//       - 18 Reinforced Concrete Blast Walls & Breached Seawall Slabs w/ Rebar
//       - 8 Enterable Bombed-Out Ruined Houses & Normandy Barracks (hollow interiors!)
//   • D-Day Southern Beachhead: 24 Czech Hedgehogs, Dragon's Teeth, 3 Smoldering Wrecks,
//     6 Destructible MG Pillbox Bunkers & Walking 203mm Artillery Barrage!
//   • 15 Core Targetable Installations (3 SAM + 7 AA Flak + 5 203mm Coastal Guns)
//   • 4 Patrolling Autonomous AI UCAV Combat Drones (guns + missiles)
//   • Swept Segment-to-Sphere & Segment-to-Cover Hit Detection + WWII Flak Airbursts
//   • Central Glowing $5,000,000 Gold Bullion Vault (unlocks when all 15 defenses fall!)
//   • Full Multiplayer Co-op Raid Sync (fortress_sync / fortress_hit / fortress_claim)
// ============================================================================
window.KK = window.KK || {};

KK.AiFortressSystem = class AiFortressSystem {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    const cfg = KK.AI_FORTRESS || { cx: 2000, cz: -67500, radius: 2100, plateauY: 22.0, wallRadius: 1520, rewardCash: 7000000 };
    this.cx = cfg.cx;
    this.cz = cfg.cz;
    this.radius = cfg.radius;
    this.plateauY = cfg.plateauY;
    this.wallRadius = cfg.wallRadius;
    this.rewardCash = cfg.rewardCash || 7000000;

    this.root = new THREE.Group();
    this.root.visible = false;
    this.scene.add(this.root);

    this.installations = []; // 22 core defenses: 2 S-400 + 3 CIWS + 1 EW + 1 Radar + 3 SAM + 7 AA + 5 Coastal
    this.pillboxes = [];     // 6 D-Day Beachhead MG Pillbox Bunkers (anti-infantry & light veh!)
    this.drones = [];        // 6 Tiered Autonomous UCAV Combat Drones (T1 Orlan-X, T2 Okhotnik-S, T3 Reaper-X)
    this.interceptors = [];  // Scrambled Ace Interceptor Wing (full module damage + flares!)
    this.spotlights = [];    // 8 volumetric tracking searchlights
    this.activeShells = [];  // Coastal 203mm, AA 37mm flak, MG tracers & barrage mortars
    this.beachFires = [];    // Smoldering D-Day beachhead smoke points
    this.coverBoxes = [];    // World-space AABBs for boulders, walls, trenches & ruined house walls!

    this.vaultUnlocked = false;
    this.goldClaimed = false;
    this.resetTimer = 0;
    this._extractActive = false;
    this._extractTimer = 0;
    this._defcon3Triggered = false;
    this._defcon2Triggered = false;
    this._defcon1Triggered = false;
    this._syncAccum = 0;
    this._smokeAccum = 0;
    this._barrageCd = 2.2;
    this._warnedApproach = false;
    this._warnedBeach = false;
    this._vaultNotified = false;
    this._lastSeenPos = null;
    this._lastSeenAge = 999;
    this._walkStepIdx = 0;
    this._walkLaneSign = 1;
    this._ambienceCd = 0;
    this._delayedEchoes = [];
    this._samSalvoTimer = 0;
    this._lastSamIdx = -1;
    this._tmpV1 = new THREE.Vector3();
    this._tmpV2 = new THREE.Vector3();
    this._lastStepDt = 0.016;

    this._buildFortress();
  }

  _groundY(gx, gz) {
    return this.world.getTerrainInfo(gx, gz, false).height;
  }

  // Register a solid world-space cover AABB (blocks projectiles, enemy LOS, blast splash & player/veh clipping!)
  _registerCoverBox(gx, gyBottom, gz, halfW, height, halfD, label = "Fortress Cover", registerWorld = true) {
    const box = {
      minX: gx - halfW, maxX: gx + halfW,
      minZ: gz - halfD, maxZ: gz + halfD,
      yMin: gyBottom - 1.5, yMax: gyBottom + height,
      label
    };
    this.coverBoxes.push(box);
    if (registerWorld && this.world && Array.isArray(this.world.buildingColliders)) {
      this.world.buildingColliders.push(box);
    }
    return box;
  }

  // Exact squared distance from point P to 3D line segment AB (prevents high-speed shell tunneling!)
  _segDistSqToPoint(ax, ay, az, bx, by, bz, px, py, pz) {
    const abx = bx - ax, aby = by - ay, abz = bz - az;
    const apx = px - ax, apy = py - ay, apz = pz - az;
    const abLenSq = abx * abx + aby * aby + abz * abz;
    let t = abLenSq > 1e-6 ? ((apx * abx + apy * aby + apz * abz) / abLenSq) : 0;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const cx = ax + abx * t - px;
    const cy = ay + aby * t - py;
    const cz = az + abz * t - pz;
    return cx * cx + cy * cy + cz * cz;
  }

  // Fast 3D Slab Ray/Segment-vs-AABB intersection (returns t in [0,1] or -1)
  _segHitsAABB(ax, ay, az, bx, by, bz, b) {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    let tmin = 0.0, tmax = 1.0;

    if (Math.abs(dx) < 1e-6) {
      if (ax < b.minX || ax > b.maxX) return -1;
    } else {
      let t1 = (b.minX - ax) / dx, t2 = (b.maxX - ax) / dx;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return -1;
    }

    if (Math.abs(dy) < 1e-6) {
      if (ay < b.yMin || ay > b.yMax) return -1;
    } else {
      let t1 = (b.yMin - ay) / dy, t2 = (b.yMax - ay) / dy;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return -1;
    }

    if (Math.abs(dz) < 1e-6) {
      if (az < b.minZ || az > b.maxZ) return -1;
    } else {
      let t1 = (b.minZ - az) / dz, t2 = (b.maxZ - az) / dz;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return -1;
    }

    return tmin;
  }

  // Check if a 3D segment hits any cover wall/boulder/ruined house; returns hit point or null
  _checkCoverSegmentHit(ax, ay, az, bx, by, bz) {
    const boxes = this.coverBoxes;
    let bestT = 2.0, hitBox = null;
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      // Quick bounding reject
      if ((ax < b.minX && bx < b.minX) || (ax > b.maxX && bx > b.maxX)) continue;
      if ((az < b.minZ && bz < b.minZ) || (az > b.maxZ && bz > b.maxZ)) continue;
      if ((ay < b.yMin && by < b.yMin) || (ay > b.yMax && by > b.yMax)) continue;
      const t = this._segHitsAABB(ax, ay, az, bx, by, bz, b);
      if (t >= 0 && t < bestT) {
        bestT = t;
        hitBox = b;
      }
    }
    if (!hitBox) return null;
    return {
      t: bestT,
      x: ax + (bx - ax) * bestT,
      y: ay + (by - ay) * bestT,
      z: az + (bz - az) * bestT,
      box: hitBox
    };
  }

  // Terrain + Cover Line-of-Sight check (hiding behind boulders, trenches, walls, or ruined houses breaks pillbox lock!)
  _hasLOS(x0, y0, z0, x1, y1, z1) {
    for (let s = 1; s <= 3; s++) {
      const t = s * 0.25;
      const sx = x0 + (x1 - x0) * t;
      const sy = y0 + (y1 - y0) * t;
      const sz = z0 + (z1 - z0) * t;
      if (this._groundY(sx, sz) > sy + 0.6) return false;
    }
    if (this._checkCoverSegmentHit(x0, y0, z0, x1, y1, z1)) return false;
    return true;
  }

  _makeGrimyTexture(mode = "concrete") {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    if (!ctx) return null;

    if (mode === "concrete") {
      ctx.fillStyle = "#3c3f3d";
      ctx.fillRect(0, 0, 256, 256);
      // Formwork board lines
      ctx.fillStyle = "rgba(20, 22, 20, 0.34)";
      for (let y = 0; y < 256; y += 32) ctx.fillRect(0, y, 256, 2);
      // Rainwater & rust drip streaks from top
      for (let i = 0; i < 42; i++) {
        const sx = (i * 47 + 13) % 256;
        const len = 40 + ((i * 29) % 165);
        const grad = ctx.createLinearGradient(0, 0, 0, len);
        grad.addColorStop(0, i % 3 === 0 ? "rgba(74, 44, 24, 0.48)" : "rgba(18, 20, 18, 0.52)");
        grad.addColorStop(1, "rgba(18, 20, 18, 0.0)");
        ctx.fillStyle = grad;
        ctx.fillRect(sx, 0, 2 + (i % 4), len);
      }
      // Blast scorch marks & spalled pockmarks
      for (let i = 0; i < 65; i++) {
        const px = (i * 73 + 19) % 256;
        const py = (i * 97 + 31) % 256;
        const r = 3 + (i % 14);
        ctx.fillStyle = i % 2 === 0 ? "rgba(14, 14, 13, 0.35)" : "rgba(92, 94, 88, 0.22)";
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (mode === "armor") {
      ctx.fillStyle = "#2b302d";
      ctx.fillRect(0, 0, 256, 256);
      // Welded armor seam & rivet rows
      ctx.strokeStyle = "rgba(12, 14, 13, 0.65)";
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, 248, 248);
      ctx.beginPath(); ctx.moveTo(0, 128); ctx.lineTo(256, 128); ctx.moveTo(128, 0); ctx.lineTo(128, 256); ctx.stroke();
      for (let k = 16; k < 248; k += 24) {
        for (const off of [12, 118, 138, 244]) {
          ctx.fillStyle = "rgba(72, 46, 26, 0.65)";
          ctx.beginPath(); ctx.arc(k, off, 2.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "rgba(105, 112, 108, 0.45)";
          ctx.beginPath(); ctx.arc(k - 0.6, off - 0.6, 1.4, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Oil grime, soot & mud splatter
      for (let i = 0; i < 55; i++) {
        const px = (i * 61 + 7) % 256;
        const py = (i * 83 + 23) % 256;
        ctx.fillStyle = i % 3 === 0 ? "rgba(78, 46, 24, 0.32)" : "rgba(12, 13, 12, 0.38)";
        ctx.beginPath(); ctx.arc(px, py, 4 + (i % 16), 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Gun barrel bluing + cordite muzzle soot gradient
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0.0, "#0b0c0d");
      g.addColorStop(0.28, "#191c20");
      g.addColorStop(0.75, "#25292e");
      g.addColorStop(1.0, "#141618");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 48; i++) {
        ctx.fillStyle = "rgba(95, 100, 105, 0.14)";
        ctx.fillRect(0, (i * 19) % 256, 256, 1);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  _buildFortress() {
    const texConc   = this._makeGrimyTexture("concrete");
    const texArmor  = this._makeGrimyTexture("armor");
    const texBarrel = this._makeGrimyTexture("barrel");

    const matConc    = new THREE.MeshStandardMaterial({ color: 0x565955, map: texConc, bumpMap: texConc, bumpScale: 0.18, roughness: 0.94, metalness: 0.08 });
    const matConcDk  = new THREE.MeshStandardMaterial({ color: 0x363937, map: texConc, bumpMap: texConc, bumpScale: 0.22, roughness: 0.92, metalness: 0.14 });
    const matArmor   = new THREE.MeshStandardMaterial({ color: 0x454b46, map: texArmor, bumpMap: texArmor, bumpScale: 0.14, roughness: 0.68, metalness: 0.58 });
    const matGun     = new THREE.MeshStandardMaterial({ color: 0x282c30, map: texBarrel, roughness: 0.48, metalness: 0.78 });
    const matRust    = new THREE.MeshStandardMaterial({ color: 0x523524, map: texArmor, roughness: 0.90, metalness: 0.46 });
    const matRock    = new THREE.MeshStandardMaterial({ color: 0x52565c, roughness: 0.94, metalness: 0.08 });
    const matRockDk  = new THREE.MeshStandardMaterial({ color: 0x3c3f44, roughness: 0.96, metalness: 0.06 });
    const matSandbag = new THREE.MeshStandardMaterial({ color: 0x7c7258, roughness: 0.95, metalness: 0.02 });
    const matDirt    = new THREE.MeshStandardMaterial({ color: 0x4f4334, roughness: 0.98, metalness: 0.02 });
    const matWood    = new THREE.MeshStandardMaterial({ color: 0x3f2e1e, roughness: 0.92, metalness: 0.04 });
    const matBrick   = new THREE.MeshStandardMaterial({ color: 0x6b5648, roughness: 0.93, metalness: 0.06 });
    const matPlaster = new THREE.MeshStandardMaterial({ color: 0x7a766c, roughness: 0.92, metalness: 0.05 });
    const matRed     = new THREE.MeshBasicMaterial({ color: 0xff2b44 });
    const matAmber   = new THREE.MeshBasicMaterial({ color: 0xffa62b });
    const matCyan    = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
    const matChar    = new THREE.MeshStandardMaterial({ color: 0x151312, roughness: 0.96, metalness: 0.20 });
    const matGold    = new THREE.MeshStandardMaterial({ color: 0xffd13b, emissive: 0xb87400, emissiveIntensity: 0.65, roughness: 0.22, metalness: 0.92 });
    const matShield  = new THREE.MeshBasicMaterial({ color: 0xff2244, transparent: true, opacity: 0.16, wireframe: false, side: THREE.DoubleSide, depthWrite: false });
    const matBeam    = new THREE.MeshBasicMaterial({ color: 0xfff4cc, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const matGoldBeacon = new THREE.MeshBasicMaterial({ color: 0xffd740, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this._matChar = matChar;

    // 1. HIGH PERIMETER CURTAIN WALLS & WATCHTOWERS (ringing the 2km island with Southern D-Day Sea-Gate!)
    const wallSegs = 20;
    const wallR = 1480;
    for (let i = 0; i < wallSegs; i++) {
      const a0 = (i / wallSegs) * Math.PI * 2;
      const a1 = ((i + 1) / wallSegs) * Math.PI * 2;
      const aMid = (a0 + a1) * 0.5;
      const sinM = Math.sin(aMid), cosM = Math.cos(aMid);
      if (cosM > 0.92 && Math.abs(sinM) < 0.36) continue;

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

    // ========================================================================
    // 1B. D-DAY BATTLEFIELD COVER NETWORK (BOULDERS, TRENCHES, WALLS & RUINED HOUSES!)
    //     Every piece registers real cover AABBs that block bullets, shells & LOS!
    // ========================================================================
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    // --- A. 28 COASTAL GRANITE BOULDER CLUSTERS (Beachhead -> Bluffs -> Plateau) ---
    const geoBoulder = new THREE.DodecahedronGeometry(1.0, 0);
    const buildBoulderCluster = (lx, lz, scaleR, seed = 0) => {
      const gx = this.cx + lx, gz = this.cz + lz;
      const gy = this._groundY(gx, gz);
      if (gy < seaL - 5.5) return;
      const grp = new THREE.Group();
      grp.position.set(lx, gy, lz);

      const mainH = scaleR * 0.88;
      const m1 = new THREE.Mesh(geoBoulder, (seed % 2 === 0) ? matRock : matRockDk);
      m1.scale.set(scaleR * 1.15, mainH, scaleR * 0.95);
      m1.position.set(0, mainH * 0.55, 0);
      m1.rotation.set(seed * 0.7, seed * 1.3, seed * 0.4);
      grp.add(m1);

      const m2 = new THREE.Mesh(geoBoulder, matRockDk);
      m2.scale.set(scaleR * 0.72, scaleR * 0.62, scaleR * 0.78);
      m2.position.set(scaleR * 0.85, scaleR * 0.34, scaleR * 0.35);
      m2.rotation.set(seed * 1.1, seed * 0.5, 0.3);
      grp.add(m2);

      const m3 = new THREE.Mesh(geoBoulder, matRock);
      m3.scale.set(scaleR * 0.62, scaleR * 0.48, scaleR * 0.65);
      m3.position.set(-scaleR * 0.75, scaleR * 0.25, -scaleR * 0.30);
      m3.rotation.set(0.4, seed * 1.9, 0.2);
      grp.add(m3);

      this.root.add(grp);
      this._registerCoverBox(gx, gy, gz, scaleR * 1.22, mainH * 1.18, scaleR * 1.05, "Granite Boulder Cover");
    };

    const boulderList = [
      // Southern D-Day Beachhead landing zone boulders (extending out to the surf & shoreline!)
      [-195, 1840, 3.8], [-105, 1815, 3.4], [ -15, 1855, 3.9], [  85, 1825, 3.5], [ 185, 1845, 3.8],
      [-170, 1595, 3.6], [ -88, 1565, 3.2], [  35, 1580, 3.8], [ 145, 1555, 3.4],
      [-210, 1460, 4.2], [-105, 1435, 3.5], [  18, 1455, 3.2], [ 115, 1440, 4.0], [ 215, 1470, 3.6],
      [-155, 1300, 3.8], [  68, 1290, 3.6], [ -45, 1235, 3.4], [ 178, 1255, 4.0],
      // Bluff & Sea-Gate ascent boulders
      [-190, 1080, 4.5], [ -62, 1040, 3.5], [  88, 1055, 3.8], [ 195, 1090, 4.4],
      [-120,  890, 4.0], [ 125,  885, 4.2], [ -35,  760, 3.6],
      // Inner Plateau & Citadel flank boulders
      [-310,  580, 4.8], [ 310,  580, 4.8], [-440,  220, 5.2], [ 440,  220, 5.2],
      [-360, -280, 4.8], [ 360, -280, 4.8], [-190, -520, 4.4], [ 190, -520, 4.4]
    ];
    for (let i = 0; i < boulderList.length; i++) {
      buildBoulderCluster(boulderList[i][0], boulderList[i][1], boulderList[i][2], i + 1);
    }

    // --- B. 7 WALKABLE ZIG-ZAG INFANTRY TRENCHES (Earthwork Berms + Duckboards + Sandbag Parapets!) ---
    const geoBag = new THREE.BoxGeometry(1.15, 0.42, 0.62);
    const buildTrenchLine = (lx, lz, length, yaw = 0) => {
      const gx = this.cx + lx, gz = this.cz + lz;
      const gy = this._groundY(gx, gz);
      const tGrp = new THREE.Group();
      tGrp.position.set(lx, gy, lz);
      tGrp.rotation.y = yaw;

      // Walkable wooden duckboard floor in the 3.8m corridor between front & rear parapets
      const plank = new THREE.Mesh(new THREE.BoxGeometry(length, 0.14, 3.4), matWood);
      plank.position.set(0, 0.08, 0);
      tGrp.add(plank);

      // Front (enemy-facing) tall berm + sandbag breastwork (2.4m total height) & rear protective berm (1.75m)
      const frontBerm = new THREE.Mesh(new THREE.BoxGeometry(length, 1.85, 2.2), matDirt);
      frontBerm.position.set(0, 0.92, -2.85);
      tGrp.add(frontBerm);
      const rearBerm = new THREE.Mesh(new THREE.BoxGeometry(length * 0.92, 1.55, 1.9), matDirt);
      rearBerm.position.set(0, 0.78, 2.75);
      tGrp.add(rearBerm);

      // Wooden timber revetment posts lining the trench walls
      const postCount = Math.max(4, Math.floor(length / 4.2));
      for (let p = 0; p <= postCount; p++) {
        const px = -length * 0.48 + (p / postCount) * (length * 0.96);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.1, 0.28), matWood);
        post.position.set(px, 1.05, -1.78);
        tGrp.add(post);
      }

      // Stacked sandbag parapet along the top of the front berm (with firing notches!)
      const bagCount = Math.floor(length / 1.25);
      for (let b = 0; b < bagCount; b++) {
        const bx = -length * 0.48 + b * 1.25;
        const bag1 = new THREE.Mesh(geoBag, matSandbag);
        bag1.position.set(bx, 2.02, -2.55);
        tGrp.add(bag1);
        if (b % 4 !== 2) { // Leave classic firing embrasure notches every 4th bag!
          const bag2 = new THREE.Mesh(geoBag, matSandbag);
          bag2.position.set(bx + 0.25, 2.40, -2.55);
          tGrp.add(bag2);
        }
      }
      this.root.add(tGrp);

      // Register world-space AABB for the front & rear parapets (keeping the center corridor 100% walkable!)
      const cY = Math.cos(yaw), sY = Math.sin(yaw);
      const segs = Math.max(2, Math.ceil(length / 14));
      const segL = length / segs;
      for (let s = 0; s < segs; s++) {
        const offX = -length * 0.5 + (s + 0.5) * segL;
        for (const [offZ, hWall] of [[-2.85, 2.65], [2.75, 1.75]]) {
          const wx = gx + offX * cY + offZ * sY;
          const wz = gz - offX * sY + offZ * cY;
          const hw = Math.abs(segL * 0.5 * cY) + Math.abs(1.15 * sY);
          const hd = Math.abs(segL * 0.5 * sY) + Math.abs(1.15 * cY);
          this._registerCoverBox(wx, this._groundY(wx, wz), wz, Math.max(1.2, hw), hWall, Math.max(1.2, hd), "Trench Parapet");
        }
      }
    };

    // Place 7 tactical trench lines stepping up from the beach to the plateau!
    buildTrenchLine(-95,  1365, 38,  0.10);
    buildTrenchLine( 95,  1365, 38, -0.10);
    buildTrenchLine(  0,  1195, 44,  0.00);
    buildTrenchLine(-145,  965, 42,  0.18);
    buildTrenchLine( 145,  965, 42, -0.18);
    buildTrenchLine(  0,   685, 48,  0.00);
    buildTrenchLine(  0,   415, 44,  0.00);

    // --- C. 18 REINFORCED CONCRETE BLAST WALLS & BREACHED SEAWALL SLABS ---
    const buildBlastWall = (lx, lz, w, h, d, yaw = 0) => {
      const gx = this.cx + lx, gz = this.cz + lz;
      const gy = this._groundY(gx, gz);
      if (gy < seaL - 1.0) return;
      const wGrp = new THREE.Group();
      wGrp.position.set(lx, gy, lz);
      wGrp.rotation.y = yaw;

      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matConc);
      slab.position.y = h * 0.5;
      wGrp.add(slab);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.7, d + 1.1), matConcDk);
      foot.position.y = 0.35;
      wGrp.add(foot);
      // Exposed bent rebar sticking out of shell-damaged concrete top
      for (let r = 0; r < 3; r++) {
        const rb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.12), matRust);
        rb.position.set(-w * 0.32 + r * w * 0.32, h + 0.4, 0);
        rb.rotation.set(0.25, 0, (r - 1) * 0.35);
        wGrp.add(rb);
      }
      this.root.add(wGrp);

      const cY = Math.cos(yaw), sY = Math.sin(yaw);
      const hw = Math.abs(w * 0.5 * cY) + Math.abs(d * 0.5 * sY);
      const hd = Math.abs(w * 0.5 * sY) + Math.abs(d * 0.5 * cY);
      this._registerCoverBox(gx, gy, gz, Math.max(1.0, hw), h + 0.3, Math.max(1.0, hd), "Concrete Blast Wall");
    };

    const wallSpecs = [
      // Seawall remnants at top of Southern beach (leaves wide center lane for tanks!)
      [-165, 1395, 22, 3.8, 2.2,  0.08], [ -55, 1395, 16, 3.4, 2.2, -0.05],
      [  55, 1395, 16, 3.4, 2.2,  0.05], [ 165, 1395, 22, 3.8, 2.2, -0.08],
      // Roadblock blast walls ascending to the Citadel
      [ -85, 1255, 16, 3.2, 2.0,  0.25], [  85, 1255, 16, 3.2, 2.0, -0.25],
      [-110, 1025, 18, 3.5, 2.2, -0.18], [ 110, 1025, 18, 3.5, 2.2,  0.18],
      [ -52,  845, 16, 3.4, 2.0,  0.12], [  52,  845, 16, 3.4, 2.0, -0.12],
      [ -95,  550, 20, 3.8, 2.4,  0.22], [  95,  550, 20, 3.8, 2.4, -0.22],
      // Citadel perimeter tactical barriers
      [-235,  320, 20, 3.8, 2.2,  0.55], [ 235,  320, 20, 3.8, 2.2, -0.55],
      [-260,  -40, 20, 3.8, 2.2,  1.45], [ 260,  -40, 20, 3.8, 2.2, -1.45],
      [-145, -340, 20, 3.8, 2.2, -0.35], [ 145, -340, 20, 3.8, 2.2,  0.35]
    ];
    for (const [wx, wz, ww, wh, wd, wyaw] of wallSpecs) {
      buildBlastWall(wx, wz, ww, wh, wd, wyaw);
    }

    // --- D. 8 ENTERABLE BOMBED-OUT RUINED HOUSES & NORMANDY BARRACKS (Hollow Interiors!) ---
    const buildRuinedHouse = (lx, lz, w, d, h, openSide = 0, useBrick = true) => {
      // openSide: 0 = South (+Z) breached open, 1 = North (-Z), 2 = East (+X), 3 = West (-X)
      const gx = this.cx + lx, gz = this.cz + lz;
      const gy = this._groundY(gx, gz);
      const hGrp = new THREE.Group();
      hGrp.position.set(lx, gy, lz);
      const wMat = useBrick ? matBrick : matPlaster;
      const thick = 1.1;

      // Cracked concrete foundation slab
      const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, d), matConcDk);
      floor.position.y = 0.17;
      hGrp.add(floor);

      // 4 perimeter walls (3 intact/half-collapsed walls + 1 breached open entry side so you can run inside!)
      const walls = [
        { side: 1, x: 0, z: -d * 0.5, bw: w, bd: thick, bh: h },               // North (-Z)
        { side: 0, x: 0, z:  d * 0.5, bw: w, bd: thick, bh: h * 0.85 },        // South (+Z)
        { side: 2, x:  w * 0.5, z: 0, bw: thick, bd: d, bh: h * 0.92 },        // East (+X)
        { side: 3, x: -w * 0.5, z: 0, bw: thick, bd: d, bh: h * 0.78 }         // West (-X)
      ];
      for (const wl of walls) {
        if (wl.side === openSide) {
          // Breached wall: two short corner stubs framing a wide 6m doorway!
          const isZ = (wl.side === 0 || wl.side === 1);
          const stubLen = Math.max(2.2, ((isZ ? w : d) - 6.2) * 0.5);
          for (const sgn of [-1, 1]) {
            const sx = isZ ? sgn * (w * 0.5 - stubLen * 0.5) : wl.x;
            const sz = isZ ? wl.z : sgn * (d * 0.5 - stubLen * 0.5);
            const sw = isZ ? stubLen : thick;
            const sd = isZ ? thick : stubLen;
            const sh = h * 0.65;
            const stub = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sd), wMat);
            stub.position.set(sx, sh * 0.5, sz);
            hGrp.add(stub);
            this._registerCoverBox(gx + sx, gy, gz + sz, sw * 0.52, sh, sd * 0.52, "Ruined House Wall");
          }
        } else {
          const wallMesh = new THREE.Mesh(new THREE.BoxGeometry(wl.bw, wl.bh, wl.bd), wMat);
          wallMesh.position.set(wl.x, wl.bh * 0.5, wl.z);
          hGrp.add(wallMesh);
          // Jagged blown-out upper masonry parapet
          const jag = new THREE.Mesh(new THREE.BoxGeometry(wl.bw * 0.55, 1.6, wl.bd * 0.95), matConcDk);
          jag.position.set(wl.x * 0.85, wl.bh + 0.7, wl.z * 0.85);
          hGrp.add(jag);
          this._registerCoverBox(gx + wl.x, gy, gz + wl.z, wl.bw * 0.52, wl.bh + 0.4, wl.bd * 0.52, "Ruined House Wall");
        }
      }

      // Collapsed charred wooden roof rafters & corner rubble mound
      for (let b = 0; b < 3; b++) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.32, 0.36), matWood);
        beam.position.set(0, h - 0.5 - b * 0.25, -d * 0.28 + b * d * 0.28);
        beam.rotation.set(0.08 * (b - 1), 0.14 * (b - 1), (b === 1 ? -0.22 : 0.12));
        hGrp.add(beam);
      }
      const rubble = new THREE.Mesh(geoBoulder, matRockDk);
      rubble.scale.set(2.4, 1.1, 2.2);
      rubble.position.set(w * 0.22, 0.65, -d * 0.20);
      hGrp.add(rubble);

      this.root.add(hGrp);
    };

    // Normandy ruined coastal village & garrison barracks stepping from beach bluff to citadel!
    buildRuinedHouse(-185, 1210, 15, 12, 6.2, 0, true);   // West Bluff Ruined Cottage (open South)
    buildRuinedHouse( 185, 1200, 16, 13, 6.5, 0, false);  // East Bluff Stone House (open South)
    buildRuinedHouse(-115,  995, 18, 13, 6.8, 2, false);  // West Garrison Barracks (open East)
    buildRuinedHouse( 115,  985, 17, 14, 6.4, 3, true);   // East Garrison Barracks (open West)
    buildRuinedHouse(-175,  645, 19, 14, 7.2, 2, true);   // West Ammo Depot Shell
    buildRuinedHouse( 175,  645, 19, 14, 7.2, 3, false);  // East Radio House Shell
    buildRuinedHouse(-240,  160, 17, 13, 6.6, 2, false);  // West Citadel Courtyard Ruin
    buildRuinedHouse( 240,  160, 17, 13, 6.6, 3, true);   // East Citadel Courtyard Ruin

    // --- E. D-DAY BEACHHEAD OBSTACLES (24 Czech Hedgehogs, Dragon's Teeth & 3 Smoldering Wrecks!) ---
    const beamGeo = new THREE.BoxGeometry(0.45, 5.4, 0.45);
    const buildHedgehog = (lx, lz, yaw) => {
      const gx = this.cx + lx, gz = this.cz + lz;
      const gy = this._groundY(gx, gz);
      if (gy < seaL - 3.5) return;
      const hGrp = new THREE.Group();
      const baseY = Math.max(seaL - 0.6, gy);
      hGrp.position.set(lx, baseY + 1.65, lz);
      hGrp.rotation.y = yaw;
      const b1 = new THREE.Mesh(beamGeo, matRust); b1.rotation.set(0.62, 0, 0.55); hGrp.add(b1);
      const b2 = new THREE.Mesh(beamGeo, matRust); b2.rotation.set(-0.62, 0, 0.55); hGrp.add(b2);
      const b3 = new THREE.Mesh(beamGeo, matRust); b3.rotation.set(0.0, 0.45, -0.82); hGrp.add(b3);
      this.root.add(hGrp);
      // Small cover box so crouching behind a hedgehog actually blocks MG tracers!
      this._registerCoverBox(gx, baseY, gz, 1.8, 2.8, 1.8, "Czech Hedgehog", true);
    };

    const hhRows = [
      { z: 1890, xs: [-230, -165, -100, -35, 35, 100, 165, 230] },
      { z: 1765, xs: [-220, -155, -88, -24, 24, 88, 155, 220] },
      { z: 1640, xs: [-210, -145, -80, -18, 45, 110, 175, 225] },
      { z: 1530, xs: [-235, -165, -95, -32, 32, 95, 165, 235] },
      { z: 1410, xs: [-200, -125, -55, 12, 78, 145, 210] }
    ];
    for (let ri = 0; ri < hhRows.length; ri++) {
      const row = hhRows[ri];
      for (let xi = 0; xi < row.xs.length; xi++) {
        const jx = row.xs[xi] + (((ri * 13 + xi * 7) % 11) - 5) * 2.5;
        const jz = row.z + (((ri * 5 + xi * 17) % 9) - 4) * 4.5;
        buildHedgehog(jx, jz, (ri * 1.1 + xi * 0.7));
      }
    }

    const toothGeo = new THREE.ConeGeometry(2.8, 4.4, 4);
    for (const side of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const lx = side * (125 + k * 24);
        const lz = 1345 + (k % 2) * 18;
        const gx = this.cx + lx, gz = this.cz + lz;
        const gy = this._groundY(gx, gz);
        const tooth = new THREE.Mesh(toothGeo, matConc);
        tooth.position.set(lx, gy + 2.0, lz);
        tooth.rotation.y = Math.PI * 0.25;
        this.root.add(tooth);
        this._registerCoverBox(gx, gy, gz, 2.2, 3.8, 2.2, "Dragon's Tooth");
      }
    }

    const wreckCoords = [[-165, 1860, 0.35], [172, 1835, -0.42], [-55, 1745, 0.18], [-135, 1610, 0.28], [148, 1585, -0.35]];
    for (const [wx, wz, wyaw] of wreckCoords) {
      const gx = this.cx + wx, gz = this.cz + wz;
      const wgy = this._groundY(gx, gz);
      const baseY = Math.max(seaL + 0.2, wgy);
      const wGrp = new THREE.Group();
      wGrp.position.set(wx, baseY + 1.0, wz);
      wGrp.rotation.set(0.12, wyaw, -0.18);
      const hull = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.2, 13.5), matChar);
      wGrp.add(hull);
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 3.6), matRust);
      ramp.position.set(0, -0.6, 7.6); ramp.rotation.x = 0.45;
      wGrp.add(ramp);
      this.root.add(wGrp);
      this.beachFires.push({ gx, gy: baseY + 2.2, gz });
      this._registerCoverBox(gx, baseY, gz, 4.2, 2.8, 6.2, "Wrecked Landing Craft");
    }

    // --- F. 6 GRITTY WW2 REGELBAU MG PILLBOX BUNKERS ---
    const matSlitVoid = new THREE.MeshBasicMaterial({ color: 0x050505 });
    const matMuzzleFlash = new THREE.MeshBasicMaterial({ color: 0xffaa22, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
    const pillSpecs = [
      { id: "pb_1", label: "BEACH PILLBOX WEST-1",  lx: -215, lz: 1310, yaw:  0.22 },
      { id: "pb_2", label: "BEACH PILLBOX EAST-1",  lx:  215, lz: 1310, yaw: -0.22 },
      { id: "pb_3", label: "BLUFF BUNKER WEST-2",   lx: -135, lz: 1120, yaw:  0.12 },
      { id: "pb_4", label: "BLUFF BUNKER EAST-2",   lx:  135, lz: 1120, yaw: -0.12 },
      { id: "pb_5", label: "CITADEL BUNKER SOUTH",  lx:    0, lz:  840, yaw:  0.00 },
      { id: "pb_6", label: "CITADEL BUNKER NORTH",  lx:    0, lz: -640, yaw:  Math.PI }
    ];
    for (let i = 0; i < pillSpecs.length; i++) {
      const ps = pillSpecs[i];
      const gx = this.cx + ps.lx, gz = this.cz + ps.lz;
      const gy = this._groundY(gx, gz);
      const pGrp = new THREE.Group();
      pGrp.position.set(ps.lx, gy, ps.lz);

      // Sloped earthwork glacis skirt + stepped reinforced Regelbau concrete blockhouse
      const glacis = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 12.6, 2.2, 8), matDirt);
      glacis.position.y = 1.0; glacis.rotation.y = Math.PI * 0.125; pGrp.add(glacis);

      const lowerCase = new THREE.Mesh(new THREE.BoxGeometry(16.4, 3.6, 14.2), matConc);
      lowerCase.position.y = 2.0; lowerCase.rotation.y = ps.yaw; pGrp.add(lowerCase);

      const upperCase = new THREE.Mesh(new THREE.BoxGeometry(14.8, 2.4, 12.6), matConcDk);
      upperCase.position.y = 4.6; upperCase.rotation.y = ps.yaw; pGrp.add(upperCase);

      // Thick overhanging blast-eyebrow roof slab + bent rebar scars
      const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(16.2, 1.35, 14.4), matConc);
      roofSlab.position.set(0, 6.1, 0.35); roofSlab.rotation.y = ps.yaw; pGrp.add(roofSlab);

      // Armored observation cupola, rusted exhaust stack & blast-scorch apron
      const cupola = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 2.05, 1.35, 10), matArmor);
      cupola.position.set(-3.4, 7.1, -1.6); pGrp.add(cupola);
      const exhPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 2.2, 8), matRust);
      exhPipe.position.set(4.6, 7.2, -3.2); pGrp.add(exhPipe);

      // Perimeter sandbag apron & wooden ammo crates around bunker flanks
      for (let sb = -5; sb <= 5; sb++) {
        const bag = new THREE.Mesh(geoBag, matSandbag);
        bag.position.set(sb * 1.25, 1.85, 7.8);
        bag.rotation.y = ps.yaw + ((sb % 2) * 0.08 - 0.04);
        pGrp.add(bag);
        if (Math.abs(sb) >= 3) {
          const bagTop = new THREE.Mesh(geoBag, matSandbag);
          bagTop.position.set(sb * 1.25, 2.25, 7.75);
          bagTop.rotation.y = ps.yaw;
          pGrp.add(bagTop);
        }
      }
      for (const cxOff of [-6.4, 6.4]) {
        const crate = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.95, 1.1), matWood);
        crate.position.set(cxOff, 2.1, 6.8);
        crate.rotation.y = ps.yaw + 0.25;
        pGrp.add(crate);
      }

      // Recessed dark firing embrasure + armored gun mantlet + twin MG-42/34 heavy barrels
      const gunPiv = new THREE.Group();
      gunPiv.position.set(0, 3.85, 0);
      gunPiv.rotation.y = ps.yaw;

      const cheekL = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.1, 2.2), matConcDk);
      cheekL.position.set(-4.1, 0, 6.8); gunPiv.add(cheekL);
      const cheekR = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.1, 2.2), matConcDk);
      cheekR.position.set(4.1, 0, 6.8); gunPiv.add(cheekR);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.9, 2.5), matConcDk);
      brow.position.set(0, 1.25, 7.0); gunPiv.add(brow);

      // Pitch-black interior slit void + dim ember glow (no sci-fi neon strip!)
      const slitVoid = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.25, 1.2), matSlitVoid);
      slitVoid.position.set(0, 0, 6.75); gunPiv.add(slitVoid);

      const mantlet = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 3.8, 10), matArmor);
      mantlet.rotation.z = Math.PI * 0.5;
      mantlet.position.set(0, -0.05, 7.15); gunPiv.add(mantlet);

      const mgTips = [];
      const muzzleFlashes = [];
      const barrelMeshes = [];
      for (const sx of [-1.15, 1.15]) {
        const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 3.2, 8), matGun);
        shroud.rotation.x = Math.PI * 0.5; shroud.position.set(sx, -0.05, 8.2);
        gunPiv.add(shroud);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.1, 8), matRust);
        barrel.rotation.x = Math.PI * 0.5; barrel.position.set(sx, -0.05, 10.2);
        gunPiv.add(barrel);
        barrelMeshes.push(barrel);

        const flash = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.2, 6), matMuzzleFlash);
        flash.rotation.x = Math.PI * 0.5; flash.position.set(sx, -0.05, 12.1);
        flash.visible = false;
        gunPiv.add(flash);
        muzzleFlashes.push(flash);

        const tip = new THREE.Object3D(); tip.position.set(sx, -0.05, 11.4); gunPiv.add(tip);
        mgTips.push(tip);
      }
      const slitGlow = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.2), matAmber);
      slitGlow.position.set(0, 0.28, 7.38); gunPiv.add(slitGlow);
      pGrp.add(gunPiv);
      this.root.add(pGrp);

      // Register bunker body as solid cover so player can flank behind it and rounds can't clip through!
      this._registerCoverBox(gx, gy, gz, 7.8, 6.4, 7.2, ps.label);

      this.pillboxes.push({
        id: ps.id, kind: "pillbox", label: ps.label,
        lx: ps.lx, lz: ps.lz, gx, gy: gy + 3.85, gz,
        hp: 120, maxHp: 120, dead: false,
        range: 920, bounty: 5500,
        yaw: ps.yaw, baseYaw: ps.yaw,
        fireCd: 0.8 + i * 0.35, burstLeft: 0, burstCd: 0, _muzzleIdx: 0,
        recoilOff: 0, flashTimer: 0,
        grp: pGrp, turret: gunPiv, muzzleTips: mgTips, muzzleFlashes, barrelMeshes, statusLed: slitGlow
      });
    }

    // 2. INNER CITADEL LANDING PAD & CENTRAL GOLD VAULT PLAZA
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
      const lx = Math.sin(ang) * 185, lz = Math.cos(ang) * 185;
      const iw = new THREE.Mesh(new THREE.BoxGeometry(115, 14, 9), matConc);
      iw.position.set(lx, padY + 6, lz);
      iw.rotation.y = ang;
      this.root.add(iw);
      // Register inner blast wall cover segments so you can duck behind them in the citadel!
      const cA = Math.cos(ang), sA = Math.sin(ang);
      for (let seg = -2; seg <= 2; seg++) {
        const off = seg * 22;
        const wx = this.cx + lx + off * cA;
        const wz = this.cz + lz - off * sA;
        this._registerCoverBox(wx, padY, wz, 10, 13, 10, "Citadel Blast Wall");
      }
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

    // Register walkable/driveable elevated Citadel Pad & Gold Plinth surfaces
    if (this.world) {
      this.world.customPlatforms = this.world.customPlatforms || [];
      this.world.customPlatforms.push(
        { cx: this.cx, cz: this.cz, rTop: 145, rBot: 160, topY: padY + 1.2, surface: "asphalt" },
        { cx: this.cx, cz: this.cz, rTop: 24,  rBot: 28,  topY: padY + 3.7, surface: "asphalt" }
      );
    }
    // Solid collider for the Gold Bullion Pile (disables on claim, restores on reset!)
    this._goldCollider = this._registerCoverBox(this.cx, padY + 3.7, this.cz, 8.5, 8.0, 10.5, "Gold Bullion Pile", true);
    this._goldCollider._origYMax = this._goldCollider.yMax;

    // Helper: Build 1 of the 15 Gritty WW2 Core Defense Installations
    const addInstallation = (id, kind, label, lx, lz, maxHp, range, fireCdMin, fireCdMax, bounty) => {
      const gx = this.cx + lx, gz = this.cz + lz;
      const gy = this._groundY(gx, gz);
      const grp = new THREE.Group();
      grp.position.set(lx, gy, lz);

      // Sloped earthwork embankment + stepped reinforced concrete barbette
      const earthBerms = new THREE.Mesh(
        new THREE.CylinderGeometry(kind === "coast" ? 17.5 : 13.5, kind === "coast" ? 22.0 : 17.0, kind === "coast" ? 4.5 : 3.5, 8),
        matDirt
      );
      earthBerms.position.y = kind === "coast" ? 2.1 : 1.6;
      grp.add(earthBerms);

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(kind === "coast" ? 13.8 : 10.2, kind === "coast" ? 16.5 : 12.6, kind === "coast" ? 8.8 : 6.6, 8),
        matConcDk
      );
      base.position.y = kind === "coast" ? 4.4 : 3.3;
      grp.add(base);

      // Sandbagged parapet ring & ammo boxes around base rim
      const bagRingCount = kind === "coast" ? 16 : 12;
      const bagR = kind === "coast" ? 14.4 : 10.6;
      const bagY = kind === "coast" ? 9.0 : 6.8;
      for (let b = 0; b < bagRingCount; b++) {
        const ba = (b / bagRingCount) * Math.PI * 2;
        const sb = new THREE.Mesh(geoBag, matSandbag);
        sb.position.set(Math.sin(ba) * bagR, bagY, Math.cos(ba) * bagR);
        sb.rotation.y = ba + Math.PI * 0.5;
        grp.add(sb);
      }

      const turret = new THREE.Group();
      turret.position.y = kind === "coast" ? 9.0 : 7.0;
      const barrelPiv = new THREE.Group();
      turret.add(barrelPiv);

      let radarDish = null;
      let statusLed = null;
      let emitterRing = null;
      const muzzleTips = [];
      const muzzleFlashes = [];
      const barrelMeshes = [];

      if ((kind === "s400" || kind === "ciws" || kind === "radar" || kind === "ew") && this._buildCitadelInstallationGeometry) {
        const res = this._buildCitadelInstallationGeometry(kind, turret, barrelPiv, muzzleTips, muzzleFlashes, barrelMeshes, {
          matConc, matConcDk, matArmor, matGun, matRust, matRed, matAmber, matCyan, matMuzzleFlash, matSlitVoid
        });
        radarDish = res.radarDish;
        statusLed = res.statusLed;
        emitterRing = res.emitterRing;
      } else if (kind === "sam") {
        // Hardened WW2/Cold-War flak-rocket casemate launcher w/ blast shield & rusty gantry rails
        const housing = new THREE.Mesh(new THREE.BoxGeometry(9.2, 5.0, 11.4), matArmor);
        housing.position.y = 2.5; turret.add(housing);
        const sideArmorL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.8, 12.2), matRust);
        sideArmorL.position.set(-5.0, 2.9, 0); turret.add(sideArmorL);
        const sideArmorR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.8, 12.2), matRust);
        sideArmorR.position.set(5.0, 2.9, 0); turret.add(sideArmorR);
        const blastDeflector = new THREE.Mesh(new THREE.BoxGeometry(9.8, 3.6, 0.8), matConcDk);
        blastDeflector.position.set(0, 4.4, -5.6); blastDeflector.rotation.x = -0.35; turret.add(blastDeflector);

        barrelPiv.position.set(0, 5.2, 0);
        const cradle = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.1, 8.6), matGun);
        cradle.position.set(0, 0.4, 0.6); barrelPiv.add(cradle);

        for (const sx of [-2.8, -1.0, 1.0, 2.8]) {
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.72, 9.8, 8), matGun);
          tube.rotation.x = Math.PI * 0.5; tube.position.set(sx, 1.35, 1.0);
          barrelPiv.add(tube);
          const band = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.7, 8), matRust);
          band.rotation.x = Math.PI * 0.5; band.position.set(sx, 1.35, 4.6);
          barrelPiv.add(band);
          const nose = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.7, 8), matRust);
          nose.rotation.x = Math.PI * 0.5; nose.position.set(sx, 1.35, 6.5);
          barrelPiv.add(nose);
          const tip = new THREE.Object3D(); tip.position.set(sx, 1.35, 7.6); barrelPiv.add(tip);
          muzzleTips.push(tip);
        }
        barrelPiv.rotation.x = -0.48;

        // Freya/Wurzburg-style slatted steel radar array
        radarDish = new THREE.Group();
        radarDish.position.set(0, 7.8, -3.4);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 3.0, 6), matRust);
        mast.position.y = -1.2; radarDish.add(mast);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(7.4, 2.8, 0.45), matArmor);
        radarDish.add(frame);
        for (let rBar = -3; rBar <= 3; rBar++) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 0.7), matRust);
          rib.position.x = rBar * 1.05; radarDish.add(rib);
        }
        turret.add(radarDish);

        statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), matRed);
        statusLed.position.set(0, 9.7, -3.4); turret.add(statusLed);
      } else if (kind === "aa") {
        // Grimy WW2 Twin-88mm / 37mm Flak Emplacement w/ Cruciform Base, Sloped Gun Shield & Perforated Barrels
        const cruciformA = new THREE.Mesh(new THREE.BoxGeometry(14.5, 1.1, 2.2), matRust);
        cruciformA.position.y = 0.55; turret.add(cruciformA);
        const cruciformB = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 14.5), matRust);
        cruciformB.position.y = 0.55; turret.add(cruciformB);

        const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.4, 3.4, 8), matArmor);
        pedestal.position.y = 2.0; turret.add(pedestal);

        // Angled WW2 splinter gun shield w/ vision slit
        const shieldFront = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.4, 0.55), matArmor);
        shieldFront.position.set(0, 3.4, 3.8); shieldFront.rotation.x = -0.24; turret.add(shieldFront);
        const shieldL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.1, 5.2), matArmor);
        shieldL.position.set(-4.2, 3.2, 1.4); shieldL.rotation.y = 0.14; turret.add(shieldL);
        const shieldR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.1, 5.2), matArmor);
        shieldR.position.set(4.2, 3.2, 1.4); shieldR.rotation.y = -0.14; turret.add(shieldR);

        // Ready-use flak shell racks on turret deck
        for (const rx of [-5.2, 5.2]) {
          const rack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 3.2), matWood);
          rack.position.set(rx, 1.2, -1.2); turret.add(rack);
        }

        barrelPiv.position.set(0, 3.7, 2.6);
        const breech = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.8, 3.4), matGun);
        breech.position.set(0, 0, -0.4); barrelPiv.add(breech);

        for (const sx of [-1.35, 1.35]) {
          const bGroup = new THREE.Group();
          const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 4.4, 8), matArmor);
          jacket.rotation.x = Math.PI * 0.5; jacket.position.set(sx, 0, 2.8);
          bGroup.add(jacket);
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 8.2, 8), matGun);
          tube.rotation.x = Math.PI * 0.5; tube.position.set(sx, 0, 8.6);
          bGroup.add(tube);
          const brake = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 1.2, 8), matRust);
          brake.rotation.x = Math.PI * 0.5; brake.position.set(sx, 0, 13.0);
          bGroup.add(brake);

          const flash = new THREE.Mesh(new THREE.ConeGeometry(1.15, 4.2, 7), matMuzzleFlash);
          flash.rotation.x = Math.PI * 0.5; flash.position.set(sx, 0, 15.6);
          flash.visible = false;
          bGroup.add(flash);
          muzzleFlashes.push(flash);

          const tip = new THREE.Object3D(); tip.position.set(sx, 0, 13.7); bGroup.add(tip);
          muzzleTips.push(tip);
          barrelPiv.add(bGroup);
          barrelMeshes.push(bGroup);
        }

        // Optical stereoscopic rangefinder bar (instead of glowing cyan box!)
        const rangeBar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 4.6, 8), matGun);
        rangeBar.rotation.z = Math.PI * 0.5;
        rangeBar.position.set(0, 5.7, 2.9); turret.add(rangeBar);
        statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), matAmber);
        statusLed.position.set(0, 6.3, 0); turret.add(statusLed);
      } else {
        // Colossal WW2 203mm Atlantic-Wall Coastal Battery Casemate & Twin Siege Guns
        const casa = new THREE.Mesh(new THREE.BoxGeometry(16.2, 7.6, 18.0), matConc);
        casa.position.y = 3.8; turret.add(casa);
        const roofOverhang = new THREE.Mesh(new THREE.BoxGeometry(18.0, 1.6, 20.2), matConcDk);
        roofOverhang.position.set(0, 8.1, 0.8); turret.add(roofOverhang);

        // Sloped side armor cheeks & heavy armored gun mantlet
        const armorFace = new THREE.Mesh(new THREE.BoxGeometry(13.8, 6.2, 2.4), matArmor);
        armorFace.position.set(0, 3.8, 8.6); turret.add(armorFace);
        const embrasureVoid = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.2, 1.4), matSlitVoid);
        embrasureVoid.position.set(0, 4.3, 9.4); turret.add(embrasureVoid);

        // Rangefinder cupola & vent stacks on casemate roof
        const rfHood = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.0, 3.8), matArmor);
        rfHood.position.set(0, 9.6, 3.2); turret.add(rfHood);
        const rfBar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 6.4, 8), matGun);
        rfBar.rotation.z = Math.PI * 0.5; rfBar.position.set(0, 9.8, 4.2); turret.add(rfBar);

        barrelPiv.position.set(0, 4.4, 7.8);
        const heavyMantlet = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 8.4, 12), matArmor);
        heavyMantlet.rotation.z = Math.PI * 0.5;
        heavyMantlet.position.set(0, 0, 1.6); barrelPiv.add(heavyMantlet);

        for (const sx of [-2.45, 2.45]) {
          const bGroup = new THREE.Group();
          const recoilSleeve = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.35, 6.8, 10), matArmor);
          recoilSleeve.rotation.x = Math.PI * 0.5; recoilSleeve.position.set(sx, 0, 4.8);
          bGroup.add(recoilSleeve);

          const mainTube = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 1.02, 13.5, 10), matGun);
          mainTube.rotation.x = Math.PI * 0.5; mainTube.position.set(sx, 0, 14.5);
          bGroup.add(mainTube);

          const boreEvac = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 2.2, 10), matRust);
          boreEvac.rotation.x = Math.PI * 0.5; boreEvac.position.set(sx, 0, 13.2);
          bGroup.add(boreEvac);

          const muzzleBrake = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.45, 2.1), matGun);
          muzzleBrake.position.set(sx, 0, 21.8);
          bGroup.add(muzzleBrake);

          const flash = new THREE.Mesh(new THREE.ConeGeometry(2.6, 8.5, 8), matMuzzleFlash);
          flash.rotation.x = Math.PI * 0.5; flash.position.set(sx, 0, 26.8);
          flash.visible = false;
          bGroup.add(flash);
          muzzleFlashes.push(flash);

          const tip = new THREE.Object3D(); tip.position.set(sx, 0, 23.0); bGroup.add(tip);
          muzzleTips.push(tip);
          barrelPiv.add(bGroup);
          barrelMeshes.push(bGroup);
        }
        statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.75, 8, 8), matAmber);
        statusLed.position.set(0, 10.9, -2.5); turret.add(statusLed);
      }

      grp.add(turret);
      this.root.add(grp);

      const instRad = kind === "coast" ? 14.5 : (kind === "sam" ? 11.5 : 10.5);
      const instH = kind === "coast" ? 18.0 : 14.0;
      this._registerCoverBox(gx, gy, gz, instRad, instH, instRad, label, true);

      this.installations.push({
        id, kind, label,
        lx, lz, gx, gy: gy + 9.0, gz,
        hp: maxHp, maxHp, dead: false,
        range, fireCdMin, fireCdMax,
        fireCd: 1.0 + Math.random() * 1.8,
        burstLeft: 0, burstCd: 0, _muzzleIdx: 0,
        recoilOff: 0, flashTimer: 0,
        bounty,
        yaw: Math.atan2(lx, lz),
        pitch: -0.2,
        grp, turret, barrelPiv, muzzleTips, muzzleFlashes, barrelMeshes, radarDish, statusLed, emitterRing
      });
    };

    // 22 CORE DEFENSES:
    //   2x S-400 Long-Range High-Alt SAM + 3x Pantsir CIWS + 1x Early-Warning Radar + 1x EW Jammer
    //   + 3x Bastion SAM + 7x WWII AA Flak + 5x 203mm Coastal Artillery Guns
    for (let i = 0; i < 2; i++) {
      const a = (i / 2) * Math.PI * 2 + 0.18;
      addInstallation(`s400_${i + 1}`, "s400", `S-400 TRIUMF-${i + 1}`, Math.sin(a) * 340, Math.cos(a) * 340, 480, 6800, 6.2, 8.8, 22000);
    }
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 1.58;
      addInstallation(`ciws_${i + 1}`, "ciws", `PANTSIR CIWS-${i + 1}`, Math.sin(a) * 440, Math.cos(a) * 440, 340, 2150, 0.9, 1.5, 18000);
    }
    addInstallation("radar_1", "radar", "EARLY-WARNING RADAR DOME", 230, -190, 520, 0, 99, 99, 25000);
    addInstallation("ew_1", "ew", "KRASUKHA-4 EW JAMMER", -230, -190, 420, 0, 99, 99, 24000);

    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.55;
      addInstallation(`sam_${i + 1}`, "sam", `BASTION SAM-${i + 1}`, Math.sin(a) * 600, Math.cos(a) * 600, 360, 3600, 6.2, 9.0, 14000);
    }
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.22;
      addInstallation(`aa_${i + 1}`, "aa", `BASTION AA-${i + 1}`, Math.sin(a) * 980, Math.cos(a) * 980, 260, 2550, 1.35, 2.2, 9500);
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.62;
      addInstallation(`coast_${i + 1}`, "coast", `COASTAL GUN-${i + 1}`, Math.sin(a) * 1480, Math.cos(a) * 1480, 400, 2950, 3.2, 4.8, 12500);
    }

    // 4. 8 VOLUMETRIC TRACKING SPOTLIGHTS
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

    // 5. 6 UPGRADED 3-TIER AUTONOMOUS UCAV COMBAT DRONES
    //    Tier 1 (2x): ORLAN-X Scout/Harasser | Tier 2 (2x): OKHOTNIK-S Strike (Flares + AAMs)
    //    Tier 3 (2x): REAPER-X Heavy Command (Standby until DEFCON 2! Twin AAM Salvos + 6 Flares)
    const droneRoster = [
      { tier: 1, name: "ORLAN-X RECON-1",   hp: 160, spd: 158, flares: 0, bounty: 12000, xp: 300, standby: false },
      { tier: 1, name: "ORLAN-X RECON-2",   hp: 160, spd: 158, flares: 0, bounty: 12000, xp: 300, standby: false },
      { tier: 2, name: "OKHOTNIK-S STRIKE-1", hp: 280, spd: 174, flares: 3, bounty: 18000, xp: 450, standby: false },
      { tier: 2, name: "OKHOTNIK-S STRIKE-2", hp: 280, spd: 174, flares: 3, bounty: 18000, xp: 450, standby: false },
      { tier: 3, name: "REAPER-X COMMAND-1", hp: 420, spd: 192, flares: 6, bounty: 26000, xp: 650, standby: true },
      { tier: 3, name: "REAPER-X COMMAND-2", hp: 420, spd: 192, flares: 6, bounty: 26000, xp: 650, standby: true }
    ];
    for (let i = 0; i < droneRoster.length; i++) {
      const cfgD = droneRoster[i];
      const dGrp = this._buildTieredDroneMesh ? this._buildTieredDroneMesh(cfgD.tier) : new THREE.Group();
      dGrp.visible = !cfgD.standby;
      this.scene.add(dGrp);

      const orbitAng = (i / droneRoster.length) * Math.PI * 2;
      const orbitR = 1280 + (cfgD.tier - 1) * 340;
      const orbitAlt = 210 + i * 48;
      const roleMode = (i % 2 === 0) ? "flank" : "intercept";
      this.drones.push({
        id: `drone_${i + 1}`,
        tier: cfgD.tier,
        label: `[T${cfgD.tier}] ${cfgD.name}`,
        mesh: dGrp,
        gx: this.cx + Math.sin(orbitAng) * orbitR,
        gy: orbitAlt,
        gz: this.cz + Math.cos(orbitAng) * orbitR,
        vx: 0, vy: 0, vz: 0,
        yaw: orbitAng + Math.PI * 0.5,
        pitch: 0, roll: 0,
        orbitAng, orbitR, orbitAlt,
        orbitDir: (i % 2 === 0) ? 1 : -1,
        roleMode,
        tacticState: "patrol", // "patrol" | "dive_attack" | "break_off"
        tacticTimer: 1.5 + i * 0.7,
        hp: cfgD.hp, maxHp: cfgD.hp,
        baseSpd: cfgD.spd,
        flaresLeft: cfgD.flares, maxFlares: cfgD.flares, flareCd: 0,
        bounty: cfgD.bounty, xp: cfgD.xp,
        _standby: cfgD.standby,
        dead: cfgD.standby, respawnTimer: 0,
        gunCd: 1.2 + i * 0.35, mslCd: 7.5 + i * 2.0
      });
    }

    // v32.41.1 PERF: Collapse ~2,200 unmerged Bastion-140 static meshes (trenches, sandbags, boulders,
    // blast walls, ruins, hedgehogs, barbettes, gold bars & static turret/barrel/radar assemblies) into
    // ~100 batched draw calls! Eliminates the 2,498-draw-call WebGL CPU bottleneck during fortress raids.
    if (KK.mergeStaticGroup) {
      const rootSkip = new Set();
      if (this.vaultShield) rootSkip.add(this.vaultShield);
      if (this.goldPileGroup) {
        rootSkip.add(this.goldPileGroup);
        const goldSkip = new Set();
        if (this.goldBeacon) goldSkip.add(this.goldBeacon);
        if (this.goldHalo) goldSkip.add(this.goldHalo);
        KK.mergeStaticGroup(this.goldPileGroup, goldSkip, { castShadow: false, receiveShadow: false });
      }
      for (let i = 0; i < this.spotlights.length; i++) {
        if (this.spotlights[i] && this.spotlights[i].piv) rootSkip.add(this.spotlights[i].piv);
      }
      for (let i = 0; i < this.pillboxes.length; i++) {
        const pb = this.pillboxes[i];
        if (!pb || !pb.turret) continue;
        rootSkip.add(pb.turret);
        const pbSkip = new Set();
        if (pb.statusLed) pbSkip.add(pb.statusLed);
        if (pb.barrelMeshes) for (let j = 0; j < pb.barrelMeshes.length; j++) pbSkip.add(pb.barrelMeshes[j]);
        if (pb.muzzleFlashes) for (let j = 0; j < pb.muzzleFlashes.length; j++) pbSkip.add(pb.muzzleFlashes[j]);
        KK.mergeStaticGroup(pb.turret, pbSkip, { castShadow: false, receiveShadow: true });
      }
      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (!inst || !inst.turret) continue;
        rootSkip.add(inst.turret);
        const tSkip = new Set();
        if (inst.barrelPiv) tSkip.add(inst.barrelPiv);
        if (inst.radarDish) tSkip.add(inst.radarDish);
        if (inst.statusLed) tSkip.add(inst.statusLed);
        if (inst.emitterRing) tSkip.add(inst.emitterRing);
        KK.mergeStaticGroup(inst.turret, tSkip, { castShadow: false, receiveShadow: true });
        if (inst.radarDish) {
          const rSkip = inst.emitterRing ? new Set([inst.emitterRing]) : null;
          KK.mergeStaticGroup(inst.radarDish, rSkip, { castShadow: false, receiveShadow: true });
        }
        if (inst.barrelPiv) {
          const bpSkip = new Set();
          if (inst.barrelMeshes) {
            for (let j = 0; j < inst.barrelMeshes.length; j++) {
              const bm = inst.barrelMeshes[j];
              bpSkip.add(bm);
              if (bm && bm.isGroup) {
                const bmSkip = new Set();
                if (inst.muzzleFlashes) for (let k = 0; k < inst.muzzleFlashes.length; k++) bmSkip.add(inst.muzzleFlashes[k]);
                KK.mergeStaticGroup(bm, bmSkip, { castShadow: false, receiveShadow: true });
              }
            }
          }
          if (inst.muzzleFlashes) for (let j = 0; j < inst.muzzleFlashes.length; j++) bpSkip.add(inst.muzzleFlashes[j]);
          KK.mergeStaticGroup(inst.barrelPiv, bpSkip, { castShadow: false, receiveShadow: true });
        }
      }
      KK.mergeStaticGroup(this.root, rootSkip, { castShadow: false, receiveShadow: true });
    }

    // Rebuild world spatial hash once so player/vehicles physically collide with all new cover!
    if (this.world && typeof this.world._buildBuildingSpatialGrid === "function") {
      this.world._buildBuildingSpatialGrid();
    }
  }

  getAliveDefenseCount() {
    let c = 0;
    for (let i = 0; i < this.installations.length; i++) {
      if (!this.installations[i].dead) c++;
    }
    return c;
  }

  appendRadarTargets(out, originX, originY, originZ, maxRange, airOnly = false, passSector = null) {
    const jammed = this.isRadarJammed ? this.isRadarJammed(originX, originZ) : false;
    if (!airOnly) {
      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (inst.dead) continue;
        const d = Math.hypot(inst.gx - originX, inst.gy - originY, inst.gz - originZ);
        // EW Jammer suppresses distant radar locks (>2.4 km) EXCEPT the EW Jammer itself (Home-on-Jam!)
        const effLim = (jammed && inst.kind !== "ew") ? 2400 : Math.max(maxRange, 6400);
        if (d <= effLim && (!passSector || passSector(inst.gx, inst.gz))) {
          out.push({
            id: "fort:" + inst.id,
            kind: "GND",
            source: "fortress_inst",
            name: (jammed && inst.kind === "ew") ? `${inst.label} [HOME-ON-JAM]` : inst.label,
            gx: inst.gx, gy: inst.gy + 3.0, gz: inst.gz,
            vx: 0, vy: 0, vz: 0,
            dist: d, hp: inst.hp, maxHp: inst.maxHp, ref: inst
          });
        }
      }
      for (let i = 0; i < this.pillboxes.length; i++) {
        const pb = this.pillboxes[i];
        if (pb.dead) continue;
        const rDt = this._lastStepDt || 0.016;
        if (pb.recoilOff > 0) {
          pb.recoilOff = Math.max(0, pb.recoilOff - rDt * 6.5);
          if (pb.barrelMeshes) {
            for (let bm = 0; bm < pb.barrelMeshes.length; bm++) {
              pb.barrelMeshes[bm].position.z = 10.2 - pb.recoilOff;
            }
          }
        }
        if (pb.flashTimer > 0) {
          pb.flashTimer -= rDt;
          if (pb.flashTimer <= 0 && pb.muzzleFlashes) {
            for (let mf = 0; mf < pb.muzzleFlashes.length; mf++) pb.muzzleFlashes[mf].visible = false;
          }
        }
        const d = Math.hypot(pb.gx - originX, pb.gy - originY, pb.gz - originZ);
        if (d <= Math.min(maxRange, 2200) && (!passSector || passSector(pb.gx, pb.gz))) {
          out.push({
            id: "fort:" + pb.id,
            kind: "GND",
            source: "fortress_inst",
            name: pb.label,
            gx: pb.gx, gy: pb.gy + 1.5, gz: pb.gz,
            vx: 0, vy: 0, vz: 0,
            dist: d, hp: pb.hp, maxHp: pb.maxHp, ref: pb
          });
        }
      }
    }
    for (let i = 0; i < this.drones.length; i++) {
      const dr = this.drones[i];
      if (dr.dead || dr._standby) continue;
      const d = Math.hypot(dr.gx - originX, dr.gy - originY, dr.gz - originZ);
      const dLim = jammed ? 3400 : Math.max(maxRange, 5600);
      if (d <= dLim && (!passSector || passSector(dr.gx, dr.gz))) {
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
    if (this.interceptors) {
      for (let i = 0; i < this.interceptors.length; i++) {
        const jet = this.interceptors[i];
        if (jet.dead) continue;
        const d = Math.hypot(jet.gx - originX, jet.gy - originY, jet.gz - originZ);
        if (d <= Math.max(maxRange, 11500) && (!passSector || passSector(jet.gx, jet.gz))) {
          out.push({
            id: "fort:" + jet.id,
            kind: "AIR",
            source: "fortress_interceptor",
            name: jet.label,
            gx: jet.gx, gy: jet.gy, gz: jet.gz,
            vx: jet.vx || 0, vy: jet.vy || 0, vz: jet.vz || 0,
            dist: d, hp: jet.hp, maxHp: jet.maxHp, ref: jet
          });
        }
      }
    }
  }

  checkProjectileHit(ox, oy, oz, dx, dy, dz, maxDist, dmg, calMm, game) {
    let bestT = maxDist + 14.0, best = null;
    for (let i = 0; i < this.installations.length; i++) {
      const inst = this.installations[i];
      if (inst.dead) continue;
      const vx = inst.gx - ox, vy = (inst.gy + 2.0) - oy, vz = inst.gz - oz;
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj < 2 || proj > bestT) continue;
      const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
      const rad = inst.kind === "coast" ? 14.0 : (inst.kind === "radar" || inst.kind === "s400" ? 13.0 : 11.0);
      if (px * px + py * py + pz * pz <= rad * rad) {
        bestT = proj;
        const clampedT = Math.min(proj, maxDist);
        best = { kind: "inst", obj: inst, t: clampedT, x: ox + dx * clampedT, y: oy + dy * clampedT, z: oz + dz * clampedT };
      }
    }
    for (let i = 0; i < this.pillboxes.length; i++) {
      const pb = this.pillboxes[i];
      if (pb.dead) continue;
      const vx = pb.gx - ox, vy = (pb.gy + 1.0) - oy, vz = pb.gz - oz;
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj < 2 || proj > bestT) continue;
      const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
      if (px * px + py * py + pz * pz <= 9.5 * 9.5) {
        bestT = proj;
        const clampedT = Math.min(proj, maxDist);
        best = { kind: "pillbox", obj: pb, t: clampedT, x: ox + dx * clampedT, y: oy + dy * clampedT, z: oz + dz * clampedT };
      }
    }
    for (let i = 0; i < this.drones.length; i++) {
      const dr = this.drones[i];
      if (dr.dead || dr._standby) continue;
      const vx = dr.gx - ox, vy = dr.gy - oy, vz = dr.gz - oz;
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj < 2 || proj > bestT) continue;
      const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
      if (px * px + py * py + pz * pz <= 11.5 * 11.5) {
        bestT = proj;
        const clampedT = Math.min(proj, maxDist);
        best = { kind: "drone", obj: dr, t: clampedT, x: ox + dx * clampedT, y: oy + dy * clampedT, z: oz + dz * clampedT };
      }
    }
    if (this.interceptors) {
      for (let i = 0; i < this.interceptors.length; i++) {
        const jet = this.interceptors[i];
        if (jet.dead) continue;
        const vx = jet.gx - ox, vy = jet.gy - oy, vz = jet.gz - oz;
        const proj = vx * dx + vy * dy + vz * dz;
        if (proj < 2 || proj > bestT) continue;
        const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
        if (px * px + py * py + pz * pz <= 13.5 * 13.5) {
          bestT = proj;
          const clampedT = Math.min(proj, maxDist);
          best = { kind: "interceptor", obj: jet, t: clampedT, x: ox + dx * clampedT, y: oy + dy * clampedT, z: oz + dz * clampedT };
        }
      }
    }
    if (!best) return null;
    if (best.kind === "interceptor" && this.damageInterceptor) {
      this.damageInterceptor(best.obj, dmg, game);
    } else {
      this.damageTarget(best.obj.id, dmg, game, false);
    }
    if (game && game.particles) {
      game.particles.emitCrashBurst(best.x, best.y, best.z, calMm >= 100 ? 2.8 : 1.3, "rock", game.weather ? game.weather.weather : "clear");
    }
    return best;
  }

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
    for (let i = 0; i < this.pillboxes.length; i++) {
      const pb = this.pillboxes[i];
      if (pb.dead) continue;
      const d = Math.hypot(pb.gx - gx, pb.gy - gy, pb.gz - gz);
      if (d <= radius + 9.0) {
        this.damageTarget(pb.id, dmg * Math.max(0.5, 1.0 - d / (radius + 11.0)), game, false);
        anyHit = true;
      }
    }
    for (let i = 0; i < this.drones.length; i++) {
      const dr = this.drones[i];
      if (dr.dead || dr._standby) continue;
      const d = Math.hypot(dr.gx - gx, dr.gy - gy, dr.gz - gz);
      if (d <= radius + 13.0) {
        this.damageTarget(dr.id, dmg, game, false);
        anyHit = true;
      }
    }
    if (this.interceptors && this.damageInterceptor) {
      for (let i = 0; i < this.interceptors.length; i++) {
        const jet = this.interceptors[i];
        if (jet.dead) continue;
        const d = Math.hypot(jet.gx - gx, jet.gy - gy, jet.gz - gz);
        if (d <= radius + 15.0) {
          this.damageInterceptor(jet, dmg * 0.72, game);
          anyHit = true;
        }
      }
    }
    return anyHit;
  }

  damageTarget(targetId, dmg, game, fromRemote = false) {
    let target = this.installations.find((x) => x.id === targetId);
    let isDrone = false;
    let isPillbox = false;
    if (!target) {
      target = this.pillboxes.find((x) => x.id === targetId);
      isPillbox = !!target;
    }
    if (!target) {
      target = this.drones.find((x) => x.id === targetId);
      isDrone = !!target;
    }
    if (!target || target.dead) return false;

    const isAuth = !game || !game.network || game.network.mode === "offline" || game.network.isHost;
    if (!fromRemote && game && game.network && game.network.mode !== "offline" && !isAuth) {
      game.network.send({ type: "fortress_hit", targetId, dmg: Math.round(dmg) });
    }

    target.hp = Math.max(0, target.hp - dmg);
    const killed = (target.hp <= 0);

    if (!fromRemote && game && game.showCombatHitmarker) {
      game.showCombatHitmarker(killed ? "kill" : "pen", killed ? `DESTROYED ${target.label}!` : `${target.label} (${Math.round(target.hp)} HP)`);
    }

    if (killed) {
      this._markDestroyed(target, isDrone, game, !fromRemote, isPillbox);
    }
    return true;
  }

  _markDestroyed(target, isDrone, game, grantReward = true, isPillbox = false) {
    if (target.dead) return;
    target.dead = true;
    target.hp = 0;
    if (isDrone) {
      target.mesh.visible = false;
      target.respawnTimer = 42.0;
      if (game && game.planes && game.planes._spawnPlaneExplosionDebris) {
        game.planes._spawnPlaneExplosionDebris(target.gx, target.gy, target.gz, target.vx, target.vy, target.vz, "#181c22", "#ff2b44", game);
      }
      if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.8);
      if (grantReward && game) {
        const dCash = target.bounty || 12000;
        const dXp = target.xp || 320;
        game.money = (game.money || 0) + dCash;
        if (game.progression) {
          game.progression.addXp(dXp, `Shot down ${target.label}`);
          game.progression.unlock("fortress_drone");
        }
        if (game.planes && game.planes.showCritBanner) {
          game.planes.showCritBanner("💥 TARGET DESTROYED", "kill", `${target.label}  •  +$${dCash.toLocaleString()}  •  +${dXp} XP`);
        }
      }
    } else if (isPillbox) {
      if (target.turret) {
        target.turret.rotation.x = 0.35;
        target.turret.traverse((o) => {
          if (o.isMesh) {
            if (!o.userData._origMat) o.userData._origMat = o.material;
            o.material = this._matChar;
          }
        });
      }
      if (target.statusLed) target.statusLed.visible = false;
      if (game && game.particles) {
        game.particles.emitCrashBurst(target.gx, target.gy + 2, target.gz, 4.6, "rock", game.weather ? game.weather.weather : "clear");
      }
      if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.88);
      if (grantReward && game) {
        game.money = (game.money || 0) + (target.bounty || 5500);
        if (game.progression) game.progression.addXp(180, `Cleared ${target.label}`);
        if (game.planes && game.planes.showCritBanner) {
          game.planes.showCritBanner("💥 TARGET DESTROYED", "kill", `${target.label} CLEARED  •  +$${(target.bounty || 5500).toLocaleString()}  •  +180 XP`);
        }
      }
    } else {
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
      if (target.emitterRing) target.emitterRing.visible = false;
      if (game && game.particles) {
        game.particles.emitCrashBurst(target.gx, target.gy + 4, target.gz, 6.2, "rock", game.weather ? game.weather.weather : "clear");
      }
      if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.1);
      const rem = this.getAliveDefenseCount();
      const tot = this.getTotalDefenseCount ? this.getTotalDefenseCount() : this.installations.length;
      if (grantReward && game) {
        game.money = (game.money || 0) + (target.bounty || 10000);
        if (game.progression) {
          game.progression.addXp(450, `Destroyed ${target.label}`);
          if (target.kind === "sam" || target.kind === "s400") game.progression.unlock("fortress_sam");
          else if (target.kind === "aa" || target.kind === "ciws") game.progression.unlock("fortress_aa");
          else if (target.kind === "coast") game.progression.unlock("fortress_coast");
        }
      }
      if (rem === 0 && !this.vaultUnlocked) {
        this._unlockGoldVault(game);
      } else if (grantReward && game && game.planes && game.planes.showCritBanner) {
        let extra = `${rem}/${tot} DEFENSES LEFT`;
        if (target.kind === "radar") extra = "S-400 RANGE HALVED!";
        else if (target.kind === "ew") extra = "RADAR JAMMING CLEARED!";
        game.planes.showCritBanner("💥 TARGET DESTROYED", "kill", `${target.label}  •  +$${(target.bounty || 10000).toLocaleString()}  •  ${extra}`);
      }
    }
  }

  _unlockGoldVault(game) {
    this.vaultUnlocked = true;
    this.goldClaimed = false;
    this.resetTimer = 900.0;
    if (this.vaultShield) this.vaultShield.visible = false;
    if (this.goldBeacon) this.goldBeacon.visible = true;
    for (let i = 0; i < this.drones.length; i++) {
      if (!this.drones[i].dead) this._markDestroyed(this.drones[i], true, game, false);
    }
    if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.3);
    if (game && game.progression) game.progression.unlock("fortress_clear");
    if (game && game.ui && !this._vaultNotified) {
      this._vaultNotified = true;
      const tot = this.getTotalDefenseCount ? this.getTotalDefenseCount() : this.installations.length;
      game.ui.toast(`🏆 BASTION-140 NEUTRALIZED! ALL ${tot} DEFENSES DESTROYED! Hold at the Central Vault for 10s to extract $7,000,000 before rebuild in 15:00!`, false);
    }
  }

  getRebuildTimeString() {
    const s = Math.max(0, Math.ceil(this.resetTimer || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  getVaultPrompt(px, py, pz) {
    const d = Math.hypot(px - this.cx, pz - this.cz);
    if (d > 52) return null;
    if (this.goldClaimed) {
      return { canClaim: false, label: `🏆 BASTION-140 VAULT EXTRACTED! AI Fortress rebuilds in ${this.getRebuildTimeString()}` };
    }
    if (!this.vaultUnlocked) {
      const rem = this.getAliveDefenseCount();
      const tot = this.getTotalDefenseCount ? this.getTotalDefenseCount() : this.installations.length;
      return { canClaim: false, label: `🔒 VAULT SHIELD LOCKED — Destroy all ${rem}/${tot} Fortress Defenses to unlock $7,000,000 Gold!` };
    }
    if (this._extractActive) {
      return { canClaim: false, label: `⏳ EXTRACTING $7,000,000 GOLD BULLION... ${Math.max(0, this._extractTimer).toFixed(1)}s — HOLD POSITION!` };
    }
    return { canClaim: true, label: `🏆 PRESS [F] TO BEGIN 10s EXTRACTION OF $7,000,000 GOLD! (AI Rebuild: ${this.getRebuildTimeString()})` };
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
      const tot = this.getTotalDefenseCount ? this.getTotalDefenseCount() : this.installations.length;
      if (game.ui) game.ui.toast(`🔒 AI SHIELD ACTIVE! Destroy remaining ${rem}/${tot} defenses first!`, true);
      return true;
    }
    if (ap && !ap.onGround && ap.agl > 18) {
      if (game.ui) game.ui.toast("🛬 Land or hover low (<18m) over the Gold Vault to extract the $7,000,000 bullion!", true);
      return true;
    }
    if (!this._extractActive) {
      this._extractActive = true;
      this._extractTimer = 10.0;
      if (game.ui) game.ui.toast("⏳ VAULT EXTRACTION STARTED! Hold the pad for 10 seconds to secure $7,000,000!", true);
    }
    return true;
  }

  _applyGoldClaim(game, claimerName, fromRemote = false) {
    if (this.goldClaimed) return;
    this.goldClaimed = true;
    this._extractActive = false;
    this._extractTimer = 0;
    if (this.resetTimer <= 0) this.resetTimer = 900.0;
    if (this.goldPileGroup) this.goldPileGroup.visible = false;
    if (this._goldCollider) this._goldCollider.yMax = this._goldCollider.yMin - 10;
    if (game) {
      const ap = game.planes && game.planes.activePlane;
      const ab = game.boats && game.boats.activeBoat;
      const px = ap ? ap.gx : (ab ? ab.gx : (game.onFoot ? game.playerFoot.x : game.vehicle.pos.x));
      const pz = ap ? ap.gz : (ab ? ab.gz : (game.onFoot ? game.playerFoot.z : game.vehicle.pos.z));
      const inRaidZone = !fromRemote || (Math.hypot(px - this.cx, pz - this.cz) < 3400);
      if (inRaidZone) {
        game.money = (game.money || 0) + this.rewardCash;
        if (game.progression) {
          game.progression.addXp(4000, "Extracted Bastion-140 $7M Gold Vault");
          game.progression.unlock("fortress_gold");
        }
        if (game.audio && game.audio.playCash) game.audio.playCash();
        if (game.ui) {
          game.ui.toast(`💰🏆 ${claimerName} EXTRACTED BASTION-140 GOLD VAULT! +$${this.rewardCash.toLocaleString()} CASH & +4,000 XP!`);
        }
      } else if (game.ui) {
        game.ui.toast(`🏆 ${claimerName} raided Bastion-140 and extracted the $${this.rewardCash.toLocaleString()} Gold Vault!`);
      }
    }
  }

  _resetFortress(game = null) {
    this.vaultUnlocked = false;
    this.goldClaimed = false;
    this._vaultNotified = false;
    this._extractActive = false;
    this._extractTimer = 0;
    this._defcon3Triggered = false;
    this._defcon2Triggered = false;
    this._defcon1Triggered = false;
    this.resetTimer = 0;
    if (this.vaultShield) this.vaultShield.visible = true;
    if (this.goldPileGroup) this.goldPileGroup.visible = true;
    if (this._goldCollider && this._goldCollider._origYMax !== undefined) this._goldCollider.yMax = this._goldCollider._origYMax;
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
      if (inst.emitterRing) inst.emitterRing.visible = true;
    }
    for (const pb of this.pillboxes) {
      pb.dead = false;
      pb.hp = pb.maxHp;
      if (pb.turret) {
        pb.turret.rotation.set(0, pb.baseYaw, 0);
        pb.turret.traverse((o) => {
          if (o.isMesh && o.userData._origMat) o.material = o.userData._origMat;
        });
      }
      if (pb.statusLed) pb.statusLed.visible = true;
    }
    for (const dr of this.drones) {
      const standby = (dr.tier === 3);
      dr._standby = standby;
      dr.dead = standby;
      dr.hp = dr.maxHp;
      dr.flaresLeft = dr.maxFlares || 0;
      dr.respawnTimer = 0;
      if (dr.mesh) dr.mesh.visible = !standby;
    }
    if (this.interceptors) {
      for (const jet of this.interceptors) {
        if (jet.mesh && jet.mesh.parent) jet.mesh.parent.remove(jet.mesh);
      }
      this.interceptors.length = 0;
    }
    if (game && game.ui) {
      const tot = this.getTotalDefenseCount ? this.getTotalDefenseCount() : this.installations.length;
      game.ui.toast(`☠ BASTION-140 IRON CITADEL REBUILT ALL ${tot} DEFENSES, INTERCEPTOR WING & RESTOCKED THE $7,000,000 GOLD VAULT!`, true);
    }
  }

  exportSyncState() {
    return {
      u: this.vaultUnlocked ? 1 : 0,
      c: this.goldClaimed ? 1 : 0,
      rt: Math.max(0, Math.round(this.resetTimer || 0)),
      inst: this.installations.map((x) => (x.dead ? 0 : Math.round(x.hp))),
      pb: this.pillboxes.map((p) => (p.dead ? 0 : Math.round(p.hp))),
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
    if (Array.isArray(data.pb)) {
      for (let i = 0; i < Math.min(data.pb.length, this.pillboxes.length); i++) {
        const hpVal = data.pb[i];
        const pb = this.pillboxes[i];
        if (hpVal <= 0 && !pb.dead) this._markDestroyed(pb, false, game, false, true);
        else if (hpVal > 0 && pb.dead) {
          pb.dead = false; pb.hp = hpVal;
          if (pb.turret) {
            pb.turret.rotation.set(0, pb.baseYaw, 0);
            pb.turret.traverse((o) => { if (o.isMesh && o.userData._origMat) o.material = o.userData._origMat; });
          }
          if (pb.statusLed) pb.statusLed.visible = true;
        } else {
          pb.hp = hpVal;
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

  _ensureAudioCtx(game) {
    if (typeof window === "undefined") return null;
    if (game && game.audio && game.audio.ctx) return game.audio.ctx;
    if (this._fallbackAudioCtx) {
      if (this._fallbackAudioCtx.state === "suspended") {
        this._fallbackAudioCtx.resume().catch(() => {});
      }
      return this._fallbackAudioCtx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      this._fallbackAudioCtx = new AC();
      return this._fallbackAudioCtx;
    } catch (_) {
      return null;
    }
  }

  _getNoiseBuffer(ctx) {
    if (!ctx) return null;
    if (this._noiseBuf && this._noiseBuf.sampleRate === ctx.sampleRate) return this._noiseBuf;
    const len = ctx.sampleRate * 1.5;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this._noiseBuf = buf;
    return buf;
  }

  _scheduleDelayedEcho(delaySec, kind, gainScale, dist) {
    if (delaySec <= 0.02 || delaySec > 3.5) return;
    this._delayedEchoes.push({ t: delaySec, kind, gainScale, dist });
  }

  _playWw2Sound(kind, intensity = 1.0, dist = 120, game = null) {
    const atten = Math.max(0.05, Math.min(1.0, 1.0 - dist / 2600));
    const vol = Math.max(0.02, Math.min(1.0, intensity * atten));
    if (vol <= 0.025) return;
    const nowMs = performance.now();
    if (!this._sfxLastMs) this._sfxLastMs = {};
    const minGap = (kind === "mg_rip" || kind === "flak_fire" || kind === "flak_burst") ? 85 : 55;
    if (nowMs - (this._sfxLastMs[kind] || 0) < minGap) return;
    this._sfxLastMs[kind] = nowMs;

    // Prefer dedicated game.audio hooks when present, but layer procedural WW2 foley & delayed echoes
    if (game && game.audio) {
      if (kind === "coast_fire" && game.audio.playTank125mmBlast) {
        game.audio.playTank125mmBlast(155, dist);
      } else if (kind === "flak_fire" && game.audio.playFlakBurst) {
        game.audio.playFlakBurst(Math.max(0.25, vol * 0.85));
      } else if (kind === "flak_burst" && game.audio.playFlakBurst) {
        game.audio.playFlakBurst(Math.max(0.32, vol));
      } else if (kind === "mg_rip" && game.audio.playKPVTShot) {
        game.audio.playKPVTShot(12.7, dist);
      } else if (kind === "shell_whistle" && game.audio.playShellWhistle) {
        game.audio.playShellWhistle(203);
      } else if (kind === "bullet_crack" && game.audio.playBulletCrack) {
        game.audio.playBulletCrack(intensity > 0.7);
      } else if (kind === "heavy_thud" && game.audio.playArtilleryExplosion) {
        game.audio.playArtilleryExplosion(Math.max(0.35, vol));
      }
    }

    const ctx = this._ensureAudioCtx(game);
    if (!ctx || ctx.state === "suspended") return;
    const now = ctx.currentTime;
    const noise = this._getNoiseBuffer(ctx);

    try {
      if (kind === "coast_fire" || kind === "heavy_thud") {
        // Deep low-end concussion boom + filtered blast roar
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(kind === "coast_fire" ? 92 : 76, now);
        osc.frequency.exponentialRampToValueAtTime(24, now + 0.52);
        gain.gain.setValueAtTime(0.32 * vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.58);

        if (noise) {
          const src = ctx.createBufferSource();
          src.buffer = noise;
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(kind === "coast_fire" ? 480 : 340, now);
          filter.frequency.exponentialRampToValueAtTime(75, now + 0.65);
          const nGain = ctx.createGain();
          nGain.gain.setValueAtTime(0.28 * vol, now);
          nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
          src.connect(filter); filter.connect(nGain); nGain.connect(ctx.destination);
          src.start(now); src.stop(now + 0.70);
        }
        // Distant cliff/valley echo
        if (dist > 140) {
          this._scheduleDelayedEcho(Math.min(1.6, dist / 650), "echo_rumble", vol * 0.45, dist);
        }
      } else if (kind === "echo_rumble" && noise) {
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(220, now);
        filter.frequency.exponentialRampToValueAtTime(65, now + 0.85);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.18 * vol, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.90);
        src.connect(filter); filter.connect(g); g.connect(ctx.destination);
        src.start(now); src.stop(now + 0.92);
      } else if (kind === "mg_rip") {
        // Punchy WW2 bunker MG snap + metallic bark
        if (noise) {
          const src = ctx.createBufferSource();
          src.buffer = noise;
          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.frequency.setValueAtTime(1150 + Math.random() * 350, now);
          bp.Q.value = 1.6;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.16 * vol, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
          src.connect(bp); bp.connect(g); g.connect(ctx.destination);
          src.start(now); src.stop(now + 0.09);
        }
        const punch = ctx.createOscillator();
        const pg = ctx.createGain();
        punch.type = "sawtooth";
        punch.frequency.setValueAtTime(175, now);
        punch.frequency.exponentialRampToValueAtTime(48, now + 0.07);
        pg.gain.setValueAtTime(0.11 * vol, now);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        punch.connect(pg); pg.connect(ctx.destination);
        punch.start(now); punch.stop(now + 0.08);
      } else if (kind === "flak_fire" || kind === "flak_burst") {
        // Sharp flak crack + hollow sky crump
        if (noise) {
          const src = ctx.createBufferSource();
          src.buffer = noise;
          const filter = ctx.createBiquadFilter();
          filter.type = kind === "flak_burst" ? "bandpass" : "highpass";
          filter.frequency.setValueAtTime(kind === "flak_burst" ? 360 : 620, now);
          const g = ctx.createGain();
          g.gain.setValueAtTime((kind === "flak_burst" ? 0.26 : 0.17) * vol, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + (kind === "flak_burst" ? 0.42 : 0.16));
          src.connect(filter); filter.connect(g); g.connect(ctx.destination);
          src.start(now); src.stop(now + 0.45);
        }
      } else if (kind === "shell_whistle") {
        // Descending/shrieking incoming artillery whistle
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1480, now);
        osc.frequency.exponentialRampToValueAtTime(410, now + 0.65);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.11 * vol, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.70);
      } else if (kind === "bullet_crack" && noise) {
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.setValueAtTime(1850, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.19 * vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        src.connect(hp); hp.connect(g); g.connect(ctx.destination);
        src.start(now); src.stop(now + 0.06);
      } else if (kind === "wreck_crackle" && noise) {
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(2400 + Math.random() * 1400, now);
        bp.Q.value = 3.2;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.045 * vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        src.connect(bp); bp.connect(g); g.connect(ctx.destination);
        src.start(now); src.stop(now + 0.065);
      }
    } catch (_) {}
  }

  _getMuzzleWorldPos(inst) {
    if (inst && inst.muzzleTips && inst.muzzleTips.length > 0) {
      this.root.updateMatrixWorld(true);
      const tip = inst.muzzleTips[(inst._muzzleIdx || 0) % inst.muzzleTips.length];
      inst._muzzleIdx = ((inst._muzzleIdx || 0) + 1) % inst.muzzleTips.length;
      tip.getWorldPosition(this._tmpV1);
      return {
        x: this._tmpV1.x + (this.world ? this.world.originX : 0),
        y: this._tmpV1.y,
        z: this._tmpV1.z + (this.world ? this.world.originZ : 0)
      };
    }
    return { x: inst.gx, y: inst.gy + 4.5, z: inst.gz };
  }

  _buildShellMesh(kind) {
    if (!this._shellTemplates) {
      const matSteel  = new THREE.MeshStandardMaterial({ color: 0x202326, roughness: 0.38, metalness: 0.85 });
      const matCopper = new THREE.MeshStandardMaterial({ color: 0x9e532b, roughness: 0.42, metalness: 0.82 });
      const matBrass  = new THREE.MeshStandardMaterial({ color: 0x8f7438, roughness: 0.45, metalness: 0.78 });
      const matGlow203 = new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
      const matGlowAA  = new THREE.MeshBasicMaterial({ color: 0xff3b1f, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false });
      const matGlowMG  = new THREE.MeshBasicMaterial({ color: 0xffc83d, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });

      // 1. Heavy 203mm AP/HE Naval/Coastal Shell: Ogive steel warhead + copper driving band + hot base tracer
      const gCoast = new THREE.Group();
      const nose203 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.35, 10), matSteel);
      nose203.rotation.x = Math.PI * 0.5; nose203.position.z = 1.45; gCoast.add(nose203);
      const body203 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 1.85, 10), matSteel);
      body203.rotation.x = Math.PI * 0.5; body203.position.z = -0.15; gCoast.add(body203);
      const band203 = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 10), matCopper);
      band203.rotation.x = Math.PI * 0.5; band203.position.z = -0.75; gCoast.add(band203);
      const tracer203 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 3.6, 8), matGlow203);
      tracer203.rotation.x = -Math.PI * 0.5; tracer203.position.z = -2.85; gCoast.add(tracer203);

      // 2. 37mm/88mm Flak Shell: Dark steel projectile + brass collar + crimson-orange phosphorus tail
      const gAA = new THREE.Group();
      const noseAA = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.65, 8), matSteel);
      noseAA.rotation.x = Math.PI * 0.5; noseAA.position.z = 0.72; gAA.add(noseAA);
      const bodyAA = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.85, 8), matBrass);
      bodyAA.rotation.x = Math.PI * 0.5; bodyAA.position.z = -0.02; gAA.add(bodyAA);
      const tracerAA = new THREE.Mesh(new THREE.ConeGeometry(0.14, 2.8, 7), matGlowAA);
      tracerAA.rotation.x = -Math.PI * 0.5; tracerAA.position.z = -1.85; gAA.add(tracerAA);

      // 3. 12.7mm/7.92mm MG Armor-Piercing Tracer: Copper jacket tip + burning magnesium tail streak
      const gMG = new THREE.Group();
      const tipMG = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.38, 6), matCopper);
      tipMG.rotation.x = Math.PI * 0.5; tipMG.position.z = 0.36; gMG.add(tipMG);
      const tracerMG = new THREE.Mesh(new THREE.ConeGeometry(0.06, 2.4, 6), matGlowMG);
      tracerMG.rotation.x = -Math.PI * 0.5; tracerMG.position.z = -1.02; gMG.add(tracerMG);

      this._shellTemplates = { coast: gCoast, aa: gAA, mg: gMG };
    }
    return this._shellTemplates[kind].clone();
  }

  _fireFortressShell(ox, oy, oz, vx, vy, vz, kind, game, fuseDist = 0) {
    if (this.activeShells.length >= 72) return;
    const col = kind === "coast" ? 0xff7b1c : (kind === "mg" ? 0xffb833 : 0xff331a);
    if (!this._shellPool) this._shellPool = { coast: [], aa: [], mg: [] };
    const pool = this._shellPool[kind] || (this._shellPool[kind] = []);
    let mesh = pool.length > 0 ? pool.pop() : null;
    if (!mesh) {
      mesh = this._buildShellMesh(kind);
      this.scene.add(mesh);
    } else {
      mesh.visible = true;
    }
    this.world.toLocal(ox, oy, oz, mesh.position);
    mesh.lookAt(mesh.position.x + vx, mesh.position.y + vy, mesh.position.z + vz);
    this.activeShells.push({
      mesh, kind,
      gx: ox, gy: oy, gz: oz,
      vx, vy, vz,
      traveled: 0,
      smokeAccum: 0,
      fuseDist: fuseDist || 0,
      life: kind === "coast" ? 8.5 : (kind === "mg" ? 2.2 : 3.4),
      nearMissDone: false,
      whistleDone: false
    });
    // Lean muzzle blast puff (avoid particle flooding during intense AA/MG fire!)
    if (game && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
      const spd = Math.hypot(vx, vy, vz) || 1;
      const nx = vx / spd, ny = vy / spd, nz = vz / spd;
      if (kind === "coast") {
        game.particles.emitRGB(ox, oy, oz, nx * 14, ny * 14 + 2.5, nz * 14, 1.0, 0.55, 0.14, 7.2, 0.2, 0.28);
        game.particles.emitRGB(ox, oy, oz, nx * 6, ny * 6 + 2.0, nz * 6, 0.22, 0.21, 0.20, 6.0, -0.35, 1.8);
      } else if (kind === "aa" && Math.random() < 0.40) {
        game.particles.emitRGB(ox, oy, oz, nx * 8, ny * 8 + 1.2, nz * 8, 1.0, 0.48, 0.12, 3.2, 0.1, 0.18);
      }
    }
    if (kind === "coast" && game && game._spawnTracerBeam) {
      const spd = Math.hypot(vx, vy, vz) || 1;
      game._spawnTracerBeam(ox, oy, oz, ox + (vx / spd) * 28, oy + (vy / spd) * 28, oz + (vz / spd) * 28, col, 0.12);
    }
  }

  _spawnFlakCloud(gx, gy, gz, game) {
    if (!game || !game.particles) return;
    const nowMs = performance.now();
    if (nowMs - (this._lastFlakCloudMs || 0) < 85) return;
    this._lastFlakCloudMs = nowMs;
    // Crisp incandescent flak flash core + 3 punchy dark smoke puffs (prevents GPU overdraw tanking FPS!)
    game.particles.emitRGB(gx, gy, gz, 0, 0.3, 0, 1.0, 0.68, 0.22, 6.2, 0.0, 0.20);
    for (let k = 0; k < 3; k++) {
      const spread = (k === 0) ? 2.8 : 6.2;
      const shade = 0.06 + Math.random() * 0.05;
      game.particles.emitRGB(
        gx + (Math.random() - 0.5) * spread,
        gy + (Math.random() - 0.5) * spread,
        gz + (Math.random() - 0.5) * spread,
        (Math.random() - 0.5) * 1.8, 0.5 + Math.random() * 1.0, (Math.random() - 0.5) * 1.8,
        shade, shade, shade + 0.01, 6.2 + Math.random() * 2.4, 0.04, 2.4 + Math.random() * 0.8
      );
    }
  }

  update(dt, game) {
    if (!game) return;
    const stepDt = Math.min(0.05, Math.max(0.001, dt));
    this._lastStepDt = stepDt;
    const ap = game.planes && game.planes.activePlane;
    const ab = game.boats && game.boats.activeBoat;
    const px = ap ? ap.gx : (ab ? ab.gx : (game.onFoot ? game.playerFoot.x : game.vehicle.pos.x));
    const py = ap ? ap.gy : (ab ? ab.gy + 3.0 : (game.onFoot ? game.playerFoot.y + 1.2 : game.vehicle.pos.y + 1.5));
    const pz = ap ? ap.gz : (ab ? ab.gz : (game.onFoot ? game.playerFoot.z : game.vehicle.pos.z));
    const pvx = ap ? (ap.vx || 0) : (ab ? (ab.vx || 0) : (game.onFoot ? 0 : (game.vehicle.vel.x || 0)));
    const pvy = ap ? (ap.vy || 0) : 0;
    const pvz = ap ? (ap.vz || 0) : (ab ? (ab.vz || 0) : (game.onFoot ? 0 : (game.vehicle.vel.z || 0)));

    const distToIsland = Math.hypot(px - this.cx, pz - this.cz);
    const showFort = distToIsland < 8400;
    if (this.root.visible !== showFort) this.root.visible = showFort;
    if (showFort) {
      this.world.toLocal(this.cx, 0, this.cz, this.root.position);
    }

    if (distToIsland < 6800 && !this._warnedApproach && !this.vaultUnlocked) {
      this._warnedApproach = true;
      const alive = this.getAliveDefenseCount();
      const tot = this.getTotalDefenseCount ? this.getTotalDefenseCount() : this.installations.length;
      const ewWarn = (this.isEwJammerAlive && this.isEwJammerAlive()) ? " • EW RADAR JAMMING!" : "";
      if (game.ui) {
        game.ui.toast(`☠ ENTERING BASTION-140 IRON CITADEL! (${alive}/${tot} Defenses • S-400 + CIWS + Ace Interceptors${ewWarn} • $7M Vault!)`, true);
      }
    } else if (distToIsland > 8200) {
      this._warnedApproach = false;
      this._warnedBeach = false;
    }

    // 10-Second Hold-to-Extract Vault Countdown
    if (this._extractActive && this.vaultUnlocked && !this.goldClaimed) {
      const distVault = Math.hypot(px - this.cx, pz - this.cz);
      const lowEnough = !ap || ap.onGround || ap.agl <= 20;
      if (distVault <= 54 && lowEnough && !game.playerDead) {
        this._extractTimer -= stepDt;
        if (this._extractTimer <= 0) {
          this._applyGoldClaim(game, (game.network && game.network.callsign) || "RAIDER", false);
          if (game.network && game.network.mode !== "offline") {
            game.network.send({ type: "fortress_claim", callsign: game.network.callsign || "RAIDER" });
          }
        }
      } else {
        this._extractActive = false;
        this._extractTimer = 0;
        if (game.ui) game.ui.toast("⚠ Vault extraction interrupted — stay within 50m & <20m AGL to extract $7,000,000!", true);
      }
    }

    if (this._updateDefconEscalation) this._updateDefconEscalation(distToIsland, game);
    if (showFort && this._updateCiwsInterception) this._updateCiwsInterception(stepDt, game);

    const onSouthernApproach = (!ap && (pz - this.cz) > 850 && Math.abs(px - this.cx) < 520 && distToIsland < 2300);
    if (onSouthernApproach && !this._warnedBeach && !this.vaultUnlocked) {
      this._warnedBeach = true;
      if (game.ui) {
        game.ui.toast("🔥 OMAHA BEACHHEAD UNDER FIRE! Move boulder-to-boulder, dive into trenches & ruined houses for real cover!", true);
      }
    }

    const isAuth = !game.network || game.network.mode === "offline" || game.network.isHost;
    if (isAuth && this.vaultUnlocked) {
      this.resetTimer = Math.max(0, this.resetTimer - stepDt);
      if (this.resetTimer <= 0) this._resetFortress(game);
    }

    if (showFort && this.goldHalo && this.goldPileGroup && this.goldPileGroup.visible) {
      const pulse = 1.0 + Math.sin(performance.now() * 0.004) * 0.08;
      this.goldHalo.scale.setScalar(pulse);
      if (this.goldBeacon && this.goldBeacon.visible) {
        this.goldBeacon.material.opacity = 0.18 + 0.10 * Math.sin(performance.now() * 0.0035);
      }
    }

    const isNight = !!(game.weather && (game.weather.isNight || game.weather.timeOfDay < 6.4 || game.weather.timeOfDay > 19.2));
    const aliveCnt = this.getAliveDefenseCount();
    const lightsActive = showFort && aliveCnt > 0 && (isNight || distToIsland < 2450);
    const nowSec = performance.now() * 0.001;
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

    if (distToIsland > 4200 && this._delayedEchoes.length > 0) {
      this._delayedEchoes.length = 0;
    }

    // Process scheduled distant echoes & burning beachhead crackle ambience
    for (let e = this._delayedEchoes.length - 1; e >= 0; e--) {
      this._delayedEchoes[e].t -= stepDt;
      if (this._delayedEchoes[e].t <= 0) {
        const ev = this._delayedEchoes[e];
        this._delayedEchoes.splice(e, 1);
        this._playWw2Sound(ev.kind, ev.gainScale, ev.dist, game);
      }
    }

    // Fortress desperation/escalation: 0.0 when all 15 defenses stand -> 1.0 when down to last few defenses
    const escalation = Math.max(0, Math.min(1, 1.0 - aliveCnt / 15.0));

    // Track last-known player position for suppressive fire when diving into cover
    const playerExposed = this._hasLOS(px, py + 22, pz, px, py, pz) || (px - this.cx > 0 ? this._hasLOS(px + 28, py + 12, pz, px, py, pz) : this._hasLOS(px - 28, py + 12, pz, px, py, pz));
    if (distToIsland < 2200) {
      if (playerExposed) {
        this._lastSeenPos = { x: px, y: py, z: pz };
        this._lastSeenAge = 0;
      } else {
        this._lastSeenAge += stepDt;
      }
    }

    // Burning landing-craft & wreck crackle/rumble ambience when near beachhead
    if (showFort && distToIsland < 950) {
      this._ambienceCd -= stepDt;
      if (this._ambienceCd <= 0) {
        this._ambienceCd = 0.28 + Math.random() * 0.35;
        let nearestWreckDist = 9999;
        for (let w = 0; w < this.beachFires.length; w++) {
          const bf = this.beachFires[w];
          const dw = Math.hypot(px - bf.gx, pz - bf.gz);
          if (dw < nearestWreckDist) nearestWreckDist = dw;
        }
        if (nearestWreckDist < 220) {
          this._playWw2Sound("wreck_crackle", 0.75, nearestWreckDist, game);
        }
      }
    }

    // D-DAY STEPPING "WALKING" ARTILLERY BARRAGE ON SOUTHERN BEACHHEAD
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    if (showFort && aliveCnt > 0 && distToIsland < 2450 && !ap) {
      this._barrageCd -= stepDt;
      if (this._barrageCd <= 0) {
        const paceScale = 1.0 - escalation * 0.32;
        this._barrageCd = (onSouthernApproach ? (1.15 + Math.random() * 1.25) : (2.7 + Math.random() * 2.0)) * paceScale;

        // Advance walking barrage step forward toward player's beach/bluff line
        this._walkStepIdx = (this._walkStepIdx + 1) % 7;
        if (this._walkStepIdx === 0) this._walkLaneSign *= -1;
        const walkAdvanceZ = -110 + this._walkStepIdx * 28; // walks forward (-Z toward citadel) in stepped waves
        const lateralSweep = this._walkLaneSign * ((this._walkStepIdx - 3) * 22 + (Math.random() - 0.5) * 26);

        const tx = px + lateralSweep;
        const tz = pz + walkAdvanceZ;
        const spawnX = this.cx + lateralSweep * 1.4 + (Math.random() - 0.5) * 260;
        const spawnZ = this.cz + 650;
        const spawnY = this.plateauY + 95;
        const tof = 2.45 + Math.random() * 0.65;
        const ty = Math.max(seaL, this._groundY(tx, tz));
        const vxB = (tx - spawnX) / tof;
        const vzB = (tz - spawnZ) / tof;
        const vyB = (ty - spawnY + 0.5 * 18.0 * tof * tof) / tof;
        this._fireFortressShell(spawnX, spawnY, spawnZ, vxB, vyB, vzB, "coast", game);
        const dSpawn = Math.hypot(px - spawnX, pz - spawnZ);
        this._playWw2Sound("coast_fire", 0.85 + escalation * 0.25, dSpawn, game);
      }
    }

    // Update 22 Core Defense Installations (S-400 High-Alt Umbrella + CIWS + Radar/EW + AA Curtains + Coastal + SAMs)
    const ignoreFallingWreck = !!(ap && ap.brokenUp);
    if (showFort && distToIsland < 7600 && !ignoreFallingWreck) {
      const playerAirborne = !!(ap && (!ap.onGround || ap.agl > 6));
      const playerOnSeaOrLand = !playerAirborne;
      const pSpeed = Math.hypot(pvx, pvy, pvz);
      const lowAltStrafer = !!(playerAirborne && ap && ap.agl < 130 && pSpeed > 55);
      const radarOnline = this.isRadarDomeAlive ? this.isRadarDomeAlive() : true;
      this._samSalvoTimer = Math.max(0, this._samSalvoTimer - stepDt);

      // Count active AA, CIWS, SAM & S-400 units for air-raid desperation boost
      let aliveAirDef = 0;
      for (let k = 0; k < this.installations.length; k++) {
        const kd = this.installations[k].kind;
        if (!this.installations[k].dead && (kd === "aa" || kd === "sam" || kd === "s400" || kd === "ciws")) aliveAirDef++;
      }
      const airDesperation = playerAirborne ? Math.max(0, Math.min(1, 1.0 - aliveAirDef / 15.0)) : 0;

      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (inst.dead) continue;
        if (inst.radarDish) inst.radarDish.rotation.y += stepDt * (inst.kind === "radar" ? 1.65 : (playerAirborne ? 4.4 : 2.4));
        if (inst.emitterRing) {
          inst.emitterRing.rotation.y -= stepDt * 3.2;
          const sc = 1.0 + Math.sin(performance.now() * 0.008) * 0.14;
          inst.emitterRing.scale.set(sc, 1.0, sc);
        }
        if (inst.kind === "radar" || inst.kind === "ew") continue;
        if (inst.recoilOff > 0) {
          inst.recoilOff = Math.max(0, inst.recoilOff - stepDt * (inst.kind === "coast" ? 3.2 : 7.5));
          if (inst.barrelMeshes) {
            for (let bm = 0; bm < inst.barrelMeshes.length; bm++) {
              inst.barrelMeshes[bm].position.z = -inst.recoilOff;
            }
          }
        }
        if (inst.flashTimer > 0) {
          inst.flashTimer -= stepDt;
          if (inst.flashTimer <= 0 && inst.muzzleFlashes) {
            for (let mf = 0; mf < inst.muzzleFlashes.length; mf++) inst.muzzleFlashes[mf].visible = false;
          }
        }

        const dx = px - inst.gx, dy = py - inst.gy, dz = pz - inst.gz;
        const dist = Math.hypot(dx, dy, dz);
        let effRange = inst.range;
        if (inst.kind === "aa" && playerAirborne) effRange = 2950;
        else if (inst.kind === "s400") effRange = radarOnline ? 6800 : 3400;
        if (dist > effRange) continue;

        // S-400 requires player to be airborne above radar horizon (115m AGL) unless close (<2.2 km)!
        if (inst.kind === "s400" && (!playerAirborne || (ap && ap.agl < 115 && dist > 2200))) continue;

        const validTarget = (inst.kind === "coast") ? playerOnSeaOrLand : (playerAirborne || dist < 1350);
        if (!validTarget) continue;

        // Low-altitude strafers get faster slew response; high-altitude aircraft get steady curtain tracking
        const isRapidAA = (inst.kind === "aa" || inst.kind === "ciws");
        const slewBoost = (isRapidAA && playerAirborne) ? (lowAltStrafer ? 7.8 : 6.0) * (1.0 + airDesperation * 0.35) : (isRapidAA ? 5.6 : 2.8);
        const tgtYaw = Math.atan2(dx, dz);
        let dY = tgtYaw - inst.yaw;
        while (dY > Math.PI) dY -= Math.PI * 2;
        while (dY < -Math.PI) dY += Math.PI * 2;
        inst.yaw += dY * Math.min(1, stepDt * slewBoost);
        inst.turret.rotation.y = inst.yaw;
        if (inst.kind !== "s400") {
          const horiz = Math.hypot(dx, dz) || 1;
          const tgtPitch = -Math.max(-0.18, Math.min(1.26, Math.atan2(dy, horiz)));
          inst.pitch += (tgtPitch - inst.pitch) * Math.min(1, stepDt * (playerAirborne ? 5.2 : 4.0));
          inst.barrelPiv.rotation.x = inst.pitch;
        }

        if (inst.burstLeft > 0) {
          inst.burstCd -= stepDt;
          if (inst.burstCd <= 0) {
            inst.burstLeft--;
            const mz = this._getMuzzleWorldPos(inst);
            if (inst.kind === "coast") {
              inst.burstCd = 0.34;
              const shSpd = 360;
              const tof = dist / shSpd;
              const errX = (Math.random() - 0.5) * 16;
              const errZ = (Math.random() - 0.5) * 16;
              const tx = px + pvx * tof * 0.94 + errX;
              const tz = pz + pvz * tof * 0.94 + errZ;
              const ty = Math.max(seaL, py);
              const vxS = (tx - mz.x) / Math.max(0.35, tof);
              const vzS = (tz - mz.z) / Math.max(0.35, tof);
              const vyS = (ty - mz.y + 0.5 * 18.0 * tof * tof) / Math.max(0.35, tof);
              this._fireFortressShell(mz.x, mz.y, mz.z, vxS, vyS, vzS, "coast", game);
              inst.recoilOff = 2.4;
              inst.flashTimer = 0.11;
              if (inst.muzzleFlashes) {
                const fIdx = ((inst._muzzleIdx || 1) - 1 + inst.muzzleFlashes.length) % inst.muzzleFlashes.length;
                inst.muzzleFlashes[fIdx].visible = true;
                inst.muzzleFlashes[fIdx].rotation.z = Math.random() * Math.PI * 2;
              }
              if (dist < 2500) this._playWw2Sound("coast_fire", 1.0 + escalation * 0.2, dist, game);
            } else {
              const isCiws = (inst.kind === "ciws");
              inst.burstCd = isCiws ? 0.055 : Math.max(0.06, (0.09 - escalation * 0.02) * (1.0 - airDesperation * 0.18));
              const projSpd = isCiws ? 920 : (playerAirborne ? 740 : 680);
              const tof = dist / projSpd;
              // Curtain/box-barrage bias: alternate leading ahead vs slightly behind flight path on air targets
              const curtainBias = (playerAirborne && !lowAltStrafer && !isCiws) ? (((i + inst.burstLeft) % 2 === 0 ? 1.04 : 0.90)) : 0.98;
              const spread = (isCiws ? 0.011 : (playerAirborne ? (lowAltStrafer ? 0.013 : 0.022) : 0.022)) * (1.0 - escalation * 0.22) * (1.0 - airDesperation * 0.18);
              const lx = (px + pvx * tof * curtainBias) - mz.x;
              const ly = (py + pvy * tof * curtainBias) - mz.y;
              const lz = (pz + pvz * tof * curtainBias) - mz.z;
              const ll = Math.hypot(lx, ly, lz) || 1;
              const rx = lx / ll + (Math.random() - 0.5) * spread * 2;
              const ry = ly / ll + (Math.random() - 0.5) * spread * 2;
              const rz = lz / ll + (Math.random() - 0.5) * spread * 2;
              const rl = Math.hypot(rx, ry, rz) || 1;
              const fuseD = (!isCiws && playerAirborne) ? Math.max(70, dist * (0.93 + Math.random() * 0.15)) : 0;
              this._fireFortressShell(mz.x, mz.y, mz.z, (rx / rl) * projSpd, (ry / rl) * projSpd, (rz / rl) * projSpd, isCiws ? "mg" : "aa", game, fuseD);
              inst.recoilOff = 0.85;
              inst.flashTimer = 0.055;
              if (inst.muzzleFlashes) {
                const fIdx = ((inst._muzzleIdx || 1) - 1 + inst.muzzleFlashes.length) % inst.muzzleFlashes.length;
                inst.muzzleFlashes[fIdx].visible = true;
                inst.muzzleFlashes[fIdx].rotation.z = Math.random() * Math.PI * 2;
              }
              if (dist < 1850) this._playWw2Sound(isCiws ? "mg_rip" : "flak_fire", 0.92 + escalation * 0.2 + airDesperation * 0.15, dist, game);
            }
          }
          continue;
        }

        inst.fireCd -= stepDt;
        if (inst.fireCd <= 0) {
          const radarSlow = (!radarOnline && (inst.kind === "s400" || inst.kind === "sam")) ? 1.40 : 1.0;
          const cdMult = (1.0 - escalation * 0.25) * (playerAirborne ? (1.0 - airDesperation * 0.25) : 1.0) * radarSlow;
          inst.fireCd = (inst.fireCdMin + Math.random() * (inst.fireCdMax - inst.fireCdMin)) * cdMult;
          if ((inst.kind === "sam" || inst.kind === "s400") && ap && game.planes && game.planes._spawnGuidedMissile) {
            if (this._samSalvoTimer > 0 && i !== this._lastSamIdx) {
              inst.fireCd = 0.65 + Math.random() * 0.55;
              continue;
            }
            const isS400 = (inst.kind === "s400");
            this._samSalvoTimer = Math.max(1.0, (isS400 ? 2.4 : 2.1) - airDesperation * 0.85);
            this._lastSamIdx = i;
            const mz = this._getMuzzleWorldPos(inst);
            const mSpd = isS400 ? 295 : (215 + airDesperation * 25);
            const leadT = Math.min(2.6, dist / (isS400 ? 520 : 340));
            const txS = px + pvx * leadT;
            const tyS = py + pvy * leadT;
            const tzS = pz + pvz * leadT;
            const sdx = txS - mz.x, sdy = tyS - mz.y, sdz = tzS - mz.z;
            const dl = Math.hypot(sdx, sdy, sdz) || 1;
            const tgtObj = { id: "__LOCAL_PLANE__", source: "local_plane", ref: ap };
            game.planes._spawnGuidedMissile(mz.x, mz.y, mz.z, (sdx / dl) * mSpd, Math.max(isS400 ? 0.52 : 0.22, sdy / dl) * mSpd, (sdz / dl) * mSpd, "AAM", tgtObj, false, game);
            const lastM = game.planes.activeMissiles[game.planes.activeMissiles.length - 1];
            if (lastM) {
              lastM.maxSpd = isS400 ? 680 : (435 + airDesperation * 35);
              lastM.turnRate = isS400 ? 4.55 : (3.85 + airDesperation * 0.45);
              lastM.life = isS400 ? 17.5 : 11.5;
              lastM._fortressSam = true;
              if (isS400) lastM._radarGuided = true;
            }
            if (game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(true);
            if (isS400 && game.planes.showCritBanner) {
              game.planes.showCritBanner("🚨 S-400 RADAR MISSILE LAUNCH!", "warn", "DIVE <115m AGL OR NOTCH 90° + CHAFF!");
            }
          } else if (inst.kind === "aa" || inst.kind === "ciws") {
            if (playerAirborne || this._hasLOS(inst.gx, inst.gy + 2, inst.gz, px, py, pz)) {
              inst.burstLeft = (inst.kind === "ciws" ? 10 : (playerAirborne ? (lowAltStrafer ? 8 : 7) : 6)) + Math.floor(Math.random() * 3);
              inst.burstCd = 0.03;
            }
          } else if (inst.kind === "coast") {
            inst.burstLeft = 2;
            inst.burstCd = 0.04;
          }
        }
      }

      // Update 6 D-DAY BEACHHEAD MG PILLBOXES (Respects Terrain + Cover LOS!)
      for (let i = 0; i < this.pillboxes.length; i++) {
        const pb = this.pillboxes[i];
        if (pb.dead) continue;
        const dx = px - pb.gx, dy = py - pb.gy, dz = pz - pb.gz;
        const dist = Math.hypot(dx, dy, dz);
        if (dist > pb.range || ap) continue;

        const tgtYaw = Math.atan2(dx, dz);
        let dY = tgtYaw - pb.yaw;
        while (dY > Math.PI) dY -= Math.PI * 2;
        while (dY < -Math.PI) dY += Math.PI * 2;
        pb.yaw += dY * Math.min(1, stepDt * 4.8);
        pb.turret.rotation.y = pb.yaw;

        if (pb.burstLeft > 0) {
          pb.burstCd -= stepDt;
          if (pb.burstCd <= 0) {
            pb.burstLeft--;
            pb.burstCd = 0.075;
            if (this._hasLOS(pb.gx, pb.gy + 0.5, pb.gz, px, py, pz)) {
              const mz = this._getMuzzleWorldPos(pb);
              const mgSpd = 520;
              const tof = dist / mgSpd;
              const spread = game.onFoot ? 0.026 : 0.018;
              const lx = (px + pvx * tof * 0.85) - mz.x;
              const ly = (py + pvy * tof * 0.85) - mz.y;
              const lz = (pz + pvz * tof * 0.85) - mz.z;
              const ll = Math.hypot(lx, ly, lz) || 1;
              const rx = lx / ll + (Math.random() - 0.5) * spread * 2;
              const ry = ly / ll + (Math.random() - 0.5) * spread * 1.4;
              const rz = lz / ll + (Math.random() - 0.5) * spread * 2;
              const rl = Math.hypot(rx, ry, rz) || 1;
              this._fireFortressShell(mz.x, mz.y, mz.z, (rx / rl) * mgSpd, (ry / rl) * mgSpd, (rz / rl) * mgSpd, "mg", game);
              pb.recoilOff = 0.36;
              pb.flashTimer = 0.045;
              if (pb.muzzleFlashes) {
                const fIdx = ((pb._muzzleIdx || 1) - 1 + pb.muzzleFlashes.length) % pb.muzzleFlashes.length;
                pb.muzzleFlashes[fIdx].visible = true;
                pb.muzzleFlashes[fIdx].rotation.z = Math.random() * Math.PI * 2;
              }
              if (dist < 1150) {
                this._playWw2Sound("mg_rip", pb.burstLeft % 2 === 0 ? 1.0 : 0.55, dist, game);
              }
            }
          }
          continue;
        }

        pb.fireCd -= stepDt;
        if (pb.fireCd <= 0 && Math.abs(dY) < 0.92) {
          pb.fireCd = (1.35 + Math.random() * 1.15) * (1.0 - escalation * 0.28);
          const hasDirectLOS = this._hasLOS(pb.gx, pb.gy + 0.5, pb.gz, px, py, pz);
          const canSuppressLastPos = !hasDirectLOS && this._lastSeenPos && this._lastSeenAge < 4.5 && dist < 680;
          if (hasDirectLOS || canSuppressLastPos) {
            pb.burstLeft = (hasDirectLOS ? 8 : 5) + Math.floor(Math.random() * 5);
            pb.burstCd = 0.025;
          }
        }
      }
    }

    // Smoke columns from destroyed installations, cleared bunkers, and smoldering D-Day beach wrecks
    this._smokeAccum += stepDt;
    if (showFort && this._smokeAccum >= 0.22 && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
      this._smokeAccum = 0;
      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (!inst.dead) continue;
        game.particles.emitRGB(inst.gx + (Math.random() - 0.5) * 3, inst.gy + 4, inst.gz + (Math.random() - 0.5) * 3, 0.8, 5.5, 0.4, 0.14, 0.14, 0.16, 4.2, 0.6, 3.2);
      }
      for (let i = 0; i < this.pillboxes.length; i++) {
        const pb = this.pillboxes[i];
        if (!pb.dead) continue;
        game.particles.emitRGB(pb.gx + (Math.random() - 0.5) * 2, pb.gy + 2, pb.gz + (Math.random() - 0.5) * 2, 0.6, 4.2, 0.3, 0.15, 0.15, 0.17, 3.0, 0.5, 2.5);
      }
      for (let i = 0; i < this.beachFires.length; i++) {
        const bf = this.beachFires[i];
        game.particles.emitRGB(bf.gx + (Math.random() - 0.5) * 2, bf.gy, bf.gz + (Math.random() - 0.5) * 2, 1.2, 4.8, -0.6, 0.13, 0.13, 0.15, 3.8, 0.4, 3.4);
      }
    }

    // Update 6 Upgraded 3-Tier Autonomous UCAV Combat Drones
    for (let i = 0; i < this.drones.length; i++) {
      const dr = this.drones[i];
      if (dr._standby) {
        if (dr.mesh) dr.mesh.visible = false;
        continue;
      }
      if (dr.dead) {
        dr.mesh.visible = false;
        if (isAuth && !this.vaultUnlocked && aliveCnt > 0) {
          dr.respawnTimer -= stepDt;
          if (dr.respawnTimer <= 0) {
            dr.dead = false; dr.hp = dr.maxHp;
            dr.flaresLeft = dr.maxFlares || 0;
            dr.gx = this.cx + Math.sin(dr.orbitAng) * dr.orbitR;
            dr.gy = dr.orbitAlt;
            dr.gz = this.cz + Math.cos(dr.orbitAng) * dr.orbitR;
          }
        }
        continue;
      }

      if (isAuth) {
        // Tier 2 & Tier 3 UCAVs deploy defensive countermeasure flares against incoming player AAMs!
        if ((dr.flaresLeft || 0) > 0) {
          dr.flareCd = Math.max(0, (dr.flareCd || 0) - stepDt);
          if (dr.flareCd <= 0 && game.planes && Array.isArray(game.planes.activeMissiles)) {
            for (let mi = 0; mi < game.planes.activeMissiles.length; mi++) {
              const m = game.planes.activeMissiles[mi];
              if (!m || !m.fromPlayer || m.kind !== "AAM" || m.spoofedByFlare) continue;
              if (m.targetRef && m.targetRef.ref === dr) {
                if (Math.hypot(m.gx - dr.gx, m.gy - dr.gy, m.gz - dr.gz) < 760) {
                  dr.flaresLeft--;
                  dr.flareCd = (dr.tier >= 3) ? 3.2 : 4.8;
                  if (Math.random() < (dr.tier >= 3 ? 0.72 : 0.58)) {
                    m.spoofedByFlare = true;
                    m.targetRef = null;
                  }
                  if (game.particles) {
                    for (let f = 0; f < 3; f++) {
                      game.particles.emitRGB(
                        dr.gx + (Math.random() - 0.5) * 3, dr.gy - 1.2, dr.gz + (Math.random() - 0.5) * 3,
                        (Math.random() - 0.5) * 14, -7 - Math.random() * 5, (Math.random() - 0.5) * 14,
                        1.0, 0.90, 0.52, 1.9, -3.5, 1.9
                      );
                    }
                  }
                  break;
                }
              }
            }
          }
        }

        const dPlayer = Math.hypot(px - dr.gx, pz - dr.gz);
        const dP3Now = Math.hypot(px - dr.gx, py - dr.gy, pz - dr.gz);
        const engageLim = (dr.tier >= 3) ? 4800 : ((dr.tier === 2) ? 3900 : 3200);
        const engaging = (!ignoreFallingWreck && distToIsland < engageLim + 600 && dPlayer < engageLim && !this.vaultUnlocked);

        // Tactical state machine: patrol -> dive_attack -> break_off
        dr.tacticTimer -= stepDt;
        if (!engaging) {
          dr.tacticState = "patrol";
        } else if (dr.tacticState === "patrol" && dP3Now < 1750 && dr.tacticTimer <= 0) {
          dr.tacticState = "dive_attack";
          dr.tacticTimer = 2.6 + Math.random() * 1.4;
        } else if (dr.tacticState === "dive_attack" && (dP3Now < 220 || dr.tacticTimer <= 0)) {
          dr.tacticState = "break_off";
          dr.tacticTimer = 2.0 + Math.random() * 1.1;
          dr.orbitDir *= -1;
        } else if (dr.tacticState === "break_off" && dr.tacticTimer <= 0) {
          dr.tacticState = "patrol";
          dr.tacticTimer = 1.2 + Math.random() * 1.0;
        }

        const tierSpd = dr.baseSpd || 158;
        const spd = !engaging ? 92 : (dr.tacticState === "dive_attack" ? (tierSpd + escalation * 20) : (dr.tacticState === "break_off" ? tierSpd * 0.94 : tierSpd * 0.84));
        let goalX, goalY, goalZ;
        if (engaging && dr.tacticState === "dive_attack") {
          const leadT = Math.min(1.4, dP3Now / 420);
          goalX = px + pvx * leadT;
          goalY = py + pvy * leadT + (dr.roleMode === "flank" ? 28 : -10);
          goalZ = pz + pvz * leadT;
        } else if (engaging && dr.tacticState === "break_off") {
          const breakAng = Math.atan2(dr.gx - px, dr.gz - pz) + dr.orbitDir * 1.25;
          goalX = px + Math.sin(breakAng) * 520;
          goalZ = pz + Math.cos(breakAng) * 520;
          goalY = Math.max(this.plateauY + 130, py + 85);
        } else if (engaging) {
          // Flanking split: flankers cut ahead/wide of flight vector; interceptors orbit offset ring
          const pHeading = Math.atan2(pvx, pvz);
          const flankSign = (i % 2 === 0) ? 1 : -1;
          const offsetAng = (dr.roleMode === "flank" && Math.hypot(pvx, pvz) > 25)
            ? (pHeading + flankSign * 0.78)
            : (Math.atan2(dr.gx - px, dr.gz - pz) + dr.orbitDir * 0.55);
          const ringR = dr.roleMode === "flank" ? 310 : 410;
          goalX = px + Math.sin(offsetAng) * ringR;
          goalZ = pz + Math.cos(offsetAng) * ringR;
          goalY = Math.max(this.plateauY + 95, Math.min(1200, py + (flankSign > 0 ? 55 : 15)));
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
        const turnRate = (dr.tacticState === "break_off" ? 2.35 : 1.85) * (1.0 + escalation * 0.25 + ((dr.tier || 1) - 1) * 0.14);
        dr.yaw += dYaw * Math.min(1, stepDt * turnRate);
        dr.roll = Math.max(-0.96, Math.min(0.96, -dYaw * 1.38));
        const wantPitch = Math.max(-0.56, Math.min(0.52, -Math.atan2(toY, Math.hypot(toX, toZ) || 1)));
        dr.pitch += (wantPitch - dr.pitch) * Math.min(1, stepDt * 2.2);

        const cp = Math.cos(dr.pitch);
        dr.vx = Math.sin(dr.yaw) * cp * spd;
        dr.vy = -Math.sin(dr.pitch) * spd;
        dr.vz = Math.cos(dr.yaw) * cp * spd;
        dr.gx += dr.vx * stepDt;
        const nextDrY = dr.gy + dr.vy * stepDt;
        dr.gy = (nextDrY > this.plateauY + 55) ? nextDrY : Math.max(this._groundY(dr.gx, dr.gz) + 28, nextDrY);
        dr.gz += dr.vz * stepDt;

        if (engaging && dP3Now < 1850 && dr.tacticState !== "break_off") {
          const toPx = px - dr.gx, toPy = py - dr.gy, toPz = pz - dr.gz;
          const dP3 = Math.hypot(toPx, toPy, toPz) || 1;
          const fwdDot = (dr.vx * toPx + dr.vy * toPy + dr.vz * toPz) / (spd * dP3);
          dr.gunCd -= stepDt;
          dr.mslCd -= stepDt;
          const fireCone = (dr.tacticState === "dive_attack") ? 0.58 : 0.70;
          if (fwdDot > fireCone && dr.gunCd <= 0) {
            // Fast realistic aircraft machine-gun / 20mm autocannon tracers (NO flak clouds!)
            dr.gunCd = ((dr.tacticState === "dive_attack" ? 0.16 : 0.26) + Math.random() * 0.10) * (1.0 - escalation * 0.20);
            const sSpd = 840;
            const tofD = dP3 / sSpd;
            const spr = (dr.tacticState === "dive_attack" ? 0.009 : 0.014) * (1.0 - escalation * 0.2);
            const lxD = (px + pvx * tofD * 0.98) - dr.gx;
            const lyD = (py + pvy * tofD * 0.98) - dr.gy;
            const lzD = (pz + pvz * tofD * 0.98) - dr.gz;
            const llD = Math.hypot(lxD, lyD, lzD) || 1;
            const rx = lxD / llD + (Math.random() - 0.5) * spr * 2;
            const ry = lyD / llD + (Math.random() - 0.5) * spr * 2;
            const rz = lzD / llD + (Math.random() - 0.5) * spr * 2;
            const rl = Math.hypot(rx, ry, rz) || 1;
            this._fireFortressShell(dr.gx + (dr.vx / spd) * 4.8, dr.gy - 0.5, dr.gz + (dr.vz / spd) * 4.8, (rx / rl) * sSpd, (ry / rl) * sSpd, (rz / rl) * sSpd, "mg", game, 0);
            if (dP3 < 1500) this._playWw2Sound("mg_rip", 0.72, dP3, game);
          }
          // Tier 2 fires single AAM; Tier 3 REAPER-X fires twin AAM salvos!
          if ((dr.tier || 1) >= 2 && ap && fwdDot > 0.70 && dr.mslCd <= 0 && dP3 > 280 && dP3 < 2200) {
            dr.mslCd = ((dr.tier >= 3 ? 7.8 : 9.2) + Math.random() * 3.0) * (1.0 - escalation * 0.2);
            if (game.planes && game.planes._spawnGuidedMissile) {
              const tgtObj = { id: "__LOCAL_PLANE__", source: "local_plane", ref: ap };
              const salvo = (dr.tier >= 3) ? 2 : 1;
              for (let s = 0; s < salvo; s++) {
                const off = (s === 0 ? -1 : 1) * 2.4;
                game.planes._spawnGuidedMissile(dr.gx + off, dr.gy - 1.5, dr.gz, (toPx / dP3) * 225, (toPy / dP3) * 225, (toPz / dP3) * 225, "AAM", tgtObj, false, game);
                const lastM = game.planes.activeMissiles[game.planes.activeMissiles.length - 1];
                if (lastM) { lastM.maxSpd = dr.tier >= 3 ? 470 : 430; lastM.turnRate = dr.tier >= 3 ? 4.1 : 3.85; lastM.life = 11.5; lastM._fortressSam = true; }
              }
              if (game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(true);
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

    // Update Scrambled Ace Interceptor Wing (Full Module Damage + 12 km Pursuit)
    if (this._updateInterceptors) {
      this._updateInterceptors(stepDt, px, py, pz, pvx, pvy, pvz, distToIsland, showFort, game);
    }

    // ========================================================================
    // UPDATE ACTIVE FORTRESS SHELLS — POOLED + ALTITUDE-CULLED COVER & TERRAIN!
    // ========================================================================
    const coverCeilY = this.plateauY + 38.0;
    const terrainCheckY = this.plateauY + 42.0;
    for (let i = this.activeShells.length - 1; i >= 0; i--) {
      const sh = this.activeShells[i];
      sh.life -= stepDt;
      const prevGx = sh.gx, prevGy = sh.gy, prevGz = sh.gz;
      if (sh.kind === "coast") sh.vy -= 18.0 * stepDt;
      else if (sh.kind === "mg") sh.vy -= 2.2 * stepDt;
      const stepX = sh.vx * stepDt, stepY = sh.vy * stepDt, stepZ = sh.vz * stepDt;
      sh.gx += stepX; sh.gy += stepY; sh.gz += stepZ;
      sh.traveled += Math.hypot(stepX, stepY, stepZ);
      this.world.toLocal(sh.gx, sh.gy, sh.gz, sh.mesh.position);
      if (sh.kind === "coast") {
        sh.mesh.lookAt(sh.mesh.position.x + sh.vx, sh.mesh.position.y + sh.vy, sh.mesh.position.z + sh.vz);
      }

      // Throttled in-flight shell smoke wake (skip for fast MG tracers to save GPU fill-rate)
      if (sh.kind !== "mg" && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
        sh.smokeAccum += stepDt;
        if (sh.kind === "coast" && sh.smokeAccum >= 0.09) {
          sh.smokeAccum = 0;
          game.particles.emitRGB(
            sh.gx + (Math.random() - 0.5) * 0.6, sh.gy + (Math.random() - 0.5) * 0.6, sh.gz + (Math.random() - 0.5) * 0.6,
            (Math.random() - 0.5) * 1.4, 0.9 + Math.random() * 0.8, (Math.random() - 0.5) * 1.4,
            0.16, 0.15, 0.14, 2.2 + Math.random() * 0.9, 0.05, 1.15
          );
        } else if (sh.kind === "aa" && sh.smokeAccum >= 0.18 && sh.traveled > 40) {
          sh.smokeAccum = 0;
          game.particles.emitRGB(
            sh.gx, sh.gy, sh.gz,
            (Math.random() - 0.5) * 0.8, 0.4, (Math.random() - 0.5) * 0.8,
            0.34, 0.34, 0.36, 1.05, 0.02, 0.48
          );
        }
      }

      const segDistSqToPlayer = this._segDistSqToPoint(prevGx, prevGy, prevGz, sh.gx, sh.gy, sh.gz, px, py, pz);
      const segDistToPlayer = (segDistSqToPlayer < 265 * 265) ? Math.sqrt(segDistSqToPlayer) : 9999;

      if (!sh.whistleDone && sh.kind === "coast" && sh.vy < -4 && segDistToPlayer < 175.0) {
        sh.whistleDone = true;
        this._playWw2Sound("shell_whistle", Math.min(1.0, 1.35 - segDistToPlayer / 190), segDistToPlayer, game);
      }

      if (!sh.nearMissDone && (sh.kind === "aa" || sh.kind === "mg") && segDistToPlayer < 22.0) {
        sh.nearMissDone = true;
        if (sh.kind === "mg") {
          this._playWw2Sound("bullet_crack", segDistToPlayer < 8.0 ? 0.95 : 0.55, segDistToPlayer, game);
        }
        if (game.triggerShellShock) game.triggerShellShock(segDistToPlayer < 10 ? 0.55 : 0.28, segDistToPlayer < 9);
      }

      let hit = false;

      // 0. PHYSICAL COVER INTERCEPTION — SKIP COMPLETELY FOR HIGH-ALTITUDE AIRBORNE SHELLS (massive CPU win!)
      const nearCoverAlt = (prevGy <= coverCeilY || sh.gy <= coverCeilY);
      const coverHit = (nearCoverAlt && sh.traveled > 14.0) ? this._checkCoverSegmentHit(prevGx, prevGy, prevGz, sh.gx, sh.gy, sh.gz) : null;
      if (coverHit) {
        hit = true;
        if (game.particles && segDistToPlayer < 240) {
          if (sh.kind === "coast") {
            game.particles.emitCrashBurst(coverHit.x, coverHit.y, coverHit.z, 3.8, "rock", game.weather ? game.weather.weather : "clear");
            if (segDistToPlayer < 140) this._playWw2Sound("heavy_thud", Math.max(0.35, 1.0 - segDistToPlayer / 140), segDistToPlayer, game);
            if (segDistToPlayer < 35) game.cameraShake = Math.max(game.cameraShake || 0, 0.55);
          } else {
            game.particles.emitRGB(coverHit.x, coverHit.y, coverHit.z, (Math.random() - 0.5) * 4, 2.5 + Math.random() * 2.5, (Math.random() - 0.5) * 4, 0.85, 0.82, 0.76, sh.kind === "aa" ? 1.6 : 1.0, -6.0, 0.55);
          }
        }
      }

      // 1. Swept Proximity Hit against Active Plane (WWII Flak Airburst OR Drone/Interceptor/CIWS Machine Gun!)
      if (!hit && ap && (sh.kind === "aa" || sh.kind === "mg")) {
        const dApSq = segDistSqToPlayer;
        if (sh.kind === "mg") {
          if (dApSq < 11.5 * 11.5) {
            hit = true;
            game.planes.damageLocalPlane(11, "ENEMY AIRCRAFT / CIWS CANNON", game);
            this._playWw2Sound("bullet_crack", 0.95, 6, game);
            if (game.particles) {
              game.particles.emitRGB(sh.gx, sh.gy, sh.gz, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, 1.0, 0.78, 0.28, 1.8, -6.0, 0.35);
            }
            if (game.triggerShellShock) game.triggerShellShock(0.42, false);
          }
        } else if (dApSq < 15.5 * 15.5) {
          hit = true;
          this._spawnFlakCloud(sh.gx, sh.gy, sh.gz, game);
          game.planes.damageLocalPlane(22, "BASTION-140 37mm FLAK", game);
          if (game.triggerShellShock) game.triggerShellShock(0.88, true);
        } else if (sh.fuseDist > 0 && sh.traveled >= sh.fuseDist) {
          hit = true;
          this._spawnFlakCloud(sh.gx, sh.gy, sh.gz, game);
          if (dApSq < 36.0 * 36.0) {
            game.planes.damageLocalPlane(11, "BASTION-140 FLAK SHRAPNEL", game);
            if (game.triggerShellShock) game.triggerShellShock(0.55, false);
          }
          if (segDistToPlayer < 1200) this._playWw2Sound("flak_burst", 0.85, segDistToPlayer, game);
        }
      }

      // 2. Swept Hit against Active Boat / Landing Craft!
      if (!hit && ab) {
        const dAbSq = this._segDistSqToPoint(prevGx, prevGy, prevGz, sh.gx, sh.gy, sh.gz, ab.gx, ab.gy + 2.5, ab.gz);
        const radAb = sh.kind === "coast" ? 17.5 : (sh.kind === "mg" ? 6.5 : 12.0);
        if (dAbSq < radAb * radAb) {
          hit = true;
          game.cameraShake = Math.max(game.cameraShake || 0, sh.kind === "coast" ? 1.05 : 0.45);
          if (game.triggerShellShock) game.triggerShellShock(sh.kind === "coast" ? 0.95 : 0.42, sh.kind === "coast");
          if (sh.kind === "coast" && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.0);
          if (game.particles) game.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, sh.kind === "coast" ? 4.6 : 1.6, "rock", game.weather ? game.weather.weather : "clear");
          const bDmg = sh.kind === "coast" ? 210 : (sh.kind === "mg" ? 14 : 42);
          if (game.boats && game.boats.applyBoatDamage) {
            game.boats.applyBoatDamage(ab, bDmg, {
              breachRate: sh.kind === "coast" ? 0.11 : (sh.kind === "aa" ? 0.035 : 0.01),
              fireChance: sh.kind === "coast" ? 0.45 : (sh.kind === "aa" ? 0.18 : 0.05),
              source: sh.kind === "coast" ? "BASTION-140 203mm" : (sh.kind === "aa" ? "BASTION-140 37mm AA" : "BASTION-140 MG"),
              game
            });
          } else if (ab.hp !== undefined) {
            ab.hp = Math.max(0, ab.hp - bDmg);
          }
        }
      }

      // 3. Swept Direct Hit against On-Foot Avatar
      if (!hit && game.onFoot && game.playerFoot) {
        const dFootSq = this._segDistSqToPoint(prevGx, prevGy, prevGz, sh.gx, sh.gy, sh.gz, game.playerFoot.x, game.playerFoot.y + 1.0, game.playerFoot.z);
        const footRad = sh.kind === "coast" ? 14.0 : (sh.kind === "mg" ? 2.4 : 4.2);
        if (dFootSq < footRad * footRad) {
          hit = true;
          if (game.triggerShellShock) game.triggerShellShock(sh.kind === "mg" ? 0.55 : 1.0, sh.kind !== "mg");
          if (game.damageLocalPlayer) {
            const outA = Math.atan2(game.playerFoot.x - sh.gx, game.playerFoot.z - sh.gz);
            const dmgVal = sh.kind === "coast" ? 72 : (sh.kind === "mg" ? 14 : 28);
            const srcLbl = sh.kind === "coast" ? "BASTION-140 203mm SHELL" : (sh.kind === "mg" ? "PILLBOX MG BUNKER" : "BASTION-140 37mm FLAK");
            const kHoriz = sh.kind === "coast" ? 11.0 : (sh.kind === "mg" ? 2.8 : 6.0);
            const kUp = sh.kind === "coast" ? 9.5 : (sh.kind === "mg" ? 1.8 : 4.5);
            game.damageLocalPlayer(dmgVal, srcLbl, { x: Math.sin(outA) * kHoriz, y: kUp, z: Math.cos(outA) * kHoriz }, sh.kind === "coast");
          }
          if (sh.kind !== "mg" && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.0);
          if (game.particles) game.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, sh.kind === "mg" ? 0.8 : 3.6, "rock", game.weather ? game.weather.weather : "clear");
        }
      }

      // 4. Swept Hit against Ground Vehicle
      if (!hit && !ap && !ab && !game.onFoot && game.vehicle) {
        const dVehSq = this._segDistSqToPoint(prevGx, prevGy, prevGz, sh.gx, sh.gy, sh.gz, game.vehicle.pos.x, game.vehicle.pos.y + 1.5, game.vehicle.pos.z);
        const vehRad = sh.kind === "coast" ? 15.0 : (sh.kind === "mg" ? 3.8 : 8.0);
        if (dVehSq < vehRad * vehRad) {
          hit = true;
          if (game.triggerShellShock) game.triggerShellShock(sh.kind === "coast" ? 1.0 : 0.62, sh.kind !== "mg");
          if (game._applyIncomingOrdnanceDamage) {
            const cal = sh.kind === "coast" ? 203 : (sh.kind === "mg" ? 14.5 : 37);
            const shType = sh.kind === "coast" ? "he" : (sh.kind === "mg" ? "mg" : "auto37");
            game._applyIncomingOrdnanceDamage(sh.gx, sh.gy, sh.gz, shType, cal, false, sh.gx - sh.vx * 0.5, sh.gy - sh.vy * 0.5, sh.gz - sh.vz * 0.5, null);
          }
        }
      }

      // 5. Terrain / Ocean Impact — SKIP expensive getTerrainInfo() for high-altitude shells!
      let gh = seaL;
      if (!hit && (sh.gy <= terrainCheckY || sh.life <= 0)) {
        if (sh.gy <= terrainCheckY) gh = Math.max(seaL, this.world.getTerrainInfo(sh.gx, sh.gz, false).height);
        if (sh.gy <= gh || sh.life <= 0) {
          hit = true;
          if (sh.kind === "coast") {
            const dImpact = Math.hypot(sh.gx - px, sh.gz - pz);
            if (game.onFoot && game.playerFoot && dImpact < 26.0 && game.damageLocalPlayer) {
              const shielded = !!this._checkCoverSegmentHit(sh.gx, gh + 1.2, sh.gz, game.playerFoot.x, game.playerFoot.y + 1.0, game.playerFoot.z);
              const coverMult = shielded ? 0.25 : 1.0;
              const splashFrac = Math.max(0.25, 1.0 - dImpact / 26.0) * coverMult;
              const outA = Math.atan2(game.playerFoot.x - sh.gx, game.playerFoot.z - sh.gz);
              game.damageLocalPlayer(
                Math.round(68 * splashFrac),
                shielded ? "203mm BLAST (SHIELDED BY COVER)" : "BASTION-140 203mm ARTILLERY BLAST",
                { x: Math.sin(outA) * (11 * splashFrac), y: 8.5 * splashFrac, z: Math.cos(outA) * (11 * splashFrac) },
                true
              );
            } else if (!ap && !ab && !game.onFoot && game.vehicle && dImpact < 26.0 && game._applyIncomingOrdnanceDamage) {
              game._applyIncomingOrdnanceDamage(sh.gx, gh + 0.5, sh.gz, "he", 203, false, sh.gx - sh.vx * 0.5, sh.gy - sh.vy * 0.5, sh.gz - sh.vz * 0.5, null);
            }

            if (dImpact < 160.0) {
              const prox = Math.max(0.2, 1.0 - dImpact / 160.0);
              if (dImpact < 54.0) {
                game.cameraShake = Math.max(game.cameraShake || 0, prox * 1.25);
                if (game.triggerShellShock) game.triggerShellShock(Math.min(1.0, 0.45 + prox * 0.65), dImpact < 28.0);
              }
              this._playWw2Sound("heavy_thud", Math.min(1.0, 0.45 + prox * 0.65), dImpact, game);
            }
            if (game.particles) {
              const isWater = (sh.gy <= seaL + 1.2);
              if (isWater) {
                for (let k = 0; k < 6; k++) {
                  game.particles.emitRGB(sh.gx + (Math.random() - 0.5) * 4.5, seaL + 1.2, sh.gz + (Math.random() - 0.5) * 4.5, (Math.random() - 0.5) * 9, 18 + Math.random() * 24, (Math.random() - 0.5) * 9, 0.86, 0.96, 1.0, 3.8, -9.5, 2.0);
                }
              } else {
                game.particles.emitCrashBurst(sh.gx, gh + 0.6, sh.gz, 4.2, "rock", game.weather ? game.weather.weather : "clear");
              }
            }
          } else if (sh.kind === "mg" && game.particles && segDistToPlayer < 140) {
            game.particles.emitRGB(sh.gx, gh + 0.4, sh.gz, (Math.random() - 0.5) * 2, 2.6 + Math.random() * 2, (Math.random() - 0.5) * 2, 0.72, 0.64, 0.48, 1.1, -6.5, 0.65);
          }
        }
      }

      if (hit) {
        sh.mesh.visible = false;
        if (!this._shellPool) this._shellPool = { coast: [], aa: [], mg: [] };
        const pool = this._shellPool[sh.kind] || (this._shellPool[sh.kind] = []);
        if (pool.length < 48) pool.push(sh.mesh);
        else this.scene.remove(sh.mesh);
        this.activeShells.splice(i, 1);
      }
    }

    if (isAuth && game.network && game.network.mode !== "offline" && (showFort || this.vaultUnlocked)) {
      this._syncAccum += stepDt;
      if (this._syncAccum >= 0.45) {
        this._syncAccum = 0;
        game.network.send({ type: "fortress_sync", data: this.exportSyncState() });
      }
    }
  }
};
