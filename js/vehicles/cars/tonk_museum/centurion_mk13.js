// ============================================================================
// Centurion Mk 10 / Mk 13 (FV4017, 1960s) — War-Thunder 1:1 Museum Blueprint v4
// Exact Real-World Dimensions: 7.55m Hull L × 3.39m W × 3.01m Total H (5.58m L7A1)
// • 57° Sloped Glacis w/ 51mm Applique Plate, Inboard Brush-Caged Headlights & Tow Hooks
// • 4-Panel Stepped Bazooka Side Skirts + 3x2 Paired Horstmann Bogie Road Wheels
// • Cast Turret w/ Flat Steel Mantlet + Pleated Canvas Side Curtains, Split Side Bins,
//   Rolled Camo Netting, 3-Bay Wire Bustle Rack, 2x6 Smoke Dischargers, Cupola Pintle MG,
//   Mk 13 Active IR Searchlight, .50 Ranging MG & 105mm L7A1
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

  plateText = "CENT MK13";
  hlY = 1.48; hlZ = 3.08; hlSpread = 0.52; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("brit_green", 196013);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matCanvas, matWood, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;
  const matMeshRack = new THREE.MeshStandardMaterial({
    color: 0x252b22, roughness: 0.78, metalness: 0.55
  });
  const matCanvasFold = new THREE.MeshStandardMaterial({
    color: 0x525241, roughness: 0.94, metalness: 0.04
  });
  const matCamoNet = new THREE.MeshStandardMaterial({
    color: 0x3b422d, roughness: 0.96, metalness: 0.02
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

  // Extra welded 51mm Mk 10/13 applique upper glacis armor plate + upper splash rail
  chassis.add(TM.makeBox(2.08, 0.065, 1.54, matHull, 0, 1.44, 3.02, 0.415, 0, 0));
  chassis.add(TM.makeBox(2.14, 0.06, 0.08, matSteelDk, 0, 1.77, 2.28));

  // Authentic Inboard Upper-Glacis Headlights inside Rectangular Tubular Brush-Guard Cages!
  for (const [sx, hlM] of [[-0.52, matHeadlightL], [0.52, matHeadlightR]]) {
    // Mounting bracket on sloped glacis
    chassis.add(TM.makeBox(0.18, 0.14, 0.18, matHull, sx, 1.38, 3.00, 0.415, 0, 0));
    // Round armored headlight bucket & lens
    chassis.add(TM.makeCyl(0.11, 0.11, 0.16, 12, matDark, sx, 1.50, 3.00, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.09, 0.09, 0.03, 12, hlM, sx, 1.50, 3.09, Math.PI * 0.5, 0, 0));
    // Tubular steel rectangular brush-guard cage around each headlight (signature WT render detail!)
    chassis.add(TM.makeBox(0.32, 0.025, 0.025, matSteelDk, sx, 1.65, 3.12));
    chassis.add(TM.makeBox(0.32, 0.025, 0.025, matSteelDk, sx, 1.35, 3.12));
    chassis.add(TM.makeBox(0.025, 0.32, 0.025, matSteelDk, sx - 0.15, 1.50, 3.12));
    chassis.add(TM.makeBox(0.025, 0.32, 0.025, matSteelDk, sx + 0.15, 1.50, 3.12));
    chassis.add(TM.makeBox(0.025, 0.025, 0.24, matSteelDk, sx - 0.15, 1.65, 3.00));
    chassis.add(TM.makeBox(0.025, 0.025, 0.24, matSteelDk, sx + 0.15, 1.65, 3.00));
  }
  // Heavy forged U-shaped front tow hooks on glacis beak (inboard x = ±0.76m)
  TM.addTowShackles(chassis, matSteel, 0.76, 1.07, 3.80, 1);
  TM.addTowShackles(chassis, matSteel, 0.96, 1.16, -3.82, -1);

  // Iconic 4-Panel Stepped Armored Bazooka Side Skirts + Angled Front Mudguards + Rear Cut-Up
  const skirtShape = new THREE.Shape();
  skirtShape.moveTo(-2.78, 0.60); // Tapered rear cut-up exposing drive sprocket
  skirtShape.lineTo( 2.88, 0.60);
  skirtShape.lineTo( 3.66, 1.06); // Tapered front mudguard nose
  skirtShape.lineTo( 3.66, 1.29);
  skirtShape.lineTo(-3.66, 1.29);
  skirtShape.lineTo(-3.66, 1.02);
  skirtShape.closePath();
  for (const sx of [-1, 1]) {
    // Wide flat top track fender deck
    chassis.add(TM.makeBox(0.76, 0.07, 7.38, matHull, sx * 1.36, 1.27, 0.00));
    // Sculpted bazooka side skirt armor plate
    const sk = this._extrudeSideProfile(skirtShape, 0.07, matHull, 0.01, 0.01);
    sk.position.x = sx * 1.70;
    chassis.add(sk);
    // 3 vertical armor panel seams + 4 bottom skirt latch brackets
    for (const pz of [-1.45, 0.05, 1.55]) {
      chassis.add(TM.makeBox(0.09, 0.66, 0.03, matDark, sx * 1.706, 0.94, pz));
    }
    for (const lz of [-2.10, -0.72, 0.80, 2.25]) {
      chassis.add(TM.makeBox(0.10, 0.07, 0.14, matSteelDk, sx * 1.712, 0.70, lz));
    }
    // Crisp angled front mudguard nose lip + front fender width-indicator stalk
    chassis.add(TM.makeBox(0.72, 0.06, 0.56, matHull, sx * 1.36, 1.18, 3.82, 0.42, 0, 0));
    chassis.add(TM.makeBox(0.72, 0.14, 0.05, matDark, sx * 1.36, 1.02, 4.06, 0.18, 0, 0));
    chassis.add(TM.makeCyl(0.012, 0.012, 0.24, 6, matSteelDk, sx * 1.66, 1.40, 3.52));
    // Rear mudflap
    chassis.add(TM.makeBox(0.68, 0.06, 0.46, matDark, sx * 1.36, 1.10, -3.76, -0.52, 0, 0));

    // Long segmented fender-top steel stowage bins (front, mid, rear — matching blueprint top view!)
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

  // Rear tow cables, pioneer tools & dual-bay louvered Rolls-Royce Meteor engine deck
  TM.addTowCable(chassis, matSteelDk, 0.0, 1.78, -3.55, -2.65);
  TM.addPioneerTools(chassis, matWood, matSteelDk, -1.40, 1.58, 1.20);
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 2.08, 1.65, 1.77, -1.78, 8);
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 2.04, 0.72, 1.77, -3.22, 4);
  chassis.add(TM.makeBox(0.14, 0.06, 2.45, matHull, 0, 1.78, -2.35)); // Center deck spine
  chassis.add(TM.makeBox(0.28, 0.24, 0.16, matSteelDk, 0, 1.06, -3.80)); // Rear tow pintle
  chassis.add(TM.makeBox(0.26, 0.30, 0.16, matHull, -0.58, 1.46, -3.78)); // Infantry phone box

  // Front-right Driver Armored Hood & Twin Periscopes
  chassis.add(TM.makeBox(0.56, 0.15, 0.52, matHull, 0.58, 1.80, 2.08));
  chassis.add(TM.makeBox(0.18, 0.07, 0.06, matGlass, 0.45, 1.84, 2.35));
  chassis.add(TM.makeBox(0.18, 0.07, 0.06, matGlass, 0.71, 1.84, 2.35));
  chassis.add(TM.makeBox(0.20, 0.09, 0.06, matTaillightL, -1.28, 1.40, -3.78));
  chassis.add(TM.makeBox(0.20, 0.09, 0.06, matTaillightR,  1.28, 1.40, -3.78));

  // ==========================================================================
  // 2. LIVE CLOSED-LOOP TRACKS & 3x2 PAIRED HORSTMANN BOGIE ROAD WHEELS
  // ==========================================================================
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  const horstmannZ = [-2.42, -1.58, -0.44, 0.40, 1.54, 2.38];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.36;
    const spr = TM.makeCyl(0.39, 0.39, 0.58, 14, matSteel, tx, 0.82, -3.26, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.36, 0.36, 0.56, 14, matSteelDk, tx, 0.84,  3.28, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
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
  // 3. CAST CENTURION TURRET (WT Render & Blueprint Silhouette!) + 105mm L7A1
  // ==========================================================================
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.75, 0.22);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.22, 1.28, 0.12, 22, matSteelDk, 0, 0.05, 0));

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
  tankTurretPivot.add(TM.makeBox(1.52, 0.07, 2.35, matTurret, 0, 1.05, -0.35));

  // Signature Twin Split Wedged Turret-Side Stowage Bins + Center Circular Ring + Rolled Camo Netting!
  for (const sx of [-1, 1]) {
    const binF = TM.makeBox(0.32, 0.44, 0.94, matHull, sx * 1.24, 0.62, 0.36);
    binF.rotation.z = sx * 0.14;
    binF.rotation.y = sx * -0.14;
    tankTurretPivot.add(binF);
    const binFLid = TM.makeBox(0.35, 0.04, 0.96, matSteelDk, sx * 1.22, 0.84, 0.36);
    binFLid.rotation.z = sx * 0.14;
    binFLid.rotation.y = sx * -0.14;
    tankTurretPivot.add(binFLid);

    const binR = TM.makeBox(0.32, 0.44, 1.06, matHull, sx * 1.18, 0.62, -1.24);
    binR.rotation.z = sx * 0.14;
    binR.rotation.y = sx * 0.16;
    tankTurretPivot.add(binR);
    const binRLid = TM.makeBox(0.35, 0.04, 1.08, matSteelDk, sx * 1.16, 0.84, -1.24);
    binRLid.rotation.z = sx * 0.14;
    binRLid.rotation.y = sx * 0.16;
    tankTurretPivot.add(binRLid);

    // Exposed circular side turret lifting ring between front & rear bins
    tankTurretPivot.add(TM.makeCyl(0.22, 0.22, 0.12, 14, matSteelDk, sx * 1.18, 0.48, -0.42, 0, 0, Math.PI * 0.5));
    tankTurretPivot.add(TM.makeCyl(0.14, 0.14, 0.15, 12, matTurret, sx * 1.18, 0.48, -0.42, 0, 0, Math.PI * 0.5));

    // Authentic 2x6 front turret cheek smoke grenade dischargers (angled outward & upward!)
    TM.addSmokeCluster(tankTurretPivot, matSteelDk, sx, 1.08, 0.70, 1.15, 6);
  }

  // Rolled olive camo-netting tarp bundle strapped onto the right turret bin (from WT render!)
  const tarpRoll = TM.makeCyl(0.16, 0.15, 0.84, 10, matCamoNet, 1.16, 0.96, -0.68, Math.PI * 0.5, 0, 0);
  tarpRoll.rotation.y = -0.12;
  tankTurretPivot.add(tarpRoll);
  for (const sz of [-0.90, -0.46]) {
    tankTurretPivot.add(TM.makeCyl(0.17, 0.17, 0.04, 10, matDark, 1.16, 0.96, sz, Math.PI * 0.5, 0, 0));
  }

  // Rear circular escape hatch + 3-Segment Angled Wire-Mesh Rear Bustle Stowage Basket
  tankTurretPivot.add(TM.makeCyl(0.28, 0.28, 0.12, 14, matTurret, 0.36, 0.56, -2.04, Math.PI * 0.5, 0, 0));
  const bustleGrp = new THREE.Group();
  bustleGrp.position.set(0, 0.58, -2.04);
  bustleGrp.add(TM.makeBox(1.22, 0.48, 0.50, matMeshRack, 0, 0, -0.26));
  bustleGrp.add(TM.makeBox(1.26, 0.05, 0.54, matSteelDk, 0,  0.24, -0.26));
  bustleGrp.add(TM.makeBox(1.26, 0.05, 0.54, matSteelDk, 0, -0.24, -0.26));
  for (const sx of [-1, 1]) {
    const wing = TM.makeBox(0.56, 0.46, 0.42, matMeshRack, sx * 0.80, 0, -0.10, 0, sx * -0.48, 0);
    bustleGrp.add(wing);
    bustleGrp.add(TM.makeCyl(0.025, 0.025, 0.50, 6, matSteelDk, sx * 0.62, 0, -0.50));
  }
  tankTurretPivot.add(bustleGrp);

  // Commander's Cupola + Articulated Usable Pintle-Mounted 7.62mm L3A1 AA Roof MG (tracks +55° AA!)
  TM.addCupolaWithVisionBlocks(tankTurretPivot, matTurret, matGlass, matDark, 0.44, 1.07, -0.34, 0.35, 0.22, 6);
  const p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.32, 1.30, -0.12);
  tankTurretPivot.add(p140RwsPivot);
  p140RwsPivot.add(TM.makeCyl(0.028, 0.036, 0.24, 8, matSteelDk, 0, 0.12, 0)); // Pintle post
  const p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.26, 0.02);
  p140RwsPivot.add(p140RwsGunPitch);
  p140RwsGunPitch.add(TM.makeBox(0.11, 0.13, 0.46, matSteelDk, 0, 0.02, 0.06));  // Receiver
  p140RwsGunPitch.add(TM.makeCyl(0.022, 0.026, 0.68, 8, matDark, 0, 0.03, 0.56, Math.PI * 0.5, 0, 0)); // Barrel
  p140RwsGunPitch.add(TM.makeBox(0.12, 0.20, 0.24, matHull, -0.12, -0.02, 0.06)); // Side ammo box
  const p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.03, 0.92);
  p140RwsGunPitch.add(p140RwsMuzzleTip);
  const roofMgFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.68, 7),
    new THREE.MeshBasicMaterial({ color: 0xffa62b, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  roofMgFlash.rotation.x = Math.PI * 0.5;
  roofMgFlash.position.set(0, 0.03, 1.20);
  roofMgFlash.visible = false;
  p140RwsGunPitch.add(roofMgFlash);

  // Loader's Hatch (left), Gunner Sight Hood, Mk 13 Active IR Searchlight & Twin Whip Antennas
  tankTurretPivot.add(TM.makeCyl(0.28, 0.30, 0.09, 14, matTurret, -0.56, 1.09, -0.18));
  tankTurretPivot.add(TM.makeBox(0.14, 0.12, 0.16, matDark, -0.56, 1.15, 0.18));
  tankTurretPivot.add(TM.makeBox(0.22, 0.14, 0.26, matDark, 0.52, 1.10, 0.78));
  tankTurretPivot.add(TM.makeBox(0.16, 0.08, 0.05, matGlass, 0.52, 1.11, 0.92));
  // Mk 13 Active IR Searchlight mounted cleanly beside the left turret cheek
  tankTurretPivot.add(TM.makeBox(0.36, 0.32, 0.34, matDark, -0.74, 1.22, 0.86));
  tankTurretPivot.add(TM.makeBox(0.28, 0.24, 0.04, matGlass, -0.74, 1.22, 1.04));
  const ant1 = TM.addWhipAntenna(tankTurretPivot, matSteelDk, -0.72, 1.06, -1.70, 2.55);
  const ant2 = TM.addWhipAntenna(tankTurretPivot, matSteelDk,  0.72, 1.06, -1.70, 2.55);

  // ==========================================================================
  // 4. FLAT-FACED CAST STEEL MANTLET + PLEATED CANVAS SIDE CURTAINS + 105mm L7A1
  // ==========================================================================
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.56, 1.40);
  tankTurretPivot.add(tankGunPitch);

  // Center flat-faced heavy cast-steel mantlet block + upper bolt-strip & lower visor lip (WT Render!)
  tankGunPitch.add(TM.makeBox(0.92, 0.54, 0.42, matTurret, 0, 0.02, 0.12));
  tankGunPitch.add(TM.makeBox(0.88, 0.06, 0.44, matSteelDk, 0, 0.30, 0.10));
  tankGunPitch.add(TM.makeBox(0.96, 0.08, 0.46, matDark, 0, -0.25, 0.12));
  // Deeply pleated olive-drab canvas dust curtains flanking left & right of the steel mantlet!
  for (const sx of [-1, 1]) {
    tankGunPitch.add(TM.makeBox(0.22, 0.56, 0.38, matCanvasFold, sx * 0.54, 0.01, 0.08));
    tankGunPitch.add(TM.makeCyl(0.055, 0.065, 0.54, 8, matCanvas, sx * 0.58, 0.01, 0.24));
    tankGunPitch.add(TM.makeCyl(0.050, 0.060, 0.52, 8, matCanvasFold, sx * 0.48, 0.01, 0.26));
  }
  // Mk 13 .50 cal (12.7mm) ranging MG & 7.62mm coax barrel port
  tankGunPitch.add(TM.makeCyl(0.028, 0.034, 1.05, 8, matSteelDk, 0.32, 0.04, 0.68, Math.PI * 0.5, 0, 0));
  tankGunPitch.add(TM.makeCyl(0.018, 0.022, 0.62, 6, matDark, -0.30, 0.02, 0.54, Math.PI * 0.5, 0, 0));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  // Heavy stepped gun cradle collar & recoil sleeve
  tankBarrelSlide.add(TM.makeHollow(0.142, 0.054, 1.38, matTurret, 14));
  // Long 105mm L7A1 rifled barrel tube
  const brl105 = TM.makeHollow(0.094, 0.054, 4.30, matMainBarrelHot, 14);
  brl105.position.z = 1.28;
  tankBarrelSlide.add(brl105);
  tankBarrelSlide.add(TM.makeBore(0.054, 5.20, 0.40));
  // Thermal sleeve retaining clamp rings along L7A1 barrel
  for (const bz of [1.52, 2.18, 3.65, 4.48, 5.18]) {
    tankBarrelSlide.add(TM.makeCyl(0.106, 0.106, 0.07, 12, matSteelDk, 0, 0, bz, Math.PI * 0.5, 0, 0));
  }
  // Iconic L7A1 asymmetric eccentric fume extractor / bore evacuator
  const evac105 = TM.makeHollow(0.168, 0.094, 0.78, matTurret, 14);
  evac105.position.set(0, 0.028, 2.82);
  tankBarrelSlide.add(evac105);
  // Thick flanged muzzle collar at barrel tip
  tankBarrelSlide.add(TM.makeCyl(0.120, 0.114, 0.24, 14, matSteelDk, 0, 0, 5.44, Math.PI * 0.5, 0, 0));

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.75);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.66, 2.7, 10), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.2;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.75, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.32, 0.04, 1.35);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matCanvas, matCanvasFold, matCamoNet, matMeshRack, matWood, matMainBarrelHot]);
  // Full 4-Man War Thunder Interior X-Ray (Meteor V12 + Rear Trans + Front Hull Rack — ZERO Autoloader!)
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.34, engH: 0.68, engL: 2.15, engY: 1.12, engZ: -2.02,
    frontTrans: false,
    hasBowGunner: false, driverX: 0.56, driverY: 0.92, driverZ: 2.08,
    gunnerSide: 1, breechBaseZ: -0.58, shellLen: 0.84, caliberMm: 105,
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
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip, roofMgFlash, trackSys, p140XrayAnim, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_centurion_mk13", { arch: "military", style: "military_apc", rhd: true, beltY: 1.75, roofY: 2.20, seatZ: -1.25, yFloor: 1.02, cabW: 1.98, windZ: 2.05, windY: 1.80, windTilt: -0.22, special: "t72_periscope" });
}
