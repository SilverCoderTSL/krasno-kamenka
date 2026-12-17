// Auto-modularized vehicle builder: toroferro_v10 (Toroferro Tempesta EVO V10)
KK.VehicleBuilder.registerCar("toroferro_v10", function(ctx) {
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
      // TOROFERRO TEMPESTA EVO V10 (1:1 LAMBORGHINI HURACÁN EVO) — WATERTIGHT!
      // Length: 4,520 mm | Width: 1,933 mm | Height: 1,165 mm | WB: 2,620 mm
      // Track: 1,650 mm (±0.825 m) | Tires: 245/30R20 & 305/30R20 on Black Y-Spokes
      // ======================================================================
      plateText = "TMP-EVO"; roundHL = false; hlY = 0.62; hlZ = 2.02; hlSpread = 0.68;

      matPaint.roughness = 0.12;
      matPaint.metalness = 0.24;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matGlossCarbon = new THREE.MeshStandardMaterial({ color: 0x262a32, map: this._getCarbonWeaveTex(), roughness: 0.22, metalness: 0.44 });
      const matGlossBlack  = new THREE.MeshStandardMaterial({ color: 0x0a0d12, roughness: 0.14, metalness: 0.48 });
      const matHoneycomb   = new THREE.MeshStandardMaterial({ color: 0x2e343e, map: this._getHoneycombTex(), roughness: 0.84, metalness: 0.18 });
      const matInteriorDk  = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matBrightChrome = new THREE.MeshStandardMaterial({ color: 0xeef4fa, emissive: 0x38424f, emissiveIntensity: 0.34, roughness: 0.14, metalness: 0.56 });
      const matDrlWhite    = new THREE.MeshBasicMaterial({ color: 0xf6fbff });
      const matSmokedHL    = new THREE.MeshStandardMaterial({ color: 0x0d1016, roughness: 0.14, metalness: 0.56 });
      const matHeadGlass   = new THREE.MeshStandardMaterial({ color: 0xdcf0ff, roughness: 0.05, metalness: 0.32, transparent: true, opacity: 0.24, depthWrite: false });
      const matCanopyGlass = new THREE.MeshStandardMaterial({
        color: 0x183c54, emissive: 0x040f18, emissiveIntensity: 0.18,
        roughness: 0.04, metalness: 0.72,
        transparent: true, opacity: 0.48, depthWrite: false, side: THREE.DoubleSide
      });
      const matEngRed = new THREE.MeshStandardMaterial({ color: 0xc81a24, emissive: 0x3c0608, emissiveIntensity: 0.35, roughness: 0.32, metalness: 0.65 });

      const rfCv = document.createElement("canvas");
      rfCv.width = 512; rfCv.height = 64;
      const rfCtx = rfCv.getContext("2d");
      rfCtx.fillStyle = "#0a0d12"; rfCtx.fillRect(0, 0, 512, 64);
      rfCtx.fillStyle = "#e8eff7"; rfCtx.font = "italic 800 28px sans-serif"; rfCtx.textAlign = "center"; rfCtx.textBaseline = "middle";
      rfCtx.fillText("T O R O F E R R O", 256, 34);
      const matRearScript = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(rfCv), emissive: 0x161c24, emissiveIntensity: 0.24,
        roughness: 0.18, metalness: 0.45
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matGlossCarbon, matGlossBlack, matBrightChrome, matSmokedHL, matRearScript, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const hHW = (z) => {
        let hw = 0.966;
        hw -= 0.036 * Math.exp(-Math.pow((z - 0.10) / 0.62, 2));
        if (z > 1.66) hw -= 0.175 * Math.pow(clamp01((z - 1.66) / 0.48), 1.95);
        if (z < -1.78) hw -= 0.068 * Math.pow(clamp01((-1.78 - z) / 0.40), 1.9);
        return hw;
      };
      const hBeltY = (z) => {
        if (z >= 1.00) {
          const u = clamp01((z - 1.00) / 1.14);
          return 0.725 - 0.225 * Math.pow(u, 1.38) + 0.036 * Math.exp(-Math.pow((z - 1.335) / 0.34, 2));
        }
        return 0.725 + 0.145 * sstep(0.95, -1.65, z) - 0.025 * sstep(-1.65, -2.18, z);
      };
      const hBotY = (z) => {
        let y = 0.145;
        if (z < -1.85) y += 0.045 * sstep(-1.85, -2.18, z);
        for (const az of [1.335, -1.285]) {
          const d = Math.abs(z - az);
          if (d < 0.405) y = Math.max(y, 0.310 + Math.sqrt(Math.max(0, 0.405 * 0.405 - d * d)));
        }
        return y;
      };
      const hTopInX = (z) => (z > 0.96 ? (0.72 - 0.12 * clamp01((z - 0.96) / 1.18)) : (0.73 + 0.06 * sstep(0.5, -1.6, z)));
      const hFrontCornerX = hHW(2.14);
      const hFrontZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const rake = (u < 0.30) ? (0.020 * (1 - u / 0.30)) : (-0.115 * Math.pow((u - 0.30) / 0.70, 1.25));
        const tipZ = 2.255 + rake * cFade;
        return tipZ - (tipZ - 2.120) * (tx * tx);
      };
      const hRearCornerX = hHW(-2.18);
      const hRearZ = (tx, u) => {
        const tipZ = -2.238 + 0.035 * (1 - u) * Math.max(0, 1 - tx * tx);
        return tipZ - (tipZ - (-2.160)) * (tx * tx);
      };
      const hSideX = (z, u) => {
        const hw = hHW(z);
        const inArch = (Math.abs(z - 1.335) < 0.405) || (Math.abs(z + 1.285) < 0.405);
        const tuckBot = inArch ? 0.010 : 0.048;
        return hw - tuckBot * Math.pow(1 - u, 1.9) + 0.026 * Math.sin(u * Math.PI) - 0.028 * Math.pow(u, 2.8);
      };

      const zStations = [
        -2.18, -2.02, -1.82, -1.70,
        -1.690, -1.65, -1.58, -1.49, -1.39, -1.285, -1.18, -1.08, -0.99, -0.92, -0.880,
        -0.82, -0.45, -0.05, 0.35, 0.72, 0.92,
        0.930, 0.97, 1.04, 1.13, 1.23, 1.335, 1.44, 1.54, 1.63, 1.70, 1.740,
        1.82, 1.98, 2.14
      ];

      // 1. SINGLE 360° WATERTIGHT HURACÁN EVO WEDGE HULL (front & rear corners swept cleanly with zero clipping!)
      {
        const vSteps = 12, nEnd = 16;
        const hullRings = [];
        const pushFrontCol = (tx) => {
          const yB = 0.145, yT = 0.505 - 0.012 * (tx * tx), ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              const xM = hSideX(2.14, u);
              const zCap = hFrontZ(tx, u) - 0.004;
              ring.push([tx * xM, yB + (yT - yB) * u, Math.min(2.14, zCap)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (hFrontCornerX - 0.028), z0 = hFrontZ(tx, 1.0) - 0.004;
              ring.push([x0 * (1 - 0.05 * u), yT + 0.008 * Math.sin(u * Math.PI), z0 - 0.045 * u]);
            }
          }
          hullRings.push(ring);
        };
        const pushRearCol = (tx) => {
          const yB = 0.195, yT = 0.845, ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              const xM = hSideX(-2.18, u);
              const zCap = hRearZ(tx, u) + 0.004;
              ring.push([tx * xM, yB + (yT - yB) * u, Math.max(-2.18, zCap)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (hRearCornerX - 0.028), z0 = hRearZ(tx, 1.0) + 0.004;
              ring.push([x0 * (1 - 0.04 * u), yT, z0 + 0.04 * u]);
            }
          }
          hullRings.push(ring);
        };
        const pushSideCol = (sx, z) => {
          const hw = hHW(z), yb = hBotY(z), yt = hBeltY(z), inX = hTopInX(z), spanY = Math.max(0.08, yt - yb), ring = [];
          const frontBlend = sstep(1.88, 2.14, z);
          const rearBlend  = sstep(-1.90, -2.18, z);
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            let px, py, pz = z;
            if (v <= 0.84) {
              const u = v / 0.84;
              const xM = hSideX(z, u);
              px = sx * xM;
              py = yb + spanY * u;
              if (frontBlend > 0) pz = pz * (1 - frontBlend) + Math.min(pz, hFrontZ(sx * (xM / hFrontCornerX), u) - 0.004) * frontBlend;
              if (rearBlend > 0)  pz = pz * (1 - rearBlend)  + Math.max(pz, hRearZ(sx * (xM / hRearCornerX), u) + 0.004)  * rearBlend;
            } else {
              const u = (v - 0.84) / 0.16;
              const edgeX = hw - 0.028;
              const xM = edgeX + (inX - edgeX) * u;
              px = sx * xM;
              py = yt + 0.012 * Math.sin(u * Math.PI);
              if (frontBlend > 0) pz = pz * (1 - frontBlend) + Math.min(pz, hFrontZ(sx * (xM / hFrontCornerX), 1.0) - 0.004) * frontBlend;
              if (rearBlend > 0)  pz = pz * (1 - rearBlend)  + Math.max(pz, hRearZ(sx * (xM / hRearCornerX), 1.0) + 0.004)  * rearBlend;
            }
            ring.push([px, py, pz]);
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

      // 2. HURACÁN EVO FRONT BUMPER: Y-FIN SPLITTER & DOUBLE-Y HEADLIGHTS (UNCLIPPED & FLUSH!)
      {
        const mR = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -0.92 + (1.84 * j) / 14;
          mR.push([[tx * hFrontCornerX, 0.165, hFrontZ(tx, 0.06) + 0.006], [tx * hFrontCornerX, 0.375, hFrontZ(tx, 0.65) + 0.006]]);
        }
        chassis.add(this._buildSmoothLoft(mR, matGlossBlack, false, 1.0, false));
        const spR = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -0.94 + (1.88 * j) / 14;
          const xW = tx * hFrontCornerX, zF = hFrontZ(tx, 0.02) + 0.016;
          spR.push([[xW, 0.165, zF - 0.22], [xW, 0.165, zF], [xW, 0.138, zF + 0.008], [xW, 0.138, zF - 0.22]]);
        }
        chassis.add(this._buildSmoothLoft(spR, matGlossBlack, true, 1.0, true));

        const ctrBridge = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.036, 0.055), matPaint);
        ctrBridge.position.set(0, 0.265, hFrontZ(0, 0.35) + 0.012); chassis.add(ctrBridge);
        for (const sx of [-1, 1]) {
          const yLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.036, 0.055), matPaint);
          yLeg1.position.set(sx * 0.42, 0.225, hFrontZ(sx * 0.52, 0.25) + 0.008); yLeg1.rotation.set(0, sx * 0.28, sx * -0.34); chassis.add(yLeg1);
          const yLeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.036, 0.055), matPaint);
          yLeg2.position.set(sx * 0.61, 0.205, hFrontZ(sx * 0.76, 0.20) + 0.008); yLeg2.rotation.set(0, sx * 0.36, sx * 0.12); chassis.add(yLeg2);
          const yArmUp = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.185, 0.055), matPaint);
          yArmUp.position.set(sx * 0.65, 0.285, hFrontZ(sx * 0.80, 0.35) + 0.008); yArmUp.rotation.set(0, sx * 0.34, sx * 0.24); chassis.add(yArmUp);

          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
          const hlZ = [1.56, 1.72, 1.88, 2.02, 2.10];
          const hlBowl = [], hlGlass = [];
          for (let hi = 0; hi < hlZ.length; hi++) {
            const z = hlZ[hi], u = hi / (hlZ.length - 1);
            const wF = Math.max(0.08, Math.sin(Math.pow(u, 0.72) * Math.PI * 0.92));
            const xOut = hHW(z) - 0.040, xIn = xOut - 0.24 * wF, xMid = (xOut + xIn) * 0.5;
            const yS = hBeltY(z);
            hlBowl.push([[sx * xIn, yS + 0.012, z], [sx * xMid, yS + 0.018, z], [sx * xOut, yS - 0.008, z]]);
            hlGlass.push([[sx * xIn, yS + 0.022, z + 0.004], [sx * xMid, yS + 0.034, z + 0.010], [sx * xOut, yS + 0.004, z + 0.006]]);
          }
          chassis.add(this._buildSmoothLoft(hlBowl, matSmokedHL, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlGlass, matHeadGlass, sx < 0, 1.0, false));

          for (const zC of [1.96, 1.80]) {
            const uC = clamp01((zC - 1.56) / (2.10 - 1.56));
            const wFC = Math.max(0.08, Math.sin(Math.pow(uC, 0.72) * Math.PI * 0.92));
            const xOutC = hHW(zC) - 0.040, xInC = xOutC - 0.24 * wFC;
            const xMidC = (xOutC + xInC) * 0.5;
            const yMidC = hBeltY(zC) + 0.022;
            const prj = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 8), sideLensMat);
            prj.scale.set(1.0, 0.72, 0.65);
            prj.position.set(sx * xMidC, yMidC, zC); chassis.add(prj);
            const d1 = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.011, 0.095), matDrlWhite);
            d1.position.set(sx * (xMidC - 0.038), yMidC + 0.002, zC + 0.012); d1.rotation.set(0.26, sx * -0.42, 0); chassis.add(d1);
            const d2 = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.011, 0.082), matDrlWhite);
            d2.position.set(sx * (xMidC + 0.028), yMidC + 0.002, zC - 0.012); d2.rotation.set(0.26, sx * 0.42, 0); chassis.add(d2);
          }
        }
      }

      // 3. OPENING CLAMSHELL HURACÁN FRUNK ON `hoodPivot`
      hoodPivot.position.set(0, 0.725, 1.00);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.28, 0.58, 0.88, 1.12];
        const nHX = 12;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1), lzB = hZ[hi], uZ = lzB / 1.12;
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (hFrontZ(tx, 1.0) - 0.035 - 1.00) : (lzB - 0.085 * (tx * tx) * sstep(0.5, 1.0, uZ));
            const wz = 1.00 + lz;
            const hw = isF ? ((hFrontCornerX - 0.028) * 0.96) : (hTopInX(Math.min(2.14, wz)) + 0.038);
            const px = tx * hw;
            const crease = 0.010 * Math.exp(-Math.pow((Math.abs(tx) - 0.44) / 0.08, 2)) * Math.sin(uZ * Math.PI);
            const yT = isF ? (0.505 - 0.012 * (tx * tx) - 0.725 + 0.003) : (hBeltY(Math.min(2.14, wz)) - 0.725 + 0.016 * (1 - tx * tx) + crease);
            tR.push([px, yT, lz]); bR.push([px * 0.985, yT - 0.020, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
      }

      // 4. ULTRA-LOW FIGHTER-JET COUPE CANOPY (1,165 mm!), SIDE SCOOPS & LOUVERED V10 DECKLID!
      const hRoofY = (z) => 1.066 + 0.014 * Math.sin(clamp01((0.18 - z) / 0.80) * Math.PI);
      const hRoofW = (z) => 0.585 - 0.030 * Math.pow(clamp01((0.18 - z) / 0.80), 1.3);
      {
        const nRX = 12;
        const wsRings = [], roofRings = [], headRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5, rW = [];
          const zW = 1.04 + (0.18 - 1.04) * v, yW = 0.720 + (1.066 - 0.720) * Math.pow(v, 0.90), hwW = 0.735 + (0.585 - 0.735) * v;
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.024 * (1 - tx * tx), zW + 0.085 * (1 - 0.25 * v) * (1 - tx * tx)]);
          }
          wsRings.push(rW);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matCanopyGlass, true, 1.0, false));

        const rZ = [0.18, -0.08, -0.35, -0.62];
        for (let ri = 0; ri < rZ.length; ri++) {
          const zB = rZ[ri], uR = ri / (rZ.length - 1), hw = hRoofW(zB), yE = hRoofY(zB);
          const fB = 0.064 * Math.pow(1 - uR, 2.2);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX, d = 0.018 * (1 - tx * tx);
            rT.push([tx * hw, yE + d, zB + fB * (1 - tx * tx)]);
            rH.push([tx * (hw - 0.016), yE + d - 0.022, zB + fB * (1 - tx * tx)]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        const deckR = [];
        for (let row = 0; row <= 6; row++) {
          const v = row / 6;
          const zD = -0.62 + (-2.14 - (-0.62)) * v, yD = 1.066 + (0.845 - 1.066) * Math.pow(v, 0.92), hwD = 0.555 + (0.76 - 0.555) * v;
          const rD = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const rec = -0.028 * sstep(0.68, 0.52, Math.abs(tx)) * Math.sin(v * Math.PI);
            rD.push([tx * hwD, yD + 0.015 * (1 - tx * tx) + rec, zD]);
          }
          deckR.push(rD);
        }
        chassis.add(this._buildSmoothLoft(deckR, matPaint, true, 1.0, true));
        const engSpine = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.028, 1.32), matGlossBlack);
        engSpine.position.set(0, 0.950, -1.35); engSpine.rotation.x = 0.14; chassis.add(engSpine);
        for (let li = 0; li < 4; li++) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.56 - li * 0.03, 0.022, 0.14), matGlossCarbon);
          slat.position.set(0, 1.015 - li * 0.044, -0.92 - li * 0.28); slat.rotation.x = 0.24; chassis.add(slat);
        }
        for (const sx of [-0.16, 0.16]) {
          const plen = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.032, 0.72), matEngRed);
          plen.position.set(sx, 0.935, -1.32); plen.rotation.x = 0.14; chassis.add(plen);
        }
        const rScoop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.075, 0.42), matGlossCarbon);
        rScoop.position.set(0, 1.085, -0.58); rScoop.rotation.x = 0.14; chassis.add(rScoop);

        for (const sx of [-1, 1]) {
          for (const az of [1.335, -1.285]) {
            const aR = [];
            for (let ai = 0; ai <= 16; ai++) {
              const ang = Math.PI * (1 - ai / 16);
              const pz = az + Math.cos(ang) * 0.405, py = 0.310 + Math.sin(ang) * 0.405;
              const xO = hHW(pz) - 0.012;
              aR.push([[sx * xO, py, pz], [sx * (xO - 0.11), py - 0.012, pz]]);
            }
            chassis.add(this._buildSmoothLoft(aR, matGlossBlack, sx < 0, 1.0, false));
          }

          const aPil = [];
          for (let k = 0; k <= 5; k++) {
            const v = k / 5;
            const z = 1.04 + (0.18 - 1.04) * v, y = 0.720 + (1.066 - 0.720) * Math.pow(v, 0.90), hw = 0.735 + (0.585 - 0.735) * v;
            aPil.push([[sx * (hw - 0.038), y + 0.008, z + 0.012], [sx * (hw + 0.008), y + 0.004, z], [sx * (hw + 0.004), y - 0.010, z - 0.048]]);
          }
          chassis.add(this._buildSmoothLoft(aPil, matGlossBlack, sx > 0, 1.0, true));

          const cantR = [
            [[sx * 0.585, 1.072,  0.18], [sx * 0.610, 1.032,  0.18]],
            [[sx * 0.555, 1.066, -0.62], [sx * 0.620, 1.010, -0.62]],
            [[sx * 0.760, 0.855, -2.14], [sx * 0.840, 0.830, -2.14]]
          ];
          chassis.add(this._buildSmoothLoft(cantR, matPaint, sx > 0, 1.0, true));

          const sGlass = [
            [[sx * 0.740, 0.725,  0.96], [sx * 0.592, 1.055,  0.15]],
            [[sx * 0.765, 0.765, -0.18], [sx * 0.578, 1.052, -0.35]],
            [[sx * 0.785, 0.800, -0.82], [sx * 0.610, 1.022, -0.66]]
          ];
          chassis.add(this._buildSmoothLoft(sGlass, matCanopyGlass, sx < 0, 1.0, false));

          const bPil = [
            [[sx * 0.785, 0.795, -0.80], [sx * 0.845, 0.845, -1.60]],
            [[sx * 0.585, 1.045, -0.62], [sx * 0.760, 0.860, -2.14]]
          ];
          chassis.add(this._buildSmoothLoft(bPil, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(bPil, matInteriorDk, sx < 0, 1.0, false));

          const loScoop = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.165, 0.44), matGlossBlack);
          loScoop.position.set(sx * (hHW(-0.72) - 0.045), 0.305, -0.72); loScoop.rotation.y = sx * 0.14; chassis.add(loScoop);
          const upScoop = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.085, 0.38), matGlossBlack);
          upScoop.position.set(sx * (hHW(-1.02) - 0.085), 0.885, -1.02); upScoop.rotation.x = 0.18; chassis.add(upScoop);
          const sideSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.045, 1.80), matGlossCarbon);
          sideSkirt.position.set(sx * (hHW(0.02) - 0.025), 0.155, 0.02); chassis.add(sideSkirt);

          const mSt = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.032, 0.06), matPaint);
          mSt.position.set(sx * 0.81, 0.76, 0.54); mSt.rotation.z = sx * 0.38; chassis.add(mSt);
          const mHd = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.068, 0.115), matPaint);
          mHd.position.set(sx * 0.92, 0.81, 0.52); mHd.rotation.y = sx * -0.18; chassis.add(mHd);

          const dc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 1.66), matInteriorDk);
          dc.position.set(sx * 0.74, 0.48, 0.02); chassis.add(dc);
        }
      }

      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.54, 0.08), matInteriorDk); fw.position.set(0, 0.46, 0.88); chassis.add(fw);
      const rearBh = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.58, 0.08), matInteriorDk); rearBh.position.set(0, 0.52, -0.78); chassis.add(rearBh);
      const underTray = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.06, 4.10), matGlossCarbon); underTray.position.set(0, 0.15, 0.0); chassis.add(underTray);

      // 5. HURACÁN EVO/STO REAR: SWAN-NECK CARBON WING, Y-LED TAILLIGHTS, HEX MESH & 4-FIN DIFFUSER!
      {
        const rBand = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.095, 0.025), matRearScript);
        rBand.rotation.y = Math.PI; rBand.position.set(0, 0.755, -2.238); chassis.add(rBand);

        const hexBack = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.245), matHoneycomb);
        hexBack.rotation.y = Math.PI; hexBack.position.set(0, 0.565, -2.232); chassis.add(hexBack);

        const diffBase = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.22, 0.28), matGlossCarbon);
        diffBase.position.set(0, 0.245, -2.14); chassis.add(diffBase);
        for (const fx of [-0.66, -0.36, 0.36, 0.66]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.195, 0.32), matGlossCarbon);
          fin.position.set(fx, 0.235, -2.16); chassis.add(fin);
        }

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.68, 0.745, -2.218);
          tlGrp.rotation.y = sx * -0.14;
          tlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.115, 0.048), matGlossBlack));
          const stem = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.026, 0.020), tMat); stem.position.set(sx * -0.06, 0, -0.024); tlGrp.add(stem);
          const fUp  = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.024, 0.020), tMat); fUp.position.set(sx * 0.12, 0.026, -0.024); fUp.rotation.z = sx * 0.36; tlGrp.add(fUp);
          const fDn  = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.024, 0.020), tMat); fDn.position.set(sx * 0.12, -0.026, -0.024); fDn.rotation.z = sx * -0.36; tlGrp.add(fDn);
          chassis.add(tlGrp);
        }

        const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.036, 0.26), matGlossCarbon);
        wingBlade.position.set(0, 1.075, -2.08); wingBlade.rotation.x = 0.08; wingBlade.castShadow = true; chassis.add(wingBlade);
        for (const sx of [-1, 1]) {
          const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.24, 0.22), matGlossBlack);
          pylon.position.set(sx * 0.42, 0.96, -2.00); pylon.rotation.x = -0.32; chassis.add(pylon);
          const endP = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.175, 0.34), matGlossCarbon);
          endP.position.set(sx * 0.875, 1.07, -2.08); endP.rotation.z = sx * -0.10; chassis.add(endP);
        }
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.26, 0.72);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("toroferro_v10", { arch: "jdm",      style: "supercar",       rhd: false, beltY: 0.73, roofY: 1.07, seatZ: -0.14, yFloor: 0.30, cabW: 1.44, windZ: 0.62, windY: 0.90, windTilt: -1.08, dashDrop: 0.085, dashBack: 0.06, special: "r35_mfd" });
