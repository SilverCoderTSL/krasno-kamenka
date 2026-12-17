// Auto-modularized vehicle builder: delica (Molibition Po-Teto 4x4)
KK.VehicleBuilder.registerCar("delica", function(ctx) {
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
      plateText = "Po-Teto"; roundHL = false; hlY = 0.78; hlZ = 2.16; hlSpread = 0.60;

      matPaint.roughness = 0.16;
      matPaint.metalness = 0.24;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matJetBlack    = new THREE.MeshStandardMaterial({ color: 0x101318, roughness: 0.22, metalness: 0.36 });
      const matMatteBlk    = new THREE.MeshStandardMaterial({ color: 0x1b1f25, roughness: 0.88, metalness: 0.08 });
      const matClearChrome = new THREE.MeshStandardMaterial({
        color: 0xd8e2ee, emissive: 0x26303d, emissiveIntensity: 0.24,
        roughness: 0.14, metalness: 0.56
      });
      const matInteriorDk  = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matSeatCloth   = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.88, metalness: 0.04 });
      const matShutline    = new THREE.MeshBasicMaterial({ color: 0x11151b });
      const matAmberLens   = new THREE.MeshStandardMaterial({ color: 0xe8740a, emissive: 0x5c2400, roughness: 0.20, metalness: 0.12 });
      const matRedBadge    = new THREE.MeshStandardMaterial({ color: 0xd61a24, roughness: 0.24, metalness: 0.32 });
      const matRedRefl     = new THREE.MeshBasicMaterial({ color: 0xc8141c });
      const matHeadGlass   = new THREE.MeshStandardMaterial({
        color: 0xe2f3ff, roughness: 0.06, metalness: 0.30,
        transparent: true, opacity: 0.26, depthWrite: false
      });
      const matDelicaGlass = new THREE.MeshStandardMaterial({
        color: 0x2a6182, emissive: 0x051420, emissiveIntensity: 0.20,
        roughness: 0.05, metalness: 0.62,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });
      const matPrivacyGlass = new THREE.MeshStandardMaterial({
        color: 0x0e1c28, emissive: 0x02080f, emissiveIntensity: 0.15,
        roughness: 0.04, metalness: 0.72,
        transparent: true, opacity: 0.66, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matJetBlack, matMatteBlk, matClearChrome, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      // Lock wheel arches dynamically to exact spec.wheels axles so ZERO wheel clipping ever happens!
      const fWz = (spec.wheels && spec.wheels.length > 0) ? spec.wheels[0].z : 1.26;
      const rWz = (spec.wheels && spec.wheels.length > 0) ? spec.wheels[spec.wheels.length - 1].z : -1.24;
      const wRad = spec.wheelRadius || 0.37;
      const rArch = Math.min(0.455, wRad + 0.085);
      const archCy = 0.335;

      // Parametric L400 Space Gear body envelope (4,460 mm x 1,750 mm x 1,890 mm)
      const dHW = (z) => {
        let hw = 0.872;
        if (z > 1.66) hw -= 0.145 * Math.pow(clamp01((z - 1.66) / 0.50), 2.05); // Smooth tapered L400 bullet nose
        if (z < -1.72) hw -= 0.115 * Math.pow(clamp01((-1.72 - z) / 0.44), 2.00); // Rounded rear corners
        return hw;
      };
      const dBeltY = (z) => {
        if (z >= 1.32) {
          const u = clamp01((z - 1.32) / (2.16 - 1.32));
          return 1.075 - 0.225 * Math.pow(u, 1.18); // Steep sloping L400 bonnet nose
        }
        return 1.075 + 0.025 * clamp01((1.32 - z) / 3.48);
      };
      const dBotY = (z) => {
        let y = 0.335;
        if (z > 1.84) y += 0.045 * sstep(1.84, 2.16, z);
        else if (z < -1.80) y += 0.055 * sstep(-1.80, -2.16, z);
        for (const az of [fWz, rWz]) {
          const d = Math.abs(z - az);
          if (d < rArch) y = Math.max(y, archCy + Math.sqrt(Math.max(0, rArch * rArch - d * d)));
        }
        return y;
      };
      const dTopInX = (z) => (z > 1.32 ? (0.765 - 0.095 * clamp01((z - 1.32) / 0.84)) : 0.785);
      const dFrontCornerX = dHW(2.16);
      const dRearCornerX  = dHW(-2.16);
      const dFrontZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        // Rounded lower bumper jutting slightly forward -> smooth raked nose up to hood lip!
        const prof = (u < 0.36)
          ? (0.045 * Math.sin((u / 0.36) * Math.PI * 0.5))
          : (0.045 - 0.125 * Math.pow((u - 0.36) / 0.64, 1.25));
        const tipZ = 2.225 + prof * cFade;
        return tipZ - (tipZ - 2.145) * (tx * tx);
      };
      const dRearZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        // Rounded protruding rear step bumper transitioning smoothly into slightly curved tailgate
        let stepOut = 0;
        if (u < 0.24) stepOut = 0.045 * Math.sin((u / 0.24) * Math.PI * 0.5);
        else if (u < 0.36) stepOut = 0.045 * (1 - (u - 0.24) / 0.12);
        else stepOut = -0.015 * ((u - 0.36) / 0.64);
        const tipZ = -2.195 - stepOut * cFade;
        return tipZ - (tipZ - (-2.120)) * (tx * tx);
      };
      const dSideX = (z, u) => {
        const hw = dHW(z), yb = dBotY(z), yt = dBeltY(z);
        const py = yb + Math.max(0.08, yt - yb) * Math.pow(u, 0.96);
        const inArch = (Math.abs(z - fWz) < rArch) || (Math.abs(z - rWz) < rArch);
        const tuckBot = inArch ? 0.012 : 0.044;
        let xMag = hw - tuckBot * Math.pow(1 - u, 1.9) + 0.022 * Math.sin(u * Math.PI) - 0.020 * Math.pow(u, 2.8);
        // Signature L400 crisp horizontal mid-body belt crease running front bumper -> rear bumper!
        xMag -= 0.008 * Math.exp(-Math.pow((py - 0.725) / 0.026, 2));
        return xMag;
      };
      const dHoodY = (px, lz) => {
        const wz = 1.32 + lz;
        const uZ = clamp01(lz / 0.86);
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, dTopInX(Math.min(2.16, wz)) + 0.02)));
        const noseBlend = sstep(0.70, 1.0, uZ);
        return (dBeltY(Math.min(2.16, wz)) - 1.075) + (0.026 * (1 - noseBlend) + 0.014 * noseBlend) * (1 - tx * tx) - 0.012 * Math.pow(noseBlend, 1.5);
      };

      // Build dense Z stations around both wheel arches for crisp semicircular cutouts
      const rawZ = [-2.16, -2.02, -1.86, -1.72, -0.75, -0.35, 0.05, 0.45, 0.82, 1.32, 1.66, 1.84, 2.00, 2.16];
      for (const az of [rWz, fWz]) {
        for (const frac of [-1.02, -0.96, -0.84, -0.66, -0.42, -0.18, 0, 0.18, 0.42, 0.66, 0.84, 0.96, 1.02]) {
          const z = az + frac * rArch;
          if (z > -2.14 && z < 2.14) rawZ.push(z);
        }
      }
      rawZ.sort((a, b) => a - b);
      const zStations = [];
      for (let i = 0; i < rawZ.length; i++) {
        if (zStations.length === 0 || rawZ[i] - zStations[zStations.length - 1] > 0.018) zStations.push(rawZ[i]);
      }

      // 1. SINGLE 360° WATERTIGHT L400 SPACE GEAR LOWER UNIBODY HULL
      {
        const vSteps = 12, nEnd = 16;
        const hullRings = [];
        const pushFrontCol = (tx) => {
          const yBot = 0.380, yTop = 0.850 - 0.008 * (tx * tx), ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * dSideX(2.16, u), yBot + (yTop - yBot) * Math.pow(u, 0.97), dFrontZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (dFrontCornerX - 0.020), z0 = dFrontZ(tx, 1.0);
              ring.push([x0 * (1 - 0.05 * u), yTop + Math.sin(u * Math.PI) * 0.008 - 0.004 * u, z0 - 0.042 * u * (1 - 0.45 * tx * tx)]);
            }
          }
          hullRings.push(ring);
        };
        const pushRearCol = (tx) => {
          const yBot = 0.390, yTop = 1.100, ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * dSideX(-2.16, u), yBot + (yTop - yBot) * Math.pow(u, 0.97), dRearZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (dRearCornerX - 0.020), z0 = dRearZ(tx, 1.0);
              ring.push([x0 * (1 - 0.04 * u), yTop - 0.004 * u, z0 + 0.032 * u]);
            }
          }
          hullRings.push(ring);
        };
        const pushSideCol = (sx, z) => {
          const hw = dHW(z), yb = dBotY(z), yt = dBeltY(z), inX = dTopInX(z);
          const spanY = Math.max(0.08, yt - yb), ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([sx * dSideX(z, u), yb + spanY * Math.pow(u, 0.97), z]);
            } else {
              const u = (v - 0.84) / 0.16;
              const edgeX = hw - 0.020;
              ring.push([sx * (edgeX + (inX - edgeX) * Math.pow(u, 0.90)), yt + Math.sin(u * Math.PI) * 0.012 - 0.005 * u, z]);
            }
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

      // 2. ICONIC PRE-FACELIFT L400 FRONT FASCIA:
      //    Slim 2-Slat Upper Grille w/ Red 3-Diamond Crest, Large Wrap-Around Multi-Reflector
      //    Headlights w/ Prominent Amber Corners, & Wide Slatted Lower Bumper Radiator Mouth!
      {
        // Slim Horizontal 2-Slat Black Upper Grille centered between headlights
        const upG = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -0.44 + (0.88 * j) / 10;
          const xW = tx * dFrontCornerX;
          upG.push([
            [xW, 0.725, dFrontZ(tx, 0.74) + 0.012],
            [xW, 0.808, dFrontZ(tx, 0.90) + 0.010]
          ]);
        }
        chassis.add(this._buildSmoothLoft(upG, matJetBlack, false, 1.0, false));
        // Horizontal center louver bar inside upper grille
        const uSlat = [];
        for (let j = 0; j <= 8; j++) {
          const tx = -0.42 + (0.84 * j) / 8;
          const zS = dFrontZ(tx, 0.82) + 0.016;
          uSlat.push([[tx * dFrontCornerX, 0.760, zS], [tx * dFrontCornerX, 0.774, zS]]);
        }
        chassis.add(this._buildSmoothLoft(uSlat, matMatteBlk, false, 1.0, false));
        // Signature Red 3-Diamond Emblem centered in the slim grille
        for (const [dx, dy, rz] of [[0, 0.018, 0], [-0.020, -0.010, 0.55], [0.020, -0.010, -0.55]]) {
          const dm = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.028, 0.014), matRedBadge);
          dm.position.set(dx, 0.768 + dy, dFrontZ(0, 0.82) + 0.020); dm.rotation.z = rz; chassis.add(dm);
        }

        // Wide Slatted Black Lower Bumper Air Intake Mouth (signature L400 grille!)
        const loMouth = [];
        for (let j = 0; j <= 12; j++) {
          const tx = -0.68 + (1.36 * j) / 12;
          const xW = tx * dFrontCornerX;
          loMouth.push([
            [xW, 0.445, dFrontZ(tx, 0.16) + 0.010],
            [xW, 0.610, dFrontZ(tx, 0.48) + 0.010]
          ]);
        }
        chassis.add(this._buildSmoothLoft(loMouth, matJetBlack, false, 1.0, false));
        for (const sy of [0.485, 0.525, 0.568]) {
          const barR = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -0.64 + (1.28 * j) / 10;
            const zS = dFrontZ(tx, clamp01((sy - 0.38) / 0.47)) + 0.016;
            barR.push([[tx * dFrontCornerX, sy - 0.008, zS], [tx * dFrontCornerX, sy + 0.008, zS]]);
          }
          chassis.add(this._buildSmoothLoft(barR, matMatteBlk, false, 1.0, false));
        }

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          // Recessed Oval Corner Bumper Intake / Fog Pocket flanking lower mouth
          const txP = sx * 0.78;
          const pZ = dFrontZ(txP, 0.34) + 0.010;
          const pocket = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.022, 14), matJetBlack);
          pocket.scale.set(1.25, 0.85, 1.0); pocket.rotation.x = Math.PI / 2;
          pocket.position.set(txP * dFrontCornerX, 0.535, pZ); pocket.rotation.y = sx * 0.32; chassis.add(pocket);

          // ICONIC L400 WRAP-AROUND ROUNDED HEADLIGHT + PROMINENT AMBER OUTER CORNER INDICATOR!
          const hlPts = [
            [0.335, dFrontZ(0.46, 0.82) + 0.012, 0.718, 0.822],
            [0.475, dFrontZ(0.66, 0.82) + 0.014, 0.715, 0.830],
            [0.615, dFrontZ(0.86, 0.82) + 0.014, 0.720, 0.838],
            [0.718, 2.135,                       0.735, 0.848],
            [0.785, 2.025,                       0.752, 0.860]
          ];
          const hlBowlR = [], hlGlassR = [];
          for (let hi = 0; hi < hlPts.length; hi++) {
            const [xm, z, yb, yt] = hlPts[hi];
            const ym = (yb + yt) * 0.5;
            hlBowlR.push([
              [sx * (xm + (hi >= 3 ? 0.005 : 0)), yb, z + (hi <= 2 ? 0.006 : 0)],
              [sx * (xm + (hi >= 3 ? 0.012 : 0)), ym, z + (hi <= 2 ? 0.011 : 0)],
              [sx * (xm + (hi >= 3 ? 0.005 : 0)), yt, z - 0.002]
            ]);
            hlGlassR.push([
              [sx * (xm + (hi >= 3 ? 0.008 : 0)), yb, z + (hi <= 2 ? 0.016 : 0.004)],
              [sx * (xm + (hi >= 3 ? 0.022 : 0.004)), ym, z + (hi <= 2 ? 0.024 : 0.008)],
              [sx * (xm + (hi >= 3 ? 0.008 : 0)), yt, z + (hi <= 2 ? 0.008 : 0)]
            ]);
          }
          chassis.add(this._buildSmoothLoft(hlBowlR, matClearChrome, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlGlassR, matHeadGlass, sx < 0, 1.0, false));

          // Twin Clear Multi-Reflector Halogen Bulbs (Inner + Main)
          for (const [ox, rad] of [[0.435, 0.042], [0.555, 0.048]]) {
            const pZ = dFrontZ(ox / dFrontCornerX, 0.82) + 0.022;
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(rad, 12, 8), sideLensMat);
            bulb.scale.set(1.05, 0.90, 0.48); bulb.position.set(sx * ox, 0.772, pZ); chassis.add(bulb);
          }

          // Flush Rounded Wrap-Around Amber Corner Turn-Signal Housing!
          const ambCorner = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 8), matAmberLens);
          ambCorner.scale.set(0.72, 0.74, 1.38);
          ambCorner.position.set(sx * 0.695, 0.788, 2.045);
          ambCorner.rotation.set(0.06, sx * 0.36, 0);
          chassis.add(ambCorner);
        }
      }

      // 3. SHORT SLOPING L400 FRONT BONNET ON `hoodPivot` (SEAMLESSLY SEALED!)
      hoodPivot.position.set(0, 1.075, 1.32);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.22, 0.44, 0.66, 0.84];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi];
          const noseArc = sstep(0.45, 1.0, lzB / 0.84);
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (dFrontZ(tx, 1.0) - 0.036 - 1.32) : (lzB - 0.088 * (tx * tx) * noseArc);
            const wz = 1.32 + lz;
            const hw = isF ? ((dFrontCornerX - 0.020) * 0.96) : (dTopInX(Math.min(2.16, wz)) + 0.044);
            const px = tx * hw;
            const yT = isF ? (0.850 - 0.008 * (tx * tx) - 1.075 + 0.003) : dHoodY(px, lz);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.024, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
      }

      // 4. 100% WATERTIGHT SPACE GEAR MONOVOLUME GREENHOUSE, ARCHED ROOF & TINTED SIDE BAND!
      const dRoofY = (z) => {
        const u = clamp01((0.72 - z) / 2.66);
        return 1.835 + 0.036 * Math.sin(u * Math.PI); // Smooth arched L400 roof peak 1.871 m!
      };
      const dRoofW = (z) => 0.728 - 0.022 * Math.abs(clamp01((0.72 - z) / 2.66) - 0.45);

      {
        const nRX = 14;
        const wsRings = [], roofRings = [], headRings = [], rwRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 1.34 + (0.72 - 1.34) * v;
          const yW = 1.070 + (1.835 - 1.070) * Math.pow(v, 0.90);
          const hwW = 0.788 + (0.728 - 0.788) * v;
          const rW = [], rR = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.024 * (1 - tx * tx), zW + 0.072 * (1 - 0.15 * v) * (1 - tx * tx)]);

            const zTopR = -1.94 - 0.036 * (1 - tx * tx);
            const yTopR = 1.825 + 0.020 * (1 - tx * tx);
            const xTopR = tx * 0.692;
            const zBotR = dRearZ(tx * 0.92, 1.0) + 0.012;
            const yBotR = 1.100;
            const xBotR = tx * ((dRearCornerX - 0.020) * 0.92);
            rR.push([xTopR + (xBotR - xTopR) * v, yTopR + (yBotR - yTopR) * v, zTopR + (zBotR - zTopR) * v]);
          }
          wsRings.push(rW); rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matDelicaGlass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, matPrivacyGlass, true, 1.0, false));

        const rZList = [0.72, 0.25, -0.25, -0.78, -1.32, -1.72, -1.94];
        for (let ri = 0; ri < rZList.length; ri++) {
          const zBase = rZList[ri], uR = ri / (rZList.length - 1);
          const hw = dRoofW(zBase), yE = dRoofY(zBase);
          const fBow = 0.062 * Math.pow(1 - uR, 2.2), rBow = -0.036 * Math.pow(uR, 2.2);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const d = 0.032 * (1 - tx * tx);
            const zCur = zBase + (fBow + rBow) * (1 - tx * tx);
            rT.push([tx * hw, yE + d, zCur]);
            rH.push([tx * (hw - 0.016), yE + d - 0.026, zCur]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.2, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        // Cowl grille & wiper base at bottom of windshield
        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.038, 0.14), matJetBlack);
        cowl.position.set(0, 1.072, 1.35); chassis.add(cowl);
        // Rear glass wiper parked cleanly to the right (-X) just like reference photo!
        const rWiper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.018), matJetBlack);
        rWiper.position.set(-0.24, 1.175, -2.148); rWiper.rotation.set(0.18, 0, 0.14); chassis.add(rWiper);
        // Subtle top rear roof lip & high-mount brake lamp
        const rLip = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.055, 0.085), matPaint);
        rLip.position.set(0, 1.835, -1.975); chassis.add(rLip);
        const r3rd = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.022), matTaillightL);
        r3rd.position.set(0, 1.825, -2.022); chassis.add(r3rd);
      }

      // Pillars, Continuous Dark-Tinted Side Glass, Side-by-Side Handles, Sliding Track & Mirrors!
      for (const sx of [-1, 1]) {
        // Rolled dark inner wheel arch return lips + rear mudflaps
        for (const az of [fWz, rWz]) {
          const aR = [];
          for (let ai = 0; ai <= 16; ai++) {
            const ang = Math.PI * (1 - ai / 16);
            const pz = az + Math.cos(ang) * rArch, py = archCy + Math.sin(ang) * rArch;
            const xO = dHW(pz) - 0.010;
            aR.push([[sx * xO, py, pz], [sx * (xO - 0.105), py - 0.012, pz]]);
          }
          chassis.add(this._buildSmoothLoft(aR, matJetBlack, sx < 0, 1.0, false));
        }
        for (const mz of [fWz - rArch - 0.03, rWz - rArch - 0.03]) {
          const flap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.17, 0.022), matMatteBlk);
          flap.position.set(sx * 0.74, 0.285, mz); chassis.add(flap);
        }

        // Sloped Body-Colored A-Pillar
        const aRings = [];
        for (let k = 0; k <= 5; k++) {
          const v = k / 5;
          const z = 1.34 + (0.72 - 1.34) * v, y = 1.070 + (1.835 - 1.070) * Math.pow(v, 0.90), hw = 0.788 + (0.728 - 0.788) * v;
          aRings.push([[sx * (hw - 0.040), y + 0.008, z + 0.012], [sx * (hw + 0.006), y + 0.004, z], [sx * (hw + 0.002), y - 0.012, z - 0.058]]);
        }
        chassis.add(this._buildSmoothLoft(aRings, matPaint, sx > 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(aRings, matInteriorDk, sx < 0, 1.0, false));

        // Roof Side Cantrail + Subtle Black Rain Gutter Trim
        const cantRings = [];
        for (const z of [0.72, 0.20, -0.35, -0.92, -1.48, -1.94]) {
          const hw = dRoofW(z), yE = dRoofY(z);
          cantRings.push([[sx * (hw - 0.014), yE + 0.006, z], [sx * (hw + 0.014), yE - 0.004, z], [sx * (hw + 0.022), yE - 0.048, z]]);
        }
        chassis.add(this._buildSmoothLoft(cantRings, matPaint, sx > 0, 1.0, true));

        // Blacked-Out B-Pillar (between front & sliding door) + C-Pillar (between sliding & rear quarter)
        for (const [zb, zt, wP] of [[0.08, 0.06, 0.056], [-0.94, -0.95, 0.052]]) {
          const pR = [
            [[sx * 0.795, 1.080, zb + wP], [sx * 0.795, 1.080, zb - wP]],
            [[sx * 0.726, dRoofY(zt) - 0.01, zt + wP], [sx * 0.726, dRoofY(zt) - 0.01, zt - wP]]
          ];
          chassis.add(this._buildSmoothLoft(pR, matJetBlack, sx > 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(pR, matInteriorDk, sx < 0, 1.0, false));
        }

        // Sculpted Body-Colored Rear D-Pillar Wrapping Around to Tailgate Window!
        const dRings = [];
        for (let di = 0; di <= 5; di++) {
          const u = di / 5;
          const yD = 1.830 + (1.100 - 1.830) * u;
          const zSide = -1.86 + (-2.08 - (-1.86)) * u, xSide = 0.718 + ((dRearCornerX - 0.020) - 0.718) * u;
          const zBack = -1.94 + (dRearZ(0.92, 1.0) + 0.010 - (-1.94)) * u, xBack = 0.688 + ((dRearCornerX - 0.020) * 0.92 - 0.688) * u;
          dRings.push([[sx * xSide, yD, zSide + 0.16], [sx * (xSide + 0.005), yD, zSide], [sx * xBack, yD, zBack]]);
        }
        chassis.add(this._buildSmoothLoft(dRings, matPaint, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(dRings, matInteriorDk, sx > 0, 1.0, false));

        // Front Door Glass (w/ Black Vertical Divider for the Signature L400 Triangular Front Quarter Window!)
        const fGlass = [
          [[sx * 0.792, 1.072, 1.28], [sx * 0.726, 1.805, 0.68]],
          [[sx * 0.796, 1.080, 0.12], [sx * 0.726, 1.842, 0.10]]
        ];
        chassis.add(this._buildSmoothLoft(fGlass, matDelicaGlass, sx < 0, 1.0, false));
        const qtrDiv = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.44, 0.026), matJetBlack);
        qtrDiv.position.set(sx * 0.776, 1.30, 0.96); qtrDiv.rotation.z = sx * 0.08; chassis.add(qtrDiv);
        const sillRub = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.026, 3.16), matJetBlack);
        sillRub.position.set(sx * 0.802, 1.086, -0.30); chassis.add(sillRub);

        // Dark Privacy Tinted Sliding-Door & Rear Quarter Windows (continuous flush L400 band!)
        const rGlass = [
          [[sx * 0.796, 1.080,  0.04], [sx * 0.726, 1.842,  0.02]],
          [[sx * 0.796, 1.086, -0.92], [sx * 0.726, 1.840, -0.92]],
          [[sx * 0.792, 1.096, -1.86], [sx * 0.718, 1.812, -1.74]]
        ];
        chassis.add(this._buildSmoothLoft(rGlass, matPrivacyGlass, sx < 0, 1.0, false));

        // ICONIC SIDE-BY-SIDE BLACK POCKET DOOR HANDLES FLANKING THE B-PILLAR (exact L400 cue!)
        for (const hz of [0.22, -0.06]) {
          const xD = dSideX(hz, 0.86);
          const hBox = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.072, 0.125), matMatteBlk);
          hBox.position.set(sx * (xD + 0.008), 0.965, hz); chassis.add(hBox);
        }

        // RECESSED HORIZONTAL SLIDING-DOOR RAIL GROOVE ON REAR QUARTER PANEL!
        const railGroove = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.028, 1.12), matShutline);
        railGroove.position.set(sx * (dSideX(-1.45, 0.62) + 0.004), 0.835, -1.46); chassis.add(railGroove);

        // Oval Amber Fender Side Repeater Blinker
        const sRep = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), matAmberLens);
        sRep.scale.set(0.45, 0.65, 1.45);
        sRep.position.set(sx * (dSideX(1.36, 0.78) + 0.008), 0.905, 1.36); chassis.add(sRep);

        // Door Shutline Seams
        for (const sz of [1.14, 0.08, -0.94]) {
          const yb = dBotY(sz), yt = dBeltY(sz);
          const sR = [];
          for (let si = 0; si <= 6; si++) {
            const u = 0.06 + 0.90 * (si / 6);
            sR.push([[sx * (dSideX(sz, u) + 0.004), yb + (yt - yb) * u, sz - 0.004], [sx * (dSideX(sz, u) + 0.004), yb + (yt - yb) * u, sz + 0.004]]);
          }
          chassis.add(this._buildSmoothLoft(sR, matShutline, sx < 0, 1.0, false));
        }

        // Matte-Black Rectangular L400 Wing Mirrors Mounted at Front Quarter Corner
        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.79, 1.16, 0.94);
        const mArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.040, 0.055), matMatteBlk);
        mArm.position.set(sx * 0.045, -0.012, 0); mGrp.add(mArm);
        const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.195, 0.078), matMatteBlk);
        mHead.position.set(sx * 0.125, 0.045, -0.01); mHead.castShadow = true; mGrp.add(mHead);
        chassis.add(mGrp);

        // Solid Dark Interior Cabin Liner Walls (zero see-through hollowness!)
        const dc = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.72, 2.02), matInteriorDk);
        dc.position.set(sx * 0.79, 0.70, 0.08); chassis.add(dc);
        const cargoWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 1.15), matInteriorDk);
        cargoWall.position.set(sx * 0.77, 0.94, -1.45); chassis.add(cargoWall);
      }

      // Solid Interior Floor, Bulkheads, Under-Mounted Spare Tire & 2nd/3rd-Row Passenger Seats!
      const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 3.92), matMatteBlk); floorDeck.position.set(0, 0.38, 0.0); chassis.add(floorDeck);
      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.72, 0.08), matInteriorDk); fw.position.set(0, 0.70, 1.32); chassis.add(fw);
      const rearIn = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.68, 0.06), matInteriorDk); rearIn.position.set(0, 0.74, -2.10); chassis.add(rearIn);
      for (const rz of [-0.52, -1.46]) {
        const sb = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 0.44), matSeatCloth); sb.position.set(0, 0.68, rz); chassis.add(sb);
        const bk = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.48, 0.11), matSeatCloth); bk.position.set(0, 0.96, rz - 0.18); bk.rotation.x = -0.14; chassis.add(bk);
      }
      const underSpare = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.21, 16), matMatteBlk);
      underSpare.position.set(0, 0.28, -1.72); chassis.add(underSpare);

      // 5. ICONIC L400 REAR: 2-TIER WRAP-AROUND AMBER/RED/WHITE TAILLIGHTS, CENTER HANDLE,
      //    RECESSED PLATE POCKET, BLACK BUMPER STEP PAD & TWIN LOWER REFLECTORS!
      {
        // Center Matte-Black Tailgate Handle / Garnish Bar + Recessed License Plate Alcove
        const tgBar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.068, 0.036), matMatteBlk);
        tgBar.position.set(0, 0.875, -2.195); chassis.add(tgBar);
        const pAlc = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.185, 0.024), matJetBlack);
        pAlc.position.set(0, 0.730, -2.192); chassis.add(pAlc);

        // Textured Black Center Rear Bumper Step Pad
        const stepPad = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.028, 0.14), matMatteBlk);
        stepPad.position.set(0, 0.565, -2.212); chassis.add(stepPad);

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;

          // Iconic L400 Horizontal 2-Tier Wrap-Around Taillight (tucked flush into rear corner!)
          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.595, 1.005, -2.128);
          tlGrp.rotation.y = sx * -0.16;
          tlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.175, 0.056), matJetBlack));
          // Upper Full-Width Amber Turn Signal Band
          const ambTop = new THREE.Mesh(new THREE.BoxGeometry(0.365, 0.074, 0.058), matAmberLens);
          ambTop.position.set(0, 0.044, -0.005); tlGrp.add(ambTop);
          // Lower Outer Ruby-Red Brake/Tail Lens
          const redBot = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.080, 0.058), tMat);
          redBot.position.set(sx * 0.054, -0.042, -0.005); tlGrp.add(redBot);
          // Lower Inner Clear/White Reverse Lamp
          const revIn = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.076, 0.058), matReverse);
          revIn.position.set(sx * -0.128, -0.042, -0.005); tlGrp.add(revIn);
          chassis.add(tlGrp);

          // Twin Slim Red Rear Bumper Reflectors
          const bRef = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.042, 0.020), matRedRefl);
          bRef.position.set(sx * 0.56, 0.475, -2.222); chassis.add(bRef);
        }
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.32, 0.80);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("delica", { arch: "overland", style: "overland_util",  rhd: true,  beltY: 1.07, roofY: 1.84, seatZ:  0.54, yFloor: 0.56, cabW: 1.48, windZ: 1.18, windY: 1.45, windTilt: -0.68, dashDrop: 0.060, dashBack: 0.05 });
