// Auto-modularized vehicle builder: lc100 (Oregga Frontier 100 GXR (4500 EFI))
KK.VehicleBuilder.registerCar("lc100", function(ctx) {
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
      // UAE-SPEC OREGGA FRONTIER 100 GXR (4500 EFI) — 100% WATERTIGHT 1:1 REMODEL!
      // Length: 5,115 mm | Width: 1,980 mm | Height: 1,910 mm | Wheelbase: 2,850 mm
      // Ground Clearance: 235 mm | 7-Seat Station Wagon | 138L Dual Fuel Tank
      // ======================================================================
      plateText = "GXR-100"; roundHL = false; hlY = 0.84; hlZ = 2.48; hlSpread = 0.72;
      const w = spec.bodyWidth; // 1.980 m exact

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.22;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matChampagne = new THREE.MeshStandardMaterial({ color: 0x9b8e76, roughness: 0.32, metalness: 0.32 });
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xeef4fa, emissive: 0x3a4350, emissiveIntensity: 0.34,
        roughness: 0.15, metalness: 0.50
      });
      const matClearChrome = new THREE.MeshStandardMaterial({
        color: 0xcbd7e6, emissive: 0x1e2632, emissiveIntensity: 0.24,
        roughness: 0.14, metalness: 0.50
      });
      const matLampBezel  = new THREE.MeshStandardMaterial({ color: 0x1a1e26, roughness: 0.28, metalness: 0.45 });
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x101319, roughness: 0.22, metalness: 0.36 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.88, metalness: 0.08 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x191d24, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matSeatBeige  = new THREE.MeshStandardMaterial({ color: 0x7c705c, roughness: 0.88, metalness: 0.04 });
      const matShutline   = new THREE.MeshBasicMaterial({ color: 0x1f232c });
      const matFogLens    = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0x45566a, roughness: 0.16, metalness: 0.32 });
      const matRedRefl    = new THREE.MeshBasicMaterial({ color: 0xd41420 });
      const matAmber      = new THREE.MeshBasicMaterial({ color: 0xf48c10 });
      const matHeadGlass  = new THREE.MeshStandardMaterial({
        color: 0xdcf0ff, roughness: 0.06, metalness: 0.30,
        transparent: true, opacity: 0.26, depthWrite: false
      });
      const matSuvGlass   = new THREE.MeshStandardMaterial({
        color: 0x265c7e, emissive: 0x051420, emissiveIntensity: 0.20,
        roughness: 0.06, metalness: 0.62,
        transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide
      });
      const matPrivacyGlass = new THREE.MeshStandardMaterial({
        color: 0x142636, emissive: 0x030b12, emissiveIntensity: 0.16,
        roughness: 0.05, metalness: 0.68,
        transparent: true, opacity: 0.60, depthWrite: false, side: THREE.DoubleSide
      });

      const garCv = document.createElement("canvas");
      garCv.width = 512; garCv.height = 96;
      const gCtx = garCv.getContext("2d");
      const gGr = gCtx.createLinearGradient(0, 0, 0, 96);
      gGr.addColorStop(0.0, "#f5f9ff"); gGr.addColorStop(0.5, "#c2ccd9"); gGr.addColorStop(1.0, "#e8f0f8");
      gCtx.fillStyle = gGr; gCtx.fillRect(0, 0, 512, 96);
      gCtx.strokeStyle = "#6c7a8a"; gCtx.lineWidth = 4; gCtx.strokeRect(2, 2, 508, 92);
      gCtx.fillStyle = "#222832"; gCtx.font = "900 44px sans-serif"; gCtx.textAlign = "center"; gCtx.textBaseline = "middle";
      gCtx.fillText("F R O N T I E R", 256, 52);
      const matFrontierGarnish = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(garCv), emissive: 0x262e38, emissiveIntensity: 0.26,
        roughness: 0.16, metalness: 0.44
      });

      const efiCv = document.createElement("canvas");
      efiCv.width = 256; efiCv.height = 64;
      const eCtx = efiCv.getContext("2d");
      eCtx.clearRect(0, 0, 256, 64);
      eCtx.fillStyle = "#48443e"; eCtx.font = "italic 900 38px sans-serif"; eCtx.textAlign = "center"; eCtx.textBaseline = "middle";
      eCtx.fillText("4500 EFI", 128, 34);
      const matEfiBadge = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(efiCv), transparent: true, alphaTest: 0.12,
        roughness: 0.30, metalness: 0.35, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matChampagne, matBrightChrome, matClearChrome, matLampBezel, matFrontierGarnish,
        matJetBlack, matMatteBlk, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const cHWBase = (z) => {
        let hw = 0.962;
        hw -= 0.008 * Math.exp(-Math.pow((z - 0.05) / 0.70, 2));
        if (z > 1.98) hw -= 0.130 * Math.pow(clamp01((z - 1.98) / 0.44), 2.0);
        if (z < -1.96) hw -= 0.105 * Math.pow(clamp01((-1.96 - z) / 0.40), 1.95);
        return hw;
      };
      const cFlareBump = (z, y) => {
        let bump = 0;
        for (const az of [1.475, -1.375]) {
          const r = Math.hypot(z - az, y - 0.360);
          if (r > 0.485 && r < 0.620 && y > 0.26) {
            const b = 0.028 * sstep(0.490, 0.515, r) * (1.0 - sstep(0.560, 0.615, r));
            if (b > bump) bump = b;
          }
        }
        return bump;
      };
      const cBeltY = (z) => {
        if (z >= 0.94) {
          const u = clamp01((z - 0.94) / (2.42 - 0.94));
          return 1.055 - 0.130 * Math.pow(u, 1.32) + 0.012 * Math.exp(-Math.pow((z - 1.475) / 0.44, 2));
        }
        return 1.055 + 0.025 * sstep(0.94, -2.36, z);
      };
      const cBotY = (z) => {
        let y = 0.275;
        if (z > 2.10) y += 0.025 * sstep(2.10, 2.42, z);
        else if (z < -2.02) y += 0.055 * sstep(-2.02, -2.36, z);
        for (const az of [1.475, -1.375]) {
          const d = Math.abs(z - az);
          if (d < 0.495) y = Math.max(y, 0.360 + Math.sqrt(Math.max(0, 0.495 * 0.495 - d * d)));
        }
        return y;
      };
      const cTopInX = (z) => (z > 0.94 ? (0.81 - 0.07 * clamp01((z - 0.94) / 1.48)) : 0.835);
      const cHoodY = (px, lz) => {
        const wz = 0.94 + lz;
        const uZ = clamp01(lz / 1.54);
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, cTopInX(Math.min(2.42, wz)) + 0.02)));
        const noseBlend = sstep(0.72, 1.0, uZ);
        const crease = 0.015 * Math.sin(uZ * Math.PI) * sstep(0.62, 0.42, Math.abs(tx));
        return (cBeltY(Math.min(2.42, wz)) - 1.055) + 0.020 * (1 - tx * tx) * (1 - 0.35 * noseBlend) + crease - 0.010 * Math.pow(noseBlend, 1.4);
      };

      const cFrontCornerX = cHWBase(2.42);
      const cFrontZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const noseR = (u < 0.36) ? 0.018 * Math.sin((u / 0.36) * Math.PI * 0.5) : (0.018 - 0.055 * ((u - 0.36) / 0.64));
        const tipZ = 2.525 + noseR * cFade;
        return tipZ - (tipZ - 2.420) * (tx * tx);
      };
      const cRearCornerX = cHWBase(-2.36);
      const cRearZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const tailSlope = (u < 0.40) ? 0.018 * Math.sin((u / 0.40) * Math.PI * 0.5) : (-0.012 + 0.016 * ((u - 0.40) / 0.60));
        const tipZ = -2.468 - tailSlope * cFade;
        return tipZ - (tipZ - (-2.360)) * (tx * tx);
      };
      const cSideX = (z, u) => {
        const hw = cHWBase(z);
        const yb = cBotY(z), yt = cBeltY(z);
        const py = yb + Math.max(0.08, yt - yb) * Math.pow(u, 0.97);
        const inArch = (Math.abs(z - 1.475) < 0.495) || (Math.abs(z + 1.375) < 0.495);
        const endFade = sstep(2.42, 2.26, z) * sstep(-2.36, -2.20, z);
        const tuckBot = inArch ? 0.010 : (0.020 + 0.022 * endFade);
        const bulge   = 0.010 + 0.016 * endFade;
        let xMag = hw - tuckBot * Math.pow(1 - u, 2.0) + bulge * Math.sin(u * Math.PI) - 0.024 * Math.pow(u, 3.0);
        xMag += cFlareBump(z, py);
        return xMag;
      };

      const zStations = [
        -2.36, -2.22, -2.06, -1.91, -1.89,
        -1.870, -1.830, -1.760, -1.660, -1.530, -1.375, -1.220, -1.090, -0.990, -0.920, -0.880,
        -0.855, -0.52, -0.15, 0.22, 0.58, 0.94, 0.965,
        0.980, 1.020, 1.090, 1.190, 1.320, 1.475, 1.630, 1.760, 1.860, 1.930, 1.970,
        2.00, 2.14, 2.28, 2.42
      ];

      // 1. SINGLE 360° WATERTIGHT SHARED-VERTEX LC100 UNIBODY HULL
      {
        const vSteps = 12, nEnd = 16;
        const hullRings = [];
        const pushFrontCol = (tx) => {
          const yBot = 0.298, yTop = 0.926 - 0.005 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * cSideX(2.42, u), yBot + (yTop - yBot) * Math.pow(u, 0.97), cFrontZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (cFrontCornerX - 0.024), z0 = cFrontZ(tx, 1.0);
              ring.push([x0 * (1 - 0.05 * u), yTop + Math.sin(u * Math.PI) * 0.008 - 0.004 * u, z0 - 0.042 * u * (1 - 0.45 * tx * tx)]);
            }
          }
          hullRings.push(ring);
        };
        const pushRearCol = (tx) => {
          const yBot = 0.330, yTop = 1.080;
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * cSideX(-2.36, u), yBot + (yTop - yBot) * Math.pow(u, 0.97), cRearZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (cRearCornerX - 0.024), z0 = cRearZ(tx, 1.0);
              ring.push([x0 * (1 - 0.04 * u), yTop - 0.004 * u, z0 + 0.032 * u]);
            }
          }
          hullRings.push(ring);
        };
        const pushSideCol = (sx, z) => {
          const hw = cHWBase(z), yb = cBotY(z), yt = cBeltY(z), inX = cTopInX(z);
          const spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([sx * cSideX(z, u), yb + spanY * Math.pow(u, 0.97), z]);
            } else {
              const u = (v - 0.84) / 0.16;
              const edgeX = hw - 0.024;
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
        chassis.add(this._buildSmoothLoft(hullRings, matPaint, true, 1.6, true));
      }

      // 2. TWO-TONE CHAMPAGNE RIBBED CLADDING, RUNNING BOARDS, CHROME HANDLES, D-PILLAR VENT & BADGE!
      for (const sx of [-1, 1]) {
        for (const az of [1.475, -1.375]) {
          const aRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1 - ai / 18);
            const pz = az + Math.cos(ang) * 0.495, py = 0.360 + Math.sin(ang) * 0.495;
            const xO = cHWBase(pz) + cFlareBump(pz, py + 0.02) - 0.008;
            aRings.push([[sx * xO, py, pz], [sx * (xO - 0.12), py - 0.012, pz]]);
          }
          chassis.add(this._buildSmoothLoft(aRings, matJetBlack, sx < 0, 1.0, false));
        }

        const cladZ = [-0.84, -0.45, -0.05, 0.35, 0.72, 0.94];
        const cladRings = [];
        for (let ci = 0; ci < cladZ.length; ci++) {
          const z = cladZ[ci], yb = cBotY(z), yt = cBeltY(z), spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= 6; j++) {
            const py = 0.30 + (0.64 - 0.30) * (j / 6);
            const uE = clamp01((py - yb) / spanY);
            const rib = 0.005 * Math.sin(j * Math.PI * 1.5);
            ring.push([sx * (cSideX(z, uE) + 0.012 + rib), py, z]);
          }
          cladRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(cladRings, matChampagne, sx > 0, 1.0, false));

        const stepMain = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.048, 1.80), matChampagne);
        stepMain.position.set(sx * 0.975, 0.275, 0.05); stepMain.castShadow = true; chassis.add(stepMain);
        const stepPad = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.012, 1.74), matMatteBlk);
        stepPad.position.set(sx * 0.975, 0.302, 0.05); chassis.add(stepPad);

        for (const mz of [0.95, -1.92]) {
          const flap = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.022), matMatteBlk);
          flap.position.set(sx * 0.84, 0.275, mz); chassis.add(flap);
        }

        for (const hz of [0.14, -0.78]) {
          const xD = cSideX(hz, 0.84);
          const cup = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.050, 0.12), matInteriorDk);
          cup.position.set(sx * (xD + 0.001), 0.945, hz); chassis.add(cup);
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.028, 0.15), matBrightChrome);
          bar.position.set(sx * (xD + 0.016), 0.950, hz); chassis.add(bar);
        }
        const fMark = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.024, 0.056), matAmber);
        fMark.position.set(sx * (cSideX(1.06, 0.78) + 0.008), 0.86, 1.06); chassis.add(fMark);

        for (const sz of [0.92, -0.06, -0.90]) {
          const yb = cBotY(sz), yt = cBeltY(sz);
          const sR = [];
          for (let si = 0; si <= 6; si++) {
            const u = 0.08 + 0.88 * (si / 6);
            sR.push([[sx * (cSideX(sz, u) + 0.016), yb + (yt - yb) * u, sz - 0.004], [sx * (cSideX(sz, u) + 0.016), yb + (yt - yb) * u, sz + 0.004]]);
          }
          chassis.add(this._buildSmoothLoft(sR, matShutline, sx < 0, 1.0, false));
        }
        if (sx > 0) {
          const zF = -1.96, xF = cSideX(zF, 0.74) + 0.005;
          const fb = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.165, 0.165), matShutline); fb.position.set(sx * xF, 0.92, zF); chassis.add(fb);
          const fc = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.152, 0.152), matPaint); fc.position.set(sx * (xF + 0.001), 0.92, zF); chassis.add(fc);
        }

        const efiPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.085), matEfiBadge);
        efiPlane.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        efiPlane.position.set(sx * (cSideX(-1.75, 0.88) + 0.012), 1.00, -1.75);
        efiPlane.renderOrder = 4;
        chassis.add(efiPlane);

        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.84, 1.095, 0.66);
        const mArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.042, 0.072), matPaint);
        mArm.position.set(sx * 0.045, -0.005, 0); mGrp.add(mArm);
        const mShape = new THREE.Shape();
        mShape.moveTo(-0.094, -0.070); mShape.lineTo(0.094, -0.064);
        mShape.quadraticCurveTo(0.108, 0.00, 0.090, 0.076);
        mShape.lineTo(-0.082, 0.078);
        mShape.quadraticCurveTo(-0.104, 0.01, -0.094, -0.070);
        const mGeo = new THREE.ExtrudeGeometry(mShape, { depth: 0.074, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.018, bevelSegments: 3 });
        mGeo.translate(0, 0, -0.037);
        const mCap = new THREE.Mesh(mGeo, matPaint);
        mCap.position.set(sx * 0.132, 0.038, -0.015); mCap.rotation.y = sx * -0.10; mGrp.add(mCap);
        chassis.add(mGrp);
      }

      // 3. TWO-TONE CHAMPAGNE FRONT BUMPER, 4-BAR CHROME GRILLE & CRYSTAL QUAD HEADLIGHTS!
      {
        const fbRings = [];
        const fbPts = [
          [-0.980, 1.98], [-0.955, 2.22], [-0.885, 2.40], [-0.740, 2.51],
          [-0.440, 2.555], [ 0.000, 2.565], [ 0.440, 2.555],
          [ 0.740, 2.51], [ 0.885, 2.40], [ 0.955, 2.22], [ 0.980, 1.98]
        ];
        for (let fi = 0; fi < fbPts.length; fi++) {
          const [bx, bz] = fbPts[fi];
          const isSide = Math.abs(bx) > 0.91;
          fbRings.push([
            [bx * 0.97, 0.34, bz - (isSide ? 0 : 0.07)],
            [bx,        0.44, bz],
            [bx,        0.64, bz - (isSide ? 0 : 0.01)],
            [bx * 0.96, 0.675, bz - (isSide ? 0 : 0.09)]
          ]);
        }
        chassis.add(this._buildSmoothLoft(fbRings, matChampagne, false, 1.0, true));

        const loAir = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.125, 0.032), matJetBlack);
        loAir.position.set(0, 0.495, 2.554); chassis.add(loAir);
        const loDiv = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.018, 0.036), matChampagne);
        loDiv.position.set(0, 0.495, 2.558); chassis.add(loDiv);

        for (const sx of [-1, 1]) {
          const fgBox = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.082, 0.030), matLampBezel);
          fgBox.position.set(sx * 0.72, 0.495, 2.512); fgBox.rotation.y = sx * 0.24; chassis.add(fgBox);
          const fgLens = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.066, 0.034), matFogLens);
          fgLens.position.set(sx * 0.72, 0.495, 2.516); fgLens.rotation.y = sx * 0.24; chassis.add(fgLens);
          const washJet = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.034, 0.048), matChampagne);
          washJet.position.set(sx * 0.60, 0.688, 2.495); chassis.add(washJet);
        }

        const grBack = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -0.56 + (1.12 * j) / 10;
          const xW = tx * cFrontCornerX, zG = cFrontZ(tx, 0.80) + 0.010;
          grBack.push([[xW * 0.94, 0.692, zG], [xW, 0.916, zG - 0.008]]);
        }
        chassis.add(this._buildSmoothLoft(grBack, matJetBlack, false, 1.0, false));
        for (const [gy, gh, zOff] of [[0.908, 0.026, 0.016], [0.854, 0.018, 0.016], [0.804, 0.018, 0.017], [0.754, 0.018, 0.017], [0.702, 0.024, 0.016]]) {
          const sR = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -0.56 + (1.12 * j) / 10;
            const zS = cFrontZ(tx, clamp01((gy - 0.30) / 0.63)) + zOff;
            sR.push([[tx * cFrontCornerX, gy - gh * 0.5, zS], [tx * cFrontCornerX, gy + gh * 0.5, zS]]);
          }
          chassis.add(this._buildSmoothLoft(sR, matBrightChrome, false, 1.0, false));
        }
        for (const sx of [-1, 1]) {
          const chSide = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.23, 0.032), matBrightChrome);
          chSide.position.set(sx * 0.468, 0.805, cFrontZ(sx * 0.56, 0.80) + 0.016);
          chSide.rotation.z = sx * -0.06; chassis.add(chSide);
        }

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
          const hlPts = [
            [0.490, cFrontZ(0.58, 0.82) + 0.012, 0.692, 0.912],
            [0.640, cFrontZ(0.76, 0.82) + 0.014, 0.692, 0.916],
            [0.785, cFrontZ(0.93, 0.82) + 0.014, 0.698, 0.922],
            [0.885, 2.380,                       0.708, 0.928],
            [0.935, 2.225,                       0.728, 0.935]
          ];
          const hlTrim = [], hlBowl = [], hlGlass = [];
          for (let hi = 0; hi < hlPts.length; hi++) {
            const [xm, z, yb, yt] = hlPts[hi];
            const ym = (yb + yt) * 0.5;
            hlTrim.push([[sx * (xm + (hi >= 3 ? 0.003 : 0)), yb - 0.010, z + (hi <= 2 ? 0.004 : 0)], [sx * (xm + (hi >= 3 ? 0.006 : 0)), ym, z + (hi <= 2 ? 0.006 : 0)], [sx * (xm + (hi >= 3 ? 0.003 : 0)), yt + 0.010, z - 0.002]]);
            hlBowl.push([[sx * (xm + (hi >= 3 ? 0.005 : 0)), yb, z + (hi <= 2 ? 0.008 : 0)], [sx * (xm + (hi >= 3 ? 0.012 : 0)), ym, z + (hi <= 2 ? 0.012 : 0)], [sx * (xm + (hi >= 3 ? 0.005 : 0)), yt, z]]);
            hlGlass.push([[sx * (xm + (hi >= 3 ? 0.008 : 0)), yb, z + (hi <= 2 ? 0.016 : 0.004)], [sx * (xm + (hi >= 3 ? 0.020 : 0.004)), ym, z + (hi <= 2 ? 0.024 : 0.008)], [sx * (xm + (hi >= 3 ? 0.008 : 0)), yt, z + (hi <= 2 ? 0.008 : 0)]]);
          }
          chassis.add(this._buildSmoothLoft(hlTrim, matLampBezel, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlBowl, matClearChrome, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlGlass, matHeadGlass, sx < 0, 1.0, false));

          for (const [txH, ox, rad] of [[0.68, 0.575, 0.056], [0.85, 0.715, 0.052]]) {
            const pZ = cFrontZ(txH, 0.82) + 0.020;
            const sh = new THREE.Mesh(new THREE.TorusGeometry(rad + 0.008, 0.009, 8, 16), matBrightChrome);
            sh.position.set(sx * ox, 0.802, pZ); sh.rotation.y = sx * 0.18; chassis.add(sh);
            const bl = new THREE.Mesh(new THREE.SphereGeometry(rad, 12, 8), sideLensMat);
            bl.scale.set(1, 0.94, 0.50); bl.position.set(sx * ox, 0.802, pZ + 0.006); chassis.add(bl);
          }
          const cSeam = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.215, 0.032), matLampBezel);
          cSeam.position.set(sx * 0.805, 0.812, 2.432); cSeam.rotation.y = sx * 0.36; chassis.add(cSeam);
        }
      }

      // 4. OPENING SCULPTED LC100 HOOD ON `hoodPivot`
      hoodPivot.position.set(0, 1.055, 0.94);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.25, 0.54, 0.82, 1.10, 1.34, 1.54];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi];
          const noseArc = sstep(0.55, 1.0, lzB / 1.54);
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (cFrontZ(tx, 1.0) - 0.036 - 0.94) : (lzB - 0.085 * (tx * tx) * noseArc);
            const wz = 0.94 + lz;
            const hw = isF ? ((cFrontCornerX - 0.024) * 0.96) : (cTopInX(Math.min(2.42, wz)) + 0.042);
            const px = tx * hw;
            const yT = isF ? (0.926 - 0.005 * (tx * tx) - 1.055 + 0.003) : cHoodY(px, lz);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.024, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
      }

      // 5. AIRY 3-ROW LC100 GREENHOUSE + CHROME D-PILLAR VENTS + ROOF RAILS + REAR SPOILER!
      const cRoofY = (z) => 1.665 + 0.025 * Math.sin(clamp01((0.46 - z) / 2.58) * Math.PI);
      const cRoofW = (z) => 0.745 - 0.024 * Math.pow(clamp01((0.46 - z) / 2.58), 1.4);

      {
        const nRX = 12;
        const wsRings = [], roofRings = [], headRings = [], rwRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 0.98 + (0.46 - 0.98) * v, yW = 1.052 + (1.665 - 1.052) * Math.pow(v, 0.92), hwW = 0.848 + (0.745 - 0.848) * v;
          const rW = [], rR = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.022 * (1 - tx * tx), zW + 0.056 * (1 - 0.15 * v) * (1 - tx * tx)]);

            const zTopR = -2.12 - 0.032 * (1 - tx * tx);
            const yTopR = 1.665 + 0.020 * (1 - tx * tx);
            const xTopR = tx * 0.720;
            const zBotR = cRearZ(tx * 0.94, 1.0) + 0.012;
            const yBotR = 1.080;
            const xBotR = tx * ((cRearCornerX - 0.024) * 0.94);
            rR.push([xTopR + (xBotR - xTopR) * v, yTopR + (yBotR - yTopR) * v, zTopR + (zBotR - zTopR) * v]);
          }
          wsRings.push(rW); rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matSuvGlass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, matPrivacyGlass, true, 1.0, false));

        const rZList = [0.46, 0.12, -0.32, -0.80, -1.28, -1.72, -2.12];
        for (let ri = 0; ri < rZList.length; ri++) {
          const zBase = rZList[ri], uR = ri / (rZList.length - 1);
          const hw = cRoofW(zBase), yE = cRoofY(zBase);
          const fBow = 0.048 * Math.pow(1 - uR, 2.2), rBow = -0.032 * Math.pow(uR, 2.2);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const d = 0.022 * (1 - tx * tx);
            const zCur = zBase + (fBow + rBow) * (1 - tx * tx);
            rT.push([tx * hw, yE + d, zCur]);
            rH.push([tx * (hw - 0.016), yE + d - 0.024, zCur]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.040, 0.14), matJetBlack); cowl.position.set(0, 1.055, 0.98); chassis.add(cowl);

        // Contoured Matte-Black OEM LC100 Rear Wind Deflector w/ Center 3rd-Brake Cutout!
        const spRings = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -1 + (2 * j) / 14;
          const xW = tx * 0.705;
          const cutC = Math.abs(tx) < 0.24 ? 0.028 : 0.0;
          const yB = 1.668 + 0.018 * (1 - tx * tx);
          const zF = -2.10 - 0.025 * (1 - tx * tx);
          const zB = -2.26 - 0.020 * (1 - tx * tx);
          spRings.push([
            [xW, yB + 0.008, zF],
            [xW, yB + 0.024, zB + 0.04],
            [xW, yB - 0.032 + cutC, zB],
            [xW, yB - 0.044 + cutC, zB + 0.04],
            [xW, yB - 0.016, zF]
          ]);
        }
        chassis.add(this._buildSmoothLoft(spRings, matMatteBlk, false, 1.0, true));
        for (const endIdx of [0, 14]) {
          const rEnd = spRings[endIdx];
          const capS = new THREE.Shape();
          capS.moveTo(rEnd[0][2], rEnd[0][1]);
          for (let ci = 1; ci < rEnd.length; ci++) capS.lineTo(rEnd[ci][2], rEnd[ci][1]);
          capS.closePath();
          const capG = new THREE.ShapeGeometry(capS); capG.rotateY(-Math.PI / 2);
          const cM = matMatteBlk.clone(); cM.side = THREE.DoubleSide;
          const capMesh = new THREE.Mesh(capG, cM); capMesh.position.x = rEnd[0][0]; chassis.add(capMesh);
        }
        const sp3rd = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.024, 0.024), matTaillightL);
        sp3rd.position.set(0, 1.662, -2.245); chassis.add(sp3rd);

        const fritBot = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.036, 0.018), matJetBlack);
        fritBot.position.set(0, 1.092, -2.448); chassis.add(fritBot);
        const rWiperArm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.020, 0.018), matJetBlack);
        rWiperArm.position.set(-0.08, 1.148, -2.445); rWiperArm.rotation.z = 0.14; chassis.add(rWiperArm);
        const rWiperHub = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.026, 10), matJetBlack);
        rWiperHub.rotation.x = Math.PI / 2; rWiperHub.position.set(0.14, 1.105, -2.452); chassis.add(rWiperHub);
      }

      for (const sx of [-1, 1]) {
        const aRings = [];
        for (let k = 0; k <= 5; k++) {
          const v = k / 5;
          const z = 0.98 + (0.46 - 0.98) * v, y = 1.052 + (1.665 - 1.052) * Math.pow(v, 0.92), hw = 0.848 + (0.745 - 0.848) * v;
          aRings.push([[sx * (hw - 0.042), y + 0.008, z + 0.012], [sx * (hw + 0.006), y + 0.004, z], [sx * (hw + 0.002), y - 0.012, z - 0.055]]);
        }
        chassis.add(this._buildSmoothLoft(aRings, matPaint, sx > 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(aRings, matInteriorDk, sx < 0, 1.0, false));

        const cantRings = [];
        for (const z of [0.46, 0.08, -0.36, -0.84, -1.32, -1.76, -2.12]) {
          const hw = cRoofW(z), yE = cRoofY(z);
          cantRings.push([[sx * (hw - 0.015), yE + 0.006, z], [sx * (hw + 0.012), yE - 0.004, z], [sx * (hw + 0.022), yE - 0.046, z]]);
        }
        chassis.add(this._buildSmoothLoft(cantRings, matPaint, sx > 0, 1.0, true));

        for (const [zb, zt, wP] of [[-0.08, -0.10, 0.055], [-0.94, -0.96, 0.060]]) {
          const pR = [
            [[sx * 0.855, 1.062, zb + wP], [sx * 0.855, 1.062, zb - wP]],
            [[sx * 0.748, 1.658, zt + wP], [sx * 0.748, 1.658, zt - wP]]
          ];
          chassis.add(this._buildSmoothLoft(pR, matJetBlack, sx > 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(pR, matInteriorDk, sx < 0, 1.0, false));
        }

        const dRings = [];
        for (let di = 0; di <= 6; di++) {
          const u = di / 6;
          const yD = 1.665 + (1.080 - 1.665) * u;
          const zSide = -2.06 + (-2.30 - (-2.06)) * u, xSide = 0.728 + ((cRearCornerX - 0.024) - 0.728) * u;
          const zBack = -2.12 + (cRearZ(0.92, 1.0) + 0.010 - (-2.12)) * u, xBack = 0.700 + ((cRearCornerX - 0.024) * 0.92 - 0.700) * u;
          dRings.push([[sx * xSide, yD, zSide + 0.22], [sx * (xSide + 0.006), yD, zSide], [sx * xBack, yD, zBack]]);
        }
        chassis.add(this._buildSmoothLoft(dRings, matPaint, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(dRings, matInteriorDk, sx > 0, 1.0, false));

        const ventBg = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.095, 0.165), matJetBlack);
        ventBg.position.set(sx * 0.835, 1.155, -2.14); chassis.add(ventBg);
        for (const vy of [-0.028, 0.0, 0.028]) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.014, 0.155), matBrightChrome);
          slat.position.set(sx * 0.838, 1.155 + vy, -2.14); chassis.add(slat);
        }

        const sideGlass = [
          [[sx * 0.848, 1.055,  0.92], [sx * 0.745, 1.650,  0.42]],
          [[sx * 0.855, 1.062, -0.08], [sx * 0.748, 1.658, -0.10]],
          [[sx * 0.855, 1.068, -0.94], [sx * 0.746, 1.658, -0.96]]
        ];
        chassis.add(this._buildSmoothLoft(sideGlass, matSuvGlass, sx < 0, 1.0, false));
        const cargoGlass = [
          [[sx * 0.855, 1.068, -0.96], [sx * 0.746, 1.658, -0.98]],
          [[sx * 0.845, 1.076, -2.02], [sx * 0.732, 1.658, -1.86]]
        ];
        chassis.add(this._buildSmoothLoft(cargoGlass, matPrivacyGlass, sx < 0, 1.0, false));

        const railCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sx * 0.62, 1.676,  0.22),
          new THREE.Vector3(sx * 0.615, 1.728, -0.04),
          new THREE.Vector3(sx * 0.605, 1.730, -0.92),
          new THREE.Vector3(sx * 0.595, 1.720, -1.68),
          new THREE.Vector3(sx * 0.592, 1.662, -1.90)
        ]);
        const roofRail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 20, 0.022, 8, false), matMatteBlk);
        roofRail.castShadow = true; chassis.add(roofRail);

        const dc = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.80, 1.82), matInteriorDk);
        dc.position.set(sx * 0.845, 0.66, 0.05); chassis.add(dc);
        const cargoUp = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 1.24), matInteriorDk);
        cargoUp.position.set(sx * 0.77, 0.96, -1.52); chassis.add(cargoUp);
        const cargoTub = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 1.24), matInteriorDk);
        cargoTub.position.set(sx * 0.63, 0.68, -1.42); chassis.add(cargoTub);
        const engApron = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.44, 1.08), matInteriorDk);
        engApron.position.set(sx * 0.64, 0.66, 1.50); chassis.add(engApron);
      }

      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.80, 0.08), matInteriorDk); fw.position.set(0, 0.66, 0.94); chassis.add(fw);
      const cargoFloor = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.06, 1.40), matInteriorDk); cargoFloor.position.set(0, 0.56, -1.52); chassis.add(cargoFloor);
      {
        const tgIn = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -0.84 + (1.68 * j) / 10;
          const xW = tx * (cRearCornerX - 0.06), zIn = cRearZ(tx, 0.70) + 0.092;
          tgIn.push([[xW, 0.48, zIn], [xW, 1.06, zIn]]);
        }
        chassis.add(this._buildSmoothLoft(tgIn, matInteriorDk, false, 1.0, false));
      }
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.075, 4.46), matMatteBlk); floorSpine.position.set(0, 0.28, 0.02); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.075, 1.84), matMatteBlk); floorMid.position.set(0, 0.28, 0.05); chassis.add(floorMid);
      const row3Base = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.14, 0.46), matSeatBeige); row3Base.position.set(0, 0.64, -1.48); chassis.add(row3Base);
      const row3Back = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.48, 0.12), matSeatBeige); row3Back.position.set(0, 0.94, -1.70); row3Back.rotation.x = -0.14; chassis.add(row3Back);
      const underSpare = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 16), matRubber); underSpare.position.set(0, 0.23, -1.86); chassis.add(underSpare);

      // 6. SPLIT CLAMSHELL TAILGATE, EMBOSSED "FRONTIER" GARNISH, BIG LC100 TAILLIGHTS & TOW HITCH!
      {
        const rbRings = [];
        const rbPts = [
          [-0.965, -1.94], [-0.945, -2.20], [-0.880, -2.40], [-0.740, -2.51],
          [ 0.000, -2.54], [ 0.740, -2.51], [ 0.880, -2.40], [ 0.945, -2.20], [ 0.965, -1.94]
        ];
        for (let ri = 0; ri < rbPts.length; ri++) {
          const [bx, bz] = rbPts[ri];
          const isSide = Math.abs(bx) > 0.90;
          rbRings.push([
            [bx * 0.97, 0.34, bz + (isSide ? 0 : 0.06)],
            [bx,        0.44, bz],
            [bx,        0.58, bz + (isSide ? 0 : 0.01)],
            [bx * 0.96, 0.61, bz + (isSide ? 0 : 0.09)]
          ]);
        }
        chassis.add(this._buildSmoothLoft(rbRings, matChampagne, true, 1.0, true));

        const stepTop = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.022, 0.13), matBrightChrome);
        stepTop.position.set(0, 0.612, -2.488); chassis.add(stepTop);
        const hitchSkirt = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.095, 0.12), matMatteBlk);
        hitchSkirt.position.set(0, 0.310, -2.425); chassis.add(hitchSkirt);
        const hitchRec = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.082, 0.12), matJetBlack);
        hitchRec.position.set(0, 0.295, -2.485); chassis.add(hitchRec);
        const towBall = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 8), matBrightChrome);
        towBall.position.set(0, 0.342, -2.535); chassis.add(towBall);

        const splitRings = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -0.94 + (1.88 * j) / 10;
          const xW = tx * (cRearCornerX - 0.024), zS = cRearZ(tx, 0.52) - 0.006;
          splitRings.push([[xW, 0.715, zS], [xW, 0.728, zS]]);
        }
        chassis.add(this._buildSmoothLoft(splitRings, matShutline, true, 1.0, false));

        const alcShade = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.195, 0.012), new THREE.MeshStandardMaterial({ color: 0xd0cec6, roughness: 0.45 }));
        alcShade.position.set(0, 0.840, -2.464); chassis.add(alcShade);
        const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.168, 0.014), matJetBlack);
        pFrame.position.set(0, 0.845, -2.469); chassis.add(pFrame);

        const garRings = [];
        for (let j = 0; j <= 10; j++) {
          const tx = 0.45 - (0.90 * j) / 10;
          const xW = tx * (cRearCornerX - 0.024), zG = cRearZ(tx, 0.80) - 0.016;
          garRings.push([[xW, 0.942, zG], [xW, 0.996, zG]]);
        }
        chassis.add(this._buildSmoothLoft(garRings, matFrontierGarnish, false, 1.0, false));
        const garCapTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.014, 0.024), matBrightChrome);
        garCapTop.position.set(0, 0.998, -2.478); chassis.add(garCapTop);
        const v8Tag = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.032, 0.012), matBrightChrome);
        v8Tag.position.set(0.45, 0.965, -2.468); chassis.add(v8Tag);
        const keyCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.014, 10), matBrightChrome);
        keyCyl.rotation.x = Math.PI / 2; keyCyl.position.set(-0.26, 0.915, -2.470); chassis.add(keyCyl);

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;

          const rRefRim = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.048, 0.016), matJetBlack);
          rRefRim.position.set(sx * 0.70, 0.455, -2.515); rRefRim.rotation.y = sx * -0.18; chassis.add(rRefRim);
          const rRef = new THREE.Mesh(new THREE.BoxGeometry(0.180, 0.036, 0.018), matRedRefl);
          rRef.position.set(sx * 0.70, 0.455, -2.518); rRef.rotation.y = sx * -0.18; chassis.add(rRef);

          const makeLc100Lens = (yLo, yHi, wBot, wTop, xShiftTop, depth, mat, zOff) => {
            const sh = new THREE.Shape();
            const r = 0.024;
            const xBL = -wBot * 0.5, xBR = wBot * 0.5;
            const xTL = -wTop * 0.5 + xShiftTop, xTR = wTop * 0.5 + xShiftTop;
            sh.moveTo(xBL + r, yLo);
            sh.lineTo(xBR - r, yLo);
            sh.quadraticCurveTo(xBR, yLo, xBR, yLo + r);
            sh.lineTo(xTR, yHi - r);
            sh.quadraticCurveTo(xTR, yHi, xTR - r, yHi);
            sh.lineTo(xTL + r, yHi);
            sh.quadraticCurveTo(xTL, yHi, xTL, yHi - r);
            sh.lineTo(xBL, yLo + r);
            sh.quadraticCurveTo(xBL, yLo, xBL + r, yLo);
            const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 2 });
            g.translate(0, 0, -depth * 0.5 + zOff);
            return new THREE.Mesh(g, mat);
          };

          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.645, 0.865, cRearZ(sx * 0.77, 0.76) - 0.012);
          tlGrp.rotation.y = sx * -0.18;
          // Flipped left/right taper: outer top tapers cleanly inward along D-pillar, inner vertical split faces tailgate!
          const xTaper = sx * 0.024;
          tlGrp.add(makeLc100Lens(-0.145, 0.145, 0.355, 0.285, xTaper, 0.036, matLampBezel, 0.004));
          tlGrp.add(makeLc100Lens(-0.136, 0.018, 0.336, 0.312, xTaper * 0.45, 0.034, tMat, -0.004));
          tlGrp.add(makeLc100Lens(0.022, 0.082, 0.308, 0.290, xTaper * 0.75, 0.034, matClearChrome, -0.005));
          const revCore = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.044, 0.016), matReverse);
          revCore.position.set(xTaper * 0.75, 0.052, -0.024); tlGrp.add(revCore);
          tlGrp.add(makeLc100Lens(0.086, 0.136, 0.286, 0.264, xTaper * 0.98, 0.034, tMat, -0.004));
          const vSplit = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.292, 0.052), matLampBezel);
          vSplit.position.set(sx * -0.035, 0, -0.006); tlGrp.add(vSplit);
          chassis.add(tlGrp);
        }
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.30, 0.85);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("lc100", { arch: "overland", style: "overland_util",  rhd: true,  beltY: 1.04, roofY: 1.66, seatZ:  0.12, yFloor: 0.56, cabW: 1.62, windZ: 0.82, windY: 1.35, windTilt: -0.60, dashDrop: 0.065, dashBack: 0.05 });
