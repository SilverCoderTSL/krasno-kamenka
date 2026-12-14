// Auto-modularized vehicle builder: komodo_std, komodo_recon, komodo_turret (PT Pindad Komodo 4x4 — IRL Dimensions & Distinct Camos)
KK.VehicleBuilder.registerCar(["komodo_std","komodo_recon","komodo_turret"], function(ctx) {
  const {
    vehicleId,
    vState,
    isLocal,
    isStaticProp,
    spec,
    root,
    chassis,
    cockpitCfg,
    popupHeadlights,
    basePaintHex,
    basePaintColor,
    cleanTireColor,
    mudBrownColor,
    snowWhiteColor,
    _usePhysicalPaint,
    matPaint,
    matTrim,
    matRubber,
    matCarbon,
    matGlass,
    matMetal,
    matGalv,
    matChrome,
    matSpring,
    matTire,
    rimHex,
    matRim,
    matBrake,
    matBrakeRotor,
    matBarrelIn,
    matHeadlightL,
    matHeadlightR,
    matHeadlight,
    matTaillightL,
    matTaillightR,
    matTaillight,
    matBlinker,
    matReverse,
    matEngineBlk,
    matDirtOverlay,
    hoodPivot
  } = ctx;
  let {
    cockpit,
    btrTurretPivot,
    btrGunGroup,
    btrMuzzleFlash,
    btrMuzzleTip,
    tankTurretPivot,
    tankGunPitch,
    tankBarrelSlide,
    tankMainFlash,
    tankCoaxFlash,
    trackSys,
    tankDriverHoodMesh,
    tankUpgVisuals,
    tankXrayAnim,
    gradTurretPivot,
    gradPodPitch,
    gradFlashMesh,
    shilkaTurretPivot,
    shilkaGunPitch,
    shilkaBarrels,
    shilkaRadarDish,
    shilkaFlashes,
    shilkaXrayAnim,
    p140SturmGroup,
    p140ApsFlash,
    p140XrayAnim,
    p140RwsPivot,
    p140RwsGunPitch,
    p140RwsMuzzleTip,
    matMainBarrelHot,
    matAutoBarrelHot,
    plateText,
    hlY,
    hlZ,
    hlSpread,
    roundHL
  } = ctx;

  {
    plateText = vehicleId === "komodo_recon" ? "KMD-RCN" : (vehicleId === "komodo_turret" ? "KMD-30" : "KOMODO");
    roundHL = false;

    // IRL PT Pindad Komodo 4x4 reference proportions:
    // Length ~5.65m (5.50m recon), Width ~2.25m (2.30m recon), Roof/Cab Height ~2.15m (2.20m recon), Ground Clearance ~0.44m
    const isRecon  = vehicleId === "komodo_recon";
    const isTurret = vehicleId === "komodo_turret";

    const bodyLen = (spec && spec.bodyLen) ? spec.bodyLen : (isRecon ? 5.50 : 5.65);
    const bodyW   = (spec && spec.bodyWidth) ? spec.bodyWidth : (isRecon ? 2.30 : 2.25);
    const roofY   = (spec && spec.bodyHeight) ? spec.bodyHeight : (isRecon ? 2.20 : 2.15);

    // Wide Humvee/Sherpa-like stance: ~2.25m width vs ~2.15m hull roof height, 0.44m ground clearance
    const hl = bodyLen * 0.5;
    const hw = bodyW * 0.5;
    const waistY = 1.42;
    const lowerY = 0.84;
    const bellyY = 0.44;

    hlY = 1.10;
    hlZ = hl - 0.04;
    hlSpread = hw * 0.72;

    // =========================================================================
    // 0. SHARED HOLLOW BORE & GEOMETRY HELPERS (FPS & SHADOW OPTIMIZED)
    // =========================================================================
    const _boreCache = new Map();
    const getHollowTubeGeoZ = (rOuter, rInner, length, curveSegs = 10) => {
      const clampedIn = Math.max(0.004, Math.min(rInner, rOuter * 0.85));
      const key = `${rOuter.toFixed(4)}_${clampedIn.toFixed(4)}_${length.toFixed(4)}_${curveSegs}`;
      if (_boreCache.has(key)) return _boreCache.get(key);

      const shape = new THREE.Shape();
      shape.absarc(0, 0, rOuter, 0, Math.PI * 2, false);
      const hole = new THREE.Path();
      hole.absarc(0, 0, clampedIn, 0, Math.PI * 2, true);
      shape.holes.push(hole);
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: length,
        bevelEnabled: false,
        curveSegments: curveSegs
      });
      _boreCache.set(key, geo);
      return geo;
    };

    const makeHollowTubeZ = (rOuter, rInner, length, mat, curveSegs = 10, castShadow = false) => {
      const mesh = new THREE.Mesh(getHollowTubeGeoZ(rOuter, rInner, length, curveSegs), mat);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      return mesh;
    };

    const matBoreDark = new THREE.MeshStandardMaterial({
      color: 0x050608,
      roughness: 0.96,
      metalness: 0.08,
      side: THREE.DoubleSide
    });

    const makeBoreLinerZ = (rInner, length, zOffset) => {
      const rLiner = Math.max(0.003, rInner * 0.96);
      const geo = new THREE.CylinderGeometry(rLiner, rLiner, length, 8, 1, true);
      geo.rotateX(Math.PI / 2);
      const mesh = new THREE.Mesh(geo, matBoreDark);
      mesh.position.z = zOffset + length * 0.5;
      return mesh;
    };

    // =========================================================================
    // 1. THREE DISTINCT CAMO PATTERNS + DEDICATED HIGH-RES SIDE DECALS
    //    - komodo_std:    Stealth Night/Shadow Ops (charcoal/obsidian/graphite)
    //    - komodo_recon:  Classic Tropikan Jungle #1 (olive drab/earth/moss)
    //    - komodo_turret: Deep Canopy Jungle #2 (dense fern/bark/emerald-olive)
    // =========================================================================
    const makeVariantCamoTex = (variantKey) => {
      const cv = document.createElement("canvas");
      cv.width = 512;
      cv.height = 256;
      const g = cv.getContext("2d");

      if (variantKey === "komodo_std") {
        // Stealth Black / Shadow Ops camo
        g.fillStyle = "#181b20";
        g.fillRect(0, 0, 512, 256);

        const stealthBlobs = [
          { col: "#0d0f12", pts: [[0, 0], [160, 0], [120, 125], [0, 100]] },
          { col: "#252a32", pts: [[135, 0], [305, 0], [265, 110], [125, 85]] },
          { col: "#121519", pts: [[290, 0], [445, 0], [405, 125], [275, 105]] },
          { col: "#2f3540", pts: [[410, 0], [512, 0], [512, 140], [390, 115]] },
          { col: "#20252c", pts: [[20, 118], [190, 102], [180, 256], [0, 256]] },
          { col: "#0f1115", pts: [[175, 100], [360, 92], [345, 256], [165, 256]] },
          { col: "#292f38", pts: [[340, 105], [512, 90], [512, 256], [330, 256]] },
          { col: "#373e4a", pts: [[90, 42], [190, 56], [155, 148], [72, 128]] },
          { col: "#1d2128", pts: [[295, 42], [425, 32], [405, 140], [290, 125]] }
        ];
        for (const p of stealthBlobs) {
          g.fillStyle = p.col;
          g.beginPath();
          g.moveTo(p.pts[0][0], p.pts[0][1]);
          for (let k = 1; k < p.pts.length; k++) g.lineTo(p.pts[k][0], p.pts[k][1]);
          g.closePath();
          g.fill();
        }
      } else if (variantKey === "komodo_recon") {
        // Classic Tropikan Jungle #1 (traditional olive drab, warm earth & moss)
        g.fillStyle = "#3f4e34";
        g.fillRect(0, 0, 512, 256);

        const jungle1Blobs = [
          { col: "#253121", pts: [[0, 0], [165, 0], [125, 115], [15, 135], [0, 80]] },
          { col: "#584832", pts: [[140, 0], [310, 0], [275, 95], [175, 115], [120, 65]] },
          { col: "#1c221b", pts: [[295, 0], [440, 0], [410, 120], [280, 105]] },
          { col: "#4a5d3d", pts: [[400, 0], [512, 0], [512, 135], [390, 115]] },
          { col: "#54442e", pts: [[25, 120], [185, 105], [195, 256], [0, 256]] },
          { col: "#243020", pts: [[180, 100], [365, 92], [345, 256], [165, 256]] },
          { col: "#1a2019", pts: [[340, 105], [512, 95], [512, 256], [330, 256]] },
          { col: "#61734d", pts: [[95, 45], [195, 58], [160, 155], [75, 135]] },
          { col: "#2c3a25", pts: [[290, 45], [425, 35], [405, 145], [290, 130]] }
        ];
        for (const p of jungle1Blobs) {
          g.fillStyle = p.col;
          g.beginPath();
          g.moveTo(p.pts[0][0], p.pts[0][1]);
          for (let k = 1; k < p.pts.length; k++) g.lineTo(p.pts[k][0], p.pts[k][1]);
          g.closePath();
          g.fill();
        }
      } else {
        // Deep Canopy Jungle #2 (richer fern/jungle green, dark bark & ochre-leaf patches)
        g.fillStyle = "#2d442b";
        g.fillRect(0, 0, 512, 256);

        const jungle2Blobs = [
          { col: "#172417", pts: [[0, 0], [140, 0], [175, 95], [60, 130], [0, 95]] },
          { col: "#475c36", pts: [[125, 0], [280, 0], [240, 120], [145, 105]] },
          { col: "#3c3020", pts: [[265, 0], [420, 0], [380, 115], [250, 95]] },
          { col: "#1e331e", pts: [[405, 0], [512, 0], [512, 130], [375, 110]] },
          { col: "#233822", pts: [[0, 105], [150, 125], [135, 256], [0, 256]] },
          { col: "#352a1c", pts: [[140, 115], [320, 105], [305, 256], [130, 256]] },
          { col: "#162216", pts: [[305, 100], [512, 115], [512, 256], [295, 256]] },
          { col: "#54693e", pts: [[75, 25], [165, 38], [130, 115], [55, 95]] },
          { col: "#294227", pts: [[320, 35], [455, 25], [430, 125], [305, 110]] }
        ];
        for (const p of jungle2Blobs) {
          g.fillStyle = p.col;
          g.beginPath();
          g.moveTo(p.pts[0][0], p.pts[0][1]);
          for (let k = 1; k < p.pts.length; k++) g.lineTo(p.pts[k][0], p.pts[k][1]);
          g.closePath();
          g.fill();
        }
      }

      // Subtle welded armor seams & rivet rows (no text on stretched UVs)
      g.strokeStyle = "rgba(10, 14, 12, 0.42)";
      g.lineWidth = 2;
      g.strokeRect(4, 4, 504, 248);

      g.fillStyle = "rgba(14, 18, 16, 0.55)";
      for (let rx = 18; rx < 500; rx += 32) {
        g.fillRect(rx, 10, 4, 4);
        g.fillRect(rx, 242, 4, 4);
      }

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 4;
      return tex;
    };

    // Dedicated 1024x256 (4:1 aspect) decal sheet — fixes UTF-8 mojibake, aspect stretching & mirroring
    const makeKomodoDecalTex = (variantKey) => {
      const cv = document.createElement("canvas");
      cv.width = 1024;
      cv.height = 256;
      const g = cv.getContext("2d");

      g.clearRect(0, 0, 1024, 256);

      const isStealth = variantKey === "komodo_std";
      g.fillStyle = isStealth ? "rgba(12, 15, 20, 0.82)" : "rgba(18, 24, 17, 0.78)";
      g.fillRect(14, 24, 996, 208);

      g.strokeStyle = isStealth ? "rgba(148, 163, 184, 0.45)" : "rgba(236, 242, 234, 0.45)";
      g.lineWidth = 3;
      g.strokeRect(14, 24, 996, 208);

      // Merah-Putih tactical flag emblem
      g.fillStyle = "#d62828";
      g.fillRect(38, 56, 132, 48);
      g.fillStyle = "#f4f6f8";
      g.fillRect(38, 104, 132, 48);
      g.strokeStyle = "#101316";
      g.lineWidth = 4;
      g.strokeRect(38, 56, 132, 96);

      g.textAlign = "left";
      g.fillStyle = "#090b0d";
      g.font = "900 68px monospace";
      g.fillText("TNI-AD", 204, 126);
      g.fillStyle = isStealth ? "#e2e8f0" : "#f0f4ee";
      g.font = "900 68px monospace";
      g.fillText("TNI-AD", 201, 123);

      g.fillStyle = isStealth ? "#38bdf8" : "#ffd166";
      g.font = "bold 28px monospace";
      g.fillText("PT PINDAD • KOMODO 4x4", 202, 174);

      const badgeLabel = isRecon ? "RECON-04" : (isTurret ? "CPWS-30" : "SHADOW-01");
      g.textAlign = "right";
      g.fillStyle = isStealth ? "#f87171" : "#e2ece2";
      g.font = "900 42px monospace";
      g.fillText(badgeLabel, 976, 136);

      const tex = new THREE.CanvasTexture(cv);
      tex.anisotropy = 8;
      return tex;
    };

    const camoTex  = makeVariantCamoTex(vehicleId);
    const decalTex = makeKomodoDecalTex(vehicleId);

    // Stealth uses deep shadow-ops tinting; both jungle variants keep natural tropical tones
    const camoTint = vehicleId === "komodo_std"
      ? new THREE.Color(0x9aa4b2)
      : basePaintColor.clone().lerp(new THREE.Color(0xffffff), 0.76);

    const matCamo    = new THREE.MeshStandardMaterial({ map: camoTex, color: camoTint, roughness: 0.74, metalness: vehicleId === "komodo_std" ? 0.34 : 0.18, side: THREE.DoubleSide });
    const matDecal   = new THREE.MeshStandardMaterial({
      map: decalTex,
      transparent: true,
      roughness: 0.62,
      metalness: 0.22,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    const matArmorDk = new THREE.MeshStandardMaterial({ color: vehicleId === "komodo_std" ? 0x121519 : 0x1e221d, roughness: 0.78, metalness: 0.45, side: THREE.DoubleSide });
    const matArmorMd = new THREE.MeshStandardMaterial({ color: vehicleId === "komodo_std" ? 0x22272f : 0x2e3729, roughness: 0.72, metalness: 0.28, side: THREE.DoubleSide });
    const matSteel   = new THREE.MeshStandardMaterial({ color: 0x3f4750, roughness: 0.40, metalness: 0.80 });
    const matBrass   = new THREE.MeshStandardMaterial({ color: 0xd4a437, roughness: 0.36, metalness: 0.80 });
    const matLens    = new THREE.MeshStandardMaterial({ color: 0x183c52, emissive: 0x0b4b69, emissiveIntensity: 0.65, roughness: 0.12, metalness: 0.82 });
    const matGoldOpt = new THREE.MeshStandardMaterial({ color: 0xd99b26, emissive: 0x5c3804, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.85 });
    const matCabGl   = new THREE.MeshLambertMaterial({ color: 0x7aa4be, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });
    const matRedShk  = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.48, metalness: 0.45 });
    const matNet     = new THREE.MeshStandardMaterial({ color: vehicleId === "komodo_std" ? 0x1b2026 : 0x384d2c, roughness: 0.96 });

    if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
    chassis.userData.extraShellMats.push(matCamo, matDecal, matArmorDk, matArmorMd, matSteel, matRubber);

    // =========================================================================
    // 2. V-SHAPED UNDERBELLY (0.44m CLEARANCE) + WIDE TAPERED KOMODO NOSE
    // =========================================================================
    const bellyVerts = [
      [-0.54, bellyY,  1.65], [ 0.54, bellyY,  1.65],
      [-0.54, bellyY, -2.05], [ 0.54, bellyY, -2.05],
      [-0.98, lowerY,  1.65], [ 0.98, lowerY,  1.65],
      [-1.02, lowerY, -2.25], [ 1.02, lowerY, -2.25]
    ];
    const bellyFaces = [[0,1,3,2],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]];
    chassis.add(this._buildFacetedMesh(bellyVerts, bellyFaces, matArmorDk, 0.35));

    const noseZ = hl - 0.10;
    const cowlZ = 1.24;
    const hoodVerts = [
      [-0.78, lowerY, noseZ], [ 0.78, lowerY, noseZ],
      [-1.02, lowerY + 0.04, cowlZ], [ 1.02, lowerY + 0.04, cowlZ],
      [-0.72, 1.26, noseZ - 0.08], [ 0.72, 1.26, noseZ - 0.08],
      [-0.98, waistY, cowlZ],        [ 0.98, waistY, cowlZ],
      [-0.46, 1.32, noseZ - 0.14], [ 0.46, 1.32, noseZ - 0.14],
      [-0.60, waistY + 0.06, cowlZ], [ 0.60, waistY + 0.06, cowlZ]
    ];
    const hoodFaces = [
      [0,1,5,4], [4,5,9,8],
      [0,4,6,2], [1,3,7,5],
      [4,8,10,6], [5,7,11,9],
      [8,9,11,10]
    ];
    const hoodMesh = this._buildFacetedMesh(hoodVerts, hoodFaces, matCamo, 0.32);
    hoodMesh.castShadow = true;
    chassis.add(hoodMesh);

    // Armored radiator grille + slats
    const grBox = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.32, 0.10), matArmorDk);
    grBox.position.set(0, 1.08, noseZ - 0.02);
    chassis.add(grBox);

    const geoGrilleSlat = new THREE.BoxGeometry(1.16, 0.026, 0.13);
    for (let sl = 0; sl < 5; sl++) {
      const slat = new THREE.Mesh(geoGrilleSlat, matSteel);
      slat.position.set(0, 0.96 + sl * 0.06, noseZ + 0.01);
      chassis.add(slat);
    }

    const geoHoodVent = new THREE.BoxGeometry(0.34, 0.06, 0.68);
    const geoHlCage   = new THREE.BoxGeometry(0.28, 0.18, 0.14);
    for (const sx of [-0.52, 0.52]) {
      const vent = new THREE.Mesh(geoHoodVent, matArmorDk);
      vent.position.set(sx, waistY + 0.02, cowlZ + 0.62);
      vent.rotation.x = 0.10;
      vent.rotation.z = -sx * 0.20;
      chassis.add(vent);

      const hlCage = new THREE.Mesh(geoHlCage, matArmorDk);
      hlCage.position.set(sx * 1.46, 1.10, noseZ - 0.02);
      chassis.add(hlCage);
    }

    // =========================================================================
    // 3. WIDE TUMBLEHOME CABIN (2.25m–2.30m WIDTH) + WINDSHIELD + FENDERS
    // =========================================================================
    const rearZ = -hl + 0.12;
    const cabVerts = [
      [-1.04, lowerY + 0.04, cowlZ],        [ 1.04, lowerY + 0.04, cowlZ],
      [-1.08, lowerY + 0.04, rearZ + 0.06], [ 1.08, lowerY + 0.04, rearZ + 0.06],
      [-1.12, waistY, cowlZ],               [ 1.12, waistY, cowlZ],
      [-1.14, waistY, rearZ],               [ 1.14, waistY, rearZ],
      [-0.90, roofY, 0.72],                 [ 0.90, roofY, 0.72],
      [-0.94, roofY, rearZ + 0.24],         [ 0.94, roofY, rearZ + 0.24]
    ];
    const cabFaces = [
      [0,4,6,2], [1,3,7,5],
      [4,8,10,6], [5,7,11,9],
      [2,6,7,3], [6,10,11,7],
      [8,9,11,10],
      [0,1,5,4]
    ];
    const cabMesh = this._buildFacetedMesh(cabVerts, cabFaces, matCamo, 0.28);
    cabMesh.castShadow = true;
    chassis.add(cabMesh);

    const wCenterY = (waistY + roofY) * 0.5;
    const wCenterZ = (cowlZ + 0.72) * 0.5;
    const wSlope = Math.atan2(cowlZ - 0.72, roofY - waistY);

    const wGrp = new THREE.Group();
    wGrp.position.set(0, wCenterY, wCenterZ);
    wGrp.rotation.x = -wSlope;

    const fTopBar = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.09, 0.10), matArmorDk);
    fTopBar.position.y = 0.34;
    wGrp.add(fTopBar);

    const fBotBar = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.09, 0.10), matArmorDk);
    fBotBar.position.y = -0.34;
    wGrp.add(fBotBar);

    const fMidBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.64, 0.10), matArmorDk);
    wGrp.add(fMidBar);

    const geoSidePillar = new THREE.BoxGeometry(0.10, 0.72, 0.10);
    const geoWPane      = new THREE.BoxGeometry(0.76, 0.58, 0.04);
    const geoWiper      = new THREE.BoxGeometry(0.03, 0.42, 0.03);
    for (const sx of [-0.87, 0.87]) {
      const fSide = new THREE.Mesh(geoSidePillar, matArmorDk);
      fSide.position.x = sx;
      wGrp.add(fSide);
    }
    for (const wx of [-0.43, 0.43]) {
      const wPane = new THREE.Mesh(geoWPane, matCabGl);
      wPane.position.set(wx, 0, 0.01);
      wGrp.add(wPane);

      const wiper = new THREE.Mesh(geoWiper, matArmorDk);
      wiper.position.set(wx - 0.08, -0.06, 0.06);
      wiper.rotation.z = 0.28;
      wGrp.add(wiper);
    }
    chassis.add(wGrp);

    // Shared fender & side-door geometries
    const geoFTop    = new THREE.BoxGeometry(0.48, 0.09, 1.02);
    const geoFAng    = new THREE.BoxGeometry(0.47, 0.08, 0.46);
    const geoMFlap   = new THREE.BoxGeometry(0.42, 0.36, 0.05);
    const geoStep    = new THREE.BoxGeometry(0.28, 0.08, 2.24);
    const geoSlider  = new THREE.CylinderGeometry(0.042, 0.042, 2.20, 8);
    geoSlider.rotateX(Math.PI / 2);
    const geoWinFrm  = new THREE.BoxGeometry(0.08, 0.42, 0.68);
    const geoWinGl   = new THREE.BoxGeometry(0.095, 0.30, 0.56);
    const geoGunPort = new THREE.CylinderGeometry(0.065, 0.075, 0.08, 8);
    geoGunPort.rotateZ(Math.PI / 2);
    const geoHinge   = new THREE.BoxGeometry(0.08, 0.07, 0.12);
    const geoHandle  = new THREE.BoxGeometry(0.08, 0.05, 0.18);
    const geoDecalPl = new THREE.PlaneGeometry(1.48, 0.37); // Exact 4:1 aspect matching 1024x256 decalTex
    const geoRoofRl  = new THREE.BoxGeometry(0.055, 0.08, 2.95);

    const sideTilt = Math.atan2(1.12 - 0.90, roofY - waistY);
    const winZs = [0.28, -0.68, -1.66];

    for (const sx of [-1, 1]) {
      for (const wz of [1.80, -1.80]) {
        const fTop = new THREE.Mesh(geoFTop, matArmorDk);
        fTop.position.set(sx * (hw - 0.24), 1.26, wz);
        chassis.add(fTop);

        const fFr = new THREE.Mesh(geoFAng, matArmorDk);
        fFr.position.set(sx * (hw - 0.24), 1.11, wz + 0.64);
        fFr.rotation.x = 0.72;
        chassis.add(fFr);

        const fRr = new THREE.Mesh(geoFAng, matArmorDk);
        fRr.position.set(sx * (hw - 0.24), 1.11, wz - 0.64);
        fRr.rotation.x = -0.72;
        chassis.add(fRr);

        const mFlap = new THREE.Mesh(geoMFlap, matRubber);
        mFlap.position.set(sx * (hw - 0.24), 0.74, wz - 0.78);
        chassis.add(mFlap);
      }

      const step = new THREE.Mesh(geoStep, matArmorDk);
      step.position.set(sx * (hw - 0.14), 0.64, 0.0);
      chassis.add(step);

      const slider = new THREE.Mesh(geoSlider, matSteel);
      slider.position.set(sx * (hw - 0.02), 0.60, 0.0);
      chassis.add(slider);

      for (let wi = 0; wi < winZs.length; wi++) {
        const wz = winZs[wi];
        const wFrm = new THREE.Mesh(geoWinFrm, matArmorDk);
        wFrm.position.set(sx * 1.03, 1.74, wz);
        wFrm.rotation.z = sx * sideTilt;
        chassis.add(wFrm);

        const wGl = new THREE.Mesh(geoWinGl, matCabGl);
        wGl.position.set(sx * 1.035, 1.74, wz);
        wGl.rotation.z = sx * sideTilt;
        chassis.add(wGl);

        const port = new THREE.Mesh(geoGunPort, matSteel);
        port.position.set(sx * 1.11, 1.34, wz);
        chassis.add(port);
      }

      for (const hz of [0.76, -0.20]) {
        for (const hy of [1.02, 1.36]) {
          const hng = new THREE.Mesh(geoHinge, matArmorDk);
          hng.position.set(sx * 1.10, hy, hz);
          chassis.add(hng);
        }
        const hdl = new THREE.Mesh(geoHandle, matSteel);
        hdl.position.set(sx * 1.11, 1.22, hz - 0.56);
        chassis.add(hdl);
      }

      // Dedicated 4:1 decal plaque — zero text stretching or backwards mirroring
      const insigPl = new THREE.Mesh(geoDecalPl, matDecal);
      insigPl.position.set(sx * 1.115, 1.15, -0.18);
      insigPl.rotation.y = sx * Math.PI * 0.5;
      chassis.add(insigPl);

      const rRail = new THREE.Mesh(geoRoofRl, matArmorDk);
      rRail.position.set(sx * 0.82, roofY + 0.06, -0.88);
      chassis.add(rRail);
    }

    // =========================================================================
    // 4. BUMPERS, BULLBAR, SNORKEL, EXHAUST STACK & REAR SPARE / JERRYCAN
    // =========================================================================
    const fBump = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.92, 0.28, 0.36), matArmorDk);
    fBump.position.set(0, 0.82, hl - 0.04);
    fBump.castShadow = true;
    chassis.add(fBump);

    const winchBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.26), matSteel);
    winchBox.position.set(0, 0.84, hl + 0.13);
    chassis.add(winchBox);

    const skid = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.10, 0.86), matSteel);
    skid.position.set(0, 0.58, hl - 0.44);
    skid.rotation.x = -0.46;
    chassis.add(skid);

    const bBarTop = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.065, 0.065), matArmorDk);
    bBarTop.position.set(0, 1.32, hl + 0.08);
    chassis.add(bBarTop);

    const geoBPost    = new THREE.BoxGeometry(0.075, 0.50, 0.085);
    const geoShackle  = new THREE.TorusGeometry(0.078, 0.026, 6, 8);
    for (const bx of [-0.58, 0.58]) {
      const bPost = new THREE.Mesh(geoBPost, matArmorDk);
      bPost.position.set(bx, 1.08, hl + 0.08);
      chassis.add(bPost);

      const shackle = new THREE.Mesh(geoShackle, matRedShk);
      shackle.position.set(bx * 0.86, 0.80, hl + 0.17);
      chassis.add(shackle);
    }

    const rBump = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.94, 0.26, 0.28), matArmorDk);
    rBump.position.set(0, 0.82, -hl + 0.04);
    chassis.add(rBump);

    const snorkPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 1.12, 8), matArmorDk);
    snorkPipe.position.set(0.98, 1.72, 1.08);
    snorkPipe.rotation.x = -0.32;
    chassis.add(snorkPipe);

    const snorkCap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.10, 0.14, 8), matArmorDk);
    snorkCap.position.set(0.98, 2.24, 0.90);
    chassis.add(snorkCap);

    const exhPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.060, 1.25, 8), matSteel);
    exhPipe.position.set(-1.12, 1.64, -2.18);
    chassis.add(exhPipe);

    const exhGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.92, 8, 1, true), matArmorDk);
    exhGuard.position.set(-1.12, 1.56, -2.18);
    chassis.add(exhGuard);

    const rDoorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.16, 0.06), matArmorDk);
    rDoorSeam.position.set(0, 1.46, rearZ - 0.02);
    chassis.add(rDoorSeam);

    const spT = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.34, 14), matRubber);
    spT.rotation.x = Math.PI / 2;
    spT.position.set(0.46, 1.34, -hl - 0.06);
    chassis.add(spT);

    const spR = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.36, 10), matArmorDk);
    spR.rotation.x = Math.PI / 2;
    spR.position.set(0.46, 1.34, -hl - 0.06);
    chassis.add(spR);

    const jcan = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.50, 0.20), matArmorMd);
    jcan.position.set(-0.58, 1.32, -hl + 0.02);
    chassis.add(jcan);

    // =========================================================================
    // 5. VARIANT-SPECIFIC ROOF SYSTEMS (HOLLOW BARRELS + HEAT GLOW + ANIMATION)
    // =========================================================================
    const whipAntennas = [];
    const geoWhip = new THREE.CylinderGeometry(0.012, 0.020, 2.2, 5);
    let reconGimbal = null;

    if (isTurret) {
      // KOMODO TURRET: Cockerill CPWS Gen 2 30mm Autocannon Stealth Turret (Jungle #2)
      btrTurretPivot = new THREE.Group();
      btrTurretPivot.position.set(0, roofY, -0.32);
      chassis.add(btrTurretPivot);

      const tRing = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.12, 14), matArmorDk);
      tRing.position.y = 0.06;
      btrTurretPivot.add(tRing);

      const cpVerts = [
        [-0.44, 0.10,  0.88], [ 0.44, 0.10,  0.88],
        [-0.76, 0.10,  0.22], [ 0.76, 0.10,  0.22],
        [-0.74, 0.10, -0.82], [ 0.74, 0.10, -0.82],
        [-0.56, 0.10, -1.04], [ 0.56, 0.10, -1.04],
        [-0.36, 0.58,  0.66], [ 0.36, 0.58,  0.66],
        [-0.58, 0.62,  0.14], [ 0.58, 0.62,  0.14],
        [-0.56, 0.62, -0.74], [ 0.56, 0.62, -0.74],
        [-0.42, 0.58, -0.94], [ 0.42, 0.58, -0.94]
      ];
      const cpFaces = [
        [0, 1, 9, 8], [0, 8, 10, 2], [1, 3, 11, 9],
        [2, 10, 12, 4], [3, 5, 13, 11], [4, 12, 14, 6], [5, 7, 15, 13], [6, 14, 15, 7],
        [8, 9, 11, 10], [10, 11, 13, 12], [12, 13, 15, 14]
      ];
      const cpMesh = this._buildFacetedMesh(cpVerts, cpFaces, matCamo, 0.40);
      cpMesh.castShadow = true;
      btrTurretPivot.add(cpMesh);

      const sPod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.36), matArmorDk);
      sPod.position.set(0.42, 0.76, 0.16);
      btrTurretPivot.add(sPod);

      const sLens = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.06), matLens);
      sLens.position.set(0.42, 0.76, 0.35);
      btrTurretPivot.add(sLens);

      const geoSmkTube = new THREE.CylinderGeometry(0.038, 0.042, 0.34, 6);
      for (const sx of [-1, 1]) {
        for (let tb = 0; tb < 3; tb++) {
          const smk = new THREE.Mesh(geoSmkTube, matArmorDk);
          smk.rotation.x = Math.PI / 2 - 0.42;
          smk.rotation.z = sx * (0.18 + tb * 0.12);
          smk.position.set(sx * (0.64 + tb * 0.04), 0.42 + tb * 0.05, 0.34 - tb * 0.08);
          btrTurretPivot.add(smk);
        }
      }

      btrGunGroup = new THREE.Group();
      btrGunGroup.visible = true;
      btrGunGroup.position.set(0, 0.38, 0.80);
      btrTurretPivot.add(btrGunGroup);

      const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.56), matArmorDk);
      btrGunGroup.add(mantlet);

      const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.88), matArmorMd);
      cradle.position.set(0, 0.02, 0.58);
      btrGunGroup.add(cradle);

      matAutoBarrelHot = matSteel.clone();
      matAutoBarrelHot.emissive = new THREE.Color(0xff3b00);
      matAutoBarrelHot.emissiveIntensity = 0;

      const bore30R = 0.015;
      const barrel30 = makeHollowTubeZ(0.072, bore30R, 2.90, matAutoBarrelHot, 12, true);
      barrel30.position.set(0, 0.02, 0.25);
      btrGunGroup.add(barrel30);
      btrGunGroup.add(makeBoreLinerZ(bore30R, 1.35, 1.80));

      const geoRib = new THREE.CylinderGeometry(0.084, 0.084, 0.06, 10);
      geoRib.rotateX(Math.PI / 2);
      for (let r = 0; r < 5; r++) {
        const rib = new THREE.Mesh(geoRib, matArmorDk);
        rib.position.set(0, 0.02, 1.04 + r * 0.22);
        btrGunGroup.add(rib);
      }

      const mBrake = makeHollowTubeZ(0.095, bore30R * 1.25, 0.40, matAutoBarrelHot, 8, false);
      mBrake.position.set(0, 0.02, 3.04);
      btrGunGroup.add(mBrake);

      const coaxBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.92, 6), matSteel);
      coaxBar.rotation.x = Math.PI / 2;
      coaxBar.position.set(-0.20, 0.02, 0.72);
      btrGunGroup.add(coaxBar);

      btrMuzzleTip = new THREE.Object3D();
      btrMuzzleTip.position.set(0, 0.02, 3.46);
      btrGunGroup.add(btrMuzzleTip);

      btrMuzzleFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 1.35, 7),
        new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.95 })
      );
      btrMuzzleFlash.rotation.x = Math.PI / 2;
      btrMuzzleFlash.position.set(0, 0.02, 4.05);
      btrMuzzleFlash.visible = false;
      btrGunGroup.add(btrMuzzleFlash);
    } else if (isRecon) {
      // KOMODO RECON: Telescoping EO/FLIR Mast + SATCOM Dome + Jungle Camo Roll (Jungle #1)
      const mastHousing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.62), matArmorDk);
      mastHousing.position.set(0, roofY + 0.18, -1.32);
      chassis.add(mastHousing);

      const stg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.78, 10), matArmorMd);
      stg1.position.set(0, roofY + 0.72, -1.32);
      chassis.add(stg1);

      const stg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 0.85, 10), matSteel);
      stg2.position.set(0, roofY + 1.45, -1.32);
      chassis.add(stg2);

      reconGimbal = new THREE.Group();
      reconGimbal.position.set(0, roofY + 2.02, -1.32);

      const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.32), matArmorDk);
      yoke.position.set(0, -0.10, 0);
      reconGimbal.add(yoke);

      const eoPod = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.38, 0.48), matArmorDk);
      eoPod.position.set(0, 0.13, 0);
      eoPod.castShadow = true;
      reconGimbal.add(eoPod);

      const flirLens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10), matGoldOpt);
      flirLens.rotation.x = Math.PI / 2;
      flirLens.position.set(-0.16, 0.14, 0.25);
      reconGimbal.add(flirLens);

      const dayLens = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.08, 10), matLens);
      dayLens.rotation.x = Math.PI / 2;
      dayLens.position.set(0.16, 0.14, 0.25);
      reconGimbal.add(dayLens);
      chassis.add(reconGimbal);

      const satDome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 8), matArmorMd);
      satDome.scale.set(1.0, 0.48, 1.0);
      satDome.position.set(0, roofY + 0.12, -0.10);
      chassis.add(satDome);

      const netRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.45, 10), matNet);
      netRoll.rotation.z = Math.PI / 2;
      netRoll.position.set(0, roofY + 0.18, 0.42);
      chassis.add(netRoll);

      const geoSpringB = new THREE.CylinderGeometry(0.045, 0.055, 0.18, 8);
      for (const ax of [-0.82, 0.82]) {
        const springB = new THREE.Mesh(geoSpringB, matSteel);
        springB.position.set(ax, roofY + 0.09, -2.18);
        chassis.add(springB);

        const antPivot = new THREE.Group();
        antPivot.position.set(ax, roofY + 0.18, -2.18);
        const whip = new THREE.Mesh(geoWhip, matArmorDk);
        whip.position.set(0, 1.10, 0);
        antPivot.add(whip);
        chassis.add(antPivot);
        whipAntennas.push(antPivot);
      }
    } else {
      // KOMODO STD (SHADOW OPS): 360° Shielded 12.7mm HMG Cupola (Stealth Black Camo)
      btrTurretPivot = new THREE.Group();
      btrTurretPivot.position.set(0, roofY, -0.22);
      chassis.add(btrTurretPivot);

      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.58, 0.20, 8), matArmorDk);
      ring.position.set(0, 0.10, 0);
      btrTurretPivot.add(ring);

      const shCenter = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.58, 0.07), matCamo);
      shCenter.position.set(0, 0.44, 0.48);
      shCenter.rotation.x = -0.16;
      btrTurretPivot.add(shCenter);

      const shGlass = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.09), matCabGl);
      shGlass.position.set(0, 0.54, 0.47);
      shGlass.rotation.x = -0.16;
      btrTurretPivot.add(shGlass);

      const geoWing = new THREE.BoxGeometry(0.48, 0.56, 0.065);
      for (const sx of [-1, 1]) {
        const wing = new THREE.Mesh(geoWing, matCamo);
        wing.position.set(sx * 0.48, 0.43, 0.31);
        wing.rotation.y = sx * 0.76;
        btrTurretPivot.add(wing);
      }

      const hatchLid = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.06, 8), matArmorDk);
      hatchLid.position.set(0, 0.52, -0.52);
      hatchLid.rotation.x = 1.35;
      btrTurretPivot.add(hatchLid);

      btrGunGroup = new THREE.Group();
      btrGunGroup.visible = true;
      btrGunGroup.position.set(0, 0.54, 0.54);
      btrTurretPivot.add(btrGunGroup);

      const hmgRec = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.72), matArmorDk);
      hmgRec.position.set(0, 0, 0.06);
      btrGunGroup.add(hmgRec);

      const hmgJkt = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.48, 8), matArmorDk);
      hmgJkt.rotation.x = Math.PI / 2;
      hmgJkt.position.set(0, 0.02, 0.62);
      btrGunGroup.add(hmgJkt);

      matAutoBarrelHot = matSteel.clone();
      matAutoBarrelHot.emissive = new THREE.Color(0xff3b00);
      matAutoBarrelHot.emissiveIntensity = 0;

      const bore127R = 0.007;
      const hmgBar = makeHollowTubeZ(0.036, bore127R, 1.38, matAutoBarrelHot, 8, false);
      hmgBar.position.set(0, 0.02, 0.55);
      btrGunGroup.add(hmgBar);

      const hmgFlashHider = makeHollowTubeZ(0.046, bore127R * 1.4, 0.18, matArmorDk, 8, false);
      hmgFlashHider.position.set(0, 0.02, 1.89);
      btrGunGroup.add(hmgFlashHider);

      const ammoCan = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.30), matArmorMd);
      ammoCan.position.set(-0.20, -0.04, 0.02);
      btrGunGroup.add(ammoCan);

      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.14), matBrass);
      belt.position.set(-0.11, 0.02, 0.02);
      btrGunGroup.add(belt);

      btrMuzzleTip = new THREE.Object3D();
      btrMuzzleTip.position.set(0, 0.02, 2.08);
      btrGunGroup.add(btrMuzzleTip);

      btrMuzzleFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.98, 7),
        new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.94 })
      );
      btrMuzzleFlash.rotation.x = Math.PI / 2;
      btrMuzzleFlash.position.set(0, 0.02, 2.52);
      btrMuzzleFlash.visible = false;
      btrGunGroup.add(btrMuzzleFlash);

      const antPivot = new THREE.Group();
      antPivot.position.set(-0.80, roofY, -2.18);
      const whip = new THREE.Mesh(geoWhip, matArmorDk);
      whip.position.set(0, 1.10, 0);
      antPivot.add(whip);
      chassis.add(antPivot);
      whipAntennas.push(antPivot);
    }

    // =========================================================================
    // 6. LIVE ANIMATION HELPER (Recon EO/FLIR scan & antenna whip sway)
    // =========================================================================
    ctx.komodoAnim = (dt = 0.016, animState = {}) => {
      const t = (ctx._komodoTime = (ctx._komodoTime || 0) + dt);
      const speed = Math.abs(animState.speed || 0);
      const accel = animState.accel || 0;

      if (reconGimbal) {
        reconGimbal.rotation.y = Math.sin(t * 1.1) * 0.45;
      }

      const sway = Math.sin(t * 3.1) * 0.02 + Math.min(0.16, speed * 0.004 + accel * 0.014);
      whipAntennas.forEach((ant, idx) => {
        const sign = idx === 0 ? 1 : -1;
        ant.rotation.x = -sway;
        ant.rotation.z = sign * Math.cos(t * 2.3 + idx) * 0.02;
      });
    };

    cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
    this._addMirrors(chassis, hw + 0.04, 1.68, 1.12, matArmorDk, matRubber, 0.26);
  }

  Object.assign(ctx, {
    cockpit,
    btrTurretPivot,
    btrGunGroup,
    btrMuzzleFlash,
    btrMuzzleTip,
    tankTurretPivot,
    tankGunPitch,
    tankBarrelSlide,
    tankMainFlash,
    tankCoaxFlash,
    trackSys,
    tankDriverHoodMesh,
    tankUpgVisuals,
    tankXrayAnim,
    gradTurretPivot,
    gradPodPitch,
    gradFlashMesh,
    shilkaTurretPivot,
    shilkaGunPitch,
    shilkaBarrels,
    shilkaRadarDish,
    shilkaFlashes,
    shilkaXrayAnim,
    p140SturmGroup,
    p140ApsFlash,
    p140XrayAnim,
    p140RwsPivot,
    p140RwsGunPitch,
    p140RwsMuzzleTip,
    matMainBarrelHot,
    matAutoBarrelHot,
    plateText,
    hlY,
    hlZ,
    hlSpread,
    roundHL
  });
});
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("komodo_std", { arch: "military", style: "military_apc",   rhd: true,  beltY: 1.38, roofY: 2.08, seatZ:  0.35, yFloor: 0.96, cabW: 1.92, windZ: 1.15, windY: 1.66, windTilt: -0.45 });
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("komodo_recon", { arch: "military", style: "military_apc",   rhd: true,  beltY: 1.40, roofY: 2.12, seatZ:  0.32, yFloor: 0.98, cabW: 1.94, windZ: 1.10, windY: 1.68, windTilt: -0.45 });
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("komodo_turret", { arch: "military", style: "military_apc",   rhd: true,  beltY: 1.38, roofY: 2.08, seatZ:  0.35, yFloor: 0.96, cabW: 1.92, windZ: 1.15, windY: 1.66, windTilt: -0.45 });
