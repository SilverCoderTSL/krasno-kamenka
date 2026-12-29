// ============================================================================
// js/ai_fortress_meshes.js — Bastion-140 3D Fortress Meshes, Bunkers, AA Towers, Radars & Drones
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.AiFortressSystem.prototype, {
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
  },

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
    const wallSegTops = new Array(wallSegs).fill(null);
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

      const wallTopY = gy + 28.75;
      wallSegTops[i] = wallTopY;

      // Register tight subdivided world-space AABBs along the rotated curtain wall
      // so bullets, shells, rockets, missiles, and vehicles collide solidly with zero gaps!
      const subSegs = 20;
      const subLen = segLen / subSegs;
      const halfThick = 9.2;
      const subHw = Math.abs(subLen * 0.52 * cosM) + Math.abs(halfThick * sinM);
      const subHd = Math.abs(subLen * 0.52 * sinM) + Math.abs(halfThick * cosM);
      for (let s = 0; s < subSegs; s++) {
        const tOff = -segLen * 0.5 + (s + 0.5) * subLen;
        const wx = this.cx + lx + tOff * cosM;
        const wz = this.cz + lz - tOff * sinM;
        this._registerCoverBox(wx, gy - 4.5, wz, subHw, 33.25, subHd, "Bastion Curtain Wall");
      }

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
        this._registerCoverBox(this.cx + bx, bgy - 4.5, this.cz + bz, 14.5, 42.5, 14.5, "Bastion Watchtower");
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
      const gyGround = this._groundY(gx, gz);
      let baseY = gyGround;
      const grp = new THREE.Group();

      if (kind === "coast") {
        // Seat coastal battery on a cantilevered fortified barbette platform ON TOP of the perimeter curtain wall!
        let angNorm = Math.atan2(lx, lz);
        if (angNorm < 0) angNorm += Math.PI * 2;
        const segIdx = Math.floor((angNorm / (Math.PI * 2)) * wallSegs) % wallSegs;
        const segTopY = (wallSegTops[segIdx] !== null && wallSegTops[segIdx] !== undefined)
          ? wallSegTops[segIdx]
          : (gyGround + 28.75);
        const wallTopY = Math.max(segTopY, gyGround + 28.75);
        baseY = wallTopY + 2.6; // Top surface of the cantilevered bastion platform deck
        grp.position.set(lx, baseY, lz);

        // Deep concrete support pier anchored straight down into the curtain wall body (zero floating!)
        const supportPier = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 16.5, 16.0, 8), matConc);
        supportPier.position.y = -10.4;
        grp.add(supportPier);

        // Heavy octagonal cantilevered bastion deck slab + dark armored rim collar
        const platDeck = new THREE.Mesh(new THREE.CylinderGeometry(19.6, 21.8, 3.0, 8), matConcDk);
        platDeck.position.y = -1.5;
        grp.add(platDeck);
        const rimCollar = new THREE.Mesh(new THREE.CylinderGeometry(20.1, 20.1, 0.7, 8), matArmor);
        rimCollar.position.y = 0.05;
        grp.add(rimCollar);

        // 8 angled steel/concrete corbel buttresses tying the overhanging deck into the curtain wall
        for (let bi = 0; bi < 8; bi++) {
          const ba = (bi / 8) * Math.PI * 2 + Math.PI * 0.125;
          const strut = new THREE.Mesh(new THREE.BoxGeometry(2.4, 9.5, 3.6), matConc);
          strut.position.set(Math.sin(ba) * 15.8, -5.6, Math.cos(ba) * 15.8);
          strut.rotation.y = ba;
          strut.rotation.x = 0.42;
          grp.add(strut);
        }

        // Perimeter armored blast merlons around the platform rim (walkway gap between merlons & barbette)
        for (let mi = 0; mi < 8; mi++) {
          const ma = (mi / 8) * Math.PI * 2;
          const merlon = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.9, 1.4), matConc);
          merlon.position.set(Math.sin(ma) * 18.2, 1.05, Math.cos(ma) * 18.2);
          merlon.rotation.y = ma;
          grp.add(merlon);
          const capRail = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.35, 1.6), matArmor);
          capRail.position.set(Math.sin(ma) * 18.2, 2.1, Math.cos(ma) * 18.2);
          capRail.rotation.y = ma;
          grp.add(capRail);
        }

        // Register walkable/landable elevated platform deck
        if (this.world) {
          this.world.customPlatforms = this.world.customPlatforms || [];
          this.world.customPlatforms.push({ cx: gx, cz: gz, rTop: 19.6, rBot: 21.8, topY: baseY + 0.1, surface: "asphalt" });
        }

        // Reinforced concrete barbette seated directly on top of the wall platform
        const base = new THREE.Mesh(new THREE.CylinderGeometry(13.2, 15.2, 6.2, 8), matConcDk);
        base.position.y = 3.1;
        grp.add(base);
      } else {
        grp.position.set(lx, baseY, lz);

        // Sloped earthwork embankment + stepped reinforced concrete barbette
        const earthBerms = new THREE.Mesh(
          new THREE.CylinderGeometry(13.5, 17.0, 3.5, 8),
          matDirt
        );
        earthBerms.position.y = 1.6;
        grp.add(earthBerms);

        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(10.2, 12.6, 6.6, 8),
          matConcDk
        );
        base.position.y = 3.3;
        grp.add(base);
      }

      // Sandbagged parapet ring around base rim
      const bagRingCount = kind === "coast" ? 16 : 12;
      const bagR = kind === "coast" ? 13.8 : 10.6;
      const bagY = kind === "coast" ? 6.4 : 6.8;
      for (let b = 0; b < bagRingCount; b++) {
        const ba = (b / bagRingCount) * Math.PI * 2;
        const sb = new THREE.Mesh(geoBag, matSandbag);
        sb.position.set(Math.sin(ba) * bagR, bagY, Math.cos(ba) * bagR);
        sb.rotation.y = ba + Math.PI * 0.5;
        grp.add(sb);
      }

      const turret = new THREE.Group();
      turret.position.y = kind === "coast" ? 6.4 : 7.0;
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
      const instH = kind === "coast" ? 17.5 : 14.0;
      if (kind === "coast") {
        // Solid collider for the cantilevered bastion platform deck & support pier on top of the wall
        this._registerCoverBox(gx, baseY - 3.0, gz, 19.6, 3.2, 19.6, `${label} Platform`, true);
      }
      this._registerCoverBox(gx, baseY, gz, instRad, instH, instRad, label, true);

      this.installations.push({
        id, kind, label,
        lx, lz, gx, gy: baseY + (kind === "coast" ? 10.5 : 9.0), gz,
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

});
