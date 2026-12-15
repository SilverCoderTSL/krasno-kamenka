// ============================================================================
// js/vehicles/cars/bowline/bowline_malibay.js
// 2018 Bowline Malibay 2.0T Premier Sport Sedan
// ============================================================================
(function() {
  KK.VehicleBuilder.registerCar("bowline_malibay", function(ctx) {
    const {
      vehicleId, isLocal, spec, chassis, hoodPivot,
      matPaint, matMetal, matChrome, matGlass,
      matHeadlightL, matHeadlightR, matTaillightL, matTaillightR, matReverse
    } = ctx;

    const W = spec.bodyWidth || 1.86;
    const L = spec.bodyLen || 4.92;
    const halfL = L * 0.5;
    const halfW = W * 0.5;
    const lowerY = 0.63;
    const lowerH = 0.54;
    const hoodLen = 1.40;
    const hoodZ = 1.56;
    const cabH = 0.48;
    const cabLen = 2.04;
    const cabZ = -0.06;

    const matDark = new THREE.MeshStandardMaterial({ color: 0x131720, roughness: 0.70, metalness: 0.24 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xd4a017, roughness: 0.24, metalness: 0.72 });

    // 1. Sculpted Lower Body Shell
    const body = new THREE.Mesh(new THREE.BoxGeometry(W * 0.96, lowerH, L * 0.96), matPaint);
    body.position.set(0, lowerY, 0);
    body.castShadow = true; body.receiveShadow = true;
    chassis.add(body);

    for (const sx of [-1, 1]) {
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, L * 0.62), matDark);
      sill.position.set(sx * (halfW * 0.97), lowerY - lowerH * 0.42, 0);
      chassis.add(sill);
    }
    const fBump = new THREE.Mesh(new THREE.BoxGeometry(W * 0.98, lowerH * 0.46, 0.22), matDark);
    fBump.position.set(0, lowerY - lowerH * 0.24, halfL - 0.04);
    chassis.add(fBump);
    const rBump = new THREE.Mesh(new THREE.BoxGeometry(W * 0.98, lowerH * 0.44, 0.22), matDark);
    rBump.position.set(0, lowerY - lowerH * 0.24, -halfL + 0.04);
    chassis.add(rBump);

    // 2. Hood Panel (attached to hoodPivot)
    const hood = new THREE.Mesh(new THREE.BoxGeometry(W * 0.90, 0.08, hoodLen), matPaint);
    hood.position.set(0, lowerY + lowerH * 0.48, hoodZ);
    hood.rotation.x = 0.04;
    hood.castShadow = true;
    hoodPivot.add(hood);

    // 3. Sleek Mid-Size Sedan Greenhouse
    const cab = new THREE.Mesh(new THREE.BoxGeometry(W * 0.82, cabH, cabLen), matPaint);
    cab.position.set(0, lowerY + lowerH * 0.5 + cabH * 0.40, cabZ);
    cab.castShadow = true;
    chassis.add(cab);

    const glassBand = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, cabH * 0.64, cabLen * 0.86), matGlass);
    glassBand.position.set(0, lowerY + lowerH * 0.5 + cabH * 0.40, cabZ);
    chassis.add(glassBand);

    const fWind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.78, 0.06, 0.86), matGlass);
    fWind.position.set(0, lowerY + lowerH * 0.5 + cabH * 0.42, cabZ + cabLen * 0.5 + 0.22);
    fWind.rotation.x = 0.64;
    chassis.add(fWind);

    const rWind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.78, 0.06, 0.82), matGlass);
    rWind.position.set(0, lowerY + lowerH * 0.5 + cabH * 0.40, cabZ - cabLen * 0.5 - 0.22);
    rWind.rotation.x = -0.56;
    chassis.add(rWind);

    // 4. Bowline Signature Split Grille + Gold Bowtie Emblem
    const grille = new THREE.Mesh(new THREE.BoxGeometry(W * 0.62, lowerH * 0.42, 0.08), matDark);
    grille.position.set(0, lowerY + lowerH * 0.08, halfL - 0.04);
    chassis.add(grille);

    const splitBar = new THREE.Mesh(new THREE.BoxGeometry(W * 0.64, 0.065, 0.09), matPaint);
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
      plateText: "MALI-20T",
      hlY,
      hlZ,
      hlSpread,
      roundHL: false
    });
  });

  if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
    KK.CockpitBuilder.registerConfig("bowline_malibay", {
      arch: "sedan", style: "modern_lux", rhd: false,
      beltY: 0.90, roofY: 1.38, seatZ: -0.04, yFloor: 0.42, cabW: 1.48,
      windZ: 0.82, windY: 1.14, windTilt: -0.76, dashDrop: 0.06, dashBack: 0.05
    });
  }
})();
