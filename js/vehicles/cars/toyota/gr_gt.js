// Auto-modularized vehicle builder: gr_gt (2026 Oregga GG-T (4.0L TT V8 Hybrid))
KK.VehicleBuilder.registerCar("gr_gt", function(ctx) {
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
      // 2026 OREGGA GR GT (TOYOTA GR GT) — EXACT 1:1 CURVED SUPERCAR MODEL!
      // Length: 4,820 mm | Width: 2,000 mm | Height: 1,195 mm | Wheelbase: 2,725 mm
      // Kerb Weight: 1,750 kg | 4.0L Hot-Vee Twin-Turbo V8 Hybrid (650 PS / 850 Nm)
      // ======================================================================
      plateText = "GG-T";
      roundHL = false;
      const w = spec.bodyWidth; // 2.000 m exact
      hlY = 0.60; hlZ = 2.26; hlSpread = 0.72;

      matPaint.roughness = 0.13;
      matPaint.metalness = 0.44;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matGlossCarbon = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: this._getCarbonWeaveTex(), roughness: 0.24, metalness: 0.34
      });
      const matHoneycomb = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: this._getHoneycombTex(), roughness: 0.78, metalness: 0.20
      });
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x0b0e13, roughness: 0.12, metalness: 0.48, side: THREE.DoubleSide });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x161a20, roughness: 0.84, metalness: 0.12 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matDarkChrome = new THREE.MeshStandardMaterial({ color: 0x4b5360, roughness: 0.20, metalness: 0.86, side: THREE.DoubleSide });
      const matRedAccent  = new THREE.MeshStandardMaterial({ color: 0xe01824, roughness: 0.24, metalness: 0.30 });
      const matDrl        = new THREE.MeshBasicMaterial({ color: 0xf4faff });
      const matTurnAmber  = new THREE.MeshBasicMaterial({ color: 0xff8c0a });
      const matRedRefl    = new THREE.MeshBasicMaterial({ color: 0xc8121c });
      const matGrGlass    = new THREE.MeshStandardMaterial({
        color: 0x3b8ec4, emissive: 0x092438, emissiveIntensity: 0.22,
        roughness: 0.06, metalness: 0.68,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matGlossCarbon, matJetBlack, matMatteBlk, matInteriorDk, matDarkChrome, matRedAccent
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      // Unified front-nose planform helpers so flanks, nose, visor, lip, hood, and fixtures share one curve.
      const NOSE_MAX_HW = 0.805;
      const NOSE_BASE_Z = 2.408;
      const NOSE_CURVE_K = 0.148;
      const grNoseZ = (xAbs, zOffset = 0, curveScale = 1.0) => {
        const tx = clamp01(Math.abs(xAbs) / NOSE_MAX_HW);
        return NOSE_BASE_Z + zOffset - NOSE_CURVE_K * curveScale * (tx * tx);
      };
      // Signed yaw rotating local +Z outward normal to match dZ/dX of the curved front nose.
      const grNoseYaw = (sx, xAbs, curveScale = 1.0) => {
        const tx = clamp01(Math.abs(xAbs) / NOSE_MAX_HW);
        const dzdx = -(2 * NOSE_CURVE_K * curveScale * tx) / NOSE_MAX_HW;
        return sx * Math.atan2(-dzdx, 1.0);
      };

      const grHW = (z) => {
        let hw = 0.960;
        hw += 0.032 * Math.exp(-Math.pow((z - 1.46) / 0.48, 2));  // Muscular front fender (~0.992m)
        hw += 0.040 * Math.exp(-Math.pow((z + 1.24) / 0.56, 2));  // Wide rear haunch max = 1.000m (2,000 mm!)
        hw -= 0.034 * Math.exp(-Math.pow((z - 0.14) / 0.54, 2));  // Sculpted side waist behind front vent
        if (z > 1.78) {
          const u = clamp01((z - 1.78) / 0.65);
          hw -= 0.230 * Math.pow(u, 2.05);
        }
        if (z < -1.68) {
          const u = clamp01((-1.68 - z) / 0.74);
          hw -= 0.195 * Math.pow(u, 2.0);
        }
        return hw;
      };

      const grBeltY = (z) => {
        if (z >= 0.56) {
          const u = clamp01((z - 0.56) / (2.40 - 0.56));
          const base = 0.805 - 0.255 * Math.pow(u, 1.48);
          const fenderCrest = 0.052 * Math.exp(-Math.pow((z - 1.475) / 0.44, 2));
          return base + fenderCrest;
        } else if (z >= -1.68) {
          const u = clamp01((0.56 - z) / (0.56 + 1.68));
          return 0.805 + 0.068 * sstep(0.18, 1.0, u);
        } else {
          const u = clamp01((-1.68 - z) / (2.40 - 1.68));
          return 0.873 - 0.038 * Math.pow(u, 1.3);
        }
      };

      const grBotY = (z) => {
        let y = 0.120;
        if (z > 2.08) y += 0.025 * sstep(2.08, 2.40, z);
        else if (z < -1.96) y += 0.055 * sstep(-1.96, -2.40, z);
        const df = Math.abs(z - 1.475);
        if (df < 0.405) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.405 * 0.405 - df * df)));
        const dr = Math.abs(z + 1.250);
        if (dr < 0.415) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.415 * 0.415 - dr * dr)));
        return y;
      };

      const grTopInnerX = (z) => {
        if (z > 0.56) {
          const u = clamp01((z - 0.56) / (2.40 - 0.56));
          return 0.74 - 0.16 * Math.pow(u, 1.35);
        } else if (z > -1.68) {
          const u = clamp01((0.56 - z) / (0.56 + 1.68));
          return 0.75 + 0.03 * Math.sin(u * Math.PI);
        } else {
          const u = clamp01((-1.68 - z) / (2.40 - 1.68));
          return 0.76 - 0.10 * Math.pow(u, 1.35);
        }
      };

      const grHoodY = (px, lz) => {
        const wz = 0.56 + lz;
        const uZ = clamp01(lz / 1.80);
        const halfW = grTopInnerX(wz) + 0.018;
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, halfW)));
        const baseY = grBeltY(wz) - 0.805;
        const noseBlend = sstep(0.75, 1.0, uZ);
        const camber = (0.024 * (1 - noseBlend) + 0.012 * noseBlend) * (1 - tx * tx);
        const bulge = 0.020 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow(tx / 0.46, 2));
        const frontTuck = -0.014 * Math.pow(noseBlend, 1.6);
        return baseY + camber + bulge + frontTuck + 0.004;
      };

      const grFrontCornerZ = (xAbs) => grNoseZ(xAbs, -0.003, 1.0);
      const grRearCornerZ = (xAbs) => {
        const tx = clamp01(xAbs / 0.805);
        return -2.385 + 0.075 * (tx * tx);
      };

      const zStations = [
        -2.40, -2.28, -2.12, -1.94, -1.70,
        -1.665, -1.630, -1.575, -1.495, -1.400, -1.325, -1.250, -1.175, -1.100, -1.005, -0.925, -0.870, -0.835,
        -0.815, -0.52, -0.20, 0.12, 0.44, 0.56, 0.76, 0.94, 1.045,
        1.070, 1.100, 1.155, 1.235, 1.325, 1.400, 1.475, 1.550, 1.625, 1.715, 1.795, 1.850, 1.880,
        1.905, 2.02, 2.12, 2.20, 2.27, 2.32, 2.355
      ];

      // 1. SCULPTED WIDEBODY FLANKS + MASSIVE VERTICAL GT3 FRONT-FENDER EXTRACTION VENTS!
      const vSteps = 10;
      for (const sx of [-1, 1]) {
        const rings = [];
        for (let zi = 0; zi < zStations.length; zi++) {
          const z = zStations[zi];
          const hw = grHW(z);
          const yb = grBotY(z);
          const yt = grBeltY(z);
          const inX = grTopInnerX(z);
          const spanY = Math.max(0.055, yt - yb);
          const inArch = (Math.abs(z - 1.475) < 0.405) || (Math.abs(z + 1.250) < 0.415);
          const frontCornerBlend = sstep(1.96, 2.355, z);
          const rearCornerBlend  = sstep(-2.02, -2.40, z);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            let px, py, xMag;
            if (v <= 0.78) {
              const u = v / 0.78;
              py = yb + spanY * Math.pow(u, 0.96);
              const tuckBot = inArch ? 0.014 : 0.056;
              xMag = hw - tuckBot * Math.pow(1 - u, 2.0) + 0.032 * Math.sin(u * Math.PI) - 0.034 * Math.pow(u, 3.0);
              if (z > 0.68 && z < 1.06 && py > 0.14 && py < 0.72) {
                const uV = sstep(0.68, 0.86, z) * sstep(1.06, 0.96, z);
                const uH = Math.sin(clamp01((py - 0.14) / 0.58) * Math.PI);
                xMag -= 0.088 * uV * uH;
              }
              if (z > -0.82 && z < 0.74) {
                xMag -= 0.026 * Math.exp(-Math.pow((py - 0.28) / 0.11, 2));
              }
              if (frontCornerBlend > 0) {
                const targetX = Math.min(xMag, NOSE_MAX_HW);
                xMag = xMag * (1 - frontCornerBlend * 0.75) + targetX * (frontCornerBlend * 0.75);
              }
              px = sx * xMag;
            } else {
              const u = (v - 0.78) / 0.22;
              const edgeX = hw - 0.034;
              xMag = edgeX + (inX - edgeX) * Math.pow(u, 0.92);
              px = sx * xMag;
              py = yt + Math.sin(u * Math.PI) * 0.018 - 0.008 * u;
            }

            let pz = z;
            if (frontCornerBlend > 0) {
              const zCap = grFrontCornerZ(Math.min(xMag, NOSE_MAX_HW));
              const blend = Math.min(1.0, frontCornerBlend * 0.92);
              pz = z * (1 - blend) + Math.min(z, zCap) * blend;
            }
            if (rearCornerBlend > 0) {
              const zCap = grRearCornerZ(xMag) + 0.006;
              pz = z * (1 - rearCornerBlend) + Math.max(z, zCap) * rearCornerBlend;
            }
            ring.push([px, py, pz]);
          }
          rings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rings, matPaint, sx > 0, 1.2, true));

        for (const [az, rArch] of [[1.475, 0.405], [-1.250, 0.415]]) {
          const archRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1.0 - ai / 18);
            const pz = az + Math.cos(ang) * rArch;
            const py = 0.295 + Math.sin(ang) * rArch;
            const xOut = grHW(pz) - 0.014;
            const xIn  = xOut - 0.092;
            archRings.push([[sx * xOut, py, pz], [sx * xIn, py - 0.010, pz]]);
          }
          chassis.add(this._buildSmoothLoft(archRings, matJetBlack, sx < 0, 1.0, false));
        }

        const fVentBox = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.54, 0.18), matJetBlack);
        fVentBox.position.set(sx * (grHW(0.92) - 0.072), 0.42, 0.92);
        chassis.add(fVentBox);
        const fVentBlade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.56, 0.095), matPaint);
        fVentBlade.position.set(sx * (grHW(1.02) - 0.018), 0.42, 1.02);
        chassis.add(fVentBlade);

        const skirtRings = [];
        const skZ = [-0.76, -0.42, -0.10, 0.14, 0.44, 0.72, 0.98];
        for (let si = 0; si < skZ.length; si++) {
          const sz = skZ[si];
          const xOut = grHW(sz) - 0.012;
          const xIn  = xOut - 0.095;
          skirtRings.push([
            [sx * xIn,  0.162, sz],
            [sx * xOut, 0.158, sz],
            [sx * xOut, 0.115, sz],
            [sx * xIn,  0.115, sz]
          ]);
        }
        chassis.add(this._buildSmoothLoft(skirtRings, matGlossCarbon, sx > 0, 1.0, true));

        const rearScoop = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.24), matJetBlack);
        rearScoop.position.set(sx * (grHW(-0.66) - 0.045), 0.22, -0.66);
        chassis.add(rearScoop);

        const fRefl = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.145, 0.026), matTurnAmber);
        fRefl.position.set(sx * (grHW(1.94) - 0.008), 0.42, 1.94);
        fRefl.rotation.x = 0.18;
        chassis.add(fRefl);
        const rRefl = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.145, 0.026), matRedRefl);
        rRefl.position.set(sx * (grHW(-1.74) - 0.006), 0.48, -1.74);
        rRefl.rotation.x = -0.14;
        chassis.add(rRefl);

        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.855, 0.840, 0.26);
        const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.032, 0.060), matJetBlack);
        stalk.position.set(sx * 0.032, -0.022, 0); stalk.rotation.z = sx * 0.34; mGrp.add(stalk);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.084, 12, 8), matJetBlack);
        cap.scale.set(1.38, 0.66, 0.92); cap.position.set(sx * 0.105, 0.016, -0.01); mGrp.add(cap);
        chassis.add(mGrp);
      }

      // 2. RAZOR-SHARP HAMMERHEAD FRONT NOSE, SLIM LED HEADLIGHTS & SOLID SLATTED GRILLE!
      {
        const nX = 16;
        const noseRings = [];
        for (let ix = 0; ix <= nX; ix++) {
          const tx = -1 + (2 * ix) / nX;
          const xW = tx * NOSE_MAX_HW;
          const zCurve = grNoseZ(xW, 0.002, 1.0);
          const yTop = 0.560 + 0.016 * (1 - tx * tx);
          noseRings.push([
            [xW, yTop + 0.008, zCurve - 0.12],
            [xW, yTop,         zCurve - 0.02],
            [xW, yTop - 0.030, zCurve + 0.016],
            [xW, yTop - 0.056, zCurve - 0.01]
          ]);
        }
        chassis.add(this._buildSmoothLoft(noseRings, matPaint, true, 1.0, true));

        const visorRings = [];
        for (let ix = 0; ix <= nX; ix++) {
          const tx = -1 + (2 * ix) / nX;
          const xW = tx * NOSE_MAX_HW;
          const zCurve = grNoseZ(xW, -0.006, 1.04);
          const yTop = 0.525 + 0.014 * (1 - tx * tx);
          visorRings.push([
            [xW, yTop,         zCurve],
            [xW, yTop - 0.058, zCurve - 0.012]
          ]);
        }
        chassis.add(this._buildSmoothLoft(visorRings, matJetBlack, false, 1.0, false));

        const lipRings = [];
        for (let ix = 0; ix <= nX; ix++) {
          const tx = -1 + (2 * ix) / nX;
          const xW = tx * NOSE_MAX_HW;
          const zTip = grNoseZ(xW, -0.003, 1.08);
          lipRings.push([
            [xW, 0.155, zTip - 0.24],
            [xW, 0.152, zTip],
            [xW, 0.120, zTip + 0.010],
            [xW, 0.120, zTip - 0.24]
          ]);
        }
        chassis.add(this._buildSmoothLoft(lipRings, matGlossCarbon, true, 1.0, true));

        // Opaque curved front mouth backing + face (flipped winding so it is not transparent).
        const mouthRings = [];
        for (let ix = 0; ix <= nX; ix++) {
          const tx = -1 + (2 * ix) / nX;
          const xW = tx * 0.50;
          const zM = grNoseZ(xW, -0.032, 1.02);
          mouthRings.push([
            [xW, 0.148, zM - 0.12],
            [xW, 0.432, zM - 0.12],
            [xW, 0.432, zM + 0.016],
            [xW, 0.148, zM + 0.016],
            [xW, 0.148, zM - 0.12]
          ]);
        }
        chassis.add(this._buildSmoothLoft(mouthRings, matJetBlack, false, 1.0, true));

        for (let si = 0; si < 5; si++) {
          const slatY = 0.185 + si * 0.050;
          const slatRings = [];
          for (let ix = 0; ix <= 10; ix++) {
            const tx = -1 + (2 * ix) / 10;
            const xW = tx * 0.47;
            const zS = grNoseZ(xW, -0.010, 1.02);
            slatRings.push([
              [xW, slatY - 0.008, zS - 0.015],
              [xW, slatY + 0.008, zS - 0.015],
              [xW, slatY + 0.008, zS + 0.015],
              [xW, slatY - 0.008, zS + 0.015]
            ]);
          }
          chassis.add(this._buildSmoothLoft(slatRings, matDarkChrome, false, 1.0, true));
        }
      }

      // Seal upper fender-to-nose bridge behind visor so ZERO gap allows seeing inside the engine bay!
      const ggtFrontBulk = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.38, 0.06), matJetBlack);
      ggtFrontBulk.position.set(0, 0.39, 2.21);
      chassis.add(ggtFrontBulk);

      for (const sx of [-1, 1]) {
        const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

        // Shared rail across cheek, brow, and headlight backing using unified grNoseZ.
        const cCount = 13;
        const cPts = [];
        const xStart = Math.min(NOSE_MAX_HW, grHW(2.32) - 0.012);
        for (let i = 0; i < cCount; i++) {
          const u = i / (cCount - 1);
          const cx = xStart + (0.475 - xStart) * u;
          const cz = grNoseZ(cx, -0.006, 1.0);
          cPts.push([cx, cz, u]);
        }

        const cRings = [];
        const browRings = [];
        const hlBackRings = [];
        for (let i = 0; i < cPts.length; i++) {
          const [cx, cz, u] = cPts[i];
          const yTopC = 0.476 + 0.012 * u;
          const ring = [];
          for (let jy = 0; jy <= 5; jy++) {
            const v = jy / 5;
            const y = 0.145 + v * (yTopC - 0.145);
            const pxMag = (i === cPts.length - 1) ? (cx - 0.012) : cx;
            ring.push([sx * pxMag, y, cz + 0.010 * Math.sin(v * Math.PI)]);
          }
          cRings.push(ring);

          const yBotB = 0.526 + 0.008 * u;
          const yTopB = grBeltY(2.32) * (1 - u) + 0.576 * u;
          browRings.push([
            [sx * cx, yBotB, cz + 0.004],
            [sx * (cx - 0.012), yTopB, cz - 0.014]
          ]);

          hlBackRings.push([
            [sx * (cx - 0.010), 0.466 + 0.012 * u, cz - 0.006],
            [sx * (cx - 0.010), 0.530 + 0.008 * u, cz - 0.006]
          ]);
        }
        chassis.add(this._buildSmoothLoft(cRings, matPaint, sx > 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(browRings, matPaint, sx > 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(hlBackRings, matJetBlack, sx < 0, 1.0, false));

        // Recessed Slatted Outer Brake-Cooling Duct aligned to the unified front nose curve.
        const ductX = 0.655;
        const ductZ = grNoseZ(ductX, -0.018, 1.02);
        const ductGrp = new THREE.Group();
        ductGrp.position.set(sx * ductX, 0.295, ductZ);
        ductGrp.rotation.y = grNoseYaw(sx, ductX, 1.02);
        ductGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.23, 0.045), matJetBlack));
        for (let si = 0; si < 4; si++) {
          const sl = new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.014, 0.032), matDarkChrome);
          sl.position.set(0, -0.072 + si * 0.048, 0.018);
          ductGrp.add(sl);
        }
        chassis.add(ductGrp);

        // 100% UNCOVERED ULTRA-SLIM HAMMERHEAD LED HEADLIGHT + WHITE HOCKEY-STICK DRL PROUD OF VISOR!
        const hlX = 0.615;
        const hlCurveZ = grNoseZ(hlX, -0.014, 1.02);
        const hlGrp = new THREE.Group();
        hlGrp.position.set(sx * hlX, 0.502, hlCurveZ);
        hlGrp.rotation.set(0.06, grNoseYaw(sx, hlX, 1.02), sx * -0.04);
        hlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.056, 0.055), matJetBlack));
        for (const lx of [-0.065, 0.055]) {
          const led = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.028, 0.028), sideLensMat);
          led.position.set(lx, 0.008, 0.026); hlGrp.add(led);
        }
        const drlBot = new THREE.Mesh(new THREE.BoxGeometry(0.285, 0.015, 0.024), matDrl);
        drlBot.position.set(0, -0.020, 0.032); hlGrp.add(drlBot);
        const drlHook = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.056, 0.024), matDrl);
        drlHook.position.set(sx * 0.136, 0.004, 0.032); drlHook.rotation.z = sx * 0.22; hlGrp.add(drlHook);
        chassis.add(hlGrp);
      }

      const grBadgeF = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.044, 0.024), matRedAccent);
      grBadgeF.position.set(-0.34, 0.388, grNoseZ(-0.34, -0.008, 1.02));
      grBadgeF.rotation.y = grNoseYaw(-1, 0.34, 1.02);
      chassis.add(grBadgeF);

      // 3. ULTRA-LONG SCULPTED GR GT HOOD ON `hoodPivot` (SOLID CARBON UNDERSIDE!)
      hoodPivot.position.set(0, 0.805, 0.56);
      hoodPivot.rotation.x = 0;
      {
        const matHoodUnder = new THREE.MeshStandardMaterial({ color: 0x808892, map: this._getCarbonWeaveTex(), roughness: 0.58, metalness: 0.30 });
        const hoodTopRings = [];
        const hoodBotRings = [];
        const hZ = [0.00, 0.24, 0.50, 0.78, 1.06, 1.34, 1.60, 1.848];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isFront = (hi === hZ.length - 1);
          const lzBase = hZ[hi];
          const uZ = clamp01(lzBase / 1.848);
          const noseArc = sstep(0.55, 1.0, uZ);
          const topRing = [];
          const botRing = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const px = tx * (isFront ? NOSE_MAX_HW : (grTopInnerX(0.56 + lzBase) + 0.048));
            const noseDelta = grNoseZ(px, 0.002, 1.0) - NOSE_BASE_Z;
            const lz = isFront ? (grNoseZ(px, 0.002, 1.0) - 0.56) : (lzBase + noseDelta * noseArc);
            const yTop = isFront
              ? ((0.560 + 0.016 * (1 - tx * tx)) - 0.805 + 0.002)
              : grHoodY(px, lz);
            topRing.push([px, yTop, lz]);
            botRing.push([px * 0.992, yTop - 0.022, lz]);
          }
          hoodTopRings.push(topRing);
          hoodBotRings.push(botRing);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTopRings, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBotRings, matHoodUnder, true, 1.0, false));

        const lEdge = [], rEdge = [];
        for (let hi = 0; hi < hZ.length; hi++) {
          lEdge.push([hoodTopRings[hi][0], hoodBotRings[hi][0]]);
          rEdge.push([hoodTopRings[hi][nHX], hoodBotRings[hi][nHX]]);
        }
        hoodPivot.add(this._buildSmoothLoft(lEdge, matHoodUnder, false, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft(rEdge, matHoodUnder, true, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft([hoodTopRings[hZ.length - 1], hoodBotRings[hZ.length - 1]], matHoodUnder, false, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft([hoodTopRings[0], hoodBotRings[0]], matHoodUnder, true, 1.0, false));

        const cVentRings = [];
        for (const lz of [1.06, 1.24]) {
          const ring = [];
          for (let j = 0; j <= 8; j++) {
            const tx = -1 + (2 * j) / 8;
            const px = tx * 0.34;
            ring.push([px, grHoodY(px, lz) + 0.006, lz]);
          }
          cVentRings.push(ring);
        }
        hoodPivot.add(this._buildSmoothLoft(cVentRings, matHoneycomb, false, 1.0, false));
        const cVentLip = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.016, 0.032), matJetBlack);
        cVentLip.position.set(0, grHoodY(0, 1.06) + 0.008, 1.06);
        hoodPivot.add(cVentLip);

        for (const sx of [-1, 1]) {
          const eVentRings = [];
          for (const lz of [0.34, 0.66]) {
            const ring = [];
            for (const dx of [-0.08, 0, 0.08]) {
              const px = sx * 0.28 + dx;
              ring.push([px, grHoodY(px, lz) + 0.006, lz]);
            }
            eVentRings.push(ring);
          }
          hoodPivot.add(this._buildSmoothLoft(eVentRings, matJetBlack, false, 1.0, false));
        }
      }

      // 4. COMPACT LOW REARWARD FASTBACK GREENHOUSE (EXACT 1,195 mm HEIGHT!)
      const grRoofY = (z) => {
        if (z >= -0.78) {
          const u = clamp01((-0.02 - z) / 0.76);
          return 1.112 + 0.032 * Math.sin(u * Math.PI) - 0.006 * u;
        }
        const u = clamp01((-0.78 - z) / 1.18);
        return 1.106 + (0.855 - 1.106) * Math.pow(u, 1.15);
      };
      const grRoofW = (z) => {
        if (z >= -0.78) {
          const u = clamp01((-0.02 - z) / 0.76);
          return 0.625 - 0.035 * u;
        }
        const u = clamp01((-0.78 - z) / 1.18);
        return 0.590 + (0.715 - 0.590) * Math.pow(u, 0.85);
      };

      {
        const wsRings = [];
        const nWX = 10;
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zBase = 0.58 + (-0.02 - 0.58) * v;
          const yBase = 0.798 + (1.112 - 0.798) * Math.pow(v, 0.90);
          const halfW = 0.780 + (0.625 - 0.780) * v;
          const bowZ  = 0.095 * (1 - 0.22 * v);
          const ring = [];
          for (let j = 0; j <= nWX; j++) {
            const tx = -1 + (2 * j) / nWX;
            ring.push([tx * halfW, yBase + 0.022 * (1 - tx * tx), zBase + bowZ * (1 - tx * tx)]);
          }
          wsRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matGrGlass, true, 1.0, false));

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.040, 0.14), matJetBlack);
        cowl.position.set(0, 0.802, 0.60); chassis.add(cowl);
      }

      {
        const roofRings = [];
        const headRings = [];
        const rZ = [-0.02, -0.20, -0.38, -0.58, -0.78];
        const nRX = 10;
        for (let ri = 0; ri < rZ.length; ri++) {
          const z = rZ[ri];
          const halfW = grRoofW(z);
          const yEdge = grRoofY(z);
          const ring = [];
          const hRing = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const dome = 0.024 * (1 - tx * tx);
            ring.push([tx * halfW, yEdge + dome, z]);
            hRing.push([tx * (halfW - 0.012), yEdge + dome - 0.020, z]);
          }
          roofRings.push(ring);
          headRings.push(hRing);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.095, 4), matJetBlack);
        sharkFin.scale.set(0.55, 1.0, 1.80); sharkFin.rotation.x = -0.48;
        sharkFin.position.set(0, 1.148, -0.66); chassis.add(sharkFin);
      }

      const makeGrPillar = (p0, p1, r0, r1, mat) => {
        const dir = new THREE.Vector3().subVectors(p1, p0);
        const len = dir.length();
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 8), mat);
        mesh.position.copy(p0).addScaledVector(dir, 0.5);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        mesh.castShadow = true;
        return mesh;
      };

      for (const sx of [-1, 1]) {
        chassis.add(makeGrPillar(
          new THREE.Vector3(sx * 0.775, 0.802, 0.57),
          new THREE.Vector3(sx * 0.625, 1.110, -0.02),
          0.034, 0.032, matJetBlack
        ));
        const railZ = [-0.02, -0.26, -0.52, -0.78];
        for (let ri = 0; ri < railZ.length - 1; ri++) {
          const z0 = railZ[ri], z1 = railZ[ri + 1];
          chassis.add(makeGrPillar(
            new THREE.Vector3(sx * grRoofW(z0), grRoofY(z0), z0),
            new THREE.Vector3(sx * grRoofW(z1), grRoofY(z1), z1),
            0.032, 0.032, matPaint
          ));
        }
        const cSail = [];
        for (let ci = 0; ci <= 8; ci++) {
          const u = ci / 8;
          const yS = 1.110 + (0.855 - 1.110) * Math.pow(u, 0.94);
          const zFront = -0.64 + (-0.98 - (-0.64)) * Math.pow(u, 0.85);
          const zRear  = -0.78 + (-1.94 - (-0.78)) * u;
          const xOut   = 0.595 + (0.835 - 0.595) * Math.pow(u, 0.86);
          const xIn    = 0.525 + (0.670 - 0.525) * u;
          cSail.push([
            [sx * xOut, yS - 0.008, zFront],
            [sx * (xOut + 0.012), yS - 0.002, (zFront + zRear) * 0.5],
            [sx * (xOut - 0.010), yS + 0.006, zRear],
            [sx * xIn, yS + 0.002, zRear]
          ]);
        }
        chassis.add(this._buildSmoothLoft(cSail, matPaint, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(cSail, matInteriorDk, sx > 0, 1.0, false));

        // Sampled 5-station door glass following exact grRoofY(z) arch so ZERO gap at roof cantrail!
        const sideGlassRings = [];
        const sgStations = [
          [0.56,  -0.02],
          [0.26,  -0.18],
          [-0.05, -0.34],
          [-0.50, -0.49],
          [-0.94, -0.64]
        ];
        for (let gi = 0; gi < sgStations.length; gi++) {
          const [zBot, zTop] = sgStations[gi];
          const u = gi / (sgStations.length - 1);
          const xBot = 0.778 + 0.017 * u;
          const yBot = 0.798 + 0.038 * u;
          const xTop = grRoofW(zTop);
          const yTop = grRoofY(zTop);
          sideGlassRings.push([
            [sx * xBot, yBot, zBot],
            [sx * xTop, yTop, zTop]
          ]);
        }
        chassis.add(this._buildSmoothLoft(sideGlassRings, matGrGlass, sx < 0, 1.0, false));
      }

      {
        const rwRings = [];
        const nRX = 10;
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const z = -0.78 + (-1.94 - (-0.78)) * v;
          const y = grRoofY(z) + 0.002;
          const halfW = 0.532 + (0.680 - 0.532) * v;
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            ring.push([tx * halfW, y + 0.022 * (1 - tx * tx), z - 0.025 * (1 - tx * tx)]);
          }
          rwRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rwRings, matGrGlass, true, 1.0, false));
      }

      // 100% Solid Dark Interior Cabin Shell
      {
        for (const sx of [-1, 1]) {
          // Door card strictly between front & rear wheel wells (ZERO arch intersection!)
          const doorCard = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.60, 1.72), matInteriorDk);
          doorCard.position.set(sx * 0.81, 0.48, 0.08); chassis.add(doorCard);
          const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.070, 0.96), matJetBlack);
          armRest.position.set(sx * 0.77, 0.60, -0.18); chassis.add(armRest);
          const engApron = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.34, 1.05), matInteriorDk);
          engApron.position.set(sx * 0.68, 0.36, 1.24); chassis.add(engApron);
        }
        const firewall = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.64, 0.08), matInteriorDk);
        firewall.position.set(0, 0.48, 0.56); chassis.add(firewall);
        const parcelShelf = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.06, 1.02), matInteriorDk);
        parcelShelf.position.set(0, 0.815, -1.42); chassis.add(parcelShelf);
        const rearBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.64, 0.08), matInteriorDk);
        rearBulkhead.position.set(0, 0.48, -1.08); chassis.add(rearBulkhead);
        const innerTailWall = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.60, 0.06), matInteriorDk);
        innerTailWall.position.set(0, 0.50, -2.22); chassis.add(innerTailWall);
      }

      // 5. KILLER GR GT REAR END: DUCKTAIL LIP, FULL-WIDTH BOOMERANG RED LED TAIL, SLATTED VENTS & DIFFUSER!
      {
        const nRX = 16;
        const deckRings = [];
        const dZ = [-1.92, -2.10, -2.26, -2.385];
        for (let di = 0; di < dZ.length; di++) {
          const isLip = (di === dZ.length - 1);
          const zBase = dZ[di];
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const halfW = isLip ? 0.785 : (grTopInnerX(zBase) + 0.085);
            const zCurve = isLip ? (-2.385 + 0.075 * (tx * tx)) : (zBase + 0.045 * (tx * tx));
            const yBase = isLip ? 0.835 : grBeltY(zBase);
            ring.push([tx * halfW, yBase + 0.016 * (1 - tx * tx), zCurve]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        const duckRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.790;
          const zC = -2.375 + 0.075 * (tx * tx);
          const yB = 0.835 + 0.016 * (1 - tx * tx);
          const lipLift = 0.068 * (1.0 - 0.18 * tx * tx);
          duckRings.push([
            [xW, yB,                   zC + 0.08],
            [xW, yB + lipLift,         zC - 0.035],
            [xW, yB + lipLift - 0.022, zC - 0.045],
            [xW, yB - 0.008,           zC]
          ]);
        }
        chassis.add(this._buildSmoothLoft(duckRings, matPaint, true, 1.0, true));
        const chmsl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.014, 0.020), matTaillightL);
        chmsl.position.set(0, 0.892, -2.422);
        chassis.add(chmsl);

        const rearRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.785;
          const zCurve = -2.372 + 0.075 * (tx * tx);
          const yTop = 0.835 + 0.016 * (1 - tx * tx);
          const ring = [];
          for (let iy = 0; iy <= 5; iy++) {
            const v = iy / 5;
            const y = 0.42 + v * (yTop - 0.42);
            const zPush = -0.022 * Math.sin(v * Math.PI);
            ring.push([xW, y, zCurve + zPush]);
          }
          rearRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rearRings, matPaint, true, 1.0, true));

        const tailSlotRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.785;
          const zCurve = -2.414 + 0.075 * (tx * tx);
          const hookUp = Math.pow(Math.max(0, Math.abs(tx) - 0.72) / 0.28, 1.5) * 0.055;
          tailSlotRings.push([
            [xW, 0.675 - hookUp * 0.4, zCurve],
            [xW, 0.745 + hookUp,       zCurve]
          ]);
        }
        chassis.add(this._buildSmoothLoft(tailSlotRings, matJetBlack, true, 1.0, false));

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const bladeRings = [];
          for (let k = 0; k <= 8; k++) {
            const tx = sx * (k / 8);
            const xW = tx * 0.780;
            const zCurve = -2.426 + 0.075 * (tx * tx);
            const absT = Math.abs(tx);
            const dip = (absT > 0.74) ? (Math.sin(((absT - 0.74) / 0.26) * Math.PI) * -0.042) : 0;
            const rise = (absT > 0.88) ? (((absT - 0.88) / 0.12) * 0.048) : 0;
            const yMid = 0.708 + dip + rise;
            bladeRings.push([
              [xW, yMid - 0.015, zCurve],
              [xW, yMid + 0.015, zCurve]
            ]);
          }
          chassis.add(this._buildSmoothLoft(bladeRings, tMat, sx > 0, 1.0, false));

          const rvGrp = new THREE.Group();
          rvGrp.position.set(sx * 0.595, 0.515, -2.374);
          rvGrp.rotation.y = sx * -0.20;
          rvGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.035), matJetBlack));
          for (let sl = 0; sl < 3; sl++) {
            const vane = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.015, 0.036), matDarkChrome);
            vane.position.set(0, -0.055 + sl * 0.065, -0.025); rvGrp.add(vane);
          }
          const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.024, 0.028), matRedRefl);
          rBar.position.set(sx * 0.04, -0.065, -0.032); rvGrp.add(rBar);
          chassis.add(rvGrp);

          const revDot = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.024, 0.022), matReverse);
          revDot.position.set(sx * 0.34, 0.635, -2.405);
          chassis.add(revDot);
        }

        const platePocket = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.20, 0.02), matJetBlack);
        platePocket.position.set(0, 0.445, -2.398);
        chassis.add(platePocket);
        const grRearTag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.040, 0.018), matRedAccent);
        grRearTag.position.set(-0.34, 0.385, -2.392);
        chassis.add(grRearTag);

        // Rear diffuser aligned to exact 0.785m swept flank rear width so zero side step!
        const diffRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.785;
          const zCurve = -2.385 + 0.075 * (tx * tx);
          diffRings.push([
            [xW, 0.175, zCurve + 0.075],
            [xW, 0.255, zCurve - 0.015],
            [xW, 0.425, zCurve - 0.005]
          ]);
        }
        chassis.add(this._buildSmoothLoft(diffRings, matMatteBlk, true, 1.0, true));

        for (const sx of [-1, 1]) {
          const archBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.036, 0.075), matPaint);
          archBar.position.set(sx * 0.475, 0.345, -2.375);
          chassis.add(archBar);
        }
        for (const fx of [-0.18, -0.06, 0.06, 0.18]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.165, 0.14), matGlossCarbon);
          fin.position.set(fx, 0.225, -2.38);
          chassis.add(fin);
        }
      }

      // Wheel-well-free Floor Tub: narrow center spine (1.16m) + cabin pan strictly between front & rear arches!
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.075, 3.55), matJetBlack);
      floorSpine.position.set(0, 0.155, 0.00); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.075, 1.80), matJetBlack);
      floorMid.position.set(0, 0.145, 0.10); chassis.add(floorMid);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.23, 0.72);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("gr_gt", { arch: "jdm",      style: "jdm_sports",     rhd: true,  beltY: 0.785, roofY: 1.13, seatZ: -0.26, yFloor: 0.34, cabW: 1.54, windZ: 0.44, windY: 0.95, windTilt: -1.00, dashDrop: 0.145, dashBack: 0.08, special: "r35_mfd" });
