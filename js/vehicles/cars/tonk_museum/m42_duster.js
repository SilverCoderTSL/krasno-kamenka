// ============================================================================
// js/vehicles/cars/tonk_museum/m42_duster.js — M42 "DUSTER" TWIN-40mm SPAAG
// Classic Cold War / Vietnam-Era US Tracked Open-Top Anti-Aircraft Vehicle:
//   • M41 Walker Bulldog sloped hull, 5x paired roadwheels + live closed tracks
//   • Iconic open-top cylindrical gun tub w/ gunner seats & 40mm clip racks
//   • Twin 40mm M2A1 Bofors AA Cannons w/ recoil springs & flared conical flash hiders
//   • Full KK.mergeStaticGroup(..., { noVcCollapse: true }) batching for 60 FPS!
// ============================================================================
window.KK = window.KK || {};
KK.VehicleBuilder = KK.VehicleBuilder || {};

KK.VehicleBuilder.registerCar("tm_m42_duster", function (ctx) {
  const TM = KK.TonkMuseumKit;
  if (!TM) return;
  const { chassis, root, vehicleId, spec, isLocal, matHeadlightL, matHeadlightR, matTaillightL, matTaillightR } = ctx;

  const M = TM.createMaterials("us_patton_od", 195342, { castHull: false, castTurret: false });
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matOpticGreen } = M;
  const matBrass = new THREE.MeshStandardMaterial({ color: 0xc29e44, roughness: 0.34, metalness: 0.86 });
  const matFlash = new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false });

  // 1. M41 WALKER BULLDOG SLOPED STEEL HULL & FENDERS
  // Lower hull belly + sloped glacis + horizontal driver/engine deck
  chassis.add(TM.makeBox(2.26, 0.62, 5.42, matHull, 0, 0.86, -0.04));
  chassis.add(TM.makeBox(2.26, 0.42, 1.18, matHull, 0, 1.24, 2.38, 0.48, 0, 0)); // Sloped glacis
  chassis.add(TM.makeBox(2.26, 0.36, 4.35, matHull, 0, 1.32, -0.45));            // Main hull deck
  chassis.add(TM.makeBox(2.22, 0.34, 0.44, matHull, 0, 1.06, -2.92, -0.35, 0, 0)); // Rear stern slope

  // Driver's front-left hatch & armored periscope hood
  chassis.add(TM.makeCyl(0.28, 0.32, 0.10, 14, matHull, -0.58, 1.54, 1.65));
  chassis.add(TM.makeBox(0.16, 0.10, 0.14, matSteelDk, -0.58, 1.58, 1.92));
  chassis.add(TM.makeBox(0.12, 0.05, 0.03, matOpticGreen, -0.58, 1.58, 2.00));

  // Rear engine deck cooling grilles & twin muffler pipes
  chassis.add(TM.makeBox(1.88, 0.06, 1.65, matDark, 0, 1.51, -1.78));
  for (let gz = -2.42; gz <= -1.10; gz += 0.22) {
    chassis.add(TM.makeBox(1.84, 0.03, 0.05, matSteelDk, 0, 1.54, gz));
  }
  for (const sx of [-1, 1]) {
    // Wide flat M42 track fenders + front brush-guarded headlights + long stowage boxes + spare 40mm barrel tubes!
    const fx = sx * 1.34;
    chassis.add(TM.makeBox(0.58, 0.05, 5.65, matHull, fx, 1.22, 0.00));
    chassis.add(TM.makeBox(0.58, 0.05, 0.38, matHull, fx, 1.12,  2.96,  0.46, 0, 0));
    chassis.add(TM.makeBox(0.58, 0.05, 0.38, matHull, fx, 1.10, -2.96, -0.46, 0, 0));
    // Stowage ammo chests along fenders
    chassis.add(TM.makeBox(0.42, 0.28, 1.85, matHull, fx, 1.38, 0.45));
    chassis.add(TM.makeBox(0.42, 0.28, 1.45, matHull, fx, 1.38, -1.55));
    // Spare 40mm barrel tube strapped to outer fender
    chassis.add(TM.makeCyl(0.065, 0.065, 2.15, 10, matSteelDk, sx * 1.56, 1.36, -0.55, Math.PI * 0.5, 0, 0));
    // Headlights & taillights
    chassis.add(TM.makeCyl(0.085, 0.085, 0.14, 12, matDark, sx * 1.18, 1.36, 2.66, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.072, 0.072, 0.03, 12, sx < 0 ? matHeadlightL : matHeadlightR, sx * 1.18, 1.36, 2.74, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeBox(0.16, 0.08, 0.05, sx < 0 ? matTaillightL : matTaillightR, sx * 1.18, 1.30, -2.86));
  }
  TM.addTowShackles(chassis, matSteel, 0.72, 1.02, 2.86, 1);
  TM.addTowShackles(chassis, matSteel, 0.78, 1.02, -2.96, -1);
  TM.addPioneerTools(chassis, matWood, matSteelDk, -1.55, 1.32, 1.55);

  // 2. M41 RUNNING GEAR: 5 ROADWHEELS + 3 RETURN ROLLERS + IDLER + SPROCKET + LIVE TRACKS
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [], rollersL = [], rollersR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.32;
    const spr = new THREE.Group();
    spr.position.set(tx, 0.84, -2.62);
    spr.add(TM.makeCyl(0.32, 0.32, 0.48, 14, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
    spr.add(TM.makeCyl(0.16, 0.16, 0.54, 10, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
    const idl = new THREE.Group();
    idl.position.set(tx, 0.84, 2.66);
    idl.add(TM.makeCyl(0.31, 0.31, 0.46, 14, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
    idl.add(TM.makeCyl(0.24, 0.24, 0.50, 12, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);

    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    const rlList = sx < 0 ? rollersL : rollersR;
    for (let w = 0; w < 5; w++) {
      const wz = -2.05 + w * 1.025;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.42, wz);
      wg.userData.wheelR = 0.39;
      wg.add(TM.makeCyl(0.39, 0.39, 0.48, 16, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.30, 0.30, 0.50, 14, matHull,  0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.10, 0.11, 0.54, 10, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
    for (let r = 0; r < 3; r++) {
      const rz = -1.35 + r * 1.35;
      const rg = new THREE.Group();
      rg.position.set(tx, 1.04, rz);
      rg.add(TM.makeCyl(0.12, 0.12, 0.42, 10, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(rg);
      rlList.push(rg);
    }
  }

  // 3. ICONIC OPEN-TOP CYLINDRICAL M42 DUSTER TURRET + TWIN 40mm M2A1 BOFORS!
  const shilkaTurretPivot = new THREE.Group();
  shilkaTurretPivot.position.set(0, 1.50, 0.10);
  chassis.add(shilkaTurretPivot);

  // Open-top circular armored gun tub (built from 12 angled armored wall plates so interior is truly hollow!)
  const tubR = 1.18;
  const tubH = 0.72;
  shilkaTurretPivot.add(TM.makeCyl(tubR, tubR + 0.06, 0.10, 20, matSteelDk, 0, 0.05, 0)); // Floor deck
  for (let s = 0; s < 12; s++) {
    const a = (s / 12) * Math.PI * 2;
    // Leave small front embrasure gap for twin 40mm guns
    if (Math.cos(a) > 0.92) continue;
    const wx = Math.sin(a) * tubR, wz = Math.cos(a) * tubR;
    shilkaTurretPivot.add(TM.makeBox(0.66, tubH, 0.07, matTurret, wx, tubH * 0.5 + 0.06, wz, 0, a, 0));
  }
  // Twin gunner/loader bucket seats + ready 40mm clip racks inside open turret
  for (const sx of [-0.66, 0.66]) {
    shilkaTurretPivot.add(TM.makeBox(0.38, 0.08, 0.36, matDark, sx, 0.34, -0.26));
    shilkaTurretPivot.add(TM.makeBox(0.36, 0.32, 0.06, matDark, sx, 0.52, -0.44));
    // Ready 4-round 40mm brass clips racked on turret cheeks
    shilkaTurretPivot.add(TM.makeBox(0.14, 0.38, 0.44, matSteelDk, sx * 1.18, 0.44, 0.25));
    shilkaTurretPivot.add(TM.makeBox(0.08, 0.32, 0.38, matBrass, sx * 1.18, 0.58, 0.25));
  }
  // Whip antenna on rear turret rim
  const ant = TM.addWhipAntenna(shilkaTurretPivot, matSteelDk, -0.82, 0.78, -0.82, 2.15);

  // Elevating Twin 40mm M2A1 Bofors Mount (+85° elevation!)
  const shilkaGunPitch = new THREE.Group();
  shilkaGunPitch.position.set(0, 0.58, 0.48);
  shilkaTurretPivot.add(shilkaGunPitch);

  // Heavy twin gun cradle, armored front mantlet & optical reflex sight
  shilkaGunPitch.add(TM.makeBox(0.92, 0.34, 0.88, matTurret, 0, 0, 0.05));
  shilkaGunPitch.add(TM.makeBox(0.96, 0.48, 0.08, matTurret, 0, 0.04, 0.48));
  shilkaGunPitch.add(TM.makeBox(0.16, 0.22, 0.24, matSteelDk, 0, 0.32, 0.28));
  shilkaGunPitch.add(TM.makeBox(0.12, 0.12, 0.03, matOpticGreen, 0, 0.34, 0.41));

  const shilkaBarrels = [];
  const shilkaFlashes = [];
  const shilkaMuzzleTips = [];

  for (const sx of [-0.24, 0.24]) {
    // Top-feed 40mm Bofors hopper & brass clip
    shilkaGunPitch.add(TM.makeBox(0.16, 0.28, 0.32, matSteelDk, sx, 0.28, -0.08));
    shilkaGunPitch.add(TM.makeBox(0.10, 0.18, 0.26, matBrass, sx, 0.46, -0.08));

    const bGrp = new THREE.Group();
    // Heavy Bofors recoil spring sleeve
    bGrp.add(TM.makeCyl(0.075, 0.085, 0.78, 12, matTurret, sx, 0, 0.88, Math.PI * 0.5, 0, 0));
    // Long tapered 40mm L/60 barrel
    bGrp.add(TM.makeCyl(0.034, 0.056, 2.05, 14, matSteelDk, sx, 0, 2.15, Math.PI * 0.5, 0, 0));
    // Iconic flared conical Bofors flash hider!
    bGrp.add(TM.makeCyl(0.082, 0.038, 0.26, 12, matSteel, sx, 0, 3.24, Math.PI * 0.5, 0, 0));
    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(bGrp, null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
    }
    shilkaGunPitch.add(bGrp);
    shilkaBarrels.push(bGrp);

    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.45, 8), matFlash);
    fl.rotation.x = Math.PI * 0.5;
    fl.position.set(sx, 0, 4.05);
    fl.visible = false;
    shilkaGunPitch.add(fl);
    shilkaFlashes.push(fl);

    const tip = new THREE.Object3D();
    tip.position.set(sx, 0, 3.38);
    shilkaGunPitch.add(tip);
    shilkaMuzzleTips.push(tip);
  }

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matBrass, matOpticGreen]);

  // Batch static hull, turret, gun cradle & wheels for 60 FPS!
  if (KK.mergeStaticGroup) {
    const _mw = (arr) => { for (let i = 0; i < arr.length; i++) KK.mergeStaticGroup(arr[i], null, { castShadow: false, receiveShadow: true, noVcCollapse: true }); };
    _mw(trackSprockets); _mw(trackIdlers); _mw(roadWheelsL); _mw(roadWheelsR); _mw(rollersL); _mw(rollersR);
    KK.mergeStaticGroup(shilkaGunPitch, new Set([...shilkaBarrels, ...shilkaFlashes]), { castShadow: true, receiveShadow: true, noVcCollapse: true });
    KK.mergeStaticGroup(shilkaTurretPivot, new Set([shilkaGunPitch, ant]), { castShadow: true, receiveShadow: true, noVcCollapse: true });
    KK.mergeStaticGroup(chassis, new Set([shilkaTurretPivot, ...trackSprockets, ...trackIdlers, ...roadWheelsL, ...roadWheelsR, ...rollersL, ...rollersR]), { castShadow: true, receiveShadow: true, noVcCollapse: true });
  }

  const trackSys = {
    left:  TM.buildClosedTrackSide(root, { sx: -1, tx: -1.32, trackW: 0.54, matTrack, matGrouser: matSteelDk, zF: 2.66, zFN: 2.94, zR: -2.62, zRT: -2.90, yTop: 1.16, yFrontBot: 0.42, yRearBot: 0.42 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.32, trackW: 0.54, matTrack, matGrouser: matSteelDk, zF: 2.66, zFN: 2.94, zR: -2.62, zRT: -2.90, yTop: 1.16, yFrontBot: 0.42, yRearBot: 0.42 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR, rollersL, rollersR,
    updateExtra(dt, speed) {
      const t = performance.now() * 0.001;
      ant.rotation.x = -(Math.sin(t * 2.5) * 0.025 + Math.min(0.14, Math.abs(speed || 0) * 0.004));
    }
  };

  // 4. MODELED 3D X-RAY CUTAWAY [X] (Engine, Crew, Twin 40mm Breeches & 20x Depleting 40mm Brass Clips!)
  const matXEng    = new THREE.MeshStandardMaterial({ color: 0xee7722, emissive: 0x7a3408, emissiveIntensity: 0.48, roughness: 0.40, metalness: 0.65 });
  const matXCrew   = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x166534, emissiveIntensity: 0.45, roughness: 0.45, metalness: 0.35 });
  const matXBreech = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x334155, emissiveIntensity: 0.42, roughness: 0.38, metalness: 0.72 });
  const matXAmmo   = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.52, roughness: 0.32, metalness: 0.75 });

  const xrayRoot = new THREE.Group();
  xrayRoot.add(TM.makeBox(1.42, 0.68, 1.48, matXEng, 0, 1.02, -1.78));       // Continental AOS-895 engine
  xrayRoot.add(TM.makeBox(1.56, 0.42, 0.52, matXBreech, 0, 0.92, -2.62));    // Allison cross-drive transmission
  xrayRoot.add(TM.makeBox(0.54, 0.58, 0.64, matXCrew, -0.58, 1.04, 1.65));   // Driver station
  const rackShells = [];
  // 12x Hull side-sponsor 40mm ready-ammo clip boxes + 8x Turret-rim 40mm clips = 20 depleting clips!
  for (const sx of [-0.92, 0.92]) {
    for (let c = 0; c < 6; c++) {
      const clipH = TM.makeBox(0.24, 0.28, 0.24, matXAmmo, sx, 1.05, 0.85 - c * 0.34);
      xrayRoot.add(clipH);
      rackShells.push(clipH);
    }
  }
  const turX = new THREE.Group();
  turX.position.copy(shilkaTurretPivot.position);
  for (const sx of [-0.66, 0.66]) {
    turX.add(TM.makeBox(0.36, 0.52, 0.36, matXCrew, sx, 0.48, -0.26));
    for (let tc = 0; tc < 4; tc++) {
      const clipT = TM.makeBox(0.12, 0.32, 0.14, matXAmmo, sx * 1.48, 0.42, 0.45 - tc * 0.22);
      turX.add(clipT);
      rackShells.push(clipT);
    }
  }
  const gunPivotX = new THREE.Group();
  gunPivotX.position.copy(shilkaGunPitch.position);
  const breechX = new THREE.Group();
  for (const sx of [-0.24, 0.24]) {
    breechX.add(TM.makeBox(0.22, 0.24, 0.86, matXBreech, sx, 0, -0.05));
  }
  gunPivotX.add(breechX);
  turX.add(gunPivotX);
  const p140XrayAnim = { xrayRoot, turX, breechX, gunPivotX, rackShells, hasAutoloader: false, breechBaseZ: 0 };

  const cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, {
    cockpit, shilkaTurretPivot, shilkaGunPitch, shilkaBarrels, shilkaFlashes, shilkaMuzzleTips, trackSys, p140XrayAnim,
    plateText: "US-M42", hlY: 1.36, hlZ: 2.74, hlSpread: 1.18, roundHL: true
  });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_m42_duster", {
    arch: "military", style: "military_apc", rhd: false,
    beltY: 1.56, roofY: 2.10, seatZ: 1.30, yFloor: 0.90, cabW: 1.80, windZ: 2.00, windY: 1.62, windTilt: -0.22
  });
}
