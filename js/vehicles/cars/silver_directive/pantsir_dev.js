// ============================================================================
// js/vehicles/cars/silver_directive/pantsir_dev.js — PANTSIR-S1M "SILVER AEGIS"
// Dev-Exclusive Silver Directive 8x8 Hybrid CIWS & Hyper-SAM Complex:
//   • Heavy 8x8 Armored Tactical Truck w/ NERA Cab & Hydraulic Outriggers
//   • Quad-Barrel 30mm 2A38M Autocannons (2,000 rds, 3.2 km radar lead)
//   • 12x 57E6M Hyper-SAM Launch Tubes (6 per side, visibly depleting!)
//   • Rotating 360° AESA Search Radar + Front Tracking Radome + Active CIWS!
//   • Full KK.mergeStaticGroup(..., { noVcCollapse: true }) batching for 60 FPS!
// ============================================================================
window.KK = window.KK || {};
KK.VehicleBuilder = KK.VehicleBuilder || {};

KK.VehicleBuilder.registerCar("pantsir_dev", function (ctx) {
  const {
    chassis, vehicleId, spec, isLocal,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR, matGlass
  } = ctx;

  const matHull    = new THREE.MeshStandardMaterial({ color: 0x22272f, roughness: 0.54, metalness: 0.56 });
  const matArmor   = new THREE.MeshStandardMaterial({ color: 0x2f3640, roughness: 0.48, metalness: 0.64 });
  const matDark    = new THREE.MeshStandardMaterial({ color: 0x12161c, roughness: 0.64, metalness: 0.45 });
  const matSteel   = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.36, metalness: 0.82 });
  const matCrimson = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42, metalness: 0.40 });
  const matRadome  = new THREE.MeshStandardMaterial({ color: 0xb8c4d0, roughness: 0.38, metalness: 0.24 });
  const matCyan    = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const matFlash   = new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false });

  const bodyStatic = new THREE.Group();
  const addBox = (w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    bodyStatic.add(m);
    return m;
  };
  const addCyl = (rt, rb, h, seg, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    bodyStatic.add(m);
    return m;
  };

  // 1. STRETCHED 8x8 ARMORED CHASSIS BUILT DIRECTLY ON EXISTING KAMAZ-4310 CAB ASSET!
  if (KK.VehicleBuilder && KK.VehicleBuilder._carBuilders && KK.VehicleBuilder._carBuilders.kamaz) {
    const kamazCabGrp = new THREE.Group();
    const kCtx = Object.assign({}, ctx, {
      chassis: kamazCabGrp,
      matPaint: matHull,
      isLocal: false,
      isStaticProp: true
    });
    KK.VehicleBuilder._carBuilders.kamaz.call(this, kCtx);
    // Keep only the detailed forward-control Kamaz cab (z >= 1.12); strip the 6x6 cargo flatbed
    for (let i = kamazCabGrp.children.length - 1; i >= 0; i--) {
      const ch = kamazCabGrp.children[i];
      if (!ch || (ch.position && ch.position.z < 1.12)) {
        kamazCabGrp.remove(ch);
      }
    }
    kamazCabGrp.position.set(0, 0.22, 1.48); // Align Kamaz cab cleanly onto the 8x8 front overhang!
    kamazCabGrp.scale.set(1.06, 1.04, 1.04);
    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(kamazCabGrp, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    chassis.add(kamazCabGrp);
  }

  addBox(2.15, 0.44, 9.85, matDark, 0, 0.92, 0.05);   // Stretched 8x8 ladder frame
  addBox(2.68, 0.46, 6.65, matHull, 0, 1.38, -1.65);  // Rear combat platform deck
  addBox(2.62, 0.10, 0.14, matCrimson, 0, 2.86, 4.95); // Crimson Silver Directive cab brow trim
  // Armored generator & power-pack housing behind the Kamaz cab
  addBox(2.54, 1.38, 2.05, matArmor, 0, 2.18, 1.02);
  addBox(2.60, 0.10, 2.08, matCrimson, 0, 2.86, 1.02);
  for (const sx of [-1, 1]) {
    // Side NERA cab armor skirts, rear taillights & 4 hydraulic stabilizer outriggers
    addBox(0.12, 0.68, 2.15, matArmor, sx * 1.36, 1.84, 3.65);
    addBox(0.24, 0.14, 0.06, sx < 0 ? matTaillightL : matTaillightR, sx * 1.05, 1.24, -4.92);
    // Retracted hydraulic stabilizer jacks (front & rear)
    for (const oz of [0.15, -4.45]) {
      addBox(0.32, 0.85, 0.34, matDark, sx * 1.38, 1.18, oz);
      addCyl(0.22, 0.26, 0.10, 8, matSteel, sx * 1.38, 0.74, oz);
    }
    // Side equipment lockers between axles
    addBox(0.34, 0.66, 1.85, matDark, sx * 1.12, 1.05, 0.0);
  }
  if (KK.mergeStaticGroup) {
    KK.mergeStaticGroup(bodyStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  }
  chassis.add(bodyStatic);

  // 2. PANTSIR-S1M "SILVER AEGIS" COMBAT MODULE TURRET (360° SLEW!)
  const shilkaTurretPivot = new THREE.Group();
  shilkaTurretPivot.position.set(0, 1.62, -2.15);
  chassis.add(shilkaTurretPivot);

  const turStatic = new THREE.Group();
  const turRing = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.28, 0.28, 16), matDark);
  turRing.position.y = 0.14; turStatic.add(turRing);
  const turCore = new THREE.Mesh(new THREE.BoxGeometry(1.88, 1.26, 2.35), matArmor);
  turCore.position.set(0, 0.88, -0.10); turStatic.add(turCore);
  // Crimson Silver Directive chevron trim on turret flanks
  for (const sx of [-1, 1]) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 1.92), matCrimson);
    trim.position.set(sx * 0.96, 1.18, -0.10); turStatic.add(trim);
  }
  // Front 1RS2-1E Phased-Array Tracking Radome + EO/IR Sensor Ball
  const trkDome = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 12), matRadome);
  trkDome.position.set(0, 1.82, 0.45); turStatic.add(trkDome);
  const eoBall = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), matDark);
  eoBall.position.set(0.72, 1.68, 0.85); turStatic.add(eoBall);
  const eoLens = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), matCyan);
  eoLens.position.set(0.72, 1.68, 1.09); turStatic.add(eoLens);

  if (KK.mergeStaticGroup) {
    KK.mergeStaticGroup(turStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  }
  shilkaTurretPivot.add(turStatic);

  // Rotating 360° Top AESA Search Radar Array (spins when radar is ON [G]!)
  const shilkaRadarDish = new THREE.Group();
  shilkaRadarDish.position.set(0, 2.48, -0.58);
  const rMast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.56, 10), matSteel);
  rMast.position.y = -0.10; shilkaRadarDish.add(rMast);
  const rFace = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.68, 0.18), matArmor);
  rFace.position.y = 0.36; shilkaRadarDish.add(rFace);
  const rStripe = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.46, 0.06), matRadome);
  rStripe.position.set(0, 0.36, 0.11); shilkaRadarDish.add(rStripe);
  const rLed = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), matCyan);
  rLed.position.set(0, 0.78, 0); shilkaRadarDish.add(rLed);
  if (KK.mergeStaticGroup) {
    KK.mergeStaticGroup(shilkaRadarDish, null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
  }
  shilkaTurretPivot.add(shilkaRadarDish);

  // 3. ELEVATING WEAPON CRADLE: QUAD-30mm 2A38M AUTOCANNONS + 12x 57E6M SAM TUBES!
  const shilkaGunPitch = new THREE.Group();
  shilkaGunPitch.position.set(0, 1.02, 0.18);
  shilkaTurretPivot.add(shilkaGunPitch);

  const shilkaBarrels = [];
  const shilkaFlashes = [];
  const shilkaMuzzleTips = [];
  const shilkaSamTips = [];
  const shilkaSamMissiles = [];

  const podStatic = new THREE.Group();

  // Quad-Barrel 30mm 2A38M (2 stacked barrels on each side of turret)
  for (const sx of [-1.08, 1.08]) {
    const hBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.85), matHull);
    hBox.position.set(sx, 0, 0.45); podStatic.add(hBox);
    for (const by of [0.10, -0.10]) {
      const bGrp = new THREE.Group();
      const shr = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.064, 0.85, 8), matSteel);
      shr.rotation.x = Math.PI * 0.5; shr.position.set(sx, by, 1.25); bGrp.add(shr);
      const bbl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 1.68, 8), matDark);
      bbl.rotation.x = Math.PI * 0.5; bbl.position.set(sx, by, 2.32); bGrp.add(bbl);
      if (KK.mergeStaticGroup) KK.mergeStaticGroup(bGrp, null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
      shilkaGunPitch.add(bGrp);
      shilkaBarrels.push(bGrp);

      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.15, 7), matFlash);
      fl.rotation.x = Math.PI * 0.5; fl.position.set(sx, by, 3.65); fl.visible = false;
      shilkaGunPitch.add(fl);
      shilkaFlashes.push(fl);

      const tip = new THREE.Object3D();
      tip.position.set(sx, by, 3.18);
      shilkaGunPitch.add(tip);
      shilkaMuzzleTips.push(tip);
    }
  }

  // 12x 57E6M Hyper-Velocity SAM Tubes (6 tubes per side in 2 cols x 3 rows!)
  for (const side of [-1, 1]) {
    const px = side * 1.48;
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.05, 1.45), matDark);
    rack.position.set(px, 0.24, -0.15); podStatic.add(rack);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        const tx = px + (c - 0.5) * 0.20;
        const ty = -0.08 + r * 0.30;
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.088, 2.65, 10), matHull);
        tube.rotation.x = Math.PI * 0.5; tube.position.set(tx, ty, 0.0);
        podStatic.add(tube);
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.14, 10), matCrimson);
        band.rotation.x = Math.PI * 0.5; band.position.set(tx, ty, 1.18);
        podStatic.add(band);

        const msl = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.32, 8), matRadome);
        msl.rotation.x = Math.PI * 0.5; msl.position.set(tx, ty, 1.42);
        shilkaGunPitch.add(msl);
        shilkaSamMissiles.push(msl);

        const tip = new THREE.Object3D();
        tip.position.set(tx, ty, 1.54);
        shilkaGunPitch.add(tip);
        shilkaSamTips.push(tip);
      }
    }
  }

  if (KK.mergeStaticGroup) {
    KK.mergeStaticGroup(podStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  }
  shilkaGunPitch.add(podStatic);

  const cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, {
    cockpit, shilkaTurretPivot, shilkaGunPitch, shilkaRadarDish,
    shilkaBarrels, shilkaFlashes, shilkaMuzzleTips, shilkaSamTips, shilkaSamMissiles,
    plateText: "AEGIS-1", hlY: 1.44, hlZ: 5.22, hlSpread: 0.98, roundHL: false
  });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("pantsir_dev", {
    arch: "military", style: "military_apc", rhd: false,
    beltY: 2.02, roofY: 2.75, seatZ: 3.35, yFloor: 1.38, cabW: 2.24, windZ: 4.72, windY: 2.34, windTilt: -0.18
  });
}
