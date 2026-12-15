// ============================================================================
// js/vehicles/cars/bowline/bowline_silvano1500.js
// 2019 Bowline Silvano 1500 4x4 Small-Block Pickup
// ============================================================================
(function() {
  KK.VehicleBuilder.registerCar("bowline_silvano1500", function(ctx) {
    const {
      vehicleId, isLocal, spec, chassis, hoodPivot,
      matPaint, matMetal, matChrome, matGlass,
      matHeadlightL, matHeadlightR, matTaillightL, matTaillightR, matReverse
    } = ctx;

    const W = spec.bodyWidth || 2.06;
    const L = spec.bodyLen || 5.88;
    const halfL = L * 0.5;
    const halfW = W * 0.5;
    const lowerY = 0.86;
    const lowerH = 0.68;
    const hoodLen = 1.54;
    const hoodZ = 2.02;
    const cabH = 0.72;
    const cabLen = 2.05;
    const cabZ = 0.22;
    const bedLen = 1.98;
    const bedZ = -1.82;

    const matDark = new THREE.MeshStandardMaterial({ color: 0x131720, roughness: 0.70, metalness: 0.24 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xd4a017, roughness: 0.24, metalness: 0.72 });

    // 1. Sculpted Lower Body Shell & Chrome Bumpers
    const body = new THREE.Mesh(new THREE.BoxGeometry(W * 0.96, lowerH, L * 0.96), matPaint);
    body.position.set(0, lowerY, 0);
    body.castShadow = true; body.receiveShadow = true;
    chassis.add(body);

    for (const sx of [-1, 1]) {
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, L * 0.62), matDark);
      sill.position.set(sx * (halfW * 0.97), lowerY - lowerH * 0.42, 0);
      chassis.add(sill);
    }
    const fBump = new THREE.Mesh(new THREE.BoxGeometry(W * 0.98, lowerH * 0.46, 0.22), matChrome);
    fBump.position.set(0, lowerY - lowerH * 0.24, halfL - 0.04);
    chassis.add(fBump);
    const rBump = new THREE.Mesh(new THREE.BoxGeometry(W * 0.98, lowerH * 0.44, 0.22), matChrome);
    rBump.position.set(0, lowerY - lowerH * 0.24, -halfL + 0.04);
    chassis.add(rBump);

    // 2. Hood Panel (attached to hoodPivot)
    const hood = new THREE.Mesh(new THREE.BoxGeometry(W * 0.90, 0.08, hoodLen), matPaint);
    hood.position.set(0, lowerY + lowerH * 0.48, hoodZ);
    hood.rotation.x = 0.02;
    hood.castShadow = true;
    hoodPivot.add(hood);

    // 3. Crew Cab + Open Steel Pickup Bed
    const cab = new THREE.Mesh(new THREE.BoxGeometry(W * 0.90, cabH, cabLen), matPaint);
    cab.position.set(0, lowerY + lowerH * 0.5 + cabH * 0.46, cabZ);
    cab.castShadow = true;
    chassis.add(cab);

    const fGlass = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, cabH * 0.72, 0.06), matGlass);
    fGlass.position.set(0, lowerY + lowerH * 0.5 + cabH * 0.46, cabZ + cabLen * 0.5 + 0.02);
    fGlass.rotation.x = -0.30;
    chassis.add(fGlass);

    const sGlass = new THREE.Mesh(new THREE.BoxGeometry(W * 0.92, cabH * 0.62, cabLen * 0.78), matGlass);
    sGlass.position.set(0, lowerY + lowerH * 0.5 + cabH * 0.50, cabZ);
    chassis.add(sGlass);

    const bedY = lowerY + lowerH * 0.48;
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(W * 0.88, 0.08, bedLen), matDark);
    bedFloor.position.set(0, bedY - 0.14, bedZ);
    chassis.add(bedFloor);

    for (const sx of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, bedLen), matPaint);
      rail.position.set(sx * (halfW * 0.90), bedY + 0.08, bedZ);
      chassis.add(rail);
    }
    const tailgate = new THREE.Mesh(new THREE.BoxGeometry(W * 0.94, 0.50, 0.11), matPaint);
    tailgate.position.set(0, bedY + 0.08, bedZ - bedLen * 0.5 + 0.05);
    chassis.add(tailgate);

    // 4. Bowline Signature Chrome Split Grille + Gold Bowtie Emblem
    const grille = new THREE.Mesh(new THREE.BoxGeometry(W * 0.62, lowerH * 0.42, 0.08), matDark);
    grille.position.set(0, lowerY + lowerH * 0.08, halfL - 0.04);
    chassis.add(grille);

    const splitBar = new THREE.Mesh(new THREE.BoxGeometry(W * 0.64, 0.065, 0.09), matChrome);
    splitBar.position.set(0, lowerY + lowerH * 0.08, halfL - 0.02);
    chassis.add(splitBar);

    const bowH = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.04), matGold);
    bowH.position.set(0, lowerY + lowerH * 0.08, halfL + 0.02);
    chassis.add(bowH);
    const bowV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.042), matGold);
    bowV.position.set(0, lowerY + lowerH * 0.08, halfL + 0.02);
    chassis.add(bowV);

    // 5. Headlights & Taillights
    const hlY = lowerY + lowerH * 0.13;
    const hlZ = halfL - 0.02;
    const hlSpread = halfW * 0.74;
    for (const sx of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.06), sx < 0 ? matHeadlightL : matHeadlightR);
      hl.position.set(sx * hlSpread, hlY, hlZ);
      chassis.add(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.15, 0.05), sx < 0 ? matTaillightL : matTaillightR);
      tl.position.set(sx * (halfW * 0.72), lowerY + lowerH * 0.14, -halfL + 0.02);
      chassis.add(tl);

      const rev = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.04), matReverse);
      rev.position.set(sx * (halfW * 0.36), lowerY - lowerH * 0.02, -halfL + 0.02);
      chassis.add(rev);
    }

    // 6. Dual Exhaust Tips
    for (const sx of [-1, 1]) {
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 10), matChrome);
      tip.rotation.x = Math.PI * 0.5;
      tip.position.set(sx * (halfW * 0.64), lowerY - lowerH * 0.38, -halfL - 0.02);
      chassis.add(tip);
    }

    const cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
    if (this._addWheelWellLiners) this._addWheelWellLiners(chassis, spec, matMetal, 0.25, 0.72);

    Object.assign(ctx, {
      cockpit,
      plateText: "SILV-62",
      hlY,
      hlZ,
      hlSpread,
      roundHL: false
    });
  });

  if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
    KK.CockpitBuilder.registerConfig("bowline_silvano1500", {
      arch: "pickup", style: "truck_mod", rhd: false,
      beltY: 1.18, roofY: 1.84, seatZ: 0.18, yFloor: 0.66, cabW: 1.68,
      windZ: 1.18, windY: 1.50, windTilt: -0.58, dashDrop: 0.06, dashBack: 0.05
    });
  }
})();
