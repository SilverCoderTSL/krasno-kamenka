// Auto-modularized vehicle builder: toroferro_v12 (Toroferro Apocalisse V12 SVJ)
KK.VehicleBuilder.registerCar("toroferro_v12", function(ctx) {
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
      // TOROFERRO APOCALISSE V12 SVJ (1:1 LAMBORGHINI AVENTADOR SVJ!)
      // Length: 4,943 mm | Width: 2,098 mm | Height: 1,136 mm | WB: 2,700 mm
      // Track: 1,770 mm (±0.885 m) | Tires: 255/30ZR20 & 355/25ZR21 on Black Y-Spokes
      // ======================================================================
      plateText = "SVJ-V12"; roundHL = false; hlY = 0.62; hlZ = 2.18; hlSpread = 0.74;

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.38;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matGlossCarbon = new THREE.MeshStandardMaterial({ color: 0x242830, map: this._getCarbonWeaveTex(), roughness: 0.20, metalness: 0.46 });
      const matGlossBlack  = new THREE.MeshStandardMaterial({ color: 0x0a0d12, roughness: 0.14, metalness: 0.48 });
      const matHoneycomb   = new THREE.MeshStandardMaterial({ color: 0x2e343e, map: this._getHoneycombTex(), roughness: 0.84, metalness: 0.18 });
      const matInteriorDk  = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matSvjRed      = new THREE.MeshStandardMaterial({ color: 0xd91822, roughness: 0.26, metalness: 0.22 });
      const matDrlWhite    = new THREE.MeshBasicMaterial({ color: 0xf6fbff });
      const matSmokedHL    = new THREE.MeshStandardMaterial({ color: 0x0b0e14, roughness: 0.14, metalness: 0.56 });
      const matHeadGlass   = new THREE.MeshStandardMaterial({ color: 0xdcf0ff, roughness: 0.05, metalness: 0.32, transparent: true, opacity: 0.24, depthWrite: false });
      const matCanopyGlass = new THREE.MeshStandardMaterial({
        color: 0x163850, emissive: 0x040f18, emissiveIntensity: 0.18,
        roughness: 0.04, metalness: 0.72,
        transparent: true, opacity: 0.48, depthWrite: false, side: THREE.DoubleSide
      });
      const matV12Gold = new THREE.MeshStandardMaterial({ color: 0xd4af37, emissive: 0x423006, emissiveIntensity: 0.35, roughness: 0.28, metalness: 0.78 });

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
        matGlossCarbon, matGlossBlack, matSvjRed, matSmokedHL, matRearScript, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const aHW = (z) => {
        let hw = 1.049;
        hw -= 0.068 * Math.exp(-Math.pow((z - 0.14) / 0.64, 2));
        if (z > 1.76) hw -= 0.215 * Math.pow(clamp01((z - 1.76) / 0.62), 1.95);
        if (z < -1.86) hw -= 0.072 * Math.pow(clamp01((-1.86 - z) / 0.54), 1.9);
        return hw;
      };
      const aBeltY = (z) => {
        if (z >= 1.06) {
          const u = clamp01((z - 1.06) / 1.32);
          return 0.720 - 0.235 * Math.pow(u, 1.36) + 0.038 * Math.exp(-Math.pow((z - 1.385) / 0.36, 2));
        }
        return 0.720 + 0.140 * sstep(1.00, -1.75, z) - 0.022 * sstep(-1.75, -2.40, z);
      };
      const aBotY = (z) => {
        let y = 0.135;
        if (z < -1.96) y += 0.055 * sstep(-1.96, -2.40, z);
        for (const az of [1.385, -1.315]) {
          const d = Math.abs(z - az);
          if (d < 0.415) y = Math.max(y, 0.310 + Math.sqrt(Math.max(0, 0.415 * 0.415 - d * d)));
        }
        return y;
      };
      const aTopInX = (z) => (z > 1.04 ? (0.76 - 0.14 * clamp01((z - 1.04) / 1.34)) : (0.78 + 0.08 * sstep(0.5, -1.8, z)));
      const aFrontCornerX = aHW(2.38);
      const aFrontZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const rake = (u < 0.28) ? (0.025 * (1 - u / 0.28)) : (-0.135 * Math.pow((u - 0.28) / 0.72, 1.25));
        const tipZ = 2.468 + rake * cFade;
        return tipZ - (tipZ - 2.310) * (tx * tx);
      };
      const aRearCornerX = aHW(-2.40);
      const aRearZ = (tx, u) => {
        const tipZ = -2.448 + 0.040 * (1 - u) * Math.max(0, 1 - tx * tx);
        return tipZ - (tipZ - (-2.360)) * (tx * tx);
      };
      const aSideX = (z, u) => {
        const hw = aHW(z);
        const inArch = (Math.abs(z - 1.385) < 0.415) || (Math.abs(z + 1.315) < 0.415);
        const tuckBot = inArch ? 0.010 : 0.055;
        return hw - tuckBot * Math.pow(1 - u, 1.8) + 0.028 * Math.sin(u * Math.PI) - 0.032 * Math.pow(u, 2.8);
      };

      const zStations = [
        -2.40, -2.20, -1.96, -1.75,
        -1.730, -1.68, -1.60, -1.50, -1.40, -1.315, -1.22, -1.12, -1.02, -0.94, -0.900,
        -0.84, -0.45, -0.04, 0.38, 0.76, 0.95,
        0.970, 1.02, 1.10, 1.20, 1.29, 1.385, 1.48, 1.58, 1.68, 1.76, 1.800,
        1.92, 2.12, 2.26, 2.38
      ];

      // 1. SINGLE 360° WATERTIGHT ULTRA-WIDE AVENTADOR SVJ STEALTH HULL (swept cleanly with zero clipping!)
      {
        const vSteps = 12, nEnd = 16;
        const hullRings = [];
        const pushFrontCol = (tx) => {
          const yB = 0.135, yT = 0.488 - 0.012 * (tx * tx), ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              const xM = aSideX(2.38, u);
              const zCap = aFrontZ(tx, u) - 0.004;
              ring.push([tx * xM, yB + (yT - yB) * u, Math.min(2.38, zCap)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (aFrontCornerX - 0.032), z0 = aFrontZ(tx, 1.0) - 0.004;
              ring.push([x0 * (1 - 0.05 * u), yT + 0.008 * Math.sin(u * Math.PI), z0 - 0.048 * u]);
            }
          }
          hullRings.push(ring);
        };
        const pushRearCol = (tx) => {
          const yB = 0.190, yT = 0.838, ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              const xM = aSideX(-2.40, u);
              const zCap = aRearZ(tx, u) + 0.004;
              ring.push([tx * xM, yB + (yT - yB) * u, Math.max(-2.40, zCap)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (aRearCornerX - 0.032), z0 = aRearZ(tx, 1.0) + 0.004;
              ring.push([x0 * (1 - 0.04 * u), yT, z0 + 0.042 * u]);
            }
          }
          hullRings.push(ring);
        };
        const pushSideCol = (sx, z) => {
          const hw = aHW(z), yb = aBotY(z), yt = aBeltY(z), inX = aTopInX(z), spanY = Math.max(0.08, yt - yb), ring = [];
          const frontBlend = sstep(2.05, 2.38, z);
          const rearBlend  = sstep(-2.08, -2.40, z);
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            let px, py, pz = z;
            if (v <= 0.84) {
              const u = v / 0.84;
              const xM = aSideX(z, u);
              px = sx * xM;
              py = yb + spanY * u;
              if (frontBlend > 0) pz = pz * (1 - frontBlend) + Math.min(pz, aFrontZ(sx * (xM / aFrontCornerX), u) - 0.004) * frontBlend;
              if (rearBlend > 0)  pz = pz * (1 - rearBlend)  + Math.max(pz, aRearZ(sx * (xM / aRearCornerX), u) + 0.004)  * rearBlend;
            } else {
              const u = (v - 0.84) / 0.16;
              const edgeX = hw - 0.032;
              const xM = edgeX + (inX - edgeX) * u;
              px = sx * xM;
              py = yt + 0.012 * Math.sin(u * Math.PI);
              if (frontBlend > 0) pz = pz * (1 - frontBlend) + Math.min(pz, aFrontZ(sx * (xM / aFrontCornerX), 1.0) - 0.004) * frontBlend;
              if (rearBlend > 0)  pz = pz * (1 - rearBlend)  + Math.max(pz, aRearZ(sx * (xM / aRearCornerX), 1.0) + 0.004)  * rearBlend;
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
        chassis.add(this._buildSmoothLoft(hullRings, matPaint, true, 1.7, true));
      }

      // 2. AVENTADOR SVJ FRONT: TWIN NOSE NOSTRIL VENTS, ALA 2.0 CARBON SPLITTER & Y-HEADLIGHTS (UNCLIPPED!)
      {
        const mR = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -0.94 + (1.88 * j) / 14;
          mR.push([[tx * aFrontCornerX, 0.155, aFrontZ(tx, 0.05) + 0.006], [tx * aFrontCornerX, 0.355, aFrontZ(tx, 0.62) + 0.006]]);
        }
        chassis.add(this._buildSmoothLoft(mR, matGlossBlack, false, 1.0, false));

        const spR = [];
        for (let j = 0; j <= 16; j++) {
          const tx = -1 + (2 * j) / 16;
          const xW = tx * (aFrontCornerX + 0.025);
          const zTip = aFrontZ(tx * 0.92, 0.02) + 0.032;
          const tipCurl = Math.pow(Math.max(0, Math.abs(tx) - 0.86) / 0.14, 1.5) * 0.095;
          spR.push([[xW, 0.158 + tipCurl, zTip - 0.28], [xW, 0.158 + tipCurl, zTip], [xW, 0.128 + tipCurl, zTip + 0.010], [xW, 0.128 + tipCurl, zTip - 0.28]]);
        }
        chassis.add(this._buildSmoothLoft(spR, matGlossCarbon, true, 1.0, true));

        for (const sx of [-1, 1]) {
          const nostril = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.032, 0.088), matGlossBlack);
          nostril.position.set(sx * 0.255, 0.448, aFrontZ(sx * 0.255 / aFrontCornerX, 0.82) + 0.006); nostril.rotation.set(0.28, sx * 0.14, sx * -0.06); chassis.add(nostril);

          const inBlade = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.024, 0.068), matGlossCarbon);
          inBlade.position.set(sx * 0.54, 0.265, aFrontZ(sx * 0.54 / aFrontCornerX, 0.32) + 0.008); inBlade.rotation.y = sx * 0.26; chassis.add(inBlade);
          const fang = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.185, 0.14), matPaint);
          fang.position.set(sx * 0.81, 0.245, aFrontZ(sx * 0.81 / aFrontCornerX, 0.25) + 0.008); fang.rotation.set(0.18, sx * 0.32, sx * -0.22); chassis.add(fang);

          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
          const hlZ = [1.66, 1.84, 2.02, 2.18, 2.28];
          const hlBowl = [], hlGlass = [];
          for (let hi = 0; hi < hlZ.length; hi++) {
            const z = hlZ[hi], u = hi / (hlZ.length - 1);
            const wF = Math.max(0.08, Math.sin(Math.pow(u, 0.68) * Math.PI * 0.92));
            const xOut = aHW(z) - 0.042, xIn = xOut - 0.28 * wF, xMid = (xOut + xIn) * 0.5;
            const yS = aBeltY(z);
            hlBowl.push([[sx * xIn, yS + 0.012, z], [sx * xMid, yS + 0.020, z], [sx * xOut, yS - 0.008, z]]);
            hlGlass.push([[sx * xIn, yS + 0.022, z + 0.004], [sx * xMid, yS + 0.036, z + 0.010], [sx * xOut, yS + 0.004, z + 0.006]]);
          }
          chassis.add(this._buildSmoothLoft(hlBowl, matSmokedHL, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlGlass, matHeadGlass, sx < 0, 1.0, false));

          const aMidAt = (zC) => {
            const uC = clamp01((zC - 1.66) / (2.28 - 1.66));
            const wFC = Math.max(0.08, Math.sin(Math.pow(uC, 0.68) * Math.PI * 0.92));
            return (aHW(zC) - 0.042) - 0.14 * wFC;
          };
          const ySt = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.013, 0.22), matDrlWhite);
          ySt.position.set(sx * aMidAt(1.92), aBeltY(1.92) + 0.024, 1.92); ySt.rotation.set(0.24, sx * 0.24, 0); chassis.add(ySt);
          const yF1 = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.013, 0.015), matDrlWhite);
          yF1.position.set(sx * (aMidAt(2.12) - 0.022), aBeltY(2.12) + 0.024, 2.12); yF1.rotation.y = sx * -0.22; chassis.add(yF1);
          const yF2 = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.013, 0.105), matDrlWhite);
          yF2.position.set(sx * (aMidAt(2.06) + 0.018), aBeltY(2.06) + 0.024, 2.06); yF2.rotation.set(0.25, sx * -0.38, 0); chassis.add(yF2);
          const prj = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 8), sideLensMat);
          prj.scale.set(1, 0.72, 0.62); prj.position.set(sx * aMidAt(2.04), aBeltY(2.04) + 0.022, 2.04); chassis.add(prj);
        }
      }

      // 3. OPENING FACETED AVENTADOR CLAMSHELL FRUNK ON `hoodPivot`
      hoodPivot.position.set(0, 0.720, 1.06);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.32, 0.66, 1.00, 1.28];
        const nHX = 12;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1), lzB = hZ[hi], uZ = lzB / 1.28;
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (aFrontZ(tx, 1.0) - 0.038 - 1.06) : (lzB - 0.11 * (tx * tx) * sstep(0.5, 1.0, uZ));
            const wz = 1.06 + lz;
            const hw = isF ? ((aFrontCornerX - 0.032) * 0.96) : (aTopInX(Math.min(2.38, wz)) + 0.042);
            const px = tx * hw;
            const crease = 0.012 * Math.exp(-Math.pow((Math.abs(tx) - 0.42) / 0.08, 2)) * Math.sin(uZ * Math.PI);
            const yT = isF ? (0.488 - 0.012 * (tx * tx) - 0.720 + 0.003) : (aBeltY(Math.min(2.38, wz)) - 0.720 + 0.016 * (1 - tx * tx) + crease);
            tR.push([px, yT, lz]); bR.push([px * 0.985, yT - 0.022, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
      }

      // 4. ULTRA-LOW 1,136 mm STEALTH CANOPY, COLOSSAL SIDE HONEYCOMB INTAKES & LOUVERED V12 DECK!
      const aRoofY = (z) => 1.022 + 0.013 * Math.sin(clamp01((0.20 - z) / 0.84) * Math.PI);
      const aRoofW = (z) => 0.620 - 0.035 * Math.pow(clamp01((0.20 - z) / 0.84), 1.3);
      {
        const nRX = 12;
        const wsRings = [], roofRings = [], headRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5, rW = [];
          const zW = 1.12 + (0.20 - 1.12) * v, yW = 0.715 + (1.022 - 0.715) * Math.pow(v, 0.90), hwW = 0.775 + (0.620 - 0.775) * v;
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.022 * (1 - tx * tx), zW + 0.095 * (1 - 0.25 * v) * (1 - tx * tx)]);
          }
          wsRings.push(rW);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matCanopyGlass, true, 1.0, false));

        const rZ = [0.20, -0.08, -0.36, -0.64];
        for (let ri = 0; ri < rZ.length; ri++) {
          const zB = rZ[ri], uR = ri / (rZ.length - 1), hw = aRoofW(zB), yE = aRoofY(zB);
          const fB = 0.072 * Math.pow(1 - uR, 2.2);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX, d = 0.015 * (1 - tx * tx);
            rT.push([tx * hw, yE + d, zB + fB * (1 - tx * tx)]);
            rH.push([tx * (hw - 0.016), yE + d - 0.020, zB + fB * (1 - tx * tx)]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        const deckR = [];
        for (let row = 0; row <= 6; row++) {
          const v = row / 6;
          const zD = -0.64 + (-2.36 - (-0.64)) * v, yD = 1.022 + (0.838 - 1.022) * Math.pow(v, 0.90), hwD = 0.585 + (0.84 - 0.585) * v;
          const rD = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const rec = -0.032 * sstep(0.66, 0.50, Math.abs(tx)) * Math.sin(v * Math.PI);
            rD.push([tx * hwD, yD + 0.016 * (1 - tx * tx) + rec, zD]);
          }
          deckR.push(rD);
        }
        chassis.add(this._buildSmoothLoft(deckR, matPaint, true, 1.0, true));

        const v12Cov = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.028, 1.48), matGlossCarbon);
        v12Cov.position.set(0, 0.925, -1.48); v12Cov.rotation.x = 0.11; chassis.add(v12Cov);
        for (let li = 0; li < 4; li++) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.62 - li * 0.03, 0.022, 0.15), matGlossBlack);
          slat.position.set(0, 0.985 - li * 0.036, -0.96 - li * 0.30); slat.rotation.x = 0.22; chassis.add(slat);
        }
        for (const sx of [-0.18, 0.18]) {
          const v12Bar = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.034, 0.86), matV12Gold);
          v12Bar.position.set(sx, 0.910, -1.44); v12Bar.rotation.x = 0.11; chassis.add(v12Bar);
        }

        for (const sx of [-1, 1]) {
          for (const az of [1.385, -1.315]) {
            const aR = [];
            for (let ai = 0; ai <= 16; ai++) {
              const ang = Math.PI * (1 - ai / 16);
              const pz = az + Math.cos(ang) * 0.415, py = 0.310 + Math.sin(ang) * 0.415;
              const xO = aHW(pz) - 0.012;
              aR.push([[sx * xO, py, pz], [sx * (xO - 0.12), py - 0.012, pz]]);
            }
            chassis.add(this._buildSmoothLoft(aR, matGlossBlack, sx < 0, 1.0, false));
          }

          const aPil = [];
          for (let k = 0; k <= 5; k++) {
            const v = k / 5;
            const z = 1.12 + (0.20 - 1.12) * v, y = 0.715 + (1.022 - 0.715) * Math.pow(v, 0.90), hw = 0.775 + (0.620 - 0.775) * v;
            aPil.push([[sx * (hw - 0.040), y + 0.008, z + 0.012], [sx * (hw + 0.008), y + 0.004, z], [sx * (hw + 0.004), y - 0.010, z - 0.052]]);
          }
          chassis.add(this._buildSmoothLoft(aPil, matGlossBlack, sx > 0, 1.0, true));

          const cantR = [
            [[sx * 0.620, 1.028,  0.20], [sx * 0.648, 0.988,  0.20]],
            [[sx * 0.585, 1.022, -0.64], [sx * 0.655, 0.970, -0.64]],
            [[sx * 0.840, 0.848, -2.36], [sx * 0.920, 0.822, -2.36]]
          ];
          chassis.add(this._buildSmoothLoft(cantR, matPaint, sx > 0, 1.0, true));

          const sGlass = [
            [[sx * 0.780, 0.720,  1.04], [sx * 0.628, 1.012,  0.16]],
            [[sx * 0.815, 0.765, -0.18], [sx * 0.610, 1.008, -0.36]],
            [[sx * 0.845, 0.805, -0.84], [sx * 0.645, 0.985, -0.68]]
          ];
          chassis.add(this._buildSmoothLoft(sGlass, matCanopyGlass, sx < 0, 1.0, false));

          const bPil = [
            [[sx * 0.845, 0.800, -0.82], [sx * 0.925, 0.845, -1.72]],
            [[sx * 0.615, 1.005, -0.64], [sx * 0.840, 0.855, -2.36]]
          ];
          chassis.add(this._buildSmoothLoft(bPil, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(bPil, matInteriorDk, sx < 0, 1.0, false));

          const sideIntMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.44, 0.56), matHoneycomb);
          sideIntMesh.position.set(sx * (aHW(-0.64) - 0.045), 0.485, -0.64); sideIntMesh.rotation.y = sx * 0.22; chassis.add(sideIntMesh);
          const sideIntBlade = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.48, 0.14), matGlossCarbon);
          sideIntBlade.position.set(sx * (aHW(-0.84) - 0.015), 0.495, -0.84); sideIntBlade.rotation.x = 0.28; chassis.add(sideIntBlade);
          const sideRedSlash = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.44, 0.042), matSvjRed);
          sideRedSlash.position.set(sx * (aHW(-0.88) - 0.006), 0.485, -0.88); sideRedSlash.rotation.x = 0.28; chassis.add(sideRedSlash);

          const skBlade = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.046, 1.92), matGlossCarbon);
          skBlade.position.set(sx * (aHW(0.04) - 0.025), 0.148, 0.04); chassis.add(skBlade);
          const skRed = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.018, 1.76), matSvjRed);
          skRed.position.set(sx * (aHW(0.04) - 0.006), 0.185, 0.04); chassis.add(skRed);

          const mSt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.032, 0.065), matGlossCarbon);
          mSt.position.set(sx * 0.86, 0.76, 0.58); mSt.rotation.z = sx * 0.36; chassis.add(mSt);
          const mHd = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.068, 0.125), matGlossCarbon);
          mHd.position.set(sx * 0.98, 0.81, 0.56); mHd.rotation.y = sx * -0.18; chassis.add(mHd);

          const dc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.50, 1.74), matInteriorDk);
          dc.position.set(sx * 0.78, 0.46, 0.04); chassis.add(dc);
        }
      }

      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.52, 0.08), matInteriorDk); fw.position.set(0, 0.45, 0.94); chassis.add(fw);
      const rearBh = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.56, 0.08), matInteriorDk); rearBh.position.set(0, 0.50, -0.82); chassis.add(rearBh);
      const underTray = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.06, 4.46), matGlossCarbon); underTray.position.set(0, 0.14, 0.0); chassis.add(underTray);

      // 5. AVENTADOR SVJ REAR: 3-PILLAR ALA 2.0 CARBON WING, TRIPLE-Y LED TAILLIGHTS & 6-FIN DIFFUSER!
      {
        const rBand = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.088, 0.025), matRearScript);
        rBand.rotation.y = Math.PI; rBand.position.set(0, 0.785, -2.448); chassis.add(rBand);

        const hexBack = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.285), matHoneycomb);
        hexBack.rotation.y = Math.PI; hexBack.position.set(0, 0.565, -2.438); chassis.add(hexBack);
        const archTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.036, 0.048), matPaint);
        archTop.position.set(0, 0.688, -2.444); chassis.add(archTop);
        for (const sx of [-1, 1]) {
          const archLeg = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.34, 0.048), matPaint);
          archLeg.position.set(sx * 0.60, 0.555, -2.438); archLeg.rotation.z = sx * -0.78; chassis.add(archLeg);
        }

        const diffDeck = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.24, 0.32), matGlossCarbon);
        diffDeck.position.set(0, 0.250, -2.33); chassis.add(diffDeck);
        for (const fx of [-0.84, -0.60, -0.36, 0.36, 0.60, 0.84]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.235, 0.38), matGlossCarbon);
          fin.position.set(fx, 0.240, -2.35); chassis.add(fin);
        }

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.725, 0.755, -2.426);
          tlGrp.rotation.y = sx * -0.14;
          tlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.115, 0.048), matGlossBlack));
          for (const ox of [-0.14, 0.0, 0.14]) {
            const yU = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.018, 0.020), tMat); yU.position.set(ox + sx * 0.02, 0.024, -0.024); yU.rotation.z = sx * 0.52; tlGrp.add(yU);
            const yD = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.018, 0.020), tMat); yD.position.set(ox + sx * 0.02, -0.024, -0.024); yD.rotation.z = sx * -0.52; tlGrp.add(yD);
            const yM = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.018, 0.020), tMat); yM.position.set(ox - sx * 0.03, 0, -0.024); tlGrp.add(yM);
          }
          chassis.add(tlGrp);
        }

        const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.042, 0.28), matGlossCarbon);
        wingBlade.position.set(0, 1.075, -2.26); wingBlade.rotation.x = 0.07; wingBlade.castShadow = true; chassis.add(wingBlade);
        const ctrFin = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.24, 0.42), matPaint);
        ctrFin.position.set(0, 0.96, -2.14); ctrFin.rotation.x = -0.22; chassis.add(ctrFin);
        for (const sx of [-1, 1]) {
          const outPyl = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.24, 0.22), matGlossCarbon);
          outPyl.position.set(sx * 0.62, 0.96, -2.20); outPyl.rotation.x = -0.24; chassis.add(outPyl);
          const endP = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.165, 0.36), matGlossCarbon);
          endP.position.set(sx * 0.975, 1.06, -2.26); endP.rotation.z = sx * -0.14; chassis.add(endP);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("toroferro_v12", { arch: "jdm",      style: "supercar",       rhd: false, beltY: 0.72, roofY: 1.03, seatZ: -0.10, yFloor: 0.28, cabW: 1.50, windZ: 0.68, windY: 0.87, windTilt: -1.10, dashDrop: 0.085, dashBack: 0.06, special: "r35_mfd" });
