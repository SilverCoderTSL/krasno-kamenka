// ============================================================================
// js/zolotoy_city.js — ZOLOTOY MEGA-CITY v26.2 (ULTRA-OPTIMIZED 60+ FPS DUBAI)
// • Aggressive Draw-Call & Geometry Reduction:
//   - Skyline merged into 2 East/West instanced batches (cuts skyline draws in HALF!)
//   - Hero built-in supercars & NPCs strictly proximity-streamed (<130m) so exterior driving
//     pays ZERO extra draw calls or geometry overhead!
//   - Tighter district culling (+1100m) for crisp 60+ FPS on mid-range PCs.
// • Realistic Dark-Concrete Multi-Level Parking Garages (Grand Mall & Ski Galleria):
//   - Dark weathered concrete decks, thick columns with yellow hazard bumpers,
//     overhead structural ceiling girders/beams, wheel-stops & LED tube lights!
// • Flush-Aligned Grand Mahiba Mall Escalators -> Level 2 Mezzanine (zero mid-air gaps!)
// • Fully Furnished Enterable Ski Zolotoy Galleria (Alpine Chalet, Snow Pines, Chairlift
//   Pylons, Glass Viewing Rail, Timber Tables & Interactive Alpine Outfitter!)
// ============================================================================
window.KK = window.KK || {};

KK.ZolotoyCityBuilder = {
  build(world) {
    if (!KK.ZOLOTOY_CITY) return;
    const zc = KK.ZOLOTOY_CITY;
    const baseY = zc._baseH !== undefined ? zc._baseH : world.getBaseHeight(zc.cx, zc.cz);
    const grp = new THREE.Group();
    grp.position.set(zc.cx, baseY, zc.cz);

    const hs = zc.halfSpan || 1680;
    const ringR = zc.ringRadius || 1360;
    const midR = 960;
    const R = zc.tramRadius || 560;
    const rc = 110.0;
    const hTram = R - rc;
    const rbRad = 115.0;

    world.surfaceDecks = world.surfaceDecks || [];
    world.zolotoyDistrictGroups = [];
    world.zolotoyInteriorGroups = [];
    world.mahibaMallShops = [];
    world.cityOverpasses = [];
    world.citySirenLights = [];
    world.burjBeacons = [];
    world.cityFountainJets = [];
    world.aquariumFish = [];
    world.showroomPlinths = [];
    world._zolCullTimer = 0;

    const makeDistrict = (name, gxOff, gzOff, cullRad) => {
      const dg = new THREE.Group();
      grp.add(dg);
      world.zolotoyDistrictGroups.push({
        name, group: dg, gx: zc.cx + gxOff, gz: zc.cz + gzOff, cullRad
      });
      return dg;
    };
    const makeInterior = (name, gxOff, gzOff, cullRad = 155) => {
      const ig = new THREE.Group();
      ig.visible = false; // Start hidden until player approaches!
      grp.add(ig);
      world.zolotoyInteriorGroups.push({
        name, group: ig, gx: zc.cx + gxOff, gz: zc.cz + gzOff, cullRad
      });
      return ig;
    };

    // Procedural Curtain-Wall & Luxury Mall Marble Textures (only 5 shared textures!)
    const makeFacadeTex = (baseHex, mullionHex, litHex, darkHex, cols, rows, repX = 2, repY = 6) => {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 256, 256);
      const cw = 256 / cols, rh = 256 / rows;
      for (let r = 0; r < rows; r++) {
        ctx.fillStyle = mullionHex;
        ctx.fillRect(0, r * rh, 256, Math.max(2, rh * 0.24));
        for (let c = 0; c < cols; c++) {
          const seed = Math.sin(r * 19.31 + c * 7.17 + cols * 3.1) * 43758.5453;
          const rnd = seed - Math.floor(seed);
          ctx.fillStyle = rnd > 0.62 ? litHex : (rnd > 0.30 ? darkHex : baseHex);
          ctx.fillRect(c * cw + 2, r * rh + rh * 0.26, cw - 4, rh * 0.66);
        }
      }
      ctx.fillStyle = mullionHex;
      for (let c = 0; c <= cols; c++) ctx.fillRect(c * cw - 1, 0, 2, 256);
      const tx = new THREE.CanvasTexture(cv);
      tx.wrapS = THREE.RepeatWrapping; tx.wrapT = THREE.RepeatWrapping;
      tx.repeat.set(repX, repY);
      return tx;
    };

    const makeMarbleTex = () => {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext("2d");
      const sz = 64;
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
          ctx.fillStyle = ((x + y) % 2 === 0) ? "#f3ecde" : "#e2d3b8";
          ctx.fillRect(x * sz, y * sz, sz, sz);
          ctx.strokeStyle = "#c49f62";
          ctx.lineWidth = 2;
          ctx.strokeRect(x * sz + 1, y * sz + 1, sz - 2, sz - 2);
        }
      }
      const tx = new THREE.CanvasTexture(cv);
      tx.wrapS = THREE.RepeatWrapping; tx.wrapT = THREE.RepeatWrapping;
      tx.repeat.set(14, 10);
      return tx;
    };

    const texGlassBlue = makeFacadeTex("#245778", "#102838", "#a8e6ff", "#1a3c54", 8, 12, 2, 6);
    const texGlassTeal = makeFacadeTex("#126b78", "#0b3640", "#8ef2f2", "#0f4954", 8, 12, 2, 6);
    const texGlassGold = makeFacadeTex("#8c6b2e", "#3d2c12", "#ffe599", "#5c451d", 8, 12, 2, 6);
    const texStoneGrid = makeFacadeTex("#c8b694", "#7a6b52", "#ffdfa0", "#454c54", 6, 10, 2, 5);
    const texShopFront = makeFacadeTex("#222730", "#111419", "#ffe8a3", "#1e3a52", 4, 2, 3, 1);
    const texMarble    = makeMarbleTex();

    // Fast MeshLambertMaterial palette with night-illuminated window emissiveMaps (0 extra draw calls!)
    const matGlass1    = new THREE.MeshLambertMaterial({ color: 0x62a8cc, map: texGlassBlue, emissive: 0x99e0ff, emissiveMap: texGlassBlue, emissiveIntensity: 0.05 });
    const matGlassTeal = new THREE.MeshLambertMaterial({ color: 0x38b4c4, map: texGlassTeal, emissive: 0x7ef2f2, emissiveMap: texGlassTeal, emissiveIntensity: 0.05 });
    const matGlassGold = new THREE.MeshLambertMaterial({ color: 0xe8c16b, map: texGlassGold, emissive: 0xffd27a, emissiveMap: texGlassGold, emissiveIntensity: 0.05 });
    const matTitanium  = new THREE.MeshLambertMaterial({ color: 0xcbd5e1, map: texStoneGrid, emissive: 0xffdfa0, emissiveMap: texStoneGrid, emissiveIntensity: 0.04 });
    const matConc      = new THREE.MeshLambertMaterial({ color: 0x8f98a3 }); // Realistic medium concrete
    const matParkDeck  = new THREE.MeshLambertMaterial({ color: 0x3a4048 }); // Dark weathered garage concrete!
    const matParkBeam  = new THREE.MeshLambertMaterial({ color: 0x525a64 }); // Structural concrete I-beams & columns
    const matConcDk    = new THREE.MeshLambertMaterial({ color: 0x2c3138 }); // Dark structural trim
    const matHazardYel = new THREE.MeshLambertMaterial({ color: 0xeab308 }); // Parking column safety bumpers
    const matSandB     = new THREE.MeshLambertMaterial({ color: 0xdcc496, map: texStoneGrid, emissive: 0xffd480, emissiveMap: texStoneGrid, emissiveIntensity: 0.04 });
    const matSandPlain = new THREE.MeshLambertMaterial({ color: 0xd4b884 });
    const matTerra     = new THREE.MeshLambertMaterial({ color: 0xb8724e });
    const matShopfront = new THREE.MeshLambertMaterial({ color: 0xffffff, map: texShopFront, emissive: 0xffd27d, emissiveMap: texShopFront, emissiveIntensity: 0.45 });
    const matGoldSand  = new THREE.MeshLambertMaterial({ color: 0xe3bd6e });
    const matMarble    = new THREE.MeshLambertMaterial({ color: 0xffffff, map: texMarble });
    const matMarblePl  = new THREE.MeshLambertMaterial({ color: 0xeee6d8 });
    const matGlassRail = new THREE.MeshLambertMaterial({ color: 0x99e6ff, transparent: true, opacity: 0.42 });
    const matAquaWater = new THREE.MeshLambertMaterial({ color: 0x00a8d6, emissive: 0x006d9c, emissiveIntensity: 0.72, transparent: true, opacity: 0.76 });
    const matCanalWtr  = new THREE.MeshLambertMaterial({ color: 0x0ea5b8, emissive: 0x065f73, emissiveIntensity: 0.35 });
    const matSnow      = new THREE.MeshLambertMaterial({ color: 0xeaf4ff });
    const matPineLeaf  = new THREE.MeshLambertMaterial({ color: 0x1e5631 });
    const matWood      = new THREE.MeshLambertMaterial({ color: 0x7c4d2b });
    const matWinLit    = new THREE.MeshLambertMaterial({ color: 0xffe08a, emissive: 0xffb703, emissiveIntensity: 0.55 });
    const matWinCyan   = new THREE.MeshLambertMaterial({ color: 0x9cf6ff, emissive: 0x00d9ff, emissiveIntensity: 0.52 });
    const matBurjStrip = new THREE.MeshLambertMaterial({ color: 0xe0faff, emissive: 0x00e5ff, emissiveIntensity: 0.78 });
    const matRail      = new THREE.MeshLambertMaterial({ color: 0x4b535c });
    const matDark      = new THREE.MeshLambertMaterial({ color: 0x191d22 });
    const matAsphalt   = new THREE.MeshLambertMaterial({ color: 0x252a32 });
    const matGrassPk   = new THREE.MeshLambertMaterial({ color: 0x35823c });
    const matPole      = new THREE.MeshLambertMaterial({ color: 0x3a424c });
    const matCraneYel  = new THREE.MeshLambertMaterial({ color: 0xf5b700 });
    const matLamp      = new THREE.MeshBasicMaterial({ color: 0xfff0b3 });
    const matCarHL     = new THREE.MeshBasicMaterial({ color: 0xfff5cc });
    const matRedL      = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const matGrnL      = new THREE.MeshBasicMaterial({ color: 0x2de08b });
    const matCyanGlow  = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const matAmberGlow = new THREE.MeshBasicMaterial({ color: 0xffc83d });
    const matMagGlow   = new THREE.MeshBasicMaterial({ color: 0xff4d94 });
    const matWhite     = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
    const ftnWaterMat  = new THREE.MeshLambertMaterial({ color: 0x00d8f5, emissive: 0x0096c7, emissiveIntensity: 0.9 });

    world.cityNightMats = {
      winWarm: matWinLit, winCyan: matWinCyan, burjStrip: matBurjStrip,
      lamp: matLamp, carHL: matCarHL, redBeacon: matRedL,
      cyanGlow: matCyanGlow, amberGlow: matAmberGlow, magGlow: matMagGlow,
      shopfront: matShopfront,
      facades: [matGlass1, matGlassTeal, matGlassGold, matTitanium, matSandB]
    };

    // Strict tiny pool of shared geometries (keeps total GEOS super low!)
    const geoUnitBox  = new THREE.BoxGeometry(1, 1, 1);
    const geoUnitCyl  = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
    const geoHexCyl   = new THREE.CylinderGeometry(0.5, 0.5, 1, 6);
    const geoUnitCone = new THREE.ConeGeometry(0.5, 1, 6);
    const geoLampOrb  = new THREE.SphereGeometry(0.36, 5, 5);
    const geoPalmT    = world.geoPalmSeg || new THREE.CylinderGeometry(0.18, 0.26, 2.8, 6);
    const geoPalmF    = world.geoPalmFrond || new THREE.BoxGeometry(0.62, 0.06, 3.6);
    const geoAcaC     = world.geoAcaciaCanopy || new THREE.CylinderGeometry(3.8, 2.2, 0.95, 8);

    const _dm = new THREE.Object3D();
    const makeBatcher = () => {
      const map = new Map();
      return {
        push(key, geo, mat, px, py, pz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, order = "XYZ") {
          let bk = map.get(key);
          if (!bk) { bk = { geo, mat, mats: [] }; map.set(key, bk); }
          _dm.position.set(px, py, pz);
          _dm.rotation.order = order;
          _dm.rotation.set(rx, ry, rz);
          _dm.scale.set(sx, sy, sz);
          _dm.updateMatrix();
          bk.mats.push(_dm.matrix.clone());
        },
        flush(targetGroup) {
          for (const bk of map.values()) {
            const cnt = bk.mats.length;
            if (cnt === 0) continue;
            const im = new THREE.InstancedMesh(bk.geo, bk.mat, cnt);
            for (let i = 0; i < cnt; i++) im.setMatrixAt(i, bk.mats[i]);
            im.instanceMatrix.needsUpdate = true;
            im.frustumCulled = false;
            targetGroup.add(im);
          }
        }
      };
    };

    const addPalm = (b, px, pz, sc = 1.0, rot = 0, pyOff = 0) => {
      b.push("c_palm_t", geoPalmT, world.matPalmTrunk, px, pyOff + 2.8 * sc, pz, 0, rot, 0.06, 0.9 * sc, 2.0 * sc, 0.9 * sc);
      for (let f = 0; f < 4; f++) {
        const fa = rot + (f / 4) * Math.PI * 2;
        b.push("c_palm_f", geoPalmF, world.matPalmLeaf, px + Math.sin(fa) * 1.4 * sc, pyOff + 5.5 * sc, pz + Math.cos(fa) * 1.4 * sc, 0.34, fa, 0, sc, sc, sc);
      }
    };
    const addAcacia = (b, px, pz, sc = 1.0) => {
      b.push("c_aca_t", geoPalmT, world.matAcaciaBark, px, 1.85 * sc, pz, 0, 0, 0, 1.15 * sc, 1.35 * sc, 1.15 * sc);
      b.push("c_aca_c", geoAcaC, world.matAcaciaLeaf, px, 3.85 * sc, pz, 0, 0, 0, sc, sc, sc);
    };

    // Real Built-In Hero Showroom Car (streamed ONLY inside <130m interior group for ZERO highway FPS cost!)
    const spawnBuiltInCar = (targetGrp, vid, paintHex, lx, ly, lz, rotY) => {
      if (!KK.VehicleBuilder || !KK.VehicleBuilder.buildVehicle || !KK.VEHICLES || !KK.VEHICLES[vid]) return null;
      try {
        const res = KK.VehicleBuilder.buildVehicle(vid, { paintColor: paintHex, upgrades: {} }, false, true);
        if (!res || !res.root) return null;
        const spec = KK.VEHICLES[vid];
        const yFix = (spec && spec.wheelRadius) ? spec.wheelRadius : 0.42;
        res.root.position.set(lx, ly + yFix, lz);
        res.root.rotation.y = rotY;
        res.root.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
        targetGrp.add(res.root);
        return res.root;
      } catch (e) { return null; }
    };

    // Real Built-In Human Avatar NPC (streamed ONLY inside <130m interior group!)
    const spawnBuiltInNPC = (targetGrp, name, shirtHex, lx, ly, lz, rotY) => {
      if (!KK.VehicleBuilder || !KK.VehicleBuilder.buildHumanAvatar) return null;
      try {
        const av = KK.VehicleBuilder.buildHumanAvatar(name, shirtHex, null, { hideTag: true, isNpc: true });
        av.position.set(lx, ly, lz);
        av.rotation.y = rotY;
        av.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
        targetGrp.add(av);
        return av;
      } catch (e) { return null; }
    };

    const buildBatchedCurvedRamp = (batcher, ptsLocal, halfW, matDeck, matGuard, matGlow, pillarEvery = 3) => {
      const worldPts = [];
      for (let i = 0; i < ptsLocal.length; i++) {
        worldPts.push({ x: zc.cx + ptsLocal[i].lx, z: zc.cz + ptsLocal[i].lz, y: baseY + ptsLocal[i].ly });
      }
      world.registerSurfaceDeck({
        kind: "curve", pts: worldPts, halfW, surface: "race_tarmac", thickness: 0.72
      });
      for (let i = 0; i < ptsLocal.length - 1; i++) {
        const a = ptsLocal[i], b = ptsLocal[i + 1];
        const dx = b.lx - a.lx, dz = b.lz - a.lz, dy = b.ly - a.ly;
        const hLen = Math.hypot(dx, dz), segLen = Math.hypot(hLen, dy) + 0.55;
        const yaw = Math.atan2(dx, dz), pitch = -Math.atan2(dy, hLen);
        const mx = (a.lx + b.lx) * 0.5, my = (a.ly + b.ly) * 0.5, mz = (a.lz + b.lz) * 0.5;
        const nx = Math.cos(yaw), nz = -Math.sin(yaw);
        batcher.push("rmp_dk", geoUnitBox, matDeck, mx, my - 0.36, mz, pitch, yaw, 0, halfW * 2, 0.72, segLen, "YXZ");
        batcher.push("rmp_ln", geoUnitBox, matAmberGlow, mx, my + 0.03, mz, pitch, yaw, 0, 0.32, 0.05, segLen * 0.9, "YXZ");
        for (const side of [-1, 1]) {
          const gx = mx + nx * side * (halfW - 0.2), gz = mz + nz * side * (halfW - 0.2);
          batcher.push("rmp_gr", geoUnitBox, matGuard, gx, my + 0.52, gz, pitch, yaw, 0, 0.45, 1.05, segLen, "YXZ");
          if (matGlow) batcher.push("rmp_gl_" + (matGlow === matCyanGlow ? "c" : "a"), geoUnitBox, matGlow, gx, my + 0.88, gz, pitch, yaw, 0, 0.54, 0.16, segLen, "YXZ");
        }
        if (pillarEvery > 0 && i > 0 && i % pillarEvery === 0 && a.ly > 1.8) {
          const pH = a.ly - 0.4;
          batcher.push("rmp_pr", geoUnitCyl, matParkBeam, a.lx, pH * 0.5, a.lz, 0, 0, 0, 2.0, pH, 2.0);
          world.buildingColliders.push({
            minX: zc.cx + a.lx - 1.1, maxX: zc.cx + a.lx + 1.1, minZ: zc.cz + a.lz - 1.1, maxZ: zc.cz + a.lz + 1.1,
            yMin: baseY - 1, yMax: baseY + pH, label: "Ramp Support Pier"
          });
        }
      }
    };

    const buildFlatDeck = (batcher, key, lx, lz, yOff, sizeX, sizeZ, thickness, mat, rotY = 0, surface = "race_tarmac", noCeiling = false) => {
      batcher.push(key, geoUnitBox, mat, lx, yOff - thickness * 0.5, lz, 0, rotY, 0, sizeX, thickness, sizeZ);
      world.registerSurfaceDeck({
        kind: "flat", cx: zc.cx + lx, cz: zc.cz + lz,
        halfX: sizeX * 0.5, halfZ: sizeZ * 0.5, rotY,
        y: baseY + yOff, thickness, surface, noCeiling
      });
    };

    const buildLinearRamp = (batcher, key, lx, lz, lenX, widthZ, rotY, yStart, yEnd, mat, surface = "race_tarmac", thickness = 0.55) => {
      const dy = yEnd - yStart;
      const diag = Math.hypot(lenX, dy) + 0.25;
      const pitchZ = Math.atan2(dy, lenX);
      batcher.push(key, geoUnitBox, mat, lx, (yStart + yEnd) * 0.5 - thickness * 0.5, lz, 0, rotY, pitchZ, diag, thickness, widthZ, "YXZ");
      world.registerSurfaceDeck({
        kind: "ramp", cx: zc.cx + lx, cz: zc.cz + lz,
        halfLen: lenX * 0.5, halfW: widthZ * 0.5, rotY,
        yStart: baseY + yStart, yEnd: baseY + yEnd, smoothStep: false,
        thickness, surface
      });
    };

    // ========================================================================
    // DISTRICT 1: DOWNTOWN CORE — 828m BURJ MAHIBA + FOUNTAIN LAGOON
    // ========================================================================
    const dDowntown = makeDistrict("downtown_core", 0, 0, 900);
    const bDowntown = makeBatcher();
    const burjH = zc.burjHeight || 828;

    bDowntown.push("pl_gr", geoUnitCyl, matGrassPk, 0, 0.27, 0, 0, 0, 0, 200, 0.55, 200);
    bDowntown.push("pl_wt", geoUnitCyl, ftnWaterMat, 0, 0.72, 0, 0, 0, 0, 162, 0.35, 162);
    const ftnSpray = new THREE.Mesh(new THREE.TorusGeometry(64, 0.42, 5, 28), matCyanGlow);
    ftnSpray.rotation.x = Math.PI * 0.5; ftnSpray.position.y = 3.0; dDowntown.add(ftnSpray);
    world.cityFountainGlow = { waterMat: ftnWaterMat, spray: ftnSpray };

    for (let ji = 0; ji < 10; ji++) {
      const ja = (ji / 10) * Math.PI * 2;
      const jet = new THREE.Mesh(geoUnitCyl, matCyanGlow);
      jet.position.set(Math.cos(ja) * 66, 1.0, Math.sin(ja) * 66);
      dDowntown.add(jet);
      world.cityFountainJets.push({ mesh: jet, phase: ji * 0.62, baseH: 15 + (ji % 3) * 7 });
    }

    // BURJ MAHIBA (828m — fully batched into bDowntown!)
    bDowntown.push("bj_ti", geoHexCyl, matTitanium, 0, 7, 0, 0, 0, 0, 96, 14, 96);
    bDowntown.push("bj_g1", geoHexCyl, matGlass1, 0, 23, 0, 0, 0, 0, 80, 18, 80);
    for (const [y0, h, r, k, m] of [
      [32, 155, 38, "bj_g1", matGlass1], [187, 150, 31, "bj_gt", matGlassTeal],
      [337, 140, 24, "bj_g1", matGlass1], [477, 118, 18, "bj_gt", matGlassTeal],
      [595, 65, 12, "bj_ti", matTitanium], [660, 45, 8, "bj_gg", matGlassGold]
    ]) bDowntown.push(k, geoHexCyl, m, 0, y0 + h * 0.5, 0, 0, 0, 0, r, h, r);
    for (let w = 0; w < 3; w++) {
      const wAng = (w / 3) * Math.PI * 2 + Math.PI / 6;
      const cw = Math.cos(wAng), sw = Math.sin(wAng);
      for (let ti = 0; ti < 7; ti++) {
        const y0 = [24, 120, 222, 320, 412, 492, 556][ti];
        const h  = [118, 122, 118, 110, 98, 82, 62][ti] + w * (22 - ti * 2);
        const rad = [25, 20.5, 16.5, 13, 9.8, 7, 4.8][ti];
        const width = [16.5, 14.2, 12, 9.8, 7.8, 6, 4.4][ti];
        const len = [25.5, 21.5, 18, 14.6, 11.4, 8.6, 6.2][ti];
        const wx = sw * rad, wz = cw * rad;
        bDowntown.push(ti % 2 === 0 ? "bj_g1b" : "bj_gtb", geoUnitBox, ti % 2 === 0 ? matGlass1 : matGlassTeal, wx, y0 + h * 0.5, wz, 0, wAng, 0, width, h, len);
        const ledR = rad + len * 0.5 + 0.9;
        bDowntown.push("bj_led", geoUnitBox, matBurjStrip, sw * ledR, y0 + h * 0.5, cw * ledR, 0, wAng, 0, 1.15, h, 0.75);
        bDowntown.push("bj_cap", geoUnitBox, matAmberGlow, wx, y0 + h + 0.5, wz, 0, wAng, 0, width + 0.8, 1.3, len + 0.8);
      }
    }
    const spireLen = Math.max(80, burjH - 705);
    bDowntown.push("bj_sp", geoUnitCyl, matTitanium, 0, 705 + spireLen * 0.5, 0, 0, 0, 0, 3.2, spireLen, 3.2);
    const beaconTop = new THREE.Mesh(geoLampOrb, matRedL);
    beaconTop.scale.set(11, 11, 11); beaconTop.position.y = burjH; dDowntown.add(beaconTop);
    world.burjBeacons.push(beaconTop);

    world.buildingColliders.push({
      minX: zc.cx - 50, maxX: zc.cx + 50, minZ: zc.cz - 50, maxZ: zc.cz + 50,
      yMin: baseY - 2, yMax: baseY + burjH, label: "Burj Mahiba (828m)"
    });
    // Solid collider around the 162m Fountain Lagoon rim so vehicles and pedestrians cannot enter the basin
    world.buildingColliders.push({
      minX: zc.cx - 81, maxX: zc.cx + 81, minZ: zc.cz - 81, maxZ: zc.cz + 81,
      yMin: baseY - 2, yMax: baseY + 12, label: "Burj Mahiba Fountain Lagoon"
    });
    for (let bi = 0; bi < 18; bi++) {
      const ba = (bi / 18) * Math.PI * 2;
      if (bi % 2 === 0) addPalm(bDowntown, Math.cos(ba) * 90, Math.sin(ba) * 90, 1.35, ba);
      else addAcacia(bDowntown, Math.cos(ba) * 90, Math.sin(ba) * 90, 1.05);
    }

    // ========================================================================
    // FLAGSHIP HUB: DARK-CONCRETE 4-LEVEL PARKING GARAGE (+345, +92)
    //   -> GLASS SKYBRIDGES -> HIGH-DETAIL 2-STORY GRAND MAHIBA MALL (+390, +214)
    // ========================================================================
    const dMallHub = makeDistrict("grand_mall_hub", 370, 160, 560);
    const iMallHub = makeInterior("grand_mall_interior", 390, 200, 165);
    const iMallHero = makeInterior("grand_mall_hero_props", 390, 200, 125); // Supercars & NPCs strictly <125m!
    const bMallExt = makeBatcher();
    const bMallInt = makeBatcher();

    // --- A. REALISTIC DARK-CONCRETE 4-LEVEL PARKING GARAGE (lx=+345, lz=+92, 110m x 68m) ---
    {
      const px = 345, pz = 92, pW = 110, pD = 68, flH = 5.5;
      const levels = [0.0, flH, flH * 2, flH * 3];

      // Dark weathered garage concrete slabs for P1, P2, P3
      for (let li = 1; li <= 3; li++) {
        const ly = levels[li];
        const matF = li === 3 ? matAsphalt : matParkDeck;
        buildFlatDeck(bMallExt, li === 3 ? "pk_rf" : "pk_fl", px - 22, pz, ly, 66, pD, 0.65, matF, 0, "race_tarmac", li === 3);
        if (li === 1 || li === 3) {
          buildFlatDeck(bMallExt, li === 3 ? "pk_rf" : "pk_fl", px + 33, pz - 10, ly, 44, 48, 0.65, matF, 0, "race_tarmac", li === 3);
        } else {
          buildFlatDeck(bMallExt, "pk_fl", px + 33, pz + 10, ly, 44, 48, 0.65, matF, 0, "race_tarmac", false);
        }
        // Dark concrete safety parapets & exterior structural fascia
        bMallExt.push("pk_bm", geoUnitBox, matParkBeam, px, ly + 0.55, pz - pD * 0.5 + 0.3, 0, 0, 0, pW, 1.15, 0.6);
        bMallExt.push("pk_bm", geoUnitBox, matParkBeam, px + pW * 0.5 - 0.3, ly + 0.55, pz, 0, 0, 0, 0.6, 1.15, pD);
        if (li === 1 || li === 2) {
          bMallExt.push("pk_bm", geoUnitBox, matParkBeam, px - 36, ly + 0.55, pz + pD * 0.5 - 0.3, 0, 0, 0, 38, 1.15, 0.6);
          bMallExt.push("pk_bm", geoUnitBox, matParkBeam, px + 36, ly + 0.55, pz + pD * 0.5 - 0.3, 0, 0, 0, 38, 1.15, 0.6);
        } else {
          bMallExt.push("pk_bm", geoUnitBox, matParkBeam, px, ly + 0.55, pz + pD * 0.5 - 0.3, 0, 0, 0, pW, 1.15, 0.6);
        }
        bMallExt.push(li === 1 ? "pk_gl_c" : (li === 2 ? "pk_gl_a" : "pk_gl_g"), geoUnitBox,
          li === 1 ? matCyanGlow : (li === 2 ? matAmberGlow : matGrnL), px, ly - 0.2, pz - pD * 0.5 - 0.1, 0, 0, 0, pW + 0.5, 0.24, 0.35);
      }

      // 3 Wide Internal Switchback Ramps (G -> P1 -> P2 -> P3)
      buildLinearRamp(bMallExt, "pk_rmp", px + 30, pz + 22, 38, 12.0, Math.PI, 0.0, flH, matAsphalt, "race_tarmac", 0.55);
      buildLinearRamp(bMallExt, "pk_rmp", px + 30, pz - 22, 38, 12.0, Math.PI, flH, flH * 2, matAsphalt, "race_tarmac", 0.55);
      buildLinearRamp(bMallExt, "pk_rmp", px + 30, pz + 22, 38, 12.0, Math.PI, flH * 2, flH * 3, matAsphalt, "race_tarmac", 0.55);

      // HEAVY STRUCTURAL COLUMNS + YELLOW HAZARD BUMPERS + OVERHEAD CEILING SUPPORT BEAMS + LED TUBES!
      for (let li = 0; li < 3; li++) {
        const y0 = levels[li], yMid = y0 + flH * 0.5, yCeil = y0 + flH - 0.85;
        // Heavy Longitudinal & Cross Ceiling Concrete Support Girders!
        for (const czB of [-28, -9, 9, 28]) {
          bMallExt.push("pk_bm", geoUnitBox, matParkBeam, px - 10, yCeil, pz + czB, 0, 0, 0, 90, 0.72, 0.95);
        }
        for (const cxB of [-48, -22, 4, 30, 50]) {
          bMallExt.push("pk_bm", geoUnitBox, matParkBeam, px + cxB, yCeil, pz, 0, 0, 0, 0.95, 0.72, pD - 2);
        }
        // Thick Reinforced Concrete Columns with Yellow Safety Base Bumpers!
        for (const cxOff of [-48, -22, 4, 48]) {
          for (const czOff of [-28, -9, 9, 28]) {
            if (cxOff === 48 && Math.abs(czOff) > 12) continue;
            bMallExt.push("pk_bm", geoUnitBox, matParkBeam, px + cxOff, yMid, pz + czOff, 0, 0, 0, 1.55, flH - 0.5, 1.55);
            bMallExt.push("pk_hz", geoUnitBox, matHazardYel, px + cxOff, y0 + 0.65, pz + czOff, 0, 0, 0, 1.66, 0.95, 1.66);
            world.buildingColliders.push({
              minX: zc.cx + px + cxOff - 0.85, maxX: zc.cx + px + cxOff + 0.85,
              minZ: zc.cz + pz + czOff - 0.85, maxZ: zc.cz + pz + czOff + 0.85,
              yMin: baseY + y0, yMax: baseY + y0 + flH - 0.3, label: "Parking Support Column"
            });
          }
        }
        // Overhead Industrial LED Light Tubes + Painted Stalls + Concrete Wheel-Stops
        for (let sx = -44; sx <= 2; sx += 7.0) {
          bMallInt.push("pk_led", geoUnitBox, matLamp, px + sx + 3.5, y0 + flH - 0.78, pz, 0, 0, 0, 3.6, 0.12, 0.35);
          for (const sz of [-23, 23]) {
            bMallInt.push("pk_ln", geoUnitBox, matWhite, px + sx, y0 + 0.04, pz + sz, 0, 0, 0, 0.14, 0.04, 6.0);
            bMallInt.push("pk_ws", geoUnitBox, matHazardYel, px + sx + 3.5, y0 + 0.14, pz + (sz < 0 ? -25.4 : 25.4), 0, 0, 0, 2.2, 0.22, 0.32);
          }
        }
      }

      // Rooftop Deck Helipad + Stunt Ramp + Signage
      bMallExt.push("pk_hl", geoUnitCyl, matConcDk, px - 26, levels[3] + 0.12, pz, 0, 0, 0, 20, 0.24, 20);
      buildLinearRamp(bMallExt, "pk_st", px + 14, pz - 16, 20, 8.5, Math.PI, levels[3], levels[3] + 4.0, matHazardYel, "race_tarmac", 0.45);
      const pkSign = world._makeLoreSignMesh(34, 8.5, "#0a1524", "#00f0ff", "GRAND MAHIBA MALL PARKING HUB", "4-LEVEL GARAGE • G / P1 / P2 / P3", "EXPRESSWAY DIRECT RAMP • SKYBRIDGE TO MALL");
      pkSign.position.set(px, levels[3] + 5.8, pz - pD * 0.5); dMallHub.add(pkSign);

      // Clean Curved Expressway Off-Ramp (x=175 -> 290, y=5.5m)
      const offRampPts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10, sm = t * t * (3 - 2 * t);
        offRampPts.push({ lx: 175 + t * 116, lz: 16 + sm * 76, ly: sm * flH });
      }
      buildBatchedCurvedRamp(bMallExt, offRampPts, 6.4, matAsphalt, matParkBeam, matCyanGlow, 3);

      // 2 Walkable Glass Skybridges linking Parking (z=126) -> Grand Mahiba Mall Level 2 (z=162, y=8.0m)
      buildLinearRamp(bMallExt, "sb_fl", px - 10, 144, 38, 6.8, -Math.PI * 0.5, flH, 8.0, matMarblePl, "pavement", 0.45);
      buildLinearRamp(bMallExt, "sb_fl", px + 10, 144, 38, 6.8, -Math.PI * 0.5, flH * 2, 8.0, matMarblePl, "pavement", 0.45);
      for (const [bxOff, yA, yB] of [[-10, flH, 8.0], [10, flH * 2, 8.0]]) {
        const dy = yB - yA, bLen = Math.hypot(38, dy), pitch = -Math.atan2(dy, 38), yMid = (yA + yB) * 0.5;
        bMallExt.push("sb_rf", geoUnitBox, matTitanium, px + bxOff, yMid + 3.3, 144, pitch, 0, 0, 7.0, 0.28, bLen);
        bMallExt.push("sb_gl", geoUnitBox, matGlassRail, px + bxOff - 3.3, yMid + 1.6, 144, pitch, 0, 0, 0.18, 3.2, bLen);
        bMallExt.push("sb_gl", geoUnitBox, matGlassRail, px + bxOff + 3.3, yMid + 1.6, 144, pitch, 0, 0, 0.18, 3.2, bLen);
      }
    }

    // --- B. HIGH-DETAIL 2-STORY ENTERABLE GRAND MAHIBA MALL (lx=+390, lz=+214, 140m x 104m) ---
    {
      const mx = 390, mz = 214, mW = 140, mD = 104, mezzY = 8.0, roofY = 23.0;

      const mFloor = new THREE.Mesh(new THREE.BoxGeometry(mW, 0.35, mD), matMarble);
      mFloor.position.set(mx, 0.18, mz); dMallHub.add(mFloor);

      // Visual-only Skylight Roof Slab (NOT a driveable SurfaceDeck so cars driving inside NEVER snap to roof!)
      bMallExt.push("ml_rf", geoUnitBox, matSandB, mx, roofY - 0.65, mz, 0, 0, 0, mW, 1.3, mD);
      for (let ax = -54; ax <= 54; ax += 18) {
        bMallInt.push("ml_arch", geoUnitBox, matTitanium, mx + ax, roofY - 1.1, mz, 0, 0, 0, 1.2, 0.9, mD - 6);
        bMallInt.push("ml_clt", geoUnitBox, matLamp, mx + ax, roofY - 1.6, mz, 0, 0, 0, 0.55, 0.16, mD - 12);
      }

      const addWall = (wx, wy, wz, sx, sy, sz, matKey = "ml_wl", mat = matSandB) => {
        bMallExt.push(matKey, geoUnitBox, mat, mx + wx, wy, mz + wz, 0, 0, 0, sx, sy, sz);
        world.buildingColliders.push({
          minX: zc.cx + mx + wx - sx * 0.5, maxX: zc.cx + mx + wx + sx * 0.5,
          minZ: zc.cz + mz + wz - sz * 0.5, maxZ: zc.cz + mz + wz + sz * 0.5,
          yMin: baseY + wy - sy * 0.5, yMax: baseY + wy + sy * 0.5, label: "Grand Mahiba Mall Wall"
        });
      };
      addWall(-66, 11.5, -mD * 0.5 + 0.9, 8, 23, 1.8);
      addWall( 21, 11.5, -mD * 0.5 + 0.9, 98, 23, 1.8);
      addWall(-45,  3.8, -mD * 0.5 + 0.9, 34, 7.6, 1.8);
      addWall(-45, 17.8, -mD * 0.5 + 0.9, 34, 10.4, 1.8, "ml_glw", matGlassTeal);
      addWall(-39.5, 11.5, mD * 0.5 - 0.9, 61, 23, 1.8);
      addWall( 39.5, 11.5, mD * 0.5 - 0.9, 61, 23, 1.8);
      addWall(    0, 15.5, mD * 0.5 - 0.9, 18, 15, 1.8, "ml_glw", matGlassTeal);
      for (const sx of [-1, 1]) {
        addWall(sx * (mW * 0.5 - 0.9), 11.5, -30.5, 1.8, 23, 43);
        addWall(sx * (mW * 0.5 - 0.9), 11.5,  30.5, 1.8, 23, 43);
        addWall(sx * (mW * 0.5 - 0.9), 15.5,     0, 1.8, 15, 18, "ml_glw", matGlassTeal);
        bMallExt.push("ml_ar", geoUnitBox, matAmberGlow, mx + sx * (mW * 0.5), 8.2, mz, 0, 0, 0, 2.4, 0.8, 19.0);
      }
      bMallExt.push("ml_ar", geoUnitBox, matAmberGlow, mx, 8.2, mz + mD * 0.5, 0, 0, 0, 19.0, 0.8, 2.4);

      // VIP Valet Drop-Off Canopy
      bMallExt.push("ml_vt", geoUnitBox, matTitanium, mx - mW * 0.5 - 9, 6.8, mz, 0, 0, 0, 18, 0.9, 30);
      bMallExt.push("ml_ar", geoUnitBox, matAmberGlow, mx - mW * 0.5 - 9, 7.2, mz, 0, 0, 0, 18.4, 0.25, 30.4);
      for (const vz of [-12, 12]) bMallExt.push("ml_vp", geoUnitCyl, matGoldSand, mx - mW * 0.5 - 16, 3.4, mz + vz, 0, 0, 0, 1.1, 6.8, 1.1);

      const mallSign = world._makeLoreSignMesh(54, 15, "#0b1624", "#ffd166", "ZOLOTOY LUXURY GRAND GALLERIA", "THE GRAND MAHIBA MALL", "2-STORY ATRIUM • AQUARIUM • EXOTIC SHOWROOM • SKYBRIDGE PARKING");
      mallSign.position.set(mx, roofY + 12, mz - mD * 0.5 + 3); dMallHub.add(mallSign);

      // LEVEL 2 WALKABLE MEZZANINE RING (y = 8.0m)
      // North: z = mz - 39 (span z: -51..-27), South: z = mz + 39 (span z: +27..+51)
      // West: x = mx - 56 (span x: -69..-43), East: x = mx + 56 (span x: +43..+69)
      buildFlatDeck(bMallExt, "ml_mz", mx, mz - 39, mezzY, mW - 4, 24, 0.72, matMarblePl, 0, "pavement");
      buildFlatDeck(bMallExt, "ml_mz", mx, mz + 39, mezzY, mW - 4, 24, 0.72, matMarblePl, 0, "pavement");
      buildFlatDeck(bMallExt, "ml_mz", mx - 56, mz, mezzY, 26, 54, 0.72, matMarblePl, 0, "pavement");
      buildFlatDeck(bMallExt, "ml_mz", mx + 56, mz, mezzY, 26, 54, 0.72, matMarblePl, 0, "pavement");

      // Grand Gold-Capital Atrium Columns + Glass Balustrades (with CLEAN OPENINGS at Escalator Landings!)
      for (const cxC of [-42, -16, 16, 42]) {
        for (const czC of [-27, 27]) {
          bMallInt.push("ml_col", geoUnitCyl, matMarblePl, mx + cxC, 11.2, mz + czC, 0, 0, 0, 1.5, 22.0, 1.5);
          bMallInt.push("ml_cap", geoUnitCyl, matGoldSand, mx + cxC, 0.75, mz + czC, 0, 0, 0, 2.2, 1.2, 2.2);
          bMallInt.push("ml_cap", geoUnitCyl, matGoldSand, mx + cxC, mezzY + 0.4, mz + czC, 0, 0, 0, 2.1, 0.9, 2.1);
        }
      }
      for (const rz of [-27, 27]) bMallInt.push("ml_grl", geoUnitBox, matGlassRail, mx, mezzY + 0.6, mz + rz, 0, 0, 0, 86, 1.15, 0.16);
      // West Glass Rail split around West Escalator Landing (z: -15..-9)
      bMallInt.push("ml_grl", geoUnitBox, matGlassRail, mx - 43, mezzY + 0.6, mz - 21, 0, 0, 0, 0.16, 1.15, 12);
      bMallInt.push("ml_grl", geoUnitBox, matGlassRail, mx - 43, mezzY + 0.6, mz + 9,  0, 0, 0, 0.16, 1.15, 36);
      // East Glass Rail split around East Escalator Landing (z: +9..+15)
      bMallInt.push("ml_grl", geoUnitBox, matGlassRail, mx + 43, mezzY + 0.6, mz + 21, 0, 0, 0, 0.16, 1.15, 12);
      bMallInt.push("ml_grl", geoUnitBox, matGlassRail, mx + 43, mezzY + 0.6, mz - 9,  0, 0, 0, 0.16, 1.15, 36);

      // 2 FLUSH-ALIGNED STEPPED ESCALATORS LANDING DIRECTLY ONTO WEST & EAST MEZZANINES (x = ±43, y = 8.0m!)
      // West Escalator: Ground (x = -19, y=0.2) -> rises WEST -> lands flush on West Mezzanine (x = -43, y=8.0) at z = -12!
      // East Escalator: Ground (x = +19, y=0.2) -> rises EAST -> lands flush on East Mezzanine (x = +43, y=8.0) at z = +12!
      for (const [ex, ez, erot] of [[-31, -12, Math.PI], [31, 12, 0]]) {
        buildLinearRamp(bMallExt, "esc_tr", mx + ex, mz + ez, 24, 5.2, erot, 0.2, mezzY, matDark, "pavement", 0.5);
        for (let st = 0; st < 16; st++) {
          const u = (st + 0.5) / 16;
          const sx = (erot === 0 ? (-12 + u * 24) : (12 - u * 24));
          bMallInt.push("esc_st", geoUnitBox, matTitanium, mx + ex + sx, 0.25 + u * (mezzY - 0.2), mz + ez, 0, 0, 0, 1.4, 0.18, 4.8);
        }
        const pitch = Math.atan2(mezzY - 0.2, 24) * (erot === 0 ? 1 : -1);
        for (const side of [-2.65, 2.65]) {
          bMallInt.push("esc_gl", geoUnitBox, matGlassRail, mx + ex, (0.2 + mezzY) * 0.5 + 0.65, mz + ez + side, 0, 0, pitch, 25.2, 1.15, 0.16);
          bMallInt.push("esc_hr", geoUnitBox, matCyanGlow, mx + ex, (0.2 + mezzY) * 0.5 + 1.25, mz + ez + side, 0, 0, pitch, 25.4, 0.14, 0.24);
        }
      }

      // MULTI-TIERED CENTRAL FOUNTAIN + PALM PLANTERS + WOOD BENCHES
      bMallInt.push("ml_fn1", geoUnitCyl, matGoldSand, mx, 0.55, mz, 0, 0, 0, 18, 0.9, 18);
      bMallInt.push("ml_fnw", geoUnitCyl, ftnWaterMat, mx, 0.72, mz, 0, 0, 0, 16.2, 0.65, 16.2);
      bMallInt.push("ml_fn2", geoUnitCyl, matGoldSand, mx, 1.55, mz, 0, 0, 0, 9, 1.1, 9);
      bMallInt.push("ml_fns", geoUnitCyl, matGlassGold, mx, 4.2, mz, 0, 0, 0, 2.0, 5.2, 2.0);
      for (let bi = 0; bi < 6; bi++) {
        const ba = (bi / 6) * Math.PI * 2 + 0.5;
        const bx = mx + Math.cos(ba) * 13.5, bz = mz + Math.sin(ba) * 13.5;
        if (bi % 2 === 0) addPalm(bMallInt, bx, bz, 0.9, ba, 0.4);
        else bMallInt.push("ml_bn", geoUnitBox, matWood, bx, 0.65, bz, 0, -ba, 0, 1.2, 0.55, 3.6);
      }

      // GIANT DUBAI REEF AQUARIUM WALL (North-East Ground Atrium)
      bMallInt.push("aq_tk", geoUnitBox, matAquaWater, mx + 26, 3.8, mz - 42, 0, 0, 0, 36, 6.8, 5.2);
      bMallInt.push("aq_fr", geoUnitBox, matTitanium, mx + 26, 3.8, mz - 45, 0, 0, 0, 37, 7.2, 0.5);
      for (let cr = 0; cr < 5; cr++) {
        bMallInt.push("aq_rk", geoHexCyl, matTerra, mx + 14 + cr * 6.0, 1.2 + (cr % 2) * 0.6, mz - 42, 0, cr, 0, 2.6, 2.2 + (cr % 3), 2.6);
      }
      const aqSign = world._makeLoreSignMesh(18, 2.2, "#061b29", "#00f0ff", "ZOLOTOY GRAND AQUARIUM", "SAVANNA REEF & SHARK TUNNEL", "");
      aqSign.position.set(mx + 26, 7.6, mz - 38.8); iMallHub.add(aqSign);
      for (let fi = 0; fi < 6; fi++) {
        const isShark = fi < 2;
        const fMesh = new THREE.Mesh(geoUnitBox, isShark ? matConc : (fi % 2 === 0 ? matAmberGlow : matCyanGlow));
        fMesh.scale.set(isShark ? 2.8 : 0.75, isShark ? 0.55 : 0.35, isShark ? 0.65 : 0.25);
        fMesh.position.set(mx + 26 + (fi - 3) * 4.0, 2.4 + (fi % 3) * 1.1, mz - 42);
        iMallHub.add(fMesh);
        world.aquariumFish.push({
          mesh: fMesh, cx: mx + 26, cz: mz - 42, rx: 13.5 - (fi % 3) * 2.2,
          yBase: 2.2 + (fi % 3) * 1.1, phase: fi * 1.1, speed: isShark ? 0.55 : 1.05
        });
      }

      // 3 HERO BUILT-IN SUPERCARS ON ROTATING LIT PLINTHS (streamed in iMallHero <125m!)
      const showCars = [
        { vid: "toroferro_v12", col: "#ffd166" },
        { vid: "toroferro_v10", col: "#00f0ff" },
        { vid: "porsche_dakar", col: "#ef4444" }
      ];
      for (let pi = 0; pi < 3; pi++) {
        const plGrp = new THREE.Group();
        plGrp.position.set(mx - 44 + pi * 13.5, 0.35, mz - 32);
        const disk = new THREE.Mesh(geoUnitCyl, matDark);
        disk.scale.set(7.2, 0.36, 7.2); plGrp.add(disk);
        spawnBuiltInCar(plGrp, showCars[pi].vid, showCars[pi].col, 0, 0.18, 0, pi * 0.8);
        iMallHero.add(plGrp);
        world.showroomPlinths.push(plGrp);
      }

      // CAFÉ & LEVEL 2 SKY FOOD COURT TABLES + BOUTIQUES + 2 HERO CLERKS!
      for (let ti = 0; ti < 6; ti++) {
        const tx = mx - 12 + (ti % 3) * 6.5, tz = mz + 34 + Math.floor(ti / 3) * 6.0;
        bMallInt.push("cf_tb", geoUnitCyl, matWood, tx, 0.95, tz, 0, 0, 0, 1.6, 0.12, 1.6);
        bMallInt.push("cf_lg", geoUnitCyl, matDark, tx, 0.5, tz, 0, 0, 0, 0.18, 0.9, 0.18);
        const tx2 = mx - 46 + (ti % 3) * 7.0, tz2 = mz + 36 + Math.floor(ti / 3) * 6.0;
        bMallInt.push("cf_tb", geoUnitCyl, matMarblePl, tx2, mezzY + 0.95, tz2, 0, 0, 0, 1.8, 0.12, 1.8);
        bMallInt.push("cf_lg", geoUnitCyl, matGoldSand, tx2, mezzY + 0.5, tz2, 0, 0, 0, 0.18, 0.9, 0.18);
      }
      const mallShops = [
        { x: -34, z: -44, y: 0.3,   name: "ZOLOTOY EXOTIC AUTO SHOWROOM", sub: "CUSTOM GARAGE [F]", col: "#00f0ff", type: "garage" },
        { x:  44, z:  44, y: 0.3,   name: "SILVER DIRECTIVE ARMORY", sub: "WEAPONS & ARMOR [F]", col: "#ff5722", type: "armory" },
        { x: -42, z:  44, y: 0.3,   name: "DUBAI GOLD SOUK & WATCHES", sub: "TAX-FREE LUXURY", col: "#ffd166", type: "decor" },
        { x:   0, z:  44, y: 0.3,   name: "OBLAST ESPRESSO & LOUNGE", sub: "HOT COFFEE & PASTRIES", col: "#f59e0b", type: "decor" },
        { x: -34, z:  44, y: mezzY, name: "SKYLINE FOOD COURT (L2)", sub: "PANORAMIC ATRIUM DINING", col: "#4ade80", type: "decor" },
        { x:  34, z:  44, y: mezzY, name: "VIP BURJ OBSERVATORY BAR (L2)", sub: "PRIVATE MEMBERS CLUB", col: "#f472b6", type: "decor" }
      ];
      for (const sh of mallShops) {
        bMallInt.push("sh_bth", geoUnitBox, matShopfront, mx + sh.x, sh.y + 3.0, mz + sh.z, 0, 0, 0, 24, 5.8, 7.2);
        const signDir = sh.z < 0 ? 1 : -1;
        const shSign = world._makeLoreSignMesh(17, 2.4, "#0d1522", sh.col, sh.name, sh.sub, "");
        shSign.position.set(mx + sh.x, sh.y + 6.8, mz + sh.z + signDir * 3.8); iMallHub.add(shSign);
        if (sh.type !== "decor") {
          spawnBuiltInNPC(iMallHero, sh.name, sh.type === "garage" ? 0x0284c7 : 0x991b1b,
            mx + sh.x, sh.y + 0.05, mz + sh.z + signDir * 5.2, sh.z < 0 ? 0 : Math.PI);
          world.mahibaMallShops.push({
            type: sh.type, name: `Grand Mahiba Mall — ${sh.name}`,
            x: zc.cx + mx + sh.x, z: zc.cz + mz + sh.z + signDir * 6.5
          });
        }
      }
    }
    bMallExt.flush(dMallHub);
    bMallInt.flush(iMallHub);

    // ========================================================================
    // DISTRICT 2: FULLY FURNISHED ENTERABLE SKI ZOLOTOY GALLERIA (-390, -214)
    // + DARK-CONCRETE SUPPORTED 2-LEVEL PARKING DECK (-345, -92)!
    // ========================================================================
    const dSkiHub = makeDistrict("ski_galleria_hub", -370, -160, 540);
    const iSkiHub = makeInterior("ski_galleria_interior", -390, -214, 165);
    const iSkiHero = makeInterior("ski_galleria_hero", -390, -214, 120);
    const bSkiExt = makeBatcher();
    const bSkiInt = makeBatcher();
    {
      const gx = -390, gz = -214;
      bSkiExt.push("sk_fl", geoUnitBox, matMarblePl, gx, 0.18, gz, 0, 0, 0, 124, 0.35, 88);
      // Visual-only Roof Slab (NOT a driveable SurfaceDeck so cars entering Ski Galleria NEVER snap to roof!)
      bSkiExt.push("sk_rf", geoUnitBox, matConc, gx, 21.4, gz, 0, 0, 0, 124, 1.2, 88);
      for (const sx of [-35.5, 35.5]) {
        bSkiExt.push("sk_wl", geoUnitBox, matConc, gx + sx, 11, gz + 43.2, 0, 0, 0, 53, 22, 1.6);
        world.buildingColliders.push({
          minX: zc.cx + gx + sx - 26.5, maxX: zc.cx + gx + sx + 26.5,
          minZ: zc.cz + gz + 42.4, maxZ: zc.cz + gz + 44.0, yMin: baseY - 1, yMax: baseY + 23, label: "Ski Galleria Wall"
        });
      }
      bSkiExt.push("sk_wl", geoUnitBox, matConc, gx, 11, gz - 43.2, 0, 0, 0, 124, 22, 1.6);
      world.buildingColliders.push({
        minX: zc.cx + gx - 62, maxX: zc.cx + gx + 62, minZ: zc.cz + gz - 44, maxZ: zc.cz + gz - 42.4,
        yMin: baseY - 1, yMax: baseY + 23, label: "Ski Galleria North Wall"
      });
      for (const sx of [-61.2, 61.2]) {
        bSkiExt.push("sk_wl", geoUnitBox, matConc, gx + sx, 11, gz, 0, 0, 0, 1.6, 22, 88);
        world.buildingColliders.push({
          minX: zc.cx + gx + sx - 0.8, maxX: zc.cx + gx + sx + 0.8, minZ: zc.cz + gz - 44, maxZ: zc.cz + gz + 44,
          yMin: baseY - 1, yMax: baseY + 23, label: "Ski Galleria Side Wall"
        });
      }

      // Walkable/Driveable Indoor Snow Slope + ALPINE CHALET INTERIOR DETAIL!
      buildLinearRamp(bSkiExt, "sk_sn", gx + 10, gz - 14, 76, 36, 0, 0.4, 15.5, matSnow, "snow", 0.65);
      // Snow-covered Indoor Alpine Pine Trees lining the Ski Slope!
      for (let pi = 0; pi < 8; pi++) {
        const u = (pi + 0.5) / 8;
        const pxT = gx - 26 + u * 72, pyT = 0.6 + u * 14.5;
        const pzT = gz + (pi % 2 === 0 ? -34 : 5);
        bSkiInt.push("sk_tr", geoUnitCyl, matWood, pxT, pyT + 1.4, pzT, 0, 0, 0, 0.5, 2.8, 0.5);
        bSkiInt.push("sk_lf", geoUnitCone, matPineLeaf, pxT, pyT + 4.4, pzT, 0, 0, 0, 3.2, 4.8, 3.2);
        bSkiInt.push("sk_lf2", geoUnitCone, matSnow, pxT, pyT + 5.6, pzT, 0, 0, 0, 2.2, 2.6, 2.2);
      }
      // Chairlift Steel Pylons & Glowing Overhead Cable running up the Ski Slope!
      for (let li = 0; li < 4; li++) {
        const u = (li + 0.5) / 4;
        const lxP = gx - 24 + u * 68, lyP = 0.6 + u * 14.2;
        bSkiInt.push("sk_py", geoUnitCyl, matPole, lxP, lyP + 3.2, gz - 14, 0, 0, 0, 0.45, 6.4, 0.45);
        bSkiInt.push("sk_cb", geoUnitBox, matCyanGlow, lxP, lyP + 6.2, gz - 14, 0, 0, 0, 0.4, 0.35, 3.6);
      }
      // Warm Timber Alpine Chalet Lodge + Hot Cocoa Café + Interactive Outfitter on South Concourse!
      bSkiInt.push("sk_ch", geoUnitBox, matWood, gx - 36, 3.5, gz + 28, 0, 0, 0, 34, 6.6, 12);
      bSkiInt.push("sk_cr", geoUnitBox, matSnow, gx - 36, 7.1, gz + 28, 0, 0, 0, 36, 0.8, 14);
      bSkiInt.push("sk_ch", geoUnitBox, matShopfront, gx + 34, 3.2, gz + 28, 0, 0, 0, 32, 6.2, 10);
      // Glass Viewing Barrier & Timber Café Tables along the Snow Slope!
      bSkiInt.push("sk_glv", geoUnitBox, matGlassRail, gx + 10, 1.8, gz + 7, 0, 0, 0, 78, 3.2, 0.18);
      for (let ti = 0; ti < 5; ti++) {
        const tx = gx - 28 + ti * 14, tz = gz + 16;
        bSkiInt.push("sk_tb", geoUnitCyl, matWood, tx, 0.95, tz, 0, 0, 0, 1.8, 0.14, 1.8);
        bSkiInt.push("sk_lg", geoUnitCyl, matDark, tx, 0.5, tz, 0, 0, 0, 0.2, 0.9, 0.2);
      }
      const alpineSign = world._makeLoreSignMesh(22, 2.8, "#1e120a", "#38bdf8", "ALPINE CHALET & SKI OUTFITTER", "GARAGE & WINTER GEAR [F]", "");
      alpineSign.position.set(gx + 34, 7.2, gz + 22.5); iSkiHub.add(alpineSign);
      spawnBuiltInNPC(iSkiHero, "Ski Outfitter", 0x0284c7, gx + 34, 0.35, gz + 21.5, Math.PI);
      world.mahibaMallShops.push({
        type: "garage", name: "Ski Zolotoy — Alpine Chalet Outfitter",
        x: zc.cx + gx + 34, z: zc.cz + gz + 20.0
      });

      // Iconic Slanted Exterior Ski Tube + Signage
      bSkiExt.push("sk_tb", geoUnitBox, matTitanium, gx + 6, 36, gz, 0, 0, 0.28, 84, 18, 28);
      bSkiExt.push("sk_gl", geoUnitBox, matCyanGlow, gx + 6, 44.5, gz, 0, 0, 0.28, 85, 1.6, 29);
      const galSign = world._makeLoreSignMesh(48, 15, "#140d26", "#00f0ff", "ENTERABLE ALPINE DOME & MALL", "SKI ZOLOTOY GALLERIA", "WALK-IN SNOW SLOPE • ALPINE CHALET • PARKING");
      galSign.position.set(gx, 30, gz + 44.6); dSkiHub.add(galSign);

      // ATTACHED DARK-CONCRETE 2-LEVEL PARKING DECK (-345, -92) WITH FULL SUPPORT COLUMNS & BEAMS!
      const spx = -345, spz = -92;
      buildFlatDeck(bSkiExt, "sk_pk", spx, spz, 5.5, 96, 58, 0.65, matParkDeck, 0, "race_tarmac", true);
      buildLinearRamp(bSkiExt, "sk_pr", -285, spz, 28, 10.0, 0, 5.5, 0.0, matAsphalt, "race_tarmac", 0.55);
      // Full Support Columns + Hazard Bumpers + Overhead Structural Girders (ZERO floating deck!)
      for (const cxS of [-42, -16, 10, 38]) {
        bSkiExt.push("sk_bm", geoUnitBox, matParkBeam, spx + cxS, 4.65, spz, 0, 0, 0, 0.9, 0.72, 56);
        for (const czS of [-24, 0, 24]) {
          bSkiExt.push("sk_bm", geoUnitBox, matParkBeam, spx + cxS, 2.55, spz + czS, 0, 0, 0, 1.5, 5.0, 1.5);
          bSkiExt.push("sk_hz", geoUnitBox, matHazardYel, spx + cxS, 0.65, spz + czS, 0, 0, 0, 1.6, 0.95, 1.6);
          world.buildingColliders.push({
            minX: zc.cx + spx + cxS - 0.85, maxX: zc.cx + spx + cxS + 0.85,
            minZ: zc.cz + spz + czS - 0.85, maxZ: zc.cz + spz + czS + 0.85,
            yMin: baseY - 0.5, yMax: baseY + 5.2, label: "Ski Parking Column"
          });
        }
      }
      const skiOffPts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10, sm = t * t * (3 - 2 * t);
        skiOffPts.push({ lx: -175 - t * 122, lz: -16 - sm * 76, ly: sm * 5.5 });
      }
      buildBatchedCurvedRamp(bSkiExt, skiOffPts, 5.8, matAsphalt, matParkBeam, matMagGlow, 3);
    }
    bSkiExt.flush(dSkiHub);
    bSkiInt.flush(iSkiHub);

    // ========================================================================
    // SIGNATURE LANDMARKS (100% ROAD-CLEAR!)
    // ========================================================================
    {
      const sx = -180, sz = 360;
      for (let st = 0; st < 8; st++) {
        const y0 = st * 29, t = st / 7, sailW = 54 * Math.sin(0.35 + t * 2.2) + 14, sailD = 36 - t * 15;
        bDowntown.push(st % 2 === 0 ? "sl_t" : "sl_g", geoUnitBox, st % 2 === 0 ? matTitanium : matGlass1, sx, y0 + 14.5, sz, 0, 0, 0, sailW, 29.2, sailD);
        bDowntown.push("sl_a", geoUnitBox, matAmberGlow, sx, y0 + 28.5, sz, 0, 0, 0, sailW + 0.8, 1.1, sailD + 0.8);
      }
      bDowntown.push("sl_sp", geoUnitBox, matGoldSand, sx, 126, sz - 16, 0, 0, 0, 6.0, 252, 7.0);
      world.buildingColliders.push({
        minX: zc.cx + sx - 34, maxX: zc.cx + sx + 34, minZ: zc.cz + sz - 22, maxZ: zc.cz + sz + 22,
        yMin: baseY - 2, yMax: baseY + 255, label: "Burj Al-Steppe Sail Hotel"
      });
    }
    {
      const tx = 180, tz = -360;
      for (const side of [-26, 26]) {
        bDowntown.push("tw_1", geoUnitBox, matGlass1, tx + side, 97.5, tz, 0, 0, 0, 30, 195, 30);
        bDowntown.push("tw_2", geoUnitBox, matGlassTeal, tx + side, 239, tz, 0, 0, 0, 22, 88, 22);
        bDowntown.push("tw_s", geoUnitBox, matCyanGlow, tx + side, 140, tz, 0, 0, 0, 1.6, 280, 31);
      }
      bDowntown.push("tw_br", geoUnitBox, matTitanium, tx, 175, tz, 0, 0, 0, 50, 10, 15);
      world.buildingColliders.push({
        minX: zc.cx + tx - 42, maxX: zc.cx + tx + 42, minZ: zc.cz + tz - 18, maxZ: zc.cz + tz + 18,
        yMin: baseY - 2, yMax: baseY + 300, label: "Silver Directive Twin Towers"
      });
    }

    // ========================================================================
    // OUTER DISTRICTS (TIGHTER CULL RADII FOR CRISP 60+ FPS!)
    // ========================================================================
    const dMarina = makeDistrict("canal_marina", -320, 755, 520);
    const bMarina = makeBatcher();
    bMarina.push("cn_w", geoUnitBox, matCanalWtr, -320, 0.16, 755, 0, 0, 0, 380, 0.35, 62);
    for (const bz of [720, 790]) {
      bMarina.push("cn_p", geoUnitBox, matGoldSand, -320, 0.28, bz, 0, 0, 0, 388, 0.55, 8.0);
      bMarina.push("cn_g", geoUnitBox, matCyanGlow, -320, 0.60, bz + (bz < 755 ? 3.8 : -3.8), 0, 0, 0, 388, 0.16, 0.45);
    }
    for (const bx of [-420, -220]) {
      buildBatchedCurvedRamp(bMarina, [
        { lx: bx, lz: 708, ly: 0.0 }, { lx: bx, lz: 726, ly: 3.2 },
        { lx: bx, lz: 755, ly: 5.0 }, { lx: bx, lz: 784, ly: 3.2 }, { lx: bx, lz: 802, ly: 0.0 }
      ], 6.5, matAsphalt, matTitanium, matAmberGlow, 0);
    }
    for (let yi = 0; yi < 4; yi++) {
      const yx = -475 + yi * 92;
      if (Math.abs(yx + 420) < 22 || Math.abs(yx + 220) < 22) continue;
      const yz = 740 + (yi % 2) * 30;
      bMarina.push("yt_h", geoUnitBox, matWhite, yx, 1.5, yz, 0, 0, 0, 24, 2.4, 6.2);
      bMarina.push("yt_d", geoUnitBox, matGlassTeal, yx - 1.5, 3.5, yz, 0, 0, 0, 15, 2.0, 4.8);
    }
    bMarina.flush(dMarina);

    const dCrescent = makeDistrict("crescent_arch", -1150, -260, 520);
    const bCres = makeBatcher();
    bCres.push("cr_lg", geoUnitCyl, matCanalWtr, -1150, 0.12, -175, 0, 0, 0, 290, 0.25, 290);
    for (const sx of [-42, 42]) {
      bCres.push("cr_wg", geoUnitBox, matSandB, -1150 + sx, 43, -260, 0, 0, 0, 52, 86, 38);
      world.buildingColliders.push({
        minX: zc.cx - 1150 + sx - 26, maxX: zc.cx - 1150 + sx + 26, minZ: zc.cz - 279, maxZ: zc.cz - 241,
        yMin: baseY - 2, yMax: baseY + 95, label: "Crescent Arch Hotel Wing"
      });
    }
    bCres.push("cr_tp", geoUnitBox, matGlassGold, -1150, 48, -260, 0, 0, 0, 36, 40, 36);
    bCres.push("cr_am", geoUnitBox, matAmberGlow, -1150, 28, -260, 0, 0, 0, 36.5, 1.2, 36.8);
    bCres.flush(dCrescent);

    const dSouk = makeDistrict("old_souk", 1120, -340, 480);
    const bSouk = makeBatcher();
    for (let gx = -2; gx <= 2; gx++) {
      for (let gz = -2; gz <= 2; gz++) {
        if (gx === 0 && gz === 0) continue;
        const bx = 1120 + gx * 46, bz = -340 + gz * 46;
        const h = 11 + ((Math.abs(gx * 7 + gz * 13)) % 4) * 3.5;
        bSouk.push("sk_b", geoUnitBox, matSandPlain, bx, h * 0.5, bz, 0, 0, 0, 26, h, 26);
        if ((gx + gz) % 2 === 0) bSouk.push("sk_wt", geoUnitBox, matGoldSand, bx, h + 3.5, bz, 0, 0, 0, 7.5, 7.0, 7.5);
        world.buildingColliders.push({
          minX: zc.cx + bx - 13, maxX: zc.cx + bx + 13, minZ: zc.cz + bz - 13, maxZ: zc.cz + bz + 13,
          yMin: baseY - 1, yMax: baseY + h + 4, label: "Old Zolotoy Souk"
        });
      }
    }
    bSouk.flush(dSouk);

    const dConstruct = makeDistrict("construction_zone", 1120, 340, 480);
    const bCons = makeBatcher();
    bCons.push("cs_cr", geoUnitBox, matConcDk, 1120, 130, 340, 0, 0, 0, 24, 260, 24);
    for (let fl = 0; fl < 14; fl++) bCons.push("cs_sl", geoUnitBox, matConc, 1120, 12 + fl * 16, 340, 0, 0, 0, 52 - fl * 1.4, 1.4, 52 - fl * 1.4);
    for (const [ox, oz, hC, rotC] of [[-32, -24, 240, 0.4], [34, 26, 295, -1.1]]) {
      bCons.push("cs_cy", geoUnitBox, matCraneYel, 1120 + ox, hC * 0.5, 340 + oz, 0, 0, 0, 4.2, hC, 4.2);
      bCons.push("cs_cy", geoUnitBox, matCraneYel, 1120 + ox + Math.cos(rotC) * 18, hC, 340 + oz + Math.sin(rotC) * 18, 0, -rotC, 0, 74, 3.2, 3.2);
    }
    buildLinearRamp(bCons, "cs_st", 1065, 382, 32, 10, 0.3, 0, 7.5, matCraneYel, "race_tarmac", 0.5);
    world.buildingColliders.push({
      minX: zc.cx + 1094, maxX: zc.cx + 1146, minZ: zc.cz + 314, maxZ: zc.cz + 366,
      yMin: baseY - 2, yMax: baseY + 265, label: "Construction Mega-Tower"
    });
    bCons.flush(dConstruct);

    // ========================================================================
    // ELEVATED DRIVERLESS ZOLOTOY METRO (100% CONNECTED CURVED VIADUCT + T-PIERS + DETAILED 4-CAR TRAIN!)
    // ========================================================================
    const dInfra = makeDistrict("expressway_infra", 0, 0, 1450);
    const bInfra = makeBatcher();
    const getMetroZ = (x) => {
      if (Math.abs(x) >= 220) return -26;
      const u = 0.5 * (1 + Math.cos((x / 220) * Math.PI)); // Smooth C1 bell curve from z=-26 around Burj North rim z=-132!
      return -26 - u * 106;
    };
    world._getMetroZ = getMetroZ;
    {
      const mY = 11.5;
      const segsM = 88;
      const xMinM = -1320, xMaxM = 1320;
      const stepX = (xMaxM - xMinM) / segsM;
      for (let i = 0; i < segsM; i++) {
        const x0 = xMinM + i * stepX, x1 = x0 + stepX;
        const z0 = getMetroZ(x0), z1 = getMetroZ(x1);
        const dx = x1 - x0, dz = z1 - z0;
        const segLen = Math.hypot(dx, dz) + 0.65;
        const yaw = Math.atan2(dx, dz);
        const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
        const nx = Math.cos(yaw), nz = -Math.sin(yaw);
        // Continuous concrete box-girder viaduct + side parapets + twin steel rails + cyan accent strip
        bInfra.push("mt_dk", geoUnitBox, matParkBeam, mx, mY - 0.85, mz, 0, yaw, 0, 9.2, 1.7, segLen);
        bInfra.push("mt_pr", geoUnitBox, matConc, mx + nx * 4.4, mY + 0.45, mz + nz * 4.4, 0, yaw, 0, 0.55, 1.1, segLen);
        bInfra.push("mt_pr", geoUnitBox, matConc, mx - nx * 4.4, mY + 0.45, mz - nz * 4.4, 0, yaw, 0, 0.55, 1.1, segLen);
        bInfra.push("mt_gl", geoUnitBox, matCyanGlow, mx + nx * 4.68, mY + 0.35, mz + nz * 4.68, 0, yaw, 0, 0.16, 0.24, segLen);
        bInfra.push("mt_rl", geoUnitBox, matRail, mx + nx * 1.1, mY + 0.08, mz + nz * 1.1, 0, yaw, 0, 0.22, 0.16, segLen);
        bInfra.push("mt_rl", geoUnitBox, matRail, mx - nx * 1.1, mY + 0.08, mz - nz * 1.1, 0, yaw, 0, 0.22, 0.16, segLen);
        // Grounded T-shaped concrete support piers every 2 segments (~60m), avoiding road intersections!
        if (i % 2 === 0 && Math.abs(Math.abs(mx) - R) > 42 && Math.abs(Math.abs(mx) - midR) > 42 && Math.abs(mx) > 22) {
          bInfra.push("mt_pr", geoUnitBox, matParkBeam, mx, (mY - 1.7) * 0.5, mz, 0, yaw, 0, 2.4, mY - 1.7, 2.4);
          bInfra.push("mt_cp", geoUnitBox, matConcDk, mx, mY - 1.9, mz, 0, yaw, 0, 8.6, 1.0, 2.8);
          world.buildingColliders.push({
            minX: zc.cx + mx - 1.3, maxX: zc.cx + mx + 1.3, minZ: zc.cz + mz - 1.3, maxZ: zc.cz + mz + 1.3,
            yMin: baseY - 1, yMax: baseY + mY, label: "Metro Viaduct Pillar"
          });
        }
      }
      // 3 Grounded Dubai-Style Futuristic Shell Metro Stations (with grounded support legs!)
      for (const stX of [-780, 345, 1080]) {
        const stZ = getMetroZ(stX);
        bInfra.push("mt_st", geoUnitBox, matGlassGold, stX, mY + 4.4, stZ, 0, 0, 0, 68, 7.6, 16.5);
        bInfra.push("mt_rf", geoUnitBox, matTitanium, stX, mY + 8.5, stZ, 0, 0, 0, 70, 0.8, 17.5);
        bInfra.push("mt_gl", geoUnitBox, matCyanGlow, stX, mY + 0.3, stZ, 0, 0, 0, 68.4, 0.45, 16.8);
        // Grounded station concourse support columns (ZERO floating stations!)
        for (const sx of [-26, 0, 26]) {
          for (const sz of [-6.5, 6.5]) {
            bInfra.push("mt_pr", geoUnitCyl, matParkBeam, stX + sx, (mY - 0.5) * 0.5, stZ + sz, 0, 0, 0, 1.8, mY - 0.5, 1.8);
          }
        }
      }

      // DETAILED 4-CAR AERODYNAMIC DRIVERLESS DUBAI METRO TRAIN (Articulated per-car along curve!)
      const metroCars = [];
      const metroBellows = [];
      for (let c = 0; c < 4; c++) {
        const cg = new THREE.Group();
        const isFront = (c === 0), isRear = (c === 3);
        const body = new THREE.Mesh(geoUnitBox, matTitanium);
        body.scale.set(14.0, 3.1, 3.2); body.position.set(0, 2.05, 0); cg.add(body);
        // Dark underbody bogie skirt
        const skirt = new THREE.Mesh(geoUnitBox, matConcDk);
        skirt.scale.set(13.6, 0.65, 2.9); skirt.position.set(0, 0.48, 0); cg.add(skirt);
        // Panoramic tinted dark ribbon windows + glowing interior cyan band
        const win = new THREE.Mesh(geoUnitBox, matDark);
        win.scale.set(12.8, 1.15, 3.28); win.position.set(0, 2.45, 0); cg.add(win);
        const winGl = new THREE.Mesh(geoUnitBox, matWinCyan);
        winGl.scale.set(12.0, 0.72, 3.31); winGl.position.set(0, 2.45, 0); cg.add(winGl);
        // Sleek Dubai Gold/Cyan livery stripe & Roof AC HVAC pod
        const stripe = new THREE.Mesh(geoUnitBox, matGoldSand);
        stripe.scale.set(14.1, 0.28, 3.28); stripe.position.set(0, 1.45, 0); cg.add(stripe);
        const hvac = new THREE.Mesh(geoUnitBox, matConc);
        hvac.scale.set(6.5, 0.45, 2.1); hvac.position.set(0, 3.78, 0); cg.add(hvac);
        // Aerodynamic sloped nose cones & glowing LED headlights/taillights on Lead & Rear cars!
        if (isFront || isRear) {
          const dirX = isFront ? 1 : -1;
          const nose = new THREE.Mesh(geoUnitBox, matTitanium);
          nose.scale.set(2.4, 2.4, 3.0); nose.position.set(dirX * 7.6, 1.7, 0); nose.rotation.z = -dirX * 0.32; cg.add(nose);
          const ws = new THREE.Mesh(geoUnitBox, matDark);
          ws.scale.set(1.5, 1.25, 2.75); ws.position.set(dirX * 7.8, 2.35, 0); ws.rotation.z = -dirX * 0.42; cg.add(ws);
          const lamp = new THREE.Mesh(geoUnitBox, isFront ? matCarHL : matRedL);
          lamp.scale.set(0.25, 0.35, 2.3); lamp.position.set(dirX * 8.75, 1.15, 0); cg.add(lamp);
        }
        grp.add(cg);
        metroCars.push(cg);
        if (c < 3) {
          const bl = new THREE.Mesh(geoUnitBox, matDark);
          bl.scale.set(1.7, 2.7, 2.5);
          grp.add(bl);
          metroBellows.push(bl);
        }
      }
      world.metroState = {
        cars: metroCars, bellows: metroBellows,
        x: -600, dir: 1, speed: 44.0, minX: -1240, maxX: 1240, y: mY
      };
    }

    world.cityOverpasses = [
      { id: "zol_ov_n",  axis: "z", cx: zc.cx,       cz: zc.cz - R,    lxLocal: 0,    lzLocal: -R,    flatHalf: 30, rampLen: 68, halfW: 11.2, deckOffY: 7.4, baseY },
      { id: "zol_ov_s",  axis: "z", cx: zc.cx,       cz: zc.cz + R,    lxLocal: 0,    lzLocal:  R,    flatHalf: 30, rampLen: 68, halfW: 11.2, deckOffY: 7.4, baseY },
      { id: "zol_ov_e",  axis: "x", cx: zc.cx + R,   cz: zc.cz,        lxLocal:  R,   lzLocal: 0,     flatHalf: 30, rampLen: 68, halfW: 12.8, deckOffY: 7.4, baseY },
      { id: "zol_ov_w",  axis: "x", cx: zc.cx - R,   cz: zc.cz,        lxLocal: -R,   lzLocal: 0,     flatHalf: 30, rampLen: 68, halfW: 12.8, deckOffY: 7.4, baseY },
      { id: "zol_ov_n2", axis: "z", cx: zc.cx,       cz: zc.cz - midR, lxLocal: 0,    lzLocal: -midR, flatHalf: 28, rampLen: 64, halfW: 11.2, deckOffY: 7.4, baseY },
      { id: "zol_ov_s2", axis: "z", cx: zc.cx,       cz: zc.cz + midR, lxLocal: 0,    lzLocal:  midR, flatHalf: 28, rampLen: 64, halfW: 11.2, deckOffY: 7.4, baseY },
      { id: "zol_ov_e2", axis: "x", cx: zc.cx + midR,cz: zc.cz,        lxLocal: midR, lzLocal: 0,     flatHalf: 28, rampLen: 64, halfW: 12.8, deckOffY: 7.4, baseY },
      { id: "zol_ov_w2", axis: "x", cx: zc.cx - midR,cz: zc.cz,        lxLocal:-midR, lzLocal: 0,     flatHalf: 28, rampLen: 64, halfW: 12.8, deckOffY: 7.4, baseY }
    ];
    for (const ov of world.cityOverpasses) {
      const rotY = ov.axis === "z" ? -Math.PI * 0.5 : 0;
      const cR = Math.cos(rotY), sR = Math.sin(rotY);
      const toW = (lx, lz) => [ov.lxLocal + lx * cR + lz * sR, ov.lzLocal - lx * sR + lz * cR];
      const spanW = ov.halfW * 2, flatLen = ov.flatHalf * 2;
      bInfra.push("ov_dk", geoUnitBox, matAsphalt, ov.lxLocal, ov.deckOffY - 0.42, ov.lzLocal, 0, rotY, 0, flatLen + 0.6, 0.85, spanW);
      bInfra.push("ov_ln", geoUnitBox, matAmberGlow, ov.lxLocal, ov.deckOffY + 0.04, ov.lzLocal, 0, rotY, 0, flatLen, 0.05, 0.36);
      for (const side of [-1, 1]) {
        const [gx, gz] = toW(0, side * (ov.halfW - 0.15));
        bInfra.push("ov_gr", geoUnitBox, matParkBeam, gx, ov.deckOffY + 0.48, gz, 0, rotY, 0, flatLen + 0.4, 0.95, 0.45);
        bInfra.push("ov_gl", geoUnitBox, matCyanGlow, gx, ov.deckOffY + 0.74, gz, 0, rotY, 0, flatLen, 0.18, 0.56);
      }
      const rSub = 6, subL = ov.rampLen / rSub;
      for (const endSign of [-1, 1]) {
        for (let rs = 0; rs < rSub; rs++) {
          const d0 = ov.flatHalf + rs * subL;
          const u0 = 1.0 - (rs / rSub), u1 = 1.0 - ((rs + 1) / rSub);
          const y0 = ov.deckOffY * (u0 * u0 * (3 - 2 * u0)), y1 = ov.deckOffY * (u1 * u1 * (3 - 2 * u1));
          const yMid = (y0 + y1) * 0.5, yLow = Math.min(y0, y1);
          const segDiag = Math.hypot(subL, y1 - y0) + 0.06;
          const pitch = Math.atan2(y1 - y0, subL) * endSign;
          const [rx, rz] = toW(endSign * (d0 + subL * 0.5), 0);
          bInfra.push("ov_dk", geoUnitBox, matAsphalt, rx, yMid - 0.36, rz, 0, rotY, pitch, segDiag, 0.62, spanW, "YXZ");
          const wallH = yLow - 0.48;
          if (wallH > 0.65) bInfra.push("ov_wl", geoUnitBox, matConcDk, rx, wallH * 0.5, rz, 0, rotY, 0, subL - 0.35, wallH, spanW * 0.86);
        }
      }
    }

    for (const [gxG, tag, hl, sub] of [
      [-150, "EXIT 14 RIGHT -> RAMP TO P1", "SKI ZOLOTOY GALLERIA • PARKING", "ALPINE SNOW DOME & CHALET"],
      [ 145, "EXIT 15 RIGHT -> CURVED RAMP", "GRAND MAHIBA MALL • 4-LVL PARKING", "DIRECT SKYBRIDGE TO MALL ATRIUM"]
    ]) {
      bInfra.push("gn_p", geoUnitCyl, matPole, gxG, 5.75, -16, 0, 0, 0, 1.0, 11.5, 1.0);
      bInfra.push("gn_p", geoUnitCyl, matPole, gxG, 5.75,  16, 0, 0, 0, 1.0, 11.5, 1.0);
      bInfra.push("gn_b", geoUnitBox, matTitanium, gxG, 10.5, 0, 0, Math.PI * 0.5, 0, 33, 0.7, 0.7);
      const board = world._makeLoreSignMesh(24, 4.4, "#064e3b", "#f8fafc", tag, hl, sub);
      board.position.set(gxG, 10.8, 0); board.rotation.y = Math.PI * 0.5; dInfra.add(board);
    }

    // ========================================================================
    // ULTRA-FAST HIGH-DENSITY SKYLINE (2 EAST/WEST BATCHES = ONLY ~16 DRAW CALLS!)
    // ========================================================================
    const halfGroups = [
      makeDistrict("skyline_EAST",  740, 0, 1280),
      makeDistrict("skyline_WEST", -740, 0, 1280)
    ];
    const halfBatchers = [makeBatcher(), makeBatcher()];
    // Compact 5-material palette -> cuts total skyline draw calls in HALF while keeping rich variety!
    const towerMatKeys = [
      ["t_g1", matGlass1], ["t_gt", matGlassTeal], ["t_gg", matGlassGold],
      ["t_ti", matTitanium], ["t_sb", matSandB]
    ];

    const distToTramLoop = (lx, lz) => {
      const ax = Math.abs(lx), az = Math.abs(lz);
      if (ax > hTram && az > hTram) return Math.abs(Math.hypot(ax - hTram, az - hTram) - rc);
      return Math.min(Math.abs(ax - R), Math.abs(az - R));
    };

    const sigZones = [
      { x:   390, z:  214, r: 100 }, { x:   345, z:   92, r:  86 }, { x:   235, z:   58, r:  54 },
      { x:  -390, z: -214, r:  92 }, { x:  -345, z:  -92, r:  76 }, { x:  -235, z:  -58, r:  54 },
      { x:  -180, z:  360, r:  56 }, { x:   180, z: -360, r:  58 },
      { x: -1150, z: -260, r: 180 }, { x:  1120, z: -340, r: 165 }, { x:  1120, z:  340, r: 115 }
    ];

    const isPointRoadClear = (lx, lz, pad) => {
      const r = Math.hypot(lx, lz);
      if (r < rbRad + 22 + pad) return false;
      if (Math.abs(lz) < 38 + pad) return false;
      if (Math.abs(lx) < 20 + pad) return false;
      const dDiag1 = Math.abs(lx - lz) * 0.7071, dDiag2 = Math.abs(lx + lz) * 0.7071;
      if (r < ringR + 120 && (dDiag1 < 15 + pad || dDiag2 < 15 + pad)) return false;
      if (distToTramLoop(lx, lz) < 17 + pad) return false;
      if (Math.abs(r - midR) < 17 + pad) return false;
      if (Math.abs(r - ringR) < 22 + pad) return false;
      if (lx > -530 - pad && lx < -110 + pad && Math.abs(lz - 755) < 50 + pad) return false;
      if (Math.abs(lx) < 24 + pad && (Math.abs(Math.abs(lz) - R) < 102 + pad || Math.abs(Math.abs(lz) - midR) < 96 + pad)) return false;
      if (Math.abs(lz) < 28 + pad && (Math.abs(Math.abs(lx) - R) < 102 + pad || Math.abs(Math.abs(lx) - midR) < 96 + pad)) return false;
      const rChk = world.getNearestRoad(zc.cx + lx, zc.cz + lz);
      if (rChk && rChk.seg && rChk.dist < (rChk.seg.width * 0.5 + pad + 3.5)) return false;
      return true;
    };

    const isFootprintClear = (lx, lz, bw, bd, rotY) => {
      const c = Math.cos(rotY), s = Math.sin(rotY);
      const hx = bw * 0.5 + 3.0, hz = bd * 0.5 + 3.0;
      if (!isPointRoadClear(lx, lz, Math.max(hx, hz) * 0.55)) return false;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          if (!isPointRoadClear(lx + (sx * hx * c + sz * hz * s), lz + (-sx * hx * s + sz * hz * c), 2.5)) return false;
        }
      }
      return true;
    };

    // Mixed-Height Skyline + Low-Rise Residential Housing Units, Townhouses & Desert Villas!
    const ringSpecs = [
      { rMin: 162,  rMax: 255,  count: 58,  hMin: 165, hMax: 350, wMin: 24, wMax: 38, tier: 0 }, // Inner Burj Supertalls
      { rMin: 262,  rMax: 375,  count: 90,  hMin: 120, hMax: 275, wMin: 22, wMax: 36, tier: 0 }, // Downtown High-Rises
      { rMin: 382,  rMax: 515,  count: 118, hMin: 82,  hMax: 210, wMin: 22, wMax: 36, tier: 0 }, // Inner Tram Belt
      { rMin: 605,  rMax: 725,  count: 145, hMin: 58,  hMax: 180, wMin: 22, wMax: 36, tier: 1 }, // Financial & Marina Towers
      { rMin: 732,  rMax: 830,  count: 168, hMin: 24,  hMax: 125, wMin: 18, wMax: 32, tier: 1 }, // Mixed Mid-Rise & Apartments
      { rMin: 836,  rMax: 915,  count: 184, hMin: 14,  hMax: 72,  wMin: 16, wMax: 28, tier: 2 }, // Mid-Rise Housing & Offices
      { rMin: 1008, rMax: 1125, count: 210, hMin: 10,  hMax: 44,  wMin: 15, wMax: 26, tier: 2 }, // Residential Apartment Blocks
      { rMin: 1132, rMax: 1230, count: 165, hMin: 7,   hMax: 22,  wMin: 14, wMax: 22, tier: 3 }, // Townhouses & Courtyard Units
      { rMin: 1236, rMax: 1315, count: 165, hMin: 6,   hMax: 16,  wMin: 13, wMax: 20, tier: 3 }, // Low-Rise Housing Estates
      { rMin: 1412, rMax: 1640, count: 185, hMin: 5.5, hMax: 13,  wMin: 12, wMax: 19, tier: 3 }  // Outer Dubai Desert Villas & Compounds
    ];

    const placedBuildings = [];
    for (const rs of ringSpecs) {
      for (let idx = 0; idx < rs.count; idx++) {
        const s1 = world.hash2(idx * 37 + rs.tier * 101 + Math.round(rs.rMin), rs.tier * 59 + idx * 17);
        const s2 = world.hash2(idx * 23 - rs.tier * 41 + Math.round(rs.rMax), idx * 71 + rs.tier * 13);
        const s3 = world.hash2(idx * 53 + 7 + Math.round(rs.rMin), rs.tier * 83 - idx * 29);

        const ang = (idx / rs.count) * Math.PI * 2 + (s1 - 0.5) * (Math.PI * 0.65 / rs.count);
        const rad = rs.rMin + s2 * (rs.rMax - rs.rMin);
        const lx = Math.cos(ang) * rad, lz = Math.sin(ang) * rad;
        const bw = rs.wMin + s1 * (rs.wMax - rs.wMin), bd = rs.wMin + s3 * (rs.wMax - rs.wMin);
        const footRad = Math.hypot(bw, bd) * 0.46;
        const rotY = (s3 > 0.25) ? -ang : 0;

        if (Math.abs(lx) > hs - 18 || Math.abs(lz) > hs - 18) continue;
        let overlap = false;
        for (const sz of sigZones) if (Math.hypot(lx - sz.x, lz - sz.z) < sz.r + footRad) { overlap = true; break; }
        if (overlap) continue;
        for (const pb of placedBuildings) if (Math.hypot(lx - pb.x, lz - pb.z) < pb.r + footRad + 2.4) { overlap = true; break; }
        if (overlap) continue;
        if (!isFootprintClear(lx, lz, bw, bd, rotY)) continue;

        const canyonBoost = (Math.abs(lz) < 160 && rad < 1180) ? 1.48 : 1.0;
        const bh = (rs.hMin + Math.pow(s2, 0.85) * (rs.hMax - rs.hMin)) * canyonBoost;
        const isHousing = (bh < 20.0);
        const isHex = (!isHousing && s1 > 0.62);
        const matIdx = isHousing ? (s3 > 0.45 ? 4 : 3) : Math.floor(s3 * towerMatKeys.length);
        const [mKey, mMat] = towerMatKeys[matIdx % towerMatKeys.length];
        const hb = halfBatchers[lx >= 0 ? 0 : 1];

        if (isHousing) {
          // Low-rise Dubai Villa / Townhouse / Residential Housing Unit (warm sandstone + roof parapet + courtyard wall!)
          const wallM = (s2 > 0.55) ? matSandPlain : ((s2 > 0.25) ? matSandB : matMarblePl);
          const wallK = (s2 > 0.55) ? "hs_sp" : ((s2 > 0.25) ? "hs_sb" : "hs_mp");
          hb.push(wallK, geoUnitBox, wallM, lx, bh * 0.5, lz, 0, rotY, 0, bw, bh, bd);
          // Warm terracotta or gold-sand roof parapet trim + rooftop patio terrace
          hb.push("hs_rf", geoUnitBox, s1 > 0.5 ? matTerra : matGoldSand, lx, bh + 0.45, lz, 0, rotY, 0, bw + 0.6, 0.9, bd + 0.6);
          // Second-floor recessed residential balcony/terrace unit on larger villas
          if (bh > 8.5 && s3 > 0.35) {
            hb.push("hs_up", geoUnitBox, matMarblePl, lx, bh + 2.1, lz, 0, rotY, 0, bw * 0.58, 3.2, bd * 0.58);
          }
          // Low desert courtyard garden wall around outer villas
          if (rs.tier === 3 && s1 > 0.4) {
            hb.push("hs_wl", geoUnitBox, matSandPlain, lx, 1.1, lz, 0, rotY, 0, bw + 4.8, 2.2, bd + 4.8);
          }
        } else {
          if (isHex) hb.push(mKey + "_h", geoHexCyl, mMat, lx, bh * 0.5, lz, 0, rotY, 0, bw, bh, bw);
          else hb.push(mKey + "_b", geoUnitBox, mMat, lx, bh * 0.5, lz, 0, rotY, 0, bw, bh, bd);

          if (bh > 45 && s1 > 0.30) {
            const topH = 16 + s2 * 36;
            const [cKey, cMat] = towerMatKeys[(matIdx + 1) % 4];
            hb.push(cKey + "_b", geoUnitBox, cMat, lx, bh + topH * 0.5, lz, 0, rotY + (s3 > 0.6 ? 0.35 : 0), 0, bw * 0.66, topH, bd * 0.66);
          }
          if (bh > 65) hb.push(s1 > 0.5 ? "c_bl_c" : "c_bl_a", geoUnitBox, s1 > 0.5 ? matCyanGlow : matAmberGlow, lx, bh - 0.8, lz, 0, rotY, 0, bw + 0.5, 0.9, (isHex ? bw : bd) + 0.5);
        }

        const topY = isHousing ? (bh + 4.0) : (bh + (bh > 45 && s1 > 0.30 ? 48 : 2));
        placedBuildings.push({ x: lx, z: lz, r: footRad });
        const colHalf = Math.max(bw, bd) * 0.48;
        world.buildingColliders.push({
          minX: zc.cx + lx - colHalf, maxX: zc.cx + lx + colHalf,
          minZ: zc.cz + lz - colHalf, maxZ: zc.cz + lz + colHalf,
          yMin: baseY - 2, yMax: baseY + topY, label: isHousing ? "Zolotoy Residence" : "Zolotoy Skyscraper"
        });
      }
    }
    halfBatchers[0].flush(halfGroups[0]);
    halfBatchers[1].flush(halfGroups[1]);

    // Expressway Palms, Dense Boulevard & Roundabout Streetlamps, and Curved Tram Rails (batched into bInfra)
    world.settlementLightAnchors = world.settlementLightAnchors || [];

    // 1) Central Burj Fountain Roundabout Streetlamps (16 ornate lamps ringing the central plaza!)
    for (let bi = 0; bi < 16; bi++) {
      const a = (bi / 16) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const rRb = rbRad + 11.5;
      bInfra.push("c_pole", geoUnitCyl, matPole, ca * rRb, 5.0, sa * rRb, 0, 0, 0, 0.30, 10.0, 0.30);
      bInfra.push("c_lamp", geoLampOrb, matLamp, ca * (rRb - 1.4), 9.9, sa * (rRb - 1.4), 0, 0, 0, 1.65, 1.65, 1.65);
    }
    // Register bright central Burj Fountain + 8 roundabout real dynamic light anchors!
    world.settlementLightAnchors.push({ x: zc.cx, y: baseY + 14, z: zc.cz, color: 0x7ef2ff, intensity: 4.5, distance: 165 });
    for (let bi = 0; bi < 8; bi++) {
      const a = (bi / 8) * Math.PI * 2;
      world.settlementLightAnchors.push({
        x: zc.cx + Math.cos(a) * (rbRad + 8), y: baseY + 10.5, z: zc.cz + Math.sin(a) * (rbRad + 8),
        color: 0xffd68a, intensity: 3.4, distance: 120
      });
    }

    // 2) Outer Ring Road Streetlamps & Palms (48 lamps + 12 real dynamic light anchors)
    for (let ri = 0; ri < 48; ri++) {
      const a = (ri / 48) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      bInfra.push("c_pole", geoUnitCyl, matPole, ca * (ringR + 14.5), 4.8, sa * (ringR + 14.5), 0, 0, 0, 0.30, 9.6, 0.30);
      bInfra.push("c_lamp", geoLampOrb, matLamp, ca * (ringR + 13.0), 9.5, sa * (ringR + 13.0), 0, 0, 0, 1.6, 1.6, 1.6);
      if (ri % 2 === 0) addPalm(bInfra, ca * (ringR + 20), sa * (ringR + 20), 1.25, a);
      if (ri % 4 === 0) {
        world.settlementLightAnchors.push({
          x: zc.cx + ca * ringR, y: baseY + 11.0, z: zc.cz + sa * ringR,
          color: 0xffd280, intensity: 3.0, distance: 115
        });
      }
    }

    // 3) Dense N/S/E/W Grand Boulevard Streetlamps (every 65m!) + real dynamic light anchors every 130m
    for (let d = -1520; d <= 1520; d += 65) {
      if (Math.abs(d) < 132) continue;
      for (const side of [-16.5, 16.5]) {
        bInfra.push("c_pole", geoUnitCyl, matPole, d, 4.8, side, 0, 0, 0, 0.28, 9.6, 0.28);
        bInfra.push("c_lamp", geoLampOrb, matLamp, d, 9.5, side * 0.9, 0, 0, 0, 1.55, 1.55, 1.55);
        bInfra.push("c_pole", geoUnitCyl, matPole, side, 4.8, d, 0, 0, 0, 0.28, 9.6, 0.28);
        bInfra.push("c_lamp", geoLampOrb, matLamp, side * 0.9, 9.5, d, 0, 0, 0, 1.55, 1.55, 1.55);
      }
      if (Math.abs(d) % 130 < 65) {
        world.settlementLightAnchors.push({ x: zc.cx + d, y: baseY + 10.5, z: zc.cz, color: 0xffd88c, intensity: 3.2, distance: 115 });
        world.settlementLightAnchors.push({ x: zc.cx, y: baseY + 10.5, z: zc.cz + d, color: 0xffd88c, intensity: 3.2, distance: 115 });
      }
    }

    // 4) Key Downtown District Plazas (Grand Mahiba Mall, Ski Zolotoy Galleria, Tram Stops & Skyscraper Quadrants!)
    const zolPlazas = [
      [390, 214, 0xffe099, 3.6, 130],   // Grand Mahiba Mall Plaza
      [-390, -214, 0x99ecff, 3.5, 130], // Ski Zolotoy Galleria Plaza
      [390, -214, 0xffd685, 3.2, 120],
      [-390, 214, 0xffd685, 3.2, 120],
      [R, 0, 0xffd685, 3.2, 120],
      [-R, 0, 0xffd685, 3.2, 120],
      [0, R, 0xffd685, 3.2, 120],
      [0, -R, 0xffd685, 3.2, 120],
      [680, 680, 0xffd280, 3.0, 115],
      [-680, 680, 0xffd280, 3.0, 115],
      [680, -680, 0xffd280, 3.0, 115],
      [-680, -680, 0xffd280, 3.0, 115]
    ];
    for (const [px, pz, col, inten, dist] of zolPlazas) {
      world.settlementLightAnchors.push({ x: zc.cx + px, y: baseY + 11.5, z: zc.cz + pz, color: col, intensity: inten, distance: dist });
    }
    const Ls = hTram * 2.0, Lc = Math.PI * 0.5 * rc, tramPerim = (Ls + Lc) * 4.0;
    const pA = { x: 0, z: 0 }, pB = { x: 0, z: 0 };
    for (let i = 0; i < 160; i++) {
      world._sampleTramTrack((i / 160) * tramPerim, R, rc, pA);
      world._sampleTramTrack(((i + 1) / 160) * tramPerim, R, rc, pB);
      const dx = pB.x - pA.x, dz = pB.z - pA.z;
      const segL = Math.hypot(dx, dz) + 0.15, yawSeg = Math.atan2(dx, dz);
      const nx = Math.cos(yawSeg), nz = -Math.sin(yawSeg);
      const mxR = (pA.x + pB.x) * 0.5, mzR = (pA.z + pB.z) * 0.5;
      for (const railOff of [-0.75, 0.75]) {
        bInfra.push("c_rail", geoUnitBox, matRail, mxR + nx * railOff, 0.06, mzR + nz * railOff, 0, yawSeg, 0, 0.16, 0.10, segL);
      }
    }
    bInfra.flush(dInfra);
    bDowntown.flush(dDowntown);

    // Articulated 3-Car Electric Tram (using shared geoUnitBox!)
    const tramStopProgress = [Ls * 0.5, (Ls + Lc) + Ls * 0.5, (Ls + Lc) * 2 + Ls * 0.5, (Ls + Lc) * 3 + Ls * 0.5];
    const matTramBody  = new THREE.MeshLambertMaterial({ color: 0xe63946 });
    const matTramGlass = new THREE.MeshLambertMaterial({ color: 0xffe8a3, emissive: 0xffc857, emissiveIntensity: 0.85 });
    const buildTramCar = (segLenT, isLead) => {
      const cg = new THREE.Group();
      const body = new THREE.Mesh(geoUnitBox, matTramBody);
      body.scale.set(2.74, 3.15, segLenT); body.position.set(0, 2.08, 0); cg.add(body);
      const win = new THREE.Mesh(geoUnitBox, matTramGlass);
      win.scale.set(2.81, 1.18, segLenT - 1.1); win.position.set(0, 2.48, 0); cg.add(win);
      let sparkMesh = null;
      if (isLead) {
        sparkMesh = new THREE.Mesh(geoLampOrb, matCyanGlow);
        sparkMesh.position.set(0, 4.85, 0.4); sparkMesh.visible = false; cg.add(sparkMesh);
      }
      grp.add(cg);
      return { mesh: cg, len: segLenT, sparkMesh, gx: zc.cx + R, gz: zc.cz, yaw: 0 };
    };
    const carLead = buildTramCar(9.4, true), carMid = buildTramCar(8.2, false), carRear = buildTramCar(9.4, false);
    const bellows1 = new THREE.Mesh(geoUnitBox, matDark), bellows2 = new THREE.Mesh(geoUnitBox, matDark);
    bellows1.scale.set(2.18, 2.68, 1.8); bellows2.scale.set(2.18, 2.68, 1.8);
    bellows1.position.y = 1.98; bellows2.position.y = 1.98;
    grp.add(bellows1); grp.add(bellows2);

    world.tramState = {
      mesh: carLead.mesh, cars: [carLead, carMid, carRear], carOffsets: [0, -9.8, -19.6],
      bellows: [bellows1, bellows2], sparkMesh: carLead.sparkMesh,
      cx: zc.cx, cz: zc.cz, baseY, radius: R, cornerR: rc,
      perim: tramPerim, stopPts: tramStopProgress,
      progress: 140, speed: 21.5, curSpeed: 12.0,
      stopTimer: 0, lastStopIdx: -1, eBraking: false,
      sparkTimer: 0, bellCd: 0, shoveCd: 0,
      gx: zc.cx + R, gy: baseY, gz: zc.cz, yaw: 0,
      _pFront: { x: 0, z: 0 }, _pRear: { x: 0, z: 0 }
    };

    world.cityTraffic = [];
    world.cityPeds = [];
    world._pedInst = null;

    world._buildSurfaceDeckSpatialGrid();
    world.rootGroup.add(grp);
    world.zolotoyCityGroup = grp;
  },

  stepExtras(world, dt, vehicle, nowS, focusGx = null, focusGz = null, airborne = false) {
    const zc = KK.ZOLOTOY_CITY;
    if (!zc) return;
    const vxP = (focusGx !== null && focusGx !== undefined) ? focusGx : (vehicle ? vehicle.pos.x : 0);
    const vzP = (focusGz !== null && focusGz !== undefined) ? focusGz : (vehicle ? vehicle.pos.z : 0);

    // 1. Hysteresis-buffered District & Interior Culling (eliminates rapid pop-in/out jitter!)
    world._zolCullTimer = (world._zolCullTimer || 0) - dt;
    if (world._zolCullTimer <= 0) {
      world._zolCullTimer = 0.25;
      const dCity = Math.hypot(vxP - zc.cx, vzP - zc.cz);
      const padMul = (KK.LOW_END_LOD ? 0.65 : 1.0) * (airborne ? 1.85 : 1.0);
      if (world.zolotoyCityGroup) {
        const allowCity = !(window.__GAME__ && window.__GAME__.perfOpts && window.__GAME__.perfOpts.cityDetail === false);
        const baseCutoff = (KK.LOW_END_LOD ? 2600 : 3600) * (airborne ? 1.85 : 1.0);
        const wasVis = world.zolotoyCityGroup.visible;
        const showCity = allowCity && (wasVis ? (dCity < baseCutoff + 260) : (dCity < baseCutoff));
        if (wasVis !== showCity) world.zolotoyCityGroup.visible = showCity;
        if (!showCity) return;
      }
      if (world.zolotoyDistrictGroups) {
        for (let i = 0; i < world.zolotoyDistrictGroups.length; i++) {
          const d = world.zolotoyDistrictGroups[i];
          const distD = Math.hypot(vxP - d.gx, vzP - d.gz);
          const limD = (d.cullRad + 860) * padMul;
          const show = d.group.visible ? (distD < limD + 140) : (distD < limD);
          if (d.group.visible !== show) d.group.visible = show;
        }
      }
      if (world.zolotoyInteriorGroups) {
        for (let i = 0; i < world.zolotoyInteriorGroups.length; i++) {
          const ig = world.zolotoyInteriorGroups[i];
          const distI = Math.hypot(vxP - ig.gx, vzP - ig.gz);
          const limI = ig.cullRad * (KK.LOW_END_LOD ? 0.65 : 1.0);
          const show = ig.group.visible ? (distI < limI + 35) : (distI < limI);
          if (ig.group.visible !== show) ig.group.visible = show;
        }
      }
    }

    // 2. Articulated 4-Car Elevated Driverless Metro following exact viaduct curve!
    if (world.metroState && world.metroState.cars && world._getMetroZ) {
      const mt = world.metroState;
      mt.x += mt.dir * mt.speed * dt;
      if (mt.x > mt.maxX) { mt.x = mt.maxX; mt.dir = -1; }
      else if (mt.x < mt.minX) { mt.x = mt.minX; mt.dir = 1; }
      const getZ = world._getMetroZ;
      for (let c = 0; c < mt.cars.length; c++) {
        const cx = mt.x - c * 15.6;
        const cz = getZ(cx);
        const czNext = getZ(cx + 2.0);
        const yaw = -Math.atan2(czNext - cz, 2.0);
        mt.cars[c].position.set(cx, mt.y, cz);
        mt.cars[c].rotation.y = yaw;
      }
      if (mt.bellows) {
        for (let b = 0; b < mt.bellows.length; b++) {
          const cA = mt.cars[b].position, cB = mt.cars[b + 1].position;
          mt.bellows[b].position.set((cA.x + cB.x) * 0.5, mt.y + 1.9, (cA.z + cB.z) * 0.5);
          mt.bellows[b].rotation.y = -Math.atan2(cA.z - cB.z, cA.x - cB.x);
        }
      }
    }

    // 3. Burj Fountain Jets (only <750m)
    if (world.cityFountainJets && world.cityFountainJets.length > 0 && Math.hypot(vxP - zc.cx, vzP - zc.cz) < 750) {
      for (let i = 0; i < world.cityFountainJets.length; i++) {
        const j = world.cityFountainJets[i];
        const h = 4.0 + (0.5 + 0.5 * Math.sin(nowS * 2.2 + j.phase)) * j.baseH;
        j.mesh.scale.set(1.2, h, 1.2);
        j.mesh.position.y = 0.8 + h * 0.5;
      }
    }

    // 4. Grand Mahiba Mall Aquarium Sharks & Rotating Supercar Plinths (only <165m!)
    if (Math.hypot(vxP - (zc.cx + 390), vzP - (zc.cz + 214)) < 165) {
      if (world.aquariumFish) {
        for (let i = 0; i < world.aquariumFish.length; i++) {
          const f = world.aquariumFish[i];
          const a = nowS * f.speed + f.phase;
          f.mesh.position.set(f.cx + Math.sin(a) * f.rx, f.yBase + Math.sin(a * 1.7) * 0.35, f.cz + Math.cos(a * 2.0) * 1.3);
          f.mesh.rotation.y = Math.cos(a) >= 0 ? 0 : Math.PI;
        }
      }
      if (world.showroomPlinths) {
        for (let i = 0; i < world.showroomPlinths.length; i++) {
          world.showroomPlinths[i].rotation.y += dt * 0.45;
        }
      }
    }
  }
};
