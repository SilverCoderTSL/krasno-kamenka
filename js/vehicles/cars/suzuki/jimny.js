// Auto-modularized vehicle builder: jimny (Sushizi Kimo JB74 Sierra 4x4)
KK.VehicleBuilder.registerCar("jimny", function(ctx) {
  const {
    vehicleId,
    vState,
    isLocal,
    isStaticProp,
    spec,
    root,
    chassis,
    cockpitCfg,
    popupHeadlights,
    basePaintHex,
    basePaintColor,
    cleanTireColor,
    mudBrownColor,
    snowWhiteColor,
    _usePhysicalPaint,
    matPaint,
    matTrim,
    matRubber,
    matCarbon,
    matGlass,
    matMetal,
    matGalv,
    matChrome,
    matSpring,
    matTire,
    rimHex,
    matRim,
    matBrake,
    matBrakeRotor,
    matBarrelIn,
    matHeadlightL,
    matHeadlightR,
    matHeadlight,
    matTaillightL,
    matTaillightR,
    matTaillight,
    matBlinker,
    matReverse,
    matEngineBlk,
    matDirtOverlay,
    hoodPivot
  } = ctx;
  let {
    cockpit,
    btrTurretPivot,
    btrGunGroup,
    btrMuzzleFlash,
    btrMuzzleTip,
    tankTurretPivot,
    tankGunPitch,
    tankBarrelSlide,
    tankMainFlash,
    tankCoaxFlash,
    trackSys,
    tankDriverHoodMesh,
    tankUpgVisuals,
    tankXrayAnim,
    gradTurretPivot,
    gradPodPitch,
    gradFlashMesh,
    shilkaTurretPivot,
    shilkaGunPitch,
    shilkaBarrels,
    shilkaRadarDish,
    shilkaFlashes,
    shilkaXrayAnim,
    p140SturmGroup,
    p140ApsFlash,
    p140XrayAnim,
    p140RwsPivot,
    p140RwsGunPitch,
    p140RwsMuzzleTip,
    matMainBarrelHot,
    matAutoBarrelHot,
    plateText,
    hlY,
    hlZ,
    hlSpread,
    roundHL
  } = ctx;

  {
      // ======================================================================
      // SUSHIZI KIMO JB74 SIERRA 4x4 (1:1 4TH-GEN SUZUKI JIMNY SIERRA!)
      // Length: 3,550 mm (incl. rear spare) | Width: 1,645 mm | Height: 1,730 mm
      // Wheelbase: 2,250 mm (+1.14 / -1.11 m) | Track: 1,395 / 1,405 mm
      // ======================================================================
      plateText = "KIMO-4X4"; roundHL = true; hlY = 0.805; hlZ = 1.66; hlSpread = 0.50;

      matPaint.roughness = 0.16;
      matPaint.metalness = 0.18;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matBlackRoof   = new THREE.MeshStandardMaterial({ color: 0x13161b, roughness: 0.14, metalness: 0.42 });
      const matBlackClad   = new THREE.MeshStandardMaterial({ color: 0x1b1f25, roughness: 0.84, metalness: 0.10 });
      const matJetBlack    = new THREE.MeshStandardMaterial({ color: 0x0e1116, roughness: 0.24, metalness: 0.34 });
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xeef4fa, emissive: 0x3a4350, emissiveIntensity: 0.34,
        roughness: 0.15, metalness: 0.50
      });
      const matHoneycomb   = new THREE.MeshStandardMaterial({ color: 0x303640, map: this._getHoneycombTex(), roughness: 0.84, metalness: 0.16 });
      const matInteriorDk  = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matSeatDark    = new THREE.MeshStandardMaterial({ color: 0x262a32, roughness: 0.88, metalness: 0.04 });
      const matShutline    = new THREE.MeshBasicMaterial({ color: 0x161a20 });
      const matAmber       = new THREE.MeshBasicMaterial({ color: 0xf48a0c });
      const matDrlWhite    = new THREE.MeshBasicMaterial({ color: 0xf6fbff });
      const matFogLens     = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0x45566a, roughness: 0.16, metalness: 0.30 });
      const matJimnyGlass  = new THREE.MeshStandardMaterial({
        color: 0x245676, emissive: 0x051420, emissiveIntensity: 0.20,
        roughness: 0.05, metalness: 0.62,
        transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide
      });
      const matPrivacyGlass = new THREE.MeshStandardMaterial({
        color: 0x11202e, emissive: 0x02080f, emissiveIntensity: 0.15,
        roughness: 0.04, metalness: 0.68,
        transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matBlackRoof, matBlackClad, matJetBlack, matBrightChrome, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const jHW = (z) => {
        let hw = 0.730;
        if (z > 1.44) hw -= 0.032 * Math.pow(clamp01((z - 1.44) / 0.20), 1.8);
        if (z < -1.42) hw -= 0.025 * Math.pow(clamp01((-1.42 - z) / 0.16), 1.8);
        return hw;
      };
      const jBotY = (z) => {
        let y = 0.315;
        for (const az of [1.140, -1.110]) {
          const d = Math.abs(z - az);
          if (d < 0.425) y = Math.max(y, 0.345 + Math.sqrt(Math.max(0, 0.425 * 0.425 - d * d)));
        }
        return y;
      };
      const jBeltY = (z) => {
        if (z > 0.72) return 1.015 - 0.035 * clamp01((z - 0.72) / 0.92);
        if (z > 0.30) return 1.015 - 0.042 * sstep(0.30, 0.48, z) * (1.0 - sstep(0.64, 0.72, z));
        return 1.015;
      };

      const zStations = [
        -1.58, -1.52,
        -1.50, -1.42, -1.30, -1.110, -0.92, -0.80, -0.72,
        -0.64, -0.20, 0.26, 0.46, 0.64, 0.72,
        0.74, 0.82, 0.95, 1.140, 1.33, 1.46, 1.54,
        1.64
      ];

      // 1. SINGLE 360° WATERTIGHT BOXY JB74 LOWER HULL
      {
        const vSteps = 10, nEnd = 12;
        const hullRings = [];
        const pushFrontCol = (tx) => {
          const yB = 0.54, yT = 0.980, hw = jHW(1.64), ring = [];
          for (let j = 0; j <= vSteps; j++) { const v = j / vSteps; ring.push([tx * hw, yB + (yT - yB) * v, (1.655 - 0.025 * v) - 0.022 * (tx * tx)]); }
          hullRings.push(ring);
        };
        const pushRearCol = (tx) => {
          const yB = 0.44, yT = 1.015, hw = jHW(-1.58), ring = [];
          for (let j = 0; j <= vSteps; j++) { const v = j / vSteps; ring.push([tx * hw, yB + (yT - yB) * v, -1.585 + 0.012 * (tx * tx)]); }
          hullRings.push(ring);
        };
        const pushSideCol = (sx, z) => {
          const hw = jHW(z), yb = jBotY(z), yt = jBeltY(z), spanY = Math.max(0.08, yt - yb), ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            const xM = hw - 0.015 * Math.pow(1 - v, 2) + 0.008 * Math.sin(v * Math.PI);
            ring.push([sx * xM, yb + spanY * v, z]);
          }
          hullRings.push(ring);
        };
        for (let i = 0; i <= nEnd; i++) pushFrontCol(1.0 - (2.0 * i) / nEnd);
        for (let zi = zStations.length - 2; zi >= 1; zi--) pushSideCol(-1, zStations[zi]);
        for (let i = 0; i <= nEnd; i++) pushRearCol(-1.0 + (2.0 * i) / nEnd);
        for (let zi = 1; zi <= zStations.length - 2; zi++) pushSideCol(1, zStations[zi]);
        hullRings.push(hullRings[0]);
        chassis.add(this._buildSmoothLoft(hullRings, matPaint, true, 1.5, true));
      }

      // 2. JB74 FRONT: 5-SLOT MATTE-BLACK HONEYCOMB GRILLE, ROUND LED HEADLIGHTS & BUMPER!
      {
        const mask = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.275, 0.045), matBlackClad);
        mask.position.set(0, 0.805, 1.645); chassis.add(mask);
        for (let si = -2; si <= 2; si++) {
          const sx = si * 0.135;
          const slotRim = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.205, 0.032), matJetBlack);
          slotRim.position.set(sx, 0.805, 1.660); chassis.add(slotRim);
          const slotMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.080, 0.188), matHoneycomb);
          slotMesh.position.set(sx, 0.805, 1.678); chassis.add(slotMesh);
        }

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
          const hx = sx * 0.455, hy = 0.805, hz = 1.662;
          const hlBezel = new THREE.Mesh(new THREE.TorusGeometry(0.090, 0.011, 10, 22), matBrightChrome);
          hlBezel.position.set(hx, hy, hz + 0.010); chassis.add(hlBezel);
          const hlCup = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.082, 0.028, 20), matJetBlack);
          hlCup.rotation.x = Math.PI / 2; hlCup.position.set(hx, hy, hz - 0.002); chassis.add(hlCup);
          const hlBulb = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 10), sideLensMat);
          hlBulb.scale.set(1, 1, 0.45); hlBulb.position.set(hx, hy, hz + 0.006); chassis.add(hlBulb);
          const hlDrl = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.006, 6, 20), matDrlWhite);
          hlDrl.position.set(hx, hy, hz + 0.012); chassis.add(hlDrl);

          const tx = sx * 0.600, ty = 0.865, tz = 1.662;
          const tRim = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.018, 14), matJetBlack);
          tRim.rotation.x = Math.PI / 2; tRim.position.set(tx, ty, tz); chassis.add(tRim);
          const tDome = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), matAmber);
          tDome.scale.set(1, 1, 0.50); tDome.position.set(tx, ty, tz + 0.006); chassis.add(tDome);
        }

        const fBump = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.255, 0.22), matBlackClad);
        fBump.position.set(0, 0.485, 1.645); fBump.castShadow = true; chassis.add(fBump);
        const fLowerMouth = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.125), matHoneycomb);
        fLowerMouth.position.set(0, 0.515, 1.758); chassis.add(fLowerMouth);
        const fSkid = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.16, 0.05), matBlackClad);
        fSkid.position.set(0, 0.34, 1.62); fSkid.rotation.x = 0.48; chassis.add(fSkid);
        for (const sx of [-1, 1]) {
          const fgRim = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.050, 0.024, 16), matJetBlack);
          fgRim.rotation.x = Math.PI / 2; fgRim.position.set(sx * 0.61, 0.485, 1.750); chassis.add(fgRim);
          const fgBulb = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 8), matFogLens);
          fgBulb.scale.set(1, 1, 0.45); fgBulb.position.set(sx * 0.61, 0.485, 1.756); chassis.add(fgBulb);
        }
      }

      // 3. TRAPEZOIDAL OVERFENDER FLARES, ROCKER CLADDING, DOOR MOLDING & CLAMSHELL HOOD!
      for (const sx of [-1, 1]) {
        for (const [az, pts] of [
          [1.140, [[1.62, 0.52, 0.42], [1.50, 0.78, 0.70], [1.32, 0.85, 0.77], [0.96, 0.85, 0.77], [0.78, 0.62, 0.54], [0.68, 0.36, 0.30]]],
          [-1.110, [[-0.66, 0.36, 0.30], [-0.76, 0.62, 0.54], [-0.94, 0.85, 0.77], [-1.30, 0.85, 0.77], [-1.48, 0.76, 0.68], [-1.58, 0.52, 0.42]]]
        ]) {
          const flR = [];
          for (let fi = 0; fi < pts.length; fi++) {
            const [z, yt, yb] = pts[fi];
            const xIn = jHW(Math.max(-1.58, Math.min(1.64, z))) - 0.015;
            const xOut = (fi === 0 || fi === pts.length - 1) ? 0.785 : 0.8225;
            flR.push([[sx * xIn, yt, z], [sx * xOut, yt - 0.016, z], [sx * xOut, yb, z], [sx * xIn, yb + 0.010, z]]);
          }
          chassis.add(this._buildSmoothLoft(flR, matBlackClad, sx > 0, 1.0, true));
        }

        const rock = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.095, 1.38), matBlackClad);
        rock.position.set(sx * 0.755, 0.345, 0.01); chassis.add(rock);
        const doorMold = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.056, 1.24), matBlackClad);
        doorMold.position.set(sx * 0.738, 0.565, 0.02); chassis.add(doorMold);

        const fAmb = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.026, 0.054), matAmber);
        fAmb.position.set(sx * 0.735, 0.86, 0.84); chassis.add(fAmb);
        const hnd = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.044, 0.135), matBlackClad);
        hnd.position.set(sx * 0.738, 0.84, -0.36); chassis.add(hnd);
        for (const sz of [0.66, -0.52]) {
          const sl = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.64, 0.008), matShutline);
          sl.position.set(sx * 0.732, 0.68, sz); chassis.add(sl);
        }
        const rFlap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.020), matBlackClad);
        rFlap.position.set(sx * 0.70, 0.25, -1.52); chassis.add(rFlap);

        const mArm = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.036, 0.048), matBlackClad);
        mArm.position.set(sx * 0.76, 1.02, 0.54); chassis.add(mArm);
        const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.155, 0.075), matBlackClad);
        mHead.position.set(sx * 0.85, 1.06, 0.52); chassis.add(mHead);
      }

      hoodPivot.position.set(0, 1.015, 0.72);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.24, 0.50, 0.76, 0.92];
        const nHX = 10;
        for (let hi = 0; hi < hZ.length; hi++) {
          const lz = hZ[hi], wz = 0.72 + lz, uZ = lz / 0.92;
          const hw = jHW(Math.min(1.64, wz)) - 0.006, yBase = jBeltY(Math.min(1.64, wz)) - 1.015;
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const ridge = 0.014 * Math.exp(-Math.pow((Math.abs(tx) - 0.78) / 0.10, 2)) * (1 - 0.3 * uZ);
            const yT = yBase + 0.018 * (1 - 0.35 * tx * tx) + ridge;
            tR.push([tx * hw, yT, lz]);
            bR.push([tx * hw * 0.98, yT - 0.022, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.028, 0.10), matBlackClad);
        cowl.position.set(0, 1.022, 0.69); chassis.add(cowl);
      }

      // 4. 100% WATERTIGHT BOXY 3-DOOR JB74 GREENHOUSE + GLOSS-BLACK ROOF!
      const jRoofY = 1.602;
      {
        const wsR = [[[-0.68, 1.005, 0.695], [0.68, 1.005, 0.695]], [[-0.64, 1.595, 0.500], [0.64, 1.595, 0.500]]];
        chassis.add(this._buildSmoothLoft(wsR, matJimnyGlass, true, 1.0, false));
        const wsSealB = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.036, 0.052), matJetBlack);
        wsSealB.position.set(0, 1.018, 0.692); chassis.add(wsSealB);

        const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.068, 2.02), matBlackRoof);
        roofCap.position.set(0, jRoofY - 0.015, -0.50); roofCap.castShadow = true; chassis.add(roofCap);
        const roofHead = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.024, 1.94), matInteriorDk);
        roofHead.position.set(0, jRoofY - 0.050, -0.50); chassis.add(roofHead);
        const dripRailF = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.022, 0.045), matJetBlack); dripRailF.position.set(0, jRoofY - 0.028, 0.505); chassis.add(dripRailF);
        const dripRailR = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.022, 0.045), matJetBlack); dripRailR.position.set(0, jRoofY - 0.028, -1.505); chassis.add(dripRailR);
        const antRod = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.36, 6), matJetBlack);
        antRod.position.set(-0.56, jRoofY + 0.16, -1.36); antRod.rotation.x = -0.45; chassis.add(antRod);

        for (const sx of [-1, 1]) {
          const dripS = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.024, 2.04), matJetBlack);
          dripS.position.set(sx * 0.682, jRoofY - 0.028, -0.50); chassis.add(dripS);

          const aR = [
            [[sx * 0.655, 1.005, 0.700], [sx * 0.728, 1.005, 0.680], [sx * 0.728, 1.005, 0.590]],
            [[sx * 0.610, 1.595, 0.505], [sx * 0.668, 1.595, 0.490], [sx * 0.668, 1.595, 0.405]]
          ];
          chassis.add(this._buildSmoothLoft(aR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(aR, matInteriorDk, sx < 0, 1.0, false));

          const cantR = [
            [[sx * 0.668, 1.595,  0.495], [sx * 0.678, 1.525,  0.495]],
            [[sx * 0.668, 1.595, -1.505], [sx * 0.678, 1.525, -1.505]]
          ];
          chassis.add(this._buildSmoothLoft(cantR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(cantR, matInteriorDk, sx < 0, 1.0, false));

          const bR = [
            [[sx * 0.728, 1.005, -0.46], [sx * 0.728, 1.005, -0.68]],
            [[sx * 0.672, 1.595, -0.46], [sx * 0.672, 1.595, -0.68]]
          ];
          chassis.add(this._buildSmoothLoft(bR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(bR, matInteriorDk, sx < 0, 1.0, false));

          const cR = [
            [[sx * 0.728, 1.005, -1.42], [sx * 0.715, 1.005, -1.580], [sx * 0.56, 1.005, -1.585]],
            [[sx * 0.672, 1.595, -1.38], [sx * 0.662, 1.595, -1.505], [sx * 0.54, 1.595, -1.510]]
          ];
          chassis.add(this._buildSmoothLoft(cR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(cR, matInteriorDk, sx < 0, 1.0, false));

          const fDoorR = [
            [[sx * 0.720, 0.965,  0.65], [sx * 0.668, 1.545,  0.46]],
            [[sx * 0.720, 1.005,  0.34], [sx * 0.668, 1.545,  0.34]],
            [[sx * 0.720, 1.005, -0.48], [sx * 0.668, 1.545, -0.48]]
          ];
          chassis.add(this._buildSmoothLoft(fDoorR, matJimnyGlass, sx < 0, 1.0, false));
          const rQtrR = [
            [[sx * 0.720, 1.005, -0.66], [sx * 0.668, 1.545, -0.66]],
            [[sx * 0.720, 1.005, -1.44], [sx * 0.668, 1.545, -1.40]]
          ];
          chassis.add(this._buildSmoothLoft(rQtrR, matPrivacyGlass, sx < 0, 1.0, false));

          const sillR = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.028, 2.04), matJetBlack);
          sillR.position.set(sx * 0.722, 1.012, -0.44); chassis.add(sillR);

          const dc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.68, 1.38), matInteriorDk);
          dc.position.set(sx * 0.68, 0.66, 0.00); chassis.add(dc);
          const cWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.86), matInteriorDk);
          cWall.position.set(sx * 0.66, 0.90, -1.10); chassis.add(cWall);
        }

        const rHead = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.095, 0.045), matPaint);
        rHead.position.set(0, 1.555, -1.515); chassis.add(rHead);
        const r3rd = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.026, 0.022), matTaillightL);
        r3rd.position.set(0, 1.555, -1.540); chassis.add(r3rd);
        const rwR = [[[-0.57, 1.005, -1.580], [0.57, 1.005, -1.580]], [[-0.55, 1.525, -1.515], [0.55, 1.525, -1.515]]];
        chassis.add(this._buildSmoothLoft(rwR, matPrivacyGlass, false, 1.0, false));
        const rwBotG = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.034, 0.034), matJetBlack); rwBotG.position.set(0, 1.015, -1.578); chassis.add(rwBotG);
        const rwTopG = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.034, 0.034), matJetBlack); rwTopG.position.set(0, 1.520, -1.516); chassis.add(rwTopG);
        const rWip = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.018, 0.018), matJetBlack);
        rWip.position.set(0.26, 1.055, -1.592); rWip.rotation.z = 0.06; chassis.add(rWip);
      }

      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.68, 0.08), matInteriorDk); fw.position.set(0, 0.66, 0.70); chassis.add(fw);
      const rearIn = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.56, 0.05), matInteriorDk); rearIn.position.set(0, 0.72, -1.52); chassis.add(rearIn);
      const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.075, 2.98), matBlackClad); floorDeck.position.set(0, 0.34, 0.00); chassis.add(floorDeck);
      const row2Base = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 0.42), matSeatDark); row2Base.position.set(0, 0.66, -0.78); chassis.add(row2Base);
      const row2Back = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.44, 0.11), matSeatDark); row2Back.position.set(0, 0.92, -0.96); row2Back.rotation.x = -0.14; chassis.add(row2Back);

      // 5. JB74 REAR: EXPOSED RIGHT HINGES, CENTER SPARE w/ BLACK CAP & LOW BUMPER LAMPS!
      {
        const rBump = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.245, 0.19), matBlackClad);
        rBump.position.set(0, 0.465, -1.565); rBump.castShadow = true; chassis.add(rBump);
        const pAlc = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.175, 0.024), matJetBlack);
        pAlc.position.set(0, 0.455, -1.656); chassis.add(pAlc);

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.565, 0.475, -1.656);
          tlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.325, 0.108, 0.026), matJetBlack));
          const redOut = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.086, 0.028), tMat);
          redOut.position.set(sx * 0.070, 0, -0.004); tlGrp.add(redOut);
          const revIn = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.082, 0.028), matReverse);
          revIn.position.set(sx * -0.045, 0, -0.004); tlGrp.add(revIn);
          const ambIn = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.082, 0.028), matAmber);
          ambIn.position.set(sx * -0.115, 0, -0.004); tlGrp.add(ambIn);
          chassis.add(tlGrp);
        }

        for (const hy of [1.10, 0.68]) {
          const tHng = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.085, 0.032), matJetBlack);
          tHng.position.set(-0.60, hy, -1.592); chassis.add(tHng);
        }
        const tHnd = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.055, 0.028), matJetBlack);
        tHnd.position.set(0.46, 0.90, -1.592); chassis.add(tHnd);

        const spGrp = new THREE.Group();
        spGrp.position.set(0, 0.885, -1.685);
        const spTire = new THREE.Mesh(new THREE.CylinderGeometry(0.348, 0.348, 0.205, 24), matBlackClad);
        spTire.rotation.x = Math.PI / 2; spTire.castShadow = true; spGrp.add(spTire);
        const spHubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.225, 0.218, 22), matBlackRoof);
        spHubCap.rotation.x = Math.PI / 2; spGrp.add(spHubCap);
        const spRing = new THREE.Mesh(new THREE.TorusGeometry(0.208, 0.008, 8, 22), matJetBlack);
        spRing.position.z = -0.110; spGrp.add(spRing);
        chassis.add(spGrp);
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.30, 0.80);
  }

  Object.assign(ctx, {
    cockpit,
    btrTurretPivot,
    btrGunGroup,
    btrMuzzleFlash,
    btrMuzzleTip,
    tankTurretPivot,
    tankGunPitch,
    tankBarrelSlide,
    tankMainFlash,
    tankCoaxFlash,
    trackSys,
    tankDriverHoodMesh,
    tankUpgVisuals,
    tankXrayAnim,
    gradTurretPivot,
    gradPodPitch,
    gradFlashMesh,
    shilkaTurretPivot,
    shilkaGunPitch,
    shilkaBarrels,
    shilkaRadarDish,
    shilkaFlashes,
    shilkaXrayAnim,
    p140SturmGroup,
    p140ApsFlash,
    p140XrayAnim,
    p140RwsPivot,
    p140RwsGunPitch,
    p140RwsMuzzleTip,
    matMainBarrelHot,
    matAutoBarrelHot,
    plateText,
    hlY,
    hlZ,
    hlSpread,
    roundHL
  });
});
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("jimny", { arch: "overland", style: "budget_econ",    rhd: true,  beltY: 1.00, roofY: 1.58, seatZ: -0.12, yFloor: 0.56, cabW: 1.30, windZ: 0.62, windY: 1.30, windTilt: -0.34, dashDrop: 0.060, dashBack: 0.04 });
