// ============================================================================
// KRASNO-KAMENKA OBLAST v30.7 — KAMENKA-CENTRAL HQ SOVIET ADMINISTRATIVE CITY
// Upgrades HQ from a small depot village into a fortified medium-sized Soviet
// administrative city (low-to-mid-rise Stalinkas, Khrushchyovkas, collidable
// red-brick Kamenka Kremlin with corner watchtowers & glowing ruby star spire,
// Krasno Division Command & Mecha Depot, perimeter watchtowers & road gates!)
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.World.prototype, {
  _buildKamenkaHQCity(town, grp, ty) {
    const cityGrp = new THREE.Group();
    cityGrp.userData.noRoadSweep = true;

    // Shared procedural Soviet architectural materials
    const matRedBrick = new THREE.MeshStandardMaterial({ color: 0x7c2a24, roughness: 0.90 });
    const matBrickTrim = new THREE.MeshStandardMaterial({ color: 0xcdc4b2, roughness: 0.84 });
    const matKremlinRoof = new THREE.MeshStandardMaterial({ color: 0x26543c, roughness: 0.72, metalness: 0.18 });
    const matStalinka = new THREE.MeshStandardMaterial({ color: 0xb99d73, roughness: 0.88 });
    const matStalinkaBase = new THREE.MeshStandardMaterial({ color: 0x6e6962, roughness: 0.92 });
    const matPanelGrey = new THREE.MeshStandardMaterial({ color: 0x7f8580, roughness: 0.93 });
    const matPanelAlt = new THREE.MeshStandardMaterial({ color: 0x8f8a7c, roughness: 0.92 });
    const matRoofTar = new THREE.MeshStandardMaterial({ color: 0x323638, roughness: 0.94 });
    const matOliveSteel = new THREE.MeshStandardMaterial({ color: 0x3d4832, roughness: 0.78, metalness: 0.36 });
    const matDarkSteel = new THREE.MeshStandardMaterial({ color: 0x222629, roughness: 0.72, metalness: 0.50 });
    const matRubyStar = new THREE.MeshBasicMaterial({ color: 0xff1e2d });
    const matWinDay = new THREE.MeshStandardMaterial({ color: 0x232d36, roughness: 0.45, metalness: 0.35 });
    const matWinWarm = new THREE.MeshStandardMaterial({
      color: 0xffe29a, emissive: 0xffb84d, emissiveIntensity: 0.55, roughness: 0.40
    });
    const matBeaconRed = new THREE.MeshBasicMaterial({ color: 0xff2b38 });
    const matConcretePad = new THREE.MeshStandardMaterial({ color: 0x525654, roughness: 0.95 });

    // Helper: check if a footprint is strictly clear of all roads, bridges, and the central HQ plaza
    const isSpotClear = (lx, lz, hw, hd) => {
      const distCenter = Math.hypot(lx, lz);
      if (distCenter < 86) return false; // Keep core Garage/Warehouse/Armory plaza wide open
      const wx = town.x + lx, wz = town.z + lz;
      // Check against placed town slots (Garage, Warehouse, Armory)
      if (town._placedSlots) {
        for (let i = 0; i < town._placedSlots.length; i++) {
          const ex = town._placedSlots[i];
          if (Math.hypot(lx - ex.x, lz - ex.z) < (ex.r + Math.max(hw, hd) + 6.0)) return false;
        }
      }
      if (this.getNearestRoad) {
        const pts = [[0, 0], [hw, hd], [-hw, hd], [hw, -hd], [-hw, -hd], [hw, 0], [-hw, 0], [0, hd], [0, -hd]];
        for (let k = 0; k < pts.length; k++) {
          const nr = this.getNearestRoad(wx + pts[k][0], wz + pts[k][1]);
          if (nr && nr.seg) {
            const minC = (nr.seg.width || 7.4) * 0.55 + 7.5;
            if (nr.dist < minC) return false;
          }
        }
      }
      return true;
    };

    const addCollider = (lx, lz, w, h, d, label, baseYOff = 0) => {
      const wx = town.x + lx, wz = town.z + lz;
      this.buildingColliders.push({
        minX: wx - w * 0.5, maxX: wx + w * 0.5,
        minZ: wz - d * 0.5, maxZ: wz + d * 0.5,
        yMin: ty + baseYOff - 1.5, yMax: ty + baseYOff + h + 1.0,
        label
      });
    };

    const sampleLocalY = (lx, lz) => {
      const h = this.getBaseHeight(town.x + lx, town.z + lz);
      return Number.isFinite(h) ? (h - ty) : 0;
    };

    // ========================================================================
    // 1. THE KAMENKA KREMLIN (COLLIDABLE MEDIUM-SIZED SOVIET CITADEL!)
    //    Placed cleanly in the road-free North-Northeast sector at (52, -148)
    // ========================================================================
    {
      const kx = 52, kz = -148;
      const ky = sampleLocalY(kx, kz);
      const kGrp = new THREE.Group();
      kGrp.position.set(kx, ky, kz);

      // Paved cobblestone/concrete Kremlin courtyard slab
      const kPad = new THREE.Mesh(new THREE.BoxGeometry(66, 0.6, 56), matConcretePad);
      kPad.position.set(0, 0.2, 0); kPad.receiveShadow = true; kGrp.add(kPad);

      // Collidable Red-Brick Crenellated Curtain Walls (South wall has wide open ceremonial gate!)
      const walls = [
        [0, -26, 62, 8.5, 2.6, "Kamenka Kremlin North Wall"],
        [-30, 0, 2.6, 8.5, 52, "Kamenka Kremlin West Wall"],
        [30, 0, 2.6, 8.5, 52, "Kamenka Kremlin East Wall"],
        [-19, 26, 22, 8.5, 2.6, "Kamenka Kremlin South Wall"],
        [19, 26, 22, 8.5, 2.6, "Kamenka Kremlin South Wall"]
      ];
      for (const [wx, wz, ww, wh, wd, lbl] of walls) {
        const wm = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), matRedBrick);
        wm.position.set(wx, wh * 0.5, wz); wm.castShadow = true; wm.receiveShadow = true;
        kGrp.add(wm);
        // White limestone parapet band + swallowtail merlons
        const trim = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.25, 0.45, wd + 0.25), matBrickTrim);
        trim.position.set(wx, wh - 0.35, wz); kGrp.add(trim);
        addCollider(kx + wx, kz + wz, ww, wh, wd, lbl, ky);
      }

      // Ceremonial Spasskaya-style Gate Archway (drive-through 14m wide!)
      const gateLintel = new THREE.Mesh(new THREE.BoxGeometry(16.5, 3.6, 3.2), matRedBrick);
      gateLintel.position.set(0, 8.8, 26); kGrp.add(gateLintel);
      const gateCrest = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.4, 3.5), matBrickTrim);
      gateCrest.position.set(0, 11.4, 26); kGrp.add(gateCrest);
      const gateStar = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), matRubyStar);
      gateStar.position.set(0, 13.6, 26); kGrp.add(gateStar);

      // 4 Collidable Corner Kremlin Watchtowers (Red brick + green tiered roofs + glowing beacons)
      for (const tx of [-30, 30]) {
        for (const tz of [-26, 26]) {
          const base = new THREE.Mesh(new THREE.BoxGeometry(7.6, 14.5, 7.6), matRedBrick);
          base.position.set(tx, 7.25, tz); base.castShadow = true; kGrp.add(base);
          const collar = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.9, 8.4), matBrickTrim);
          collar.position.set(tx, 14.6, tz); kGrp.add(collar);
          const upper = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.2, 5.6), matRedBrick);
          upper.position.set(tx, 17.5, tz); kGrp.add(upper);
          const spire = new THREE.Mesh(new THREE.ConeGeometry(4.4, 8.5, 4), matKremlinRoof);
          spire.rotation.y = Math.PI / 4;
          spire.position.set(tx, 24.2, tz); kGrp.add(spire);
          const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), matRubyStar);
          star.position.set(tx, 29.2, tz); kGrp.add(star);
          addCollider(kx + tx, kz + tz, 7.8, 20.0, 7.8, "Kamenka Kremlin Watchtower", ky);
        }
      }

      // Central Dom Sovetov / Kamenka Kremlin Palace (Collidable neoclassical Soviet seat!)
      const palBase = new THREE.Mesh(new THREE.BoxGeometry(34, 13.5, 22), matBrickTrim);
      palBase.position.set(0, 6.75, -4); palBase.castShadow = true; palBase.receiveShadow = true; kGrp.add(palBase);
      const palUpper = new THREE.Mesh(new THREE.BoxGeometry(24, 7.5, 16), matStalinka);
      palUpper.position.set(0, 17.25, -4); palUpper.castShadow = true; kGrp.add(palUpper);
      const palRoof = new THREE.Mesh(new THREE.BoxGeometry(25.2, 1.1, 17.2), matKremlinRoof);
      palRoof.position.set(0, 21.5, -4); kGrp.add(palRoof);

      // Front Neoclassical Colonnade Pillars
      for (let cx = -11; cx <= 11; cx += 4.4) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 11.5, 8), matBrickTrim);
        col.position.set(cx, 5.75, 7.8); kGrp.add(col);
      }
      const portico = new THREE.Mesh(new THREE.BoxGeometry(26, 2.0, 3.2), matBrickTrim);
      portico.position.set(0, 12.2, 7.8); kGrp.add(portico);

      // Lit Soviet palace window bands
      for (let fl = 0; fl < 3; fl++) {
        const wb = new THREE.Mesh(new THREE.BoxGeometry(34.3, 1.5, 19.5), fl === 1 ? matWinWarm : matWinDay);
        wb.position.set(0, 3.2 + fl * 3.8, -4); kGrp.add(wb);
      }

      // Central Clock Tower Spire + Towering Glowing Ruby Soviet Star!
      const cTower = new THREE.Mesh(new THREE.BoxGeometry(8.2, 12.0, 8.2), matRedBrick);
      cTower.position.set(0, 27.5, -4); kGrp.add(cTower);
      const cTrim = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.9, 8.8), matBrickTrim);
      cTrim.position.set(0, 33.6, -4); kGrp.add(cTrim);
      const cSpire = new THREE.Mesh(new THREE.ConeGeometry(4.2, 12.5, 8), matKremlinRoof);
      cSpire.position.set(0, 40.2, -4); kGrp.add(cSpire);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.30, 5.5, 6), matBrickTrim);
      mast.position.set(0, 48.0, -4); kGrp.add(mast);
      const rubyStar = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), matRubyStar);
      rubyStar.position.set(0, 51.4, -4); kGrp.add(rubyStar);

      // Propaganda / Oblast HQ Banner on Kremlin Front
      if (this._makeLoreSignMesh) {
        const kSign = this._makeLoreSignMesh(16.0, 4.2, "#5c1414", "#f8e3a3",
          "КАМЕНКА-ЦЕНТР // KRASNO-KAMENKA HQ",
          "KRASNO DIVISION ADMINISTRATION",
          "IRON RING PERIMETER COMMAND");
        kSign.position.set(0, 14.5, 9.5);
        kGrp.add(kSign);
      }

      addCollider(kx, kz - 4, 34.4, 22.0, 22.4, "Kamenka Kremlin Palace", ky);
      cityGrp.add(kGrp);
    }

    // ========================================================================
    // 2. KRASNO DIVISION MECHA MAINTENANCE DEPOT & RADAR MAST (East-SE of HQ)
    // ========================================================================
    const buildMechaDepot = (dx, dz) => {
      if (!isSpotClear(dx, dz, 22, 18)) return;
      const dy = sampleLocalY(dx, dz);
      const dGrp = new THREE.Group();
      dGrp.position.set(dx, dy, dz);

      const hangar = new THREE.Mesh(new THREE.BoxGeometry(28, 12.5, 18), matOliveSteel);
      hangar.position.set(0, 6.25, 0); hangar.castShadow = true; hangar.receiveShadow = true; dGrp.add(hangar);
      const hRoof = new THREE.Mesh(new THREE.BoxGeometry(29.2, 1.0, 19.2), matRoofTar);
      hRoof.position.set(0, 13.0, 0); dGrp.add(hRoof);
      const redBand = new THREE.Mesh(new THREE.BoxGeometry(28.3, 1.1, 18.3), matRedBrick);
      redBand.position.set(0, 10.6, 0); dGrp.add(redBand);

      // Twin Fuel Silos & Soviet Radio/Radar Mast
      for (const sx of [-17.5, -22.0]) {
        const silo = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 11.0, 12), matPanelGrey);
        silo.position.set(sx, 5.5, -2); silo.castShadow = true; dGrp.add(silo);
      }
      const radioMast = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.75, 34, 6), matRedBrick);
      radioMast.position.set(17, 17, -6); dGrp.add(radioMast);
      const mastTip = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), matBeaconRed);
      mastTip.position.set(17, 34.4, -6); dGrp.add(mastTip);

      addCollider(dx, dz, 28.4, 13.5, 18.4, "Krasno Division Mecha Depot", dy);
      cityGrp.add(dGrp);
    };
    buildMechaDepot(132, -52);

    // ========================================================================
    // 3. MEDIUM-SIZED SOVIET URBAN BLOCKS (STALINKAS & KHRUSHCHYOVKAS!)
    //    4-to-6 story low/mid-rise Soviet residential & ministry buildings
    // ========================================================================
    const buildSovietBlock = (bx, bz, w, h, d, yaw, style) => {
      const foot = Math.max(w, d) * 0.55;
      if (!isSpotClear(bx, bz, foot, foot)) return;
      const by = sampleLocalY(bx, bz);
      const bGrp = new THREE.Group();
      bGrp.position.set(bx, by, bz);
      bGrp.rotation.y = yaw;

      const isStalinka = (style === "stalinka");
      const wallMat = isStalinka ? matStalinka : (style === "alt" ? matPanelAlt : matPanelGrey);

      // Ground plinth
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 2.2, d + 0.4), matStalinkaBase);
      plinth.position.set(0, 1.1, 0); bGrp.add(plinth);

      // Main 4–6 story facade
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      body.position.set(0, h * 0.5 + 1.0, 0); body.castShadow = true; body.receiveShadow = true; bGrp.add(body);

      // Roof cornice / parapet
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.9, d + 0.7), isStalinka ? matBrickTrim : matRoofTar);
      roof.position.set(0, h + 1.35, 0); bGrp.add(roof);

      // Floor-by-floor Soviet window bands (alternating lit warm amber & dark glass)
      const floors = Math.max(3, Math.floor((h - 1.5) / 3.4));
      for (let f = 0; f < floors; f++) {
        const wy = 3.2 + f * 3.4;
        const winBand = new THREE.Mesh(
          new THREE.BoxGeometry(w + 0.18, 1.35, d + 0.18),
          ((f + Math.round(bx)) % 2 === 0) ? matWinWarm : matWinDay
        );
        winBand.position.set(0, wy, 0);
        bGrp.add(winBand);
      }

      // Rooftop ventilation housing & TV antenna
      const pent = new THREE.Mesh(new THREE.BoxGeometry(w * 0.28, 2.1, d * 0.35), matRoofTar);
      pent.position.set(-w * 0.18, h + 2.6, 0); bGrp.add(pent);

      // Approximate world-aligned collider covering rotated footprint
      const cA = Math.abs(Math.cos(yaw)), sA = Math.abs(Math.sin(yaw));
      const cw = w * cA + d * sA;
      const cd = w * sA + d * cA;
      addCollider(bx, bz, cw, h + 2.0, cd, isStalinka ? "Kamenka Stalinka Block" : "Kamenka Khrushchyovka", by);
      cityGrp.add(bGrp);
    };

    const urbanSpecs = [
      // Inner Administrative Ring (Stalinkas — ochre neoclassical 4-5 stories)
      [-125,  -45, 26, 16.5, 13,  0.15, "stalinka"],
      [ 112,   98, 28, 17.5, 13, -0.22, "stalinka"],
      [ -42,  125, 26, 16.0, 12,  0.05, "stalinka"],
      [ 145,   15, 24, 15.5, 12,  1.45, "stalinka"],
      // Mid & Outer Soviet Panel Apartment Blocks (Khrushchyovkas — 5-6 stories)
      [ -95, -145, 30, 18.0, 12,  0.28, "panel"],
      [ 148, -135, 28, 17.0, 12, -0.35, "alt"],
      [ 195,  -68, 30, 18.5, 12,  1.32, "panel"],
      [ 185,  140, 28, 17.5, 12,  0.40, "alt"],
      [  88,  185, 32, 19.0, 13, -0.18, "panel"],
      [ -28,  198, 30, 18.0, 12,  0.12, "alt"],
      [-155,  118, 28, 17.5, 12, -0.45, "panel"],
      [-188,   48, 30, 18.5, 12,  1.42, "alt"],
      [-185,  -85, 28, 17.0, 12,  0.52, "panel"],
      [-135, -195, 30, 18.5, 12, -0.25, "alt"],
      [  -8, -215, 32, 19.5, 13,  0.08, "panel"],
      [ 115, -215, 28, 17.5, 12, -0.14, "stalinka"],
      [ 220,   65, 28, 17.5, 12,  1.52, "panel"],
      [-215,  -15, 28, 18.0, 12,  1.58, "stalinka"]
    ];
    for (const sp of urbanSpecs) {
      buildSovietBlock(sp[0], sp[1], sp[2], sp[3], sp[4], sp[5], sp[6]);
    }

    // ========================================================================
    // 4. FORTIFIED PERIMETER WATCHTOWERS (6 COLLIDABLE SOVIET GUARD TOWERS!)
    // ========================================================================
    const watchTowers = [
      [ 168,  -12],
      [ 162,  112],
      [ -18,  168],
      [-168,   92],
      [-165, -125],
      [  85, -225]
    ];
    for (const [tx, tz] of watchTowers) {
      if (!isSpotClear(tx, tz, 6.0, 6.0)) continue;
      const wy = sampleLocalY(tx, tz);
      const tGrp = new THREE.Group();
      tGrp.position.set(tx, wy, tz);

      // Concrete bunker base + 4 steel lattice legs + elevated armored guard cabin
      const bunker = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.6, 5.2), matStalinkaBase);
      bunker.position.set(0, 1.8, 0); bunker.castShadow = true; tGrp.add(bunker);
      for (const lx of [-1.8, 1.8]) {
        for (const lz of [-1.8, 1.8]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.38, 11.0, 0.38), matDarkSteel);
          leg.position.set(lx, 8.8, lz); tGrp.add(leg);
        }
      }
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.4, 4.8), matOliveSteel);
      cabin.position.set(0, 15.2, 0); cabin.castShadow = true; tGrp.add(cabin);
      const win = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.1, 5.0), matWinWarm);
      win.position.set(0, 15.6, 0); tGrp.add(win);
      const tRoof = new THREE.Mesh(new THREE.ConeGeometry(4.0, 2.8, 4), matKremlinRoof);
      tRoof.rotation.y = Math.PI / 4;
      tRoof.position.set(0, 18.2, 0); tGrp.add(tRoof);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.36, 6, 6), matBeaconRed);
      beacon.position.set(0, 19.9, 0); tGrp.add(beacon);

      addCollider(tx, tz, 5.4, 18.0, 5.4, "Kamenka HQ Watchtower", wy);
      cityGrp.add(tGrp);
    }

    grp.add(cityGrp);
  }
});
