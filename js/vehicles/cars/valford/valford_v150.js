// ============================================================================
// js/vehicles/cars/valford/valford_v150.js
// 2018 Valford V-150 FX4 SuperCrew 4x4 (13th-Gen Ford F-150 1:1 Remodel!)
// Length: 5,890 mm | Width: 2,029 mm | Height: 1,910 mm | Wheelbase: 3,683 mm
// ============================================================================
(function() {
  KK.VehicleBuilder.registerCar("valford_v150", function(ctx) {
    const {
      vehicleId, vState, isLocal, isStaticProp, spec, root, chassis, cockpitCfg,
      popupHeadlights, basePaintHex, basePaintColor, cleanTireColor, mudBrownColor,
      snowWhiteColor, _usePhysicalPaint, matPaint, matTrim, matRubber, matCarbon,
      matGlass, matMetal, matGalv, matChrome, matSpring, matTire, rimHex, matRim,
      matBrake, matBrakeRotor, matBarrelIn, matHeadlightL, matHeadlightR, matHeadlight,
      matTaillightL, matTaillightR, matTaillight, matBlinker, matReverse, matEngineBlk,
      matDirtOverlay, hoodPivot
    } = ctx;
    let {
      cockpit,
      btrTurretPivot, btrGunGroup, btrMuzzleFlash, btrMuzzleTip,
      tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash,
      trackSys, tankDriverHoodMesh, tankUpgVisuals, tankXrayAnim,
      gradTurretPivot, gradPodPitch, gradFlashMesh,
      shilkaTurretPivot, shilkaGunPitch, shilkaBarrels, shilkaRadarDish, shilkaFlashes, shilkaXrayAnim,
      p140SturmGroup, p140ApsFlash, p140XrayAnim, p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip,
      matMainBarrelHot, matAutoBarrelHot,
      plateText, hlY, hlZ, hlSpread, roundHL
    } = ctx;

    {
      // ======================================================================
      // 2018 VALFORD V-150 FX4 SUPERCREW 4x4 (1:1 13TH-GEN FORD F-150)
      // Length: 5,890 mm (z = -2.945 .. +2.945)
      // Width:  2,029 mm (hw_max = 1.0145 m)
      // Height: 1,910 mm (standing roof crown = 1.910 m)
      // Wheelbase: 3,683 mm (Front axle +1.940 m, Rear axle -1.743 m)
      // ======================================================================
      plateText = "V150-FX4";
      roundHL = false;
      hlY = 1.02;
      hlZ = 2.88;
      hlSpread = 0.78;

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.28;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;

      const matPaintDS      = matPaint.clone();
      matPaintDS.side       = THREE.DoubleSide;
      const matJetBlack     = new THREE.MeshStandardMaterial({ color: 0x0e1117, roughness: 0.22, metalness: 0.36 });
      const matMatteBlk     = new THREE.MeshStandardMaterial({ color: 0x161a21, roughness: 0.88, metalness: 0.08 });
      const matBedliner     = new THREE.MeshStandardMaterial({ color: 0x12151b, roughness: 0.94, metalness: 0.05, side: THREE.DoubleSide });
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xf2f7fc, emissive: 0x3a4452, emissiveIntensity: 0.34,
        roughness: 0.12, metalness: 0.74
      });
      const matClearChrome  = new THREE.MeshStandardMaterial({
        color: 0xd4e0ec, emissive: 0x202834, emissiveIntensity: 0.24,
        roughness: 0.14, metalness: 0.56
      });
      const matDarkChrome   = new THREE.MeshStandardMaterial({ color: 0x1e242e, roughness: 0.18, metalness: 0.66 });
      const matBlueOval     = new THREE.MeshStandardMaterial({
        color: 0x1546a0, emissive: 0x071a42, emissiveIntensity: 0.25,
        roughness: 0.18, metalness: 0.52
      });
      const matRubyLens     = new THREE.MeshStandardMaterial({
        color: 0xb00e18, emissive: 0x62060c, emissiveIntensity: 0.62,
        roughness: 0.10, metalness: 0.42
      });
      const matTailTrim     = new THREE.MeshStandardMaterial({
        color: 0xffd6d8, emissive: 0x88141c, emissiveIntensity: 0.45,
        roughness: 0.14, metalness: 0.50
      });
      const matAmberC       = new THREE.MeshBasicMaterial({ color: 0xff9412 });
      const matFogLens      = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0x45566a, roughness: 0.16, metalness: 0.32 });
      const matInteriorDk   = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matAlum         = new THREE.MeshStandardMaterial({ color: 0xbac4cf, roughness: 0.30, metalness: 0.82 });
      const matSteel        = new THREE.MeshStandardMaterial({ color: 0x3b4350, roughness: 0.50, metalness: 0.76 });
      const matBlueV6       = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.30, metalness: 0.40 });
      const matHeadGlass    = new THREE.MeshStandardMaterial({
        color: 0xdcf0ff, roughness: 0.05, metalness: 0.32,
        transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide
      });
      const matTruckGlass   = new THREE.MeshStandardMaterial({
        color: 0x245676, emissive: 0x051420, emissiveIntensity: 0.20,
        roughness: 0.05, metalness: 0.64,
        transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide
      });
      const matPrivacyGlass = new THREE.MeshStandardMaterial({
        color: 0x122230, emissive: 0x030a10, emissiveIntensity: 0.16,
        roughness: 0.05, metalness: 0.68,
        transparent: true, opacity: 0.64, depthWrite: false, side: THREE.DoubleSide
      });

      const mkTextMat = (txt, color, font, wCv = 256, hCv = 56) => {
        const cv = document.createElement("canvas");
        cv.width = wCv; cv.height = hCv;
        const c = cv.getContext("2d");
        c.clearRect(0, 0, wCv, hCv);
        c.fillStyle = color; c.font = font; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(txt, wCv * 0.5, hCv * 0.52);
        return new THREE.MeshStandardMaterial({
          map: new THREE.CanvasTexture(cv), transparent: true, alphaTest: 0.12,
          roughness: 0.22, metalness: 0.58, depthWrite: false,
          polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
        });
      };
      const matV150Badge = mkTextMat("V-150", "#424c5a", "900 32px sans-serif", 200, 56);
      const matFx4Decal  = mkTextMat("FX4", "#d91822", "italic 900 36px sans-serif", 160, 56);

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matPaintDS, matJetBlack, matMatteBlk, matBrightChrome, matClearChrome,
        matDarkChrome, matBlueOval, matInteriorDk
      ];

      // ----------------------------------------------------------------------
      // EXACT 1:1 13TH-GEN FORD F-150 PARAMETRIC CURVES
      // Squared-off blueprint nose + crisp front-door window step-down!
      // ----------------------------------------------------------------------
      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const fHW = (z) => {
        let hw = 0.998;
        hw += 0.016 * Math.exp(-Math.pow((z - 1.940) / 0.44, 2));
        hw += 0.016 * Math.exp(-Math.pow((z + 1.743) / 0.44, 2));
        if (z > 2.62) hw -= 0.052 * Math.pow(clamp01((z - 2.62) / 0.26), 2.1);
        if (z < -2.62) hw -= 0.036 * Math.pow(clamp01((-2.62 - z) / 0.28), 2.0);
        return hw;
      };

      const fBeltY = (z) => {
        if (z >= 1.30) {
          const u = clamp01((z - 1.30) / (2.88 - 1.30));
          return 1.262 - 0.068 * Math.pow(u, 1.30);
        }
        if (z > 0.46 && z < 1.30) {
          const dropIn  = sstep(0.46, 0.72, z);
          const riseOut = sstep(1.30, 1.14, z);
          return 1.262 - 0.074 * dropIn * riseOut;
        }
        return 1.262;
      };

      // Tighter F-150 wheel arches (radius 0.472m, peak 0.86m) to eliminate hub gap
      const fBotY = (z) => {
        let y = 0.330;
        if (z > 2.54) y += 0.025 * sstep(2.54, 2.88, z);
        else if (z < -2.50) y += 0.085 * sstep(-2.50, -2.90, z);
        for (const az of [1.940, -1.743]) {
          const d = Math.abs(z - az);
          if (d < 0.472) {
            y = Math.max(y, 0.388 + Math.sqrt(Math.max(0, 0.472 * 0.472 - d * d)));
          }
        }
        return y;
      };

      const fTopInX = (z) => (z > 1.30 ? (0.875 - 0.035 * clamp01((z - 1.30) / 1.58)) : 0.888);

      const fFrontCornerX = fHW(2.88);
      const fFrontZ = (tx, u) => {
        const cFade = Math.max(0, 1 - Math.pow(Math.abs(tx), 3.0));
        const nose = 0.028 * Math.sin(u * Math.PI * 0.72);
        const tipZ = 2.938 + nose * cFade;
        return tipZ - (tipZ - 2.880) * Math.pow(Math.abs(tx), 2.8);
      };

      const fRearCornerX = fHW(-2.90);
      const fRearZ = (tx, u) => -2.936 + 0.036 * Math.pow(Math.abs(tx), 2.6);

      const fSideX = (z, u) => {
        const hw = fHW(z);
        const inArch = (Math.abs(z - 1.940) < 0.475) || (Math.abs(z + 1.743) < 0.475);
        const tuckBot = inArch ? 0.010 : 0.026;
        const bulge   = 0.012;
        return hw - tuckBot * Math.pow(1 - u, 2.0) + bulge * Math.sin(u * Math.PI) - 0.018 * Math.pow(u, 3.0);
      };

      const zStations = [
        -2.90, -2.70, -2.50, -2.28,
        -2.22, -2.16, -2.06, -1.94, -1.743, -1.54, -1.42, -1.32, -1.26,
        -1.14, -0.98, -0.82, -0.50, -0.10, 0.35, 0.46, 0.60, 0.72, 0.95, 1.14, 1.24, 1.30, 1.40,
        1.46, 1.52, 1.62, 1.74, 1.940, 2.14, 2.26, 2.36, 2.42,
        2.56, 2.70, 2.88
      ];

      // ----------------------------------------------------------------------
      // 1. SINGLE 360° WATERTIGHT ALUMINUM-BODY F-150 LOWER HULL
      // ----------------------------------------------------------------------
      {
        const vSteps = 12, nEnd = 16;
        const hullRings = [];

        const pushFrontCol = (tx) => {
          const yB = 0.355, yT = 1.194 - 0.006 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * fSideX(2.88, u), yB + (yT - yB) * u, fFrontZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (fFrontCornerX - 0.018), z0 = fFrontZ(tx, 1.0);
              ring.push([x0 * (1 - 0.03 * u), yT + 0.006 * Math.sin(u * Math.PI), z0 - 0.038 * u]);
            }
          }
          hullRings.push(ring);
        };

        const pushRearCol = (tx) => {
          const yB = 0.415, yT = 1.262;
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * fSideX(-2.90, u), yB + (yT - yB) * u, fRearZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (fRearCornerX - 0.018), z0 = fRearZ(tx, 1.0);
              ring.push([x0 * (1 - 0.03 * u), yT, z0 + 0.034 * u]);
            }
          }
          hullRings.push(ring);
        };

        const pushSideCol = (sx, z) => {
          const hw = fHW(z), yb = fBotY(z), yt = fBeltY(z), inX = fTopInX(z);
          const spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([sx * fSideX(z, u), yb + spanY * u, z]);
            } else {
              const u = (v - 0.84) / 0.16;
              const edgeX = hw - 0.018;
              ring.push([sx * (edgeX + (inX - edgeX) * u), yt + 0.008 * Math.sin(u * Math.PI), z]);
            }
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

      // Sealed Matte-Black Inner Wheel-Well Housings (eliminates see-through gaps!)
      {
        const wellArchGeo = new THREE.CylinderGeometry(0.49, 0.49, 0.34, 18, 1, false, 0, Math.PI);
        wellArchGeo.rotateZ(Math.PI / 2);
        for (const az of [1.940, -1.743]) {
          for (const sx of [-1, 1]) {
            const well = new THREE.Mesh(wellArchGeo, matBedliner);
            well.position.set(sx * 0.78, 0.42, az);
            chassis.add(well);
            const innerWall = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.56, 0.96), matBedliner);
            innerWall.position.set(sx * 0.62, 0.66, az);
            chassis.add(innerWall);
          }
        }
      }

      const frontSurf = (tx, y, zPad = 0.014) => {
        const yB = 0.355, yT = 1.194 - 0.006 * (tx * tx);
        const u = clamp01((y - yB) / Math.max(0.05, yT - yB));
        return [tx * fSideX(2.88, u), y, fFrontZ(tx, u) + zPad];
      };

      // ----------------------------------------------------------------------
      // 2. 13TH-GEN FORD F-150 FRONT FASCIA (CLIP-FREE BUMPER & HEADLIGHTS!)
      // ----------------------------------------------------------------------
      {
        const fbRings = [];
        const fbPts = [
          [-1.024, 2.52], [-1.024, 2.74], [-1.012, 2.86], [-0.965, 2.94], [-0.78, 2.98],
          [ 0.000, 3.00],
          [ 0.78,  2.98], [ 0.965, 2.94], [ 1.012, 2.86], [ 1.024, 2.74], [ 1.024, 2.52]
        ];
        for (let fi = 0; fi < fbPts.length; fi++) {
          const [bx, bz] = fbPts[fi];
          const isSide = Math.abs(bx) > 0.98;
          const xRet = isSide ? bx * 0.992 : bx * 0.985;
          const zRet = isSide ? bz : bz - 0.04;
          fbRings.push([
            [xRet, 0.44, zRet],
            [bx,   0.50, bz],
            [bx,   0.68, bz - (isSide ? 0 : 0.006)],
            [xRet, 0.71, zRet]
          ]);
        }
        chassis.add(this._buildSmoothLoft(fbRings, matBrightChrome, false, 1.0, true));

        const dam = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.11, 0.14), matMatteBlk);
        dam.position.set(0, 0.385, 2.90); chassis.add(dam);
        const bPad = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.15, 0.04), matJetBlack);
        bPad.position.set(0, 0.575, 2.988); chassis.add(bPad);

        for (const sx of [-1, 1]) {
          const fogBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.105, 0.032), matJetBlack);
          fogBox.position.set(sx * 0.73, 0.58, 2.968); fogBox.rotation.y = sx * 0.10; chassis.add(fogBox);
          const fogL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.072, 0.036), matFogLens);
          fogL.position.set(sx * 0.73, 0.58, 2.972); fogL.rotation.y = sx * 0.10; chassis.add(fogL);
        }

        const nG = 12;
        const grBackR = [];
        for (let j = 0; j <= nG; j++) {
          const tx = -0.58 + (1.16 * j) / nG;
          grBackR.push([frontSurf(tx, 0.75, 0.016), frontSurf(tx * 0.94, 1.15, 0.016)]);
        }
        chassis.add(this._buildSmoothLoft(grBackR, matJetBlack, false, 1.0, false));

        for (const [gy, gh, sxScale] of [[1.135, 0.044, 0.95], [0.955, 0.068, 0.98], [0.775, 0.044, 1.00]]) {
          const barR = [];
          for (let j = 0; j <= nG; j++) {
            const tx = (-0.58 + (1.16 * j) / nG) * sxScale;
            barR.push([frontSurf(tx, gy - gh * 0.5, 0.022), frontSurf(tx, gy + gh * 0.5, 0.022)]);
          }
          chassis.add(this._buildSmoothLoft(barR, matBrightChrome, false, 1.0, false));
        }
        for (const sx of [-1, 1]) {
          const sideC = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.41, 0.034), matBrightChrome);
          const pS = frontSurf(sx * 0.57, 0.955, 0.022);
          sideC.position.set(pS[0], pS[1], pS[2]);
          sideC.rotation.z = sx * 0.08;
          chassis.add(sideC);
        }

        const pOval = frontSurf(0, 0.955, 0.032);
        const ovalRim = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.018, 20), matBrightChrome);
        ovalRim.rotation.x = Math.PI / 2; ovalRim.scale.set(1.58, 1.0, 0.72);
        ovalRim.position.set(0, pOval[1], pOval[2]); chassis.add(ovalRim);
        const ovalCore = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.022, 20), matBlueOval);
        ovalCore.rotation.x = Math.PI / 2; ovalCore.scale.set(1.58, 1.0, 0.72);
        ovalCore.position.set(0, pOval[1], pOval[2] + 0.002); chassis.add(ovalCore);

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
          const hlR = [
            [frontSurf(sx * 0.62, 0.765, 0.018), frontSurf(sx * 0.62, 1.155, 0.018)],
            [frontSurf(sx * 0.98, 0.772, 0.022), frontSurf(sx * 0.98, 1.156, 0.022)],
            [
              [sx * (fSideX(2.88, 0.50) + 0.018), 0.774, 2.894],
              [sx * (fSideX(2.88, 0.92) + 0.018), 1.157, 2.894]
            ],
            [
              [sx * (fSideX(2.84, 0.50) + 0.018), 0.776, 2.84],
              [sx * (fSideX(2.84, 0.92) + 0.018), 1.158, 2.84]
            ],
            [
              [sx * (fSideX(2.76, 0.50) + 0.018), 0.782, 2.76],
              [sx * (fSideX(2.76, 0.92) + 0.018), 1.160, 2.76]
            ]
          ];
          chassis.add(this._buildSmoothLoft(hlR, matDarkChrome, sx < 0, 1.0, false));
          const hlGlass = hlR.map(r => r.map(p => [p[0] + sx * 0.004, p[1], p[2] + 0.006]));
          chassis.add(this._buildSmoothLoft(hlGlass, matHeadGlass, sx < 0, 1.0, false));

          const pTopIn  = new THREE.Vector3(...frontSurf(sx * 0.64, 1.132, 0.024));
          const pTopOut = new THREE.Vector3(...frontSurf(sx * 0.94, 1.134, 0.024));
          const pBotOut = new THREE.Vector3(...frontSurf(sx * 0.94, 0.790, 0.024));
          const pBotIn  = new THREE.Vector3(...frontSurf(sx * 0.64, 0.788, 0.024));
          const cPath = new THREE.CurvePath();
          cPath.add(new THREE.LineCurve3(pTopIn, pTopOut));
          cPath.add(new THREE.LineCurve3(pTopOut, pBotOut));
          cPath.add(new THREE.LineCurve3(pBotOut, pBotIn));
          chassis.add(new THREE.Mesh(new THREE.TubeGeometry(cPath, 18, 0.010, 6, false), matAmberC));

          for (const [py, rad] of [[1.045, 0.048], [0.875, 0.046]]) {
            const pL = frontSurf(sx * 0.78, py, 0.022);
            const ring = new THREE.Mesh(new THREE.TorusGeometry(rad + 0.008, 0.008, 8, 16), matBrightChrome);
            ring.position.set(pL[0], pL[1], pL[2]); ring.rotation.y = sx * 0.12; chassis.add(ring);
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(rad, 12, 8), sideLensMat);
            bulb.scale.set(1, 0.94, 0.45); bulb.position.set(pL[0], pL[1], pL[2] + 0.004); chassis.add(bulb);
          }
        }
      }

      // ----------------------------------------------------------------------
      // 3. OPENING SCULPTED F-150 HOOD ON `hoodPivot` + TALL WHIP ANTENNA!
      // ----------------------------------------------------------------------
      hoodPivot.position.set(0, 1.262, 1.30);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.30, 0.64, 0.98, 1.32, 1.58];
        const nHX = 16;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi], uZ = lzB / 1.58;
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF
              ? (fFrontZ(tx, 1.0) - 0.036 - 1.30)
              : (lzB - 0.028 * Math.pow(Math.abs(tx), 2.6) * sstep(0.55, 1.0, uZ));
            const wz = 1.30 + lz;
            const hw = isF
              ? ((fFrontCornerX - 0.018) * 0.98)
              : (fTopInX(Math.min(2.88, wz)) + 0.052);
            const px = tx * hw;
            const dome = 0.026 * Math.sin(uZ * Math.PI * 0.92) * sstep(0.56, 0.34, Math.abs(tx));
            const yT = isF
              ? (1.194 - 0.006 * (tx * tx) - 1.262 + 0.004)
              : (fBeltY(Math.min(2.88, wz)) - 1.262 + 0.014 * (1 - tx * tx) + dome);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.024, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
      }

      const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.006, 0.82, 6), matJetBlack);
      whip.position.set(-0.86, 1.66, 1.40); chassis.add(whip);

      // ----------------------------------------------------------------------
      // 3B. 3.5L ECOBOOST TWIN-TURBO V6 ENGINE BAY + 4x4 LADDER FRAME (X-RAY!)
      // ----------------------------------------------------------------------
      {
        const engGrp = new THREE.Group();
        engGrp.position.set(0, 0.84, 1.94);
        const v6Blk = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.42, 0.58), matAlum);
        engGrp.add(v6Blk);
        for (const sx of [-1, 1]) {
          const head = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.54), matBlueV6);
          head.position.set(sx * 0.25, 0.18, 0); head.rotation.z = sx * -0.42; engGrp.add(head);
          const turbo = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.026, 8, 12), matAlum);
          turbo.position.set(sx * 0.36, 0.02, 0.14); engGrp.add(turbo);
        }
        const intake = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.14, 0.50), matMatteBlk);
        intake.position.set(0, 0.26, 0); engGrp.add(intake);
        const rad = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.48, 0.06), matAlum);
        rad.position.set(0, -0.02, 0.72); engGrp.add(rad);
        chassis.add(engGrp);

        for (const sx of [-1, 1]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 5.24), matSteel);
          rail.position.set(sx * 0.48, 0.43, 0.0); chassis.add(rail);
          const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.18), matSteel);
          leaf.position.set(sx * 0.56, 0.43, -1.743); chassis.add(leaf);
        }
        const transCase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.46), matAlum);
        transCase.position.set(0, 0.45, 0.52); chassis.add(transCase);
        const rearShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 2.28, 10), matSteel);
        rearShaft.rotation.x = Math.PI / 2; rearShaft.position.set(0, 0.43, -0.60); chassis.add(rearShaft);
        const rearAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.62, 12), matSteel);
        rearAxle.rotation.z = Math.PI / 2; rearAxle.position.set(0, 0.41, -1.743); chassis.add(rearAxle);
        const rearDiff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), matSteel);
        rearDiff.position.set(0, 0.41, -1.743); chassis.add(rearDiff);
        const underSpare = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.26, 18), matMatteBlk);
        underSpare.position.set(0, 0.39, -2.38); chassis.add(underSpare);
      }

      // ----------------------------------------------------------------------
      // 4. SUPERCREW 4-DOOR CAB (SEALED WINDOWS + ACCURATE RAKE) + HOLLOW BED
      // ----------------------------------------------------------------------
      const wsBotZ = 1.32, wsTopZ = 0.66, cabBackZ = -0.98;
      const fRoofY = (z) => 1.886 + 0.018 * Math.sin(clamp01((wsTopZ - z) / (wsTopZ - cabBackZ)) * Math.PI);
      const fRoofW = (z) => 0.805 - 0.012 * clamp01((wsTopZ - z) / (wsTopZ - cabBackZ));

      {
        const nRX = 12;
        const wsRings = [], roofRings = [], headRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = wsBotZ + (wsTopZ - wsBotZ) * v;
          const yW = 1.248 + (1.886 - 1.248) * Math.pow(v, 0.94);
          const hwW = 0.896 + (fRoofW(wsTopZ) - 0.896) * v;
          const rW = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.018 * (1 - tx * tx), zW + 0.044 * (1 - 0.15 * v) * (1 - tx * tx)]);
          }
          wsRings.push(rW);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matTruckGlass, true, 1.0, false));

        const rZ = [wsTopZ, 0.28, -0.14, -0.56, cabBackZ];
        for (let ri = 0; ri < rZ.length; ri++) {
          const zB = rZ[ri], uR = ri / (rZ.length - 1), hw = fRoofW(zB), yE = fRoofY(zB);
          const fB = 0.036 * Math.pow(1 - uR, 2.2);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX, d = 0.020 * (1 - tx * tx);
            rT.push([tx * hw, yE + d, zB + fB * (1 - tx * tx)]);
            rH.push([tx * (hw - 0.018), yE + d - 0.024, zB + fB * (1 - tx * tx)]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        for (const sx of [-1, 1]) {
          const rChan = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.008, 1.56), matMatteBlk);
          rChan.position.set(sx * 0.66, 1.902, -0.16);
          chassis.add(rChan);
        }

        const rearCabGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.64), matPrivacyGlass);
        rearCabGlass.rotation.y = Math.PI;
        rearCabGlass.position.set(0, 1.57, cabBackZ + 0.012);
        chassis.add(rearCabGlass);

        const rearCabWall = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.56, 0.04), matPaintDS);
        rearCabWall.position.set(0, 0.99, cabBackZ);
        chassis.add(rearCabWall);

        const cabBedGap = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.88, 0.035), matJetBlack);
        cabBedGap.position.set(0, 0.82, -1.005);
        chassis.add(cabBedGap);

        const cargoLamp = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.052, 0.036), matRubyLens);
        cargoLamp.position.set(0, 1.878, cabBackZ - 0.012);
        chassis.add(cargoLamp);

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.046, 0.14), matMatteBlk);
        cowl.position.set(0, 1.262, 1.32); chassis.add(cowl);

        // OPEN HOLLOW PICKUP BED
        const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.06, 1.86), matBedliner);
        bedFloor.position.set(0, 0.73, -1.95); chassis.add(bedFloor);
        const bedBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.54, 0.06), matBedliner);
        bedBulkhead.position.set(0, 1.00, -1.03); chassis.add(bedBulkhead);
        const tailgateIn = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.54, 0.05), matBedliner);
        tailgateIn.position.set(0, 1.00, -2.86); chassis.add(tailgateIn);

        for (const sx of [-1, 1]) {
          const bedSideIn = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.54, 1.84), matBedliner);
          bedSideIn.position.set(sx * 0.84, 1.00, -1.95); chassis.add(bedSideIn);
          const railCap = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.026, 1.88), matMatteBlk);
          railCap.position.set(sx * 0.905, 1.272, -1.95); chassis.add(railCap);

          const aPil = [];
          for (let k = 0; k <= 5; k++) {
            const v = k / 5;
            const z = wsBotZ + (wsTopZ - wsBotZ) * v;
            const y = 1.248 + (1.886 - 1.248) * Math.pow(v, 0.94);
            const hw = 0.896 + (fRoofW(wsTopZ) - 0.896) * v;
            aPil.push([
              [sx * (hw - 0.042), y + 0.008, z + 0.012],
              [sx * (hw + 0.010), y + 0.004, z],
              [sx * (hw + 0.006), y - 0.014, z - 0.062]
            ]);
          }
          chassis.add(this._buildSmoothLoft(aPil, matPaintDS, sx > 0, 1.0, true));

          const cantR = [];
          for (const z of rZ) {
            const hw = fRoofW(z), yE = fRoofY(z);
            cantR.push([
              [sx * (hw - 0.016), yE + 0.006, z],
              [sx * (hw + 0.016), yE - 0.004, z],
              [sx * (hw + 0.024), yE - 0.048, z]
            ]);
          }
          chassis.add(this._buildSmoothLoft(cantR, matPaintDS, sx > 0, 1.0, true));

          const bPil = [
            [[sx * 0.902, 1.248, 0.10], [sx * 0.902, 1.248, -0.04]],
            [[sx * 0.806, 1.882, 0.08], [sx * 0.806, 1.882, -0.06]]
          ];
          chassis.add(this._buildSmoothLoft(bPil, matJetBlack, sx > 0, 1.0, false));

          const cPil = [
            [[sx * 0.900, 1.248, -0.80], [sx * 0.900, 1.248, cabBackZ], [sx * 0.74, 1.248, cabBackZ]],
            [[sx * 0.795, 1.882, -0.82], [sx * 0.795, 1.882, cabBackZ], [sx * 0.74, 1.882, cabBackZ]]
          ];
          chassis.add(this._buildSmoothLoft(cPil, matPaintDS, sx < 0, 1.0, true));

          const fGlassZ = [1.26, 1.14, 0.95, 0.72, 0.60, 0.46, 0.05];
          const sGlassF = fGlassZ.map((z, idx) => {
            const topZ = (idx === 0) ? 0.68 : Math.min(0.66, z);
            const botY = fBeltY(z) - 0.018;
            const topY = fRoofY(topZ) - 0.012;
            const botX = fTopInX(z) + 0.012;
            const topX = fRoofW(topZ) + 0.004;
            return [[sx * botX, botY, z], [sx * topX, topY, topZ]];
          });
          const sGlassR = [
            [[sx * 0.900, 1.244, 0.03],  [sx * 0.804, 1.874, 0.01]],
            [[sx * 0.898, 1.244, -0.82], [sx * 0.794, 1.874, -0.82]]
          ];
          chassis.add(this._buildSmoothLoft(sGlassF, matTruckGlass, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(sGlassR, matPrivacyGlass, sx < 0, 1.0, false));

          const mArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.052, 0.082), matMatteBlk);
          mArm.position.set(sx * 0.94, 1.24, 0.96); chassis.add(mArm);
          const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.10), matMatteBlk);
          mHead.position.set(sx * 1.07, 1.28, 0.94); chassis.add(mHead);
          const mCap = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.08, 0.104), matBrightChrome);
          mCap.position.set(sx * 1.07, 1.33, 0.94); chassis.add(mCap);

          for (const hz of [0.22, -0.62]) {
            const hBlk = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.036, 0.16), matMatteBlk);
            hBlk.position.set(sx * (fSideX(hz, 0.82) + 0.014), 1.09, hz); chassis.add(hBlk);
          }

          const stepBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 2.08), matMatteBlk);
          stepBar.position.set(sx * 1.02, 0.35, 0.14); chassis.add(stepBar);

          const fBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.068), matV150Badge);
          fBadge.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
          fBadge.position.set(sx * (fHW(1.36) + 0.012), 1.15, 1.36);
          chassis.add(fBadge);

          const fx4 = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.085), matFx4Decal);
          fx4.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
          fx4.position.set(sx * (fHW(-2.34) + 0.012), 1.13, -2.34);
          chassis.add(fx4);
        }
      }

      // ----------------------------------------------------------------------
      // 5. 13TH-GEN FORD F-150 REAR END:
      //    - Chrome Step Bumper w/ Black Center Step Pad & Tow Hitch
      //    - Sculpted Tailgate w/ Black Handle, Blue Oval & "V-150" Badge
      //    - IRL Notched Angled Side-Wrap F-150 Taillights (Ruby Rear Face!)
      // ----------------------------------------------------------------------
      {
        const rb = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.22, 0.18), matBrightChrome);
        rb.position.set(0, 0.48, -2.93); rb.castShadow = true; chassis.add(rb);
        const rbPad = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.026, 0.14), matMatteBlk);
        rbPad.position.set(0, 0.595, -2.92); chassis.add(rbPad);
        const pAlc = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.19, 0.03), matJetBlack);
        pAlc.position.set(0, 0.49, -3.015); chassis.add(pAlc);
        const hitch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.18), matSteel);
        hitch.position.set(0, 0.34, -2.95); chassis.add(hitch);

        const tgHandle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.10, 0.032), matJetBlack);
        tgHandle.position.set(0, 1.16, -2.940); chassis.add(tgHandle);

        const rOvalRim = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.016, 18), matBrightChrome);
        rOvalRim.rotation.x = Math.PI / 2; rOvalRim.scale.set(1.58, 1.0, 0.72);
        rOvalRim.position.set(0, 0.94, -2.944); chassis.add(rOvalRim);
        const rOvalCore = new THREE.Mesh(new THREE.CylinderGeometry(0.070, 0.070, 0.020, 18), matBlueOval);
        rOvalCore.rotation.x = Math.PI / 2; rOvalCore.scale.set(1.58, 1.0, 0.72);
        rOvalCore.position.set(0, 0.94, -2.946); chassis.add(rOvalCore);

        const tgBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.068), matV150Badge);
        tgBadge.rotation.y = Math.PI;
        tgBadge.position.set(0.56, 0.92, -2.946);
        chassis.add(tgBadge);

        // Iconic 13th-Gen F-150 Notched Angled-Side Taillights!
        const makeNotchedTailShape = (pad = 0) => {
          const s = new THREE.Shape();
          s.moveTo(-0.02 - pad, -0.215 - pad);
          s.lineTo( 0.09 + pad, -0.215 - pad);
          s.lineTo( 0.09 + pad, -0.020);
          s.lineTo( 0.21 + pad,  0.105);
          s.lineTo( 0.21 + pad,  0.215 + pad);
          s.lineTo(-0.02 - pad,  0.215 + pad);
          s.closePath();
          return s;
        };

        const tlBezelGeo = new THREE.ExtrudeGeometry(makeNotchedTailShape(0.008), { depth: 0.160, bevelEnabled: false });
        const tlLensGeo  = new THREE.ExtrudeGeometry(makeNotchedTailShape(0.000), { depth: 0.166, bevelEnabled: false });
        tlBezelGeo.rotateY(-Math.PI / 2);
        tlLensGeo.rotateY(-Math.PI / 2);

        for (const sx of [-1, 1]) {
          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.992, 0.96, -2.925);

          const bezel = new THREE.Mesh(tlBezelGeo, matJetBlack);
          bezel.position.set((sx > 0) ? 0.006 : 0.154, 0, 0);
          tlGrp.add(bezel);

          // Red lens sits 6mm proud of bezel on both rear (-Z) and outer side (X)!
          const lens = new THREE.Mesh(tlLensGeo, matRubyLens);
          lens.position.set((sx > 0) ? 0.012 : 0.154, 0, -0.014);
          tlGrp.add(lens);

          // Lower-inner clear reverse lamp block on rear ruby face
          const revBox = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.095, 0.012), matReverse);
          revBox.position.set(sx * -0.088, -0.105, -0.036);
          tlGrp.add(revBox);

          // Bright accent strip along upper rear edge
          const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.016, 0.012), matTailTrim);
          topBar.position.set(sx * -0.072, 0.185, -0.036);
          tlGrp.add(topBar);

          chassis.add(tlGrp);
        }

        const exTip = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.22, 12), matBrightChrome);
        exTip.rotation.z = Math.PI / 2;
        exTip.position.set(-0.92, 0.36, -2.54);
        chassis.add(exTip);
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.30, 0.90);
    }

    Object.assign(ctx, {
      cockpit,
      btrTurretPivot, btrGunGroup, btrMuzzleFlash, btrMuzzleTip,
      tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash,
      trackSys, tankDriverHoodMesh, tankUpgVisuals, tankXrayAnim,
      gradTurretPivot, gradPodPitch, gradFlashMesh,
      shilkaTurretPivot, shilkaGunPitch, shilkaBarrels, shilkaRadarDish, shilkaFlashes, shilkaXrayAnim,
      p140SturmGroup, p140ApsFlash, p140XrayAnim, p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip,
      matMainBarrelHot, matAutoBarrelHot,
      plateText, hlY, hlZ, hlSpread, roundHL
    });
  });

  if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
    KK.CockpitBuilder.registerConfig("valford_v150", {
      arch: "pickup", style: "overland_util", rhd: false,
      beltY: 1.25, roofY: 1.88, seatZ: 0.30, yFloor: 0.68, cabW: 1.66,
      windZ: 1.20, windY: 1.56, windTilt: -0.58, dashDrop: 0.06, dashBack: 0.05
    });
  }
})();
