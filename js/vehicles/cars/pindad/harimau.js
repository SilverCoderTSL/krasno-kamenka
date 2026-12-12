// Auto-modularized vehicle builder: harimau (DT Trindad Harimau / Kaplan MT 105mm Medium Tank)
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
    hlSpread = 1.18;

    // =========================================================================
    // 0. SHARED HOLLOW BORE & GEOMETRY HELPERS (FPS & SHADOW OPTIMIZED)
    // =========================================================================
    const _boreTubeCache = new Map();
    const getHollowTubeGeoZ = (rOuter, rInner, length, curveSegs = 12) => {
      const clampedIn = Math.max(0.004, Math.min(rInner, rOuter * 0.85));
      const key = `${rOuter.toFixed(4)}_${clampedIn.toFixed(4)}_${length.toFixed(4)}_${curveSegs}`;
      if (_boreTubeCache.has(key)) return _boreTubeCache.get(key);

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
      _boreTubeCache.set(key, geo);
      return geo;
    };

    const makeHollowTubeZ = (rOuter, rInner, length, mat, curveSegs = 12, castShadow = false) => {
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
      const geo = new THREE.CylinderGeometry(rLiner, rLiner, length, 10, 1, true);
      geo.rotateX(Math.PI / 2);
      const mesh = new THREE.Mesh(geo, matBoreDark);
      mesh.position.z = zOffset + length * 0.5;
      return mesh;
    };

    // =========================================================================
    // 1. TNI-AD KAVALERI TROPICAL CAMO + DEDICATED HIGH-RES DECAL SHEET
    // =========================================================================
    const makeHarimauCamoTex = () => {
      const cv = document.createElement("canvas");
      cv.width = 512;
      cv.height = 256;
      const g = cv.getContext("2d");

      g.fillStyle = "#3f4f33";
      g.fillRect(0, 0, 512, 256);

      const polys = [
        { col: "#222e1d", pts: [[0, 0], [155, 0], [115, 120], [0, 105]] },
        { col: "#57462f", pts: [[135, 0], [305, 0], [265, 105], [125, 95]] },
        { col: "#192018", pts: [[285, 0], [445, 0], [405, 125], [270, 110]] },
        { col: "#4c5f3d", pts: [[415, 0], [512, 0], [512, 145], [385, 115]] },
        { col: "#53422b", pts: [[20, 115], [195, 100], [180, 256], [0, 256]] },
        { col: "#253320", pts: [[175, 105], [360, 95], [350, 256], [165, 256]] },
        { col: "#1a2119", pts: [[340, 105], [512, 90], [512, 256], [335, 256]] },
        { col: "#64764e", pts: [[88, 38], [192, 54], [155, 148], [68, 128]] },
        { col: "#2d3c26", pts: [[305, 40], [430, 30], [410, 140], [295, 125]] }
      ];
      for (const p of polys) {
        g.fillStyle = p.col;
        g.beginPath();
        g.moveTo(p.pts[0][0], p.pts[0][1]);
        for (let k = 1; k < p.pts.length; k++) g.lineTo(p.pts[k][0], p.pts[k][1]);
        g.closePath();
        g.fill();
      }

      // Clean armor weld seams & corner fasteners (no text on stretched skirt UVs)
      g.strokeStyle = "rgba(10, 14, 10, 0.45)";
      g.lineWidth = 2;
      g.strokeRect(4, 4, 504, 248);

      g.fillStyle = "rgba(15, 18, 15, 0.62)";
      for (let bx = 18; bx < 500; bx += 48) {
        g.fillRect(bx, 12, 5, 5);
        g.fillRect(bx, 238, 5, 5);
      }

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 4;
      return tex;
    };

    // Dedicated 1024x256 (4:1 aspect) decal sheet — fixes UTF-8 mojibake & aspect stretching
    const makeHarimauDecalTex = () => {
      const cv = document.createElement("canvas");
      cv.width = 1024;
      cv.height = 256;
      const g = cv.getContext("2d");

      g.clearRect(0, 0, 1024, 256);

      // Tactical dark slate backing plate for high contrast over camo
      g.fillStyle = "rgba(18, 23, 17, 0.78)";
      g.fillRect(14, 24, 996, 208);
      g.strokeStyle = "rgba(240, 244, 238, 0.45)";
      g.lineWidth = 3;
      g.strokeRect(14, 24, 996, 208);

      // Merah-Putih (Red & White) tactical flag emblem
      g.fillStyle = "#d62828";
      g.fillRect(42, 56, 136, 48);
      g.fillStyle = "#f4f6f8";
      g.fillRect(42, 104, 136, 48);
      g.strokeStyle = "#121512";
      g.lineWidth = 4;
      g.strokeRect(42, 56, 136, 96);

      // Callsign & Kavaleri unit designation
      g.textAlign = "left";
      g.fillStyle = "#0b0e0b";
      g.font = "900 72px monospace";
      g.fillText("HARIMAU", 214, 129);
      g.fillStyle = "#f0f4ee";
      g.font = "900 72px monospace";
      g.fillText("HARIMAU", 211, 126);

      g.fillStyle = "#ffd166";
      g.font = "bold 30px monospace";
      g.fillText("TNI-AD • KAPLAN MT 105mm", 212, 176);

      // Tactical Kavaleri Chevron on right
      g.strokeStyle = "#f2f5f2";
      g.lineWidth = 14;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(835, 182);
      g.lineTo(896, 74);
      g.lineTo(957, 182);
      g.stroke();

      const tex = new THREE.CanvasTexture(cv);
      tex.anisotropy = 8;
      return tex;
    };

    const camoTex  = makeHarimauCamoTex();
    const decalTex = makeHarimauDecalTex();

    const camoTint   = basePaintColor.clone().lerp(new THREE.Color(0xffffff), 0.74);
    const matCamo    = new THREE.MeshStandardMaterial({ map: camoTex, color: camoTint, roughness: 0.76, metalness: 0.18 });
    const matDecal   = new THREE.MeshStandardMaterial({
      map: decalTex,
      transparent: true,
      roughness: 0.64,
      metalness: 0.20,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x1f251c, roughness: 0.80, metalness: 0.42 });
    const matArmorMd = new THREE.MeshStandardMaterial({ color: 0x333f2b, roughness: 0.74, metalness: 0.26 });
    const matSteel   = new THREE.MeshStandardMaterial({ color: 0x424a52, roughness: 0.42, metalness: 0.78 });
    const matTrack   = new THREE.MeshStandardMaterial({ color: 0x191c1f, roughness: 0.90, metalness: 0.40 });
    const matGrouser = new THREE.MeshStandardMaterial({ color: 0x4a5158, roughness: 0.58, metalness: 0.76 });
    const matLens    = new THREE.MeshStandardMaterial({ color: 0x183c52, emissive: 0x0b4b69, emissiveIntensity: 0.68, roughness: 0.12, metalness: 0.82 });
    const matGoldOpt = new THREE.MeshStandardMaterial({ color: 0xd99b26, emissive: 0x623b04, emissiveIntensity: 0.48, roughness: 0.12, metalness: 0.85 });
    const matRedShk  = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.48, metalness: 0.45 });
    const matNet     = new THREE.MeshStandardMaterial({ color: 0x364a2a, roughness: 0.96 });

    if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
    chassis.userData.extraShellMats.push(matCamo, matDecal, matArmorDk, matArmorMd, matSteel, matRubber);

    // =========================================================================
    // 2. SLEEK 6.95m WEDGE COMPOSITE HULL + DRIVER PERISCOPES + MODULAR SKIRTS
    // =========================================================================
    const hullVerts = [
      [-1.08, 0.62,  2.76], [ 1.08, 0.62,  2.76],
      [-1.08, 0.62, -3.26], [ 1.08, 0.62, -3.26],
      [-1.16, 1.12,  3.48], [ 1.16, 1.12,  3.48],
      [-1.22, 1.16, -3.47], [ 1.22, 1.16, -3.47],
      [-1.18, 1.54,  2.05], [ 1.18, 1.54,  2.05],
      [-1.20, 1.56, -3.12], [ 1.20, 1.56, -3.12]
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

    const drvPod = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.62), matArmorDk);
    drvPod.position.set(0, 1.55, 2.34);
    chassis.add(drvPod);

    const geoPeriBody = new THREE.BoxGeometry(0.14, 0.08, 0.12);
    const geoPeriLens = new THREE.BoxGeometry(0.11, 0.055, 0.04);
    for (const [px, ry] of [[-0.20, -0.34], [0, 0], [0.20, 0.34]]) {
      const zOff = Math.abs(px) * 0.22;
      const peri = new THREE.Mesh(geoPeriBody, matArmorDk);
      peri.position.set(px, 1.64, 2.58 - zOff);
      peri.rotation.y = ry;
      chassis.add(peri);

      const pGl = new THREE.Mesh(geoPeriLens, matLens);
      pGl.position.set(px, 1.64, 2.64 - zOff);
      pGl.rotation.y = ry;
      chassis.add(pGl);
    }

    const geoSpareLink = new THREE.BoxGeometry(0.38, 0.08, 0.16);
    for (let st = 0; st < 4; st++) {
      const link = new THREE.Mesh(geoSpareLink, matTrack);
      link.position.set(-0.62 + st * 0.42, 1.24, 3.16);
      link.rotation.x = 0.28;
      chassis.add(link);
    }

    const geoShackle   = new THREE.TorusGeometry(0.11, 0.032, 6, 10);
    const geoHlPod     = new THREE.BoxGeometry(0.32, 0.20, 0.24);
    const geoSpons     = new THREE.BoxGeometry(0.62, 0.20, 6.82);
    const geoSkirtMod  = new THREE.BoxGeometry(0.18, 0.48, 0.91);
    const geoSkirtCap  = new THREE.BoxGeometry(0.20, 0.14, 0.91);
    const geoSkirtFlap = new THREE.BoxGeometry(0.06, 0.22, 0.88);
    const geoSkirtDec  = new THREE.PlaneGeometry(1.68, 0.42); // Exact 4:1 ratio matching 1024x256 decalTex
    const geoFMud      = new THREE.BoxGeometry(0.64, 0.34, 0.12);
    const geoRBox      = new THREE.BoxGeometry(0.46, 0.34, 1.24);

    for (const sx of [-1, 1]) {
      const sh = new THREE.Mesh(geoShackle, matRedShk);
      sh.position.set(sx * 0.86, 1.06, 3.49);
      chassis.add(sh);

      const hlPod = new THREE.Mesh(geoHlPod, matArmorDk);
      hlPod.position.set(sx * 1.18, 1.32, 3.24);
      chassis.add(hlPod);

      const spons = new THREE.Mesh(geoSpons, matCamo);
      spons.position.set(sx * 1.36, 1.46, 0.0);
      chassis.add(spons);

      for (let p = 0; p < 7; p++) {
        const pz = 2.86 - p * 0.96;
        const mod = new THREE.Mesh(geoSkirtMod, matCamo);
        mod.position.set(sx * 1.58, 1.18, pz);
        chassis.add(mod);

        const cap = new THREE.Mesh(geoSkirtCap, matArmorMd);
        cap.position.set(sx * 1.54, 1.44, pz);
        cap.rotation.z = sx * 0.34;
        chassis.add(cap);

        const flap = new THREE.Mesh(geoSkirtFlap, matRubber);
        flap.position.set(sx * 1.62, 0.84, pz);
        chassis.add(flap);
      }

      // Dedicated 4:1 decal plaque — zero text stretching or backwards mirroring
      const skPl = new THREE.Mesh(geoSkirtDec, matDecal);
      skPl.position.set(sx * 1.675, 1.20, 0.0);
      skPl.rotation.y = sx * Math.PI * 0.5;
      chassis.add(skPl);

      const fMud = new THREE.Mesh(geoFMud, matArmorDk);
      fMud.position.set(sx * 1.36, 1.24, 3.44);
      fMud.rotation.x = 0.32;
      chassis.add(fMud);

      const rBox = new THREE.Mesh(geoRBox, matArmorMd);
      rBox.position.set(sx * 1.36, 1.72, -2.52);
      chassis.add(rBox);
    }

    // =========================================================================
    // 3. REAR POWERPACK DECK + ANIMATED COOLING FANS & EXHAUST LOUVERS
    // =========================================================================
    const deckBase = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.08, 2.20), matArmorDk);
    deckBase.position.set(0, 1.59, -2.02);
    chassis.add(deckBase);

    const geoFanRing  = new THREE.CylinderGeometry(0.42, 0.44, 0.09, 14);
    const geoFanBlade = new THREE.BoxGeometry(0.06, 0.68, 0.025);
    const coolingFans = [];
    for (const fx of [-0.56, 0.56]) {
      const fanRing = new THREE.Mesh(geoFanRing, matSteel);
      fanRing.position.set(fx, 1.63, -2.42);
      chassis.add(fanRing);

      const fanRotor = new THREE.Group();
      fanRotor.position.set(fx, 1.64, -2.42);
      for (let b = 0; b < 4; b++) {
        const blade = new THREE.Mesh(geoFanBlade, matArmorDk);
        blade.rotation.y = (b * Math.PI) / 4;
        fanRotor.add(blade);
      }
      chassis.add(fanRotor);
      coolingFans.push(fanRotor);
    }

    const geoSlat = new THREE.BoxGeometry(2.02, 0.035, 0.10);
    for (let g = 0; g < 6; g++) {
      const slat = new THREE.Mesh(geoSlat, matSteel);
      slat.position.set(0, 1.645, -1.06 - g * 0.18);
      chassis.add(slat);
    }

    const rExhGrille = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.36, 0.18), matArmorDk);
    rExhGrille.position.set(0, 1.28, -3.48);
    chassis.add(rExhGrille);

    // =========================================================================
    // 4. ROADWHEELS, IDLERS, SPROCKETS & CLOSED TRACK SYSTEM (SHADOW-LIGHT)
    // =========================================================================
    const idlerGeo  = new THREE.CylinderGeometry(0.36, 0.36, 0.52, 12);
    idlerGeo.rotateZ(Math.PI / 2);
    const sprockGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.54, 12);
    sprockGeo.rotateZ(Math.PI / 2);
    const rollerGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.48, 8);
    rollerGeo.rotateZ(Math.PI / 2);

    const trackIdlers = [];
    const trackSprockets = [];
    for (const sx of [-1, 1]) {
      const idl = new THREE.Mesh(idlerGeo, matSteel);
      idl.position.set(sx * 1.36, 0.92, 3.12);
      chassis.add(idl);
      trackIdlers.push(idl);

      const spr = new THREE.Mesh(sprockGeo, matSteel);
      spr.position.set(sx * 1.36, 0.94, -3.08);
      chassis.add(spr);
      trackSprockets.push(spr);

      for (const rz of [1.65, 0.0, -1.65]) {
        const rol = new THREE.Mesh(rollerGeo, matArmorDk);
        rol.position.set(sx * 1.36, 1.18, rz);
        chassis.add(rol);
      }
    }

    const geoTrackSpan  = new THREE.BoxGeometry(0.56, 0.08, 1.0);
    const geoTrackCleat = new THREE.BoxGeometry(0.59, 0.055, 0.12);

    const makeTrackSide = (sx) => {
      const tx = sx * 1.36;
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
      sprockets: trackSprockets
    };

    // =========================================================================
    // 5. FACETED COCKERILL 3105 TURRET + SMOKE LAUNCHERS + BUSTLE + RWS
    // =========================================================================
    tankTurretPivot = new THREE.Group();
    tankTurretPivot.position.set(0, 1.56, 0.14);
    chassis.add(tankTurretPivot);

    const turRing = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.22, 0.12, 16), matArmorDk);
    turRing.position.set(0, 0.05, 0.02);
    tankTurretPivot.add(turRing);

    const c3105Verts = [
      [-0.50, 0.10,  1.66], [ 0.50, 0.10,  1.66],
      [-1.18, 0.10,  0.62], [ 1.18, 0.10,  0.62],
      [-1.16, 0.10, -1.06], [ 1.16, 0.10, -1.06],
      [-0.96, 0.24, -2.42], [ 0.96, 0.24, -2.42],

      [-0.48, 0.48,  1.96], [ 0.48, 0.48,  1.96],
      [-1.34, 0.50,  0.70], [ 1.34, 0.50,  0.70],
      [-1.30, 0.52, -1.08], [ 1.30, 0.52, -1.08],
      [-1.08, 0.54, -2.54], [ 1.08, 0.54, -2.54],

      [-0.44, 0.84,  1.42], [ 0.44, 0.84,  1.42],
      [-1.06, 0.88,  0.54], [ 1.06, 0.88,  0.54],
      [-1.04, 0.90, -1.04], [ 1.04, 0.90, -1.04],
      [-0.92, 0.90, -2.44], [ 0.92, 0.90, -2.44]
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

    const geoCheekMod   = new THREE.BoxGeometry(0.14, 0.40, 1.18);
    const geoSmokeTube  = new THREE.CylinderGeometry(0.044, 0.048, 0.38, 8);
    const geoPulatPod   = new THREE.BoxGeometry(0.24, 0.26, 0.34);
    const geoLwrSensor  = new THREE.BoxGeometry(0.14, 0.11, 0.16);
    const geoWhipAnt    = new THREE.CylinderGeometry(0.014, 0.022, 2.35, 5);

    const whipAntennas = [];
    for (const sx of [-1, 1]) {
      const chMod = new THREE.Mesh(geoCheekMod, matArmorMd);
      chMod.position.set(sx * 0.98, 0.56, 1.26);
      chMod.rotation.y = sx * 0.58;
      chMod.rotation.z = -sx * 0.28;
      tankTurretPivot.add(chMod);

      for (let tb = 0; tb < 4; tb++) {
        const tube = new THREE.Mesh(geoSmokeTube, matArmorDk);
        tube.rotation.x = Math.PI / 2 - 0.44;
        tube.rotation.z = sx * (0.20 + tb * 0.11);
        tube.position.set(sx * (1.28 + tb * 0.03), 0.56 + (tb % 2) * 0.09, 0.62 - tb * 0.09);
        tankTurretPivot.add(tube);
      }

      const pulat = new THREE.Mesh(geoPulatPod, matArmorDk);
      pulat.position.set(sx * 1.24, 0.52, -1.65);
      pulat.rotation.y = -sx * 0.18;
      tankTurretPivot.add(pulat);

      const lwr = new THREE.Mesh(geoLwrSensor, matSteel);
      lwr.position.set(sx * 0.88, 0.95, 0.44);
      tankTurretPivot.add(lwr);

      const antPivot = new THREE.Group();
      antPivot.position.set(sx * 0.92, 0.88, -2.35);
      const ant = new THREE.Mesh(geoWhipAnt, matArmorDk);
      ant.position.set(0, 1.175, 0);
      antPivot.add(ant);
      tankTurretPivot.add(antPivot);
      whipAntennas.push(antPivot);
    }

    const geoBlowOut = new THREE.BoxGeometry(0.76, 0.06, 1.18);
    for (const bx of [-0.42, 0.42]) {
      const bo = new THREE.Mesh(geoBlowOut, matArmorDk);
      bo.position.set(bx, 0.92, -1.72);
      tankTurretPivot.add(bo);
    }

    const bFloor = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.62), matArmorDk);
    bFloor.position.set(0, 0.42, -2.86);
    tankTurretPivot.add(bFloor);

    const bBack = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.42, 0.06), matSteel);
    bBack.position.set(0, 0.63, -3.16);
    tankTurretPivot.add(bBack);

    const geoBasketSide = new THREE.BoxGeometry(0.06, 0.42, 0.62);
    for (const bx of [-0.96, 0.96]) {
      const bSide = new THREE.Mesh(geoBasketSide, matSteel);
      bSide.position.set(bx, 0.63, -2.86);
      tankTurretPivot.add(bSide);
    }

    const tarpRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.56, 10), matNet);
    tarpRoll.rotation.z = Math.PI / 2;
    tarpRoll.position.set(0, 0.62, -2.86);
    tankTurretPivot.add(tarpRoll);

    // Commander Panoramic Thermal Sight
    const hkPed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.24, 10), matArmorDk);
    hkPed.position.set(-0.56, 1.00, 0.24);
    tankTurretPivot.add(hkPed);

    const hkGimbal = new THREE.Group();
    hkGimbal.position.set(-0.56, 1.22, 0.24);
    const hkBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.34), matArmorDk);
    hkBox.castShadow = true;
    hkGimbal.add(hkBox);

    const hkOpt1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.08), matGoldOpt);
    hkOpt1.position.set(-0.06, 0, 0.18);
    hkGimbal.add(hkOpt1);

    const hkOpt2 = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 0.08), matLens);
    hkOpt2.position.set(0.07, 0, 0.18);
    hkGimbal.add(hkOpt2);
    tankTurretPivot.add(hkGimbal);

    const gSight = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.48), matArmorDk);
    gSight.position.set(0.56, 0.96, 0.74);
    tankTurretPivot.add(gSight);

    const gLens = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), matLens);
    gLens.position.set(0.56, 0.96, 0.99);
    tankTurretPivot.add(gLens);

    const geoHatch = new THREE.CylinderGeometry(0.34, 0.36, 0.09, 12);
    for (const hx of [-0.52, 0.52]) {
      const hatch = new THREE.Mesh(geoHatch, matArmorMd);
      hatch.position.set(hx, 0.94, -0.46);
      tankTurretPivot.add(hatch);
    }

    const metMast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.56, 6), matSteel);
    metMast.position.set(-0.78, 1.18, -2.26);
    tankTurretPivot.add(metMast);

    // Roof 7.62mm RWS with Hollow Barrel & Heat Glow Hook
    matAutoBarrelHot = matSteel.clone();
    matAutoBarrelHot.emissive = new THREE.Color(0xff3b00);
    matAutoBarrelHot.emissiveIntensity = 0;

    p140RwsPivot = new THREE.Group();
    p140RwsPivot.position.set(0.56, 0.94, -0.36);
    tankTurretPivot.add(p140RwsPivot);

    const mgRing = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.10, 10), matArmorDk);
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

    const mgBar = makeHollowTubeZ(0.030, 0.014, 1.25, matAutoBarrelHot, 8, false);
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
    // 6. COCKERILL 105mm RIFLED CANNON (TRUE HOLLOW BORE + SLOTTED BRAKE)
    // =========================================================================
    tankGunPitch = new THREE.Group();
    tankGunPitch.position.set(0, 0.46, 1.56);
    tankTurretPivot.add(tankGunPitch);

    const mant = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.48, 0.68), matArmorDk);
    tankGunPitch.add(mant);

    const coaxPort = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.55, 6), matSteel);
    coaxPort.rotation.x = Math.PI / 2;
    coaxPort.position.set(-0.30, 0.02, 0.45);
    tankGunPitch.add(coaxPort);

    tankBarrelSlide = new THREE.Group();
    tankGunPitch.add(tankBarrelSlide);

    const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.132, 2.15, 14), matCamo);
    bBase.rotation.x = Math.PI / 2;
    bBase.position.z = 1.08;
    bBase.castShadow = true;
    tankBarrelSlide.add(bBase);

    const geoClamp = new THREE.CylinderGeometry(0.118, 0.118, 0.07, 12);
    geoClamp.rotateX(Math.PI / 2);
    for (const cz of [0.65, 1.45, 3.05, 3.85]) {
      const clmp = new THREE.Mesh(geoClamp, matArmorDk);
      clmp.position.z = cz;
      tankBarrelSlide.add(clmp);
    }

    const bEvac = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.64, 14), matArmorMd);
    bEvac.rotation.x = Math.PI / 2;
    bEvac.position.set(0, 0.015, 2.42);
    bEvac.castShadow = true;
    tankBarrelSlide.add(bEvac);

    matMainBarrelHot = matSteel.clone();
    matMainBarrelHot.emissive = new THREE.Color(0xff3b00);
    matMainBarrelHot.emissiveIntensity = 0;

    const bore105R = 0.0525;
    const bTipLen = 1.30;
    const bTipStart = 3.60;
    const bTip = makeHollowTubeZ(0.092, bore105R, bTipLen, matMainBarrelHot, 14, true);
    bTip.position.z = bTipStart;
    tankBarrelSlide.add(bTip);
    tankBarrelSlide.add(makeBoreLinerZ(bore105R, bTipLen * 0.5, bTipStart + bTipLen * 0.5));

    const mrs = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.08), matArmorDk);
    mrs.position.set(0, 0.11, 4.78);
    tankBarrelSlide.add(mrs);

    // Hollow slotted rectangular muzzle brake matching 105mm bore
    const mbStart = 4.90;
    const mbLen = 0.64;
    const mbH = 0.24;
    const mbW = 0.34;
    const geoMbTopBot = new THREE.BoxGeometry(mbW, 0.045, mbLen);
    for (const sy of [-1, 1]) {
      const plate = new THREE.Mesh(geoMbTopBot, matArmorDk);
      plate.position.set(0, sy * (mbH * 0.5 - 0.022), mbStart + mbLen * 0.5);
      tankBarrelSlide.add(plate);
    }
    const geoMbSide = new THREE.BoxGeometry(0.045, mbH - 0.09, mbLen);
    for (const sx of [-1, 1]) {
      const cheek = new THREE.Mesh(geoMbSide, matSteel);
      cheek.position.set(sx * (mbW * 0.5 - 0.022), 0, mbStart + mbLen * 0.5);
      tankBarrelSlide.add(cheek);
    }
    for (const bz of [5.04, 5.22, 5.40]) {
      const baffle = makeHollowTubeZ(0.105, bore105R * 1.15, 0.05, matSteel, 12, false);
      baffle.position.z = bz;
      tankBarrelSlide.add(baffle);
    }

    tankMainFlash = new THREE.Mesh(
      new THREE.ConeGeometry(0.80, 3.1, 9),
      new THREE.MeshBasicMaterial({ color: 0xffc857, transparent: true, opacity: 0.94 })
    );
    tankMainFlash.rotation.x = Math.PI / 2;
    tankMainFlash.position.z = 6.95;
    tankMainFlash.visible = false;
    tankBarrelSlide.add(tankMainFlash);

    // =========================================================================
    // 7. LIVE ANIMATION HELPER (Cooling fans, CITV scan & antenna whip sway)
    // =========================================================================
    ctx.harimauAnim = (dt = 0.016, animState = {}) => {
      const t = (ctx._harimauTime = (ctx._harimauTime || 0) + dt);
      const speed = Math.abs(animState.speed || 0);
      const isIdle = speed < 0.25;

      const fanSpin = (isIdle ? 4.0 : 13.5 + speed * 0.55) * dt;
      for (const fan of coolingFans) fan.rotation.y += fanSpin;

      const turretYaw = tankTurretPivot ? tankTurretPivot.rotation.y : 0;
      hkGimbal.rotation.y = isIdle
        ? Math.sin(t * 0.9) * 0.38
        : -turretYaw * 0.30 + Math.sin(t * 1.35) * 0.12;

      const accel = animState.accel || 0;
      const sway = Math.sin(t * 3.0) * 0.022 + Math.min(0.16, speed * 0.004 + accel * 0.014);
      whipAntennas.forEach((ant, idx) => {
        const sign = idx === 0 ? 1 : -1;
        ant.rotation.x = -sway;
        ant.rotation.z = sign * Math.cos(t * 2.2 + idx) * 0.02;
      });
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
