// ============================================================================
// js/vehicles/cars/valford/valford_tauron.js
// 2018 Valford Tauron SHO AWD Twin-Turbo Sleeper Sedan
// ============================================================================
(function() {
  KK.VehicleBuilder.registerCar("valford_tauron", function(ctx) {
    const {
      vehicleId, isLocal, spec, chassis, hoodPivot,
      matPaint, matMetal, matChrome, matGlass,
      matHeadlightL, matHeadlightR, matTaillightL, matTaillightR, matReverse
    } = ctx;

    const W = spec.bodyWidth || 1.94;
    const L = spec.bodyLen || 5.15;
    const halfL = L * 0.5;
    const halfW = W * 0.5;
    const lowerY = 0.66;
    const lowerH = 0.58;
    const hoodLen = 1.46;
    const hoodZ = 1.66;
    const cabH = 0.52;
    const cabLen = 2.15;
    const cabZ = -0.05;

    const matDark = new THREE.MeshStandardMaterial({ color: 0x151921, roughness: 0.72, metalness: 0.22 });
    const matOval = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.25, metalness: 0.55 });

    // 1. Lower Tub & Rocker Panels
    const body = new THREE.Mesh(new THREE.BoxGeometry(W * 0.96, lowerH, L * 0.96), matPaint);
    body.position.set(0, lowerY, 0);
    body.castShadow = true; body.receiveShadow = true;
    chassis.add(body);

    for (const sx of [-1, 1]) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, L * 0.62), matDark);
      skirt.position.set(sx * (halfW * 0.97), lowerY - lowerH * 0.42, 0);
      chassis.add(skirt);
    }
    const fBump = new THREE.Mesh(new THREE.BoxGeometry(W * 0.98, lowerH * 0.46, 0.22), matDark);
    fBump.position.set(0, lowerY - lowerH * 0.24, halfL - 0.04);
    chassis.add(fBump);
    const rBump = new THREE.Mesh(new THREE.BoxGeometry(W * 0.98, lowerH * 0.44, 0.22), matDark);
    rBump.position.set(0, lowerY - lowerH * 0.24, -halfL + 0.04);
    chassis.add(rBump);

    // 2. Hood Panel (attached to hoodPivot for X-ray / open hood compatibility)
    const hood = new THREE.Mesh(new THREE.BoxGeometry(W * 0.90, 0.08, hoodLen), matPaint);
    hood.position.set(0, lowerY + lowerH * 0.48, hoodZ);
    hood.rotation.x = 0.04;
    hood.castShadow = true;
    hoodPivot.add(hood);

    // 3. Full-Size Sedan Greenhouse + SHO Lip Spoiler
    const cab = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, cabH, cabLen), matPaint);
    cab.position.set(0, lowerY + lowerH * 0.5 + cabH * 0.42, cabZ);
    cab.castShadow = true;
    chassis.add(cab);

    const glassBand = new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, cabH * 0.66, cabLen * 0.86), matGlass);
    glassBand.position.set(0, lowerY + lowerH * 0.5 + cabH * 0.42, cabZ);
    chassis.add(glassBand);

    const fWind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.80, 0.06, 0.85), matGlass);
    fWind.position.set(0, lowerY + lowerH * 0.5 + cabH * 0.44, cabZ + cabLen * 0.5 + 0.22);
    fWind.rotation.x = 0.62;
    chassis.add(fWind);

    const rWind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.80, 0.06, 0.78), matGlass);
    rWind.position.set(0, lowerY + lowerH * 0.5 + cabH * 0.42, cabZ - cabLen * 0.5 - 0.24);
    rWind.rotation.x = -0.58;
    chassis.add(rWind);

    const sp = new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, 0.07, 0.24), matDark);
    sp.position.set(0, lowerY + lowerH * 0.54, -halfL + 0.16);
    sp.rotation.x = 0.18;
    chassis.add(sp);

    // 4. Valford Signature Front Grille + Blue Oval Emblem
    const grille = new THREE.Mesh(new THREE.BoxGeometry(W * 0.54, lowerH * 0.44, 0.08), matDark);
    grille.position.set(0, lowerY + lowerH * 0.08, halfL - 0.04);
    chassis.add(grille);

    const oval = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 14), matOval);
    oval.rotation.x = Math.PI * 0.5;
    oval.scale.set(1.55, 1.0, 0.78);
    oval.position.set(0, lowerY + lowerH * 0.08, halfL + 0.01);
    chassis.add(oval);

    // 5. Headlights & Taillights
    const hlY = lowerY + lowerH * 0.12;
    const hlZ = halfL - 0.02;
    const hlSpread = halfW * 0.72;
    for (const sx of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.06), sx < 0 ? matHeadlightL : matHeadlightR);
      hl.position.set(sx * hlSpread, hlY, hlZ);
      chassis.add(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.05), sx < 0 ? matTaillightL : matTaillightR);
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
      tip.position.set(sx * (halfW * 0.62), lowerY - lowerH * 0.38, -halfL - 0.02);
      chassis.add(tip);
    }

    const cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
    if (this._addWheelWellLiners) this._addWheelWellLiners(chassis, spec, matMetal, 0.25, 0.72);

    Object.assign(ctx, {
      cockpit,
      plateText: "SHO-AWD",
      hlY,
      hlZ,
      hlSpread,
      roundHL: false
    });
  });

  if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
    KK.CockpitBuilder.registerConfig("valford_tauron", {
      arch: "sedan", style: "modern_lux", rhd: false,
      beltY: 0.94, roofY: 1.44, seatZ: -0.04, yFloor: 0.44, cabW: 1.54,
      windZ: 0.86, windY: 1.18, windTilt: -0.74, dashDrop: 0.06, dashBack: 0.05
    });
  }
})();
