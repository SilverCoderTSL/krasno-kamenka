// Auto-modularized vehicle builder: toyota_coaster (Oregga Coaster B50 (4.2D Minibus))
KK.VehicleBuilder.registerCar("toyota_coaster", function(ctx) {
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
      // OREGGA COASTER B50 (1:1 3RD-GEN TOYOTA COASTER LONG-WHEELBASE MINIBUS!)
      // Length: 6,990 mm | Width: 2,035 mm | Height: 2,600 mm | WB: 3,935 mm
      // ======================================================================
      plateText = "COAST-50"; roundHL = false; hlY = 0.88; hlZ = 3.45; hlSpread = 0.76;

      matPaint.roughness = 0.22;
      matPaint.metalness = 0.16;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matWhiteSkirt = new THREE.MeshStandardMaterial({ color: 0xf0efe8, roughness: 0.22, metalness: 0.12 });
      const matGoldPin    = new THREE.MeshStandardMaterial({ color: 0x8a6d43, roughness: 0.34, metalness: 0.32 });
      const matCharcoal   = new THREE.MeshStandardMaterial({ color: 0x20242a, roughness: 0.68, metalness: 0.22 });
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x0e1116, roughness: 0.18, metalness: 0.42 });
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xeef4fa, emissive: 0x3a4350, emissiveIntensity: 0.34,
        roughness: 0.15, metalness: 0.50
      });
      const matClearChrome = new THREE.MeshStandardMaterial({
        color: 0xd0dce8, emissive: 0x202834, emissiveIntensity: 0.24,
        roughness: 0.14, metalness: 0.48
      });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x282a2c, roughness: 0.90, metalness: 0.05, side: THREE.DoubleSide });
      const matCoachSeat  = new THREE.MeshStandardMaterial({ color: 0x5c6870, roughness: 0.88, metalness: 0.04 });
      const matSeatCover  = new THREE.MeshStandardMaterial({ color: 0xdad4c4, roughness: 0.86, metalness: 0.04 });
      const matCurtain    = new THREE.MeshStandardMaterial({ color: 0xd4cbb6, roughness: 0.92, side: THREE.DoubleSide });
      const matShutline   = new THREE.MeshBasicMaterial({ color: 0x1b1f26 });
      const matAmber      = new THREE.MeshBasicMaterial({ color: 0xf48a0c });
      const matFogLens    = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0x45566a, roughness: 0.16, metalness: 0.30 });
      const matHeadGlass  = new THREE.MeshStandardMaterial({
        color: 0xdcf0ff, roughness: 0.05, metalness: 0.30,
        transparent: true, opacity: 0.24, depthWrite: false
      });
      const matBusGlass   = new THREE.MeshStandardMaterial({
        color: 0x224c66, emissive: 0x04121c, emissiveIntensity: 0.18,
        roughness: 0.05, metalness: 0.62,
        transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide
      });

      const garCv = document.createElement("canvas");
      garCv.width = 512; garCv.height = 80;
      const gCtx = garCv.getContext("2d");
      const gGr = gCtx.createLinearGradient(0, 0, 0, 80);
      gGr.addColorStop(0.0, "#eef3f8"); gGr.addColorStop(0.5, "#b8c0c8"); gGr.addColorStop(1.0, "#dce2e8");
      gCtx.fillStyle = gGr; gCtx.fillRect(0, 0, 512, 80);
      gCtx.fillStyle = "#363c44"; gCtx.font = "900 38px sans-serif"; gCtx.textAlign = "center"; gCtx.textBaseline = "middle";
      gCtx.fillText("O R E G G A  B 5 0", 256, 42);
      const matRearGarnish = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(garCv), emissive: 0x242a32, emissiveIntensity: 0.24,
        roughness: 0.20, metalness: 0.44
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matWhiteSkirt, matGoldPin, matCharcoal, matJetBlack, matBrightChrome, matClearChrome, matRearGarnish, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const cHW = (z) => {
        let hw = 1.017;
        if (z > 3.12) hw -= 0.140 * Math.pow(clamp01((z - 3.12) / 0.34), 2.0);
        if (z < -3.14) hw -= 0.105 * Math.pow(clamp01((-3.14 - z) / 0.32), 2.0);
        return hw;
      };
      const cBotY = (z) => {
        let y = 0.355;
        if (z > 3.10) y += 0.045 * sstep(3.10, 3.46, z);
        else if (z < -3.05) y += 0.045 * sstep(-3.05, -3.46, z);
        for (const az of [1.965, -1.970]) {
          const d = Math.abs(z - az);
          if (d < 0.470) y = Math.max(y, 0.340 + Math.sqrt(Math.max(0, 0.470 * 0.470 - d * d)));
        }
        return y;
      };
      const cBeltY = (z) => (z > 3.05 ? (1.335 - 0.055 * clamp01((z - 3.05) / 0.41)) : 1.335);
      const cFrontZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const rake = (u < 0.25) ? 0.018 * Math.sin((u / 0.25) * Math.PI * 0.5) : (0.018 - 0.075 * ((u - 0.25) / 0.75));
        const tipZ = 3.485 + rake * cFade;
        return tipZ - (tipZ - 3.340) * (tx * tx);
      };
      const cRearZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const tipZ = -3.485 + 0.025 * u * cFade;
        return tipZ - (tipZ - (-3.360)) * (tx * tx);
      };
      const cSideX = (z, u) => {
        const hw = cHW(z);
        const inArch = (Math.abs(z - 1.965) < 0.470) || (Math.abs(z + 1.970) < 0.470);
        const tuckBot = inArch ? 0.012 : 0.032;
        return hw - tuckBot * Math.pow(1 - u, 1.9) + 0.014 * Math.sin(u * Math.PI) - 0.012 * Math.pow(u, 2.5);
      };

      const zStations = [
        -3.46, -3.28, -3.04, -2.62, -2.47,
        -2.440, -2.38, -2.28, -2.14, -1.970, -1.80, -1.66, -1.56, -1.500,
        -1.42, -0.90, -0.35, 0.20, 0.75, 1.30, 1.46,
        1.495, 1.56, 1.66, 1.80, 1.965, 2.13, 2.27, 2.37, 2.435,
        2.56, 2.90, 3.16, 3.34, 3.46
      ];

      // 1. SINGLE 360° WATERTIGHT LOWER BUS HULL + TWO-TONE PEARL-WHITE SKIRT!
      {
        const vSteps = 12, nEnd = 16;
        const hullRings = [];
        const pushFrontCol = (tx) => {
          const yB = 0.40, yT = cBeltY(3.46), ring = [];
          for (let j = 0; j <= vSteps; j++) { const u = j / vSteps; ring.push([tx * cSideX(3.46, u), yB + (yT - yB) * u, cFrontZ(tx, u)]); }
          hullRings.push(ring);
        };
        const pushRearCol = (tx) => {
          const yB = 0.40, yT = 1.335, ring = [];
          for (let j = 0; j <= vSteps; j++) { const u = j / vSteps; ring.push([tx * cSideX(-3.46, u), yB + (yT - yB) * u, cRearZ(tx, u)]); }
          hullRings.push(ring);
        };
        const pushSideCol = (sx, z) => {
          const yb = cBotY(z), yt = cBeltY(z), spanY = Math.max(0.08, yt - yb), ring = [];
          for (let j = 0; j <= vSteps; j++) { const u = j / vSteps; ring.push([sx * cSideX(z, u), yb + spanY * u, z]); }
          hullRings.push(ring);
        };
        for (let i = 0; i <= nEnd; i++) pushFrontCol(1.0 - (2.0 * i) / nEnd);
        for (let zi = zStations.length - 2; zi >= 1; zi--) pushSideCol(-1, zStations[zi]);
        for (let i = 0; i <= nEnd; i++) pushRearCol(-1.0 + (2.0 * i) / nEnd);
        for (let zi = 1; zi <= zStations.length - 2; zi++) pushSideCol(1, zStations[zi]);
        hullRings.push(hullRings[0]);
        chassis.add(this._buildSmoothLoft(hullRings, matPaint, true, 1.8, true));

        for (const sx of [-1, 1]) {
          for (const [zA, zB] of [[-3.38, -2.47], [-1.47, 1.47], [2.46, 3.36]]) {
            const skR = [], pinR = [];
            for (let k = 0; k <= 8; k++) {
              const z = zA + (zB - zA) * (k / 8);
              const yb = cBotY(z), yt = cBeltY(z), spanY = Math.max(0.08, yt - yb);
              const ringS = [];
              for (let j = 0; j <= 4; j++) {
                const py = yb + (0.76 - yb) * (j / 4);
                ringS.push([sx * (cSideX(z, clamp01((py - yb) / spanY)) + 0.008), py, z]);
              }
              skR.push(ringS);
              pinR.push([
                [sx * (cSideX(z, clamp01((0.76 - yb) / spanY)) + 0.011), 0.76, z],
                [sx * (cSideX(z, clamp01((0.83 - yb) / spanY)) + 0.011), 0.83, z]
              ]);
            }
            chassis.add(this._buildSmoothLoft(skR, matWhiteSkirt, sx > 0, 1.0, false));
            chassis.add(this._buildSmoothLoft(pinR, matGoldPin, sx > 0, 1.0, false));
          }
        }
        const fSkR = [], rSkR = [];
        for (let j = 0; j <= 12; j++) {
          const tx = -0.96 + (1.92 * j) / 12;
          fSkR.push([[tx * cSideX(3.46, 0.02), 0.41, cFrontZ(tx, 0.02) + 0.010], [tx * cSideX(3.46, 0.34), 0.73, cFrontZ(tx, 0.34) + 0.010]]);
          rSkR.push([[tx * cSideX(-3.46, 0.02), 0.41, cRearZ(tx, 0.02) - 0.010], [tx * cSideX(-3.46, 0.32), 0.71, cRearZ(tx, 0.32) - 0.010]]);
        }
        chassis.add(this._buildSmoothLoft(fSkR, matWhiteSkirt, false, 1.0, false));
        chassis.add(this._buildSmoothLoft(rSkR, matWhiteSkirt, true, 1.0, false));
      }

      // 2. COASTER B50 FRONT: 4-SLAT CHARCOAL GRILLE, WIDE CRYSTAL HEADLIGHTS & FOG PODS!
      {
        const fCowlR = [];
        for (let j = 0; j <= 12; j++) {
          const tx = -0.84 + (1.68 * j) / 12;
          const xW = tx * cHW(3.46);
          fCowlR.push([[xW, 1.14, cFrontZ(tx, 0.86) + 0.010], [xW, 1.32, cFrontZ(tx, 1.0) + 0.010]]);
        }
        chassis.add(this._buildSmoothLoft(fCowlR, matJetBlack, false, 1.0, false));

        const grBack = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -0.52 + (1.04 * j) / 10;
          const xTop = tx * cHW(3.46), xBot = xTop * 0.92;
          grBack.push([[xBot, 0.755, cFrontZ(tx * 0.92, 0.40) + 0.012], [xTop, 0.985, cFrontZ(tx, 0.66) + 0.012]]);
        }
        chassis.add(this._buildSmoothLoft(grBack, matJetBlack, false, 1.0, false));
        for (const gy of [0.955, 0.895, 0.835, 0.775]) {
          const sR = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -0.50 + (1.00 * j) / 10;
            const zS = cFrontZ(tx, clamp01((gy - 0.40) / 0.88)) + 0.018;
            sR.push([[tx * cHW(3.46), gy - 0.012, zS], [tx * cHW(3.46), gy + 0.012, zS]]);
          }
          chassis.add(this._buildSmoothLoft(sR, matCharcoal, false, 1.0, false));
        }

        const loSlot = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.075, 0.032), matJetBlack);
        loSlot.position.set(0, 0.545, 3.495); chassis.add(loSlot);

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          const fgPod = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.095, 0.028), matJetBlack);
          fgPod.position.set(sx * 0.70, 0.565, cFrontZ(sx * 0.72, 0.18) + 0.014); fgPod.rotation.y = sx * 0.22; chassis.add(fgPod);
          const fgBulb = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.026, 14), matFogLens);
          fgBulb.rotation.x = Math.PI / 2; fgBulb.position.set(sx * 0.74, 0.565, cFrontZ(sx * 0.76, 0.18) + 0.020); chassis.add(fgBulb);

          const hlGrp = new THREE.Group();
          hlGrp.position.set(sx * 0.725, 0.875, cFrontZ(sx * 0.78, 0.54) + 0.016);
          hlGrp.rotation.y = sx * 0.22;
          hlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.195, 0.048), matCharcoal));
          const hlBowl = new THREE.Mesh(new THREE.BoxGeometry(0.395, 0.172, 0.024), matClearChrome);
          hlBowl.position.z = 0.016; hlGrp.add(hlBowl);
          for (const ox of [-0.095 * sx, 0.045 * sx]) {
            const rf = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.008, 8, 16), matBrightChrome);
            rf.position.set(ox, 0, 0.028); hlGrp.add(rf);
            const bl = new THREE.Mesh(new THREE.SphereGeometry(0.050, 12, 8), sideLensMat);
            bl.scale.set(1, 0.94, 0.45); bl.position.set(ox, 0, 0.028); hlGrp.add(bl);
          }
          const ambTurn = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.145, 0.022), matAmber);
          ambTurn.position.set(sx * 0.160, 0, 0.026); hlGrp.add(ambTurn);
          const hlCov = new THREE.Mesh(new THREE.BoxGeometry(0.405, 0.182, 0.016), matHeadGlass);
          hlCov.position.z = 0.036; hlGrp.add(hlCov);
          chassis.add(hlGrp);
        }
      }

      // 3. WATERTIGHT HIGH-ROOF COACH GREENHOUSE, BI-FOLD DOOR, CURTAINS & 6-ROW SEATS!
      const cRoofY = 2.385;
      {
        const nRX = 14;
        const wsRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 3.38 + (3.08 - 3.38) * v, yW = 1.295 + (2.215 - 1.295) * v, hwW = 0.960 + (0.865 - 0.960) * v;
          const rW = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.024 * (1 - tx * tx), zW + 0.072 * (1 - tx * tx)]);
          }
          wsRings.push(rW);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matBusGlass, true, 1.0, false));
        for (const wx of [-0.42, 0.36]) {
          const wip = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.022, 0.020), matJetBlack);
          wip.position.set(wx, 1.355, 3.448); wip.rotation.z = 0.05; chassis.add(wip);
        }

        const browRings = [];
        for (let row = 0; row <= 4; row++) {
          const v = row / 4;
          const zB = 3.08 + (2.68 - 3.08) * v, yB = 2.210 + (cRoofY - 2.210) * Math.pow(v, 0.72), hwB = 0.875 + (0.895 - 0.875) * v;
          const rB = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rB.push([tx * hwB, yB + 0.048 * (1 - tx * tx), zB + 0.068 * (1 - 0.4 * v) * (1 - tx * tx)]);
          }
          browRings.push(rB);
        }
        chassis.add(this._buildSmoothLoft(browRings, matPaint, true, 1.0, true));
        for (const sx of [-1, 1]) {
          const vent = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.085, 0.055), matCharcoal);
          vent.position.set(sx * 0.28, 2.295, 3.04); vent.rotation.x = -0.45; chassis.add(vent);
        }

        const rZ = [2.68, 1.75, 0.65, -0.45, -1.55, -2.65, -3.26];
        const roofRings = [], headRings = [];
        for (let ri = 0; ri < rZ.length; ri++) {
          const zB = rZ[ri], uR = ri / (rZ.length - 1);
          const rB = -0.055 * Math.pow(uR, 2.4);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const dome = 0.054 * Math.sqrt(Math.max(0, 1 - 0.84 * tx * tx));
            rT.push([tx * 0.905, cRoofY + dome, zB + rB * (1 - tx * tx)]);
            rH.push([tx * 0.880, cRoofY - 0.032 + dome, zB + rB * (1 - tx * tx)]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.8, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));
        for (const rx of [-0.52, -0.26, 0.0, 0.26, 0.52]) {
          const rr = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.014, 5.45), matPaint);
          rr.position.set(rx, 2.435, -0.25); chassis.add(rr);
        }
        const hatch = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.048, 0.82), matCharcoal);
        hatch.position.set(0, 2.452, -0.88); chassis.add(hatch);

        const rBrowR = [];
        for (let row = 0; row <= 3; row++) {
          const v = row / 3;
          const zR = -3.26 + (-3.40 - (-3.26)) * v, yR = cRoofY + (2.18 - cRoofY) * Math.pow(v, 1.2), hwR = 0.905 + (0.875 - 0.905) * v;
          const rRow = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rRow.push([tx * hwR, yR + 0.042 * (1 - tx * tx), zR - 0.042 * (1 - tx * tx)]);
          }
          rBrowR.push(rRow);
        }
        chassis.add(this._buildSmoothLoft(rBrowR, matPaint, true, 1.0, true));

        for (const sx of [-1, 1]) {
          const dually = new THREE.Mesh(new THREE.CylinderGeometry(0.388, 0.388, 0.21, 20), matCharcoal);
          dually.rotation.z = Math.PI / 2; dually.position.set(sx * 0.59, 0.23, -1.970); chassis.add(dually);

          const aR = [
            [[sx * 0.92, 1.29, 3.38], [sx * 0.995, 1.29, 3.34], [sx * 1.005, 1.29, 3.16]],
            [[sx * 0.83, 2.22, 3.08], [sx * 0.905, 2.22, 3.04], [sx * 0.920, 2.22, 2.86]]
          ];
          chassis.add(this._buildSmoothLoft(aR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(aR, matInteriorDk, sx < 0, 1.0, false));

          const roofEdgeY = cRoofY + 0.054 * Math.sqrt(1 - 0.84);
          const cantR = [
            [[sx * 0.875, 2.215,  3.08], [sx * 0.918, 2.180,  3.06]],
            [[sx * 0.882, 2.310,  2.96], [sx * 0.922, 2.180,  2.96]],
            [[sx * 0.892, 2.370,  2.82], [sx * 0.924, 2.180,  2.82]],
            [[sx * 0.905, roofEdgeY,  2.68], [sx * 0.925, 2.180,  2.68]],
            [[sx * 0.905, roofEdgeY,  0.00], [sx * 0.925, 2.180,  0.00]],
            [[sx * 0.905, roofEdgeY, -3.26], [sx * 0.925, 2.180, -3.26]],
            [[sx * 0.892, 2.320, -3.33], [sx * 0.910, 2.180, -3.33]],
            [[sx * 0.875, 2.180, -3.40], [sx * 0.892, 2.180, -3.40]]
          ];
          chassis.add(this._buildSmoothLoft(cantR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(cantR, matInteriorDk, sx < 0, 1.0, false));

          const dR = [
            [[sx * 1.00, 1.32, -3.14], [sx * 0.96, 1.32, -3.44], [sx * 0.76, 1.32, -3.47]],
            [[sx * 0.91, 2.20, -3.10], [sx * 0.88, 2.20, -3.38], [sx * 0.74, 2.20, -3.41]]
          ];
          chassis.add(this._buildSmoothLoft(dR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(dR, matInteriorDk, sx < 0, 1.0, false));

          const sill = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.038, 6.42), matJetBlack);
          sill.position.set(sx * 0.985, 1.335, 0.02); chassis.add(sill);

          const sideG = [
            [[sx * 0.990, 1.32,  3.18], [sx * 0.918, 2.19,  2.88]],
            [[sx * 0.990, 1.32, -3.16], [sx * 0.918, 2.19, -3.12]]
          ];
          chassis.add(this._buildSmoothLoft(sideG, matBusGlass, sx < 0, 1.0, false));

          for (const pz of [2.02, 1.18, 0.14, -0.94, -2.02, -3.12]) {
            const mul = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.89, 0.075), matJetBlack);
            mul.position.set(sx * 0.960, 1.76, pz); mul.rotation.z = sx * 0.08; chassis.add(mul);
          }
          const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.028, 4.30), matBrightChrome);
          hBar.position.set(sx * 0.942, 1.98, -0.96); chassis.add(hBar);

          for (const cz of [0.66, -0.40, -1.48, -2.56]) {
            const curt = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.78, 0.24), matCurtain);
            curt.position.set(sx * 0.88, 1.74, cz + 0.36); chassis.add(curt);
          }

          for (const mz of [1.42, -0.68, -2.68]) {
            const mk = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.042, 0.088), matAmber);
            mk.position.set(sx * 1.022, 0.62, mz); chassis.add(mk);
          }

          const dc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.96, 2.94), matInteriorDk);
          dc.position.set(sx * 0.94, 0.84, 0.0); chassis.add(dc);
          const rWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.96, 0.94), matInteriorDk);
          rWall.position.set(sx * 0.92, 0.84, -2.92); chassis.add(rWall);
        }

        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.82, 0.78), matJetBlack);
        doorFrame.position.set(-0.995, 1.28, 1.02); chassis.add(doorFrame);
        for (const dz of [1.20, 0.84]) {
          const dGlass = new THREE.Mesh(new THREE.BoxGeometry(0.062, 1.56, 0.30), matBusGlass);
          dGlass.position.set(-0.998, 1.32, dz); chassis.add(dGlass);
        }
        const peepGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.24), matBusGlass);
        peepGlass.rotation.y = -Math.PI / 2; peepGlass.position.set(-1.018, 1.12, 2.86); chassis.add(peepGlass);
        for (const [dy, dz, wP, hP] of [[0.12, 0, 0.40, 0.022], [-0.12, 0, 0.40, 0.022], [0, 0.19, 0.022, 0.26], [0, -0.19, 0.022, 0.26]]) {
          const pBar = new THREE.Mesh(new THREE.BoxGeometry(0.024, hP, wP), matJetBlack);
          pBar.position.set(-1.016, 1.12 + dy, 2.86 + dz); chassis.add(pBar);
        }

        const drvH = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.045, 0.14), matJetBlack);
        drvH.position.set(1.022, 1.12, 2.15); chassis.add(drvH);
        const acVentBg = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.24, 0.72), matJetBlack);
        acVentBg.position.set(1.020, 0.58, 0.48); chassis.add(acVentBg);
        for (let vi = -3; vi <= 3; vi++) {
          const sl = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.016, 0.68), matBrightChrome);
          sl.position.set(1.022, 0.58 + vi * 0.032, 0.48); chassis.add(sl);
        }

        const lmArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.04), matJetBlack);
        lmArm.position.set(1.06, 1.56, 3.02); chassis.add(lmArm);
        const lmHead = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.28, 0.065), matJetBlack);
        lmHead.position.set(1.14, 1.56, 3.04); chassis.add(lmHead);

        const rmCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.98, 1.48, 3.24),
          new THREE.Vector3(-1.12, 1.62, 3.62),
          new THREE.Vector3(-1.02, 2.18, 3.44),
          new THREE.Vector3(-0.92, 2.22, 3.12)
        ]);
        chassis.add(new THREE.Mesh(new THREE.TubeGeometry(rmCurve, 16, 0.015, 6, false), matJetBlack));
        const rmHead = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.30, 0.065), matJetBlack);
        rmHead.position.set(-1.13, 1.66, 3.62); chassis.add(rmHead);
        const rmSpot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.032, 16), matJetBlack);
        rmSpot.rotation.x = Math.PI / 2 + 0.35; rmSpot.position.set(-0.94, 2.22, 3.46); chassis.add(rmSpot);

        const busFloor = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.08, 6.52), matInteriorDk);
        busFloor.position.set(0, 0.62, -0.02); chassis.add(busFloor);
        for (let rz = 1.65; rz >= -2.65; rz -= 0.86) {
          for (const sx of [-0.52, 0.52]) {
            const csh = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.44), matCoachSeat); csh.position.set(sx, 0.94, rz + 0.16); chassis.add(csh);
            const bck = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.66, 0.12), matCoachSeat); bck.position.set(sx, 1.28, rz - 0.04); bck.rotation.x = -0.10; chassis.add(bck);
            const hcv = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.13), matSeatCover); hcv.position.set(sx, 1.50, rz - 0.06); hcv.rotation.x = -0.10; chassis.add(hcv);
          }
        }
      }

      // 4. COASTER B50 REAR: PANORAMIC REAR WINDOW, BACKING MIRROR & SPLIT CLEAR-OVER-RED TAILLIGHTS!
      {
        const rwR = [
          [[-0.76, 1.335, -3.465], [0.76, 1.335, -3.465]],
          [[-0.74, 2.185, -3.405], [0.74, 2.185, -3.405]]
        ];
        chassis.add(this._buildSmoothLoft(rwR, matBusGlass, false, 1.0, false));
        const rwBotG = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.044, 0.044), matJetBlack); rwBotG.position.set(0, 1.345, -3.462); chassis.add(rwBotG);
        const rwTopG = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.044, 0.044), matJetBlack); rwTopG.position.set(0, 2.180, -3.405); chassis.add(rwTopG);
        for (const sx of [-1, 1]) {
          const rwSideG = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.86, 0.044), matJetBlack);
          rwSideG.position.set(sx * 0.755, 1.760, -3.435); rwSideG.rotation.x = 0.07; chassis.add(rwSideG);
        }
        const r3rd = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.032, 0.024), matTaillightL);
        r3rd.position.set(0, 2.21, -3.442); chassis.add(r3rd);
        const rWip = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.022, 0.020), matJetBlack);
        rWip.position.set(-0.18, 1.56, -3.478); rWip.rotation.z = 0.42; chassis.add(rWip);
        const bArm = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.22, 0.16), matJetBlack);
        bArm.position.set(-0.22, 2.10, -3.52); chassis.add(bArm);
        const bMir = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.034, 14), matJetBlack);
        bMir.scale.set(1.25, 0.80, 1.0); bMir.rotation.x = Math.PI / 2 - 0.35;
        bMir.position.set(-0.18, 1.98, -3.56); chassis.add(bMir);

        const rHatchSeam = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.58, 0.012), matShutline);
        rHatchSeam.position.set(0, 0.96, -3.474); chassis.add(rHatchSeam);
        const rHatchPanel = new THREE.Mesh(new THREE.BoxGeometry(1.13, 0.55, 0.014), matPaint);
        rHatchPanel.position.set(0, 0.96, -3.476); chassis.add(rHatchPanel);
        const garBar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.072, 0.022), matRearGarnish);
        garBar.rotation.y = Math.PI; garBar.position.set(0, 0.975, -3.488); chassis.add(garBar);
        const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.175, 0.016), matJetBlack);
        pFrame.position.set(0, 0.840, -3.480); chassis.add(pFrame);

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.775, 0.845, -3.455);
          tlGrp.rotation.y = sx * -0.10;
          tlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.355, 0.245, 0.052), matJetBlack));
          const upClr = new THREE.Mesh(new THREE.BoxGeometry(0.330, 0.092, 0.022), matClearChrome);
          upClr.position.set(0, 0.058, -0.026); tlGrp.add(upClr);
          const revCore = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.068, 0.024), matReverse);
          revCore.position.set(sx * -0.06, 0.058, -0.028); tlGrp.add(revCore);
          const loRed = new THREE.Mesh(new THREE.BoxGeometry(0.330, 0.118, 0.024), tMat);
          loRed.position.set(0, -0.052, -0.026); tlGrp.add(loRed);
          chassis.add(tlGrp);
        }
      }

      hoodPivot.position.set(0, 1.32, 3.24);
      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.34, 0.82);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("toyota_coaster", { arch: "overland", style: "minibus",        rhd: true,  beltY: 1.32, roofY: 2.38, seatZ:  2.52, yFloor: 0.82, cabW: 1.84, windZ: 3.30, windY: 1.82, windTilt: -0.22, dashDrop: 0.06, dashBack: 0.05 });
