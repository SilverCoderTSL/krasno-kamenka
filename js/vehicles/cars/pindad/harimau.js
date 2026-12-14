// Auto-modularized vehicle builder: harimau (Pindad Harimau / Kaplan MT 105mm Medium Tank — Full Revamp v7)
KK.VehicleBuilder.registerCar("harimau", function(ctx) {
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
    plateText = "HARIMAU";
    roundHL = false;
    hlY = 1.24;
    hlZ = 3.44;
    hlSpread = 1.24;

    // Blueprint-aligned proportions (9.105m overall length with gun forward)
    const BP = {
      hullRearZ: -3.48,
      hullFrontZ: 3.56,
      hullDeckY: 1.48,
      skirtOuterX: 1.64,
      trackCenterX: 1.36,
      trackWidth: 0.54,
      roadWheelZ: [-2.18, -1.31, -0.44, 0.43, 1.30, 2.16],
      roadWheelY: 0.77,
      roadWheelR: 0.365,
      idlerZ: 3.08,
      idlerY: 0.87,
      sprocketZ: -3.04,
      sprocketY: 0.89,
      turretPivotY: 1.50,
      turretPivotZ: -0.05,
      turretRoofH: 0.82,
      gunPivotY: 0.42,
      gunPivotZ: 1.38,
      barrelLen: 4.22,
      bore105R: 0.064
    };

    // =========================================================================
    // 1. HOLLOW BORE & SHARED GEOMETRY HELPERS
    // =========================================================================
    const _boreTubeCache = new Map();
    const getHollowTubeGeoZ = (rOuter, rInner, length, radialSegs = 22) => {
      const clampedIn = Math.max(0.004, Math.min(rInner, rOuter * 0.86));
      const key = `${rOuter.toFixed(4)}_${clampedIn.toFixed(4)}_${length.toFixed(4)}_${radialSegs}`;
      if (_boreTubeCache.has(key)) return _boreTubeCache.get(key);

      const halfL = length * 0.5;
      const pts = [
        new THREE.Vector2(clampedIn, -halfL),
        new THREE.Vector2(rOuter, -halfL),
        new THREE.Vector2(rOuter, halfL),
        new THREE.Vector2(clampedIn, halfL),
        new THREE.Vector2(clampedIn, -halfL)
      ];
      const geo = new THREE.LatheGeometry(pts, radialSegs);
      geo.rotateX(Math.PI / 2);
      geo.translate(0, 0, halfL);
      geo.computeVertexNormals();
      _boreTubeCache.set(key, geo);
      return geo;
    };

    const makeHollowTubeZ = (rOuter, rInner, length, mat, radialSegs = 22, castShadow = false) => {
      const mesh = new THREE.Mesh(getHollowTubeGeoZ(rOuter, rInner, length, radialSegs), mat);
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
      const geo = new THREE.CylinderGeometry(rLiner, rLiner, length, 14, 1, true);
      geo.rotateX(Math.PI / 2);
      const mesh = new THREE.Mesh(geo, matBoreDark);
      mesh.position.z = zOffset + length * 0.5;
      return mesh;
    };

    // =========================================================================
    // 2. TNI-AD 3-TONE JUNGLE CAMO, ARMOR BUMP & STENCIL DECALS
    // =========================================================================
    const seededRand = (seedInit) => {
      let s = seedInit >>> 0;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    };

    const makeHarimauCamoTex = (seed = 0x105B) => {
      const cv = document.createElement("canvas");
      cv.width = 512;
      cv.height = 256;
      const g = cv.getContext("2d");
      const rand = seededRand(seed);

      // Base TNI-AD olive green
      g.fillStyle = "#4d643b";
      g.fillRect(0, 0, 512, 256);

      // Organic 3-tone Indonesian jungle camo patches (olive, matte black, dark brown-grey)
      const patches = [
        { col: "#171c16", pts: [[0, 0], [128, 0], [108, 86], [42, 134], [0, 96]] },
        { col: "#627b4b", pts: [[124, 0], [270, 0], [244, 92], [156, 122], [108, 82]] },
        { col: "#1a2019", pts: [[266, 0], [412, 0], [386, 108], [294, 128], [244, 80]] },
        { col: "#4a4334", pts: [[406, 0], [512, 0], [512, 120], [434, 134], [386, 94]] },
        { col: "#4c4435", pts: [[0, 96], [68, 122], [96, 214], [34, 256], [0, 256]] },
        { col: "#161b15", pts: [[68, 122], [190, 106], [218, 204], [144, 256], [34, 256]] },
        { col: "#546c41", pts: [[190, 106], [342, 112], [358, 218], [262, 256], [144, 256]] },
        { col: "#181d17", pts: [[342, 112], [512, 120], [512, 256], [262, 256]] }
      ];
      for (const p of patches) {
        g.fillStyle = p.col;
        g.beginPath();
        g.moveTo(p.pts[0][0], p.pts[0][1]);
        for (let k = 1; k < p.pts.length; k++) g.lineTo(p.pts[k][0], p.pts[k][1]);
        g.closePath();
        g.fill();
      }

      // Subtle weathering scratches & field wear
      for (let i = 0; i < 240; i++) {
        const x1 = rand() * 512;
        const y1 = rand() * 256;
        const len = 3 + rand() * 14;
        const ang = (rand() - 0.5) * 1.4;
        g.strokeStyle = rand() > 0.45 ? "rgba(195, 205, 185, 0.16)" : "rgba(10, 14, 10, 0.28)";
        g.lineWidth = 0.8 + rand() * 1.1;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x1 + Math.cos(ang) * len, y1 + Math.sin(ang) * len);
        g.stroke();
      }

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 4;
      return tex;
    };

    const makeArmorBumpTex = () => {
      const cv = document.createElement("canvas");
      cv.width = 256;
      cv.height = 256;
      const g = cv.getContext("2d");
      const rand = seededRand(0x3105);

      g.fillStyle = "#808080";
      g.fillRect(0, 0, 256, 256);

      for (let i = 0; i < 3600; i++) {
        const x = Math.floor(rand() * 256);
        const y = Math.floor(rand() * 256);
        const v = 94 + Math.floor(rand() * 68);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, y, 2, 2);
      }

      g.strokeStyle = "#b4b4b4";
      g.lineWidth = 2;
      g.strokeRect(8, 8, 240, 240);

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(6, 6);
      return tex;
    };

    // Crisp white HARIMAU hull stencil matching real TNI-AD vehicle
    const makeHullStencilTex = () => {
      const cv = document.createElement("canvas");
      cv.width = 512;
      cv.height = 128;
      const g = cv.getContext("2d");
      g.clearRect(0, 0, 512, 128);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "rgba(8, 12, 8, 0.45)";
      g.font = "italic 900 76px sans-serif";
      g.fillText("HARIMAU", 258, 67);
      g.fillStyle = "#f2f5f0";
      g.fillText("HARIMAU", 255, 64);
      const tex = new THREE.CanvasTexture(cv);
      tex.anisotropy = 8;
      return tex;
    };

    // White pindad turret script decal
    const makePindadStencilTex = () => {
      const cv = document.createElement("canvas");
      cv.width = 256;
      cv.height = 96;
      const g = cv.getContext("2d");
      g.clearRect(0, 0, 256, 96);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "rgba(8, 12, 8, 0.45)";
      g.font = "italic bold 44px Georgia, serif";
      g.fillText("pindad", 130, 50);
      g.fillStyle = "#f0f4ee";
      g.fillText("pindad", 128, 48);
      const tex = new THREE.CanvasTexture(cv);
      tex.anisotropy = 8;
      return tex;
    };

    const camoTex       = makeHarimauCamoTex(0x105B);
    const armBump       = makeArmorBumpTex();
    const hullDecalTex  = makeHullStencilTex();
    const pindadDecalTx = makePindadStencilTex();

    const camoTint = basePaintColor.clone().lerp(new THREE.Color(0xffffff), 0.74);
    const matCamo = new THREE.MeshStandardMaterial({
      map: camoTex,
      color: camoTint,
      bumpMap: armBump,
      bumpScale: 0.016,
      roughness: 0.68,
      metalness: 0.26,
      transparent: true,
      opacity: 1.0
    });
    const matHullDecal = new THREE.MeshStandardMaterial({
      map: hullDecalTex,
      transparent: true,
      opacity: 1.0,
      roughness: 0.55,
      metalness: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    const matPindadDecal = new THREE.MeshStandardMaterial({
      map: pindadDecalTx,
      transparent: true,
      opacity: 1.0,
      roughness: 0.55,
      metalness: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    const matArmorDk = new THREE.MeshStandardMaterial({
      color: 0x1a2018,
      bumpMap: armBump,
      bumpScale: 0.015,
      roughness: 0.74,
      metalness: 0.46,
      transparent: true,
      opacity: 1.0
    });
    const matArmorMd = new THREE.MeshStandardMaterial({
      color: 0x35442d,
      bumpMap: armBump,
      bumpScale: 0.015,
      roughness: 0.68,
      metalness: 0.34,
      transparent: true,
      opacity: 1.0
    });
    const matSkirtRub = new THREE.MeshStandardMaterial({
      color: 0x181b1a,
      roughness: 0.90,
      metalness: 0.16,
      transparent: true,
      opacity: 1.0
    });
    const matSteel   = new THREE.MeshStandardMaterial({ color: 0x525b65, roughness: 0.36, metalness: 0.85 });
    const matTrack   = new THREE.MeshStandardMaterial({ color: 0x16191c, roughness: 0.90, metalness: 0.44 });
    const matGrouser = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.48, metalness: 0.84 });
    const matLens    = new THREE.MeshStandardMaterial({ color: 0x13384d, emissive: 0x0b4b69, emissiveIntensity: 0.72, roughness: 0.10, metalness: 0.86 });
    const matAmber   = new THREE.MeshStandardMaterial({ color: 0xe6951d, emissive: 0xc96f08, emissiveIntensity: 0.82, roughness: 0.14, metalness: 0.72 });
    const matWhiteHL = new THREE.MeshStandardMaterial({ color: 0xe8f4ff, emissive: 0xaad4ff, emissiveIntensity: 0.78, roughness: 0.12, metalness: 0.65 });
    const matTailRed = new THREE.MeshStandardMaterial({ color: 0xb81d1d, emissive: 0x6e0d0d, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.40 });
    const matNet     = new THREE.MeshStandardMaterial({ color: 0x364a2a, roughness: 0.96 });

    const armorShellMats = [matCamo, matHullDecal, matPindadDecal, matArmorDk, matArmorMd, matSkirtRub];
    if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
    chassis.userData.extraShellMats.push(...armorShellMats, matSteel, matRubber);

    // =========================================================================
    // 3. REVAMPED HULL: STEPPED GLACIS, BOLTED SIDES, 3 ACCESS PANELS & SKIRTS
    // =========================================================================
    const hullVerts = [
      [-1.02, 0.56,  2.72], [ 1.02, 0.56,  2.72],
      [-1.04, 0.56, -3.28], [ 1.04, 0.56, -3.28],
      [-1.24, 1.14,  3.56], [ 1.24, 1.14,  3.56],
      [-1.26, 1.18, -3.48], [ 1.26, 1.18, -3.48],
      [-1.26, 1.48,  2.18], [ 1.26, 1.48,  2.18],
      [-1.26, 1.48, -3.22], [ 1.26, 1.48, -3.22]
    ];
    const hullFaces = [
      [0, 1, 5, 4], [4, 5, 9, 8],
      [8, 9, 11, 10],
      [2, 3, 7, 6], [6, 7, 11, 10],
      [0, 4, 6, 2], [4, 8, 10, 6],
      [1, 3, 7, 5], [5, 7, 11, 9],
      [0, 2, 3, 1]
    ];
    const hullMesh = this._buildFacetedMesh(hullVerts, hullFaces, matCamo, 0.24);
    hullMesh.castShadow = true;
    chassis.add(hullMesh);

    // Stepped lower glacis & front eyebrow lip
    const lowerGlacis = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.14, 0.96), matArmorDk);
    lowerGlacis.position.set(0, 0.84, 3.12);
    lowerGlacis.rotation.x = 0.62;
    lowerGlacis.castShadow = true;
    chassis.add(lowerGlacis);

    const noseLip = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.08, 0.34), matArmorMd);
    noseLip.position.set(0, 1.15, 3.44);
    chassis.add(noseLip);

    // Glacis armor bolts
    const geoBolt = new THREE.CylinderGeometry(0.015, 0.015, 0.026, 6);
    for (let row = 0; row < 3; row++) {
      const zRow = 3.22 - row * 0.38;
      const yRow = 1.20 + row * 0.085;
      for (let col = -4; col <= 4; col++) {
        if (row === 0 && Math.abs(col) <= 1) continue;
        const bolt = new THREE.Mesh(geoBolt, matSteel);
        bolt.position.set(col * 0.26, yRow, zRow);
        bolt.rotation.x = 0.28;
        chassis.add(bolt);
      }
    }

    // Driver's recessed vision slot & 3 angled periscopes
    const drvRecess = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.15, 0.58), matArmorDk);
    drvRecess.position.set(0, 1.51, 2.34);
    chassis.add(drvRecess);

    const drvVisorBar = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.04, 0.12), matArmorMd);
    drvVisorBar.position.set(0, 1.62, 2.54);
    chassis.add(drvVisorBar);

    const geoPeriBody = new THREE.BoxGeometry(0.19, 0.095, 0.14);
    const geoPeriHood = new THREE.BoxGeometry(0.20, 0.024, 0.16);
    const geoPeriLens = new THREE.BoxGeometry(0.15, 0.058, 0.03);
    for (const [px, ry] of [[-0.28, -0.30], [0, 0], [0.28, 0.30]]) {
      const zOff = Math.abs(px) * 0.24;
      const peri = new THREE.Mesh(geoPeriBody, matArmorDk);
      peri.position.set(px, 1.57, 2.52 - zOff);
      peri.rotation.y = ry;
      chassis.add(peri);

      const hood = new THREE.Mesh(geoPeriHood, matSteel);
      hood.position.set(px, 1.625, 2.52 - zOff);
      hood.rotation.y = ry;
      chassis.add(hood);

      const pGl = new THREE.Mesh(geoPeriLens, matLens);
      pGl.position.set(px, 1.57, 2.592 - zOff);
      pGl.rotation.y = ry;
      chassis.add(pGl);
    }

    // Side mirrors, shackles, dual-lens LED/amber headlight pods, side panels & skirts
    const geoMirrorArm  = new THREE.CylinderGeometry(0.015, 0.018, 0.32, 6);
    const geoMirrorHead = new THREE.BoxGeometry(0.06, 0.28, 0.15);
    const geoShackle    = new THREE.TorusGeometry(0.105, 0.032, 6, 12);
    const geoShkBracket = new THREE.BoxGeometry(0.13, 0.15, 0.11);
    const geoHlPod      = new THREE.BoxGeometry(0.42, 0.19, 0.26);
    const geoHlRing     = new THREE.CylinderGeometry(0.044, 0.044, 0.03, 12);
    geoHlRing.rotateX(Math.PI / 2);
    const geoUpperSide  = new THREE.BoxGeometry(0.10, 0.56, 6.24);
    const geoHullPanel  = new THREE.BoxGeometry(0.055, 0.42, 0.92);
    const geoPanelFrame = new THREE.BoxGeometry(0.03, 0.45, 0.96);
    const geoPanelLatch = new THREE.BoxGeometry(0.035, 0.065, 0.08);
    const geoSkirtMod   = new THREE.BoxGeometry(0.11, 0.40, 0.96);
    const geoSkirtCap   = new THREE.BoxGeometry(0.16, 0.10, 0.96);
    const geoSkirtHinge = new THREE.BoxGeometry(0.045, 0.43, 0.055);
    const geoHullDecPl  = new THREE.PlaneGeometry(1.56, 0.38);
    const geoFMud       = new THREE.BoxGeometry(0.64, 0.10, 0.58);
    const geoRearLight  = new THREE.BoxGeometry(0.24, 0.14, 0.06);

    for (const sx of [-1, 1]) {
      // Folding side mirror
      const mArm = new THREE.Mesh(geoMirrorArm, matArmorDk);
      mArm.position.set(sx * 1.54, 1.43, 3.28);
      chassis.add(mArm);

      const mHead = new THREE.Mesh(geoMirrorHead, matArmorDk);
      mHead.position.set(sx * 1.56, 1.62, 3.28);
      mHead.rotation.y = -sx * 0.24;
      chassis.add(mHead);

      // Front tow shackle
      const shkBrk = new THREE.Mesh(geoShkBracket, matArmorDk);
      shkBrk.position.set(sx * 0.86, 1.03, 3.48);
      chassis.add(shkBrk);

      const sh = new THREE.Mesh(geoShackle, matSteel);
      sh.position.set(sx * 0.86, 1.03, 3.56);
      chassis.add(sh);

      // Recessed dual-lens headlight pod (white LED + amber turn/marker)
      const hlPod = new THREE.Mesh(geoHlPod, matArmorDk);
      hlPod.position.set(sx * 1.24, 1.25, 3.34);
      chassis.add(hlPod);

      const hlWhite = new THREE.Mesh(geoHlRing, matWhiteHL);
      hlWhite.position.set(sx * 1.15, 1.25, 3.47);
      chassis.add(hlWhite);

      const hlAmber = new THREE.Mesh(geoHlRing, matAmber);
      hlAmber.position.set(sx * 1.32, 1.25, 3.47);
      chassis.add(hlAmber);

      // Bolted upper hull side cheek armor
      const upperSide = new THREE.Mesh(geoUpperSide, matCamo);
      upperSide.position.set(sx * 1.56, 1.38, -0.18);
      upperSide.castShadow = true;
      chassis.add(upperSide);

      // 3 recessed rear-side access panels (matches rear 3D render & blueprint)
      for (const pz of [-0.46, -1.56, -2.66]) {
        const frame = new THREE.Mesh(geoPanelFrame, matArmorDk);
        frame.position.set(sx * 1.615, 1.37, pz);
        chassis.add(frame);

        const panel = new THREE.Mesh(geoHullPanel, matArmorMd);
        panel.position.set(sx * 1.625, 1.37, pz);
        chassis.add(panel);

        for (const lz of [-0.34, 0.34]) {
          const latch = new THREE.Mesh(geoPanelLatch, matSteel);
          latch.position.set(sx * 1.655, 1.37, pz + lz);
          chassis.add(latch);
        }
      }

      // Crisp white HARIMAU hull stencil on forward-mid upper side
      const hDec = new THREE.Mesh(geoHullDecPl, matHullDecal);
      hDec.position.set(sx * 1.618, 1.39, 0.96);
      hDec.rotation.y = sx * Math.PI * 0.5;
      chassis.add(hDec);

      // Segmented lower rubber/steel side skirts with vertical hinge straps (lowered cleanly over roadwheels #2)
      for (let p = 0; p < 6; p++) {
        const pz = 2.68 - p * 1.07;
        const mod = new THREE.Mesh(geoSkirtMod, matSkirtRub);
        mod.position.set(sx * BP.skirtOuterX, 0.68, pz);
        mod.scale.y = 1.45;
        mod.castShadow = true;
        chassis.add(mod);

        const cap = new THREE.Mesh(geoSkirtCap, matArmorDk);
        cap.position.set(sx * 1.60, 0.99, pz);
        cap.rotation.z = sx * 0.28;
        chassis.add(cap);

        const hinge = new THREE.Mesh(geoSkirtHinge, matArmorMd);
        hinge.position.set(sx * (BP.skirtOuterX + 0.058), 0.69, pz + 0.44);
        hinge.scale.y = 1.42;
        chassis.add(hinge);
      }

      // Front mudguard
      const fMud = new THREE.Mesh(geoFMud, matArmorDk);
      fMud.position.set(sx * 1.36, 1.19, 3.36);
      fMud.rotation.x = 0.28;
      chassis.add(fMud);

      // Rear taillight cluster
      const rLight = new THREE.Mesh(geoRearLight, matArmorDk);
      rLight.position.set(sx * 1.32, 1.46, -3.50);
      chassis.add(rLight);

      const rLens = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.02), matTailRed);
      rLens.position.set(sx * 1.32, 1.46, -3.535);
      chassis.add(rLens);
    }

    // =========================================================================
    // 4. REAR POWERPACK DECK, LOUVER BOXES, DUAL FANS, JERRYCANS & TOW PINTLE
    // =========================================================================
    const deckBase = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.09, 2.28), matArmorDk);
    deckBase.position.set(0, 1.52, -2.06);
    chassis.add(deckBase);

    // Raised left/right engine louver boxes
    for (const lx of [-0.72, 0.72]) {
      const lBox = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.11, 1.12), matArmorMd);
      lBox.position.set(lx, 1.58, -1.68);
      chassis.add(lBox);
    }

    const geoFanRing  = new THREE.CylinderGeometry(0.41, 0.43, 0.08, 14);
    const geoFanBlade = new THREE.BoxGeometry(0.055, 0.66, 0.024);
    const coolingFans = [];
    for (const fx of [-0.55, 0.55]) {
      const fanRing = new THREE.Mesh(geoFanRing, matSteel);
      fanRing.position.set(fx, 1.56, -2.54);
      chassis.add(fanRing);

      const fanRotor = new THREE.Group();
      fanRotor.position.set(fx, 1.57, -2.54);
      for (let b = 0; b < 4; b++) {
        const blade = new THREE.Mesh(geoFanBlade, matArmorDk);
        blade.rotation.y = (b * Math.PI) / 4;
        fanRotor.add(blade);
      }
      chassis.add(fanRotor);
      coolingFans.push(fanRotor);
    }

    const geoSlat = new THREE.BoxGeometry(2.14, 0.032, 0.095);
    for (let g = 0; g < 6; g++) {
      const slat = new THREE.Mesh(geoSlat, matSteel);
      slat.position.set(0, 1.64, -1.24 - g * 0.17);
      chassis.add(slat);
    }

    // Rear jerrycans with retaining straps
    const geoJerrycan = new THREE.BoxGeometry(0.34, 0.46, 0.18);
    const geoStrap    = new THREE.BoxGeometry(0.36, 0.035, 0.20);
    const geoCanCap   = new THREE.CylinderGeometry(0.032, 0.032, 0.04, 8);
    for (const jx of [-0.94, 0.94]) {
      const jc = new THREE.Mesh(geoJerrycan, matCamo);
      jc.position.set(jx, 1.22, -3.58);
      jc.castShadow = true;
      chassis.add(jc);

      const st = new THREE.Mesh(geoStrap, matSteel);
      st.position.set(jx, 1.22, -3.58);
      chassis.add(st);

      const cap = new THREE.Mesh(geoCanCap, matArmorDk);
      cap.position.set(jx + 0.08, 1.46, -3.58);
      chassis.add(cap);
    }

    const rearEye = new THREE.Mesh(geoShackle, matSteel);
    rearEye.position.set(0, 0.85, -3.52);
    chassis.add(rearEye);

    // =========================================================================
    // 5. 6x DUAL ROADWHEELS + RETURN ROLLERS + TRACKS
    // =========================================================================
    const geoTireBand  = new THREE.CylinderGeometry(BP.roadWheelR, BP.roadWheelR, BP.trackWidth, 18);
    geoTireBand.rotateZ(Math.PI / 2);
    const geoWheelRim  = new THREE.CylinderGeometry(0.285, 0.285, BP.trackWidth + 0.02, 16);
    geoWheelRim.rotateZ(Math.PI / 2);
    const geoBoltRing  = new THREE.TorusGeometry(0.18, 0.014, 6, 12);
    geoBoltRing.rotateY(Math.PI / 2);
    const geoWheelHub  = new THREE.CylinderGeometry(0.11, 0.12, BP.trackWidth + 0.06, 12);
    geoWheelHub.rotateZ(Math.PI / 2);
    const idlerGeo     = new THREE.CylinderGeometry(0.35, 0.35, 0.52, 14);
    idlerGeo.rotateZ(Math.PI / 2);
    const sprockGeo    = new THREE.CylinderGeometry(0.39, 0.39, 0.54, 14);
    sprockGeo.rotateZ(Math.PI / 2);
    const rollerGeo    = new THREE.CylinderGeometry(0.11, 0.11, 0.48, 8);
    rollerGeo.rotateZ(Math.PI / 2);

    const trackIdlers = [];
    const trackSprockets = [];
    const roadWheelMeshes = [];
    const roadWheelsL = [], roadWheelsR = [];
    const rollersL = [], rollersR = [];
    const geoHarimauRib = new THREE.BoxGeometry(BP.trackWidth + 0.035, 0.032, 0.48);
    const geoSprockSpoke = new THREE.BoxGeometry(0.56, 0.045, 0.64);

    for (const sx of [-1, 1]) {
      const tx = sx * BP.trackCenterX;

      const idl = new THREE.Group();
      idl.position.set(tx, BP.idlerY, BP.idlerZ);
      idl.add(new THREE.Mesh(idlerGeo, matSteel));
      const idlBar = new THREE.Mesh(geoSprockSpoke, matArmorDk);
      idlBar.scale.set(0.95, 0.9, 0.85);
      idl.add(idlBar);
      chassis.add(idl);
      trackIdlers.push(idl);

      const spr = new THREE.Group();
      spr.position.set(tx, BP.sprocketY, BP.sprocketZ);
      spr.add(new THREE.Mesh(sprockGeo, matSteel));
      for (let sp = 0; sp < 2; sp++) {
        const sBar = new THREE.Mesh(geoSprockSpoke, matArmorDk);
        sBar.rotation.x = sp * Math.PI * 0.5;
        spr.add(sBar);
      }
      chassis.add(spr);
      trackSprockets.push(spr);

      for (const rz of [1.65, 0.0, -1.65]) {
        const rol = new THREE.Mesh(rollerGeo, matArmorDk);
        rol.position.set(tx, 1.17, rz);
        chassis.add(rol);
        if (sx < 0) rollersL.push(rol); else rollersR.push(rol);
      }

      for (const wz of BP.roadWheelZ) {
        const rwGroup = new THREE.Group();
        rwGroup.position.set(tx, BP.roadWheelY, wz);
        rwGroup.userData.baseY = BP.roadWheelY;
        rwGroup.userData.wheelR = BP.roadWheelR;

        rwGroup.add(new THREE.Mesh(geoTireBand, matRubber));
        rwGroup.add(new THREE.Mesh(geoWheelRim, matCamo));
        rwGroup.add(new THREE.Mesh(geoWheelHub, matSteel));

        for (let sp = 0; sp < 3; sp++) {
          const rib = new THREE.Mesh(geoHarimauRib, matArmorDk);
          rib.rotation.x = (sp * Math.PI) / 3;
          rwGroup.add(rib);
        }

        for (const sideS of [-1, 1]) {
          const bRing = new THREE.Mesh(geoBoltRing, matSteel);
          bRing.position.x = sideS * (BP.trackWidth * 0.5 + 0.012);
          rwGroup.add(bRing);
        }

        chassis.add(rwGroup);
        roadWheelMeshes.push(rwGroup);
        if (sx < 0) roadWheelsL.push(rwGroup); else roadWheelsR.push(rwGroup);
      }
    }

    const geoTrackSpan  = new THREE.BoxGeometry(BP.trackWidth, 0.075, 0.96);
    const geoTrackCleat = new THREE.BoxGeometry(BP.trackWidth + 0.04, 0.052, 0.12);

    const makeTrackSide = (sx) => {
      const tx = sx * BP.trackCenterX;
      const loopSpans = [];
      const cleats = [];
      for (let k = 0; k < 16; k++) {
        const seg = new THREE.Mesh(geoTrackSpan, matTrack);
        seg.castShadow = false;
        seg.receiveShadow = true;
        root.add(seg);
        loopSpans.push(seg);
      }
      for (let c = 0; c < 36; c++) {
        const cl = new THREE.Mesh(geoTrackCleat, matGrouser);
        cl.castShadow = false;
        cl.receiveShadow = false;
        root.add(cl);
        cleats.push(cl);
      }
      return { sx, tx, loopSpans, cleats };
    };

    trackSys = {
      left: makeTrackSide(-1),
      right: makeTrackSide(1),
      idlers: trackIdlers,
      sprockets: trackSprockets,
      roadWheelsL,
      roadWheelsR,
      rollersL,
      rollersR
    };

    // =========================================================================
    // 6. COCKERILL 3105 TURRET: CHEEKS, BUSTLE, SIGHTS, RWS & FLEX ANTENNAS
    // =========================================================================
    tankTurretPivot = new THREE.Group();
    tankTurretPivot.position.set(0, BP.turretPivotY, BP.turretPivotZ);
    chassis.add(tankTurretPivot);

    const turRing = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.22, 0.10, 18), matArmorDk);
    turRing.position.set(0, 0.04, 0.02);
    tankTurretPivot.add(turRing);

    // Faceted Cockerill 3105 turret hull
    const c3105Verts = [
      [-0.52, 0.10,  1.58], [ 0.52, 0.10,  1.58],
      [-1.22, 0.10,  0.54], [ 1.22, 0.10,  0.54],
      [-1.18, 0.10, -1.16], [ 1.18, 0.10, -1.16],
      [-0.98, 0.26, -2.54], [ 0.98, 0.26, -2.54],

      [-0.50, 0.46,  1.88], [ 0.50, 0.46,  1.88],
      [-1.38, 0.48,  0.62], [ 1.38, 0.48,  0.62],
      [-1.32, 0.50, -1.18], [ 1.32, 0.50, -1.18],
      [-1.10, 0.54, -2.66], [ 1.10, 0.54, -2.66],

      [-0.46, 0.78,  1.34], [ 0.46, 0.78,  1.34],
      [-1.08, BP.turretRoofH,  0.48], [ 1.08, BP.turretRoofH,  0.48],
      [-1.06, BP.turretRoofH, -1.12], [ 1.06, BP.turretRoofH, -1.12],
      [-0.94, BP.turretRoofH, -2.56], [ 0.94, BP.turretRoofH, -2.56]
    ];
    const c3105Faces = [
      [0, 1, 9, 8], [8, 9, 17, 16],
      [0, 8, 10, 2], [8, 16, 18, 10], [1, 3, 11, 9], [9, 11, 19, 17],
      [2, 10, 12, 4], [10, 18, 20, 12], [3, 5, 13, 11], [11, 13, 21, 19],
      [4, 12, 14, 6], [12, 20, 22, 14], [5, 7, 15, 13], [13, 15, 23, 21],
      [6, 14, 15, 7], [14, 22, 23, 15],
      [16, 17, 19, 18], [18, 19, 21, 20], [20, 21, 23, 22],
      [0, 2, 3, 1], [2, 4, 5, 3], [4, 6, 7, 5]
    ];
    const turretMesh = this._buildFacetedMesh(c3105Verts, c3105Faces, matCamo, 0.30);
    turretMesh.castShadow = true;
    tankTurretPivot.add(turretMesh);

    // Prominent rear bustle overhang box with blow-out roof panels
    const bustleBox = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.46, 0.72), matCamo);
    bustleBox.position.set(0, 0.56, -2.78);
    bustleBox.castShadow = true;
    tankTurretPivot.add(bustleBox);

    for (const bx of [-0.46, 0.46]) {
      const blowPanel = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.045, 0.62), matArmorDk);
      blowPanel.position.set(bx, 0.81, -2.78);
      tankTurretPivot.add(blowPanel);
    }

    const geoCheekWedge = new THREE.BoxGeometry(0.11, 0.38, 1.10);
    const geoSmokeTube  = new THREE.CylinderGeometry(0.042, 0.046, 0.36, 8);
    const geoTurRail    = new THREE.CylinderGeometry(0.014, 0.014, 0.92, 6);
    geoTurRail.rotateX(Math.PI / 2);
    const geoPindadPl   = new THREE.PlaneGeometry(0.58, 0.22);

    // Segmented whip antennas for smooth dynamic wire flex
    const whipAntennaChains = [];
    const segLen = 0.78;
    const geoAntSeg = new THREE.CylinderGeometry(0.011, 0.016, segLen, 5);

    for (const sx of [-1, 1]) {
      const chWedge = new THREE.Mesh(geoCheekWedge, matArmorMd);
      chWedge.position.set(sx * 1.22, 0.43, 1.06);
      chWedge.rotation.y = sx * 0.54;
      chWedge.rotation.z = -sx * 0.22;
      chWedge.castShadow = true;
      tankTurretPivot.add(chWedge);

      const tRail = new THREE.Mesh(geoTurRail, matSteel);
      tRail.position.set(sx * 1.36, 0.57, -0.42);
      tankTurretPivot.add(tRail);

      // Pindad turret side stencil
      const pDec = new THREE.Mesh(geoPindadPl, matPindadDecal);
      pDec.position.set(sx * 1.35, 0.52, -0.78);
      pDec.rotation.y = sx * Math.PI * 0.5;
      tankTurretPivot.add(pDec);

      // 4x angled smoke grenade dischargers per side
      for (let tb = 0; tb < 4; tb++) {
        const tube = new THREE.Mesh(geoSmokeTube, matArmorDk);
        tube.rotation.x = Math.PI / 2 - 0.44;
        tube.rotation.z = sx * (0.20 + tb * 0.11);
        tube.position.set(sx * (1.31 + tb * 0.03), 0.51 + (tb % 2) * 0.085, 0.56 - tb * 0.08);
        tankTurretPivot.add(tube);
      }

      // 3-segment flexing whip antenna
      const chain = [];
      let parentNode = tankTurretPivot;
      for (let s = 0; s < 3; s++) {
        const pivot = new THREE.Group();
        if (s === 0) {
          pivot.position.set(sx * 0.92, BP.turretRoofH + 0.04, -2.44);
        } else {
          pivot.position.set(0, segLen, 0);
        }
        const segMesh = new THREE.Mesh(geoAntSeg, matArmorDk);
        segMesh.position.y = segLen * 0.5;
        pivot.add(segMesh);
        parentNode.add(pivot);
        chain.push(pivot);
        parentNode = pivot;
      }
      whipAntennaChains.push({ sx, chain });
    }

    // Rear bustle stowage rack & tarp roll
    const bFloor = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.54), matArmorDk);
    bFloor.position.set(0, 0.36, -3.16);
    tankTurretPivot.add(bFloor);

    const bBack = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.38, 0.06), matSteel);
    bBack.position.set(0, 0.55, -3.42);
    tankTurretPivot.add(bBack);

    const bGrabRail = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.03, 0.03), matSteel);
    bGrabRail.position.set(0, 0.66, -3.47);
    tankTurretPivot.add(bGrabRail);

    const tarpRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.56, 10), matNet);
    tarpRoll.rotation.z = Math.PI / 2;
    tarpRoll.position.set(0, 0.54, -3.16);
    tankTurretPivot.add(tarpRoll);

    // Commander's raised panoramic CITV (left-rear)
    const hkPed = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.22, 12), matArmorDk);
    hkPed.position.set(-0.56, BP.turretRoofH + 0.10, 0.10);
    tankTurretPivot.add(hkPed);

    const hkGimbal = new THREE.Group();
    hkGimbal.position.set(-0.56, BP.turretRoofH + 0.32, 0.10);
    const hkBox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.36), matArmorDk);
    hkBox.castShadow = true;
    hkGimbal.add(hkBox);

    const hkOpt1 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.16, 0.08), matAmber);
    hkOpt1.position.set(-0.07, 0, 0.19);
    hkGimbal.add(hkOpt1);

    const hkOpt2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.08), matLens);
    hkOpt2.position.set(0.08, 0, 0.19);
    hkGimbal.add(hkOpt2);
    tankTurretPivot.add(hkGimbal);

    // Gunner's recessed primary sight (right-front)
    const gSight = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.48), matArmorDk);
    gSight.position.set(0.55, BP.turretRoofH + 0.14, 0.66);
    gSight.castShadow = true;
    tankTurretPivot.add(gSight);

    const gLens = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.17, 0.08), matLens);
    gLens.position.set(0.55, BP.turretRoofH + 0.14, 0.91);
    tankTurretPivot.add(gLens);

    // Meteorological sensor mast
    const metMast = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.034, 0.60, 6), matSteel);
    metMast.position.set(-0.78, BP.turretRoofH + 0.30, -2.30);
    tankTurretPivot.add(metMast);

    // Roof MG / RWS mount
    matAutoBarrelHot = matSteel.clone();
    matAutoBarrelHot.emissive = new THREE.Color(0xff3b00);
    matAutoBarrelHot.emissiveIntensity = 0;

    p140RwsPivot = new THREE.Group();
    p140RwsPivot.position.set(0.55, BP.turretRoofH, -0.36);
    tankTurretPivot.add(p140RwsPivot);

    const mgRing = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.10, 10), matArmorDk);
    mgRing.position.y = 0.05;
    p140RwsPivot.add(mgRing);

    p140RwsGunPitch = new THREE.Group();
    p140RwsGunPitch.position.set(0, 0.24, 0.06);
    p140RwsPivot.add(p140RwsGunPitch);

    const mgRec = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.48), matArmorDk);
    p140RwsGunPitch.add(mgRec);

    const mgAmmo = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.24), matArmorMd);
    mgAmmo.position.set(0.15, -0.02, 0.02);
    p140RwsGunPitch.add(mgAmmo);

    const mgBar = makeHollowTubeZ(0.032, 0.015, 1.25, matAutoBarrelHot, 10, false);
    mgBar.position.set(0, 0.02, 0.24);
    p140RwsGunPitch.add(mgBar);

    p140RwsMuzzleTip = new THREE.Object3D();
    p140RwsMuzzleTip.position.set(0, 0.02, 1.52);
    p140RwsGunPitch.add(p140RwsMuzzleTip);

    tankCoaxFlash = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.75, 7),
      new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92 })
    );
    tankCoaxFlash.rotation.x = Math.PI / 2;
    tankCoaxFlash.position.set(0, 0.02, 1.92);
    tankCoaxFlash.visible = false;
    p140RwsGunPitch.add(tankCoaxFlash);

    // =========================================================================
    // 7. 105mm RIFLED CANNON: MANTLET, EVACUATOR, CLAMPS, MRS & MUZZLE BRAKE
    // =========================================================================
    tankGunPitch = new THREE.Group();
    tankGunPitch.position.set(0, BP.gunPivotY, BP.gunPivotZ);
    tankTurretPivot.add(tankGunPitch);

    const mant = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.48, 0.72), matArmorDk);
    mant.castShadow = true;
    tankGunPitch.add(mant);

    const coaxPort = makeHollowTubeZ(0.032, 0.014, 0.55, matSteel, 8, false);
    coaxPort.position.set(-0.31, 0.02, 0.46);
    tankGunPitch.add(coaxPort);

    tankBarrelSlide = new THREE.Group();
    tankGunPitch.add(tankBarrelSlide);

    const bRearShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.116, 0.142, 1.84, 18), matCamo);
    bRearShaft.rotation.x = Math.PI / 2;
    bRearShaft.position.z = 0.92;
    bRearShaft.castShadow = true;
    tankBarrelSlide.add(bRearShaft);

    const bEvac = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.168, 0.64, 18), matArmorMd);
    bEvac.rotation.x = Math.PI / 2;
    bEvac.position.set(0, 0.015, 2.04);
    bEvac.castShadow = true;
    tankBarrelSlide.add(bEvac);

    const bFrontShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.118, 1.40, 18), matCamo);
    bFrontShaft.rotation.x = Math.PI / 2;
    bFrontShaft.position.z = 3.00;
    bFrontShaft.castShadow = true;
    tankBarrelSlide.add(bFrontShaft);

    matMainBarrelHot = matSteel.clone();
    matMainBarrelHot.emissive = new THREE.Color(0xff3b00);
    matMainBarrelHot.emissiveIntensity = 0;

    const bTipStart = 3.06;
    const bTipLen = 0.62;
    const bTip = makeHollowTubeZ(0.108, BP.bore105R, bTipLen, matMainBarrelHot, 22, true);
    bTip.position.z = bTipStart;
    tankBarrelSlide.add(bTip);
    tankBarrelSlide.add(makeBoreLinerZ(BP.bore105R, bTipLen * 0.9, bTipStart + bTipLen * 0.1));

    const geoClamp = new THREE.CylinderGeometry(0.125, 0.125, 0.075, 16);
    geoClamp.rotateX(Math.PI / 2);
    for (const cz of [0.55, 1.36, 2.48, 3.06]) {
      const clmp = new THREE.Mesh(geoClamp, matArmorDk);
      clmp.position.z = cz;
      tankBarrelSlide.add(clmp);
    }

    const mrs = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.09), matArmorDk);
    mrs.position.set(0, 0.13, 3.57);
    tankBarrelSlide.add(mrs);

    const mbStart = 3.66;
    const mbLen = BP.barrelLen - mbStart;
    const mbH = 0.28;
    const mbW = 0.40;
    const geoMbTopBot = new THREE.BoxGeometry(mbW, 0.055, mbLen);
    for (const sy of [-1, 1]) {
      const plate = new THREE.Mesh(geoMbTopBot, matArmorDk);
      plate.position.set(0, sy * (mbH * 0.5 - 0.0275), mbStart + mbLen * 0.5);
      tankBarrelSlide.add(plate);
    }
    const geoMbSide = new THREE.BoxGeometry(0.055, mbH - 0.11, mbLen);
    for (const sx of [-1, 1]) {
      const cheek = new THREE.Mesh(geoMbSide, matSteel);
      cheek.position.set(sx * (mbW * 0.5 - 0.0275), 0, mbStart + mbLen * 0.5);
      tankBarrelSlide.add(cheek);
    }
    for (const bz of [3.78, 3.94, 4.08]) {
      const baffle = makeHollowTubeZ(0.125, BP.bore105R * 1.18, 0.048, matSteel, 16, false);
      baffle.position.z = bz;
      tankBarrelSlide.add(baffle);
    }
    tankBarrelSlide.add(makeBoreLinerZ(BP.bore105R * 1.15, mbLen * 0.85, mbStart + mbLen * 0.1));

    tankMainFlash = new THREE.Mesh(
      new THREE.ConeGeometry(0.80, 3.1, 9),
      new THREE.MeshBasicMaterial({ color: 0xffc857, transparent: true, opacity: 0.94 })
    );
    tankMainFlash.rotation.x = Math.PI / 2;
    tankMainFlash.position.z = BP.barrelLen + 1.55;
    tankMainFlash.visible = false;
    tankBarrelSlide.add(tankMainFlash);

    // =========================================================================
    // 8. DETAILED INTERNAL X-RAY REVAMP (POWERPACK, AUTOLOADER, CREW & FUEL)
    // =========================================================================
    const xrayHullGroup = new THREE.Group();
    xrayHullGroup.visible = false;
    chassis.add(xrayHullGroup);

    const xrayTurretGroup = new THREE.Group();
    xrayTurretGroup.visible = false;
    tankTurretPivot.add(xrayTurretGroup);

    const matXrEngine = new THREE.MeshStandardMaterial({ color: 0xc2492b, roughness: 0.45, metalness: 0.65 });
    const matXrTrans  = new THREE.MeshStandardMaterial({ color: 0x9c6b30, roughness: 0.50, metalness: 0.72 });
    const matXrRad    = new THREE.MeshStandardMaterial({ color: 0x3a7ca5, roughness: 0.40, metalness: 0.60 });
    const matXrFuel   = new THREE.MeshStandardMaterial({ color: 0x2e8b57, roughness: 0.55, metalness: 0.30, transparent: true, opacity: 0.82 });
    const matXrCrew   = new THREE.MeshStandardMaterial({ color: 0x4ea8de, roughness: 0.50, metalness: 0.20, transparent: true, opacity: 0.85 });
    const matXrBrass  = new THREE.MeshStandardMaterial({ color: 0xd4a437, roughness: 0.30, metalness: 0.82 });
    const matXrShell  = new THREE.MeshStandardMaterial({ color: 0x2a2f35, roughness: 0.45, metalness: 0.70 });
    const matXrSteel  = new THREE.MeshStandardMaterial({ color: 0x7a8896, roughness: 0.38, metalness: 0.82 });

    // --- HULL INTERNALS ---
    // Caterpillar C13 Diesel Engine Block (Rear)
    const engBlock = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.64, 1.34), matXrEngine);
    engBlock.position.set(0, 1.06, -2.02);
    xrayHullGroup.add(engBlock);

    // Engine cylinder head & exhaust manifolds
    const engHead = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 1.24), matXrSteel);
    engHead.position.set(0, 1.42, -2.02);
    xrayHullGroup.add(engHead);

    // Rear Transmission & Final Drives
    const transBox = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.44, 0.62), matXrTrans);
    transBox.position.set(0, 0.94, -2.98);
    xrayHullGroup.add(transBox);

    // Dual Side Radiators
    for (const rx of [-0.78, 0.78]) {
      const rad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 1.18), matXrRad);
      rad.position.set(rx, 1.24, -2.12);
      xrayHullGroup.add(rad);
    }

    // Side Fuel Cells (Left & Right Sponsons)
    for (const fx of [-0.94, 0.94]) {
      const fuelCell = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.48, 2.24), matXrFuel);
      fuelCell.position.set(fx, 1.02, 0.18);
      xrayHullGroup.add(fuelCell);
    }

    // Torsion Bar Suspension Shafts
    const geoTorsion = new THREE.CylinderGeometry(0.032, 0.032, 2.32, 8);
    geoTorsion.rotateZ(Math.PI / 2);
    for (const wz of BP.roadWheelZ) {
      const tBar = new THREE.Mesh(geoTorsion, matXrSteel);
      tBar.position.set(0, 0.64, wz);
      xrayHullGroup.add(tBar);
    }

    // Front-Center Driver Station (Seat + Torso/Head Silhouette)
    const drvSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.44), matXrSteel);
    drvSeat.position.set(0, 0.88, 2.18);
    xrayHullGroup.add(drvSeat);

    const drvTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.48, 10), matXrCrew);
    drvTorso.position.set(0, 1.14, 2.26);
    drvTorso.rotation.x = 0.25;
    xrayHullGroup.add(drvTorso);

    const drvHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), matXrCrew);
    drvHead.position.set(0, 1.44, 2.34);
    xrayHullGroup.add(drvHead);

    // Hull Reserve 105mm Ammo Rack (Forward-Right beside driver)
    const geo105Case = new THREE.CylinderGeometry(0.052, 0.052, 0.54, 10);
    geo105Case.rotateX(Math.PI / 2);
    const geo105Tip  = new THREE.ConeGeometry(0.050, 0.30, 10);
    geo105Tip.rotateX(Math.PI / 2);

    const add105Round = (parent, x, y, z) => {
      const casing = new THREE.Mesh(geo105Case, matXrBrass);
      casing.position.set(x, y, z);
      parent.add(casing);
      const tip = new THREE.Mesh(geo105Tip, matXrShell);
      tip.position.set(x, y, z + 0.42);
      parent.add(tip);
    };

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        add105Round(xrayHullGroup, 0.54 + c * 0.13, 0.84 + r * 0.14, 1.65);
      }
    }

    // --- TURRET INTERNALS (Rotates with Turret) ---
    // 105mm Breech Block & Twin Recoil Cylinders
    const breechBlk = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 1.12), matXrSteel);
    breechBlk.position.set(0, BP.gunPivotY, 0.62);
    xrayTurretGroup.add(breechBlk);

    for (const rx of [-0.24, 0.24]) {
      const recCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.96, 10), matXrTrans);
      recCyl.rotation.x = Math.PI / 2;
      recCyl.position.set(rx, BP.gunPivotY + 0.08, 0.72);
      xrayTurretGroup.add(recCyl);
    }

    // 12-Round Bustle Autoloader Cassette (2 rows x 6 rounds)
    const loaderFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.38, 1.04), matXrSteel);
    loaderFrame.position.set(0, 0.54, -2.32);
    loaderFrame.material = new THREE.MeshStandardMaterial({
      color: 0x5c6b7a,
      wireframe: true
    });
    xrayTurretGroup.add(loaderFrame);

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 6; col++) {
        const ax = -0.55 + col * 0.22;
        const ay = 0.46 + row * 0.16;
        add105Round(xrayTurretGroup, ax, ay, -2.44);
      }
    }

    // Commander (Left) & Gunner (Right) Turret Crew Stations
    for (const [cx, cz] of [[-0.58, -0.18], [0.58, 0.12]]) {
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.46, 10), matXrCrew);
      torso.position.set(cx, 0.28, cz);
      xrayTurretGroup.add(torso);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), matXrCrew);
      head.position.set(cx, 0.60, cz);
      xrayTurretGroup.add(head);
    }

    // Smooth X-Ray toggle transition
    let _xrayMix = 0;
    tankXrayAnim = (dt = 0.016, active = false) => {
      const target = active ? 1 : 0;
      _xrayMix += (target - _xrayMix) * Math.min(1, dt * 8);
      if (Math.abs(target - _xrayMix) < 0.005) _xrayMix = target;

      const showXr = _xrayMix > 0.01;
      xrayHullGroup.visible = showXr;
      xrayTurretGroup.visible = showXr;

      const shellOpacity = 1.0 - _xrayMix * 0.80;
      for (const m of armorShellMats) {
        m.opacity = shellOpacity;
        m.depthWrite = _xrayMix < 0.25;
      }
    };

    // =========================================================================
    // 9. DYNAMIC ANIMATIONS (WHEELS, FANS, CITV SCAN & WIRE ANTENNA FLEX)
    // =========================================================================
    ctx.harimauAnim = (dt = 0.016, animState = {}) => {
      const t = (ctx._harimauTime = (ctx._harimauTime || 0) + dt);
      const speed = animState.speed || 0;
      const absSpeed = Math.abs(speed);
      const isIdle = absSpeed < 0.25;

      // Synced roadwheel spin
      if (!animState.skipWheels) {
        const wheelOmega = (speed / BP.roadWheelR) * dt;
        for (const rw of roadWheelMeshes) rw.rotation.x += wheelOmega;
      }

      // Dual engine deck cooling fans
      const fanSpin = (isIdle ? 4.2 : 14.0 + absSpeed * 0.58) * dt;
      for (const fan of coolingFans) fan.rotation.y += fanSpin;

      // Independent commander CITV panoramic sweep
      const turretYaw = tankTurretPivot ? tankTurretPivot.rotation.y : 0;
      hkGimbal.rotation.y = isIdle
        ? Math.sin(t * 0.85) * 0.45
        : -turretYaw * 0.30 + Math.sin(t * 1.35) * 0.14;

      // Multi-segment whip antenna flex (speed + acceleration reactive)
      const accel = animState.accel || 0;
      const baseBend = Math.min(0.22, absSpeed * 0.0055 + accel * 0.018);
      for (const { sx, chain } of whipAntennaChains) {
        for (let s = 0; s < chain.length; s++) {
          const mult = 1 + s * 0.65;
          const phase = t * 3.4 - s * 0.55;
          chain[s].rotation.x = -(baseBend * mult + Math.sin(phase) * 0.025 * mult);
          chain[s].rotation.z = sx * Math.cos(phase * 0.75) * 0.022 * mult;
        }
      }
    };

    cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("harimau", { arch: "military", style: "military_apc",   rhd: false, beltY: 1.48, roofY: 1.94, seatZ:  2.10, yFloor: 0.96, cabW: 1.72, windZ: 2.85, windY: 1.62, windTilt: -0.22, special: "t72_periscope" });
