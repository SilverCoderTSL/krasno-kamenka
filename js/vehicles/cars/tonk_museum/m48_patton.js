// ============================================================================
// M48A3 PATTON (1964) — Dev-Tank Gold-Standard Museum Blueprint v2
// Exact Real-World Dimensions: 6.88m Hull L × 3.63m W × 3.10m H (47.2t)
// • True Lofted Cast Elliptical "Boat-Shaped" Hull (taut prow, narrow waist,
//   stepped-up AVDS-1790 diesel engine deck w/ recessed 6-bay louvers & stern grilles)
// • 6 Ribbed Aluminum Roadwheels w/ Torsion Arms, Bump Stops, 5 Return Rollers & Toothed Sprockets
// • True Lofted Sleek Cast Teardrop Turret (flat-crowned roof, pinched cheeks, undercut chin,
//   tapered bustle, cast lifting lugs, flush US Star / B-12 decals, wire stowage basket)
// • Faired M17C Rangefinder "Ears", Low-Profile M1 Cupola (.50-cal M2HB), AN/VSS-1 Searchlight
// • 90mm M41 Rifled Gun w/ Wrinkled Canvas Mantlet, Bore Evacuator, Hollow T-Brake & 7.62mm Coax
// ============================================================================
KK.VehicleBuilder.registerCar("tm_m48_patton", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim,
    p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip, roofMgFlash,
    matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "M48A3";
  hlY = 1.44; hlZ = 3.12; hlSpread = 1.12; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("us_patton_od", 196448, { castHull: true, castTurret: true });
  const { matHull, matTurretPlain, matDark, matSteel, matSteelDk, matTrack, matWood, matCanvas, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;

  // Dedicated rich cast-steel turret & hull accent materials + flush US tactical decals
  const matCastTurret = matTurretPlain.clone();
  matCastTurret.roughness = 0.80;
  matCastTurret.metalness = 0.24;

  const matBrass = new THREE.MeshStandardMaterial({ color: 0xb88b3a, roughness: 0.36, metalness: 0.82 });
  const matOpticGreen = new THREE.MeshStandardMaterial({ color: 0x163826, emissive: 0x061a10, roughness: 0.10, metalness: 0.90 });

  // Crisp flush side decal texture (distressed US White Star + "B-12" tactical stencil)
  const makeUsDecalMat = () => {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 192;
    const g = cv.getContext("2d");
    g.clearRect(0, 0, 512, 192);
    // 5-point US Army star
    g.save();
    g.translate(106, 96);
    g.fillStyle = "rgba(242, 239, 226, 0.86)";
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = (i % 2 === 0) ? 58 : 23;
      const a = -Math.PI * 0.5 + (i * Math.PI) / 5;
      if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
    g.restore();
    // Stenciled "B-12"
    g.font = "900 84px monospace";
    g.fillStyle = "rgba(242, 239, 226, 0.86)";
    g.textBaseline = "middle";
    g.fillText("B-12", 198, 100);
    // Field-wear chipping
    g.globalCompositeOperation = "destination-out";
    let s = 481964;
    for (let i = 0; i < 110; i++) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const x = (s / 4294967296) * 512;
      s = (s * 1664525 + 1013904223) >>> 0;
      const y = (s / 4294967296) * 192;
      g.fillRect(x, y, 2 + (s % 6), 1.5 + ((s >> 4) % 4));
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({
      map: tex, transparent: true, roughness: 0.76, metalness: 0.12,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false
    });
  };
  const matUsDecal = makeUsDecalMat();

  // =========================================================================
  // 0. LOFTED COMPOUND-CURVE CAST ARMOR BUILDER (Dev-Tank CAD Precision)
  //    Stations ordered front (+z) -> rear (-z). Outward normals guaranteed.
  //    Each station: { z, yc, w, ht, hb, eTop, eBot, wExp }
  // =========================================================================
  const buildLoftedCastShell = (stations, radSegs, mat, uvScale = 0.42) => {
    const nSt = stations.length;
    const stride = radSegs + 1;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i < nSt; i++) {
      const st = stations[i];
      const eTop = st.eTop || 0.72;
      const eBot = st.eBot || 0.72;
      const wExp = st.wExp || 0.78;
      for (let j = 0; j <= radSegs; j++) {
        const u = j / radSegs;
        const a = u * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const x = Math.sign(ca) * Math.pow(Math.abs(ca), wExp) * st.w;
        const y = sa >= 0
          ? st.yc + Math.pow(sa, eTop) * st.ht
          : st.yc - Math.pow(-sa, eBot) * st.hb;
        positions.push(x, y, st.z);
        uvs.push(u * 2.0, st.z * uvScale);
      }
    }

    for (let i = 0; i < nSt - 1; i++) {
      for (let j = 0; j < radSegs; j++) {
        const a0 = i * stride + j;
        const a1 = a0 + 1;
        const b0 = (i + 1) * stride + j;
        const b1 = b0 + 1;
        indices.push(a0, b0, b1, a0, b1, a1);
      }
    }

    // Front cap (+Z outward)
    const fIdx = positions.length / 3;
    const stF = stations[0];
    positions.push(0, stF.yc, stF.z);
    uvs.push(0.5, stF.z * uvScale);
    for (let j = 0; j < radSegs; j++) {
      indices.push(fIdx, j, j + 1);
    }

    // Rear cap (-Z outward)
    const rIdx = positions.length / 3;
    const stR = stations[nSt - 1];
    const rBase = (nSt - 1) * stride;
    positions.push(0, stR.yc, stR.z);
    uvs.push(0.5, stR.z * uvScale);
    for (let j = 0; j < radSegs; j++) {
      indices.push(rIdx, rBase + j + 1, rBase + j);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // =========================================================================
  // 1. SLEEK LOFTED CAST ELLIPTICAL "BOAT" HULL + AVDS-1790 ENGINE DECK
  //    Taut rounded beak prow, narrow lower belly (visible suspension!),
  //    flat fighting deck at y=1.60m, stepped-up rear engine deck at y=1.74m
  // =========================================================================
  const hullStations = [
    { z:  3.44, yc: 1.06, w: 0.46, ht: 0.08, hb: 0.08, eTop: 0.85, eBot: 0.85, wExp: 0.85 }, // Rounded cast nose tip
    { z:  3.22, yc: 1.06, w: 0.86, ht: 0.24, hb: 0.22, eTop: 0.72, eBot: 0.78, wExp: 0.80 }, // Elliptical prow beak
    { z:  2.72, yc: 1.08, w: 1.08, ht: 0.40, hb: 0.44, eTop: 0.62, eBot: 0.72, wExp: 0.72 }, // Sloped cast glacis
    { z:  2.12, yc: 1.08, w: 1.14, ht: 0.52, hb: 0.54, eTop: 0.52, eBot: 0.66, wExp: 0.62 }, // Driver's station
    { z:  1.35, yc: 1.08, w: 1.15, ht: 0.54, hb: 0.56, eTop: 0.42, eBot: 0.60, wExp: 0.54 }, // Turret ring front
    { z: -0.96, yc: 1.08, w: 1.15, ht: 0.54, hb: 0.56, eTop: 0.42, eBot: 0.60, wExp: 0.54 }, // Turret ring rear
    { z: -1.24, yc: 1.14, w: 1.16, ht: 0.60, hb: 0.60, eTop: 0.36, eBot: 0.58, wExp: 0.48 }, // Stepped-up engine deck start
    { z: -2.96, yc: 1.14, w: 1.14, ht: 0.60, hb: 0.56, eTop: 0.36, eBot: 0.60, wExp: 0.48 }, // Engine compartment
    { z: -3.34, yc: 1.24, w: 1.08, ht: 0.46, hb: 0.42, eTop: 0.40, eBot: 0.56, wExp: 0.46 }  // Sloped stern transom
  ];
  chassis.add(buildLoftedCastShell(hullStations, 28, matHull, 0.36));

  // Reinforced lower-hull torsion-bar sponson rails (dark cast steel)
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.14, 0.28, 5.55, matDark, sx * 1.08, 0.66, -0.04));
    // Upper sponson side armor fillets bridging hull waist cleanly to track fenders
    chassis.add(TM.makeBox(0.18, 0.22, 5.88, matHull, sx * 1.14, 1.16, -0.06, 0, 0, sx * 0.28));
  }

  // Stepped-Up AVDS-1790 Diesel Engine Deck — Recessed 6-Bay Louvered Cooling Grilles
  chassis.add(TM.makeBox(2.08, 0.06, 1.98, matDark, 0, 1.74, -2.14));
  // Outer bolted deck frame & central engine access divider
  chassis.add(TM.makeBox(2.14, 0.08, 0.09, matHull, 0, 1.75, -1.16));
  chassis.add(TM.makeBox(2.14, 0.08, 0.09, matHull, 0, 1.75, -3.14));
  chassis.add(TM.makeBox(0.10, 0.08, 2.02, matHull, 0, 1.75, -2.15));
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.09, 0.08, 2.02, matHull, sx * 1.04, 1.75, -2.15));
    // 3 recessed louvered cooling grille bays per side
    for (let bi = 0; bi < 3; bi++) {
      const bz = -1.52 - bi * 0.62;
      chassis.add(TM.makeBox(0.86, 0.03, 0.52, matDark, sx * 0.52, 1.755, bz));
      for (let sl = -0.20; sl <= 0.21; sl += 0.08) {
        chassis.add(TM.makeBox(0.84, 0.025, 0.036, matSteelDk, sx * 0.52, 1.77, bz + sl, 0.26, 0, 0));
      }
    }
  }

  // Authentic Rear Stern Radiator Exhaust Grille Doors + Twin Muffler Shrouds
  chassis.add(TM.makeBox(1.96, 0.44, 0.12, matDark, 0, 1.40, -3.35, 0.12, 0, 0));
  for (let gx = -0.84; gx <= 0.85; gx += 0.14) {
    chassis.add(TM.makeBox(0.038, 0.42, 0.15, matSteelDk, gx, 1.40, -3.37, 0.12, 0, 0));
  }
  // Horizontal armored exhaust deflector louvers & rear bumperettes
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.84, 0.16, 0.14, matHull, sx * 0.48, 1.66, -3.34, 0.10, 0, 0));
    chassis.add(TM.makeBox(0.18, 0.16, 0.12, matSteelDk, sx * 0.96, 1.02, -3.34));
  }

  // Center Driver's Sculpted Cast Blister Hatch + 3 Armored M27 Periscope Hoods
  chassis.add(TM.makeCyl(0.30, 0.38, 0.11, 20, matHull, 0, 1.61, 1.98));
  chassis.add(TM.makeCyl(0.24, 0.27, 0.04, 16, matSteelDk, 0, 1.67, 1.98));
  // Hatch hinge arm & locking handle
  chassis.add(TM.makeBox(0.06, 0.04, 0.22, matSteelDk, 0.28, 1.66, 1.90, 0, -0.35, 0));
  for (const [px, rotY] of [[-0.18, -0.26], [0, 0], [0.18, 0.26]]) {
    const pGrp = new THREE.Group();
    pGrp.position.set(px, 1.65, 2.24);
    pGrp.rotation.y = rotY;
    pGrp.add(TM.makeBox(0.11, 0.08, 0.11, matHull, 0, 0, 0));
    pGrp.add(TM.makeBox(0.085, 0.04, 0.025, matOpticGreen, 0, 0.005, 0.055));
    chassis.add(pGrp);
  }
  // Glacis spare track link mount + cast lifting eyes
  for (let tl = -1; tl <= 1; tl++) {
    chassis.add(TM.makeBox(0.24, 0.05, 0.18, matTrack, tl * 0.28, 1.46, 2.74, 0.44, 0, 0));
  }
  TM.addTowShackles(chassis, matSteel, 0.68, 1.06, 3.38, 1);
  TM.addTowShackles(chassis, matSteel, 0.88, 1.06, -3.36, -1);

  // High Flat US Track Fenders (y = 1.26m) + Air Cleaners + Stowage Bins + Brush-Caged Headlights
  for (const sx of [-1, 1]) {
    const fx = sx * 1.44;
    // Main flat fender deck + rolled front/rear mudguard tips + outer flange lip
    chassis.add(TM.makeBox(0.66, 0.045, 6.18, matHull, fx, 1.26, -0.02));
    chassis.add(TM.makeBox(0.66, 0.045, 0.42, matHull, fx, 1.18,  3.24,  0.42, 0, 0));
    chassis.add(TM.makeBox(0.66, 0.045, 0.38, matHull, fx, 1.16, -3.26, -0.48, 0, 0));
    chassis.add(TM.makeBox(0.03, 0.09, 6.16, matSteelDk, sx * 1.77, 1.22, -0.02));
    // Under-fender steel support brackets (6 per side)
    for (let bk = -2.4; bk <= 2.45; bk += 0.96) {
      chassis.add(TM.makeBox(0.56, 0.04, 0.05, matSteelDk, sx * 1.40, 1.22, bk));
    }

    // Iconic M48A3 Rear Fender Rectangular Air-Cleaner Boxes w/ Cast Intake Ducts
    chassis.add(TM.makeBox(0.46, 0.36, 1.18, matHull, fx, 1.46, -2.14));
    chassis.add(TM.makeBox(0.48, 0.04, 1.20, matSteelDk, fx, 1.65, -2.14));
    chassis.add(TM.makeBox(0.42, 0.24, 0.04, matDark, fx, 1.46, -2.74));
    // Armored duct elbow into rear engine bulkhead
    chassis.add(TM.makeCyl(0.11, 0.11, 0.38, 12, matSteelDk, sx * 1.16, 1.54, -2.14, 0, 0, Math.PI * 0.5));

    // Stamped Fender Stowage Bins w/ recessed lids & steel clasps
    chassis.add(TM.makeBox(0.40, 0.24, 1.16, matHull, fx, 1.40,  0.64));
    chassis.add(TM.makeBox(0.42, 0.03, 1.18, matSteelDk, fx, 1.53,  0.64));
    chassis.add(TM.makeBox(0.40, 0.22, 0.86, matHull, fx, 1.39, -0.64));
    chassis.add(TM.makeBox(0.42, 0.03, 0.88, matSteelDk, fx, 1.51, -0.64));
    for (const cz of [0.24, 1.04, -0.36, -0.92]) {
      chassis.add(TM.makeBox(0.025, 0.10, 0.04, matSteel, sx * 1.65, 1.41, cz));
    }

    // Authentic US Armored Brush-Caged Dual Headlight Cluster (Main + Blackout Light)
    const hlGrp = new THREE.Group();
    hlGrp.position.set(sx * 1.12, 1.44, 2.98);
    hlGrp.add(TM.makeCyl(0.088, 0.088, 0.16, 14, matDark, 0, 0, 0, Math.PI * 0.5, 0, 0));
    hlGrp.add(TM.makeCyl(0.072, 0.072, 0.03, 14, sx < 0 ? matHeadlightL : matHeadlightR, 0, 0, 0.085, Math.PI * 0.5, 0, 0));
    // Secondary blackout drive marker light inboard
    hlGrp.add(TM.makeCyl(0.042, 0.042, 0.11, 10, matDark, -sx * 0.13, -0.03, 0.01, Math.PI * 0.5, 0, 0));
    // Protective curved steel brush guard cage
    hlGrp.add(TM.makeBox(0.02, 0.22, 0.02, matSteelDk, -0.11, 0, 0.07));
    hlGrp.add(TM.makeBox(0.02, 0.22, 0.02, matSteelDk,  0.11, 0, 0.07));
    hlGrp.add(TM.makeBox(0.24, 0.02, 0.02, matSteelDk,  0,  0.11, 0.07));
    hlGrp.add(TM.makeBox(0.24, 0.02, 0.02, matSteelDk,  0, -0.10, 0.07));
    hlGrp.add(TM.makeBox(0.24, 0.018, 0.16, matSteelDk, 0,  0.11, 0));
    chassis.add(hlGrp);

    // Armored Rear Taillight Housing
    chassis.add(TM.makeBox(0.20, 0.10, 0.09, matDark, sx * 1.24, 1.38, -3.26));
    chassis.add(TM.makeBox(0.15, 0.06, 0.03, sx < 0 ? matTaillightL : matTaillightR, sx * 1.24, 1.38, -3.31));
  }
  // Right-rear fender Infantry Telephone Box (classic Vietnam-era US Patton detail!)
  chassis.add(TM.makeBox(0.22, 0.26, 0.14, matHull, 1.44, 1.42, -3.02));
  chassis.add(TM.makeBox(0.18, 0.22, 0.02, matSteelDk, 1.44, 1.42, -3.10));

  TM.addTowCable(chassis, matSteelDk, 1.74, 1.34, -2.35, 1.95);
  TM.addPioneerTools(chassis, matWood, matSteelDk, -1.68, 1.44, 1.72);

  // =========================================================================
  // 2. DEV-TANK RUNNING GEAR: 6 RIBBED ROADWHEELS + TORSION ARMS + DAMPERS +
  //    5 SPINNING RETURN ROLLERS + TOOTHED SPROCKETS + LIVE T97E2 TRACKS
  // =========================================================================
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [], rollersL = [], rollersR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.44;
    // Bolted Rear Final Drive Housing + 11-Tooth Drive Sprocket
    chassis.add(TM.makeCyl(0.28, 0.32, 0.26, 14, matHull, sx * 1.14, 0.88, -3.08, 0, 0, Math.PI * 0.5));
    const spr = new THREE.Group();
    spr.position.set(tx, 0.88, -3.08);
    spr.add(TM.makeCyl(0.36, 0.36, 0.56, 16, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
    spr.add(TM.makeCyl(0.24, 0.24, 0.60, 12, matDark, 0, 0, 0, 0, 0, Math.PI * 0.5));
    spr.add(TM.makeCyl(0.15, 0.15, 0.65, 10, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
    for (let t = 0; t < 11; t++) {
      const a = (t / 11) * Math.PI * 2;
      spr.add(TM.makeBox(0.62, 0.052, 0.072, matSteelDk, 0, Math.sin(a) * 0.37, Math.cos(a) * 0.37, a, 0, 0));
    }

    // Front Track-Tensioning Crank Arm + Spoked Idler Wheel
    chassis.add(TM.makeBox(0.18, 0.14, 0.36, matSteelDk, sx * 1.12, 0.86, 2.94));
    const idl = new THREE.Group();
    idl.position.set(tx, 0.86, 3.08);
    idl.add(TM.makeCyl(0.35, 0.35, 0.54, 16, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
    idl.add(TM.makeCyl(0.29, 0.29, 0.56, 14, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
    for (let spk = 0; spk < 5; spk++) {
      const a = (spk / 5) * Math.PI * 2;
      idl.add(TM.makeBox(0.59, 0.055, 0.24, matSteel, 0, Math.sin(a) * 0.15, Math.cos(a) * 0.15, a, 0, 0));
    }
    idl.add(TM.makeCyl(0.11, 0.11, 0.62, 10, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);

    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    const rlList = sx < 0 ? rollersL : rollersR;
    for (let w = 0; w < 6; w++) {
      const wz = -2.45 + w * 0.98;
      // Visible Torsion-Bar Swing Arm + Hydraulic Shock Absorber (stations 0, 4, 5)
      chassis.add(TM.makeBox(0.14, 0.11, 0.34, matDark, sx * 1.14, 0.54, wz - 0.12, 0.36, 0, 0));
      if (w === 0 || w === 4 || w === 5) {
        chassis.add(TM.makeCyl(0.045, 0.045, 0.42, 8, matSteelDk, sx * 1.16, 0.72, wz + 0.08, 0.42, 0, 0));
      }
      const wg = new THREE.Group();
      wg.position.set(tx, 0.45, wz);
      wg.userData.wheelR = 0.41;
      // Dual-disc US Patton roadwheel w/ rubber tire, recessed dish, 5 ribs & bolted hubcap
      wg.add(TM.makeCyl(0.41, 0.41, 0.54, 20, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.34, 0.34, 0.46, 18, matDark,  0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.315, 0.315, 0.54, 18, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      for (let spk = 0; spk < 5; spk++) {
        const a = (spk / 5) * Math.PI * 2;
        wg.add(TM.makeBox(0.58, 0.068, 0.24, matSteel, 0, Math.sin(a) * 0.16, Math.cos(a) * 0.16, a, 0, 0));
      }
      wg.add(TM.makeCyl(0.11, 0.12, 0.61, 12, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }

    // 5 Spinning Return Rollers on cast hull brackets
    for (let r = 0; r < 5; r++) {
      const rz = -1.96 + r * 0.98;
      chassis.add(TM.makeBox(0.24, 0.08, 0.10, matDark, sx * 1.18, 1.08, rz));
      const rg = new THREE.Group();
      rg.position.set(tx, 1.08, rz);
      rg.add(TM.makeCyl(0.135, 0.135, 0.46, 12, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      rg.add(TM.makeBox(0.50, 0.036, 0.22, matSteel, 0, 0, 0));
      chassis.add(rg);
      rlList.push(rg);
    }
  }

  // =========================================================================
  // 3. SLEEK LOFTED CAST M48A3 TURRET (FLAT-CROWNED ROOF, PINCHED CHEEKS,
  //    UNDERCUT CHIN & TAPERED OVERHANGING BUSTLE — ZERO BLOATED SPHERE!)
  // =========================================================================
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.62, 0.24);
  chassis.add(tankTurretPivot);

  // Armored turret race ring & splash guard collar
  tankTurretPivot.add(TM.makeCyl(1.12, 1.18, 0.10, 28, matSteelDk, 0, 0.05, 0));

  // 10-Station Sculpted Cast Patton Turret Shell (length 3.52m, max W 2.34m, roof H 0.86m)
  const turretStations = [
    { z:  1.46, yc: 0.46, w: 0.52, ht: 0.26, hb: 0.24, eTop: 0.52, eBot: 0.62, wExp: 0.56 }, // Narrow gun-mantlet nose collar
    { z:  1.16, yc: 0.46, w: 0.78, ht: 0.34, hb: 0.32, eTop: 0.48, eBot: 0.68, wExp: 0.64 }, // Pinched cast front cheeks
    { z:  0.72, yc: 0.46, w: 1.04, ht: 0.39, hb: 0.38, eTop: 0.42, eBot: 0.68, wExp: 0.66 }, // Flaring cheek armor
    { z:  0.18, yc: 0.46, w: 1.17, ht: 0.41, hb: 0.40, eTop: 0.38, eBot: 0.66, wExp: 0.64 }, // Widest cast turret waist
    { z: -0.44, yc: 0.48, w: 1.14, ht: 0.39, hb: 0.38, eTop: 0.38, eBot: 0.64, wExp: 0.62 }, // Rear fighting compartment
    { z: -1.04, yc: 0.54, w: 1.02, ht: 0.33, hb: 0.28, eTop: 0.36, eBot: 0.58, wExp: 0.58 }, // Undercut bustle neck
    { z: -1.58, yc: 0.58, w: 0.88, ht: 0.28, hb: 0.22, eTop: 0.36, eBot: 0.54, wExp: 0.54 }, // Tapered overhanging bustle
    { z: -1.96, yc: 0.60, w: 0.72, ht: 0.23, hb: 0.18, eTop: 0.40, eBot: 0.54, wExp: 0.56 }, // Bustle tail taper
    { z: -2.08, yc: 0.60, w: 0.52, ht: 0.15, hb: 0.12, eTop: 0.50, eBot: 0.58, wExp: 0.62 }  // Rounded cast bustle rear
  ];
  tankTurretPivot.add(buildLoftedCastShell(turretStations, 32, matCastTurret, 0.46));

  // Crisp Flush US Army Star + "B-12" Side Decals on Turret Flanks (zero floating slabs!)
  for (const sx of [-1, 1]) {
    const dec = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.29), matUsDecal);
    dec.position.set(sx * 1.105, 0.54, -0.74);
    dec.rotation.y = sx > 0 ? Math.PI * 0.5 + 0.19 : -Math.PI * 0.5 - 0.19;
    tankTurretPivot.add(dec);
  }

  // Sculpted Cast-In Lifting Lugs + Turret Grab Rails + Roof Ventilator Dome
  tankTurretPivot.add(TM.makeCyl(0.16, 0.20, 0.09, 14, matCastTurret, 0, 0.88, -1.26));
  for (const sx of [-1, 1]) {
    // Front & rear turret lifting lugs
    tankTurretPivot.add(TM.makeBox(0.06, 0.11, 0.12, matSteelDk, sx * 0.96, 0.72,  0.66, 0, sx * 0.32, 0));
    tankTurretPivot.add(TM.makeBox(0.06, 0.11, 0.12, matSteelDk, sx * 0.86, 0.74, -1.56, 0, -sx * 0.24, 0));
    // Tubular turret side grab rail w/ 3 welded standoffs
    tankTurretPivot.add(TM.makeCyl(0.014, 0.014, 1.08, 8, matSteelDk, sx * 1.12, 0.52, -0.78, Math.PI * 0.5, 0, 0));
    for (const rz of [-0.30, -0.78, -1.26]) {
      tankTurretPivot.add(TM.makeBox(0.12, 0.022, 0.022, matSteelDk, sx * 1.05, 0.52, rz));
    }
  }

  // Faired M17C Stereoscopic Rangefinder Blisters ("Ears") Blended Into Upper Cheeks
  for (const sx of [-1, 1]) {
    const earGrp = new THREE.Group();
    earGrp.position.set(sx * 1.08, 0.62, 0.22);
    // Cast teardrop blister fairing
    earGrp.add(TM.makeCyl(0.145, 0.175, 0.36, 16, matCastTurret, sx * 0.08, 0, 0, 0, 0, Math.PI * 0.5));
    // Armored shutter hood & recessed green-coated optical rangefinder lens
    earGrp.add(TM.makeBox(0.14, 0.20, 0.22, matCastTurret, sx * 0.20, 0, 0.04));
    earGrp.add(TM.makeBox(0.11, 0.13, 0.04, matDark, sx * 0.20, 0, 0.15));
    earGrp.add(TM.makeBox(0.085, 0.095, 0.02, matOpticGreen, sx * 0.20, 0, 0.17));
    tankTurretPivot.add(earGrp);
  }

  // Open Tubular Wire Bustle Stowage Basket w/ Diagonal Struts, Rolled Tarp, Crate & Jerrycans
  const bskZ0 = -2.02, bskZ1 = -2.66, bskY0 = 0.42, bskY1 = 0.80, bskW = 1.32;
  for (const by of [bskY0, bskY1]) {
    tankTurretPivot.add(TM.makeCyl(0.018, 0.018, bskW, 8, matSteelDk, 0, by, bskZ1, 0, 0, Math.PI * 0.5));
    for (const sx of [-1, 1]) {
      tankTurretPivot.add(TM.makeCyl(0.018, 0.018, Math.abs(bskZ1 - bskZ0), 8, matSteelDk, sx * bskW * 0.5, by, (bskZ0 + bskZ1) * 0.5, Math.PI * 0.5, 0, 0));
    }
  }
  // Mid-height horizontal perimeter wire + vertical mesh bars + floor slats
  tankTurretPivot.add(TM.makeCyl(0.012, 0.012, bskW, 6, matSteelDk, 0, (bskY0 + bskY1) * 0.5, bskZ1, 0, 0, Math.PI * 0.5));
  for (let bx = -0.60; bx <= 0.61; bx += 0.20) {
    tankTurretPivot.add(TM.makeCyl(0.013, 0.013, bskY1 - bskY0, 6, matSteelDk, bx, (bskY0 + bskY1) * 0.5, bskZ1));
    tankTurretPivot.add(TM.makeBox(0.026, 0.016, Math.abs(bskZ1 - bskZ0), matSteelDk, bx, bskY0, (bskZ0 + bskZ1) * 0.5));
  }
  // Stowage: rolled olive tarp w/ straps, wooden ammo crate & twin US jerrycans
  tankTurretPivot.add(TM.makeCyl(0.135, 0.135, 0.68, 14, matCanvas, -0.26, 0.57, -2.36, 0, 0, Math.PI * 0.5));
  for (const stX of [-0.46, -0.06]) {
    tankTurretPivot.add(TM.makeCyl(0.14, 0.14, 0.03, 12, matDark, stX, 0.57, -2.36, 0, 0, Math.PI * 0.5));
  }
  tankTurretPivot.add(TM.makeBox(0.32, 0.26, 0.34, matWood, 0.28, 0.56, -2.35));
  tankTurretPivot.add(TM.makeBox(0.14, 0.32, 0.26, matHull, 0.54, 0.59, -2.36));

  // PROPORTIONED LOW-PROFILE M1 COMMANDER'S CUPOLA (right rear) + WORKING .50-CAL M2HB!
  p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.38, 0.86, -0.28);
  tankTurretPivot.add(p140RwsPivot);
  p140RwsPivot.add(TM.makeCyl(0.35, 0.40, 0.34, 20, matCastTurret, 0, 0.17, 0));
  p140RwsPivot.add(TM.makeCyl(0.32, 0.36, 0.08, 20, matCastTurret, 0, 0.37, 0));
  // 5 Framed M1 Cupola Vision Blocks around the circumference
  for (let vb = 0; vb < 5; vb++) {
    const a = (vb / 5) * Math.PI * 2;
    const vx = Math.sin(a) * 0.36, vz = Math.cos(a) * 0.36;
    const vGrp = new THREE.Group();
    vGrp.position.set(vx, 0.24, vz);
    vGrp.rotation.y = a;
    vGrp.add(TM.makeBox(0.13, 0.09, 0.06, matSteelDk, 0, 0, 0));
    vGrp.add(TM.makeBox(0.095, 0.05, 0.02, matOpticGreen, 0, 0, 0.032));
    p140RwsPivot.add(vGrp);
  }
  // Cupola pintle mount & detailed .50-cal M2HB Browning
  p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.26, 0.36);
  p140RwsPivot.add(p140RwsGunPitch);
  p140RwsGunPitch.add(TM.makeBox(0.11, 0.13, 0.46, matSteelDk, 0, 0, 0.08));
  p140RwsGunPitch.add(TM.makeBox(0.14, 0.17, 0.24, matHull, 0.13, -0.02, 0.08)); // .50-cal ammo box
  p140RwsGunPitch.add(TM.makeBox(0.06, 0.04, 0.14, matBrass, 0.07, 0.02, 0.08));  // Brass ammo belt
  p140RwsGunPitch.add(TM.makeCyl(0.038, 0.042, 0.36, 12, matSteel, 0, 0.01, 0.46, Math.PI * 0.5, 0, 0));
  p140RwsGunPitch.add(TM.makeCyl(0.022, 0.027, 0.86, 12, matSteelDk, 0, 0.01, 0.82, Math.PI * 0.5, 0, 0));
  p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.01, 1.26);
  p140RwsGunPitch.add(p140RwsMuzzleTip);

  roofMgFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.15, 0.85, 7),
    new THREE.MeshBasicMaterial({ color: 0xffa62b, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  roofMgFlash.rotation.x = Math.PI * 0.5;
  roofMgFlash.position.set(0, 0.01, 1.60);
  roofMgFlash.visible = false;
  p140RwsGunPitch.add(roofMgFlash);

  // Loader's Oval Hatch (left roof) + Gunner's M31 Periscope Housing
  tankTurretPivot.add(TM.makeCyl(0.26, 0.29, 0.08, 18, matCastTurret, -0.44, 0.87, -0.22));
  tankTurretPivot.add(TM.makeCyl(0.22, 0.23, 0.03, 16, matSteelDk, -0.44, 0.92, -0.22));
  tankTurretPivot.add(TM.makeBox(0.16, 0.13, 0.18, matCastTurret, 0.38, 0.88, 0.66));
  tankTurretPivot.add(TM.makeBox(0.11, 0.07, 0.03, matOpticGreen, 0.38, 0.89, 0.76));

  // Articulated AN/VSS-1 Xenon/IR Searchlight Mounted Cleanly Above Mantlet
  const slGrp = new THREE.Group();
  slGrp.position.set(0, 0.98, 1.34);
  slGrp.add(TM.makeBox(0.035, 0.28, 0.05, matSteelDk, -0.22, -0.14, -0.02, 0.16, 0, 0));
  slGrp.add(TM.makeBox(0.035, 0.28, 0.05, matSteelDk,  0.22, -0.14, -0.02, 0.16, 0, 0));
  slGrp.add(TM.makeBox(0.50, 0.42, 0.36, matDark, 0, 0.10, 0.04));
  slGrp.add(TM.makeBox(0.52, 0.05, 0.38, matSteelDk, 0, 0.31, 0.04));
  slGrp.add(TM.makeBox(0.42, 0.34, 0.03, matGlass, 0, 0.10, 0.225));
  tankTurretPivot.add(slGrp);

  // Flex Whip Antenna w/ Spring Base
  tankTurretPivot.add(TM.makeCyl(0.038, 0.045, 0.14, 10, matSteelDk, -0.62, 0.86, -1.68));
  const ant = TM.addWhipAntenna(tankTurretPivot, matSteelDk, -0.62, 0.92, -1.68, 2.35);

  // =========================================================================
  // 4. 90mm M41 RIFLED GUN w/ SCULPTED M87A1 CANVAS MANTLET, CLAMPED BORE
  //    EVACUATOR, HOLLOW T-SHAPED BLAST DEFLECTOR & WORKING 7.62mm COAX!
  // =========================================================================
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.46, 1.48);
  tankTurretPivot.add(tankGunPitch);
  // Cast armored gun shield + ribbed canvas dust-cover boot + bolted steel frame
  tankGunPitch.add(TM.makeBox(0.74, 0.44, 0.36, matCastTurret, 0, 0, 0.04));
  tankGunPitch.add(TM.makeBox(0.80, 0.48, 0.16, matCanvas, 0, 0, 0.14));
  tankGunPitch.add(TM.makeBox(0.84, 0.035, 0.05, matSteelDk, 0,  0.24, 0.18));
  tankGunPitch.add(TM.makeBox(0.84, 0.035, 0.05, matSteelDk, 0, -0.24, 0.18));
  // Armored 7.62mm M73 Coax MG barrel + port sleeve
  tankGunPitch.add(TM.makeCyl(0.035, 0.040, 0.18, 10, matSteelDk, 0.28, 0.02, 0.26, Math.PI * 0.5, 0, 0));
  tankGunPitch.add(TM.makeCyl(0.015, 0.018, 0.56, 8, matSteelDk, 0.28, 0.02, 0.56, Math.PI * 0.5, 0, 0));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  // Heavy breech-collar sleeve + stepped 90mm tapered rifled barrel
  tankBarrelSlide.add(TM.makeCyl(0.118, 0.132, 0.72, 18, matCastTurret, 0, 0, 0.44, Math.PI * 0.5, 0, 0));
  const brl90 = TM.makeCyl(0.066, 0.094, 4.72, 20, matMainBarrelHot, 0, 0, 2.42, Math.PI * 0.5, 0, 0);
  // Concentric bore evacuator w/ twin steel clamping bands
  const boreEvac = TM.makeCyl(0.122, 0.122, 0.62, 20, matMainBarrelHot, 0, 0, 3.64, Math.PI * 0.5, 0, 0);
  tankBarrelSlide.add(TM.makeCyl(0.128, 0.128, 0.045, 18, matSteelDk, 0, 0, 3.42, Math.PI * 0.5, 0, 0));
  tankBarrelSlide.add(TM.makeCyl(0.128, 0.128, 0.045, 18, matSteelDk, 0, 0, 3.86, Math.PI * 0.5, 0, 0));
  // Sculpted hollow T-shaped M48 blast deflector muzzle brake
  const tBrakeGrp = new THREE.Group();
  tBrakeGrp.position.set(0, 0, 4.76);
  tBrakeGrp.add(TM.makeHollow(0.092, 0.050, 0.24, matSteelDk, 16));
  tBrakeGrp.add(TM.makeBox(0.50, 0.145, 0.052, matSteelDk, 0, 0, 0.12));
  tBrakeGrp.add(TM.makeBox(0.50, 0.036, 0.155, matSteelDk, 0,  0.075, 0.05));
  tBrakeGrp.add(TM.makeBox(0.50, 0.036, 0.155, matSteelDk, 0, -0.075, 0.05));
  tankBarrelSlide.add(brl90, boreEvac, tBrakeGrp);
  tankBarrelSlide.add(TM.makeBore(0.048, 4.82, 0.24));

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.04);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.6, 9), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.15;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 7), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.28, 0.02, 1.06);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matCastTurret, matTurretPlain, matUsDecal, matDark, matSteel, matSteelDk, matTrack, matWood, matCanvas, matBrass, matOpticGreen, matMainBarrelHot]);

  // v32.41.1 PERF: Batch static exterior meshes (with noVcCollapse so X-Ray shell transparency stays 100% intact!)
  if (KK.mergeStaticGroup) {
    const _mWheel = (list) => {
      for (let i = 0; i < list.length; i++) {
        KK.mergeStaticGroup(list[i], null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
      }
    };
    _mWheel(trackSprockets);
    _mWheel(trackIdlers);
    _mWheel(roadWheelsL);
    _mWheel(roadWheelsR);
    _mWheel(rollersL);
    _mWheel(rollersR);
    KK.mergeStaticGroup(p140RwsPivot, new Set([p140RwsGunPitch]), { castShadow: false, receiveShadow: true, noVcCollapse: true });
    KK.mergeStaticGroup(tankTurretPivot, new Set([tankGunPitch, p140RwsPivot, ant]), { castShadow: true, receiveShadow: true, noVcCollapse: true });
    const hullSkip = new Set([tankTurretPivot, ...trackSprockets, ...trackIdlers, ...roadWheelsL, ...roadWheelsR, ...rollersL, ...rollersR]);
    KK.mergeStaticGroup(chassis, hullSkip, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  }

  // Historical M48A3 4-Man X-Ray: Center Driver Flanked by Twin Front Hull Racks + Turret Bustle Ready Rack
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.48, engH: 0.66, engL: 1.85, engY: 1.08, engZ: -1.92,
    frontTrans: false,
    hasBowGunner: false, driverX: 0.0, driverY: 0.88, driverZ: 2.00,
    gunnerSide: 1, breechBaseZ: -0.56, shellLen: 0.82,
    hullRacks: [
      { x: -0.96, y: 0.84, z: 1.94, count: 16, cols: 4, dx: 0.12, dy: 0.11, len: 0.82 },
      { x:  0.60, y: 0.84, z: 1.94, count: 16, cols: 4, dx: 0.12, dy: 0.11, len: 0.82 },
      { x: -0.44, y: 0.68, z: 0.25, count: 8,  cols: 4, dx: 0.12, dy: 0.10, len: 0.82 }
    ],
    turretRacks: [
      { x: -0.46, y: 0.34, z: -1.24, count: 12, cols: 6, dx: 0.14, dy: 0.12, len: 0.82 }
    ]
  });

  trackSys = {
    left:  TM.buildClosedTrackSide(root, { sx: -1, tx: -1.44, trackW: 0.64, matTrack, matGrouser: matSteelDk, zF: 3.08, zFN: 3.38, zR: -3.08, zRT: -3.36, yTop: 1.22, yFrontBot: 0.45, yRearBot: 0.45 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.44, trackW: 0.64, matTrack, matGrouser: matSteelDk, zF: 3.08, zFN: 3.38, zR: -3.08, zRT: -3.36, yTop: 1.22, yFrontBot: 0.45, yRearBot: 0.45 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR, rollersL, rollersR,
    updateExtra(dt, speed) {
      const t = performance.now() * 0.001;
      ant.rotation.x = -(Math.sin(t * 2.5) * 0.025 + Math.min(0.14, Math.abs(speed || 0) * 0.004));
    }
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip, roofMgFlash, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_m48_patton", { arch: "military", style: "military_apc", rhd: false, beltY: 1.66, roofY: 2.18, seatZ: -1.15, yFloor: 0.96, cabW: 1.92, windZ: 2.00, windY: 1.72, windTilt: -0.22, special: "t72_periscope" });
}
