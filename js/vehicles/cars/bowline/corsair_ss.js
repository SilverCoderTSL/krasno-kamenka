// ============================================================================
// js/vehicles/cars/bowline/corsair_ss.js
// 2019 Bowline Corsair SS (6.2L V8 Muscle Coupe)
// ============================================================================
(function() {
  KK.VehicleBuilder.registerCar("corsair_ss", function(ctx) {
    const {
      vehicleId, isLocal, spec, chassis, hoodPivot,
      matPaint, matMetal, matChrome, matGlass,
      matHeadlightL, matHeadlightR, matTaillightL, matTaillightR, matReverse
    } = ctx;

    const W = spec.bodyWidth || 1.90;
    const L = spec.bodyLen || 4.78;
    const halfL = L * 0.5;
    const halfW = W * 0.5;
    const lowerY = 0.60;
    const lowerH = 0.54;
    const hoodLen = 1.56;
    const hoodZ = 1.40;
    const cabH = 0.40;
    const cabLen = 1.62;
    const cabZ = -0.22;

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

    // 2. Power-Dome Hood Panel (attached to hoodPivot)
    const hood = new THREE.Mesh(new THREE.BoxGeometry(W * 0.90, 0.08, hoodLen), matPaint);
    hood.position.set(0, lowerY + lowerH * 0.48, hoodZ);
    hood.rotation.x = 0.04;
    hood.castShadow = true;
    hoodPivot.add(hood);

    const bulge = new THREE.Mesh(new THREE.BoxGeometry(W * 0.34, 0.07, hoodLen * 0.68), matDark);
    bulge.position.set(0, lowerY + lowerH * 0.53, hoodZ + 0.06);
    hoodPivot.add(bulge);

    // 3. Muscle Coupe Greenhouse + Rear Pedestal Wing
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

    const rWind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.78, 0.06, 0.96), matGlass);
    rWind.position.set(0, lowerY + lowerH * 0.5 + cabH * 0.40, cabZ - cabLen * 0.5 - 0.22);
    rWind.rotation.x = -0.48;
    chassis.add(rWind);

    const wing = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, 0.06, 0.22), matPaint);
    wing.position.set(0, lowerY + lowerH * 0.62, -halfL + 0.16);
    chassis.add(wing);
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.14), matDark);
      post.position.set(sx * 0.46, lowerY + lowerH * 0.54, -halfL + 0.16);
      chassis.add(post);
    }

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

    // 5. Headlights & Iconic Corsair SS Twin-Pod Taillights
    const hlY = lowerY + lowerH * 0.13;
    const hlZ = halfL - 0.02;
    const hlSpread = halfW * 0.74;
    for (const sx of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.06), sx < 0 ? matHeadlightL : matHeadlightR);
      hl.position.set(sx * hlSpread, hlY, hlZ);
      chassis.add(hl);

      for (const off of [-0.11, 0.11]) {
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.05), sx < 0 ? matTaillightL : matTaillightR);
        pod.position.set(sx * (halfW * 0.68) + off, lowerY + lowerH * 0.15, -halfL + 0.02);
        chassis.add(pod);
      }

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
      plateText: "CORS-62",
      hlY,
      hlZ,
      hlSpread,
      roundHL: false
    });
  });

  if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
    KK.CockpitBuilder.registerConfig("corsair_ss", {
      arch: "sport", style: "jdm_sport", rhd: false,
      beltY: 0.86, roofY: 1.26, seatZ: -0.18, yFloor: 0.39, cabW: 1.46,
      windZ: 0.62, windY: 1.06, windTilt: -0.84, dashDrop: 0.06, dashBack: 0.05
    });
  }
})();
