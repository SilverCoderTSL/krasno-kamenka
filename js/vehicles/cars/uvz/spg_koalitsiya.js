// ============================================================================
// js/vehicles/cars/uvz/spg_koalitsiya.js — 2S35 "Koalitsiya-SV" 152mm Tracked SPG
//   • Built directly on the existing museum-grade T-72B hull (js/vehicles/cars/uvz/t72.js):
//     inherits full Kontakt-1 ERA sloped glacis, 12 roadwheels, animated closed-loop
//     steel tracks (trackSys), sprockets, engine deck, cockpit & X-Ray!
//   • Swaps ONLY the turret for the unmanned 2S35 152mm L/52 autoloader turret
//     with dual ballistic radar pods, RWS MG, bore evacuator, slotted muzzle brake
//     & twin animated rear hydraulic stabilizer spades ([V] Deploy)!
// ============================================================================
KK.VehicleBuilder.registerCar("spg_koalitsiya", function (ctx) {
  // 1. Build full blueprint-grade T-72B tracked hull, tracks, cockpit & X-Ray first!
  if (KK.VehicleBuilder && KK.VehicleBuilder._carBuilders && KK.VehicleBuilder._carBuilders.t72) {
    KK.VehicleBuilder._carBuilders.t72.call(this, ctx);
  }
  const { chassis, matPaint, matTrim, matMetal, matDark, matSteel: _ms } = ctx;
  const matSteel = _ms || matMetal || new THREE.MeshStandardMaterial({ color: 0x3b444e, roughness: 0.42, metalness: 0.74 });
  const matGun = matDark || new THREE.MeshStandardMaterial({ color: 0x22272b, roughness: 0.40, metalness: 0.78 });
  const matOptic = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  // Remove the T-72 MBT turret so we mount the 2S35 152mm SPG turret cleanly on the hull ring
  if (ctx.tankTurretPivot && ctx.tankTurretPivot.parent) {
    ctx.tankTurretPivot.parent.remove(ctx.tankTurretPivot);
  }

  // 2. Twin Rear Hydraulic Stabilizer Spades (animated when [V] Deployed for Indirect Fire!)
  const spgSpades = [];
  for (const sx of [-1.22, 1.22]) {
    const piv = new THREE.Group();
    piv.position.set(sx, 0.92, -3.48);
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, 0.45), matSteel);
    piv.add(bracket);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, 1.25), matSteel);
    arm.position.set(0, 0, -0.58);
    piv.add(arm);
    const hyd = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.95, 8), matGun);
    hyd.rotation.x = Math.PI * 0.32;
    hyd.position.set(0, 0.34, -0.35);
    piv.add(hyd);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.72, 0.18), matGun);
    blade.position.set(0, -0.22, -1.20);
    piv.add(blade);
    piv.rotation.x = -0.65; // Stowed up while driving; drops to +0.55 when spades deployed!
    chassis.add(piv);
    spgSpades.push(piv);
  }

  // 3. Detailed Unmanned 2S35 "Koalitsiya-SV" 152mm L/52 Artillery Turret
  const tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.46, -0.55);
  chassis.add(tankTurretPivot);

  const turStatic = new THREE.Group();
  const turRing = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.44, 0.24, 18), matGun);
  turRing.position.y = 0.12; turStatic.add(turRing);
  const turMain = new THREE.Mesh(new THREE.BoxGeometry(3.16, 1.38, 4.75), matPaint);
  turMain.position.set(0, 0.86, -0.45); turStatic.add(turMain);
  // Sloped frontal ballistic cheeks & rear bustle ammo cassette
  const turFront = new THREE.Mesh(new THREE.BoxGeometry(2.88, 1.08, 1.45), matPaint);
  turFront.position.set(0, 0.78, 2.15); turFront.rotation.x = 0.28; turStatic.add(turFront);
  const bustle = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.12, 1.15), matPaint);
  bustle.position.set(0, 0.98, -3.15); turStatic.add(bustle);

  // Dual Doppler Ballistic Radar Panels + Smoke Dischargers on turret cheeks
  for (const sx of [-1.26, 1.26]) {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.42), matTrim || matSteel);
    pod.position.set(sx, 1.32, 2.12); turStatic.add(pod);
    const face = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.06), matOptic);
    face.position.set(sx, 1.32, 2.34); turStatic.add(face);
    for (let s = 0; s < 3; s++) {
      const sm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.32, 6), matGun);
      sm.rotation.x = Math.PI * 0.32;
      sm.position.set(sx * 1.26, 1.05, 0.95 - s * 0.24);
      turStatic.add(sm);
    }
  }
  // Roof Remote Weapon Station (12.7mm Kord RWS) + Panoramic Commander Sight + Twin Whip Antennas
  const rws = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.94), matGun);
  rws.position.set(0.88, 1.80, 0.35); turStatic.add(rws);
  const rwsBar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.25, 6), matGun);
  rwsBar.rotation.x = Math.PI * 0.5; rwsBar.position.set(0.88, 1.84, 1.28); turStatic.add(rwsBar);
  const sight = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.42, 10), matSteel);
  sight.position.set(-0.82, 1.76, 0.65); turStatic.add(sight);
  for (const ax of [-1.32, 1.32]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.028, 2.35, 5), matGun);
    ant.position.set(ax, 2.65, -2.15); turStatic.add(ant);
  }
  if (KK.mergeStaticGroup) KK.mergeStaticGroup(turStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  tankTurretPivot.add(turStatic);

  // Elevating 152mm 2A88 L/52 Howitzer Barrel + Recoil Cradle + Slotted Muzzle Brake
  const tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.92, 2.25);
  tankTurretPivot.add(tankGunPitch);

  const tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);

  const mantlet = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.82, 1.22), matGun);
  tankBarrelSlide.add(mantlet);
  const cradle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 2.4, 10), matPaint);
  cradle.rotation.x = Math.PI * 0.5; cradle.position.set(0, -0.22, 1.45); tankBarrelSlide.add(cradle);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.165, 8.0, 12), matGun);
  barrel.rotation.x = Math.PI * 0.5; barrel.position.z = 4.25; tankBarrelSlide.add(barrel);
  const boreEvac = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 1.32, 12), matPaint);
  boreEvac.rotation.x = Math.PI * 0.5; boreEvac.position.z = 3.35; tankBarrelSlide.add(boreEvac);
  const brake = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.98), matSteel);
  brake.position.z = 8.40; tankBarrelSlide.add(brake);

  const tankMainFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.92, 3.4, 8),
    new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.9, depthWrite: false })
  );
  tankMainFlash.rotation.x = Math.PI * 0.5;
  tankMainFlash.position.z = 10.1;
  tankMainFlash.visible = false;
  tankBarrelSlide.add(tankMainFlash);

  Object.assign(ctx, {
    tankTurretPivot,
    tankGunPitch,
    tankBarrelSlide,
    tankMainFlash,
    spgSpades
  });
});
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("spg_koalitsiya", { arch: "military", style: "military_apc", rhd: false, beltY: 1.54, roofY: 1.98, seatZ: 1.95, yFloor: 0.96, cabW: 1.76, windZ: 2.48, windY: 1.70, windTilt: -0.25, special: "t72_periscope" });
}
