// Auto-modularized from js/world.js
window.KK = window.KK || {};

Object.assign(KK.World.prototype, {
  _sampleTramTrack(s, R, rc, out) {
    const h = R - rc;
    const Ls = h * 2.0;
    const Lc = Math.PI * 0.5 * rc;
    const Q = Ls + Lc;
    const perim = Q * 4.0;
    let p = s % perim;
    if (p < 0) p += perim;
    const q = Math.floor(p / Q);
    const u = p - q * Q;
    if (q === 0) {
      if (u <= Ls) { out.x = R; out.z = -h + u; }
      else { const a = (u - Ls) / rc; out.x = h + Math.cos(a) * rc; out.z = h + Math.sin(a) * rc; }
    } else if (q === 1) {
      if (u <= Ls) { out.x = h - u; out.z = R; }
      else { const a = Math.PI * 0.5 + (u - Ls) / rc; out.x = -h + Math.cos(a) * rc; out.z = h + Math.sin(a) * rc; }
    } else if (q === 2) {
      if (u <= Ls) { out.x = -R; out.z = h - u; }
      else { const a = Math.PI + (u - Ls) / rc; out.x = -h + Math.cos(a) * rc; out.z = -h + Math.sin(a) * rc; }
    } else {
      if (u <= Ls) { out.x = -h + u; out.z = -R; }
      else { const a = Math.PI * 1.5 + (u - Ls) / rc; out.x = h + Math.cos(a) * rc; out.z = -h + Math.sin(a) * rc; }
    }
    return out;
  },

  _buildZolotoyMetropolis() {
    if (!KK.ZOLOTOY_CITY) return;
    if (KK.ZolotoyCityBuilder && KK.ZolotoyCityBuilder.build) {
      KK.ZolotoyCityBuilder.build(this);
      return;
    }
    const zc = KK.ZOLOTOY_CITY;
    const baseY = zc._baseH !== undefined ? zc._baseH : this.getBaseHeight(zc.cx, zc.cz);
    const grp = new THREE.Group();
    grp.position.set(zc.cx, baseY, zc.cz);

    const hs = zc.halfSpan || 840;
    const ringR = zc.ringRadius || 680;
    const R = zc.tramRadius || 380;
    const rc = 75.0;
    const hTram = R - rc;

    // v22 Procedural Architectural Curtain-Wall & Street-Shop Facade Textures (0 extra draw calls!)
    const makeFacadeTex = (baseHex, mullionHex, litHex, darkHex, cols, rows, repX = 2, repY = 6) => {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 256, 256);
      const cw = 256 / cols, rh = 256 / rows;
      for (let r = 0; r < rows; r++) {
        // Horizontal spandrel floor slab
        ctx.fillStyle = mullionHex;
        ctx.fillRect(0, r * rh, 256, Math.max(2, rh * 0.24));
        for (let c = 0; c < cols; c++) {
          const seed = Math.sin(r * 19.31 + c * 7.17 + cols * 3.1) * 43758.5453;
          const rnd = seed - Math.floor(seed);
          ctx.fillStyle = rnd > 0.62 ? litHex : (rnd > 0.30 ? darkHex : baseHex);
          ctx.fillRect(c * cw + 2, r * rh + rh * 0.26, cw - 4, rh * 0.66);
        }
      }
      // Vertical structural mullions
      ctx.fillStyle = mullionHex;
      for (let c = 0; c <= cols; c++) ctx.fillRect(c * cw - 1, 0, 2, 256);
      const tx = new THREE.CanvasTexture(cv);
      tx.wrapS = THREE.RepeatWrapping; tx.wrapT = THREE.RepeatWrapping;
      tx.repeat.set(repX, repY);
      return tx;
    };
    const texGlassBlue = makeFacadeTex("#245778", "#102838", "#a8e6ff", "#1a3c54", 8, 12, 2, 6);
    const texGlassTeal = makeFacadeTex("#126b78", "#0b3640", "#8ef2f2", "#0f4954", 8, 12, 2, 6);
    const texGlassGold = makeFacadeTex("#8c6b2e", "#3d2c12", "#ffe599", "#5c451d", 8, 12, 2, 6);
    const texStoneGrid = makeFacadeTex("#c8b694", "#7a6b52", "#ffdfa0", "#454c54", 6, 10, 2, 5);
    const texShopFront = makeFacadeTex("#222730", "#111419", "#ffe8a3", "#1e3a52", 4, 2, 3, 1);

    const matGlass1    = new THREE.MeshStandardMaterial({ color: 0x62a8cc, map: texGlassBlue, roughness: 0.20, metalness: 0.72 });
    const matGlass2    = new THREE.MeshStandardMaterial({ color: 0x3b7899, map: texGlassBlue, roughness: 0.24, metalness: 0.68 });
    const matGlassTeal = new THREE.MeshStandardMaterial({ color: 0x38b4c4, map: texGlassTeal, roughness: 0.22, metalness: 0.70 });
    const matGlassGold = new THREE.MeshStandardMaterial({ color: 0xe8c16b, map: texGlassGold, roughness: 0.24, metalness: 0.72 });
    const matTitanium  = new THREE.MeshStandardMaterial({ color: 0xd8e1e8, map: texStoneGrid, roughness: 0.36, metalness: 0.54 });
    const matConc      = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, map: texStoneGrid, roughness: 0.78 });
    const matConcDk    = new THREE.MeshStandardMaterial({ color: 0x5c646c, roughness: 0.84 });
    const matSandB     = new THREE.MeshStandardMaterial({ color: 0xe3cca0, map: texStoneGrid, roughness: 0.78 });
    const matTerra     = new THREE.MeshStandardMaterial({ color: 0xc27d58, map: texStoneGrid, roughness: 0.82 });
    const matShopfront = new THREE.MeshStandardMaterial({ color: 0xffffff, map: texShopFront, emissive: 0xffd27d, emissiveMap: texShopFront, emissiveIntensity: 0.42, roughness: 0.35 });
    const matGoldSand  = new THREE.MeshStandardMaterial({ color: 0xedc878, roughness: 0.56, metalness: 0.24 });
    const matTealStone = new THREE.MeshStandardMaterial({ color: 0x16a3a3, roughness: 0.32, metalness: 0.44 });
    const matWinLit    = new THREE.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffb703, emissiveIntensity: 0.55 });
    const matWinCyan   = new THREE.MeshStandardMaterial({ color: 0x9cf6ff, emissive: 0x00d9ff, emissiveIntensity: 0.52 });
    const matBurjStrip = new THREE.MeshStandardMaterial({ color: 0xe0faff, emissive: 0x00e5ff, emissiveIntensity: 0.75, roughness: 0.2 });
    const matRail      = new THREE.MeshStandardMaterial({ color: 0x4b535c, metalness: 0.82, roughness: 0.28 });
    const matDark      = new THREE.MeshStandardMaterial({ color: 0x191d22, roughness: 0.82 });
    const matAsphalt   = new THREE.MeshStandardMaterial({ color: 0x252a32, roughness: 0.88 });
    const matGrassPk   = new THREE.MeshStandardMaterial({ color: 0x35823c, roughness: 0.90 });
    const matPole      = new THREE.MeshStandardMaterial({ color: 0x3a424c, metalness: 0.68, roughness: 0.38 });
    const matLamp      = new THREE.MeshBasicMaterial({ color: 0xfff0b3 });
    const matCarHL     = new THREE.MeshBasicMaterial({ color: 0xfff5cc });
    const matRedL      = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const matGrnL      = new THREE.MeshBasicMaterial({ color: 0x2de08b });
    const matCyanGlow  = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const matAmberGlow = new THREE.MeshBasicMaterial({ color: 0xffc83d });
    const matMagGlow   = new THREE.MeshBasicMaterial({ color: 0xff4d94 });
    const matWhite     = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
    const matCanopy1   = new THREE.MeshStandardMaterial({ color: 0x1c7c8c, roughness: 0.72 });
    const matCanopy2   = new THREE.MeshStandardMaterial({ color: 0xc95a36, roughness: 0.75 });
    const matCanopy3   = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.72 });
    const matWoodBench = new THREE.MeshStandardMaterial({ color: 0x7d5432, roughness: 0.88 });

    // Track shared emissive/night materials so Zolotoy bursts into glowing Dubai night mode dynamically!
    this.cityNightMats = {
      winWarm: matWinLit,
      winCyan: matWinCyan,
      burjStrip: matBurjStrip,
      lamp: matLamp,
      carHL: matCarHL,
      redBeacon: matRedL,
      cyanGlow: matCyanGlow,
      amberGlow: matAmberGlow,
      magGlow: matMagGlow
    };

    // Instancing batcher for ultra-high FPS across the 400% expanded skyline!
    const instMap = new Map();
    const _dm = new THREE.Object3D();
    const pushInst = (key, geo, mat, px, py, pz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
      let bk = instMap.get(key);
      if (!bk) { bk = { geo, mat, mats: [] }; instMap.set(key, bk); }
      _dm.position.set(px, py, pz);
      _dm.rotation.set(rx, ry, rz);
      _dm.scale.set(sx, sy, sz);
      _dm.updateMatrix();
      bk.mats.push(_dm.matrix.clone());
    };

    const geoUnitBox = new THREE.BoxGeometry(1, 1, 1);
    const geoUnitCyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
    const geoHexCyl  = new THREE.CylinderGeometry(0.5, 0.5, 1, 6);
    const geoLampOrb = new THREE.SphereGeometry(0.36, 6, 6);
    const geoPalmT   = this.geoPalmSeg || new THREE.CylinderGeometry(0.18, 0.26, 2.8, 6);
    const geoPalmF   = this.geoPalmFrond || new THREE.BoxGeometry(0.62, 0.06, 3.6);
    const geoAcaC    = this.geoAcaciaCanopy || new THREE.CylinderGeometry(3.8, 2.2, 0.95, 8);

    const addPalmAt = (px, pz, sc = 1.0, rot = 0) => {
      pushInst("c_palm_t", geoPalmT, this.matPalmTrunk, px, 2.8 * sc, pz, 0, rot, 0.06, 0.9 * sc, 2.0 * sc, 0.9 * sc);
      for (let f = 0; f < 5; f++) {
        const fa = rot + (f / 5) * Math.PI * 2;
        pushInst("c_palm_f", geoPalmF, this.matPalmLeaf, px + Math.sin(fa) * 1.45 * sc, 5.5 * sc, pz + Math.cos(fa) * 1.45 * sc, 0.34, fa, 0, sc, sc, sc);
      }
    };
    const addAcaciaAt = (px, pz, sc = 1.0) => {
      pushInst("c_aca_t", geoPalmT, this.matAcaciaBark, px, 1.85 * sc, pz, 0, 0, 0, 1.15 * sc, 1.35 * sc, 1.15 * sc);
      pushInst("c_aca_c", geoAcaC, this.matAcaciaLeaf, px, 3.85 * sc, pz, 0, 0, 0, sc, sc, sc);
    };

    // Exact distance from point (lx, lz) to the rounded-corner tram boulevard centerline
    const distToTramLoop = (lx, lz) => {
      const ax = Math.abs(lx), az = Math.abs(lz);
      if (ax > hTram && az > hTram) {
        return Math.abs(Math.hypot(ax - hTram, az - hTram) - rc);
      }
      return Math.min(Math.abs(ax - R), Math.abs(az - R));
    };

    // Guarantee ZERO buildings clip any road, roundabout, diagonal, tram curve, ring road, or overpass!
    const isRoadClear = (lx, lz, pad) => {
      const r = Math.hypot(lx, lz);
      if (r < 114 + pad) return false;                                     // Burj Mahiba Grand Roundabout
      if (Math.abs(lx) < 15 + pad || Math.abs(lz) < 15 + pad) return false; // 6-lane Cross Boulevards
      const dDiag1 = Math.abs(lx - lz) * 0.7071;
      const dDiag2 = Math.abs(lx + lz) * 0.7071;
      if (r < ringR + 145 && (dDiag1 < 12 + pad || dDiag2 < 12 + pad)) return false; // 4 Diagonal Avenues
      if (distToTramLoop(lx, lz) < 14 + pad) return false;                 // Curved Tram Boulevard
      if (Math.abs(r - ringR) < 17 + pad) return false;                    // 6-lane Outer Ring Expressway
      if (Math.abs(Math.abs(lx) - 530) < 10.5 + pad && Math.abs(lz) < 385) return false;
      if (Math.abs(Math.abs(lz) - 530) < 10.5 + pad && Math.abs(lx) < 385) return false;
      // Clear around all 4 Grand Boulevard <-> Tram Boulevard Grade-Separated Flyover Interchanges!
      if (Math.abs(lx) < 22 + pad && Math.abs(Math.abs(lz) - 380) < 92 + pad) return false;
      if (Math.abs(lz) < 22 + pad && Math.abs(Math.abs(lx) - 380) < 92 + pad) return false;
      // Stage 2: Also verify against actual spatial road grid so ZERO buildings touch ANY road!
      const rChk = this.getNearestRoad(zc.cx + lx, zc.cz + lz);
      if (rChk && rChk.seg && rChk.dist < (rChk.seg.width * 0.5 + pad + 2.5)) return false;
      return true;
    };

    // ------------------------------------------------------------------------
    // 1. BURJ MAHIBA (828 METERS HIGH — IRL BURJ KHALIFA SCALE!) + GRAND LAGOON PLAZA
    // ------------------------------------------------------------------------
    const burjH = zc.burjHeight || 828;
    const plazaPark = new THREE.Mesh(new THREE.CylinderGeometry(80, 82, 0.55, 40), matGrassPk);
    plazaPark.position.set(0, 0.27, 0); plazaPark.receiveShadow = true; grp.add(plazaPark);
    const plazaCurb = new THREE.Mesh(new THREE.TorusGeometry(81, 0.65, 6, 44), matGoldSand);
    plazaCurb.rotation.x = Math.PI * 0.5; plazaCurb.position.y = 0.55; grp.add(plazaCurb);

    // Grand Glowing Reflecting Fountain Lagoon ringing Burj Mahiba!
    const ftnRim = new THREE.Mesh(new THREE.TorusGeometry(64, 0.85, 8, 40), matGoldSand);
    ftnRim.rotation.x = Math.PI * 0.5; ftnRim.position.y = 0.85; grp.add(ftnRim);
    const ftnWaterMat = new THREE.MeshStandardMaterial({ color: 0x00d8f5, emissive: 0x0096c7, emissiveIntensity: 0.9, roughness: 0.10 });
    const ftnWater = new THREE.Mesh(new THREE.CylinderGeometry(63.5, 63.5, 0.35, 40), ftnWaterMat);
    ftnWater.position.y = 0.72; grp.add(ftnWater);
    const ftnSpray = new THREE.Mesh(new THREE.TorusGeometry(51, 0.35, 6, 40), matCyanGlow);
    ftnSpray.rotation.x = Math.PI * 0.5; ftnSpray.position.y = 2.8; grp.add(ftnSpray);
    this.cityFountainGlow = { waterMat: ftnWaterMat, spray: ftnSpray };

    // BURJ MAHIBA — 828m Y-Shaped 3-Wing Spiraling Setback Super-Tower!
    const burjGrp = new THREE.Group();
    // Grand stepped marble-titanium podium (0..32m)
    const podium1 = new THREE.Mesh(new THREE.CylinderGeometry(44, 48, 14, 6), matTitanium);
    podium1.position.y = 7; podium1.receiveShadow = true; burjGrp.add(podium1);
    const podium2 = new THREE.Mesh(new THREE.CylinderGeometry(36, 40, 18, 6), matGlass1);
    podium2.position.y = 23; burjGrp.add(podium2);
    const podiumBand = new THREE.Mesh(new THREE.CylinderGeometry(38.5, 38.5, 1.8, 12), matBurjStrip);
    podiumBand.position.y = 31.5; burjGrp.add(podiumBand);

    // Central tapered structural hex core rising from 32m to 705m!
    const coreTiers = [
      { y0: 32,  h: 155, rBot: 20.5, rTop: 17.5, mat: matGlass1 },
      { y0: 187, h: 150, rBot: 17.5, rTop: 14.0, mat: matGlassTeal },
      { y0: 337, h: 140, rBot: 14.0, rTop: 10.6, mat: matGlass1 },
      { y0: 477, h: 118, rBot: 10.6, rTop: 7.4,  mat: matGlassTeal },
      { y0: 595, h: 65,  rBot: 7.4,  rTop: 5.0,  mat: matTitanium },
      { y0: 660, h: 45,  rBot: 5.0,  rTop: 3.0,  mat: matGlassGold }
    ];
    for (const ct of coreTiers) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(ct.rTop, ct.rBot, ct.h, 6), ct.mat);
      m.position.y = ct.y0 + ct.h * 0.5;
      burjGrp.add(m);
    }

    // 3 Spiraling Y-Wings at 0°, 120°, 240° with 7 staggered Dubai setbacks rising to 635m!
    for (let w = 0; w < 3; w++) {
      const wAng = (w / 3) * Math.PI * 2 + Math.PI / 6;
      const wGrp = new THREE.Group();
      wGrp.rotation.y = wAng;
      const tiers = [
        { y0: 24,  h: 118 + w * 22, rad: 25.0, width: 16.5, len: 25.5 },
        { y0: 120, h: 122 + w * 20, rad: 20.5, width: 14.2, len: 21.5 },
        { y0: 222, h: 118 + w * 18, rad: 16.5, width: 12.0, len: 18.0 },
        { y0: 320, h: 110 + w * 16, rad: 13.0, width: 9.8,  len: 14.6 },
        { y0: 412, h: 98  + w * 14, rad: 9.8,  width: 7.8,  len: 11.4 },
        { y0: 492, h: 82  + w * 12, rad: 7.0,  width: 6.0,  len: 8.6  },
        { y0: 556, h: 62  + w * 10, rad: 4.8,  width: 4.4,  len: 6.2  }
      ];
      for (let ti = 0; ti < tiers.length; ti++) {
        const t = tiers[ti];
        const wing = new THREE.Mesh(new THREE.BoxGeometry(t.width, t.h, t.len), ti % 2 === 0 ? matGlass1 : matGlassTeal);
        wing.position.set(0, t.y0 + t.h * 0.5, t.rad);
        wGrp.add(wing);
        const rib = new THREE.Mesh(new THREE.BoxGeometry(t.width * 0.24, t.h + 1.8, 1.5), matTitanium);
        rib.position.set(0, t.y0 + t.h * 0.5, t.rad + t.len * 0.5 + 0.4);
        wGrp.add(rib);
        const led = new THREE.Mesh(new THREE.BoxGeometry(1.15, t.h, 0.75), matBurjStrip);
        led.position.set(0, t.y0 + t.h * 0.5, t.rad + t.len * 0.5 + 1.25);
        wGrp.add(led);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(t.width + 0.9, 1.4, t.len + 0.9), matAmberGlow);
        cap.position.set(0, t.y0 + t.h + 0.5, t.rad);
        wGrp.add(cap);
      }
      burjGrp.add(wGrp);
    }

    // 9 Horizontal Glowing Sky-Lounge & Observatory Deck Halos climbing Burj Mahiba!
    for (const [hy, hr] of [[95, 34], [180, 29], [265, 24.5], [355, 20.2], [445, 16.0], [530, 12.2], [610, 9.2], [670, 6.4], [705, 4.4]]) {
      const halo = new THREE.Mesh(new THREE.TorusGeometry(hr, 0.9, 6, 28), hy >= 660 ? matAmberGlow : matBurjStrip);
      halo.rotation.x = Math.PI * 0.5;
      halo.position.y = hy;
      burjGrp.add(halo);
    }

    // 123-Meter Gleaming Titanium Needle Spire reaching EXACTLY 828 METERS + Twin Red Aviation Beacons!
    const spireLen = Math.max(80, burjH - 705);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 3.0, spireLen, 10), matTitanium);
    spire.position.y = 705 + spireLen * 0.5;
    burjGrp.add(spire);
    const beaconMid = new THREE.Mesh(new THREE.SphereGeometry(2.8, 8, 8), matRedL);
    beaconMid.position.y = 766;
    burjGrp.add(beaconMid);
    const beaconTop = new THREE.Mesh(new THREE.SphereGeometry(4.2, 10, 10), matRedL);
    beaconTop.position.y = burjH;
    burjGrp.add(beaconTop);
    this.burjBeacons = [beaconMid, beaconTop];
    grp.add(burjGrp);

    // Solid collider around Burj Mahiba plinth (leaves the 95m Grand Roundabout 100% driveable!)
    this.buildingColliders.push({
      minX: zc.cx - 48, maxX: zc.cx + 48,
      minZ: zc.cz - 48, maxZ: zc.cz + 48,
      yMin: baseY - 2, yMax: baseY + burjH, label: "Burj Mahiba (828m)"
    });

    // Grand Roundabout Palms, Lamps & Ornamental Trees ringing Burj Mahiba Park!
    for (let bi = 0; bi < 18; bi++) {
      const ba = (bi / 18) * Math.PI * 2;
      const bx = Math.cos(ba) * 72, bz = Math.sin(ba) * 72;
      if (bi % 2 === 0) addPalmAt(bx, bz, 1.30, ba);
      else addAcaciaAt(bx, bz, 1.05);
      pushInst("c_pole", geoUnitCyl, matPole, Math.cos(ba + 0.12) * 78, 4.2, Math.sin(ba + 0.12) * 78, 0, 0, 0, 0.28, 8.4, 0.28);
      pushInst("c_lamp", geoLampOrb, matLamp, Math.cos(ba + 0.12) * 78, 8.5, Math.sin(ba + 0.12) * 78, 0, 0, 0, 1.4, 1.4, 1.4);
    }

    // ------------------------------------------------------------------------
    // 2. SIGNATURE DUBAI-MEETS-SAVANNA MEGA-LANDMARKS & LUXURY MALLS!
    // ------------------------------------------------------------------------
    // 2A. ENTERABLE THE MAHIBA MALL (SE Inner District: cx+255, cz+115 — Hollow Walk-In Luxury Atrium & Shops!)
    {
      const mx = 255, mz = 115;
      const mGrp = new THREE.Group();
      mGrp.position.set(mx, 0, mz);
      const matMarble = new THREE.MeshStandardMaterial({ color: 0xeae4d8, roughness: 0.28, metalness: 0.12 });
      const matAtriumWater = new THREE.MeshStandardMaterial({ color: 0x18b6c9, roughness: 0.12, metalness: 0.35 });
      const matCeilingStrip = new THREE.MeshBasicMaterial({ color: 0xfff8e6 });

      // Polished Marble Interior Floor & Hollow Roof Slab
      const mFloor = new THREE.Mesh(new THREE.BoxGeometry(108, 0.35, 76), matMarble);
      mFloor.position.y = 0.18; mFloor.receiveShadow = true; mGrp.add(mFloor);
      const mRoof = new THREE.Mesh(new THREE.BoxGeometry(108, 1.4, 76), matSandB);
      mRoof.position.y = 21.3; mGrp.add(mRoof);

      // North Wall (solid behind Sector 01 Civil Defense Shelter at z = 74)
      const wNorth = new THREE.Mesh(new THREE.BoxGeometry(108, 22, 1.6), matSandB);
      wNorth.position.set(0, 11, -37.2); mGrp.add(wNorth);

      // South Wall with 16m Grand Central Open Portal (x: -8..+8, y: 0..8)
      const wSouthL = new THREE.Mesh(new THREE.BoxGeometry(46, 22, 1.6), matSandB);
      wSouthL.position.set(-31, 11, 37.2); mGrp.add(wSouthL);
      const wSouthR = new THREE.Mesh(new THREE.BoxGeometry(46, 22, 1.6), matSandB);
      wSouthR.position.set(31, 11, 37.2); mGrp.add(wSouthR);
      const wSouthTop = new THREE.Mesh(new THREE.BoxGeometry(16, 14, 1.6), matGlassTeal);
      wSouthTop.position.set(0, 15, 37.2); mGrp.add(wSouthTop);

      // West Wall (facing Burj Mahiba) & East Wall (facing Tram Station) with 16m Open Portals (z: -8..+8)
      for (const sx of [-1, 1]) {
        const wSideN = new THREE.Mesh(new THREE.BoxGeometry(1.6, 22, 30), matSandB);
        wSideN.position.set(sx * 53.2, 11, -23); mGrp.add(wSideN);
        const wSideS = new THREE.Mesh(new THREE.BoxGeometry(1.6, 22, 30), matSandB);
        wSideS.position.set(sx * 53.2, 11, 23); mGrp.add(wSideS);
        const wSideTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 14, 16), matGlassTeal);
        wSideTop.position.set(sx * 53.2, 15, 0); mGrp.add(wSideTop);
        // Illuminated Entrance Arch Frame
        const arch = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 16.8), matAmberGlow);
        arch.position.set(sx * 53.4, 8.1, 0); mGrp.add(arch);
      }
      const sArch = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.7, 2.2), matAmberGlow);
      sArch.position.set(0, 8.1, 37.4); mGrp.add(sArch);

      // Upper Tier, 3 Skylight Domes & Exterior Neon Trim
      const tier2 = new THREE.Mesh(new THREE.BoxGeometry(84, 12, 54), matTitanium);
      tier2.position.y = 28; mGrp.add(tier2);
      for (const dx of [-28, 0, 28]) {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(12.5, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), matGlassTeal);
        dome.position.set(dx, 33.5, 0); mGrp.add(dome);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(12.6, 0.55, 6, 20), matAmberGlow);
        rim.rotation.x = Math.PI * 0.5; rim.position.set(dx, 34.0, 0); mGrp.add(rim);
        // Interior luminous skylight ceiling ring
        const cLight = new THREE.Mesh(new THREE.BoxGeometry(16, 0.25, 16), matCeilingStrip);
        cLight.position.set(dx, 20.5, 0); mGrp.add(cLight);
      }
      const trim = new THREE.Mesh(new THREE.BoxGeometry(109.5, 1.2, 77.5), matCyanGlow);
      trim.position.y = 21.8; mGrp.add(trim);

      // INTERIOR LUXURY ATRIUM: Central Reflecting Fountain + Mezzanine Walkways + 6 Walk-In Boutiques!
      const fRim = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 9.2, 0.9, 20), matSandB);
      fRim.position.set(0, 0.6, 0); mGrp.add(fRim);
      const fWater = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 0.7, 18), matAtriumWater);
      fWater.position.set(0, 0.72, 0); mGrp.add(fWater);
      const fSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.4, 5.2, 12), matGlassGold);
      fSpire.position.set(0, 2.8, 0); mGrp.add(fSpire);

      // Interior Support Columns & Mezzanine Gallery Balcony
      for (const cxCol of [-34, -14, 14, 34]) {
        for (const czCol of [-18, 18]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 20.5, 10), matTitanium);
          col.position.set(cxCol, 10.25, czCol); mGrp.add(col);
        }
      }
      for (const mzSide of [-26, 26]) {
        const mezz = new THREE.Mesh(new THREE.BoxGeometry(96, 0.8, 14), matTitanium);
        mezz.position.set(0, 9.5, mzSide); mGrp.add(mezz);
      }

      // 6 Interior Boutique Storefronts lining North & South Atrium Corridors
      const mallShops = [
        { x: -32, z: -29, name: "ZOLOTOY AUTO BOUTIQUE", sub: "CUSTOM GARAGE [F]", col: "#00f0ff", type: "garage" },
        { x: 0,   z: -29, name: "SILVER DIRECTIVE ARMORY", sub: "WEAPONS & ARMOR [F]", col: "#ff5722", type: "armory" },
        { x: 32,  z: -29, name: "GOLD SOUK & WATCHES", sub: "TAX-FREE LUXURY", col: "#ffd166", type: "decor" },
        { x: -32, z: 29,  name: "OBLAST ESPRESSO CAFE", sub: "HOT COFFEE & SNACKS", col: "#f59e0b", type: "decor" },
        { x: 32,  z: 29,  name: "MAHIBA TECH GALLERIA", sub: "ELECTRONICS & RADAR", col: "#38bdf8", type: "decor" }
      ];
      this.mahibaMallShops = [];
      for (const sh of mallShops) {
        const booth = new THREE.Mesh(new THREE.BoxGeometry(22, 6.2, 8.5), matShopfront);
        booth.position.set(sh.x, 3.3, sh.z); mGrp.add(booth);
        const signDir = sh.z < 0 ? 1 : -1;
        const shSign = this._makeLoreSignMesh(16, 2.4, "#0d1522", sh.col, sh.name, sh.sub, "");
        shSign.position.set(sh.x, 7.6, sh.z + signDir * 4.4); mGrp.add(shSign);
        if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
          const clerk = KK.VehicleBuilder.buildHumanAvatar(sh.name, 0x1e293b, null, { hideTag: true, isNpc: true });
          clerk.position.set(sh.x, 0.36, sh.z + signDir * 5.6);
          clerk.rotation.y = sh.z < 0 ? 0 : Math.PI;
          clerk.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
          mGrp.add(clerk);
        }
        if (sh.type !== "decor") {
          this.mahibaMallShops.push({
            type: sh.type,
            name: `Mahiba Mall — ${sh.name}`,
            x: zc.cx + mx + sh.x,
            z: zc.cz + mz + sh.z + signDir * 6.5
          });
        }
      }

      // Readable NON-MIRRORED Double-Sided Rooftop Sign!
      const mallSign = this._makeLoreSignMesh(48, 16, "#0b1624", "#ffd166", "ZOLOTOY LUXURY GRAND GALLERIA", "THE MAHIBA MALL", "WALK-IN ATRIUM • SHOPS • ARMORY • GARAGE");
      mallSign.position.set(0, 44, -27.5); mGrp.add(mallSign);
      grp.add(mGrp);

      // Split Perimeter Wall Colliders (West, South & East 16m Grand Entrances stay 100% OPEN to walk straight in!)
      const wcx = zc.cx + mx, wcz = zc.cz + mz;
      this.buildingColliders.push(
        { minX: wcx - 54.5, maxX: wcx + 54.5, minZ: wcz - 38.5, maxZ: wcz - 36.2, yMin: baseY - 2, yMax: baseY + 24, label: "Mahiba Mall North Wall" },
        { minX: wcx - 54.5, maxX: wcx - 8.0,  minZ: wcz + 36.2, maxZ: wcz + 38.5, yMin: baseY - 2, yMax: baseY + 24, label: "Mahiba Mall South Wall" },
        { minX: wcx + 8.0,  maxX: wcx + 54.5, minZ: wcz + 36.2, maxZ: wcz + 38.5, yMin: baseY - 2, yMax: baseY + 24, label: "Mahiba Mall South Wall" },
        { minX: wcx - 54.5, maxX: wcx - 52.2, minZ: wcz - 38.5, maxZ: wcz - 8.0,  yMin: baseY - 2, yMax: baseY + 24, label: "Mahiba Mall West Wall" },
        { minX: wcx - 54.5, maxX: wcx - 52.2, minZ: wcz + 8.0,  maxZ: wcz + 38.5, yMin: baseY - 2, yMax: baseY + 24, label: "Mahiba Mall West Wall" },
        { minX: wcx + 52.2, maxX: wcx + 54.5, minZ: wcz - 38.5, maxZ: wcz - 8.0,  yMin: baseY - 2, yMax: baseY + 24, label: "Mahiba Mall East Wall" },
        { minX: wcx + 52.2, maxX: wcx + 54.5, minZ: wcz + 8.0,  maxZ: wcz + 38.5, yMin: baseY - 2, yMax: baseY + 24, label: "Mahiba Mall East Wall" }
      );
    }

    // 2B. ZOLOTOY MARINA GALLERIA & INDOOR SKI DOME (NW Inner District: cx-255, cz-115)
    {
      const mx = -255, mz = -115;
      const gGrp = new THREE.Group();
      gGrp.position.set(mx, 0, mz);
      const hall = new THREE.Mesh(new THREE.BoxGeometry(96, 20, 68), matConc);
      hall.position.y = 10; gGrp.add(hall);
      const neonBand = new THREE.Mesh(new THREE.BoxGeometry(97, 1.3, 69), matMagGlow);
      neonBand.position.y = 19.6; gGrp.add(neonBand);
      const skiTube = new THREE.Mesh(new THREE.BoxGeometry(68, 16, 24), matTitanium);
      skiTube.position.set(4, 34, 0); skiTube.rotation.z = 0.28; gGrp.add(skiTube);
      const skiStripe = new THREE.Mesh(new THREE.BoxGeometry(69, 1.5, 24.8), matCyanGlow);
      skiStripe.position.set(4, 41.5, 0); skiStripe.rotation.z = 0.28; gGrp.add(skiStripe);
      const galSign = this._makeLoreSignMesh(44, 15, "#140d26", "#00f0ff", "SAVANNA LIFESTYLE & SNOW DOME", "MARINA GALLERIA", "INDOOR SKI ZOLOTOY • HYPER-LOUNGE");
      galSign.position.set(0, 29, 34.8); gGrp.add(galSign);
      grp.add(gGrp);
      this.buildingColliders.push({
        minX: zc.cx + mx - 48.5, maxX: zc.cx + mx + 48.5,
        minZ: zc.cz + mz - 34.5, maxZ: zc.cz + mz + 34.5,
        yMin: baseY - 2, yMax: baseY + 55, label: "Zolotoy Marina Galleria"
      });
    }

    // 2C. BURJ AL-STEPPE SAIL HOTEL (SW Inner District: cx-115, cz+255 — 220m curved sail silhouette!)
    {
      const sx = -115, sz = 255;
      const sGrp = new THREE.Group();
      sGrp.position.set(sx, 0, sz);
      for (let st = 0; st < 7; st++) {
        const y0 = st * 29;
        const t = st / 6;
        const sailW = 50 * Math.sin(0.35 + t * 2.2) + 12;
        const sailD = 34 - t * 14;
        const seg = new THREE.Mesh(new THREE.BoxGeometry(sailW, 29.2, sailD), st % 2 === 0 ? matTitanium : matGlass1);
        seg.position.set(0, y0 + 14.5, 0); sGrp.add(seg);
        const glow = new THREE.Mesh(new THREE.BoxGeometry(sailW + 0.8, 1.1, sailD + 0.8), matAmberGlow);
        glow.position.set(0, y0 + 28.5, 0); sGrp.add(glow);
      }
      const spine = new THREE.Mesh(new THREE.BoxGeometry(5.8, 232, 6.8), matGoldSand);
      spine.position.set(0, 116, -15); sGrp.add(spine);
      const heli = new THREE.Mesh(new THREE.CylinderGeometry(12, 10, 1.8, 14), matConcDk);
      heli.position.set(0, 188, 18); sGrp.add(heli);
      const heliRim = new THREE.Mesh(new THREE.TorusGeometry(12, 0.45, 6, 18), matCyanGlow);
      heliRim.rotation.x = Math.PI * 0.5; heliRim.position.set(0, 189, 18); sGrp.add(heliRim);
      grp.add(sGrp);
      this.buildingColliders.push({
        minX: zc.cx + sx - 32, maxX: zc.cx + sx + 32,
        minZ: zc.cz + sz - 20, maxZ: zc.cz + sz + 20,
        yMin: baseY - 2, yMax: baseY + 235, label: "Burj Al-Steppe Sail Hotel"
      });
    }

    // 2D. SILVER DIRECTIVE TWIN TOWERS + SKYBRIDGE (NE Inner District: cx+115, cz-255 — 295m HQ!)
    {
      const tx = 115, tz = -255;
      const tGrp = new THREE.Group();
      tGrp.position.set(tx, 0, tz);
      for (const side of [-24, 24]) {
        const tw1 = new THREE.Mesh(new THREE.BoxGeometry(28, 185, 28), matGlass2);
        tw1.position.set(side, 92.5, 0); tGrp.add(tw1);
        const tw2 = new THREE.Mesh(new THREE.BoxGeometry(21, 82, 21), matGlassTeal);
        tw2.position.set(side, 226, 0); tGrp.add(tw2);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(15, 36, 4), matTitanium);
        crown.rotation.y = Math.PI * 0.25; crown.position.set(side, 285, 0); tGrp.add(crown);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(1.5, 260, 29), matCyanGlow);
        strip.position.set(side, 130, 0); tGrp.add(strip);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(46, 9.5, 14), matTitanium);
      bridge.position.set(0, 165, 0); tGrp.add(bridge);
      const bGlass = new THREE.Mesh(new THREE.BoxGeometry(44, 5.0, 14.6), matWinCyan);
      bGlass.position.set(0, 165, 0); tGrp.add(bGlass);
      grp.add(tGrp);
      this.buildingColliders.push({
        minX: zc.cx + tx - 40, maxX: zc.cx + tx + 40,
        minZ: zc.cz + tz - 16, maxZ: zc.cz + tz + 16,
        yMin: baseY - 2, yMax: baseY + 305, label: "Silver Directive Twin Towers"
      });
    }

    // ------------------------------------------------------------------------
    // 3. FOUR CONNECTED GRADE-SEPARATED CITY FLYOVER BRIDGES!
    //    Seamlessly carry the 6-lane N-S & E-W Grand Boulevards OVER the 4 Tram Boulevard intersections
    //    (z = ±380 on x = 0, and x = ±380 on z = 0) so the tram & cross-traffic glide right underneath!
    // ------------------------------------------------------------------------
    this.cityOverpasses = [
      { id: "zol_ov_n", axis: "z", cx: zc.cx + 0,   cz: zc.cz - 380, lxLocal: 0,    lzLocal: -380, flatHalf: 28, rampLen: 64, halfW: 9.2, deckOffY: 7.2, baseY },
      { id: "zol_ov_s", axis: "z", cx: zc.cx + 0,   cz: zc.cz + 380, lxLocal: 0,    lzLocal:  380, flatHalf: 28, rampLen: 64, halfW: 9.2, deckOffY: 7.2, baseY },
      { id: "zol_ov_e", axis: "x", cx: zc.cx + 380, cz: zc.cz + 0,   lxLocal:  380, lzLocal: 0,    flatHalf: 28, rampLen: 64, halfW: 9.2, deckOffY: 7.2, baseY },
      { id: "zol_ov_w", axis: "x", cx: zc.cx - 380, cz: zc.cz + 0,   lxLocal: -380, lzLocal: 0,    flatHalf: 28, rampLen: 64, halfW: 9.2, deckOffY: 7.2, baseY }
    ];
    for (const ov of this.cityOverpasses) {
      const ovGrp = new THREE.Group();
      ovGrp.position.set(ov.lxLocal, 0, ov.lzLocal);
      if (ov.axis === "z") ovGrp.rotation.y = -Math.PI * 0.5;
      const spanW = ov.halfW * 2, flatLen = ov.flatHalf * 2;
      const deckM = new THREE.Mesh(new THREE.BoxGeometry(flatLen + 0.6, 0.85, spanW), matAsphalt);
      deckM.position.set(0, ov.deckOffY - 0.42, 0); deckM.receiveShadow = true; ovGrp.add(deckM);
      const midLine = new THREE.Mesh(new THREE.BoxGeometry(flatLen, 0.05, 0.36), matAmberGlow);
      midLine.position.set(0, ov.deckOffY + 0.04, 0); ovGrp.add(midLine);
      for (const side of [-1, 1]) {
        const gr = new THREE.Mesh(new THREE.BoxGeometry(flatLen + 0.4, 0.95, 0.45), matConc);
        gr.position.set(0, ov.deckOffY + 0.48, side * (ov.halfW - 0.15)); ovGrp.add(gr);
        const neon = new THREE.Mesh(new THREE.BoxGeometry(flatLen, 0.18, 0.56), matCyanGlow);
        neon.position.set(0, ov.deckOffY + 0.74, side * (ov.halfW - 0.15)); ovGrp.add(neon);
      }
      const rSub = 5, subL = ov.rampLen / rSub;
      for (const endSign of [-1, 1]) {
        for (let rs = 0; rs < rSub; rs++) {
          const d0 = ov.flatHalf + rs * subL;
          const u0 = 1.0 - (rs / rSub), u1 = 1.0 - ((rs + 1) / rSub);
          const y0 = ov.deckOffY * (u0 * u0 * (3 - 2 * u0));
          const y1 = ov.deckOffY * (u1 * u1 * (3 - 2 * u1));
          const yMid = (y0 + y1) * 0.5;
          const segDiag = Math.hypot(subL, y1 - y0) + 0.35;
          const pitch = Math.atan2(y1 - y0, subL) * endSign;
          const xMid = endSign * (d0 + subL * 0.5);
          const rSlab = new THREE.Mesh(new THREE.BoxGeometry(segDiag, 0.75, spanW), matAsphalt);
          rSlab.position.set(xMid, yMid - 0.38, 0); rSlab.rotation.z = pitch; ovGrp.add(rSlab);
          for (const side of [-1, 1]) {
            const rGr = new THREE.Mesh(new THREE.BoxGeometry(segDiag, 0.85, 0.42), matConc);
            rGr.position.set(xMid, yMid + 0.42, side * (ov.halfW - 0.15)); rGr.rotation.z = pitch; ovGrp.add(rGr);
          }
          if (yMid > 1.2) {
            const wall = new THREE.Mesh(new THREE.BoxGeometry(subL - 0.6, yMid - 0.3, spanW * 0.88), matConcDk);
            wall.position.set(xMid, (yMid - 0.3) * 0.5, 0); ovGrp.add(wall);
          }
        }
      }
      // Piers cleanly at ±22m & ±30m -> wide 44m open underpass for the 18m Tram Boulevard + sidewalks!
      for (const px of [-29, -21, 21, 29]) {
        for (const pz of [-ov.halfW + 1.4, ov.halfW - 1.4]) {
          const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.98, ov.deckOffY - 0.4, 8), matConc);
          pier.position.set(px, (ov.deckOffY - 0.4) * 0.5, pz); ovGrp.add(pier);
          const wx = ov.axis === "x" ? (ov.cx + px) : (ov.cx - pz);
          const wz = ov.axis === "x" ? (ov.cz + pz) : (ov.cz + px);
          this.buildingColliders.push({
            minX: wx - 1.0, maxX: wx + 1.0, minZ: wz - 1.0, maxZ: wz + 1.0,
            yMin: baseY - 1, yMax: baseY + ov.deckOffY, label: "Flyover Pier"
          });
        }
      }
      grp.add(ovGrp);
    }

    // ------------------------------------------------------------------------
    // 3B. CITYWIDE CIVIL DEFENSE SHELTERS (Flush-Mounted Into Landmark Podiums!) & SIREN POLES
    // ------------------------------------------------------------------------
    this.citySirenLights = [];
    // Flush against the 4 signature downtown landmark podium bases — ZERO awkward road/diagonal clipping!
    const shelterCoords = [
      { x:  255, z:   74, rotY: Math.PI, sec: "SECTOR 01 SHELTER", cap: "MAHIBA MALL BASE • CAP. 6,000" },
      { x: -255, z:  -78, rotY: 0,       sec: "SECTOR 02 SHELTER", cap: "GALLERIA BASE • CAP. 6,000" },
      { x: -115, z:  232, rotY: Math.PI, sec: "SECTOR 03 SHELTER", cap: "SAIL TOWER BASE • CAP. 6,000" },
      { x:  115, z: -236, rotY: 0,       sec: "SECTOR 04 SHELTER", cap: "DIRECTIVE HQ BASE • CAP. 6,000" }
    ];
    for (const sh of shelterCoords) {
      const shGrp = new THREE.Group();
      shGrp.position.set(sh.x, 0, sh.z);
      shGrp.rotation.y = sh.rotY;
      // Recessed brutalist concrete blast-door portal flush with the landmark podium!
      const frame = new THREE.Mesh(new THREE.BoxGeometry(11.5, 6.2, 3.2), matConcDk);
      frame.position.set(0, 3.1, 0); shGrp.add(frame);
      const blastDoor = new THREE.Mesh(new THREE.BoxGeometry(7.0, 4.4, 0.7), matRail);
      blastDoor.position.set(0, 2.2, 1.45); shGrp.add(blastDoor);
      const doorWheel = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.14, 6, 12), matAmberGlow);
      doorWheel.position.set(0, 2.2, 1.92); shGrp.add(doorWheel);
      const shSign = this._makeLoreSignMesh(10.8, 2.4, "#151a22", "#ffd166", "CIVIL DEFENSE SHELTER", sh.sec, sh.cap);
      shSign.position.set(0, 5.8, 1.75); shGrp.add(shSign);
      grp.add(shGrp);
      this._addOrientedBoxCollider(zc.cx + sh.x, zc.cz + sh.z, baseY - 1, baseY + 7.2, 11.8, 3.6, sh.rotY, sh.sec);
    }
    // 4 Sleek Civil Defense Coastal-Alert Siren Poles cleanly placed on Burj Mahiba Lagoon Park Rim!
    for (let si = 0; si < 4; si++) {
      const sa = Math.PI * 0.25 + si * Math.PI * 0.5;
      const sx = Math.cos(sa) * 74.5, sz = Math.sin(sa) * 74.5;
      const spGrp = new THREE.Group();
      spGrp.position.set(sx, 0, sz);
      const sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 17.5, 8), matPole);
      sPole.position.set(0, 8.75, 0); spGrp.add(sPole);
      for (let hIdx = 0; hIdx < 4; hIdx++) {
        const ha = (hIdx / 4) * Math.PI * 2;
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.8, 6), matTitanium);
        horn.position.set(Math.cos(ha) * 0.9, 16.4, Math.sin(ha) * 0.9);
        horn.rotation.z = -Math.cos(ha) * 1.4; horn.rotation.x = Math.sin(ha) * 1.4;
        spGrp.add(horn);
      }
      const sLamp = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 6), matAmberGlow);
      sLamp.position.set(0, 18.0, 0); spGrp.add(sLamp);
      this.citySirenLights.push(sLamp);
      grp.add(spGrp);
    }

    // ------------------------------------------------------------------------
    // 4. DENSE DUBAI-STYLE RADIAL & URBAN CANYON SKYLINE (~420+ INSTANCED TOWERS,
    //    PODIUMS, GREEN PLAZAS, SKYBRIDGES, VARIED TREES & ROADSIDE CARS!)
    // ------------------------------------------------------------------------
    const towerMatKeys = [
      ["t_g1", matGlass1], ["t_g2", matGlass2], ["t_gt", matGlassTeal], ["t_gg", matGlassGold],
      ["t_ti", matTitanium], ["t_cn", matConc], ["t_sb", matSandB], ["t_tr", matTerra]
    ];
    const billMats   = [matCyanGlow, matAmberGlow, matMagGlow, matGrnL];
    const canopyMats = [matCanopy1, matCanopy2, matCanopy3];
    const sigZones = [
      { x:  255, z:  115, r: 70 }, // Mahiba Mall
      { x: -255, z: -115, r: 64 }, // Marina Galleria
      { x: -115, z:  255, r: 50 }, // Sail Hotel
      { x:  115, z: -255, r: 54 }  // Twin Towers
    ];

    // 8 Lush Landscaped Urban Parks nestled inside the city districts!
    const urbanParks = [
      { x:  300, z: -290, r: 36 }, { x: -300, z:  290, r: 36 },
      { x:  470, z:  250, r: 42 }, { x: -470, z: -250, r: 42 },
      { x:  250, z:  470, r: 42 }, { x: -250, z: -470, r: 42 },
      { x:  590, z: -155, r: 38 }, { x: -590, z:  155, r: 38 }
    ];
    for (let pkIdx = 0; pkIdx < urbanParks.length; pkIdx++) {
      const pk = urbanParks[pkIdx];
      pushInst("c_pk_lawn", geoUnitCyl, matGrassPk, pk.x, 0.16, pk.z, 0, 0, 0, pk.r * 2.0, 0.30, pk.r * 2.0);
      pushInst("c_pk_pool", geoUnitCyl, ftnWaterMat, pk.x, 0.36, pk.z, 0, 0, 0, pk.r * 0.62, 0.18, pk.r * 0.62);
      for (let ti = 0; ti < 10; ti++) {
        const ta = (ti / 10) * Math.PI * 2 + pkIdx * 0.5;
        const tr = pk.r * (0.56 + (ti % 3) * 0.13);
        const tx = pk.x + Math.cos(ta) * tr, tz = pk.z + Math.sin(ta) * tr;
        if (ti % 3 === 0) addPalmAt(tx, tz, 1.15, ta);
        else if (ti % 3 === 1) addAcaciaAt(tx, tz, 1.05);
        else {
          // Ornamental City Cypress / Flowering Jacaranda tree!
          pushInst("c_cyp_t", geoUnitCyl, this.matTrunk, tx, 2.2, tz, 0, 0, 0, 0.45, 4.4, 0.45);
          pushInst("c_cyp_c", geoHexCyl, ti % 2 === 0 ? matCanopy1 : matGrassPk, tx, 6.2, tz, 0, ta, 0, 3.2, 6.4, 3.2);
        }
      }
      sigZones.push({ x: pk.x, z: pk.z, r: pk.r + 3 });
    }

    // DENSE 9-RING RADIAL + INFILL URBAN GENERATOR (Fills every district into a true Dubai skyline!)
    const ringSpecs = [
      { rMin: 132, rMax: 195, count: 34, hMin: 120, hMax: 275, wMin: 24, wMax: 38, tier: 0 }, // Inner Burj Canyon Mega-Towers
      { rMin: 205, rMax: 275, count: 48, hMin: 95,  hMax: 225, wMin: 22, wMax: 36, tier: 0 }, // Downtown High-Rise Belt
      { rMin: 282, rMax: 348, count: 64, hMin: 72,  hMax: 175, wMin: 22, wMax: 34, tier: 0 }, // Inner Tram-Boulevard Wall
      { rMin: 414, rMax: 472, count: 78, hMin: 56,  hMax: 145, wMin: 22, wMax: 34, tier: 1 }, // Outer Tram-Boulevard Wall
      { rMin: 478, rMax: 545, count: 86, hMin: 42,  hMax: 118, wMin: 20, wMax: 34, tier: 1 }, // Midtown Mixed Skyscrapers
      { rMin: 552, rMax: 635, count: 96, hMin: 32,  hMax: 96,  wMin: 20, wMax: 32, tier: 1 }, // Inner Ring Expressway Towers
      { rMin: 714, rMax: 775, count: 92, hMin: 24,  hMax: 72,  wMin: 20, wMax: 32, tier: 2 }, // Outer Ring Luxury Mid-Rises
      { rMin: 780, rMax: 832, count: 88, hMin: 15,  hMax: 46,  wMin: 18, wMax: 30, tier: 2 }  // Outer Boulevard Villas & Retail
    ];

    const placedBuildings = [];
    for (const rs of ringSpecs) {
      for (let idx = 0; idx < rs.count; idx++) {
        const s1 = this.hash2(idx * 37 + rs.tier * 101 + Math.round(rs.rMin), rs.tier * 59 + idx * 17);
        const s2 = this.hash2(idx * 23 - rs.tier * 41 + Math.round(rs.rMax), idx * 71 + rs.tier * 13);
        const s3 = this.hash2(idx * 53 + 7 + Math.round(rs.rMin), rs.tier * 83 - idx * 29);

        const ang = (idx / rs.count) * Math.PI * 2 + (s1 - 0.5) * (Math.PI * 0.65 / rs.count);
        const rad = rs.rMin + s2 * (rs.rMax - rs.rMin);
        const lx = Math.cos(ang) * rad;
        const lz = Math.sin(ang) * rad;
        const bw = rs.wMin + s1 * (rs.wMax - rs.wMin);
        const bd = rs.wMin + s3 * (rs.wMax - rs.wMin);
        const footRad = Math.hypot(bw, bd) * 0.46;

        if (Math.abs(lx) > hs - 12 || Math.abs(lz) > hs - 12) continue;
        if (!isRoadClear(lx, lz, footRad + 1.8)) continue;
        let overlap = false;
        for (const sz of sigZones) {
          if (Math.hypot(lx - sz.x, lz - sz.z) < sz.r + footRad) { overlap = true; break; }
        }
        if (overlap) continue;
        for (const pb of placedBuildings) {
          if (Math.hypot(lx - pb.x, lz - pb.z) < pb.r + footRad + 3.2) { overlap = true; break; }
        }
        if (overlap) continue;

        const bh = rs.hMin + Math.pow(s2, 0.82) * (rs.hMax - rs.hMin);
        const rotY = (s3 > 0.25) ? -ang : 0;
        const shapeRoll = s1; // 0..0.58 Box Tower, 0.58..0.82 Hex Prism, 0.82..1.0 Cylindrical Glass Spire!
        const isHex = (shapeRoll > 0.58 && shapeRoll <= 0.82);
        const isCyl = (shapeRoll > 0.82);
        const matIdx = rs.tier === 0 ? Math.floor(s3 * 5) : Math.floor(s3 * towerMatKeys.length);
        const [mKey, mMat] = towerMatKeys[matIdx % towerMatKeys.length];

        // Ground-floor wide urban podium base + illuminated Street-Level Shops!
        if (bh > 24) {
          pushInst("t_pod", geoUnitBox, matSandB, lx, 4.1, lz, 0, rotY, 0, bw + 4.8, 8.2, bd + 4.8);
          pushInst("t_shopfront", geoUnitBox, matShopfront, lx, 2.2, lz, 0, rotY, 0, bw + 5.1, 3.8, bd + 5.1);
        }

        // Primary Tower Volume (Instanced with procedural architectural curtain-wall textures!)
        if (isCyl) {
          pushInst(mKey + "_cyl", geoUnitCyl, mMat, lx, bh * 0.5, lz, 0, rotY, 0, bw * 0.96, bh, bw * 0.96);
        } else if (isHex) {
          pushInst(mKey + "_hex", geoHexCyl, mMat, lx, bh * 0.5, lz, 0, rotY, 0, bw, bh, bw);
        } else {
          pushInst(mKey + "_box", geoUnitBox, mMat, lx, bh * 0.5, lz, 0, rotY, 0, bw, bh, bd);
          // Vertical corner structural pilasters on tall box skyscrapers for rich architectural depth
          if (bh > 65) {
            const cR = Math.cos(rotY), sR = Math.sin(rotY);
            for (const cxS of [-0.49, 0.49]) {
              for (const czS of [-0.49, 0.49]) {
                const pxF = lx + (cxS * bw * cR - czS * bd * sR);
                const pzF = lz + (cxS * bw * sR + czS * bd * cR);
                pushInst("c_fin", geoUnitBox, matTitanium, pxF, bh * 0.5, pzF, 0, rotY, 0, 1.35, bh + 0.6, 1.35);
              }
            }
          }
        }

        // Stepped Upper Setback Crown!
        let topY = bh;
        if (bh > 30 && s1 > 0.22) {
          const topH = 12 + s2 * 30;
          const [cKey, cMat] = towerMatKeys[(matIdx + 2) % 5];
          if (isCyl) {
            pushInst(cKey + "_cyl", geoUnitCyl, cMat, lx, bh + topH * 0.5, lz, 0, rotY, 0, bw * 0.62, topH, bw * 0.62);
          } else if (isHex) {
            pushInst(cKey + "_hex", geoHexCyl, cMat, lx, bh + topH * 0.5, lz, 0, rotY, 0, bw * 0.66, topH, bw * 0.66);
          } else {
            pushInst(cKey + "_box", geoUnitBox, cMat, lx, bh + topH * 0.5, lz, 0, rotY, 0, bw * 0.68, topH, bd * 0.68);
          }
          topY = bh + topH;
        }

        // Rooftop Spire, Helipad, or Mechanical HVAC Penthouse!
        if (topY > 105 && s2 > 0.36) {
          const spH = 22 + s1 * 38;
          pushInst("c_spire", geoUnitCyl, matTitanium, lx, topY + spH * 0.5, lz, 0, 0, 0, 0.75, spH, 0.75);
          pushInst("c_spire_r", geoLampOrb, matRedL, lx, topY + spH + 0.6, lz, 0, 0, 0, 2.3, 2.3, 2.3);
        } else if (topY > 55 && s3 > 0.55) {
          pushInst("c_heli_pad", geoUnitCyl, matConcDk, lx, topY + 0.3, lz, 0, 0, 0, Math.min(bw, bd) * 0.50, 0.55, Math.min(bw, bd) * 0.50);
          pushInst("c_heli_h", geoUnitBox, matAmberGlow, lx, topY + 0.62, lz, 0, rotY, 0, 4.6, 0.10, 0.9);
        } else {
          pushInst("c_hvac", geoUnitBox, matConcDk, lx, topY + 1.6, lz, 0, rotY, 0, Math.min(bw, bd) * 0.36, 3.2, Math.min(bw, bd) * 0.30);
        }

        // Illuminated Window Bands (Dynamic Night Glow!)
        const useCyan = (matIdx <= 3);
        const winKey = useCyan ? "c_win_c" : "c_win_w";
        const winMat = useCyan ? matWinCyan : matWinLit;
        const bands = Math.min(10, Math.max(2, Math.floor(bh / 12)));
        for (let fl = 1; fl <= bands; fl++) {
          const fy = fl * (bh / (bands + 1));
          if (isCyl) {
            pushInst(winKey + "_y", geoUnitCyl, winMat, lx, fy, lz, 0, rotY, 0, bw * 0.98 + 0.4, 1.35, bw * 0.98 + 0.4);
          } else if (isHex) {
            pushInst(winKey + "_h", geoHexCyl, winMat, lx, fy, lz, 0, rotY, 0, bw + 0.45, 1.35, bw + 0.45);
          } else {
            pushInst(winKey, geoUnitBox, winMat, lx, fy, lz, 0, rotY, 0, bw + 0.45, 1.35, bd + 0.45);
          }
        }

        // Glowing Neon Crown Trim + Street-Level Shop Awning & Neon Fascia Sign!
        const neonIdx = Math.floor(s1 * 4) % 4;
        pushInst("c_bill_" + neonIdx, geoUnitBox, billMats[neonIdx], lx, bh - 0.8, lz, 0, rotY, 0, (isHex || isCyl ? bw * 0.82 : bw) + 0.6, 0.85, (isHex || isCyl ? bw * 0.82 : bd) + 0.6);
        const canIdx = idx % 3;
        pushInst("c_can_" + canIdx, geoUnitBox, canopyMats[canIdx], lx, 4.4, lz, 0, rotY, 0, bw + 6.2, 0.48, bd + 6.2);
        pushInst("c_shop_sign_" + neonIdx, geoUnitBox, billMats[neonIdx], lx, 5.1, lz, 0, rotY, 0, bw + 5.2, 0.55, bd + 5.2);

        placedBuildings.push({ x: lx, z: lz, r: footRad });
        const colHalf = Math.max(bw, bd) * 0.48;
        this.buildingColliders.push({
          minX: zc.cx + lx - colHalf, maxX: zc.cx + lx + colHalf,
          minZ: zc.cz + lz - colHalf, maxZ: zc.cz + lz + colHalf,
          yMin: baseY - 2, yMax: baseY + topY + 2, label: "Zolotoy Skyscraper"
        });
      }
    }

    // ------------------------------------------------------------------------
    // 5. BOULEVARD & RING EXPRESSWAY LIGHTING, PALM AVENUES & ROADSIDE LIFE
    // ------------------------------------------------------------------------
    for (let ri = 0; ri < 64; ri++) {
      const a = (ri / 64) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const rOut = ringR + 13.2, rIn = ringR - 13.2;
      pushInst("c_pole", geoUnitCyl, matPole, ca * rOut, 4.5, sa * rOut, 0, 0, 0, 0.28, 9.0, 0.28);
      pushInst("c_lamp", geoLampOrb, matLamp, ca * (rOut - 1.4), 8.9, sa * (rOut - 1.4), 0, 0, 0, 1.4, 1.4, 1.4);
      if (ri % 2 === 0) {
        addPalmAt(ca * (rOut + 5.2), sa * (rOut + 5.2), 1.15, a);
        pushInst("c_pole", geoUnitCyl, matPole, ca * rIn, 4.5, sa * rIn, 0, 0, 0, 0.28, 9.0, 0.28);
        pushInst("c_lamp", geoLampOrb, matLamp, ca * (rIn + 1.4), 8.9, sa * (rIn + 1.4), 0, 0, 0, 1.4, 1.4, 1.4);
      }
    }
    for (let d = -800; d <= 800; d += 64) {
      if (Math.abs(d) < 115) continue;
      for (const side of [-13.5, 13.5]) {
        pushInst("c_pole", geoUnitCyl, matPole, side, 4.4, d, 0, 0, 0, 0.26, 8.8, 0.26);
        pushInst("c_lamp", geoLampOrb, matLamp, side * 0.88, 8.7, d, 0, 0, 0, 1.35, 1.35, 1.35);
        pushInst("c_pole", geoUnitCyl, matPole, d, 4.4, side, 0, 0, 0, 0.26, 8.8, 0.26);
        pushInst("c_lamp", geoLampOrb, matLamp, d, 8.7, side * 0.88, 0, 0, 0, 1.35, 1.35, 1.35);
      }
      if (Math.abs(d) > 140 && Math.abs(Math.abs(d) - R) > 40 && Math.abs(Math.abs(d) - ringR) > 40) {
        addPalmAt(17.5, d, 1.08, d);
        addPalmAt(-17.5, d, 1.08, -d);
        addPalmAt(d, 17.5, 1.08, d);
        addPalmAt(d, -17.5, 1.08, -d);
      }
    }

    // ------------------------------------------------------------------------
    // 6. CURVED TRAM STEEL RAILS (R = 380m, 75m Rounded Corners!) + 4 STATIONS
    // ------------------------------------------------------------------------
    const Ls = hTram * 2.0;
    const Lc = Math.PI * 0.5 * rc;
    const tramPerim = (Ls + Lc) * 4.0;
    const railSamples = 180;
    const pA = { x: 0, z: 0 }, pB = { x: 0, z: 0 };
    for (let i = 0; i < railSamples; i++) {
      this._sampleTramTrack((i / railSamples) * tramPerim, R, rc, pA);
      this._sampleTramTrack(((i + 1) / railSamples) * tramPerim, R, rc, pB);
      const dx = pB.x - pA.x, dz = pB.z - pA.z;
      const segL = Math.hypot(dx, dz) + 0.12;
      const yawSeg = Math.atan2(dx, dz);
      const nx = Math.cos(yawSeg), nz = -Math.sin(yawSeg);
      const mx = (pA.x + pB.x) * 0.5, mz = (pA.z + pB.z) * 0.5;
      for (const railOff of [-0.75, 0.75]) {
        pushInst("c_rail", geoUnitBox, matRail, mx + nx * railOff, 0.06, mz + nz * railOff, 0, yawSeg, 0, 0.16, 0.10, segL);
      }
      if (i % 3 === 0) {
        pushInst("c_pole", geoUnitCyl, matPole, mx + nx * 10.5, 3.8, mz + nz * 10.5, 0, 0, 0, 0.22, 7.6, 0.22);
      }
    }

    const tramStopProgress = [
      Ls * 0.5,
      (Ls + Lc) + Ls * 0.5,
      (Ls + Lc) * 2 + Ls * 0.5,
      (Ls + Lc) * 3 + Ls * 0.5
    ];
    const tramStations = [
      { name: "Mahiba Mall Station",      x:  R + 10.2, z:  0,         rotY: 0 },
      { name: "Burj Al-Steppe Station",   x:  0,        z:  R + 10.2,  rotY: Math.PI * 0.5 },
      { name: "West Galleria Station",    x: -R - 10.2, z:  0,         rotY: Math.PI },
      { name: "Silver Directive Station", x:  0,        z: -R - 10.2,  rotY: -Math.PI * 0.5 }
    ];
    for (const st of tramStations) {
      const sGrp = new THREE.Group();
      sGrp.position.set(st.x, 0, st.z);
      sGrp.rotation.y = st.rotY;
      const plat = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.44, 30.0), matTitanium);
      plat.position.set(0, 0.22, 0); sGrp.add(plat);
      const edgeLine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 29.8), matAmberGlow);
      edgeLine.position.set(-2.15, 0.46, 0); sGrp.add(edgeLine);
      for (const pz of [-11, 0, 11]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.30, 3.8, 0.30), matPole);
        col.position.set(1.5, 2.1, pz); sGrp.add(col);
      }
      const backGlass = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.0, 24.0), matGlassTeal);
      backGlass.position.set(1.65, 1.95, 0); sGrp.add(backGlass);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.28, 27.0), matConcDk);
      roof.position.set(0.1, 4.05, 0); sGrp.add(roof);
      const roofLight = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.14, 22.0), matLamp);
      roofLight.position.set(-0.4, 3.88, 0); sGrp.add(roofLight);
      const signBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.25, 5.4), matCyanGlow);
      signBox.position.set(-1.5, 4.75, 0); sGrp.add(signBox);
      grp.add(sGrp);
    }

    // ------------------------------------------------------------------------
    // 7. 12 GIANT DOUBLE-SIDED READABLE BILLBOARDS (ZERO MIRRORING, AUTO-FIT TEXT!)
    // ------------------------------------------------------------------------
    const adDefs = [
      [  635,  140, -1.57, "#091524", "#00f0ff", "CROWN OF THE GOLDEN SAVANNA", "BURJ MAHIBA • 828M", "OBSERVATION DECK • SKY-LOUNGE OPEN 24/7"],
      [ -635,  140,  1.57, "#1b1410", "#ffd166", "STRANDED MOTORING JOURNALISTS", "CAPTAIN SLOW'S PUB", "WARM BITTER • CHEESE • ZERO SPEEDING"],
      [  635, -140, -1.57, "#111f14", "#4ade80", "DIDDLY SQUAT OBLAST", "FAT APE'S FARM", "CRYPTID-FREE SANCTUARY — MIND THE SHEEP!"],
      [ -635, -140,  1.57, "#24150e", "#fb923c", "HIGH-ALTITUDE DESERT SANCTUARY", "BUTTONS' MESA", "SAFE FROM THE ANCIENT SANDWYRM!"],
      [  140,  635,  3.14, "#0d1b2a", "#38bdf8", "SOUTHERN DEFENSE PACT", "PROJECT EINHEIT", "68M TITAN SHIELD AGAINST THE ABYSS"],
      [ -140,  635,  3.14, "#1a0b24", "#f472b6", "TAX-FREE LUXURY MEGAMALL", "THE MAHIBA MALL", "GOLD SOUK • AQUARIUM • MARINA SKI DOME"],
      [  140, -635,  0.0,  "#18181b", "#facc15", "5.6 KM INTERNATIONAL CIRCUIT", "ZOLOTOY GP CIRCUIT", "FREE PIT GARAGE & CAR WASH ON-SITE!"],
      [ -140, -635,  0.0,  "#141a10", "#a3e635", "DIRECTIVE 140 QUARANTINE", "SITE-140 EXCLUSION", "FORMER VOSTOCHNY COMBINE — DO NOT ENTER"],
      [  490,  490, -2.35, "#0f221a", "#2de08b", "SOUTHERN DEFENSE COOPERATIVE", "OSTROV TROPIKA", "SAWAH RICE • RUBBER • HARIMAU ARMOR"],
      [ -490,  490,  2.35, "#1f120d", "#f97316", "SCHRECKENSFURST 140A4", "SILVER DIRECTIVE", "EMP-SHIELDED • APS BUNKER ON TRACKS"],
      [  490, -490, -0.78, "#1c1917", "#ef4444", "BUILT FOR SIBERIAN MUD", "VOLGAWORKS TIRES", "MUD, SNOW & SAND COMPOUNDS IN GARAGE"],
      [ -490, -490,  0.78, "#0f172a", "#2dd4bf", "IMPORT TUNING & DYNO", "ZOLOTOY MOTORS", "R35 GT-R • LADA • ARMORED SURPLUS"]
    ];
    for (const [bx, bz, rotY, bg, acc, tag, hl, sub] of adDefs) {
      const bGrp = new THREE.Group();
      bGrp.position.set(bx, 0, bz);
      bGrp.rotation.y = rotY;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 22.0, 8), matPole);
      pole.position.set(0, 11.0, 0); bGrp.add(pole);
      const board = this._makeLoreSignMesh(24.0, 11.5, bg, acc, tag, hl, sub);
      board.position.set(0, 25.0, 0);
      bGrp.add(board);
      grp.add(bGrp);
    }

    // Finalize all batched InstancedMeshes for Zolotoy City!
    for (const bk of instMap.values()) {
      const cnt = bk.mats.length;
      if (cnt === 0) continue;
      const im = new THREE.InstancedMesh(bk.geo, bk.mat, cnt);
      for (let i = 0; i < cnt; i++) im.setMatrixAt(i, bk.mats[i]);
      im.instanceMatrix.needsUpdate = true;
      im.frustumCulled = false;
      grp.add(im);
    }

    // ------------------------------------------------------------------------
    // 8. PROPERLY ARTICULATED 3-CAR ELECTRIC TRAM (Smoothly Bends Around Curves!)
    // ------------------------------------------------------------------------
    const matTramBody  = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.28, metalness: 0.36 });
    const matTramTrim  = new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.34 });
    const matTramGold  = new THREE.MeshStandardMaterial({ color: 0xffc83d, roughness: 0.32, metalness: 0.48 });
    const matTramGlass = new THREE.MeshStandardMaterial({ color: 0xffe8a3, emissive: 0xffc857, emissiveIntensity: 0.85, roughness: 0.2 });
    const matSpark     = new THREE.MeshBasicMaterial({ color: 0x80f8ff });

    const buildTramCar = (segLenT, isLead, isRear) => {
      const cg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.74, 3.15, segLenT), matTramBody);
      body.position.set(0, 2.08, 0); body.castShadow = true; cg.add(body);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.80, 0.58, segLenT + 0.06), matTramTrim);
      stripe.position.set(0, 1.25, 0); cg.add(stripe);
      const goldBand = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.16, segLenT + 0.08), matTramGold);
      goldBand.position.set(0, 1.62, 0); cg.add(goldBand);
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.81, 1.18, segLenT - 1.1), matTramGlass);
      win.position.set(0, 2.48, 0); cg.add(win);
      const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, segLenT - 1.8), matDark);
      bogie.position.set(0, 0.35, 0); cg.add(bogie);
      let sparkMesh = null;
      if (isLead) {
        const panto = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 0.22), matRail);
        panto.position.set(0, 4.2, 0.4); cg.add(panto);
        sparkMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), matSpark);
        sparkMesh.position.set(0, 4.85, 0.4); sparkMesh.visible = false; cg.add(sparkMesh);
        const destSign = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.36, 0.14), matAmberGlow);
        destSign.position.set(0, 3.25, segLenT * 0.5 + 0.06); cg.add(destSign);
        for (const hx of [-0.88, 0.88]) {
          const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.14), matLamp);
          hl.position.set(hx, 1.12, segLenT * 0.5 + 0.06); cg.add(hl);
        }
      }
      if (isRear) {
        for (const hx of [-0.88, 0.88]) {
          const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.14), matRedL);
          tl.position.set(hx, 1.12, -segLenT * 0.5 - 0.06); cg.add(tl);
        }
      }
      grp.add(cg);
      return { mesh: cg, len: segLenT, sparkMesh, gx: zc.cx + R, gz: zc.cz, yaw: 0 };
    };

    const carLead = buildTramCar(9.4, true, false);
    const carMid  = buildTramCar(8.2, false, false);
    const carRear = buildTramCar(9.4, false, true);
    const bellows1 = new THREE.Mesh(new THREE.BoxGeometry(2.18, 2.68, 1.8), matDark);
    const bellows2 = new THREE.Mesh(new THREE.BoxGeometry(2.18, 2.68, 1.8), matDark);
    bellows1.position.y = 1.98; bellows2.position.y = 1.98;
    grp.add(bellows1); grp.add(bellows2);

    this.tramState = {
      mesh: carLead.mesh,
      cars: [carLead, carMid, carRear],
      carOffsets: [0, -9.8, -19.6],
      bellows: [bellows1, bellows2],
      sparkMesh: carLead.sparkMesh,
      cx: zc.cx, cz: zc.cz, baseY, radius: R, cornerR: rc,
      perim: tramPerim, stopPts: tramStopProgress,
      progress: 140, speed: 19.5, curSpeed: 12.0,
      stopTimer: 0, lastStopIdx: -1, eBraking: false,
      sparkTimer: 0, bellCd: 0, shoveCd: 0,
      gx: zc.cx + R, gy: baseY, gz: zc.cz, yaw: 0,
      _pFront: { x: 0, z: 0 }, _pRear: { x: 0, z: 0 }
    };

    // ------------------------------------------------------------------------
    // 9. 40 UPGRADED AI CITY TRAFFIC VEHICLES (Ring Expressway + Cross & Diagonal Boulevards!)
    // ------------------------------------------------------------------------
    // Legacy generic Zolotoy box-cars removed — real-model NPC traffic & Zolotoy Lambo Police
    // now populate Zolotoy City cleanly in ai_entities.js!
    this.cityTraffic = [];

    // ------------------------------------------------------------------------
    // 10. 48 ANIMATED SIDEWALK & PLAZA PEDESTRIANS (Scatter on car proximity / horn!)
    // ------------------------------------------------------------------------
    this.cityPeds = [];
    const shirtCols = [0x3a86ff, 0xff006e, 0xffbe0b, 0x2ec4b6, 0xf1faee, 0xfb5607, 0x8ecae6, 0x9b5de5];
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.85 });
    const pantMat = new THREE.MeshStandardMaterial({ color: 0x222831, roughness: 0.9 });
    for (let p = 0; p < 48; p++) {
      const ped = new THREE.Group();
      const sMat = new THREE.MeshStandardMaterial({ color: shirtCols[p % shirtCols.length], roughness: 0.8 });
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.28), sMat);
      torso.position.y = 1.12; ped.add(torso);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.30, 0.30), skinMat);
      head.position.y = 1.62; ped.add(head);
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.18), pantMat);
      legL.position.set(-0.12, 0.40, 0); ped.add(legL);
      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.18), pantMat);
      legR.position.set(0.12, 0.40, 0); ped.add(legR);
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.15), sMat);
      armL.position.set(-0.32, 1.08, 0); ped.add(armL);
      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.15), sMat);
      armR.position.set(0.32, 1.08, 0); ped.add(armR);
      grp.add(ped);

      if (p < 16) {
        // 16 Strolling around the Burj Mahiba Lagoon Park Promenade!
        this.cityPeds.push({
          mesh: ped, legL, legR, armL, armR, mode: "plaza",
          angle: (p / 16) * Math.PI * 2, rad: 67.5 + (p % 3) * 2.5,
          dir: (p % 2 === 0) ? 1 : -1,
          speed: 1.5 + (p % 3) * 0.35, phase: p * 0.8, dodgeOff: 0
        });
      } else {
        const isNS = (p % 2 === 0);
        const side = (p % 4 < 2) ? 13.5 : -13.5;
        this.cityPeds.push({
          mesh: ped, legL, legR, armL, armR, mode: "sidewalk", isNS, lane: 0, side,
          dir: (p % 3 === 0) ? -1 : 1,
          pos: (p % 2 === 0 ? 1 : -1) * (135 + ((p * 47) % 520)),
          speed: 1.45 + (p % 3) * 0.35, phase: p * 0.9, dodgeOff: 0
        });
      }
    }

    this.rootGroup.add(grp);
    this.zolotoyCityGroup = grp;
  },

  exportZolotoyTransitSync() {
    const tr = this.tramState, mt = this.metroState, aj = this.zolotoyAmbientJet;
    if (!tr && !mt && !aj) return null;
    return {
      type: "zolotoy_transit_sync",
      trP: tr ? +tr.progress.toFixed(1) : undefined,
      trS: tr ? +tr.curSpeed.toFixed(1) : undefined,
      trT: tr ? +tr.stopTimer.toFixed(2) : undefined,
      mtX: mt ? +mt.x.toFixed(1) : undefined,
      mtD: mt ? mt.dir : undefined,
      ajT: aj ? +aj.t.toFixed(2) : undefined
    };
  },

  applyZolotoyTransitSync(msg) {
    if (!msg) return;
    if (this.tramState && typeof msg.trP === "number") {
      const tr = this.tramState;
      const perim = tr.perim || 2000;
      let diff = msg.trP - tr.progress;
      if (diff > perim * 0.5) diff -= perim;
      else if (diff < -perim * 0.5) diff += perim;
      tr.progress = (tr.progress + diff * (Math.abs(diff) > 35 ? 1.0 : 0.35) + perim) % perim;
      if (typeof msg.trS === "number") tr.curSpeed = msg.trS;
      if (typeof msg.trT === "number") tr.stopTimer = msg.trT;
    }
    if (this.metroState && typeof msg.mtX === "number") {
      const mt = this.metroState;
      const dx = msg.mtX - mt.x;
      mt.x += dx * (Math.abs(dx) > 45 ? 1.0 : 0.35);
      if (msg.mtD === 1 || msg.mtD === -1) mt.dir = msg.mtD;
    }
    if (this.zolotoyAmbientJet && typeof msg.ajT === "number") {
      const aj = this.zolotoyAmbientJet;
      let dtA = msg.ajT - aj.t;
      if (dtA > 22) dtA -= 44; else if (dtA < -22) dtA += 44;
      aj.t = (aj.t + dtA * (Math.abs(dtA) > 4.0 ? 1.0 : 0.35) + 44) % 44;
    }
  },

  updateZolotoyCity(dt, vehicle, audio, hornActive = false, isNight = false, focusGx = null, focusGz = null, airborne = false) {
    this._hasDedicatedZolotoyCaller = true;
    this._stepZolotoyCity(dt, vehicle, audio, hornActive, isNight, focusGx, focusGz, airborne);
  },

  updateTram(dt, vehicle, audio) {
    if (this._hasDedicatedZolotoyCaller) return;
    this._stepZolotoyCity(dt, vehicle, audio, false, false, null, null, false);
  },

  _stepZolotoyCity(dt, vehicle, audio, hornActive = false, isNight = false, focusGx = null, focusGz = null, airborne = false) {
    const tr = this.tramState;
    if (!tr || !tr.cars) return;
    const stepDt = Math.min(Math.max(dt || 0.016, 0.001), 0.05);
    const nowS = performance.now() * 0.001;
    const vxP = vehicle ? vehicle.pos.x : 0;
    const vzP = vehicle ? vehicle.pos.z : 0;

    // Region-gated animations: skip off-island beacons, jets, smoke & city AI when 30-90km away!
    if (this.site140SmugglerLamp && Math.hypot(vxP - 60000, vzP + 60000) < 12000) {
      const flk = (Math.sin(nowS * 7.5) + Math.sin(nowS * 19.3)) > -0.35;
      this.site140SmugglerLamp.visible = flk;
    }
    const nearMegaBridge = this.megaBridge && (Math.hypot(vxP - (this.megaBridge.midX || -28000), vzP - (this.megaBridge.midZ || 34000)) < 26000);
    if (nearMegaBridge) {
      if (this.megaBridgeStrobes && this.megaBridgeStrobes.length > 0) {
        const alt = Math.floor(nowS * 2.8) % 2;
        for (let i = 0; i < this.megaBridgeStrobes.length; i++) {
          this.megaBridgeStrobes[i].visible = ((i % 2) === alt);
        }
      }
      if (this.gateSearchlights && this.gateSearchlights.length > 0) {
        for (let i = 0; i < this.gateSearchlights.length; i++) {
          this.gateSearchlights[i].rotation.y = Math.sin(nowS * 0.55 + i * 1.9) * 0.82;
        }
      }
    }
    const nearSavanna = (Math.hypot(vxP + 68000, vzP - 68000) < 32000);
    if (nearSavanna) {
      if (this.ironRingBeacons && this.ironRingBeacons.length > 0) {
        for (let i = 0; i < this.ironRingBeacons.length; i++) {
          this.ironRingBeacons[i].visible = (((Math.floor(nowS * 1.6) + i) % 3) === 0);
        }
      }
      if (this.ironRingRadars && this.ironRingRadars.length > 0) {
        for (let i = 0; i < this.ironRingRadars.length; i++) {
          this.ironRingRadars[i].rotation.y += stepDt * (0.75 + (i % 3) * 0.22);
        }
      }
    }
    // Step ALL Oblast Patrol/Target Aircraft (Mainland + Savanna + Tropika) — War Thunder Dogfighting Bandits!
    if (this.reconJets && this.reconJets.length > 0) {
      const gRef = (typeof window !== "undefined") ? window.__GAME__ : null;
      const ap = gRef && gRef.planes ? gRef.planes.activePlane : null;
      const actMs = gRef && gRef.planes ? gRef.planes.activeMissiles : null;
      for (let i = 0; i < this.reconJets.length; i++) {
        const j = this.reconJets[i];
        if (j.dead) {
          j.respawnTimer -= stepDt;
          j.mesh.visible = false;
          if (j.respawnTimer <= 0) {
            j.dead = false;
            j.scrambled = false;
            j.hp = j.maxHp || 110;
          }
          continue;
        }
        const refX = ap ? ap.gx : vxP;
        const refZ = ap ? ap.gz : vzP;
        const nearPatrol = Math.hypot(refX - j.cx, refZ - j.cz) < (Math.max(j.rx, j.rz) + 9500);
        j.mesh.visible = nearPatrol;
        if (!nearPatrol) continue;

        const dToPlayer = ap ? Math.hypot(ap.gx - (j.gx || j.cx), ap.gz - (j.gz || j.cz)) : 99999;
        const isDamaged = (j.hp !== undefined && j.hp < (j.maxHp || 110));
        const evading = !!(ap && (dToPlayer < 2400 || isDamaged || j.scrambled));

        // Evasive break-turn maneuver when player fighter closes in or bandit is provoked
        if (evading) {
          j._evadeTimer = (j._evadeTimer || 0) - stepDt;
          if (j._evadeTimer <= 0) {
            j._evadeTimer = 3.2 + Math.random() * 2.8;
            j._evadeDir = (Math.random() < 0.5 ? 1 : -1);
          }
        }
        const spdMul = evading ? 1.42 : 1.0;
        const effAngSpd = j.angSpeed * spdMul * (evading && j._evadeDir ? j._evadeDir : 1);
        j.angle = (j.angle + effAngSpd * stepDt) % (Math.PI * 2);
        const ca = Math.cos(j.angle), sa = Math.sin(j.angle);
        const radMul = evading ? 0.68 : 1.0;
        const jx = j.cx + ca * j.rx * radMul;
        const jz = j.cz + sa * j.rz * radMul;
        const weaveAmp = evading ? 62 : 14;
        const weaveFreq = evading ? 0.95 : 0.4;
        const jy = Math.max(120, j.alt + Math.sin(nowS * weaveFreq + i * 1.7) * weaveAmp);
        const dx = -sa * j.rx * radMul * effAngSpd;
        const dz =  ca * j.rz * radMul * effAngSpd;
        const dy = Math.cos(nowS * weaveFreq + i * 1.7) * weaveAmp * weaveFreq;
        j.gx = jx; j.gy = jy; j.gz = jz;
        j.vx = dx; j.vy = dy; j.vz = dz;
        j.mesh.position.set(jx, jy, jz);
        j.mesh.rotation.order = "YXZ";
        j.mesh.rotation.y = Math.atan2(dx, dz);
        j.mesh.rotation.x = Math.atan2(-dy, Math.max(1, Math.hypot(dx, dz))) * 0.65;
        const targetBank = evading ? (effAngSpd > 0 ? 0.88 : -0.88) : (j.angSpeed > 0 ? 0.24 : -0.24);
        j.mesh.rotation.z += (targetBank - (j.mesh.rotation.z || 0)) * Math.min(1, stepDt * 3.5);

        // Trailing black damage smoke when wounded
        if (gRef && gRef.particles && isDamaged && j.hp < (j.maxHp || 110) * 0.68) {
          j._smokeT = (j._smokeT || 0) - stepDt;
          if (j._smokeT <= 0) {
            j._smokeT = 0.08;
            const col = j.hp < (j.maxHp || 110) * 0.3 ? 0xff5511 : 0x1e293b;
            gRef.particles.spawn(jx, jy, jz, -dx * 0.05, 1.5, -dz * 0.05, col, 3.2, 1.4);
          }
        }

        // Defensive countermeasure flares when a player AAM is closing in!
        if (actMs && actMs.length > 0 && gRef && gRef.particles) {
          j._flareCd = Math.max(0, (j._flareCd || 0) - stepDt);
          if (j._flareCd <= 0) {
            for (let mi = 0; mi < actMs.length; mi++) {
              const m = actMs[mi];
              if (m.mode === "AAM" && Math.hypot(m.gx - jx, m.gy - jy, m.gz - jz) < 480) {
                j._flareCd = 2.6;
                for (let fi = 0; fi < 4; fi++) {
                  gRef.particles.spawn(
                    jx + (Math.random() - 0.5) * 6, jy - 2, jz + (Math.random() - 0.5) * 6,
                    -dx * 0.15 + (Math.random() - 0.5) * 28, -14 - Math.random() * 12, -dz * 0.15 + (Math.random() - 0.5) * 28,
                    0xfffbeb, 2.8, 1.8
                  );
                }
                break;
              }
            }
          }
        }

        // Provoked / scrambled bandits return occasional 23mm tracer bursts if player flies in front of them
        if (ap && !ap.onGround && (isDamaged || j.scrambled) && dToPlayer < 950) {
          j._gunCd = Math.max(0, (j._gunCd || 0) - stepDt);
          if (j._gunCd <= 0) {
            const jSpd = Math.max(1, Math.hypot(dx, dy, dz));
            const toPx = ap.gx - jx, toPy = ap.gy - jy, toPz = ap.gz - jz;
            const toPDist = Math.max(1, Math.hypot(toPx, toPy, toPz));
            const noseDot = (dx * toPx + dy * toPy + dz * toPz) / (jSpd * toPDist);
            if (noseDot > 0.84) {
              j._gunCd = 1.65 + Math.random() * 1.1;
              if (gRef && gRef.particles) {
                gRef.particles.spawn(jx + (dx / jSpd) * 14, jy, jz + (dz / jSpd) * 14, (toPx / toPDist) * 160, (toPy / toPDist) * 160, (toPz / toPDist) * 160, 0xfef08a, 1.8, 0.45);
              }
              if (noseDot > 0.94 && Math.random() < 0.35 && gRef.planes && gRef.planes.damageLocalPlane) {
                gRef.planes.damageLocalPlane(6 + Math.random() * 5, "BANDIT 23mm", gRef.ui, gRef.audio);
              }
            }
          }
        }
      }
    }

    // Animate Rising Geothermal, Volcanic Sulfur & Black Industrial Factory Smokestack Plumes ONLY when in Tropika!
    if (this.tropikaSteamPuffs && this.tropikaSteamPuffs.length > 0 && Math.hypot(vxP - 68000, vzP - 68000) < 34000) {
      for (let i = 0; i < this.tropikaSteamPuffs.length; i++) {
        const sp = this.tropikaSteamPuffs[i];
        const rise = sp.riseH || 24.0;
        const cyc = ((nowS * (sp.speed || 0.42) + sp.phase) % 1.0);
        sp.mesh.position.y = sp.baseY + cyc * rise;
        if (sp.driftX) sp.mesh.position.x = (sp.baseX || 0) + cyc * sp.driftX;
        const sc = 0.72 + cyc * 1.65;
        sp.mesh.scale.set(sc, sc * 0.85, sc);
      }
    }

    // Step Zolotoy International Mega-Airport (Radar Dish, Ambient Takeoff/Landing Traffic & Prop Streaming!)
    if (KK.ZolotoyAirportBuilder && KK.ZolotoyAirportBuilder.step) {
      KK.ZolotoyAirportBuilder.step(this, stepDt, vehicle, nowS);
    }

    // Skip ALL Zolotoy City AI, metro, pedestrians, 3-car tram, sirens & Burj beacons when > 8.0 km from city!
    const zcRef = KK.ZOLOTOY_CITY;
    const fX = (focusGx !== null && focusGx !== undefined) ? focusGx : vxP;
    const fZ = (focusGz !== null && focusGz !== undefined) ? focusGz : vzP;
    if (zcRef && Math.hypot(fX - zcRef.cx, fZ - zcRef.cz) > (airborne ? 9500 : 7500)) {
      if (this.zolotoyCityGroup && this.zolotoyCityGroup.visible) this.zolotoyCityGroup.visible = false;
      return;
    }
    if (KK.ZolotoyCityBuilder && KK.ZolotoyCityBuilder.stepExtras) {
      KK.ZolotoyCityBuilder.stepExtras(this, stepDt, vehicle, nowS, fX, fZ, airborne);
    }

    if (this.citySirenLights && this.citySirenLights.length > 0) {
      const sPulse = isNight || (Math.sin(nowS * 4.0) > 0.25);
      for (let i = 0; i < this.citySirenLights.length; i++) {
        this.citySirenLights[i].visible = sPulse;
      }
    }

    // Dynamic Zolotoy City Night Illumination & Burj Mahiba Aviation Beacons!
    if (this.cityNightMats) {
      const nm = this.cityNightMats;
      const targetWin = isNight ? 1.55 : 0.38;
      const targetStrip = isNight ? 1.85 : 0.45;
      const targetFacade = isNight ? 0.82 : 0.03;
      const alpha = Math.min(1, stepDt * 3.0);
      nm.winWarm.emissiveIntensity += (targetWin - nm.winWarm.emissiveIntensity) * alpha;
      nm.winCyan.emissiveIntensity += (targetWin - nm.winCyan.emissiveIntensity) * alpha;
      nm.burjStrip.emissiveIntensity += (targetStrip - nm.burjStrip.emissiveIntensity) * alpha;
      if (nm.shopfront) {
        const tgtShop = isNight ? 1.15 : 0.35;
        nm.shopfront.emissiveIntensity += (tgtShop - nm.shopfront.emissiveIntensity) * alpha;
      }
      if (nm.facades) {
        for (let fi = 0; fi < nm.facades.length; fi++) {
          nm.facades[fi].emissiveIntensity += (targetFacade - nm.facades[fi].emissiveIntensity) * alpha;
        }
      }
      nm.lamp.color.setHex(isNight ? 0xfff4c2 : 0xc8c0a2);
      nm.carHL.color.setHex(isNight ? 0xffffff : 0xd0ccc0);
    }
    if (this.burjBeacons) {
      const pulseB = (Math.sin(nowS * 3.4) > -0.15);
      for (let i = 0; i < this.burjBeacons.length; i++) {
        this.burjBeacons[i].visible = pulseB;
      }
    }

    // Gentle animated Burj Mahiba Reflecting Lagoon shimmer
    if (this.cityFountainGlow) {
      const pulse = (isNight ? 1.35 : 0.78) + Math.sin(nowS * 3.2) * 0.24;
      this.cityFountainGlow.waterMat.emissiveIntensity = pulse;
      this.cityFountainGlow.spray.scale.set(1 + Math.sin(nowS * 4.5) * 0.04, 1, 1 + Math.sin(nowS * 4.5) * 0.04);
    }

    const perim = tr.perim;
    const stopPts = tr.stopPts;

    // Check if player vehicle is blocking the rails ahead of the lead tram car!
    let eBrake = false;
    let playerDist = 999999;
    if (vehicle) {
      playerDist = Math.hypot(vehicle.pos.x - tr.gx, vehicle.pos.z - tr.gz);
      if (playerDist < 54 && Math.abs(vehicle.pos.y - tr.gy) < 4.8) {
        const dx = vehicle.pos.x - tr.gx, dz = vehicle.pos.z - tr.gz;
        const c = Math.cos(-tr.yaw), s = Math.sin(-tr.yaw);
        const playerRelX = dx * c - dz * s;
        const playerRelZ = dx * s + dz * c;
        if (Math.abs(playerRelX) < 3.8 && playerRelZ > 5.0 && playerRelZ < 36.0) {
          eBrake = true;
        }
      }
    }
    tr.eBraking = eBrake;

    // Target speed: smooth station stops, realistic curve slowdown into the 75m corner arcs, e-brake for player!
    let targetSpeed = tr.speed;
    if (tr.stopTimer > 0) {
      tr.stopTimer -= stepDt;
      targetSpeed = 0;
      if (tr.stopTimer <= 0 && playerDist < 140 && audio && audio.playTramBell) {
        audio.playTramBell();
        tr.bellCd = 3.0;
      }
    } else {
      for (let si = 0; si < stopPts.length; si++) {
        let dAhead = stopPts[si] - tr.progress;
        if (dAhead < -perim * 0.5) dAhead += perim;
        if (dAhead > 0 && dAhead < 55.0 && tr.lastStopIdx !== si) {
          if (dAhead < 2.0) {
            tr.stopTimer = 2.6;
            tr.lastStopIdx = si;
            targetSpeed = 0;
          } else {
            targetSpeed = Math.min(targetSpeed, Math.max(2.0, (dAhead / 55.0) * tr.speed));
          }
        } else if (tr.lastStopIdx === si && (dAhead > 65 || dAhead < -30)) {
          tr.lastStopIdx = -1;
        }
      }
      // Realistic slight slowdown through the 75m corner arcs
      const Q = perim * 0.25;
      const Ls = (tr.radius - tr.cornerR) * 2.0;
      const uQ = tr.progress % Q;
      if (uQ > Ls - 25 || uQ < 20) targetSpeed = Math.min(targetSpeed, 13.5);
    }

    if (eBrake) targetSpeed = 0;
    const accelRate = eBrake ? 14.5 : (targetSpeed < tr.curSpeed ? 5.2 : 3.8);
    if (tr.curSpeed < targetSpeed) tr.curSpeed = Math.min(targetSpeed, tr.curSpeed + accelRate * stepDt);
    else tr.curSpeed = Math.max(targetSpeed, tr.curSpeed - accelRate * stepDt);

    tr.progress = (tr.progress + tr.curSpeed * stepDt) % perim;

    // ARTICULATED BOGIE-BASED PLACEMENT: Each of the 3 cars samples its own front & rear bogie on the curved track!
    const pF = tr._pFront, pR = tr._pRear;
    for (let ci = 0; ci < tr.cars.length; ci++) {
      const car = tr.cars[ci];
      const sCenter = tr.progress + tr.carOffsets[ci];
      const bogieHalf = car.len * 0.36;
      this._sampleTramTrack(sCenter + bogieHalf, tr.radius, tr.cornerR, pF);
      this._sampleTramTrack(sCenter - bogieHalf, tr.radius, tr.cornerR, pR);
      const mx = (pF.x + pR.x) * 0.5;
      const mz = (pF.z + pR.z) * 0.5;
      const cYaw = Math.atan2(pF.x - pR.x, pF.z - pR.z);
      car.mesh.position.set(mx, 0, mz);
      car.mesh.rotation.y = cYaw;
      car.gx = tr.cx + mx;
      car.gz = tr.cz + mz;
      car.yaw = cYaw;
    }
    // Position flexible bellows joints smoothly between Lead<->Mid and Mid<->Rear!
    for (let bi = 0; bi < tr.bellows.length; bi++) {
      const cA = tr.cars[bi], cB = tr.cars[bi + 1];
      const bx = (cA.mesh.position.x + cB.mesh.position.x) * 0.5;
      const bz = (cA.mesh.position.z + cB.mesh.position.z) * 0.5;
      const byaw = Math.atan2(cA.mesh.position.x - cB.mesh.position.x, cA.mesh.position.z - cB.mesh.position.z);
      tr.bellows[bi].position.set(bx, 1.98, bz);
      tr.bellows[bi].rotation.y = byaw;
    }
    tr.gx = tr.cars[0].gx; tr.gy = tr.baseY; tr.gz = tr.cars[0].gz; tr.yaw = tr.cars[0].yaw;

    // Flashing blue-white pantograph sparks during acceleration, cornering, or braking!
    if (tr.sparkMesh) {
      tr.sparkTimer -= stepDt;
      const sparkActive = (eBrake || (tr.curSpeed > 3.5 && Math.sin(nowS * 21.0 + tr.progress * 0.4) > 0.88));
      if (sparkActive && tr.sparkTimer <= 0) {
        tr.sparkTimer = 0.08 + Math.random() * 0.14;
        tr.sparkMesh.visible = true;
        const sc = 0.65 + Math.random() * 0.9;
        tr.sparkMesh.scale.set(sc, sc, sc);
      } else if (tr.sparkTimer <= 0.02) {
        tr.sparkMesh.visible = false;
      }
    }

    // Tram Bell + Real Per-Car Articulated Physical Shove Collision!
    if (vehicle) {
      if (tr.bellCd > 0) tr.bellCd -= stepDt;
      if (tr.shoveCd > 0) tr.shoveCd -= stepDt;
      if ((eBrake || playerDist < 45) && tr.bellCd <= 0 && audio && audio.playTramBell) {
        audio.playTramBell();
        tr.bellCd = eBrake ? 1.8 : 4.2;
      }
      if (Math.abs(vehicle.pos.y - tr.gy) < 4.5) {
        for (let ci = 0; ci < tr.cars.length; ci++) {
          const tc = tr.cars[ci];
          const dc = Math.hypot(vehicle.pos.x - tc.gx, vehicle.pos.z - tc.gz);
          if (dc >= 12.0) continue;
          const dx = vehicle.pos.x - tc.gx, dz = vehicle.pos.z - tc.gz;
          const c = Math.cos(-tc.yaw), s = Math.sin(-tc.yaw);
          const relX = dx * c - dz * s, relZ = dx * s + dz * c;
          const hx = 1.55 + vehicle.spec.bodyWidth * 0.48;
          const hz = tc.len * 0.5 + vehicle.spec.bodyLen * 0.46;
          if (Math.abs(relX) < hx && Math.abs(relZ) < hz) {
            const fwdX = Math.sin(tc.yaw), fwdZ = Math.cos(tc.yaw);
            const rightX = Math.cos(tc.yaw), rightZ = -Math.sin(tc.yaw);
            const isFrontRear = Math.abs(relZ) > (hz - 2.4) && Math.abs(relX) < (hx * 0.85);
            let wx, wz, pen;
            if (isFrontRear) {
              const signZ = relZ >= 0 ? 1 : -1;
              pen = hz - Math.abs(relZ) + 0.25;
              wx = fwdX * signZ; wz = fwdZ * signZ;
            } else {
              const pushDir = relX >= 0 ? 1 : -1;
              pen = hx - Math.abs(relX) + 0.20;
              wx = rightX * pushDir; wz = rightZ * pushDir;
            }
            vehicle.pos.x += wx * pen;
            vehicle.pos.z += wz * pen;
            if (tr.shoveCd <= 0) {
              const shove = Math.min(24.0, Math.max(9.5, tr.curSpeed * 1.35 + 6.0));
              vehicle.applyExternalImpulse(wx * shove + fwdX * tr.curSpeed * 0.35, 2.8, wz * shove + fwdZ * tr.curSpeed * 0.35, (relX >= 0 ? 1 : -1) * 3.0);
              if (audio && audio.playImpact) audio.playImpact(0.92);
              tr.shoveCd = 0.35;
            }
            break;
          }
        }
      }
    }

    // Animate 40 AI Traffic Cars (Ring Expressway + Cross & Diagonal Boulevards) & 48 Pedestrians!
    const distToCity = vehicle ? Math.hypot(vehicle.pos.x - tr.cx, vehicle.pos.z - tr.cz) : 999999;
    if (vehicle && distToCity < 1950) {
      if (this.cityTraffic) {
        for (let ci = 0; ci < this.cityTraffic.length; ci++) {
          const car = this.cityTraffic[ci];
          if (car.bumpCd > 0) car.bumpCd -= stepDt;

          let lxC = 0, lzC = 0, yawC = 0, fwdX = 0, fwdZ = 1;
          if (car.mode === "ring") {
            const angSpd = (car.curSpeed / car.ringRad) * car.dir;
            car.angle = (car.angle + angSpd * stepDt) % (Math.PI * 2);
            const ca = Math.cos(car.angle), sa = Math.sin(car.angle);
            lxC = ca * car.ringRad;
            lzC = sa * car.ringRad;
            fwdX = -sa * car.dir;
            fwdZ =  ca * car.dir;
            yawC = Math.atan2(fwdX, fwdZ);
          } else if (car.mode === "diag") {
            const ca = Math.cos(car.diagAng), sa = Math.sin(car.diagAng);
            car.pos += car.curSpeed * car.dir * stepDt;
            if (car.pos > 660) { car.pos = 660; car.dir = -1; car.laneOff = -3.8; }
            else if (car.pos < 120) { car.pos = 120; car.dir = 1; car.laneOff = 3.8; }
            lxC = ca * car.pos - sa * car.laneOff;
            lzC = sa * car.pos + ca * car.laneOff;
            fwdX = ca * car.dir;
            fwdZ = sa * car.dir;
            yawC = Math.atan2(fwdX, fwdZ);
          } else {
            car.pos += car.curSpeed * car.dir * stepDt;
            // Seamlessly hop over/around the central Burj Mahiba roundabout or wrap at city boundary!
            if (car.pos > 800) car.pos = -800;
            else if (car.pos < -800) car.pos = 800;
            else if (Math.abs(car.pos) < 112) car.pos = (car.dir > 0 ? 114 : -114);
            lxC = car.isNS ? (car.lane + car.laneOff) : car.pos;
            lzC = car.isNS ? car.pos : (car.lane - car.laneOff);
            fwdX = car.isNS ? 0 : car.dir;
            fwdZ = car.isNS ? car.dir : 0;
            yawC = Math.atan2(fwdX, fwdZ);
          }

          car.gx = tr.cx + lxC; car.gz = tr.cz + lzC;
          // Yield / brake smoothly if player is right ahead in lane!
          const pdx = vehicle.pos.x - car.gx, pdz = vehicle.pos.z - car.gz;
          const fwdDot = pdx * fwdX + pdz * fwdZ;
          const latDot = Math.abs(pdx * (-fwdZ) + pdz * fwdX);
          const blockedByPlayer = (fwdDot > 2.2 && fwdDot < 28.0 && latDot < 3.8 && Math.abs(vehicle.pos.y - (tr.baseY + car.mesh.position.y)) < 3.2);
          const tgtSpd = blockedByPlayer ? 0 : car.speed;
          if (car.curSpeed < tgtSpd) car.curSpeed = Math.min(tgtSpd, car.curSpeed + 8.5 * stepDt);
          else car.curSpeed = Math.max(tgtSpd, car.curSpeed - 18.0 * stepDt);

          const ovHit = this.getCityOverpassInfo(car.gx, car.gz, Infinity);
          const carY = ovHit ? (ovHit.deckY - tr.baseY) : 0;
          car.mesh.position.set(lxC, carY, lzC);
          car.mesh.rotation.y = yawC;

          const dc = Math.hypot(vehicle.pos.x - car.gx, vehicle.pos.z - car.gz);
          if (dc < 3.6 && Math.abs(vehicle.pos.y - (tr.baseY + carY)) < 2.6 && car.bumpCd <= 0) {
            const ang = Math.atan2(vehicle.pos.x - car.gx, vehicle.pos.z - car.gz);
            vehicle.applyExternalImpulse(Math.sin(ang) * 7.4, 1.4, Math.cos(ang) * 7.4, 1.0);
            if (audio && audio.playImpact) audio.playImpact(0.60);
            car.curSpeed = 0;
            car.bumpCd = 0.45;
          }
        }
      }

      if (this.cityPeds && !this._pedInst) {
        for (let pi = 0; pi < this.cityPeds.length; pi++) {
          const ped = this.cityPeds[pi];
          let finalLx = 0, finalLz = 0, pyaw = 0, spooked = false;
          const scareRange = hornActive ? 25.0 : 12.0;

          if (ped.mode === "plaza") {
            ped.angle += (ped.speed / ped.rad) * ped.dir * stepDt;
            const ca = Math.cos(ped.angle), sa = Math.sin(ped.angle);
            const pgx = tr.cx + ca * ped.rad, pgz = tr.cz + sa * ped.rad;
            const dCar = Math.hypot(vehicle.pos.x - pgx, vehicle.pos.z - pgz);
            const targetDodge = (dCar < scareRange) ? -3.0 : 0;
            spooked = (dCar < scareRange);
            ped.dodgeOff += (targetDodge - ped.dodgeOff) * Math.min(1, stepDt * (spooked ? 7.0 : 2.2));
            const rEff = ped.rad + ped.dodgeOff;
            finalLx = ca * rEff; finalLz = sa * rEff;
            pyaw = Math.atan2(-sa * ped.dir, ca * ped.dir);
          } else {
            ped.pos += ped.speed * ped.dir * stepDt;
            if (ped.pos > 660) { ped.pos = 660; ped.dir = -1; }
            else if (ped.pos < -660) { ped.pos = -660; ped.dir = 1; }
            else if (Math.abs(ped.pos) < 118) ped.dir = ped.pos >= 0 ? 1 : -1;

            const baseLx = ped.isNS ? (ped.lane + ped.side) : ped.pos;
            const baseLz = ped.isNS ? ped.pos : (ped.lane + ped.side);
            const pgx = tr.cx + baseLx, pgz = tr.cz + baseLz;
            const dCar = Math.hypot(vehicle.pos.x - pgx, vehicle.pos.z - pgz);
            let targetDodge = 0;
            if (dCar < scareRange && Math.abs(vehicle.pos.y - tr.baseY) < 4.0) {
              targetDodge = (ped.side >= 0 ? 1 : -1) * (hornActive ? 4.2 : 2.8);
              spooked = true;
            }
            ped.dodgeOff += (targetDodge - ped.dodgeOff) * Math.min(1, stepDt * (spooked ? 7.5 : 2.2));
            finalLx = ped.isNS ? (ped.lane + ped.side + ped.dodgeOff) : ped.pos;
            finalLz = ped.isNS ? ped.pos : (ped.lane + ped.side + ped.dodgeOff);
            pyaw = ped.isNS ? (ped.dir > 0 ? 0 : Math.PI) : (ped.dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
          }

          ped.mesh.position.set(finalLx, 0, finalLz);
          ped.mesh.rotation.y = pyaw;
          ped.phase += stepDt * (spooked ? 13.5 : 7.5);
          const sw = Math.sin(ped.phase) * (spooked ? 0.72 : 0.52);
          ped.legL.rotation.x = sw; ped.legR.rotation.x = -sw;
          if (ped.armL && ped.armR) {
            ped.armL.rotation.x = -sw * 0.75; ped.armR.rotation.x = sw * 0.75;
          }
        }
      }
    }
  }
});
