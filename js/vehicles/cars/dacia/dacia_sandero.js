// Auto-modularized vehicle builder: dacia_sandero (GD Niws Sandera (Captain Slow's Special))
KK.VehicleBuilder.registerCar("dacia_sandero", function(ctx) {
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
      // GD NIWS SANDERA (1:1 CAPTAIN SLOW'S IRON BLUE DACIA SANDERO!)
      // Length: 4,088 mm | Width: 1,780 mm | Height: 1,499 mm | WB: 2,604 mm
      // Track: 1,520 mm (±0.760 m) | Tires: 195/65R15 on Silver 5-Spoke Hubcaps
      // ======================================================================
      plateText = "GD-NIWS"; roundHL = false; hlY = 0.68; hlZ = 1.96; hlSpread = 0.62;

      matPaint.roughness = 0.15;
      matPaint.metalness = 0.28;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matBlackTrim  = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.78, metalness: 0.12 });
      const matGlossBlack = new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.18, metalness: 0.44 });
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xeef4fa, emissive: 0x38424f, emissiveIntensity: 0.34,
        roughness: 0.15, metalness: 0.54
      });
      const matClearChrome = new THREE.MeshStandardMaterial({
        color: 0xd0dce8, emissive: 0x202834, emissiveIntensity: 0.24,
        roughness: 0.14, metalness: 0.48
      });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.90, metalness: 0.05, side: THREE.DoubleSide });
      const matClothSeat  = new THREE.MeshStandardMaterial({ color: 0x2f3540, roughness: 0.92, metalness: 0.04 });
      const matDrlWhite   = new THREE.MeshBasicMaterial({ color: 0xf6fbff });
      const matRedRefl    = new THREE.MeshBasicMaterial({ color: 0xd81822 });
      const matFogLens    = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0x45566a, roughness: 0.16, metalness: 0.30 });
      const matHeadGlass  = new THREE.MeshStandardMaterial({
        color: 0xdcf0ff, roughness: 0.05, metalness: 0.30,
        transparent: true, opacity: 0.24, depthWrite: false
      });
      const matHatchGlass = new THREE.MeshStandardMaterial({
        color: 0x204e6b, emissive: 0x04121c, emissiveIntensity: 0.18,
        roughness: 0.05, metalness: 0.64,
        transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide
      });

      const bCv = document.createElement("canvas");
      bCv.width = 256; bCv.height = 48;
      const bCtx = bCv.getContext("2d");
      bCtx.clearRect(0, 0, 256, 48);
      bCtx.fillStyle = "#dce4ee"; bCtx.font = "800 28px sans-serif"; bCtx.textAlign = "center"; bCtx.textBaseline = "middle";
      bCtx.fillText("SANDERA", 128, 26);
      const matSanderaBadge = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(bCv), transparent: true, alphaTest: 0.12,
        roughness: 0.24, metalness: 0.48, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matBlackTrim, matGlossBlack, matBrightChrome, matClearChrome, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const sHW = (z) => {
        let hw = 0.875;
        hw -= 0.012 * Math.exp(-Math.pow((z - 0.05) / 0.68, 2));
        if (z > 1.54) hw -= 0.145 * Math.pow(clamp01((z - 1.54) / 0.42), 2.0);
        if (z < -1.52) hw -= 0.130 * Math.pow(clamp01((-1.52 - z) / 0.42), 1.95);
        return hw;
      };
      const sArchBump = (z, y) => {
        let b = 0;
        for (const az of [1.345, -1.259]) {
          const r = Math.hypot(z - az, y - 0.295);
          if (r > 0.376 && r < 0.480 && y > 0.20) {
            const v = 0.016 * sstep(0.380, 0.402, r) * (1.0 - sstep(0.438, 0.475, r));
            if (v > b) b = v;
          }
        }
        return b;
      };
      const sBeltY = (z) => {
        if (z >= 0.84) {
          const u = clamp01((z - 0.84) / (1.96 - 0.84));
          return 0.895 - 0.180 * Math.pow(u, 1.32) + 0.012 * Math.exp(-Math.pow((z - 1.345) / 0.34, 2));
        }
        return 0.895 + 0.088 * sstep(0.84, -1.94, z);
      };
      const sBotY = (z) => {
        let y = 0.205;
        if (z > 1.66) y += 0.025 * sstep(1.66, 1.96, z);
        else if (z < -1.60) y += 0.045 * sstep(-1.60, -1.94, z);
        for (const az of [1.345, -1.259]) {
          const d = Math.abs(z - az);
          if (d < 0.382) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.382 * 0.382 - d * d)));
        }
        return y;
      };
      const sTopInX = (z) => (z > 0.84 ? (0.74 - 0.08 * clamp01((z - 0.84) / 1.12)) : 0.745);
      const sFrontCornerX = sHW(1.96);
      const sFrontZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const rake = (u < 0.36) ? (0.016 * Math.sin((u / 0.36) * Math.PI * 0.5)) : (0.016 - 0.082 * ((u - 0.36) / 0.64));
        const tipZ = 2.040 + rake * cFade;
        return tipZ - (tipZ - 1.930) * (tx * tx);
      };
      const sRearCornerX = sHW(-1.94);
      const sRearZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const bulge = (u < 0.36) ? (0.042 * Math.sin((u / 0.36) * Math.PI * 0.5)) : (0.042 - 0.055 * ((u - 0.36) / 0.64));
        const tipZ = -2.012 - bulge * cFade;
        return tipZ - (tipZ - (-1.915)) * (tx * tx);
      };
      const sSideX = (z, u) => {
        const hw = sHW(z), yb = sBotY(z), yt = sBeltY(z), py = yb + Math.max(0.08, yt - yb) * u;
        const inArch = (Math.abs(z - 1.345) < 0.382) || (Math.abs(z + 1.259) < 0.382);
        const endFade = sstep(1.96, 1.82, z) * sstep(-1.94, -1.80, z);
        const tuckBot = inArch ? 0.010 : (0.022 + 0.024 * endFade);
        const bulge   = 0.014 + 0.016 * endFade;
        let xMag = hw - tuckBot * Math.pow(1 - u, 2.0) + bulge * Math.sin(u * Math.PI) - 0.026 * Math.pow(u, 2.8);
        xMag += sArchBump(z, py);
        return xMag;
      };

      const zStations = [
        -1.94, -1.80, -1.66,
        -1.640, -1.60, -1.53, -1.44, -1.35, -1.259, -1.16, -1.07, -0.98, -0.91, -0.878,
        -0.82, -0.45, -0.05, 0.35, 0.72, 0.84, 0.94,
        0.964, 1.00, 1.07, 1.16, 1.25, 1.345, 1.44, 1.53, 1.62, 1.69, 1.726,
        1.78, 1.88, 1.96
      ];

      // 1. SINGLE 360° WATERTIGHT IRON BLUE 5-DOOR HATCHBACK HULL
      {
        const vSteps = 12, nEnd = 16;
        const hullRings = [];
        const pushFrontCol = (tx) => {
          const yB = 0.230, yT = 0.715 - 0.008 * (tx * tx), ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) { const u = v / 0.84; ring.push([tx * sSideX(1.96, u), yB + (yT - yB) * u, sFrontZ(tx, u)]); }
            else { const u = (v - 0.84) / 0.16; const x0 = tx * (sFrontCornerX - 0.026), z0 = sFrontZ(tx, 1.0); ring.push([x0 * (1 - 0.05 * u), yT + 0.008 * Math.sin(u * Math.PI), z0 - 0.04 * u]); }
          }
          hullRings.push(ring);
        };
        const pushRearCol = (tx) => {
          const yB = 0.250, yT = 0.982, ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) { const u = v / 0.84; ring.push([tx * sSideX(-1.94, u), yB + (yT - yB) * u, sRearZ(tx, u)]); }
            else { const u = (v - 0.84) / 0.16; const x0 = tx * (sRearCornerX - 0.026), z0 = sRearZ(tx, 1.0); ring.push([x0 * (1 - 0.04 * u), yT, z0 + 0.03 * u]); }
          }
          hullRings.push(ring);
        };
        const pushSideCol = (sx, z) => {
          const hw = sHW(z), yb = sBotY(z), yt = sBeltY(z), inX = sTopInX(z), spanY = Math.max(0.08, yt - yb), ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) { const u = v / 0.84; ring.push([sx * sSideX(z, u), yb + spanY * u, z]); }
            else { const u = (v - 0.84) / 0.16; const edgeX = hw - 0.026; ring.push([sx * (edgeX + (inX - edgeX) * u), yt + 0.012 * Math.sin(u * Math.PI), z]); }
          }
          hullRings.push(ring);
        };
        for (let i = 0; i <= nEnd; i++) pushFrontCol(1.0 - (2.0 * i) / nEnd);
        for (let zi = zStations.length - 2; zi >= 1; zi--) pushSideCol(-1, zStations[zi]);
        for (let i = 0; i <= nEnd; i++) pushRearCol(-1.0 + (2.0 * i) / nEnd);
        for (let zi = 1; zi <= zStations.length - 2; zi++) pushSideCol(1, zStations[zi]);
        hullRings.push(hullRings[0]);
        chassis.add(this._buildSmoothLoft(hullRings, matPaint, true, 1.6, true));
      }

      // 2. MK3 SANDERO FRONT: GLOSS-BLACK UPPER GRILLE, Y-LED DRL HEADLIGHTS & FOG POCKETS!
      {
        const uGrR = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -0.58 + (1.16 * j) / 10;
          const xTop = tx * sFrontCornerX, xBot = xTop * 0.90;
          uGrR.push([[xBot, 0.555, sFrontZ(tx * 0.90, 0.66) + 0.010], [xTop, 0.695, sFrontZ(tx, 0.95) + 0.010]]);
        }
        chassis.add(this._buildSmoothLoft(uGrR, matGlossBlack, false, 1.0, false));
        for (const sx of [-1, 1]) {
          for (const gx of [0.16, 0.30]) {
            const pip = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.014, 0.018), matBrightChrome);
            pip.position.set(sx * gx, 0.630, sFrontZ(sx * gx / sFrontCornerX, 0.80) + 0.016); chassis.add(pip);
          }
        }
        const loDam = [];
        for (let j = 0; j <= 12; j++) {
          const tx = -0.66 + (1.32 * j) / 12;
          const xW = tx * sFrontCornerX;
          loDam.push([[xW, 0.255, sFrontZ(tx, 0.06) + 0.010], [xW, 0.385, sFrontZ(tx, 0.32) + 0.010]]);
        }
        chassis.add(this._buildSmoothLoft(loDam, matBlackTrim, false, 1.0, false));

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          const fgPock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.105, 0.028), matBlackTrim);
          fgPock.position.set(sx * 0.60, 0.375, sFrontZ(sx * 0.80, 0.30) + 0.012); fgPock.rotation.y = sx * 0.28; chassis.add(fgPock);
          const fgBulb = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.024, 14), matFogLens);
          fgBulb.rotation.x = Math.PI / 2; fgBulb.position.set(sx * 0.60, 0.375, sFrontZ(sx * 0.80, 0.30) + 0.018); chassis.add(fgBulb);

          const hlPts = [
            [0.420, sFrontZ(0.58, 0.85) + 0.010, 0.568, 0.692],
            [0.545, sFrontZ(0.75, 0.85) + 0.012, 0.575, 0.702],
            [0.670, sFrontZ(0.92, 0.85) + 0.012, 0.595, 0.715],
            [0.775, 1.885,                       0.635, 0.735],
            [0.830, 1.755,                       0.688, 0.750]
          ];
          const hlBowl = [], hlGlass = [];
          for (let hi = 0; hi < hlPts.length; hi++) {
            const [xm, z, yb, yt] = hlPts[hi], ym = (yb + yt) * 0.5;
            hlBowl.push([[sx * (xm + (hi >= 3 ? 0.004 : 0)), yb, z + (hi <= 2 ? 0.006 : 0)], [sx * (xm + (hi >= 3 ? 0.010 : 0)), ym, z + (hi <= 2 ? 0.010 : 0)], [sx * (xm + (hi >= 3 ? 0.004 : 0)), yt, z]]);
            hlGlass.push([[sx * (xm + (hi >= 3 ? 0.008 : 0)), yb, z + (hi <= 2 ? 0.014 : 0.004)], [sx * (xm + (hi >= 3 ? 0.018 : 0.004)), ym, z + (hi <= 2 ? 0.020 : 0.008)], [sx * (xm + (hi >= 3 ? 0.008 : 0)), yt, z + (hi <= 2 ? 0.008 : 0)]]);
          }
          chassis.add(this._buildSmoothLoft(hlBowl, matGlossBlack, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlGlass, matHeadGlass, sx < 0, 1.0, false));

          const zH = sFrontZ(sx * 0.76, 0.85) + 0.022;
          const drlBar = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.015, 0.016), matDrlWhite);
          drlBar.position.set(sx * 0.525, 0.638, zH); drlBar.rotation.y = sx * 0.24; chassis.add(drlBar);
          const drlY1 = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.015, 0.016), matDrlWhite);
          drlY1.position.set(sx * 0.640, 0.662, zH - 0.022); drlY1.rotation.set(0, sx * 0.34, sx * 0.42); chassis.add(drlY1);
          const drlY2 = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.015, 0.016), matDrlWhite);
          drlY2.position.set(sx * 0.640, 0.618, zH - 0.022); drlY2.rotation.set(0, sx * 0.34, sx * -0.42); chassis.add(drlY2);
          const prj = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 8), sideLensMat);
          prj.scale.set(1, 0.85, 0.50); prj.position.set(sx * 0.565, 0.640, zH - 0.004); chassis.add(prj);
        }
      }

      // 3. OPENING TWIN-CREASE SANDERO HOOD ON `hoodPivot`
      hoodPivot.position.set(0, 0.895, 0.84);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.24, 0.52, 0.80, 1.08];
        const nHX = 12;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1), lzB = hZ[hi], uZ = lzB / 1.08;
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (sFrontZ(tx, 1.0) - 0.035 - 0.84) : (lzB - 0.075 * (tx * tx) * sstep(0.5, 1.0, uZ));
            const wz = 0.84 + lz;
            const hw = isF ? ((sFrontCornerX - 0.026) * 0.96) : (sTopInX(Math.min(1.96, wz)) + 0.038);
            const px = tx * hw;
            const crease = 0.009 * Math.exp(-Math.pow((Math.abs(tx) - 0.52) / 0.10, 2)) * Math.sin(uZ * Math.PI);
            const yT = isF ? (0.715 - 0.008 * (tx * tx) - 0.895 + 0.003) : (sBeltY(Math.min(1.96, wz)) - 0.895 + 0.020 * (1 - tx * tx) + crease);
            tR.push([px, yT, lz]); bR.push([px * 0.985, yT - 0.022, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
      }

      // 4. 100% WATERTIGHT CURVED 5-DOOR HATCHBACK GREENHOUSE + MATTE-BLACK MIRRORS & AERIAL!
      const sRoofY = (z) => 1.362 + 0.024 * Math.sin(clamp01((0.28 - z) / 1.66) * Math.PI);
      const sRoofW = (z) => 0.625 - 0.032 * Math.pow(clamp01((0.28 - z) / 1.66), 1.3);
      {
        const nRX = 12;
        const wsRings = [], roofRings = [], headRings = [], rwRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 0.88 + (0.28 - 0.88) * v, yW = 0.892 + (1.362 - 0.892) * Math.pow(v, 0.92), hwW = 0.750 + (0.625 - 0.750) * v;
          const rW = [], rR = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.020 * (1 - tx * tx), zW + 0.056 * (1 - 0.2 * v) * (1 - tx * tx)]);

            const zTopR = -1.38 - 0.038 * (1 - tx * tx), yTopR = 1.355 + 0.018 * (1 - tx * tx), xTopR = tx * 0.565;
            const zBotR = sRearZ(tx * 0.84, 1.0) + 0.012, yBotR = 0.982, xBotR = tx * 0.640;
            rR.push([xTopR + (xBotR - xTopR) * v, yTopR + (yBotR - yTopR) * v, zTopR + (zBotR - zTopR) * v]);
          }
          wsRings.push(rW); rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matHatchGlass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, matHatchGlass, true, 1.0, false));

        const rZ = [0.28, -0.05, -0.45, -0.90, -1.38];
        for (let ri = 0; ri < rZ.length; ri++) {
          const zB = rZ[ri], uR = ri / (rZ.length - 1), hw = sRoofW(zB), yE = sRoofY(zB);
          const fB = 0.045 * Math.pow(1 - uR, 2.2), rB = -0.038 * Math.pow(uR, 2.2);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX, d = 0.022 * (1 - tx * tx);
            rT.push([tx * hw, yE + d, zB + (fB + rB) * (1 - tx * tx)]);
            rH.push([tx * (hw - 0.016), yE + d - 0.022, zB + (fB + rB) * (1 - tx * tx)]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.036, 0.12), matBlackTrim);
        cowl.position.set(0, 0.896, 0.88); chassis.add(cowl);

        const aerial = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.007, 0.42, 6), matGlossBlack);
        aerial.position.set(0, 1.54, 0.08); aerial.rotation.x = -0.62; chassis.add(aerial);
        const rSpoil = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.052, 0.14), matPaint);
        rSpoil.position.set(0, 1.362, -1.44); rSpoil.rotation.x = -0.14; chassis.add(rSpoil);
        const r3rd = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.020), matTaillightL);
        r3rd.position.set(0, 1.362, -1.512); chassis.add(r3rd);
        const rWip = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.018, 0.016), matGlossBlack);
        rWip.position.set(-0.14, 1.035, -1.895); rWip.rotation.z = 0.12; chassis.add(rWip);

        for (const sx of [-1, 1]) {
          for (const az of [1.345, -1.259]) {
            const aR = [];
            for (let ai = 0; ai <= 16; ai++) {
              const ang = Math.PI * (1 - ai / 16);
              const pz = az + Math.cos(ang) * 0.382, py = 0.295 + Math.sin(ang) * 0.382;
              const xO = sHW(pz) + sArchBump(pz, py + 0.015) - 0.008;
              aR.push([[sx * xO, py, pz], [sx * (xO - 0.105), py - 0.012, pz]]);
            }
            chassis.add(this._buildSmoothLoft(aR, matBlackTrim, sx < 0, 1.0, false));
          }

          const aPil = [];
          for (let k = 0; k <= 5; k++) {
            const v = k / 5;
            const z = 0.88 + (0.28 - 0.88) * v, y = 0.892 + (1.362 - 0.892) * Math.pow(v, 0.92), hw = 0.750 + (0.625 - 0.750) * v;
            aPil.push([[sx * (hw - 0.038), y + 0.008, z + 0.012], [sx * (hw + 0.006), y + 0.004, z], [sx * (hw + 0.002), y - 0.010, z - 0.048]]);
          }
          chassis.add(this._buildSmoothLoft(aPil, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(aPil, matInteriorDk, sx < 0, 1.0, false));

          const cantR = [];
          for (const z of [0.28, -0.08, -0.50, -0.96, -1.38]) {
            const hw = sRoofW(z), yE = sRoofY(z);
            cantR.push([[sx * (hw - 0.015), yE + 0.006, z], [sx * (hw + 0.012), yE - 0.004, z], [sx * (hw + 0.020), yE - 0.042, z]]);
          }
          chassis.add(this._buildSmoothLoft(cantR, matPaint, sx > 0, 1.0, true));

          const bR = [
            [[sx * 0.768, 0.925, -0.06], [sx * 0.768, 0.925, -0.18]],
            [[sx * 0.622, 1.375, -0.08], [sx * 0.622, 1.375, -0.20]]
          ];
          chassis.add(this._buildSmoothLoft(bR, matGlossBlack, sx > 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(bR, matInteriorDk, sx < 0, 1.0, false));

          const cR = [];
          for (let ci = 0; ci <= 6; ci++) {
            const u = ci / 6;
            const yC = 1.362 + (0.975 - 1.362) * u;
            const zF = -1.16 + (-1.36 - (-1.16)) * u, zB = -1.38 + (-1.88 - (-1.38)) * u;
            const xO = 0.595 + (0.760 - 0.595) * u, xI = 0.555 + (0.630 - 0.555) * u;
            cR.push([[sx * xO, yC, zF], [sx * (xO + 0.005), yC, zB], [sx * xI, yC, zB - 0.018]]);
          }
          chassis.add(this._buildSmoothLoft(cR, matPaint, sx < 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(cR, matInteriorDk, sx > 0, 1.0, false));

          const sideG = [
            [[sx * 0.752, 0.895,  0.82], [sx * 0.625, 1.350,  0.24]],
            [[sx * 0.768, 0.925, -0.12], [sx * 0.622, 1.370, -0.14]],
            [[sx * 0.768, 0.968, -1.30], [sx * 0.595, 1.345, -1.14]]
          ];
          chassis.add(this._buildSmoothLoft(sideG, matHatchGlass, sx < 0, 1.0, false));
          const qtrDiv = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.42, 0.028), matGlossBlack);
          qtrDiv.position.set(sx * 0.70, 1.15, -0.96); qtrDiv.rotation.z = sx * 0.30; chassis.add(qtrDiv);

          const mArm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.032, 0.055), matBlackTrim);
          mArm.position.set(sx * 0.78, 0.94, 0.62); mArm.rotation.z = sx * 0.22; chassis.add(mArm);
          const mCap = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), matBlackTrim);
          mCap.scale.set(1.32, 0.80, 0.92); mCap.position.set(sx * 0.88, 0.97, 0.60); chassis.add(mCap);

          for (const hz of [0.06, -0.74]) {
            const xD = sSideX(hz, 0.84);
            const bar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.026, 0.135), matPaint);
            bar.position.set(sx * (xD + 0.012), 0.815, hz); chassis.add(bar);
          }
          const fRep = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.020, 0.048), matClearChrome);
          fRep.position.set(sx * (sSideX(0.96, 0.78) + 0.006), 0.78, 0.96); chassis.add(fRep);

          const dc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.68, 1.66), matInteriorDk);
          dc.position.set(sx * 0.75, 0.56, 0.04); chassis.add(dc);
          const cUp = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 0.92), matInteriorDk);
          cUp.position.set(sx * 0.68, 0.84, -1.28); chassis.add(cUp);
        }
      }

      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.68, 0.08), matInteriorDk); fw.position.set(0, 0.56, 0.84); chassis.add(fw);
      const cargoDeck = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 1.10), matInteriorDk); cargoDeck.position.set(0, 0.48, -1.32); chassis.add(cargoDeck);
      const rearWallIn = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.64, 0.06), matInteriorDk); rearWallIn.position.set(0, 0.64, -1.88); chassis.add(rearWallIn);
      const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.07, 3.62), matBlackTrim); floorDeck.position.set(0, 0.22, 0.02); chassis.add(floorDeck);
      const row2Base = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.14, 0.44), matClothSeat); row2Base.position.set(0, 0.58, -0.76); chassis.add(row2Base);
      const row2Back = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.44, 0.11), matClothSeat); row2Back.position.set(0, 0.84, -0.96); row2Back.rotation.x = -0.14; chassis.add(row2Back);

      // 5. CLASSIC SANDERO REAR: WRAP-AROUND RUBY-RED & CLEAR-CENTER TAILLIGHTS & LOWER REFLECTORS!
      {
        const sBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.045), matSanderaBadge);
        sBadge.rotation.y = Math.PI; sBadge.position.set(0.36, 0.855, -2.012); sBadge.renderOrder = 4; chassis.add(sBadge);
        const pAlc = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.175, 0.016), matGlossBlack);
        pAlc.position.set(0, 0.445, -2.008); chassis.add(pAlc);

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;

          const rRef = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.032, 0.016), matRedRefl);
          rRef.position.set(sx * 0.58, 0.385, -2.005); rRef.rotation.y = sx * -0.18; chassis.add(rRef);

          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.645, 0.825, sRearZ(sx * 0.84, 0.78) - 0.012);
          tlGrp.rotation.y = sx * -0.22;
          tlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.315, 0.225, 0.052), matGlossBlack));
          const redMain = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.205, 0.056), tMat);
          redMain.position.set(0, 0, -0.004); tlGrp.add(redMain);
          const clrCenter = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.110, 0.022), matClearChrome);
          clrCenter.position.set(sx * -0.035, 0.005, -0.026); tlGrp.add(clrCenter);
          const revCore = new THREE.Mesh(new THREE.BoxGeometry(0.110, 0.075, 0.024), matReverse);
          revCore.position.set(sx * -0.035, 0.005, -0.028); tlGrp.add(revCore);
          chassis.add(tlGrp);
        }
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.25, 0.70);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("dacia_sandero", { arch: "special",  style: "budget_econ",    rhd: true,  beltY: 0.89, roofY: 1.38, seatZ: -0.02, yFloor: 0.44, cabW: 1.44, windZ: 0.66, windY: 1.13, windTilt: -0.78, dashDrop: 0.065, dashBack: 0.05, special: "sandero" });
