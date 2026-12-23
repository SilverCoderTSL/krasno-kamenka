// ============================================================================
// PzKpfw 140-II "Eisenkoloss" — Silver Directive Blueprint v2 (Gold-Standard)
// 118T Dev-Exclusive Quad-Track Twin-140mm Land Dreadnought
// Shares the exact Winter-Basalt Hex-Splinter Barracuda camo, stenciled
// Silver Directive decals, arrowhead NERA turret silhouette, hollow rifled
// bores, and Donnerschild Hard-Kill APS visual language as PzKpfw 140A4!
// ============================================================================
KK.VehicleBuilder.registerCar("pzkpfw_140_2", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, chassis,
    matChrome, matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys,
    p140SturmGroup, p140ApsFlash, p140XrayAnim,
    p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip,
    matMainBarrelHot, matAutoBarrelHot,
    plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "SD-140-II";
  hlY = 1.62; hlZ = 4.38; hlSpread = 1.54; roundHL = false;

  const SDK = KK.SilverDirectiveKit;
  const M = SDK ? SDK.createMaterials(0x1402) : {};
  const matGlacis = M.matGlacis || new THREE.MeshStandardMaterial({ color: 0x2b323b, roughness: 0.56, metalness: 0.34 });
  const matTurret = M.matTurret || new THREE.MeshStandardMaterial({ color: 0x2b323b, roughness: 0.54, metalness: 0.36 });
  const matSkirt = M.matSkirt || new THREE.MeshStandardMaterial({ color: 0x2b323b, roughness: 0.62, metalness: 0.30 });
  const matArmorDk = M.matArmorDk || new THREE.MeshStandardMaterial({ color: 0x1b2026, roughness: 0.68, metalness: 0.44 });
  const matNERA = M.matNERA || new THREE.MeshStandardMaterial({ color: 0x2a313a, roughness: 0.58, metalness: 0.40 });
  const matSteel = M.matSteel || new THREE.MeshStandardMaterial({ color: 0x454d56, roughness: 0.42, metalness: 0.76 });
  const matSteelDk = M.matSteelDk || new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.54, metalness: 0.68 });
  const matTrack = M.matRubberTrack || new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.90, metalness: 0.24 });
  const matCrimson = M.matCrimson || new THREE.MeshStandardMaterial({ color: 0xe63946, emissive: 0x7a0d16, emissiveIntensity: 0.42, roughness: 0.36, metalness: 0.35 });
  const matOptic = M.matOpticRed || new THREE.MeshStandardMaterial({ color: 0x1a0408, emissive: 0xff2244, emissiveIntensity: 1.05, roughness: 0.14, metalness: 0.85 });
  const matBrass = M.matBrass || new THREE.MeshStandardMaterial({ color: 0xd4a246, roughness: 0.34, metalness: 0.82 });
  const matCopper = M.matCopper || new THREE.MeshStandardMaterial({ color: 0xb85c38, roughness: 0.40, metalness: 0.78 });
  const matLws = new THREE.MeshBasicMaterial({ color: 0xffb703 });
  const matApsLed = new THREE.MeshBasicMaterial({ color: 0xe63946 });
  const matDecal = new THREE.MeshStandardMaterial({
    map: SDK ? SDK.makeSideDecalTex("SD-140-II", "EISENKOLOSS • SILVER DIRECTIVE") : null,
    roughness: 0.48, metalness: 0.30
  });

  matMainBarrelHot = new THREE.MeshStandardMaterial({ color: 0x262c32, emissive: 0xff3b00, emissiveIntensity: 0.0, roughness: 0.42, metalness: 0.76 });
  matAutoBarrelHot = new THREE.MeshStandardMaterial({ color: 0x20252a, emissive: 0xff5500, emissiveIntensity: 0.0, roughness: 0.40, metalness: 0.78 });

  const makeBox = (w, h, d, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };
  const makeCyl = (rt, rb, h, seg, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };
  const makeHollow = (rOut, rIn, len, mat, seg = 14) =>
    SDK ? SDK.makeHollowTubeZ(rOut, rIn, len, mat, seg, true) : makeCyl(rOut, rOut, len, seg, mat, 0, 0, len * 0.5, Math.PI * 0.5, 0, 0);
  const makeBore = (rIn, len, zOff) =>
    SDK ? SDK.makeBoreLinerZ(rIn, len, zOff) : new THREE.Object3D();

  // ==========================================================================
  // 1. QUAD-TRACK 4-POD SUSPENSION (Outer ±1.92m + Inner ±0.88m Armored Pods)
  // ==========================================================================
  const trackPods = [-1.92, -0.88, 0.88, 1.92];
  const podWheels = [];
  const podCleats = [];

  for (let p = 0; p < trackPods.length; p++) {
    const tx = trackPods[p];
    const isOuter = Math.abs(tx) > 1.3;
    const podW = isOuter ? 0.76 : 0.56;
    const podLen = isOuter ? 7.75 : 6.75;
    const podGrp = new THREE.Group();
    podGrp.position.set(tx, 0, 0);

    // Continuous rubber-padded steel track runs + sloped climbs
    podGrp.add(makeBox(podW, 0.14, podLen - 0.5, matTrack, 0, 1.08, 0));
    podGrp.add(makeBox(podW, 0.14, podLen - 1.1, matTrack, 0, 0.10, 0));
    podGrp.add(makeBox(podW, 0.14, 1.15, matTrack, 0, 0.58, podLen * 0.5 - 0.25, -0.68, 0, 0));
    podGrp.add(makeBox(podW, 0.14, 1.15, matTrack, 0, 0.58, -podLen * 0.5 + 0.25, 0.68, 0, 0));
    // Structural torsion beam housing
    podGrp.add(makeBox(podW * 0.60, 0.54, podLen - 1.0, matArmorDk, 0, 0.62, 0));

    // Detailed Ribbed Roadwheels w/ Rubber Tires, Steel Rims & Bolted Hubcaps
    const nWheels = isOuter ? 7 : 6;
    for (let w = 0; w < nWheels; w++) {
      const wz = (podLen * 0.40) - (w / (nWheels - 1)) * (podLen * 0.80);
      const wg = new THREE.Group();
      wg.position.set(0, 0.52, wz);
      wg.add(makeCyl(0.43, 0.43, podW * 0.84, 16, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.32, 0.32, podW * 0.88, 14, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.15, 0.15, podW * 0.94, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      if (isOuter) {
        const sSign = Math.sign(tx);
        for (let b = 0; b < 5; b++) {
          const ba = (b / 5) * Math.PI * 2;
          wg.add(makeCyl(0.025, 0.025, 0.05, 6, matChrome, sSign * (podW * 0.46), Math.cos(ba) * 0.22, Math.sin(ba) * 0.22, 0, 0, Math.PI * 0.5));
        }
      }
      podGrp.add(wg);
      podWheels.push(wg);
    }

    // Front Tension Idler & Rear Toothed Drive Sprocket
    const idler = makeCyl(0.41, 0.41, podW * 0.88, 14, matSteel, 0, 0.84, podLen * 0.5 - 0.10, 0, 0, Math.PI * 0.5);
    const sprocket = makeCyl(0.45, 0.45, podW * 0.92, 14, matSteel, 0, 0.84, -podLen * 0.5 + 0.10, 0, 0, Math.PI * 0.5);
    podGrp.add(idler, sprocket);
    podWheels.push(idler, sprocket);

    // Animated Track Cleat Grousers along top & bottom spans (Outer Pods)
    if (isOuter) {
      for (let c = 0; c < 14; c++) {
        const cz = -3.2 + c * 0.49;
        const cl = makeBox(podW + 0.04, 0.05, 0.12, matSteelDk, 0, 1.15, cz);
        podGrp.add(cl);
        podCleats.push({ mesh: cl, baseZ: cz });
      }
    }

    // Heavy Winter-Basalt Barracuda NERA Side Skirts + Silver Directive Stenciled Plate
    if (isOuter) {
      const sSign = Math.sign(tx);
      podGrp.add(makeBox(0.14, 0.86, podLen + 0.25, matSkirt, sSign * (podW * 0.5 + 0.09), 1.06, 0, 0, 0, -sSign * 0.06));
      for (let t = -3; t <= 3; t++) {
        podGrp.add(makeBox(0.11, 0.60, 0.96, matNERA, sSign * (podW * 0.5 + 0.18), 1.08, t * 1.05));
        podGrp.add(makeBox(0.03, 0.06, 0.92, matSteel, sSign * (podW * 0.5 + 0.24), 1.38, t * 1.05));
      }
      // Armored Front Mudguards & Crimson Tactical Chevron
      podGrp.add(makeBox(podW + 0.20, 0.10, 0.72, matArmorDk, 0, 1.24, podLen * 0.5 + 0.08, 0.35, 0, 0));
      podGrp.add(makeBox(0.04, 0.28, 1.55, matCrimson, sSign * (podW * 0.5 + 0.24), 1.16, 2.75));
      // Stenciled Silver Directive Side Identification Plate
      const decalPlate = makeBox(0.04, 0.36, 1.48, matDecal, sSign * (podW * 0.5 + 0.25), 1.16, 0.45);
      podGrp.add(decalPlate);
    }
    chassis.add(podGrp);
  }

  // ==========================================================================
  // 2. FACETED SILVER DIRECTIVE ELLIPTICAL HULL + HYDRAULIC SIEGE DOZER
  // ==========================================================================
  // Main armored hull core with Winter-Basalt Hex-Splinter camo
  chassis.add(makeBox(4.42, 0.84, 7.90, matGlacis, 0, 1.40, -0.05));
  // Steeply sloped upper glacis & composite beak matching 140A4 arrowhead geometry
  chassis.add(makeBox(4.18, 0.62, 2.55, matGlacis, 0, 1.58, 3.75, 0.34, 0, 0));
  chassis.add(makeBox(3.96, 0.52, 1.80, matArmorDk, 0, 1.08, 4.24, -0.46, 0, 0));
  // Recessed Driver Periscope Hood (3 armored vision blocks)
  chassis.add(makeBox(0.92, 0.24, 0.72, matArmorDk, 0, 1.88, 2.75));
  for (const dx of [-0.26, 0, 0.26]) {
    chassis.add(makeBox(0.18, 0.10, 0.08, matOptic, dx, 1.92, 3.12));
  }
  // Sloped cast side-hull cheeks
  chassis.add(makeBox(0.64, 0.80, 7.75, matGlacis, -2.22, 1.50, -0.05, 0, 0, 0.40));
  chassis.add(makeBox(0.64, 0.80, 7.75, matGlacis,  2.22, 1.50, -0.05, 0, 0, -0.40));

  // Rear Twin-V12 Marine Diesel Engine Deck (140A4-style slatted armored radiator grilles)
  chassis.add(makeBox(3.76, 0.24, 3.05, matArmorDk, 0, 1.86, -2.42));
  for (let g = 0; g < 8; g++) {
    chassis.add(makeBox(1.48, 0.07, 0.20, matSteelDk, -0.94, 1.99, -1.28 - g * 0.32));
    chassis.add(makeBox(1.48, 0.07, 0.20, matSteelDk,  0.94, 1.99, -1.28 - g * 0.32));
  }
  // Dual Rear Armored Exhaust Ducts + Tow Shackles + Spare Track Links
  for (const sx of [-1.28, 1.28]) {
    chassis.add(makeBox(0.54, 0.34, 0.92, matSteelDk, sx, 1.70, -4.10));
    chassis.add(makeCyl(0.16, 0.18, 0.45, 10, matSteel, sx, 1.70, -4.55, Math.PI * 0.5, 0, 0));
    chassis.add(makeBox(0.22, 0.26, 0.32, matSteel, sx * 1.12, 1.24, -4.18));
  }

  // Built-In Heavy Serrated Hydraulic Siege Dozer Blade
  const dozerGrp = new THREE.Group();
  dozerGrp.position.set(0, 0.88, 4.86);
  dozerGrp.add(makeBox(4.68, 1.02, 0.22, matArmorDk, 0, 0.06, 0.10, -0.24, 0, 0));
  dozerGrp.add(makeBox(4.74, 0.24, 0.32, matSteel, 0, -0.40, 0.25, -0.08, 0, 0));
  dozerGrp.add(makeBox(4.62, 0.14, 0.18, matCrimson, 0, 0.46, 0.04, -0.24, 0, 0));
  for (let d = -5; d <= 5; d++) {
    dozerGrp.add(makeBox(0.22, 0.16, 0.36, matChrome, d * 0.40, -0.46, 0.40, 0.18, 0, 0));
  }
  for (const sx of [-1.48, 1.48]) {
    dozerGrp.add(makeBox(0.26, 0.30, 1.18, matArmorDk, sx, -0.10, -0.42));
    dozerGrp.add(makeCyl(0.12, 0.12, 1.08, 10, matSteel, sx, 0.28, -0.36, 1.25, 0, 0));
    dozerGrp.add(makeCyl(0.065, 0.065, 0.68, 8, matChrome, sx, 0.18, -0.05, 1.25, 0, 0));
  }
  chassis.add(dozerGrp);

  // Armored Recessed LED Headlights w/ Brush Guards & Taillights
  for (const [sx, hlMat] of [[-1.54, matHeadlightL], [1.54, matHeadlightR]]) {
    chassis.add(makeBox(0.56, 0.26, 0.24, matArmorDk, sx, 1.62, 4.34));
    chassis.add(makeBox(0.44, 0.16, 0.12, hlMat, sx, 1.62, 4.44));
  }
  chassis.add(makeBox(0.42, 0.18, 0.14, matTaillightL, -1.62, 1.56, -4.12));
  chassis.add(makeBox(0.42, 0.18, 0.14, matTaillightR,  1.62, 1.56, -4.12));

  // Optional Eisenkoloss Siege Overpressure Package (toggled via eisenOverdrive upgrade)
  p140SturmGroup = new THREE.Group();
  for (const sx of [-1, 1]) {
    p140SturmGroup.add(makeBox(0.26, 0.62, 3.05, matNERA, sx * 2.42, 1.56, 1.05, 0, 0, -sx * 0.22));
    p140SturmGroup.add(makeBox(0.06, 0.18, 2.85, matCrimson, sx * 2.55, 1.60, 1.05, 0, 0, -sx * 0.22));
    p140SturmGroup.add(makeBox(0.98, 0.26, 1.70, matNERA, sx * 1.18, 2.00, 2.75, 0.34, 0, 0));
  }
  p140SturmGroup.visible = !!(vState && vState.upgrades && vState.upgrades.eisenOverdrive && !(vState.stowedUpgrades && vState.stowedUpgrades.eisenOverdrive));
  chassis.add(p140SturmGroup);

  // ==========================================================================
  // 3. ARROWHEAD SILVER DIRECTIVE COMPOSITE TURRET (140A4 DNA, WIDENED FOR TWIN-140mm!)
  // ==========================================================================
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.84, 0.08);
  chassis.add(tankTurretPivot);

  // Armored Turret Race Ring Collar
  tankTurretPivot.add(makeCyl(1.86, 1.98, 0.24, 24, matSteelDk, 0, 0.10, 0));

  // Extruded Sculpted Arrowhead Composite Turret Shell (140A4 Signature Silhouette!)
  const turShape = new THREE.Shape();
  turShape.moveTo(-1.18,  2.35); // Left front mantlet shoulder
  turShape.lineTo( 1.18,  2.35); // Right front mantlet shoulder
  turShape.lineTo( 2.02,  0.95); // Right arrowhead NERA cheek tip
  turShape.lineTo( 1.84, -1.65); // Right mid-bustle
  turShape.lineTo( 1.62, -3.55); // Right rear bustle corner
  turShape.lineTo(-1.62, -3.55); // Left rear bustle corner
  turShape.lineTo(-1.84, -1.65); // Left mid-bustle
  turShape.lineTo(-2.02,  0.95); // Left arrowhead NERA cheek tip
  turShape.closePath();
  const turGeo = new THREE.ExtrudeGeometry(turShape, { depth: 0.96, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.10, bevelSegments: 2 });
  turGeo.rotateX(Math.PI * 0.5);
  const turCore = new THREE.Mesh(turGeo, matTurret);
  turCore.position.set(0, 1.18, 0);
  turCore.castShadow = true; turCore.receiveShadow = true;
  tankTurretPivot.add(turCore);

  // Upper Sloped Roof NERA Armor Slab + Blow-Off Bustle Panels
  tankTurretPivot.add(makeBox(2.75, 0.14, 2.30, matNERA, 0, 1.24, -2.25));
  tankTurretPivot.add(makeBox(2.35, 0.08, 1.85, matSteelDk, 0, 1.32, -2.30));
  // Side Turret Storage Baskets + Crimson Directive Chevron Accents + Stenciled Decals
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(makeBox(0.22, 0.44, 1.65, matArmorDk, sx * 1.92, 0.72, -2.25));
    tankTurretPivot.add(makeBox(0.05, 0.34, 1.48, matDecal, sx * 2.04, 0.72, -0.45));
    tankTurretPivot.add(makeBox(0.05, 0.18, 1.15, matCrimson, sx * 2.04, 0.96, 0.65));
    // 4-Tube 81mm Multi-Spectral Smoke Discharger Bank per turret cheek
    for (let sm = 0; sm < 4; sm++) {
      tankTurretPivot.add(makeCyl(0.048, 0.048, 0.34, 8, matSteelDk, sx * (1.76 + sm * 0.05), 0.92 + sm * 0.04, 1.32 - sm * 0.12, 0.55, sx * 0.42, 0));
    }
  }

  // Commander CITV Panoramic Thermal Mast (Identical 140A4 Zielfalken Optic Family!)
  const citvBase = makeCyl(0.26, 0.30, 0.24, 14, matArmorDk, -0.92, 1.32, 0.65);
  const citvHead = makeBox(0.56, 0.42, 0.58, matNERA, -0.92, 1.66, 0.65);
  const citvLens = makeBox(0.38, 0.20, 0.08, matOptic, -0.92, 1.66, 0.96);
  tankTurretPivot.add(citvBase, citvHead, citvLens);

  // 4-Corner Donnerschild A8 AESA Radar Panels + Hard-Kill Launcher Pods + LWS Pucks
  const apsCorners = [[-1.72, 1.18, 1.45], [1.72, 1.18, 1.45], [-1.58, 1.20, -3.20], [1.58, 1.20, -3.20]];
  for (const [ax, ay, az] of apsCorners) {
    const xS = Math.sign(ax), zS = Math.sign(az);
    const pod = new THREE.Group();
    pod.position.set(ax, ay, az);
    pod.rotation.y = Math.atan2(xS, zS);
    pod.add(makeBox(0.36, 0.28, 0.22, matArmorDk, 0, 0, 0));
    // Flat hexagonal AESA radar face
    pod.add(makeBox(0.28, 0.20, 0.05, matSteel, 0, 0, 0.12));
    pod.add(makeBox(0.18, 0.05, 0.04, matApsLed, 0, 0.08, 0.14));
    // Twin angled hard-kill counter-munition launch tubes
    pod.add(makeCyl(0.065, 0.065, 0.44, 8, matSteelDk, -0.09, 0.22, 0.05, 0.55, 0, 0));
    pod.add(makeCyl(0.065, 0.065, 0.44, 8, matSteelDk,  0.09, 0.22, 0.05, 0.55, 0, 0));
    // LWS Sensor Puck
    pod.add(makeCyl(0.055, 0.055, 0.08, 8, matLws, 0, 0.20, -0.10));
    tankTurretPivot.add(pod);
  }

  // Revamped Trophy / Arena-M Hard-Kill APS Burst Rig (ZERO blue wireframe bubble!)
  p140ApsFlash = SDK ? SDK.buildHardKillApsRig(apsCorners) : new THREE.Group();
  p140ApsFlash.visible = false;
  tankTurretPivot.add(p140ApsFlash);

  // Dual Flexible Whip Antennas
  const whipAntennas = [];
  for (const ax of [-1.22, 1.22]) {
    const ant = new THREE.Group();
    ant.position.set(ax, 1.26, -3.38);
    ant.add(makeCyl(0.014, 0.028, 3.05, 6, matSteelDk, 0, 1.52, 0));
    tankTurretPivot.add(ant);
    whipAntennas.push(ant);
  }

  // --------------------------------------------------------------------------
  // TWIN-BARREL HOLLOW 140mm Rh-140/56 ETC MAIN CANNONS (140A4 Barrel DNA!)
  // --------------------------------------------------------------------------
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.68, 2.20);
  tankTurretPivot.add(tankGunPitch);

  // Armored Recessed Twin-Mantlet Shroud + MRS Laser Reference Sensor
  tankGunPitch.add(makeBox(1.86, 0.72, 0.96, matNERA, 0, 0, 0.04));
  tankGunPitch.add(makeBox(1.56, 0.54, 0.55, matArmorDk, 0, 0, 0.56));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);

  const barrelOffsets = [-0.36, 0.36];
  for (const bx of barrelOffsets) {
    const bGrp = new THREE.Group();
    bGrp.position.set(bx, 0, 0);
    // Thermal jacket root + long hollow 140mm smoothbore tube + dark bore liner
    bGrp.add(makeHollow(0.185, 0.074, 1.55, matNERA, 14));
    const mainTube = makeHollow(0.135, 0.074, 5.20, matMainBarrelHot, 14);
    mainTube.position.z = 1.45;
    bGrp.add(mainTube);
    bGrp.add(makeBore(0.074, 5.80, 0.85));
    // Eccentric Bore Evacuator (Fume Extractor)
    const evac = makeHollow(0.215, 0.132, 0.92, matTurret, 14);
    evac.position.z = 2.85;
    bGrp.add(evac);
    // Heavy 4-Slot Perforated Muzzle Brake (140A4 style!)
    const mb = makeBox(0.36, 0.32, 0.76, matSteelDk, 0, 0, 6.45);
    bGrp.add(mb);
    for (let sl = 0; sl < 3; sl++) {
      bGrp.add(makeBox(0.39, 0.14, 0.10, matTrack, 0, 0, 6.20 + sl * 0.22));
    }
    // Muzzle Reference Sensor (MRS) Fin on barrel tip
    bGrp.add(makeBox(0.04, 0.16, 0.08, matSteel, 0, 0.20, 6.72));
    tankBarrelSlide.add(bGrp);
  }
  // Harmonic Dampener Cross-Yoke tying twin 140mm barrels together
  tankBarrelSlide.add(makeBox(0.98, 0.24, 0.44, matSteel, 0, 0, 2.05));

  // Twin Volumetric Muzzle Flash Cones
  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 6.95);
  const flashMat = new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
  const flashCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const bx of barrelOffsets) {
    const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.72, 3.0, 10), flashMat);
    fCone.rotation.x = Math.PI * 0.5; fCone.position.set(bx, 0, 1.35);
    const fCore = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), flashCoreMat);
    fCore.position.set(bx, 0, 0.15);
    tankMainFlash.add(fCone, fCore);
  }
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  // --------------------------------------------------------------------------
  // 6-TUBE 122mm BUSTLE SIEGE ROCKET POD (Left Turret Cheek/Bustle)
  // --------------------------------------------------------------------------
  const siegePod = new THREE.Group();
  siegePod.position.set(-2.14, 0.98, -1.55);
  siegePod.rotation.x = -0.12;
  siegePod.add(makeBox(0.92, 0.66, 2.05, matNERA, 0, 0, 0));
  siegePod.add(makeBox(0.96, 0.10, 1.85, matCrimson, 0, 0.34, 0));
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const rx = (col - 1) * 0.26, ry = (row - 0.5) * 0.27;
      const tube = makeHollow(0.095, 0.072, 2.12, matSteelDk, 10);
      tube.position.set(rx, ry, -1.04);
      siegePod.add(tube);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.26, 8), matCrimson);
      nose.rotation.x = Math.PI * 0.5; nose.position.set(rx, ry, 1.12);
      siegePod.add(nose);
    }
  }
  tankTurretPivot.add(siegePod);

  // --------------------------------------------------------------------------
  // ROOF-MOUNTED 6-BARREL 30mm ROTARY CIWS POD (p140RwsPivot / p140RwsGunPitch)
  // --------------------------------------------------------------------------
  p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.86, 1.28, -0.35);
  tankTurretPivot.add(p140RwsPivot);

  p140RwsPivot.add(makeCyl(0.44, 0.50, 0.26, 14, matSteelDk, 0, 0.12, 0));
  p140RwsPivot.add(makeBox(0.82, 0.36, 0.78, matNERA, 0, 0.36, -0.04));
  // Ku-Band CIWS Tracking Radar Dome + Optical Pod
  p140RwsPivot.add(makeCyl(0.24, 0.26, 0.34, 14, matArmorDk, -0.36, 0.70, -0.14));
  p140RwsPivot.add(makeBox(0.24, 0.14, 0.08, matOptic, -0.36, 0.72, 0.04));

  p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.48, 0.12);
  p140RwsPivot.add(p140RwsGunPitch);

  p140RwsGunPitch.add(makeBox(0.44, 0.38, 0.86, matArmorDk, 0, 0, 0.08));
  p140RwsGunPitch.add(makeCyl(0.26, 0.26, 0.52, 14, matSteelDk, 0.36, -0.02, -0.04, Math.PI * 0.5, 0, 0));

  const ciwsCluster = new THREE.Group();
  ciwsCluster.position.set(0, 0.02, 0.48);
  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2;
    const brl = makeHollow(0.028, 0.014, 1.98, matAutoBarrelHot, 8);
    brl.position.set(Math.cos(a) * 0.086, Math.sin(a) * 0.086, 0);
    ciwsCluster.add(brl);
  }
  ciwsCluster.add(makeCyl(0.135, 0.135, 0.10, 12, matSteel, 0, 0, 0.96, Math.PI * 0.5, 0, 0));
  ciwsCluster.add(makeCyl(0.135, 0.135, 0.12, 12, matSteel, 0, 0, 1.80, Math.PI * 0.5, 0, 0));
  p140RwsGunPitch.add(ciwsCluster);

  p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.02, 2.50);
  p140RwsGunPitch.add(p140RwsMuzzleTip);

  tankCoaxFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.30, 1.25, 8),
    new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0, 0.02, 2.90);
  tankCoaxFlash.visible = false;
  p140RwsGunPitch.add(tankCoaxFlash);

  // ==========================================================================
  // 4. FULL WAR THUNDER 3D CUTAWAY X-RAY INTERNALS (Matches 140A4 Contract!)
  // ==========================================================================
  if (SDK && SDK.registerShellMats) {
    SDK.registerShellMats(chassis, [matGlacis, matTurret, matSkirt, matArmorDk, matNERA, matSteel, matSteelDk, matTrack, matCrimson, matDecal, matMainBarrelHot, matAutoBarrelHot]);
  }
  const matXEng = new THREE.MeshStandardMaterial({ color: 0xee7722, emissive: 0x7a3408, emissiveIntensity: 0.45, roughness: 0.4, metalness: 0.65 });
  const matXCrew = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.45, roughness: 0.45, metalness: 0.35 });
  const matXBreech = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x334155, emissiveIntensity: 0.4, roughness: 0.38, metalness: 0.72 });
  const matXAmmo = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.5, roughness: 0.32, metalness: 0.75 });
  const matXRam = new THREE.MeshStandardMaterial({ color: 0xff3b5c, emissive: 0x991b1b, emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.6 });

  const xrayRoot = new THREE.Group();
  xrayRoot.userData.isXrayInternal = true;
  xrayRoot.visible = false;
  xrayRoot.add(makeBox(0.98, 0.76, 2.35, matXEng, -0.82, 1.34, -2.35));
  xrayRoot.add(makeBox(0.98, 0.76, 2.35, matXEng,  0.82, 1.34, -2.35));
  xrayRoot.add(makeCyl(0.18, 0.18, 2.65, 12, matXBreech, 0, 1.05, -2.35, Math.PI * 0.5, 0, 0));
  xrayRoot.add(makeBox(2.05, 0.88, 1.85, matXCrew, 0, 1.38, 1.95));
  chassis.add(xrayRoot);

  const turX = new THREE.Group();
  turX.userData.isXrayInternal = true;
  turX.visible = false;
  turX.position.copy(tankTurretPivot.position);

  const gunPivotX = new THREE.Group();
  gunPivotX.position.set(0, 0.68, 2.20);
  const breechX = new THREE.Group();
  breechX.position.set(0, 0, -0.68);
  breechX.add(makeBox(0.54, 0.44, 1.25, matXBreech, -0.36, 0, 0));
  breechX.add(makeBox(0.54, 0.44, 1.25, matXBreech,  0.36, 0, 0));
  gunPivotX.add(breechX);
  turX.add(gunPivotX);

  const rackShells = [];
  for (let side = -1; side <= 1; side += 2) {
    for (let r = 0; r < 14; r++) {
      const shM = makeCyl(0.068, 0.068, 1.12, 8, matXAmmo, side * (0.48 + (r % 3) * 0.22), 0.58 + Math.floor(r / 7) * 0.24, -2.35 - (r % 2) * 0.15, Math.PI * 0.5, 0, 0);
      turX.add(shM);
      rackShells.push(shM);
    }
  }
  const ramShell = makeCyl(0.072, 0.072, 1.22, 8, matXRam, 0, 0.68, -1.25, Math.PI * 0.5, 0, 0);
  ramShell.visible = false;
  const ramRod = makeCyl(0.045, 0.045, 1.40, 8, matXBreech, 0, 0.68, -2.05, Math.PI * 0.5, 0, 0);
  turX.add(ramShell, ramRod);
  chassis.add(turX);

  p140XrayAnim = { turX, breechX, gunPivotX, rackShells, ramShell, ramRod };

  // Quad-Track & CIWS Gatling Barrel Animator
  let _ciwsSpin = 0;
  let _cleatOffset = 0;
  trackSys = {
    update(dt, speed, steer, st) {
      const sp = (st && st.wheelSpins && typeof st.wheelSpins[0] === "number") ? st.wheelSpins[0] : null;
      if (sp !== null) {
        for (let i = 0; i < podWheels.length; i++) podWheels[i].rotation.x = sp;
      } else {
        const dSpin = (speed || 0) * dt * 0.65;
        for (let i = 0; i < podWheels.length; i++) podWheels[i].rotation.x += dSpin;
      }
      // Scroll outer track cleats
      _cleatOffset = (_cleatOffset + (speed || 0) * dt * 0.28) % 0.49;
      for (let i = 0; i < podCleats.length; i++) {
        podCleats[i].mesh.position.z = podCleats[i].baseZ + _cleatOffset;
      }
      // Spin 6-barrel 30mm CIWS cluster when firing!
      if (tankCoaxFlash && tankCoaxFlash.visible) _ciwsSpin = 42.0;
      else _ciwsSpin = Math.max(0, _ciwsSpin - dt * 26.0);
      if (_ciwsSpin > 0.05) ciwsCluster.rotation.z += _ciwsSpin * dt;

      // Sway whip antennas
      const t = performance.now() * 0.001;
      const sway = Math.sin(t * 2.8) * 0.025 + Math.min(0.16, Math.abs(speed || 0) * 0.004);
      for (let i = 0; i < whipAntennas.length; i++) {
        whipAntennas[i].rotation.x = -sway;
        whipAntennas[i].rotation.z = (i === 0 ? 1 : -1) * Math.cos(t * 2.1 + i) * 0.02;
      }
      // Sync X-ray internal visibility
      const xOn = !!(st && st.xrayActive);
      xrayRoot.visible = xOn;
      turX.visible = xOn;
    }
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;

  Object.assign(ctx, {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys,
    p140SturmGroup, p140ApsFlash, p140XrayAnim,
    p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip,
    matMainBarrelHot, matAutoBarrelHot,
    plateText, hlY, hlZ, hlSpread, roundHL
  });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("pzkpfw_140_2", {
    arch: "military", style: "military_apc", rhd: false,
    beltY: 1.88, roofY: 2.42, seatZ: -1.75, yFloor: 1.15,
    cabW: 2.25, windZ: 2.25, windY: 2.05, windTilt: -0.22,
    special: "t72_periscope"
  });
}
