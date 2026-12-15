// ============================================================================
// js/vehicles/cars/bowline/bowline_lineup.js
// Bowline Motors Starter Lineup: Corsair SS (Coupe), Silvano 1500 (4x4 Pickup), Malibay 2.0T (Sedan)
// Clean modular geometry ready for future high-detail passes!
// ============================================================================
(function() {
  function buildBowlineShell(ctx, cfg) {
    const {
      vehicleId, isLocal, spec, chassis, hoodPivot,
      matPaint, matMetal, matChrome, matGlass,
      matHeadlightL, matHeadlightR, matTaillightL, matTaillightR, matReverse
    } = ctx;

    const W = spec.bodyWidth || 1.90;
    const L = spec.bodyLen || 4.80;
    const halfL = L * 0.5;
    const halfW = W * 0.5;
    const matDark = new THREE.MeshStandardMaterial({ color: 0x131720, roughness: 0.70, metalness: 0.24 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xd4a017, roughness: 0.24, metalness: 0.72 });

    // 1. Sculpted Lower Body Shell
    const lowerY = cfg.lowerY;
    const lowerH = cfg.lowerH;
    const body = new THREE.Mesh(new THREE.BoxGeometry(W * 0.96, lowerH, L * 0.96), matPaint);
    body.position.set(0, lowerY, 0);
    body.castShadow = true; body.receiveShadow = true;
    chassis.add(body);

    // Rocker sills + bumpers
    for (const sx of [-1, 1]) {
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, L * 0.62), matDark);
      sill.position.set(sx * (halfW * 0.97), lowerY - lowerH * 0.42, 0);
      chassis.add(sill);
    }
    const fBump = new THREE.Mesh(new THREE.BoxGeometry(W * 0.98, lowerH * 0.46, 0.22), cfg.chromeBumper ? matChrome : matDark);
    fBump.position.set(0, lowerY - lowerH * 0.24, halfL - 0.04);
    chassis.add(fBump);
    const rBump = new THREE.Mesh(new THREE.BoxGeometry(W * 0.98, lowerH * 0.44, 0.22), cfg.chromeBumper ? matChrome : matDark);
    rBump.position.set(0, lowerY - lowerH * 0.24, -halfL + 0.04);
    chassis.add(rBump);

    // 2. Power-Dome Hood Panel (attached to hoodPivot)
    const hood = new THREE.Mesh(new THREE.BoxGeometry(W * 0.90, 0.08, cfg.hoodLen), matPaint);
    hood.position.set(0, lowerY + lowerH * 0.48, cfg.hoodZ);
    hood.rotation.x = cfg.hoodSlope || 0.04;
    hood.castShadow = true;
    hoodPivot.add(hood);
    if (cfg.hoodBulge) {
      const bulge = new THREE.Mesh(new THREE.BoxGeometry(W * 0.34, 0.07, cfg.hoodLen * 0.68), matDark);
      bulge.position.set(0, lowerY + lowerH * 0.53, cfg.hoodZ + 0.06);
      hoodPivot.add(bulge);
    }

    // 3. Cabin / Greenhouse (Muscle Coupe, Crew-Cab Pickup, or Sleek Sedan)
    if (cfg.kind === "pickup") {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(W * 0.90, cfg.cabH, cfg.cabLen), matPaint);
      cab.position.set(0, lowerY + lowerH * 0.5 + cfg.cabH * 0.46, cfg.cabZ);
      cab.castShadow = true;
      chassis.add(cab);
      const fGlass = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, cfg.cabH * 0.72, 0.06), matGlass);
      fGlass.position.set(0, lowerY + lowerH * 0.5 + cfg.cabH * 0.46, cfg.cabZ + cfg.cabLen * 0.5 + 0.02);
      fGlass.rotation.x = -0.30;
      chassis.add(fGlass);
      const sGlass = new THREE.Mesh(new THREE.BoxGeometry(W * 0.92, cfg.cabH * 0.62, cfg.cabLen * 0.78), matGlass);
      sGlass.position.set(0, lowerY + lowerH * 0.5 + cfg.cabH * 0.50, cfg.cabZ);
      chassis.add(sGlass);
      // Open Steel Pickup Bed + Side Walls + Tailgate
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
      const cab = new THREE.Mesh(new THREE.BoxGeometry(W * 0.82, cfg.cabH, cfg.cabLen), matPaint);
      cab.position.set(0, lowerY + lowerH * 0.5 + cfg.cabH * 0.40, cfg.cabZ);
      cab.castShadow = true;
      chassis.add(cab);
      const glassBand = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, cfg.cabH * 0.64, cfg.cabLen * 0.86), matGlass);
      glassBand.position.set(0, lowerY + lowerH * 0.5 + cfg.cabH * 0.40, cfg.cabZ);
      chassis.add(glassBand);
      const fWind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.78, 0.06, 0.86), matGlass);
      fWind.position.set(0, lowerY + lowerH * 0.5 + cfg.cabH * 0.42, cfg.cabZ + cfg.cabLen * 0.5 + 0.22);
      fWind.rotation.x = 0.64;
      chassis.add(fWind);
      const rWind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.78, 0.06, cfg.kind === "coupe" ? 0.96 : 0.82), matGlass);
      rWind.position.set(0, lowerY + lowerH * 0.5 + cfg.cabH * 0.40, cfg.cabZ - cfg.cabLen * 0.5 - 0.22);
      rWind.rotation.x = cfg.kind === "coupe" ? -0.48 : -0.56;
      chassis.add(rWind);
      if (cfg.spoiler) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, 0.06, 0.22), matPaint);
        wing.position.set(0, lowerY + lowerH * 0.62, -halfL + 0.16);
        chassis.add(wing);
        for (const sx of [-1, 1]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.14), matDark);
          post.position.set(sx * 0.46, lowerY + lowerH * 0.54, -halfL + 0.16);
          chassis.add(post);
        }
      }
    }

    // 4. Bowline Signature Split Grille + Gold Bowtie Emblem
    const grille = new THREE.Mesh(new THREE.BoxGeometry(W * 0.62, lowerH * 0.42, 0.08), matDark);
    grille.position.set(0, lowerY + lowerH * 0.08, halfL - 0.04);
    chassis.add(grille);
    const splitBar = new THREE.Mesh(new THREE.BoxGeometry(W * 0.64, 0.065, 0.09), cfg.chromeBumper ? matChrome : matPaint);
    splitBar.position.set(0, lowerY + lowerH * 0.08, halfL - 0.02);
    chassis.add(splitBar);
    // Gold Bowtie Center Emblem
    const bowH = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.04), matGold);
    bowH.position.set(0, lowerY + lowerH * 0.08, halfL + 0.02);
    chassis.add(bowH);
    const bowV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.042), matGold);
    bowV.position.set(0, lowerY + lowerH * 0.08, halfL + 0.02);
    chassis.add(bowV);

    // 5. Headlights & Signature Twin-Pod Taillights
    const hlY = lowerY + lowerH * 0.13;
    const hlZ = halfL - 0.02;
    const hlSpread = halfW * 0.74;
    for (const sx of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.06), sx < 0 ? matHeadlightL : matHeadlightR);
      hl.position.set(sx * hlSpread, hlY, hlZ);
      chassis.add(hl);

      if (cfg.twinPodTail) {
        // Iconic Corsair SS Twin-Pod Taillights
        for (const off of [-0.11, 0.11]) {
          const pod = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.05), sx < 0 ? matTaillightL : matTaillightR);
          pod.position.set(sx * (halfW * 0.68) + off, lowerY + lowerH * 0.15, -halfL + 0.02);
          chassis.add(pod);
        }
      } else {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.15, 0.05), sx < 0 ? matTaillightL : matTaillightR);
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
      tip.position.set(sx * (halfW * 0.64), lowerY - lowerH * 0.38, -halfL - 0.02);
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

  KK.VehicleBuilder.registerCar("corsair_ss", function(ctx) {
    buildBowlineShell.call(this, ctx, {
      kind: "coupe", plateText: "CORS-62", lowerY: 0.60, lowerH: 0.54,
      hoodLen: 1.56, hoodZ: 1.40, hoodSlope: 0.04, hoodBulge: true,
      cabH: 0.40, cabLen: 1.62, cabZ: -0.22,
      spoiler: true, twinPodTail: true, chromeBumper: false
    });
  });

  KK.VehicleBuilder.registerCar("bowline_silvano1500", function(ctx) {
    buildBowlineShell.call(this, ctx, {
      kind: "pickup", plateText: "SILV-62", lowerY: 0.86, lowerH: 0.68,
      hoodLen: 1.54, hoodZ: 2.02, hoodSlope: 0.02, hoodBulge: false,
      cabH: 0.72, cabLen: 2.05, cabZ: 0.22,
      bedLen: 1.98, bedZ: -1.82,
      spoiler: false, twinPodTail: false, chromeBumper: true
    });
  });

  KK.VehicleBuilder.registerCar("bowline_malibay", function(ctx) {
    buildBowlineShell.call(this, ctx, {
      kind: "sedan", plateText: "MALI-20T", lowerY: 0.63, lowerH: 0.54,
      hoodLen: 1.40, hoodZ: 1.56, hoodSlope: 0.04, hoodBulge: false,
      cabH: 0.48, cabLen: 2.04, cabZ: -0.06,
      spoiler: false, twinPodTail: false, chromeBumper: false
    });
  });

  if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
    KK.CockpitBuilder.registerConfig("corsair_ss",          { arch: "sport",  style: "jdm_sport",  rhd: false, beltY: 0.86, roofY: 1.26, seatZ: -0.18, yFloor: 0.39, cabW: 1.46, windZ: 0.62, windY: 1.06, windTilt: -0.84, dashDrop: 0.06, dashBack: 0.05 });
    KK.CockpitBuilder.registerConfig("bowline_silvano1500", { arch: "pickup", style: "truck_mod",  rhd: false, beltY: 1.18, roofY: 1.84, seatZ:  0.18, yFloor: 0.66, cabW: 1.68, windZ: 1.18, windY: 1.50, windTilt: -0.58, dashDrop: 0.06, dashBack: 0.05 });
    KK.CockpitBuilder.registerConfig("bowline_malibay",     { arch: "sedan",  style: "modern_lux", rhd: false, beltY: 0.90, roofY: 1.38, seatZ: -0.04, yFloor: 0.42, cabW: 1.48, windZ: 0.82, windY: 1.14, windTilt: -0.76, dashDrop: 0.06, dashBack: 0.05 });
  }
})();
