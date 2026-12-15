// ============================================================================
// js/vehicles/cars/valford/valford_lineup.js
// Valford Motor Co. Starter Lineup: Stallion GT (Coupe), V-150 (4x4 Pickup), Tauron SHO (AWD Sedan)
// Clean modular geometry ready for future high-detail passes!
// ============================================================================
(function() {
  function buildValfordShell(ctx, cfg) {
    const {
      vehicleId, isLocal, spec, chassis, hoodPivot,
      matPaint, matTrim, matMetal, matChrome, matGlass,
      matHeadlightL, matHeadlightR, matTaillightL, matTaillightR, matReverse
    } = ctx;

    const W = spec.bodyWidth || 1.90;
    const L = spec.bodyLen || 4.80;
    const halfL = L * 0.5;
    const halfW = W * 0.5;
    const matDark = new THREE.MeshStandardMaterial({ color: 0x151921, roughness: 0.72, metalness: 0.22 });
    const matOval = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.25, metalness: 0.55 });

    // 1. Lower Tub & Rocker Panels
    const lowerY = cfg.lowerY;
    const lowerH = cfg.lowerH;
    const body = new THREE.Mesh(new THREE.BoxGeometry(W * 0.96, lowerH, L * 0.96), matPaint);
    body.position.set(0, lowerY, 0);
    body.castShadow = true; body.receiveShadow = true;
    chassis.add(body);

    // Side rocker trim + front/rear bumpers
    for (const sx of [-1, 1]) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, L * 0.62), matDark);
      skirt.position.set(sx * (halfW * 0.97), lowerY - lowerH * 0.42, 0);
      chassis.add(skirt);
    }
    const fBump = new THREE.Mesh(new THREE.BoxGeometry(W * 0.98, lowerH * 0.46, 0.22), cfg.chromeBumper ? matChrome : matDark);
    fBump.position.set(0, lowerY - lowerH * 0.24, halfL - 0.04);
    chassis.add(fBump);
    const rBump = new THREE.Mesh(new THREE.BoxGeometry(W * 0.98, lowerH * 0.44, 0.22), cfg.chromeBumper ? matChrome : matDark);
    rBump.position.set(0, lowerY - lowerH * 0.24, -halfL + 0.04);
    chassis.add(rBump);

    // 2. Hood Panel (attached to hoodPivot for X-ray / open hood compatibility)
    const hood = new THREE.Mesh(new THREE.BoxGeometry(W * 0.90, 0.08, cfg.hoodLen), matPaint);
    hood.position.set(0, lowerY + lowerH * 0.48, cfg.hoodZ);
    hood.rotation.x = cfg.hoodSlope || 0.04;
    hood.castShadow = true;
    hoodPivot.add(hood);

    // 3. Cabin / Greenhouse (Sedan, Fastback Coupe, or Crew-Cab Pickup)
    if (cfg.kind === "pickup") {
      // Crew Cab
      const cab = new THREE.Mesh(new THREE.BoxGeometry(W * 0.90, cfg.cabH, cfg.cabLen), matPaint);
      cab.position.set(0, lowerY + lowerH * 0.5 + cfg.cabH * 0.46, cfg.cabZ);
      cab.castShadow = true;
      chassis.add(cab);
      // Windshield + Rear Cab Glass + Side Glass
      const fGlass = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, cfg.cabH * 0.72, 0.06), matGlass);
      fGlass.position.set(0, lowerY + lowerH * 0.5 + cfg.cabH * 0.46, cfg.cabZ + cfg.cabLen * 0.5 + 0.02);
      fGlass.rotation.x = -0.32;
      chassis.add(fGlass);
      const sGlass = new THREE.Mesh(new THREE.BoxGeometry(W * 0.92, cfg.cabH * 0.62, cfg.cabLen * 0.78), matGlass);
      sGlass.position.set(0, lowerY + lowerH * 0.5 + cfg.cabH * 0.50, cfg.cabZ);
      chassis.add(sGlass);
      // Open Pickup Bed Walls + Floor + Tailgate
      const bedY = lowerY + lowerH * 0.48;
      const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(W * 0.88, 0.08, cfg.bedLen), matDark);
      bedFloor.position.set(0, bedY - 0.14, cfg.bedZ);
      chassis.add(bedFloor);
      for (const sx of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, cfg.bedLen), matPaint);
        rail.position.set(sx * (halfW * 0.90), bedY + 0.08, cfg.bedZ);
        chassis.add(rail);
      }
      const tailgate = new THREE.Mesh(new THREE.BoxGeometry(W * 0.94, 0.50, 0.11), matPaint);
      tailgate.position.set(0, bedY + 0.08, cfg.bedZ - cfg.bedLen * 0.5 + 0.05);
      chassis.add(tailgate);
    } else {
      // Coupe or Sedan Greenhouse
      const cab = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, cfg.cabH, cfg.cabLen), matPaint);
      cab.position.set(0, lowerY + lowerH * 0.5 + cfg.cabH * 0.42, cfg.cabZ);
      cab.castShadow = true;
      chassis.add(cab);
      const glassBand = new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, cfg.cabH * 0.66, cfg.cabLen * 0.86), matGlass);
      glassBand.position.set(0, lowerY + lowerH * 0.5 + cfg.cabH * 0.42, cfg.cabZ);
      chassis.add(glassBand);
      // Sloped windshield & fastback rear glass
      const fWind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.80, 0.06, 0.85), matGlass);
      fWind.position.set(0, lowerY + lowerH * 0.5 + cfg.cabH * 0.44, cfg.cabZ + cfg.cabLen * 0.5 + 0.22);
      fWind.rotation.x = 0.62;
      chassis.add(fWind);
      const rWind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.80, 0.06, cfg.kind === "coupe" ? 1.05 : 0.78), matGlass);
      rWind.position.set(0, lowerY + lowerH * 0.5 + cfg.cabH * 0.42, cfg.cabZ - cfg.cabLen * 0.5 - 0.24);
      rWind.rotation.x = cfg.kind === "coupe" ? -0.44 : -0.58;
      chassis.add(rWind);
      // Sport ducktail / lip spoiler on coupe & SHO sedan
      if (cfg.spoiler) {
        const sp = new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, 0.07, 0.24), matDark);
        sp.position.set(0, lowerY + lowerH * 0.54, -halfL + 0.16);
        sp.rotation.x = 0.18;
        chassis.add(sp);
      }
    }

    // 4. Valford Signature Front Grille + Blue Oval Emblem
    const grille = new THREE.Mesh(new THREE.BoxGeometry(W * 0.54, lowerH * 0.44, 0.08), matDark);
    grille.position.set(0, lowerY + lowerH * 0.08, halfL - 0.04);
    chassis.add(grille);
    const oval = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 14), matOval);
    oval.rotation.x = Math.PI * 0.5;
    oval.scale.set(1.55, 1.0, 0.78);
    oval.position.set(0, lowerY + lowerH * 0.08, halfL + 0.01);
    chassis.add(oval);

    // 5. Headlights & Signature Taillights (Triple-Bar on Stallion GT, C-Clamp on V-150)
    const hlY = lowerY + lowerH * 0.12;
    const hlZ = halfL - 0.02;
    const hlSpread = halfW * 0.72;
    for (const sx of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.06), sx < 0 ? matHeadlightL : matHeadlightR);
      hl.position.set(sx * hlSpread, hlY, hlZ);
      chassis.add(hl);

      if (cfg.tripleTail) {
        // Iconic Stallion GT Triple-Bar Taillights!
        for (let b = -1; b <= 1; b++) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.20, 0.05), sx < 0 ? matTaillightL : matTaillightR);
          bar.position.set(sx * (halfW * 0.64 + b * 0.10), lowerY + lowerH * 0.14, -halfL + 0.02);
          chassis.add(bar);
        }
      } else {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.05), sx < 0 ? matTaillightL : matTaillightR);
        tl.position.set(sx * (halfW * 0.72), lowerY + lowerH * 0.14, -halfL + 0.02);
        chassis.add(tl);
      }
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
      plateText: cfg.plateText,
      hlY,
      hlZ,
      hlSpread,
      roundHL: false
    });
  }

  KK.VehicleBuilder.registerCar("stallion_gt", function(ctx) {
    buildValfordShell.call(this, ctx, {
      kind: "coupe", plateText: "STAL-50", lowerY: 0.62, lowerH: 0.56,
      hoodLen: 1.58, hoodZ: 1.38, hoodSlope: 0.05,
      cabH: 0.44, cabLen: 1.68, cabZ: -0.22,
      spoiler: true, tripleTail: true, chromeBumper: false
    });
  });

  KK.VehicleBuilder.registerCar("valford_v150", function(ctx) {
    buildValfordShell.call(this, ctx, {
      kind: "pickup", plateText: "V150-4X4", lowerY: 0.86, lowerH: 0.68,
      hoodLen: 1.52, hoodZ: 2.02, hoodSlope: 0.02,
      cabH: 0.72, cabLen: 2.05, cabZ: 0.22,
      bedLen: 1.98, bedZ: -1.82,
      spoiler: false, tripleTail: false, chromeBumper: true
    });
  });

  KK.VehicleBuilder.registerCar("valford_tauron", function(ctx) {
    buildValfordShell.call(this, ctx, {
      kind: "sedan", plateText: "SHO-AWD", lowerY: 0.66, lowerH: 0.58,
      hoodLen: 1.46, hoodZ: 1.66, hoodSlope: 0.04,
      cabH: 0.52, cabLen: 2.15, cabZ: -0.05,
      spoiler: true, tripleTail: false, chromeBumper: false
    });
  });

  if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
    KK.CockpitBuilder.registerConfig("stallion_gt",    { arch: "sport",  style: "jdm_sport",  rhd: false, beltY: 0.88, roofY: 1.30, seatZ: -0.18, yFloor: 0.40, cabW: 1.48, windZ: 0.62, windY: 1.08, windTilt: -0.82, dashDrop: 0.06, dashBack: 0.05 });
    KK.CockpitBuilder.registerConfig("valford_v150",   { arch: "pickup", style: "truck_mod",  rhd: false, beltY: 1.18, roofY: 1.84, seatZ:  0.18, yFloor: 0.66, cabW: 1.66, windZ: 1.18, windY: 1.50, windTilt: -0.58, dashDrop: 0.06, dashBack: 0.05 });
    KK.CockpitBuilder.registerConfig("valford_tauron", { arch: "sedan",  style: "modern_lux", rhd: false, beltY: 0.94, roofY: 1.44, seatZ: -0.04, yFloor: 0.44, cabW: 1.54, windZ: 0.86, windY: 1.18, windTilt: -0.74, dashDrop: 0.06, dashBack: 0.05 });
  }
})();
