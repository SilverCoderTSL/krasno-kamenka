// ============================================================================
// PzKpfw VI "Tiger I-M" (Modernized 62T Silver Directive Tiger I)
// Dev-Only Modernized Evolution of the Legendary Tiger I:
// • Iconic Boxy Vertical-Plate Hull + Interleaved Schachtellaufwerk Roadwheels
// • Twin Rear Armored Exhaust Stacks + Dual Feifel Air-Filter Canisters
// • Iconic Horseshoe-Shaped Turret w/ Rear Rommelkiste Stowage Bin & Cupola
// • Hollow 88mm KwK 36/M ETC L/56 w/ Classic Double-Baffle Muzzle Brake
// • Modern Silver Directive Tech: Winter-Basalt Hex-Splinter Camo, NERA Tiles,
//   Roof 30mm RWS, Zielfalken CITV, Donnerschild A9 Hard-Kill APS & Full X-Ray!
// ============================================================================
KK.VehicleBuilder.registerCar("pzkpfw_tiger_m", function(ctx) {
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

  plateText = "SD-TIGER-M";
  hlY = 1.62; hlZ = 3.12; hlSpread = 1.24; roundHL = true;

  const SDK = KK.SilverDirectiveKit;
  const M = SDK ? SDK.createMaterials(0x6101) : {};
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
  const matLws = new THREE.MeshBasicMaterial({ color: 0xffb703 });
  const matApsLed = new THREE.MeshBasicMaterial({ color: 0xe63946 });
  const matDecal = new THREE.MeshStandardMaterial({
    map: SDK ? SDK.makeSideDecalTex("TIGER I-M", "PzKpfw VI • SILVER DIRECTIVE") : null,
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
  // 1. SIGNATURE INTERLEAVED SCHACHTELLAUFWERK ROADWHEELS & 725mm WIDE TRACKS
  // ==========================================================================
  const podWheels = [];
  const podCleats = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.44;
    const tGrp = new THREE.Group();
    tGrp.position.set(tx, 0, 0);

    // Wide 0.74m Tiger I tracks
    tGrp.add(makeBox(0.74, 0.13, 5.45, matTrack, 0, 0.10, 0));
    tGrp.add(makeBox(0.74, 0.13, 5.85, matTrack, 0, 1.06, 0));
    tGrp.add(makeBox(0.74, 0.13, 1.15, matTrack, 0, 0.58, 2.95, -0.78, 0, 0));
    tGrp.add(makeBox(0.74, 0.13, 1.15, matTrack, 0, 0.58, -2.95, 0.78, 0, 0));

    // Interleaved / Overlapping Roadwheels (8 staggered wheel stations per side!)
    for (let w = 0; w < 8; w++) {
      const wz = 2.25 - w * 0.64;
      const isOuterWheel = (w % 2 === 0);
      const xOff = isOuterWheel ? sx * 0.14 : -sx * 0.08;
      const wg = new THREE.Group();
      wg.position.set(xOff, 0.52, wz);
      wg.add(makeCyl(0.41, 0.41, 0.24, 16, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.35, 0.35, 0.26, 14, matArmorDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.14, 0.14, 0.30, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      tGrp.add(wg);
      podWheels.push(wg);
    }
    // Signature Front Toothed Drive Sprocket & Rear Tension Idler
    const sprocket = makeCyl(0.42, 0.42, 0.66, 14, matSteel, 0, 0.80, 2.86, 0, 0, Math.PI * 0.5);
    const idler = makeCyl(0.38, 0.38, 0.64, 14, matSteelDk, 0, 0.78, -2.86, 0, 0, Math.PI * 0.5);
    tGrp.add(sprocket, idler);
    podWheels.push(sprocket, idler);

    // Animated Track Cleats
    for (let c = 0; c < 12; c++) {
      const cz = -2.65 + c * 0.48;
      const cl = makeBox(0.76, 0.04, 0.11, matSteelDk, 0, 1.13, cz);
      tGrp.add(cl);
      podCleats.push({ mesh: cl, baseZ: cz });
    }

    // Iconic Tiger I Hinged Fender Flaps + Modernized Modular NERA Skirt Plates
    tGrp.add(makeBox(0.84, 0.08, 6.25, matSkirt, 0, 1.24, 0));
    tGrp.add(makeBox(0.84, 0.08, 0.56, matArmorDk, 0, 1.18, 3.28, 0.42, 0, 0));
    for (let s = -2; s <= 2; s++) {
      tGrp.add(makeBox(0.08, 0.46, 1.05, matNERA, sx * 0.42, 1.06, s * 1.12));
    }
    chassis.add(tGrp);
  }

  // ==========================================================================
  // 2. ICONIC BOXY TIGER I HULL + TWIN EXHAUST STACKS + FEIFEL AIR FILTERS
  // ==========================================================================
  // Lower hull tub + Wide Boxy Overhanging Upper Superstructure (Signature Tiger I!)
  chassis.add(makeBox(2.20, 0.86, 6.05, matArmorDk, 0, 0.96, 0));
  chassis.add(makeBox(3.56, 0.72, 6.18, matGlacis, 0, 1.56, -0.02));
  // Iconic Vertical Driver Front Plate + Sloped Glacis Step
  chassis.add(makeBox(3.52, 0.68, 0.24, matGlacis, 0, 1.58, 3.04));
  chassis.add(makeBox(3.48, 0.34, 0.92, matArmorDk, 0, 1.12, 3.12, -0.44, 0, 0));
  // Driver's Armored Vision Slit (Left) + Modernized Bow Optical Pod (Right)
  chassis.add(makeBox(0.56, 0.20, 0.14, matArmorDk, -0.78, 1.66, 3.18));
  chassis.add(makeBox(0.36, 0.08, 0.08, matOptic, -0.78, 1.66, 3.24));
  chassis.add(makeCyl(0.16, 0.18, 0.18, 12, matSteelDk, 0.78, 1.62, 3.18, Math.PI * 0.5, 0, 0));
  chassis.add(makeBox(0.14, 0.10, 0.08, matOptic, 0.78, 1.62, 3.28));
  // Modernized Front NERA Bricks + Spare Track Bar across lower nose
  for (let b = -3; b <= 3; b++) {
    chassis.add(makeBox(0.42, 0.26, 0.12, matNERA, b * 0.46, 1.24, 3.24));
  }
  // Side Hull Stenciled Silver Directive Decals & Crimson Identification Stripes
  for (const sx of [-1, 1]) {
    chassis.add(makeBox(0.05, 0.38, 1.56, matDecal, sx * 1.80, 1.60, 0.45));
    chassis.add(makeBox(0.05, 0.22, 1.25, matCrimson, sx * 1.80, 1.64, 2.15));
  }

  // Rear Engine Deck Grilles + ICONIC TWIN VERTICAL EXHAUST STACKS + FEIFEL CANISTERS!
  chassis.add(makeBox(3.05, 0.16, 2.25, matArmorDk, 0, 1.94, -1.85));
  for (let g = 0; g < 5; g++) {
    chassis.add(makeBox(1.18, 0.06, 0.22, matSteelDk, -0.78, 2.04, -1.10 - g * 0.34));
    chassis.add(makeBox(1.18, 0.06, 0.22, matSteelDk,  0.78, 2.04, -1.10 - g * 0.34));
  }
  for (const sx of [-0.58, 0.58]) {
    // Vertical Armored Exhaust Shroud & Pipe
    chassis.add(makeCyl(0.15, 0.16, 1.12, 10, matSteelDk, sx, 1.56, -3.22));
    chassis.add(makeBox(0.38, 0.96, 0.26, matArmorDk, sx, 1.54, -3.28));
    // Feifel Dual Air-Filter Canisters on outer rear flanks
    chassis.add(makeCyl(0.24, 0.24, 0.78, 12, matNERA, sx * 2.15, 1.64, -3.18));
  }

  // Classic Center-Offset Bosch-Style Armored LED Headlights & Taillights
  chassis.add(makeCyl(0.14, 0.14, 0.24, 10, matArmorDk, -1.24, 1.62, 3.12, Math.PI * 0.5, 0, 0));
  chassis.add(makeCyl(0.11, 0.11, 0.06, 10, matHeadlightL, -1.24, 1.62, 3.24, Math.PI * 0.5, 0, 0));
  chassis.add(makeCyl(0.14, 0.14, 0.24, 10, matArmorDk,  1.24, 1.62, 3.12, Math.PI * 0.5, 0, 0));
  chassis.add(makeCyl(0.11, 0.11, 0.06, 10, matHeadlightR,  1.24, 1.62, 3.24, Math.PI * 0.5, 0, 0));
  chassis.add(makeBox(0.28, 0.14, 0.10, matTaillightL, -1.35, 1.48, -3.14));
  chassis.add(makeBox(0.28, 0.14, 0.10, matTaillightR,  1.35, 1.48, -3.14));

  // Optional Tiger I-M Modernized NERA Upgrade Visuals
  p140SturmGroup = new THREE.Group();
  for (const sx of [-1, 1]) {
    p140SturmGroup.add(makeBox(0.18, 0.54, 2.85, matNERA, sx * 1.92, 1.58, 0.25));
    p140SturmGroup.add(makeBox(0.05, 0.14, 2.65, matCrimson, sx * 2.02, 1.58, 0.25));
  }
  p140SturmGroup.visible = !!(vState && vState.upgrades && vState.upgrades.tigerModernArmor && !(vState.stowedUpgrades && vState.stowedUpgrades.tigerModernArmor));
  chassis.add(p140SturmGroup);

  // ==========================================================================
  // 3. ICONIC HORSESHOE TIGER I TURRET + 88mm KwK 36/M ETC + 30mm RWS + APS
  // ==========================================================================
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.92, 0.18);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(makeCyl(1.36, 1.44, 0.16, 20, matSteelDk, 0, 0.08, 0));

  // Extruded Iconic Horseshoe Tiger I Turret (Flat Front, Rounded U-Back!)
  const tigerTurShape = new THREE.Shape();
  tigerTurShape.moveTo(-1.18,  1.35);
  tigerTurShape.lineTo( 1.18,  1.35);
  tigerTurShape.lineTo( 1.38,  0.45);
  tigerTurShape.absarc(0, -0.15, 1.38, 0, Math.PI, true);
  tigerTurShape.lineTo(-1.18,  1.35);
  tigerTurShape.closePath();
  const tigerTurGeo = new THREE.ExtrudeGeometry(tigerTurShape, { depth: 0.96, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 2 });
  tigerTurGeo.rotateX(Math.PI * 0.5);
  const tigerTurCore = new THREE.Mesh(tigerTurGeo, matTurret);
  tigerTurCore.position.set(0, 1.08, 0);
  tigerTurCore.castShadow = true; tigerTurCore.receiveShadow = true;
  tankTurretPivot.add(tigerTurCore);

  // Signature Rear "Rommelkiste" Turret Stowage Bin + Spare Track Links on Turret Cheeks
  tankTurretPivot.add(makeBox(1.52, 0.56, 0.62, matArmorDk, 0, 0.68, -1.78));
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(makeBox(0.08, 0.52, 0.95, matTrack, sx * 1.42, 0.64, 0.25));
    // 3-Tube 81mm Smoke Dischargers per cheek
    for (let sm = 0; sm < 3; sm++) {
      tankTurretPivot.add(makeCyl(0.044, 0.044, 0.30, 8, matSteelDk, sx * (1.28 + sm * 0.04), 0.96 + sm * 0.04, 1.08 - sm * 0.12, 0.55, sx * 0.35, 0));
    }
  }

  // Iconic Cylindrical Tiger I Commander's Cupola Upgraded w/ Zielfalken CITV Head!
  tankTurretPivot.add(makeCyl(0.42, 0.44, 0.32, 16, matTurret, -0.58, 1.24, -0.32));
  tankTurretPivot.add(makeBox(0.44, 0.32, 0.46, matNERA, -0.58, 1.54, -0.32));
  tankTurretPivot.add(makeBox(0.30, 0.14, 0.08, matOptic, -0.58, 1.54, -0.06));

  // 4-Corner Donnerschild A9 AESA Radar Panels + Hard-Kill APS Burst Rig
  const apsCorners = [[-1.26, 1.08, 1.18], [1.26, 1.08, 1.18], [-1.18, 1.08, -1.35], [1.18, 1.08, -1.35]];
  for (const [ax, ay, az] of apsCorners) {
    const pod = new THREE.Group();
    pod.position.set(ax, ay, az);
    pod.rotation.y = Math.atan2(Math.sign(ax), Math.sign(az));
    pod.add(makeBox(0.30, 0.24, 0.18, matArmorDk, 0, 0, 0));
    pod.add(makeBox(0.22, 0.16, 0.05, matSteel, 0, 0, 0.10));
    pod.add(makeBox(0.14, 0.04, 0.04, matApsLed, 0, 0.06, 0.12));
    pod.add(makeCyl(0.055, 0.055, 0.38, 8, matSteelDk, -0.07, 0.18, 0.04, 0.55, 0, 0));
    pod.add(makeCyl(0.055, 0.055, 0.38, 8, matSteelDk,  0.07, 0.18, 0.04, 0.55, 0, 0));
    pod.add(makeCyl(0.048, 0.048, 0.07, 8, matLws, 0, 0.18, -0.08));
    tankTurretPivot.add(pod);
  }
  p140ApsFlash = SDK ? SDK.buildHardKillApsRig(apsCorners) : new THREE.Group();
  p140ApsFlash.visible = false;
  tankTurretPivot.add(p140ApsFlash);

  const whipAntennas = [];
  for (const ax of [-0.95, 0.95]) {
    const ant = new THREE.Group();
    ant.position.set(ax, 1.14, -1.48);
    ant.add(makeCyl(0.014, 0.025, 2.75, 6, matSteelDk, 0, 1.38, 0));
    tankTurretPivot.add(ant);
    whipAntennas.push(ant);
  }

  // --------------------------------------------------------------------------
  // ICONIC WIDE STEPPED TIGER I MANTLET + HOLLOW 88mm KwK 36/M ETC L/56
  // --------------------------------------------------------------------------
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.56, 1.42);
  tankTurretPivot.add(tankGunPitch);

  // Full-width stepped heavy Tiger I gun mantlet
  tankGunPitch.add(makeBox(2.08, 0.62, 0.44, matTurret, 0, 0, 0.06));
  tankGunPitch.add(makeBox(1.88, 0.42, 0.24, matNERA, 0, 0, 0.32));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);

  // Armored recoil sleeve + long hollow 88mm KwK 36/M ETC tube + bore liner
  tankBarrelSlide.add(makeHollow(0.165, 0.052, 1.35, matArmorDk, 14));
  const brl88 = makeHollow(0.105, 0.052, 4.35, matMainBarrelHot, 14);
  brl88.position.z = 1.25;
  tankBarrelSlide.add(brl88);
  tankBarrelSlide.add(makeBore(0.052, 5.10, 0.50));
  // Modern Bore Evacuator
  const evac88 = makeHollow(0.165, 0.102, 0.72, matTurret, 14);
  evac88.position.z = 2.65;
  tankBarrelSlide.add(evac88);
  // Signature Cylindrical Double-Baffle Tiger I Muzzle Brake!
  const mb88 = makeHollow(0.185, 0.062, 0.58, matSteelDk, 14);
  mb88.position.z = 5.45;
  tankBarrelSlide.add(mb88);
  tankBarrelSlide.add(makeBox(0.39, 0.10, 0.12, matTrack, 0, 0, 5.62));
  tankBarrelSlide.add(makeBox(0.39, 0.10, 0.12, matTrack, 0, 0, 5.84));
  tankBarrelSlide.add(makeBox(0.035, 0.14, 0.07, matSteel, 0, 0.20, 5.96));

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 6.18);
  const fCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.68, 2.75, 10),
    new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.25;
  const fCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  tankMainFlash.add(fCone, fCore);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  // --------------------------------------------------------------------------
  // MODERNIZED ROOF 30mm REMOTE WEAPON STATION (RWS)
  // --------------------------------------------------------------------------
  p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.62, 1.16, -0.22);
  tankTurretPivot.add(p140RwsPivot);

  p140RwsPivot.add(makeCyl(0.34, 0.38, 0.22, 12, matSteelDk, 0, 0.10, 0));
  p140RwsPivot.add(makeBox(0.64, 0.30, 0.60, matNERA, 0, 0.30, -0.02));

  p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.40, 0.10);
  p140RwsPivot.add(p140RwsGunPitch);

  p140RwsGunPitch.add(makeBox(0.34, 0.28, 0.72, matArmorDk, 0, 0, 0.06));
  const rwsBrl = makeHollow(0.048, 0.020, 2.05, matAutoBarrelHot, 12);
  rwsBrl.position.set(0, 0.02, 0.38);
  p140RwsGunPitch.add(rwsBrl);
  p140RwsGunPitch.add(makeBore(0.020, 1.98, 0.42));

  p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.02, 2.48);
  p140RwsGunPitch.add(p140RwsMuzzleTip);

  tankCoaxFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 1.05, 8),
    new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0, 0.02, 2.86);
  tankCoaxFlash.visible = false;
  p140RwsGunPitch.add(tankCoaxFlash);

  // ==========================================================================
  // 4. FULL ANIMATED 3D CUTAWAY X-RAY INTERNALS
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
  xrayRoot.add(makeBox(1.45, 0.76, 2.05, matXEng, 0, 1.24, -1.85));
  xrayRoot.add(makeBox(1.85, 0.78, 1.45, matXCrew, 0, 1.28, 1.85));
  chassis.add(xrayRoot);

  const turX = new THREE.Group();
  turX.userData.isXrayInternal = true;
  turX.visible = false;
  turX.position.copy(tankTurretPivot.position);

  const gunPivotX = new THREE.Group();
  gunPivotX.position.set(0, 0.56, 1.42);
  const breechX = new THREE.Group();
  breechX.position.set(0, 0, -0.68);
  breechX.add(makeBox(0.46, 0.40, 1.15, matXBreech, 0, 0, 0));
  gunPivotX.add(breechX);
  turX.add(gunPivotX);

  const rackShells = [];
  for (let side = -1; side <= 1; side += 2) {
    for (let r = 0; r < 12; r++) {
      const shM = makeCyl(0.052, 0.052, 0.96, 8, matXAmmo, side * (0.62 + (r % 2) * 0.22), 0.46 + Math.floor(r / 6) * 0.20, -0.78 - (r % 3) * 0.16, Math.PI * 0.5, 0, 0);
      turX.add(shM);
      rackShells.push(shM);
    }
  }
  const ramShell = makeCyl(0.056, 0.056, 1.02, 8, matXRam, 0, 0.56, -1.15, Math.PI * 0.5, 0, 0);
  ramShell.visible = false;
  const ramRod = makeCyl(0.038, 0.038, 1.20, 8, matXBreech, 0, 0.56, -1.85, Math.PI * 0.5, 0, 0);
  turX.add(ramShell, ramRod);
  chassis.add(turX);

  p140XrayAnim = { turX, breechX, gunPivotX, rackShells, ramShell, ramRod };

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
      _cleatOffset = (_cleatOffset + (speed || 0) * dt * 0.28) % 0.48;
      for (let i = 0; i < podCleats.length; i++) podCleats[i].mesh.position.z = podCleats[i].baseZ + _cleatOffset;
      const t = performance.now() * 0.001;
      const sway = Math.sin(t * 2.8) * 0.025 + Math.min(0.14, Math.abs(speed || 0) * 0.004);
      for (let i = 0; i < whipAntennas.length; i++) {
        whipAntennas[i].rotation.x = -sway;
        whipAntennas[i].rotation.z = (i === 0 ? 1 : -1) * Math.cos(t * 2.2 + i) * 0.02;
      }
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
  KK.CockpitBuilder.registerConfig("pzkpfw_tiger_m", {
    arch: "military", style: "military_apc", rhd: false,
    beltY: 1.85, roofY: 2.34, seatZ: -1.35, yFloor: 1.08,
    cabW: 2.05, windZ: 2.15, windY: 1.94, windTilt: -0.20,
    special: "t72_periscope"
  });
}
