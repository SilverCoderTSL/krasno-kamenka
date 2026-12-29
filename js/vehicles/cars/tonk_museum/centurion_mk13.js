// ============================================================================
// Centurion Mk 10 / Mk 13 (1960s) — War-Thunder 1:1 Museum Blueprint v3
// Exact Real-World Dimensions: 7.55m Hull L × 3.39m W × 3.01m Total H (5.58m L7A1)
// • 57° Sloped Glacis w/ 51mm Applique Plate + 4-Panel Stepped Bazooka Skirts
// • 3x2 Paired Horstmann Bogie Road Wheels + Detailed Louvered Meteor Engine Deck
// • Cast Turret w/ Sculpted Canvas Mantlet, Twin Split Side Bins, Wire Bustle Rack,
//   2x6 Smoke Dischargers, .50 Ranging MG & Thermal-Wrapped 105mm L7A1
// • Full 4-Man War Thunder Interior X-Ray (Meteor V12 + Rear Trans — ZERO Autoloader!)
// ============================================================================
KK.VehicleBuilder.registerCar("tm_centurion_mk13", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim,
    matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "CENT MK10";
  hlY = 1.48; hlZ = 3.58; hlSpread = 1.26; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("brit_green", 196013);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matCanvas, matWood, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;
  const matMeshRack = new THREE.MeshStandardMaterial({
    color: 0x252b22, roughness: 0.78, metalness: 0.55, wireframe: false
  });
  const matCanvasFold = new THREE.MeshStandardMaterial({
    color: 0x5c5844, roughness: 0.94, metalness: 0.04
  });

  // ==========================================================================
  // 1. EXACT 1:1 7.55m × 3.39m CENTURION HULL (57° Glacis + 51mm Applique!)
  // ==========================================================================
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.42, 0.48);
  hullShape.lineTo( 3.06, 0.48);
  hullShape.lineTo( 3.78, 1.08); // Exact 7.55m sharp Centurion nose
  hullShape.lineTo( 2.28, 1.75); // 57° sloped upper glacis
  hullShape.lineTo(-3.68, 1.75);
  hullShape.lineTo(-3.77, 1.14);
  hullShape.closePath();
  chassis.add(this._extrudeSideProfile(hullShape, 2.18, matHull, 0.02, 0.02));

  // Extra welded 51mm Mk 10 applique upper glacis armor plate + driver's glacis splash rail
  chassis.add(TM.makeBox(2.06, 0.06, 1.52, matHull, 0, 1.44, 3.02, 0.415, 0, 0));
  chassis.add(TM.makeBox(2.12, 0.06, 0.08, matSteelDk, 0, 1.77, 2.30));
  // Lower glacis spare track link rack (left-center)
  for (let tl = 0; tl < 4; tl++) {
    chassis.add(TM.makeBox(0.18, 0.08, 0.42, matTrack, -0.78 + tl * 0.22, 1.30, 3.32, 0.415, 0, 0));
  }

  // Iconic 4-Panel Stepped Armored Bazooka Side Skirts + Rear Cut-Up + Fender Stowage Bins
  const skirtShape = new THREE.Shape();
  skirtShape.moveTo(-2.78, 0.62); // Tapered rear cut-up exposing drive sprocket!
  skirtShape.lineTo( 2.86, 0.62);
  skirtShape.lineTo( 3.64, 1.06); // Tapered front mudguard nose
  skirtShape.lineTo( 3.64, 1.28);
  skirtShape.lineTo(-3.66, 1.28);
  skirtShape.lineTo(-3.66, 1.02);
  skirtShape.closePath();
  for (const sx of [-1, 1]) {
    // Wide flat top track fender deck
    chassis.add(TM.makeBox(0.74, 0.07, 7.36, matHull, sx * 1.36, 1.27, 0.00));
    // Sculpted bazooka side skirt armor plate
    const sk = this._extrudeSideProfile(skirtShape, 0.065, matHull, 0.01, 0.01);
    sk.position.x = sx * 1.70;
    chassis.add(sk);
    // 3 vertical panel seam strips + 4 bottom skirt latch brackets (matching blueprint!)
    for (const pz of [-1.45, 0.05, 1.55]) {
      chassis.add(TM.makeBox(0.085, 0.64, 0.03, matDark, sx * 1.705, 0.95, pz));
    }
    for (const lz of [-2.10, -0.72, 0.80, 2.25]) {
      chassis.add(TM.makeBox(0.10, 0.07, 0.14, matSteelDk, sx * 1.71, 0.72, lz));
    }
    // Sloped front mudguard flap + rear mudflap
    chassis.add(TM.makeBox(0.70, 0.06, 0.56, matDark, sx * 1.36, 1.16, 3.82, 0.44, 0, 0));
    chassis.add(TM.makeBox(0.68, 0.06, 0.46, matDark, sx * 1.36, 1.10, -3.76, -0.52, 0, 0));

    // Long segmented fender-top steel stowage bins (front, mid, rear — visible in blueprint top view!)
    chassis.add(TM.makeBox(0.46, 0.25, 1.42, matHull, sx * 1.38, 1.43,  1.22));
    chassis.add(TM.makeBox(0.48, 0.04, 1.44, matSteelDk, sx * 1.38, 1.56,  1.22));
    chassis.add(TM.makeBox(0.46, 0.25, 1.68, matHull, sx * 1.38, 1.43, -0.45));
    chassis.add(TM.makeBox(0.48, 0.04, 1.70, matSteelDk, sx * 1.38, 1.56, -0.45));
    chassis.add(TM.makeBox(0.44, 0.22, 1.18, matHull, sx * 1.38, 1.41, -2.02));

    // Armored twin rear exhaust pipes curving along rear fenders into rear muffler shrouds
    chassis.add(TM.makeCyl(0.085, 0.085, 1.65, 8, matSteelDk, sx * 1.24, 1.50, -2.85, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeBox(0.44, 0.24, 0.34, matSteelDk, sx * 1.06, 1.52, -3.72));
    chassis.add(TM.makeCyl(0.09, 0.10, 0.26, 8, matDark, sx * 1.06, 1.48, -3.90, Math.PI * 0.5, 0, 0));
  }

  // Front & rear tow shackles, rear tow cables, pioneer tools & louvered Rolls-Royce Meteor engine deck
  TM.addTowShackles(chassis, matSteel, 0.96, 1.06, 3.80, 1);
  TM.addTowShackles(chassis, matSteel, 0.96, 1.16, -3.82, -1);
  TM.addTowCable(chassis, matSteelDk, 0.0, 1.78, -3.55, -2.65);
  TM.addPioneerTools(chassis, matWood, matSteelDk, -1.40, 1.58, 1.20);
  // Dual-bay slatted Meteor V12 engine deck + rear transmission cooling grille (exact top-view layout!)
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 2.08, 1.65, 1.77, -1.78, 8);
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 2.04, 0.72, 1.77, -3.22, 4);
  chassis.add(TM.makeBox(0.14, 0.06, 2.45, matHull, 0, 1.78, -2.35)); // Center deck spine
  // Rear hull towing pintle & external infantry telephone box
  chassis.add(TM.makeBox(0.28, 0.24, 0.16, matSteelDk, 0, 1.06, -3.80));
  chassis.add(TM.makeBox(0.26, 0.30, 0.16, matHull, -0.58, 1.46, -3.78));

  // Front-right Driver Armored Hood & Twin Periscopes (exact top-view position!)
  chassis.add(TM.makeBox(0.56, 0.15, 0.52, matHull, 0.58, 1.80, 2.08));
  chassis.add(TM.makeBox(0.18, 0.07, 0.06, matGlass, 0.45, 1.84, 2.35));
  chassis.add(TM.makeBox(0.18, 0.07, 0.06, matGlass, 0.71, 1.84, 2.35));
  // Armored headlights w/ protective brush cages & rear taillights
  for (const [sx, hlM] of [[-1.26, matHeadlightL], [1.26, matHeadlightR]]) {
    chassis.add(TM.makeCyl(0.10, 0.10, 0.18, 10, matDark, sx, 1.48, 3.48, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.08, 0.08, 0.04, 10, hlM, sx, 1.48, 3.58, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeBox(0.24, 0.03, 0.24, matSteelDk, sx, 1.60, 3.48));
  }
  chassis.add(TM.makeBox(0.20, 0.09, 0.06, matTaillightL, -1.28, 1.40, -3.78));
  chassis.add(TM.makeBox(0.20, 0.09, 0.06, matTaillightR,  1.28, 1.40, -3.78));

  // ==========================================================================
  // 2. LIVE CLOSED-LOOP TRACKS & 3x2 PAIRED HORSTMANN BOGIE ROAD WHEELS
  // ==========================================================================
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  const horstmannZ = [-2.42, -1.58, -0.44, 0.40, 1.54, 2.38]; // Authentic 3 paired Horstmann bogies!
  for (const sx of [-1, 1]) {
    const tx = sx * 1.36;
    const spr = TM.makeCyl(0.39, 0.39, 0.58, 14, matSteel, tx, 0.82, -3.26, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.36, 0.36, 0.56, 14, matSteelDk, tx, 0.84,  3.28, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    // Horstmann bogie spring housings between each wheel pair
    for (const bz of [-2.00, -0.02, 1.96]) {
      chassis.add(TM.makeBox(0.22, 0.26, 0.46, matSteelDk, sx * 1.18, 0.62, bz));
    }
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < horstmannZ.length; w++) {
      const wg = new THREE.Group();
      wg.position.set(tx, 0.45, horstmannZ[w]);
      wg.userData.wheelR = 0.40;
      wg.add(TM.makeCyl(0.40, 0.40, 0.54, 14, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.31, 0.31, 0.57, 12, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.21, 0.21, 0.59, 10, matDark, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.11, 0.11, 0.61, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // ==========================================================================
  // 3. CAST CENTURION TURRET (Blueprint Silhouette!) + 105mm L7A1
  // ==========================================================================
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.75, 0.22);
  chassis.add(tankTurretPivot);

  // Turret ring race & armored splash collar
  tankTurretPivot.add(TM.makeCyl(1.22, 1.28, 0.12, 22, matSteelDk, 0, 0.05, 0));

  // Cast Centurion turret shell — rounded front cheeks, broad mid-body, tapered rear bustle
  const cVerts = [
    [-0.92, 0.08,  1.44], [ 0.92, 0.08,  1.44],
    [-1.28, 0.08,  0.62], [ 1.28, 0.08,  0.62],
    [-1.26, 0.08, -0.78], [ 1.26, 0.08, -0.78],
    [-0.96, 0.08, -2.06], [ 0.96, 0.08, -2.06],
    [-0.78, 0.98,  1.22], [ 0.78, 0.98,  1.22],
    [-1.08, 1.04,  0.50], [ 1.08, 1.04,  0.50],
    [-1.04, 1.04, -0.76], [ 1.04, 1.04, -0.76],
    [-0.82, 0.96, -1.94], [ 0.82, 0.96, -1.94]
  ];
  const cFaces = [
    [0, 1, 9, 8], [0, 8, 10, 2], [2, 10, 12, 4], [4, 12, 14, 6],
    [1, 3, 11, 9], [3, 5, 13, 11], [5, 7, 15, 13],
    [6, 14, 15, 7],
    [8, 9, 11, 10], [10, 11, 13, 12], [12, 13, 15, 14],
    [0, 2, 3, 1], [2, 4, 5, 3], [4, 6, 7, 5]
  ];
  tankTurretPivot.add(this._buildFacetedMesh(cVerts, cFaces, matTurret, 0.24));
  // Subtle raised cast roof armor plate
  tankTurretPivot.add(TM.makeBox(1.52, 0.07, 2.35, matTurret, 0, 1.05, -0.35));

  // Signature Twin Split Wedged Turret-Side Stowage Bins + Center Circular Escape/Lift Ring!
  for (const sx of [-1, 1]) {
    // Front wedged turret stowage bin
    const binF = TM.makeBox(0.32, 0.44, 0.94, matHull, sx * 1.24, 0.62, 0.36);
    binF.rotation.z = sx * -0.14;
    binF.rotation.y = sx * 0.14;
    tankTurretPivot.add(binF);
    const binFLid = TM.makeBox(0.35, 0.04, 0.96, matSteelDk, sx * 1.25, 0.84, 0.36);
    binFLid.rotation.z = sx * -0.14;
    binFLid.rotation.y = sx * 0.14;
    tankTurretPivot.add(binFLid);

    // Rear wedged turret stowage bin
    const binR = TM.makeBox(0.32, 0.44, 1.06, matHull, sx * 1.18, 0.62, -1.24);
    binR.rotation.z = sx * -0.14;
    binR.rotation.y = sx * -0.16;
    tankTurretPivot.add(binR);
    const binRLid = TM.makeBox(0.35, 0.04, 1.08, matSteelDk, sx * 1.19, 0.84, -1.24);
    binRLid.rotation.z = sx * -0.14;
    binRLid.rotation.y = sx * -0.16;
    tankTurretPivot.add(binRLid);

    // Exposed circular side turret ring / lifting eye between front & rear bins (distinctive blueprint feature!)
    tankTurretPivot.add(TM.makeCyl(0.22, 0.22, 0.12, 14, matSteelDk, sx * 1.18, 0.48, -0.42, 0, 0, Math.PI * 0.5));
    tankTurretPivot.add(TM.makeCyl(0.14, 0.14, 0.15, 12, matTurret, sx * 1.18, 0.48, -0.42, 0, 0, Math.PI * 0.5));

    // Twin 6-barrel (2x6) smoke grenade dischargers on front turret cheeks
    TM.addSmokeCluster(tankTurretPivot, matSteelDk, sx, 1.04, 0.68, 1.12, 6);
  }

  // Rear circular escape hatch + 3-Segment Angled Wire-Mesh Rear Bustle Stowage Basket (Blueprint 2!)
  tankTurretPivot.add(TM.makeCyl(0.28, 0.28, 0.12, 14, matTurret, 0.36, 0.56, -2.04, Math.PI * 0.5, 0, 0));
  const bustleGrp = new THREE.Group();
  bustleGrp.position.set(0, 0.58, -2.04);
  // Center basket bay + left/right angled wing bays
  bustleGrp.add(TM.makeBox(1.22, 0.48, 0.50, matMeshRack, 0, 0, -0.26));
  bustleGrp.add(TM.makeBox(1.26, 0.05, 0.54, matSteelDk, 0,  0.24, -0.26));
  bustleGrp.add(TM.makeBox(1.26, 0.05, 0.54, matSteelDk, 0, -0.24, -0.26));
  for (const sx of [-1, 1]) {
    const wing = TM.makeBox(0.56, 0.46, 0.42, matMeshRack, sx * 0.80, 0, -0.10, 0, sx * -0.48, 0);
    bustleGrp.add(wing);
    bustleGrp.add(TM.makeCyl(0.025, 0.025, 0.50, 6, matSteelDk, sx * 0.62, 0, -0.50));
  }
  tankTurretPivot.add(bustleGrp);

  // Roof Furniture: Commander's Cupola (right-rear), Loader's Hatch (left), Gunner Sight, IR Searchlight, Whip Antennas
  TM.addCupolaWithVisionBlocks(tankTurretPivot, matTurret, matGlass, matDark, 0.44, 1.07, -0.34, 0.35, 0.22, 6);
  // Loader's circular roof hatch (left side) + periscope
  tankTurretPivot.add(TM.makeCyl(0.28, 0.30, 0.09, 14, matTurret, -0.56, 1.09, -0.18));
  tankTurretPivot.add(TM.makeBox(0.14, 0.12, 0.16, matDark, -0.56, 1.15, 0.18));
  // Gunner's armored periscope sight hood (front-right roof)
  tankTurretPivot.add(TM.makeBox(0.22, 0.14, 0.26, matDark, 0.52, 1.10, 0.78));
  tankTurretPivot.add(TM.makeBox(0.16, 0.08, 0.05, matGlass, 0.52, 1.11, 0.92));
  // Compact Mk 13 Active IR Searchlight on left turret cheek
  tankTurretPivot.add(TM.makeBox(0.36, 0.32, 0.34, matDark, -0.70, 1.22, 0.88));
  tankTurretPivot.add(TM.makeBox(0.28, 0.24, 0.04, matGlass, -0.70, 1.22, 1.06));
  const ant1 = TM.addWhipAntenna(tankTurretPivot, matSteelDk, -0.72, 1.06, -1.70, 2.55);
  const ant2 = TM.addWhipAntenna(tankTurretPivot, matSteelDk,  0.72, 1.06, -1.70, 2.55);

  // ==========================================================================
  // 4. SCULPTED CANVAS MANTLET + .50 RANGING MG + 5.58m 105mm L7A1 GUN
  // ==========================================================================
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.56, 1.40);
  tankTurretPivot.add(tankGunPitch);

  // Sculpted Centurion canvas mantlet dust shroud + steel retaining frame & pleated folds
  tankGunPitch.add(TM.makeBox(1.22, 0.58, 0.10, matSteelDk, 0, 0, -0.06));
  tankGunPitch.add(TM.makeBox(1.16, 0.52, 0.40, matCanvas, 0, 0, 0.12));
  tankGunPitch.add(TM.makeBox(1.04, 0.42, 0.24, matCanvasFold, 0, 0, 0.28));
  tankGunPitch.add(TM.makeCyl(0.24, 0.28, 0.24, 12, matCanvasFold, 0, 0, 0.38, Math.PI * 0.5, 0, 0));
  // .50 cal (12.7mm) ranging MG & 7.62mm coax barrel port
  tankGunPitch.add(TM.makeCyl(0.028, 0.034, 1.05, 8, matSteelDk, 0.34, 0.04, 0.68, Math.PI * 0.5, 0, 0));
  tankGunPitch.add(TM.makeCyl(0.018, 0.022, 0.62, 6, matDark, -0.32, 0.02, 0.54, Math.PI * 0.5, 0, 0));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  // Heavy gun cradle collar & recoil sleeve
  tankBarrelSlide.add(TM.makeHollow(0.140, 0.054, 1.38, matTurret, 14));
  // Long 105mm L7A1 rifled barrel tube (thermal sleeve wrapped segments + retaining bands!)
  const brl105 = TM.makeHollow(0.094, 0.054, 4.30, matMainBarrelHot, 14);
  brl105.position.z = 1.28;
  tankBarrelSlide.add(brl105);
  tankBarrelSlide.add(TM.makeBore(0.054, 5.20, 0.40));
  // Thermal sleeve retaining clamp rings along L7A1 barrel
  for (const bz of [1.52, 2.18, 3.65, 4.48, 5.18]) {
    tankBarrelSlide.add(TM.makeCyl(0.106, 0.106, 0.07, 12, matSteelDk, 0, 0, bz, Math.PI * 0.5, 0, 0));
  }
  // Iconic L7A1 asymmetric eccentric fume extractor / bore evacuator (offset slightly upward!)
  const evac105 = TM.makeHollow(0.168, 0.094, 0.78, matTurret, 14);
  evac105.position.set(0, 0.028, 2.82);
  tankBarrelSlide.add(evac105);
  // Stepped muzzle reference collar at barrel tip (exact blueprint 1 & 2 muzzle ring!)
  tankBarrelSlide.add(TM.makeCyl(0.118, 0.112, 0.24, 14, matSteelDk, 0, 0, 5.44, Math.PI * 0.5, 0, 0));

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.75);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.66, 2.7, 10), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.2;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.75, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.34, 0.04, 1.35);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matCanvas, matCanvasFold, matMeshRack, matWood, matMainBarrelHot]);
  // Full 4-Man War Thunder Interior X-Ray (Meteor V12 + Rear Trans + Front Hull Rack — ZERO Autoloader!)
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.34, engH: 0.68, engL: 2.15, engY: 1.12, engZ: -2.02,
    frontTrans: false,
    hasBowGunner: false, driverX: 0.56, driverY: 0.92, driverZ: 2.08,
    gunnerSide: 1, breechBaseZ: -0.58, shellLen: 0.84,
    hullRacks: [
      { x: -0.86, y: 0.88, z: 2.02, count: 28, cols: 7, dx: 0.11, dy: 0.11, len: 0.88 },
      { x: -0.48, y: 0.68, z: 0.35, count: 12, cols: 4, dx: 0.12, dy: 0.10, len: 0.88 }
    ],
    turretRacks: [
      { x: -0.36, y: 0.28, z: -1.16, count: 6, cols: 3, dx: 0.13, dy: 0.12, len: 0.88 }
    ]
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.36, trackW: 0.62, matTrack, matGrouser: matSteelDk, zF: 3.28, zFN: 3.58, zR: -3.26, zRT: -3.58, yTop: 1.18, yFrontBot: 0.44, yRearBot: 0.44 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.36, trackW: 0.62, matTrack, matGrouser: matSteelDk, zF: 3.28, zFN: 3.58, zR: -3.26, zRT: -3.58, yTop: 1.18, yFrontBot: 0.44, yRearBot: 0.44 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR,
    updateExtra(dt, speed) {
      const t = performance.now() * 0.001;
      const sw = -(Math.sin(t * 2.8) * 0.025 + Math.min(0.14, Math.abs(speed || 0) * 0.004));
      ant1.rotation.x = sw; ant2.rotation.x = sw;
    }
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_centurion_mk13", { arch: "military", style: "military_apc", rhd: true, beltY: 1.75, roofY: 2.20, seatZ: -1.25, yFloor: 1.02, cabW: 1.98, windZ: 2.05, windY: 1.80, windTilt: -0.22, special: "t72_periscope" });
}
