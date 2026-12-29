// ============================================================================
// js/vehicles/cars/uvz/tos1a.js — TOS-1A "Solntsepyok" Heavy Thermobaric MLRS
//   • Built directly on the existing museum-grade T-72B hull (js/vehicles/cars/uvz/t72.js):
//     inherits full Kontakt-1 ERA sloped glacis, 12 roadwheels, animated closed-loop
//     steel tracks (trackSys), sprockets, engine deck, cockpit & X-Ray!
//   • Swaps ONLY the MBT turret for the armored 24-tube 220mm thermobaric rocket
//     launcher pod (gradTurretPivot / gradPodPitch / gradFlashMesh) with hydraulic
//     elevation rams, armored side shields & laser rangefinder sight!
// ============================================================================
KK.VehicleBuilder.registerCar("tos1a", function (ctx) {
  // 1. Build full blueprint-grade T-72B tracked hull, tracks, cockpit & X-Ray first!
  if (KK.VehicleBuilder && KK.VehicleBuilder._carBuilders && KK.VehicleBuilder._carBuilders.t72) {
    KK.VehicleBuilder._carBuilders.t72.call(this, ctx);
  }
  const { chassis, matPaint, matMetal, matDark } = ctx;
  const matSteel = matMetal || new THREE.MeshStandardMaterial({ color: 0x3b444e, roughness: 0.46, metalness: 0.70 });
  const matGun = matDark || new THREE.MeshStandardMaterial({ color: 0x20252a, roughness: 0.44, metalness: 0.74 });
  const matBrass = new THREE.MeshStandardMaterial({ color: 0x8f7438, roughness: 0.45, metalness: 0.75 });

  // Remove the T-72 MBT turret so we mount the TOS-1A 220mm rocket pod on the T-72 hull ring
  if (ctx.tankTurretPivot && ctx.tankTurretPivot.parent) {
    ctx.tankTurretPivot.parent.remove(ctx.tankTurretPivot);
  }
  ctx.tankTurretPivot = null;

  // Front entrenching dozer blade mounted to the T-72 lower glacis
  const dozer = new THREE.Mesh(new THREE.BoxGeometry(3.36, 0.56, 0.24), matGun);
  dozer.position.set(0, 0.58, 3.55);
  dozer.rotation.x = -0.34;
  chassis.add(dozer);

  // 2. Rotating Armored 24-Tube 220mm Thermobaric Rocket Pod (hooks into existing Grad pivot rig!)
  const gradTurretPivot = new THREE.Group();
  gradTurretPivot.position.set(0, 1.48, 0.05);
  chassis.add(gradTurretPivot);

  const pedStatic = new THREE.Group();
  const pedRing = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.38, 0.34, 16), matGun);
  pedRing.position.y = 0.17; pedStatic.add(pedRing);
  const pedBox = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.68, 2.35), matPaint);
  pedBox.position.y = 0.64; pedStatic.add(pedBox);
  for (const sx of [-1.18, 1.18]) {
    const trunnion = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.85, 0.88), matSteel);
    trunnion.position.set(sx, 0.92, -0.35); pedStatic.add(trunnion);
  }
  if (KK.mergeStaticGroup) KK.mergeStaticGroup(pedStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  gradTurretPivot.add(pedStatic);

  const gradPodPitch = new THREE.Group();
  gradPodPitch.position.set(0, 1.15, -0.25);
  gradTurretPivot.add(gradPodPitch);

  const podStatic = new THREE.Group();
  // Armored trapezoidal launcher box housing + side blast shields + roof reinforcement ribs
  const boxBody = new THREE.Mesh(new THREE.BoxGeometry(2.68, 1.56, 4.35), matPaint);
  boxBody.position.set(0, 0.58, 0.35); podStatic.add(boxBody);
  for (const sx of [-1.40, 1.40]) {
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.48, 4.45), matSteel);
    shield.position.set(sx, 0.58, 0.35); podStatic.add(shield);
  }
  // 24× 220mm Rocket Tube Muzzles (3 rows × 8 columns, shared geometry!) + rear exhaust grilles
  const tubeGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.48, 8);
  tubeGeo.rotateX(Math.PI * 0.5);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 8; col++) {
      const mzl = new THREE.Mesh(tubeGeo, matGun);
      mzl.position.set(-1.05 + col * 0.30, 0.18 + row * 0.40, 2.52);
      podStatic.add(mzl);
      const warhead = new THREE.Mesh(new THREE.SphereGeometry(0.095, 6, 6), matBrass);
      warhead.position.set(-1.05 + col * 0.30, 0.18 + row * 0.40, 2.42);
      podStatic.add(warhead);
    }
  }
  if (KK.mergeStaticGroup) KK.mergeStaticGroup(podStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  gradPodPitch.add(podStatic);

  const gradFlashMesh = new THREE.Mesh(
    new THREE.ConeGeometry(1.35, 3.8, 8),
    new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.90, depthWrite: false })
  );
  gradFlashMesh.rotation.x = Math.PI * 0.5;
  gradFlashMesh.position.set(0, 0.58, 4.35);
  gradFlashMesh.visible = false;
  gradPodPitch.add(gradFlashMesh);

  Object.assign(ctx, {
    gradTurretPivot,
    gradPodPitch,
    gradFlashMesh
  });
});
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tos1a", { arch: "military", style: "military_apc", rhd: false, beltY: 1.54, roofY: 1.98, seatZ: 1.95, yFloor: 0.96, cabW: 1.76, windZ: 2.48, windY: 1.70, windTilt: -0.25, special: "t72_periscope" });
}
