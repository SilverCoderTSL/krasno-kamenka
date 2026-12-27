// ============================================================================
// js/vehicles/cars/silver_directive/p1000_ratte.js — LANDKREUZER P.1000 "RATTE"
// Dev-Exclusive Colossal Amphibious Land-Battleship (faithful to P.1000 blueprint):
//   • 26.8m × 10.6m × 8.6m Triple-Track Dreadnought Hull w/ Boarding Ladders & Glacis
//   • Forward Scharnhorst-Class Twin 280mm SK C/34 Battleship Main Turret [LMB]
//   • 2× Rear Stern PzKpfw VIII Maus 128mm/75mm Secondary Turrets (auto-tracking!)
//   • 4× Mid-Deck Autonomous Twin-37mm Anti-Air Flak Turrets (shred drones/jets!)
//   • Amphibious Battleship Buoyancy + 16,000 HP Twin U-Boat Diesels (~55 km/h!)
//   • Full KK.mergeStaticGroup(..., { noVcCollapse: true }) batching (~25 draw calls!)
// ============================================================================
window.KK = window.KK || {};
KK.VehicleBuilder = KK.VehicleBuilder || {};

KK.VehicleBuilder.registerCar("p1000_ratte", function (ctx) {
  const {
    chassis, root, vehicleId, spec, isLocal,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  const SDK = KK.SilverDirectiveKit || null;
  const matHull    = new THREE.MeshStandardMaterial({ color: 0x2b323b, roughness: 0.56, metalness: 0.54 });
  const matTurret  = new THREE.MeshStandardMaterial({ color: 0x333c46, roughness: 0.50, metalness: 0.60 });
  const matDeck    = new THREE.MeshStandardMaterial({ color: 0x232830, roughness: 0.68, metalness: 0.44 });
  const matDark    = new THREE.MeshStandardMaterial({ color: 0x12151a, roughness: 0.72, metalness: 0.42 });
  const matSteel   = new THREE.MeshStandardMaterial({ color: 0x525c68, roughness: 0.38, metalness: 0.80 });
  const matTrack   = new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.88, metalness: 0.34 });
  const matCrimson = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42, metalness: 0.42 });
  const matOptic   = new THREE.MeshStandardMaterial({ color: 0x102018, emissive: 0x22c55e, emissiveIntensity: 0.55, roughness: 0.14, metalness: 0.86 });
  const matMainBarrelHot = new THREE.MeshStandardMaterial({ color: 0x2b3038, emissive: 0xff3b00, emissiveIntensity: 0.0, roughness: 0.46, metalness: 0.74 });
  const matAutoBarrelHot = new THREE.MeshStandardMaterial({ color: 0x252a32, emissive: 0xff3b00, emissiveIntensity: 0.0, roughness: 0.46, metalness: 0.74 });

  const makeBox = (w, h, d, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    return m;
  };
  const makeCyl = (rt, rb, h, seg, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    return m;
  };

  // =========================================================================
  // 1. COLOSSAL BATTLESHIP LAND-HULL (26.8m × 10.6m) w/ TRIPLE-TRACK PODS
  // =========================================================================
  // Main armored monolith citadel hull
  chassis.add(makeBox(10.20, 3.35, 22.80, matHull, 0, 2.95, -0.40));
  // Steeply sloped battleship bow glacis & lower prow plate
  chassis.add(makeBox(10.10, 2.25, 3.60, matHull, 0, 3.28, 11.75, 0.46, 0, 0));
  chassis.add(makeBox(10.00, 1.45, 2.60, matDark, 0, 1.62, 12.15, -0.52, 0, 0));
  // Upper stepped casemate barbette deck (for forward 280mm Scharnhorst turret!)
  chassis.add(makeBox(8.60, 0.85, 11.80, matTurret, 0, 4.95, 3.60));
  // Crimson Silver Directive belt stripe running along full 24m flanks
  for (const sx of [-1, 1]) {
    chassis.add(makeBox(0.14, 0.34, 21.80, matCrimson, sx * 5.14, 4.35, -0.40));
    // Side boarding ladders (iconic blueprint detail — 2 ladders per flank!)
    for (const lz of [3.2, -5.8]) {
      chassis.add(makeBox(0.14, 3.20, 0.08, matSteel, sx * 5.16, 2.95, lz - 0.24));
      chassis.add(makeBox(0.14, 3.20, 0.08, matSteel, sx * 5.16, 2.95, lz + 0.24));
      for (let ry = 1.65; ry <= 4.35; ry += 0.45) {
        chassis.add(makeBox(0.16, 0.06, 0.48, matSteel, sx * 5.16, ry, lz));
      }
    }
    // Armored triple-track side sponsons & fender skirts (housing 3 parallel tracks per side!)
    chassis.add(makeBox(2.95, 1.28, 24.40, matDark, sx * 3.65, 1.75, -0.10));
    chassis.add(makeBox(3.08, 0.16, 24.60, matHull, sx * 3.65, 2.42, -0.10));
    // 3 Parallel Continuous Heavy Track Bands per side (visual triple-track footprint!)
    for (const tOff of [-0.90, 0.0, 0.90]) {
      const tx = sx * 3.65 + tOff;
      // Bottom ground run + top return run + front/rear angled ramps
      chassis.add(makeBox(0.74, 0.18, 20.80, matTrack, tx, 0.16, -0.10));
      chassis.add(makeBox(0.74, 0.16, 22.80, matTrack, tx, 1.98, -0.10));
      chassis.add(makeBox(0.74, 0.18, 2.65, matTrack, tx, 1.02,  11.15, -0.68, 0, 0));
      chassis.add(makeBox(0.74, 0.18, 2.65, matTrack, tx, 1.02, -11.35,  0.68, 0, 0));
    }
    // Twin forward battleship headlights & stern taillights
    chassis.add(makeBox(0.42, 0.24, 0.14, sx < 0 ? matHeadlightL : matHeadlightR, sx * 3.65, 4.18, 12.65));
    chassis.add(makeBox(0.48, 0.24, 0.10, sx < 0 ? matTaillightL : matTaillightR, sx * 3.65, 3.85, -11.88));
  }

  // Forward armored bow casemate vision slits + twin hull-mounted 128mm bow/glacis ports
  chassis.add(makeBox(5.20, 0.34, 0.20, matDark, 0, 4.92, 9.52));
  chassis.add(makeBox(4.60, 0.16, 0.08, matOptic, 0, 4.92, 9.60));

  // Mid-deck twin U-Boat Marine Diesel louvered cooling bays (matching blueprint!)
  chassis.add(makeBox(4.40, 0.16, 8.80, matDeck, 0, 4.68, -4.40));
  for (const sx of [-1.05, 1.05]) {
    for (let gz = -1.6; gz >= -7.4; gz -= 1.15) {
      chassis.add(makeBox(1.55, 0.12, 0.85, matDark, sx, 4.76, gz));
      chassis.add(makeBox(1.45, 0.06, 0.12, matSteel, sx, 4.82, gz));
    }
  }
  // Stern exhaust manifold tubes & rear tow shackles
  for (let ex = -2.1; ex <= 2.15; ex += 1.4) {
    chassis.add(makeCyl(0.28, 0.32, 2.40, 10, matSteel, ex, 3.25, -11.95));
  }

  // 14 Giant Spinning Roadwheel Assemblies (7 per side)
  const roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 7; w++) {
      const wz = -9.60 + w * 3.20;
      const wg = new THREE.Group();
      wg.position.set(sx * 3.65, 0.96, wz);
      wg.userData.wheelR = 0.92;
      wg.add(makeCyl(0.90, 0.90, 2.68, 16, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.72, 0.72, 2.74, 14, matHull,  0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.28, 0.30, 2.84, 10, matDark,  0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // =========================================================================
  // 2. FORWARD SCHARNHORST-CLASS TWIN 280mm SK C/34 BATTLESHIP TURRET [LMB]
  // =========================================================================
  const tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 5.38, 3.60);
  chassis.add(tankTurretPivot);

  // Turret barbette collar + colossal sloped battleship turret house
  tankTurretPivot.add(makeCyl(3.95, 4.18, 0.48, 24, matDark, 0, 0.24, 0));
  tankTurretPivot.add(makeBox(6.85, 2.55, 8.80, matTurret, 0, 1.68, -0.35));
  tankTurretPivot.add(makeBox(6.10, 0.65, 7.60, matHull, 0, 3.12, -0.55)); // Sloped armored turret roof
  // Sloped frontal battleship glacis face + side armor cheeks
  tankTurretPivot.add(makeBox(6.40, 2.20, 1.45, matTurret, 0, 1.62, 4.25, -0.34, 0, 0));
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(makeBox(0.45, 2.35, 8.40, matHull, sx * 3.55, 1.62, -0.35, 0, 0, -sx * 0.16));
    tankTurretPivot.add(makeBox(0.12, 0.24, 7.80, matCrimson, sx * 3.82, 1.85, -0.35));
    // Battleship stereoscopic optical rangefinder "ears"
    tankTurretPivot.add(makeCyl(0.42, 0.46, 1.45, 12, matSteel, sx * 3.75, 2.45, 1.45, 0, 0, Math.PI * 0.5));
    tankTurretPivot.add(makeBox(0.24, 0.34, 0.24, matOptic, sx * 4.42, 2.45, 1.72));
    // Turret-side catwalk rails (matching blueprint!)
    tankTurretPivot.add(makeBox(0.08, 0.55, 7.20, matSteel, sx * 4.05, 0.72, -0.35));
  }
  // Commander's armored cupola & CITV mast on battleship turret roof
  tankTurretPivot.add(makeCyl(0.75, 0.85, 0.62, 14, matTurret, 1.65, 3.65, -0.85));
  tankTurretPivot.add(makeBox(0.68, 0.52, 0.68, matDark, -1.45, 3.65, -0.45));
  tankTurretPivot.add(makeBox(0.48, 0.22, 0.10, matOptic, -1.45, 3.68, -0.08));

  // Elevating Twin 280mm SK C/34 Naval Guns (L/54.5 — 11.8m barrels!)
  const tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 1.68, 4.45);
  tankTurretPivot.add(tankGunPitch);

  tankGunPitch.add(makeBox(4.80, 1.55, 1.25, matDark, 0, 0, 0.15)); // Heavy naval gun mantlet
  const tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  for (const sx of [-1.28, 1.28]) {
    // Armored naval blast bag & breech collar
    tankBarrelSlide.add(makeCyl(0.48, 0.54, 1.85, 14, matHull, sx, 0, 1.15, Math.PI * 0.5, 0, 0));
    // Colossal 280mm tapered battleship gun barrel
    tankBarrelSlide.add(makeCyl(0.26, 0.40, 10.60, 16, matMainBarrelHot, sx, 0, 6.85, Math.PI * 0.5, 0, 0));
    // Flanged muzzle ring
    tankBarrelSlide.add(makeCyl(0.32, 0.30, 0.45, 14, matSteel, sx, 0, 12.15, Math.PI * 0.5, 0, 0));
  }
  // Massive dual-barrel 280mm naval muzzle flash
  const tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 12.65);
  const matMFlash = new THREE.MeshBasicMaterial({ color: 0xffa62b, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const sx of [-1.28, 1.28]) {
    const fc = new THREE.Mesh(new THREE.ConeGeometry(1.65, 6.4, 9), matMFlash);
    fc.rotation.x = Math.PI * 0.5; fc.position.set(sx, 0, 2.8);
    tankMainFlash.add(fc);
  }
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  const tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.8, 7), matMFlash);
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0, 0, 6.8);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  // =========================================================================
  // 3. 2× REAR QUARTER PzKpfw VIII MAUS 128mm TURRETS (matching blueprint!)
  // =========================================================================
  const ratteRearTurrets = [];
  for (const sx of [-2.95, 2.95]) {
    const yawPiv = new THREE.Group();
    yawPiv.position.set(sx, 4.68, -9.45);
    yawPiv.rotation.y = Math.PI; // Default stern-facing watch!
    chassis.add(yawPiv);

    // Sculpted monolithic Maus turret shell + curved rounded front mantlet
    yawPiv.add(makeCyl(1.48, 1.56, 0.24, 16, matDark, 0, 0.12, 0));
    yawPiv.add(makeBox(2.45, 1.38, 3.45, matTurret, 0, 0.88, -0.15));
    yawPiv.add(makeCyl(0.68, 0.68, 2.38, 14, matHull, 0, 0.88, 1.58, 0, 0, Math.PI * 0.5)); // Iconic curved Maus face!
    yawPiv.add(makeBox(2.50, 0.14, 3.10, matCrimson, 0, 1.32, -0.15));

    const pitchPiv = new THREE.Group();
    pitchPiv.position.set(0, 0.88, 1.65);
    yawPiv.add(pitchPiv);
    // 128mm KwK 44 main barrel + coax 75mm barrel
    pitchPiv.add(makeCyl(0.11, 0.16, 4.65, 12, matSteel, 0, 0, 2.35, Math.PI * 0.5, 0, 0));
    pitchPiv.add(makeCyl(0.065, 0.085, 2.45, 10, matDark, 0.26, -0.06, 1.25, Math.PI * 0.5, 0, 0));

    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(pitchPiv, null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
      KK.mergeStaticGroup(yawPiv, new Set([pitchPiv]), { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    ratteRearTurrets.push({ yawPiv, pitchPiv });
  }

  // =========================================================================
  // 4. 4× MID-DECK AUTONOMOUS TWIN-37mm AUTO-FLAK AA TURRETS!
  // =========================================================================
  const ratteAaTurrets = [];
  for (const sx of [-3.35, 3.35]) {
    for (const az of [-2.45, -5.65]) {
      const yawPiv = new THREE.Group();
      yawPiv.position.set(sx, 4.68, az);
      chassis.add(yawPiv);

      yawPiv.add(makeCyl(1.05, 1.18, 0.42, 12, matDark, 0, 0.21, 0));
      yawPiv.add(makeBox(1.55, 0.78, 1.72, matTurret, 0, 0.76, -0.05));

      const pitchPiv = new THREE.Group();
      pitchPiv.position.set(0, 0.86, 0.65);
      yawPiv.add(pitchPiv);
      for (const bx of [-0.28, 0.28]) {
        pitchPiv.add(makeCyl(0.055, 0.075, 2.45, 8, matAutoBarrelHot, bx, 0, 1.22, Math.PI * 0.5, 0, 0));
      }
      if (KK.mergeStaticGroup) {
        KK.mergeStaticGroup(pitchPiv, null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
        KK.mergeStaticGroup(yawPiv, new Set([pitchPiv]), { castShadow: false, receiveShadow: true, noVcCollapse: true });
      }
      ratteAaTurrets.push({ yawPiv, pitchPiv });
    }
  }

  // Register shell mats for X-Ray [X]
  if (SDK && SDK.registerShellMats) {
    SDK.registerShellMats(chassis, [matHull, matTurret, matDeck, matDark, matSteel, matTrack, matCrimson, matOptic, matMainBarrelHot, matAutoBarrelHot]);
  }

  // Batch static hull, main turret, barrels, and roadwheels for locked 60 FPS!
  if (KK.mergeStaticGroup) {
    for (let i = 0; i < roadWheelsL.length; i++) KK.mergeStaticGroup(roadWheelsL[i], null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
    for (let i = 0; i < roadWheelsR.length; i++) KK.mergeStaticGroup(roadWheelsR[i], null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
    KK.mergeStaticGroup(tankBarrelSlide, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
    KK.mergeStaticGroup(tankGunPitch, new Set([tankBarrelSlide, tankMainFlash, tankCoaxFlash]), { castShadow: true, receiveShadow: true, noVcCollapse: true });
    KK.mergeStaticGroup(tankTurretPivot, new Set([tankGunPitch]), { castShadow: true, receiveShadow: true, noVcCollapse: true });
    const hullSkip = new Set([
      tankTurretPivot,
      ...roadWheelsL, ...roadWheelsR,
      ...ratteRearTurrets.map((t) => t.yawPiv),
      ...ratteAaTurrets.map((t) => t.yawPiv)
    ]);
    KK.mergeStaticGroup(chassis, hullSkip, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  }

  const trackSys = {
    sprockets: [], idlers: [], roadWheelsL, roadWheelsR, rollersL: [], rollersR: []
  };

  const cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash,
    trackSys, matMainBarrelHot, matAutoBarrelHot,
    ratteRearTurrets, ratteAaTurrets,
    plateText: "P1000-RT", hlY: 4.18, hlZ: 12.75, hlSpread: 3.65, roundHL: false
  });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("p1000_ratte", {
    arch: "military", style: "military_apc", rhd: false,
    beltY: 4.85, roofY: 5.85, seatZ: 6.50, yFloor: 3.85, cabW: 3.80, windZ: 9.40, windY: 4.92, windTilt: -0.15, special: "t72_periscope"
  });
}
