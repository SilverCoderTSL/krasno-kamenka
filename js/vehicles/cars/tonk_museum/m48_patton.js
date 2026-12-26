// ============================================================================
// M48A3 PATTON (1964) — Distinct American Cold War Museum Blueprint
// Exact Real-World Dimensions: 6.88m Hull L × 3.63m W × 3.10m H (47.2t)
// • Unmistakable Tall Cast Elliptical "Boat-Shaped" Hull + Stepped-Up Rear Engine Deck
// • 6 Ribbed Roadwheels, 5 Spinning Return Rollers, Toothed Sprockets & Torsion Arms
// • Elongated Tall Teardrop Cast Turret + Long Overhanging Bustle + Open Wire Basket
// • Prominent Rangefinder "Ears", Towering M1 Cupola (.50-cal M2HB) & Box Xenon Searchlight
// • 90mm M41 Gun w/ Canvas Mantlet, Mid-Barrel Bore Evacuator, Hollow T-Brake & 7.62mm M73 Coax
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
  hlY = 1.48; hlZ = 3.18; hlSpread = 1.08; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("us_patton_od", 196448, { castHull: true, castTurret: true, turretMarking: "★ B-12", markingColor: "#f2efe2" });
  const { matHull, matTurret, matTurretPlain, matDark, matSteel, matSteelDk, matTrack, matWood, matCanvas, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;

  // 1. DISTINCTIVE TALL CAST ELLIPTICAL "BOAT" HULL + STEPPED-UP REAR ENGINE DECK (6.88m × 3.63m!)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.96, 0.50);
  lowerShape.lineTo( 2.90, 0.50);
  lowerShape.lineTo( 3.46, 1.14); // Rounded boat-hull prow
  lowerShape.lineTo(-3.38, 1.18);
  lowerShape.closePath();
  chassis.add(this._extrudeSideProfile(lowerShape, 2.18, matDark, 0.04, 0.04));

  // Tapered cast boat-shaped upper hull (narrower rounded prow + fuller waist + higher stepped rear deck!)
  const hVerts = [
    [-0.96, 1.12,  3.52], [ 0.96, 1.12,  3.52], // Tapered elliptical boat nose
    [-1.68, 1.16,  1.86], [ 1.68, 1.16,  1.86],
    [-1.68, 1.18, -3.38], [ 1.68, 1.18, -3.38],
    [-1.12, 1.72,  1.78], [ 1.12, 1.72,  1.78],
    [-1.22, 1.72, -0.78], [ 1.22, 1.72, -0.78]
  ];
  const hFaces = [
    [0, 1, 7, 6], [6, 7, 9, 8],
    [0, 6, 2], [2, 6, 8, 4], [1, 3, 7], [3, 5, 9, 7],
    [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  chassis.add(this._buildFacetedMesh(hVerts, hFaces, matHull, 0.24));

  // Signature M48A3 Cast Boat-Nose Beak Bulge (rounded convex front armor!)
  const noseDome = new THREE.Mesh(new THREE.SphereGeometry(1.32, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), matHull);
  noseDome.scale.set(0.96, 0.42, 0.92);
  noseDome.position.set(0, 1.12, 2.52);
  noseDome.rotation.x = Math.PI * 0.28;
  noseDome.castShadow = true; noseDome.receiveShadow = true;
  chassis.add(noseDome);

  // Signature STEPPED-UP Tall Rear Engine Deck (y = 1.90m — unmistakably higher than T-55!)
  chassis.add(TM.makeBox(2.44, 0.36, 2.46, matHull, 0, 1.72, -2.02));
  chassis.add(TM.makeBox(2.36, 0.14, 2.38, matHull, 0, 1.90, -2.06));
  // Sloped rear stern radiator exhaust grille doors + twin horizontal exhaust mufflers
  chassis.add(TM.makeBox(2.18, 0.46, 0.14, matDark, 0, 1.54, -3.34, 0.18, 0, 0));
  for (let gx = -0.88; gx <= 0.89; gx += 0.22) {
    chassis.add(TM.makeBox(0.06, 0.44, 0.18, matSteelDk, gx, 1.54, -3.36, 0.18, 0, 0));
  }
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 2.12, 2.16, 1.96, -2.06, 8);

  // High Flat US Track Fenders (y = 1.32m so tracks & 5 return rollers sit cleanly visible below!)
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.68, 0.055, 6.56, matHull, sx * 1.44, 1.32, -0.02));
    chassis.add(TM.makeBox(0.04, 0.11, 6.50, matSteelDk, sx * 1.78, 1.27, -0.02));
    // Iconic Tall Rear Fender Air Cleaner Boxes w/ ribbed intake doors & armored ducts
    chassis.add(TM.makeBox(0.50, 0.44, 1.32, matHull, sx * 1.44, 1.57, -2.18));
    chassis.add(TM.makeBox(0.52, 0.30, 0.06, matDark, sx * 1.44, 1.58, -2.85));
    chassis.add(TM.makeCyl(0.12, 0.12, 0.44, 10, matSteelDk, sx * 1.18, 1.66, -2.18, 0, 0, Math.PI * 0.5));
    // Forward & mid fender stowage boxes w/ steel clasps
    chassis.add(TM.makeBox(0.42, 0.28, 1.12, matHull, sx * 1.44, 1.49, 0.48));
    chassis.add(TM.makeBox(0.42, 0.24, 0.84, matHull, sx * 1.44, 1.47, -0.78));
    chassis.add(TM.makeBox(0.03, 0.13, 0.05, matSteel, sx * 1.66, 1.50, 0.16));
    chassis.add(TM.makeBox(0.03, 0.13, 0.05, matSteel, sx * 1.66, 1.50, 0.78));
    // High US Armored Brush-Caged Headlights + Rear Tail Lamps
    chassis.add(TM.makeCyl(0.095, 0.095, 0.18, 12, matDark, sx * 1.08, 1.48, 3.04, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.075, 0.075, 0.04, 12, sx < 0 ? matHeadlightL : matHeadlightR, sx * 1.08, 1.48, 3.14, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeBox(0.024, 0.26, 0.024, matSteelDk, sx * 1.08 - 0.12, 1.48, 3.10));
    chassis.add(TM.makeBox(0.024, 0.26, 0.024, matSteelDk, sx * 1.08 + 0.12, 1.48, 3.10));
    chassis.add(TM.makeBox(0.26, 0.024, 0.024, matSteelDk, sx * 1.08, 1.61, 3.10));
    chassis.add(TM.makeBox(0.18, 0.09, 0.06, sx < 0 ? matTaillightL : matTaillightR, sx * 1.24, 1.46, -3.34));
  }
  // Center Driver's Raised Cast Blister Hatch & 3 Periscope Vision Hoods
  chassis.add(TM.makeCyl(0.34, 0.40, 0.16, 16, matHull, 0, 1.78, 1.98));
  for (const px of [-0.17, 0, 0.17]) {
    chassis.add(TM.makeBox(0.12, 0.09, 0.12, matDark, px, 1.88, 2.20));
    chassis.add(TM.makeBox(0.09, 0.045, 0.03, matGlass, px, 1.88, 2.26));
  }
  TM.addTowShackles(chassis, matSteel, 0.88, 1.14, 3.52, 1);
  TM.addTowShackles(chassis, matSteel, 0.98, 1.20, -3.40, -1);
  TM.addTowCable(chassis, matSteelDk, 1.74, 1.40, -2.40, 2.00);
  TM.addPioneerTools(chassis, matWood, matSteelDk, -1.68, 1.50, 1.62);

  // 2. LIVE TRACKS w/ 6 RIBBED ROADWHEELS, 5 SPINNING RETURN ROLLERS & TOOTHED SPROCKETS!
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [], rollersL = [], rollersR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.44;
    // Toothed Rear Drive Sprocket
    const spr = new THREE.Group();
    spr.position.set(tx, 0.88, -3.08);
    spr.add(TM.makeCyl(0.37, 0.37, 0.58, 14, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
    spr.add(TM.makeCyl(0.17, 0.17, 0.66, 10, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
    for (let t = 0; t < 12; t++) {
      const a = (t / 12) * Math.PI * 2;
      spr.add(TM.makeBox(0.64, 0.055, 0.075, matSteelDk, 0, Math.sin(a) * 0.38, Math.cos(a) * 0.38, a, 0, 0));
    }
    // Spoked Front Idler Wheel
    const idl = new THREE.Group();
    idl.position.set(tx, 0.86, 3.08);
    idl.add(TM.makeCyl(0.35, 0.35, 0.56, 14, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
    for (let spk = 0; spk < 5; spk++) {
      const a = (spk / 5) * Math.PI * 2;
      idl.add(TM.makeBox(0.60, 0.06, 0.25, matSteel, 0, Math.sin(a) * 0.16, Math.cos(a) * 0.16, a, 0, 0));
    }
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    const rlList = sx < 0 ? rollersL : rollersR;
    for (let w = 0; w < 6; w++) {
      const wz = -2.45 + w * 0.98;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.45, wz);
      wg.userData.wheelR = 0.41;
      // Dual-disc US Patton roadwheel w/ rubber tire, recessed dark dish, 5 bold ribs & bright bolt hub
      wg.add(TM.makeCyl(0.41, 0.41, 0.54, 18, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.34, 0.34, 0.48, 16, matDark,  0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.315, 0.315, 0.54, 16, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      for (let spk = 0; spk < 5; spk++) {
        const a = (spk / 5) * Math.PI * 2;
        wg.add(TM.makeBox(0.60, 0.075, 0.24, matSteel, 0, Math.sin(a) * 0.16, Math.cos(a) * 0.16, a, 0, 0));
      }
      wg.add(TM.makeCyl(0.115, 0.125, 0.62, 10, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
    // 5 Spinning Return Rollers visibly supporting the upper track run!
    for (let r = 0; r < 5; r++) {
      const rg = new THREE.Group();
      rg.position.set(tx, 1.08, -1.96 + r * 0.98);
      rg.add(TM.makeCyl(0.14, 0.14, 0.48, 12, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      rg.add(TM.makeBox(0.52, 0.04, 0.24, matSteel, 0, 0, 0));
      chassis.add(rg);
      rlList.push(rg);
    }
  }

  // 3. TALL ELONGATED TEARDROP CAST M48A3 TURRET + LONG BUSTLE + OPEN WIRE BASKET + TOWERING M1 CUPOLA!
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.72, 0.28);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.16, 1.24, 0.12, 24, matSteelDk, 0, 0.06, 0));
  // Tall, narrow-cheeked, elongated egg/teardrop cast Patton turret (very distinct from low squat T-55!)
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.36, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), matTurret);
  dome.scale.set(0.88, 0.88, 1.44);
  dome.position.set(0, 0.04, -0.26);
  dome.castShadow = true; dome.receiveShadow = true;
  tankTurretPivot.add(dome);
  // Prominent forward-jutting cast gun-shield nose cheek + tapered overhanging rear bustle!
  tankTurretPivot.add(TM.makeBox(1.18, 0.62, 0.72, matTurretPlain, 0, 0.52, 1.24));
  tankTurretPivot.add(TM.makeBox(1.34, 0.52, 1.02, matTurretPlain, 0, 0.68, -1.68));
  tankTurretPivot.add(TM.makeBox(1.18, 0.26, 0.68, matTurretPlain, 0, 0.94, -1.48));

  // LARGE OPEN TUBULAR WIRE BUSTLE STOWAGE BASKET w/ Rolled Tarp, Ammo Box & Jerrycan!
  const bskZ0 = -2.14, bskZ1 = -2.74, bskY0 = 0.44, bskY1 = 0.86, bskW = 1.38;
  for (const by of [bskY0, bskY1]) {
    tankTurretPivot.add(TM.makeCyl(0.020, 0.020, bskW, 8, matSteelDk, 0, by, bskZ1, 0, 0, Math.PI * 0.5));
    for (const sx of [-1, 1]) {
      tankTurretPivot.add(TM.makeCyl(0.020, 0.020, Math.abs(bskZ1 - bskZ0), 8, matSteelDk, sx * bskW * 0.5, by, (bskZ0 + bskZ1) * 0.5, Math.PI * 0.5, 0, 0));
    }
  }
  for (let bx = -0.66; bx <= 0.67; bx += 0.22) {
    tankTurretPivot.add(TM.makeCyl(0.015, 0.015, bskY1 - bskY0, 6, matSteelDk, bx, (bskY0 + bskY1) * 0.5, bskZ1));
    tankTurretPivot.add(TM.makeBox(0.032, 0.02, Math.abs(bskZ1 - bskZ0), matSteelDk, bx, bskY0, (bskZ0 + bskZ1) * 0.5));
  }
  tankTurretPivot.add(TM.makeCyl(0.15, 0.15, 0.84, 12, matCanvas, -0.22, 0.62, -2.44, 0, 0, Math.PI * 0.5));
  tankTurretPivot.add(TM.makeBox(0.36, 0.30, 0.38, matWood, 0.40, 0.60, -2.44));

  // Prominent Protruding Stereoscopic Rangefinder Blisters ("Ears") + Turret Grab Rails
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeCyl(0.165, 0.185, 0.46, 14, matTurretPlain, sx * 1.28, 0.78, 0.24, 0, 0, Math.PI * 0.5));
    tankTurretPivot.add(TM.makeCyl(0.115, 0.115, 0.06, 12, matGlass, sx * 1.42, 0.78, 0.36, Math.PI * 0.5, 0, 0));
    tankTurretPivot.add(TM.makeCyl(0.016, 0.016, 1.15, 8, matSteelDk, sx * 1.24, 0.58, -0.78, Math.PI * 0.5, 0, 0));
  }

  // TOWERING M1 ARMORED COMMANDER'S CUPOLA (right rear) + WORKING .50-CAL M2HB BROWNING!
  p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.42, 1.10, -0.34);
  tankTurretPivot.add(p140RwsPivot);
  p140RwsPivot.add(TM.makeCyl(0.40, 0.45, 0.50, 18, matTurretPlain, 0, 0.25, 0));
  p140RwsPivot.add(TM.makeCyl(0.38, 0.40, 0.11, 18, matGlass, 0, 0.34, 0));
  p140RwsPivot.add(TM.makeCyl(0.36, 0.41, 0.12, 18, matTurretPlain, 0, 0.52, 0));

  p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.36, 0.38);
  p140RwsPivot.add(p140RwsGunPitch);
  p140RwsGunPitch.add(TM.makeBox(0.12, 0.14, 0.48, matSteelDk, 0, 0, 0.08));
  p140RwsGunPitch.add(TM.makeBox(0.15, 0.19, 0.26, matHull, 0.14, -0.02, 0.08));
  p140RwsGunPitch.add(TM.makeCyl(0.040, 0.044, 0.36, 10, matSteel, 0, 0.01, 0.46, Math.PI * 0.5, 0, 0));
  p140RwsGunPitch.add(TM.makeCyl(0.024, 0.029, 0.88, 10, matSteelDk, 0, 0.01, 0.82, Math.PI * 0.5, 0, 0));
  p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.01, 1.28);
  p140RwsGunPitch.add(p140RwsMuzzleTip);

  roofMgFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.15, 0.85, 7),
    new THREE.MeshBasicMaterial({ color: 0xffa62b, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  roofMgFlash.rotation.x = Math.PI * 0.5;
  roofMgFlash.position.set(0, 0.01, 1.62);
  roofMgFlash.visible = false;
  p140RwsGunPitch.add(roofMgFlash);

  // Loader's Hatch (left) + Huge Iconic Square AN/VSS-1 Xenon Searchlight Over Gun Mantlet!
  tankTurretPivot.add(TM.makeCyl(0.28, 0.31, 0.10, 16, matTurretPlain, -0.46, 1.12, -0.26));
  tankTurretPivot.add(TM.makeCyl(0.24, 0.25, 0.04, 14, matDark, -0.46, 1.18, -0.26));
  tankTurretPivot.add(TM.makeBox(0.05, 0.36, 0.06, matSteelDk, -0.24, 1.02, 1.48));
  tankTurretPivot.add(TM.makeBox(0.05, 0.36, 0.06, matSteelDk,  0.24, 1.02, 1.48));
  tankTurretPivot.add(TM.makeBox(0.56, 0.48, 0.42, matDark, 0, 1.32, 1.52));
  tankTurretPivot.add(TM.makeBox(0.46, 0.38, 0.04, matGlass, 0, 1.32, 1.74));
  const ant = TM.addWhipAntenna(tankTurretPivot, matSteelDk, -0.68, 0.98, -1.78, 2.35);

  // 4. 90mm M41 GUN w/ CANVAS MANTLET, BORE EVACUATOR, HOLLOW T-BRAKE & WORKING 7.62mm COAX M73!
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.56, 1.62);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeBox(0.76, 0.48, 0.44, matTurretPlain, 0, 0, 0.06));
  tankGunPitch.add(TM.makeBox(0.84, 0.52, 0.24, matCanvas, 0, 0, 0.20));
  tankGunPitch.add(TM.makeCyl(0.016, 0.020, 0.62, 8, matSteelDk, 0.30, 0.02, 0.56, Math.PI * 0.5, 0, 0));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  const brl90 = TM.makeCyl(0.068, 0.095, 4.75, 18, matMainBarrelHot, 0, 0, 2.42, Math.PI * 0.5, 0, 0);
  const boreEvac = TM.makeCyl(0.124, 0.124, 0.64, 18, matMainBarrelHot, 0, 0, 3.68, Math.PI * 0.5, 0, 0);
  // Sculpted hollow T-shaped M48 blast deflector muzzle brake
  const tBrakeGrp = new THREE.Group();
  tBrakeGrp.position.set(0, 0, 4.78);
  tBrakeGrp.add(TM.makeHollow(0.092, 0.052, 0.24, matSteelDk, 14));
  tBrakeGrp.add(TM.makeBox(0.50, 0.14, 0.055, matSteelDk, 0, 0, 0.12));
  tBrakeGrp.add(TM.makeBox(0.50, 0.036, 0.15, matSteelDk, 0,  0.075, 0.05));
  tBrakeGrp.add(TM.makeBox(0.50, 0.036, 0.15, matSteelDk, 0, -0.075, 0.05));
  tankBarrelSlide.add(brl90, boreEvac, tBrakeGrp);
  tankBarrelSlide.add(TM.makeBore(0.048, 4.84, 0.26));

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.05);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.6, 9), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.15;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 7), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.30, 0.02, 1.08);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matTurretPlain, matDark, matSteel, matSteelDk, matTrack, matWood, matCanvas, matMainBarrelHot]);

  // Historical M48A3 4-Man X-Ray: Center Driver Flanked by Twin Front Hull Racks + Turret Bustle Ready Rack
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.48, engH: 0.68, engL: 1.85, engY: 1.10, engZ: -1.92,
    frontTrans: false,
    hasBowGunner: false, driverX: 0.0, driverY: 0.90, driverZ: 2.02,
    gunnerSide: 1, breechBaseZ: -0.56, shellLen: 0.82,
    hullRacks: [
      { x: -1.04, y: 0.84, z: 1.98, count: 16, cols: 4, dx: 0.12, dy: 0.11, len: 0.82 },
      { x:  0.66, y: 0.84, z: 1.98, count: 16, cols: 4, dx: 0.12, dy: 0.11, len: 0.82 },
      { x: -0.44, y: 0.68, z: 0.25, count: 8,  cols: 4, dx: 0.12, dy: 0.10, len: 0.82 }
    ],
    turretRacks: [
      { x: -0.48, y: 0.34, z: -1.28, count: 12, cols: 6, dx: 0.14, dy: 0.12, len: 0.82 }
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
  KK.CockpitBuilder.registerConfig("tm_m48_patton", { arch: "military", style: "military_apc", rhd: false, beltY: 1.72, roofY: 2.24, seatZ: -1.15, yFloor: 0.98, cabW: 1.98, windZ: 2.00, windY: 1.78, windTilt: -0.22, special: "t72_periscope" });
}
