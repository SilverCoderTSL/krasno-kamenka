// Auto-modularized vehicle builder: jeep_wrangler (Beep Trailhawk Rubicon Unlimited 4x4)
KK.VehicleBuilder.registerCar("jeep_wrangler", function(ctx) {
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
      // BEEP TRAILHAWK RUBICON UNLIMITED 4x4 (4-DOOR JK/JL) — 100% WATERTIGHT 1:1!
      // Length: 4,785 mm (incl. rear spare) | Width: 1,877 mm | Height: 1,868 mm
      // Wheelbase: 3,008 mm (+1.560 / -1.448 m) | Track: 1,598 mm (±0.799 m)
      // ======================================================================
      plateText = "BEEP-4X4"; roundHL = true; hlY = 0.88; hlZ = 2.15; hlSpread = 0.56;
      const w = spec.bodyWidth;

      matPaint.roughness = 0.18;
      matPaint.metalness = 0.24;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matHardtop    = new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.84, metalness: 0.08 });
      const matBlackFlare = new THREE.MeshStandardMaterial({ color: 0x191d23, roughness: 0.82, metalness: 0.10 });
      const matSteelBump  = new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.72, metalness: 0.26 });
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xeef4fa, emissive: 0x3a4350, emissiveIntensity: 0.34,
        roughness: 0.15, metalness: 0.50
      });
      const matRedHook    = new THREE.MeshStandardMaterial({ color: 0xd91822, roughness: 0.32, metalness: 0.28 });
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x0e1116, roughness: 0.24, metalness: 0.32 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x171b21, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matSeatDark   = new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: 0.88, metalness: 0.05 });
      const matShutline   = new THREE.MeshBasicMaterial({ color: 0x181c22 });
      const matAmber      = new THREE.MeshBasicMaterial({ color: 0xf48a0c });
      const matDrlWhite   = new THREE.MeshBasicMaterial({ color: 0xf6fbff });
      const matFogLens    = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0x45566a, roughness: 0.16, metalness: 0.32 });
      const matJeepGlass  = new THREE.MeshStandardMaterial({
        color: 0x265878, emissive: 0x051420, emissiveIntensity: 0.20,
        roughness: 0.05, metalness: 0.62,
        transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide
      });
      const matPrivacyGlass = new THREE.MeshStandardMaterial({
        color: 0x11202e, emissive: 0x02080f, emissiveIntensity: 0.15,
        roughness: 0.04, metalness: 0.68,
        transparent: true, opacity: 0.64, depthWrite: false, side: THREE.DoubleSide
      });

      const hDecCv = document.createElement("canvas");
      hDecCv.width = 512; hDecCv.height = 96;
      const hdCtx = hDecCv.getContext("2d");
      hdCtx.clearRect(0, 0, 512, 96);
      hdCtx.font = "900 58px sans-serif";
      hdCtx.textAlign = "center"; hdCtx.textBaseline = "middle";
      hdCtx.lineWidth = 10; hdCtx.strokeStyle = "#d91822";
      hdCtx.strokeText("TRAILHAWK", 256, 52);
      hdCtx.fillStyle = "#161a20";
      hdCtx.fillText("TRAILHAWK", 256, 52);
      const matHoodDecal = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(hDecCv), transparent: true, alphaTest: 0.12,
        roughness: 0.32, metalness: 0.12, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matHardtop, matBlackFlare, matSteelBump, matBrightChrome, matRedHook, matJetBlack, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));

      // 1. WATERTIGHT 4-DOOR WRANGLER TUB BODY
      const jTubHW = (z) => {
        if (z > 0.90) return 0.785 - 0.055 * clamp01((z - 0.90) / 1.24);
        if (z < -1.96) return 0.785 - 0.025 * Math.pow(clamp01((-1.96 - z) / 0.16), 1.6);
        return 0.785;
      };
      const jTubBotY = (z) => {
        let y = 0.345;
        const dr = Math.abs(z + 1.448); if (dr < 0.495) y = Math.max(y, 0.395 + Math.sqrt(Math.max(0, 0.495 * 0.495 - dr * dr)));
        const df = Math.abs(z - 1.560); if (df < 0.505) y = Math.max(y, 0.425 + Math.sqrt(Math.max(0, 0.505 * 0.505 - df * df)));
        return y;
      };
      const jTubTopY = (z) => (z > 0.90 ? (1.075 - 0.032 * clamp01((z - 0.90) / 1.24)) : 1.075);

      const zTub = [
        -2.12, -2.02, -1.96, -1.94,
        -1.925, -1.875, -1.795, -1.690, -1.570, -1.448, -1.326, -1.206, -1.101, -1.021, -0.971,
        -0.94, -0.55, -0.10, 0.35, 0.78, 0.90, 1.03,
        1.058, 1.110, 1.190, 1.300, 1.430, 1.560, 1.690, 1.820, 1.930, 2.010, 2.062,
        2.10, 2.14
      ];

      {
        const vSteps = 10, nEnd = 12;
        const hullRings = [];
        const pushFrontCol = (tx) => {
          const yB = 0.56, yT = 1.045, hw = jTubHW(2.14);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            ring.push([tx * hw, yB + (yT - yB) * v, (2.175 - 0.038 * v) - 0.035 * (tx * tx)]);
          }
          hullRings.push(ring);
        };
        const pushRearCol = (tx) => {
          const yB = 0.355, yT = 1.075, hw = jTubHW(-2.12);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            ring.push([tx * hw, yB + (yT - yB) * v, -2.125 + 0.012 * (tx * tx)]);
          }
          hullRings.push(ring);
        };
        const pushSideCol = (sx, z) => {
          const hw = jTubHW(z), yb = jTubBotY(z), yt = jTubTopY(z);
          const spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            const xM = hw - 0.012 * Math.pow(1 - v, 2) + 0.008 * Math.sin(v * Math.PI);
            ring.push([sx * xM, yb + spanY * v, z]);
          }
          hullRings.push(ring);
        };
        for (let i = 0; i <= nEnd; i++) pushFrontCol(1.0 - (2.0 * i) / nEnd);
        for (let zi = zTub.length - 2; zi >= 1; zi--) pushSideCol(-1, zTub[zi]);
        for (let i = 0; i <= nEnd; i++) pushRearCol(-1.0 + (2.0 * i) / nEnd);
        for (let zi = 1; zi <= zTub.length - 2; zi++) pushSideCol(1, zTub[zi]);
        hullRings.push(hullRings[0]);
        chassis.add(this._buildSmoothLoft(hullRings, matPaint, true, 1.5, true));
      }

      // 2. ICONIC 7-SLOT FRONT GRILLE, ROUND CRYSTAL HEADLIGHTS & RUBICON STEEL BUMPER!
      {
        for (let si = -3; si <= 3; si++) {
          const gx = si * 0.112;
          const zG = 2.162 - 0.032 * (gx / 0.73) * (gx / 0.73);
          const slotShape = new THREE.Shape();
          const sw = 0.034, sh = 0.155, r = 0.022;
          slotShape.moveTo(-sw + r, -sh); slotShape.lineTo(sw - r, -sh);
          slotShape.quadraticCurveTo(sw, -sh, sw, -sh + r); slotShape.lineTo(sw, sh - r);
          slotShape.quadraticCurveTo(sw, sh, sw - r, sh); slotShape.lineTo(-sw + r, sh);
          slotShape.quadraticCurveTo(-sw, sh, -sw, sh - r); slotShape.lineTo(-sw, -sh + r);
          slotShape.quadraticCurveTo(-sw, -sh, -sw + r, -sh);
          const sGeo = new THREE.ExtrudeGeometry(slotShape, { depth: 0.024, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 2 });
          const sMesh = new THREE.Mesh(sGeo, matJetBlack);
          sMesh.position.set(gx, 0.815, zG - 0.012); sMesh.rotation.x = -0.07;
          chassis.add(sMesh);
        }

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
          const hx = sx * 0.560, hy = 0.880, hz = 2.142;
          const hlBezel = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.014, 10, 22), matBrightChrome);
          hlBezel.position.set(hx, hy, hz + 0.012); chassis.add(hlBezel);
          const hlCup = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.088, 0.036, 20), matJetBlack);
          hlCup.rotation.x = Math.PI / 2; hlCup.position.set(hx, hy, hz - 0.004); chassis.add(hlCup);
          const hlBulb = new THREE.Mesh(new THREE.SphereGeometry(0.078, 14, 10), sideLensMat);
          hlBulb.scale.set(1, 1, 0.45); hlBulb.position.set(hx, hy, hz + 0.006); chassis.add(hlBulb);
          const hlDrl = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.007, 6, 22), matDrlWhite);
          hlDrl.position.set(hx, hy, hz + 0.014); chassis.add(hlDrl);

          const tx = sx * 0.575, ty = 0.695, tz = 2.152;
          const tRim = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.022, 16), matJetBlack);
          tRim.rotation.x = Math.PI / 2; tRim.position.set(tx, ty, tz); chassis.add(tRim);
          const tLens = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 8), matAmber);
          tLens.scale.set(1, 1, 0.45); tLens.position.set(tx, ty, tz + 0.006); chassis.add(tLens);
        }

        const fBump = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.195, 0.24), matSteelBump);
        fBump.position.set(0, 0.505, 2.255); fBump.castShadow = true; chassis.add(fBump);
        const fBumpMid = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.215, 0.27), matSteelBump);
        fBumpMid.position.set(0, 0.505, 2.265); chassis.add(fBumpMid);
        const fSkid = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.20, 0.06), matSteelBump);
        fSkid.position.set(0, 0.365, 2.205); fSkid.rotation.x = 0.45; chassis.add(fSkid);
        for (const sx of [-1, 1]) {
          const fgRim = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.058, 0.035, 16), matJetBlack);
          fgRim.rotation.x = Math.PI / 2; fgRim.position.set(sx * 0.34, 0.505, 2.390); chassis.add(fgRim);
          const fgBulb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 8), matFogLens);
          fgBulb.scale.set(1, 1, 0.45); fgBulb.position.set(sx * 0.34, 0.505, 2.398); chassis.add(fgBulb);
          const hook = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.016, 8, 14, Math.PI * 1.25), matRedHook);
          hook.rotation.y = Math.PI / 2; hook.position.set(sx * 0.49, 0.625, 2.30); chassis.add(hook);
        }
      }

      // 3. HIGH-CLEARANCE FLAT-TOP MATTE-BLACK FENDER FLARES, ROCK SLIDERS & EXPOSED HINGES!
      for (const sx of [-1, 1]) {
        const fFlarePts = [
          [2.16, 0.915, 0.840],
          [2.02, 0.945, 0.875],
          [1.56, 0.955, 0.885],
          [1.22, 0.945, 0.875],
          [1.04, 0.720, 0.640],
          [0.90, 0.420, 0.345]
        ];
        const fFlRings = [];
        for (let fi = 0; fi < fFlarePts.length; fi++) {
          const [z, yt, yb] = fFlarePts[fi];
          const xIn = jTubHW(Math.min(2.14, z)) - 0.015;
          const xOut = (fi === 0) ? 0.895 : (fi === fFlarePts.length - 1 ? 0.845 : 0.942);
          fFlRings.push([[sx * xIn, yt, z], [sx * xOut, yt - 0.015, z], [sx * xOut, yb, z], [sx * xIn, yb + 0.010, z]]);
        }
        chassis.add(this._buildSmoothLoft(fFlRings, matBlackFlare, sx > 0, 1.0, true));

        const fLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.025), matDrlWhite);
        fLed.position.set(sx * 0.86, 0.890, 2.135); chassis.add(fLed);
        const fAmb = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.028, 0.115), matAmber);
        fAmb.position.set(sx * 0.938, 0.895, 2.02); chassis.add(fAmb);

        const rFlarePts = [
          [-0.88, 0.420, 0.345],
          [-1.02, 0.720, 0.640],
          [-1.18, 0.940, 0.870],
          [-1.68, 0.940, 0.870],
          [-1.88, 0.760, 0.680],
          [-2.04, 0.540, 0.465]
        ];
        const rFlRings = [];
        for (let ri = 0; ri < rFlarePts.length; ri++) {
          const [z, yt, yb] = rFlarePts[ri];
          const xIn = jTubHW(z) - 0.015;
          const xOut = (ri === 0 || ri === rFlarePts.length - 1) ? 0.855 : 0.942;
          rFlRings.push([[sx * xIn, yt, z], [sx * xOut, yt - 0.015, z], [sx * xOut, yb, z], [sx * xIn, yb + 0.010, z]]);
        }
        chassis.add(this._buildSmoothLoft(rFlRings, matBlackFlare, sx > 0, 1.0, true));

        const rockRail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 1.76), matSteelBump);
        rockRail.position.set(sx * 0.815, 0.355, 0.02); rockRail.castShadow = true; chassis.add(rockRail);

        for (const hz of [0.68, -0.18]) {
          for (const hy of [0.96, 0.56]) {
            const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.068, 0.095), matPaint);
            hinge.position.set(sx * 0.794, hy, hz); chassis.add(hinge);
            const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.072, 8), matJetBlack);
            pin.position.set(sx * 0.805, hy, hz + 0.038); chassis.add(pin);
          }
        }
        for (const hz of [0.02, -0.78]) {
          const handle = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.042, 0.145), matJetBlack);
          handle.position.set(sx * 0.798, 0.945, hz); chassis.add(handle);
        }
        for (const sz of [0.74, -0.12, -0.92]) {
          const dLine = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.66, 0.008), matShutline);
          dLine.position.set(sx * 0.790, 0.72, sz); chassis.add(dLine);
        }
        if (sx > 0) {
          const fuelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.080, 0.024, 18), matJetBlack);
          fuelCap.rotation.z = Math.PI / 2; fuelCap.position.set(sx * 0.792, 0.94, -1.86); chassis.add(fuelCap);
        }
        const trBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.010, 14), matRedHook);
        trBadge.rotation.z = Math.PI / 2; trBadge.position.set(sx * 0.790, 0.95, 0.86); chassis.add(trBadge);

        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.785, 1.12, 0.74);
        const mArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.040, 0.055), matBlackFlare);
        mArm.position.set(sx * 0.045, -0.020, 0); mGrp.add(mArm);
        const mBox = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.175, 0.085), matBlackFlare);
        mBox.position.set(sx * 0.135, 0.055, -0.01); mGrp.add(mBox);
        chassis.add(mGrp);

        const hdPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.125), matHoodDecal);
        hdPlane.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        hdPlane.position.set(sx * (jTubHW(1.56) + 0.008), 1.028, 1.56);
        hdPlane.renderOrder = 4;
        chassis.add(hdPlane);

        const hLatch = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.095, 0.036), matJetBlack);
        hLatch.position.set(sx * (jTubHW(1.94) + 0.008), 0.985, 1.94); chassis.add(hLatch);
      }

      // 4. TAPERED OPENING RUBICON HOOD ON `hoodPivot` w/ TWIN POWER-DOME LOUVERS!
      hoodPivot.position.set(0, 1.075, 0.90);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.28, 0.58, 0.88, 1.14, 1.24];
        const nHX = 10;
        for (let hi = 0; hi < hZ.length; hi++) {
          const lz = hZ[hi], wz = 0.90 + lz, uZ = lz / 1.24;
          const hw = jTubHW(Math.min(2.14, wz)) - 0.015;
          const yBase = (jTubTopY(Math.min(2.14, wz)) - 1.075);
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const yT = yBase + 0.042 * (1 - tx * tx) * (1 - 0.25 * uZ);
            tR.push([tx * hw, yT, lz]);
            bR.push([tx * hw * 0.98, yT - 0.024, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));

        for (const sx of [-1, 1]) {
          const louv = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.42), matBlackFlare);
          louv.position.set(sx * 0.28, 0.026, 0.62); louv.rotation.set(0.04, sx * -0.08, 0); hoodPivot.add(louv);
        }
        const cowlVent = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.018, 0.095), matJetBlack);
        cowlVent.position.set(0, 1.080, 0.85); chassis.add(cowlVent);
      }

      // 5. 100% WATERTIGHT UPRIGHT WINDSHIELD, TRAPEZOIDAL DOOR GLASS & MATTE-BLACK FREEDOM HARDTOP!
      {
        const aTilt = -0.315;
        for (const sx of [-1, 1]) {
          const wsFrame = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.61, 0.078), matPaint);
          wsFrame.position.set(sx * 0.752, 1.340, 0.728); wsFrame.rotation.x = aTilt; chassis.add(wsFrame);
        }
        const wsHeader = new THREE.Mesh(new THREE.BoxGeometry(1.57, 0.068, 0.082), matPaint);
        wsHeader.position.set(0, 1.620, 0.638); wsHeader.rotation.x = aTilt; chassis.add(wsHeader);
        const wsBotSeal = new THREE.Mesh(new THREE.BoxGeometry(1.57, 0.052, 0.088), matJetBlack);
        wsBotSeal.position.set(0, 1.078, 0.818); chassis.add(wsBotSeal);
        const wsGlassR = [
          [[-0.742, 1.058, 0.822], [0.742, 1.058, 0.822]],
          [[-0.742, 1.620, 0.638], [0.742, 1.620, 0.638]]
        ];
        chassis.add(this._buildSmoothLoft(wsGlassR, matJeepGlass, true, 1.0, false));

        const htRoof = new THREE.Mesh(new THREE.BoxGeometry(1.57, 0.058, 2.75), matHardtop);
        htRoof.position.set(0, 1.630, -0.73); htRoof.castShadow = true; chassis.add(htRoof);
        const htHeadliner = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.025, 2.68), matInteriorDk);
        htHeadliner.position.set(0, 1.596, -0.73); chassis.add(htHeadliner);

        for (const sx of [-1, 1]) {
          const bPil = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.58, 0.135), matPaint);
          bPil.position.set(sx * 0.768, 1.340, -0.14); chassis.add(bPil);
          const cPil = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.58, 0.135), matPaint);
          cPil.position.set(sx * 0.768, 1.340, -0.94); chassis.add(cPil);
          const dFrameTop = new THREE.Mesh(new THREE.BoxGeometry(0.060, 0.062, 1.62), matPaint);
          dFrameTop.position.set(sx * 0.768, 1.592, -0.14); chassis.add(dFrameTop);
          const sillSeal = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.036, 1.76), matJetBlack);
          sillSeal.position.set(sx * 0.768, 1.076, -0.06); chassis.add(sillSeal);

          // TRUE TRAPEZOIDAL WATERTIGHT FRONT DOOR GLASS hugging exact A-pillar slope (ZERO front/bottom gap!)
          const fDoorR = [
            [[sx * 0.764, 1.055,  0.815], [sx * 0.764, 1.608,  0.638]],
            [[sx * 0.764, 1.055, -0.120], [sx * 0.764, 1.608, -0.120]]
          ];
          chassis.add(this._buildSmoothLoft(fDoorR, matJeepGlass, sx < 0, 1.0, false));

          // WATERTIGHT REAR DOOR GLASS tucked cleanly inside sill & pillars!
          const rDoorR = [
            [[sx * 0.764, 1.055, -0.160], [sx * 0.764, 1.608, -0.160]],
            [[sx * 0.764, 1.055, -0.920], [sx * 0.764, 1.608, -0.920]]
          ];
          chassis.add(this._buildSmoothLoft(rDoorR, matJeepGlass, sx < 0, 1.0, false));

          const htC = new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.58, 0.13), matHardtop);
          htC.position.set(sx * 0.765, 1.345, -1.03); chassis.add(htC);
          const htDR = [
            [[sx * 0.785, 1.058, -1.94], [sx * 0.785, 1.058, -2.118], [sx * 0.695, 1.058, -2.122]],
            [[sx * 0.780, 1.630, -1.90], [sx * 0.780, 1.630, -2.075], [sx * 0.690, 1.630, -2.078]]
          ];
          chassis.add(this._buildSmoothLoft(htDR, matHardtop, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(htDR, matInteriorDk, sx < 0, 1.0, false));

          const htTop = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.072, 1.12), matHardtop);
          htTop.position.set(sx * 0.765, 1.602, -1.52); chassis.add(htTop);
          const htBot = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.056, 1.14), matHardtop);
          htBot.position.set(sx * 0.765, 1.084, -1.54); chassis.add(htBot);

          const qGlassR = [
            [[sx * 0.762, 1.060, -1.04], [sx * 0.762, 1.608, -1.04]],
            [[sx * 0.762, 1.060, -2.04], [sx * 0.762, 1.608, -2.00]]
          ];
          chassis.add(this._buildSmoothLoft(qGlassR, matPrivacyGlass, sx < 0, 1.0, false));

          const cageTop = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.38, 8), matPaint);
          cageTop.rotation.x = Math.PI / 2; cageTop.position.set(sx * 0.62, 1.54, -0.68); chassis.add(cageTop);
          const cageDiag = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.78, 8), matPaint);
          cageDiag.position.set(sx * 0.62, 1.30, -1.68); cageDiag.rotation.x = 0.68; chassis.add(cageDiag);

          const dc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.74, 1.76), matInteriorDk);
          dc.position.set(sx * 0.745, 0.70, -0.05); chassis.add(dc);
          const cWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 1.08), matInteriorDk);
          cWall.position.set(sx * 0.72, 0.96, -1.48); chassis.add(cWall);
          const cTub = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 1.04), matInteriorDk);
          cTub.position.set(sx * 0.58, 0.70, -1.45); chassis.add(cTub);
        }

        // 100% WATERTIGHT REAR LIFTGLASS WINDOW tucked into BOTH D-pillars, roof header & lower rubber tailgate seal!
        const rGlassR = [
          [[-0.715, 1.060, -2.118], [0.715, 1.060, -2.118]],
          [[-0.710, 1.615, -2.075], [0.710, 1.615, -2.075]]
        ];
        chassis.add(this._buildSmoothLoft(rGlassR, matPrivacyGlass, false, 1.0, false));
        const rSealBot = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.044, 0.052), matJetBlack);
        rSealBot.position.set(0, 1.082, -2.116); chassis.add(rSealBot);
        const rSealTop = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.052, 0.058), matHardtop);
        rSealTop.position.set(0, 1.614, -2.076); chassis.add(rSealTop);
        for (const hx of [-0.46, 0.46]) {
          const gHinge = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.095, 0.042), matJetBlack);
          gHinge.position.set(hx, 1.585, -2.095); chassis.add(gHinge);
        }
        const rWiper = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.018, 0.018), matJetBlack);
        rWiper.position.set(0.34, 1.155, -2.126); rWiper.rotation.z = 0.14; chassis.add(rWiper);
      }

      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.74, 0.08), matInteriorDk); fw.position.set(0, 0.70, 0.88); chassis.add(fw);
      const rearInWall = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.70, 0.05), matInteriorDk); rearInWall.position.set(0, 0.72, -2.06); chassis.add(rearInWall);
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.075, 4.02), matBlackFlare); floorSpine.position.set(0, 0.345, 0.00); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.075, 1.84), matBlackFlare); floorMid.position.set(0, 0.345, -0.02); chassis.add(floorMid);
      const row2Base = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.14, 0.46), matSeatDark); row2Base.position.set(0, 0.68, -0.78); chassis.add(row2Base);
      const row2Back = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.48, 0.12), matSeatDark); row2Back.position.set(0, 0.96, -1.00); row2Back.rotation.x = -0.14; chassis.add(row2Back);

      // 6. SWING-OUT REAR TAILGATE, HEAVY HINGES, FULL-SIZE 33" SPARE & RUBICON TAILLIGHTS!
      {
        const rBump = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.20, 0.24), matSteelBump);
        rBump.position.set(0, 0.475, -2.125); rBump.castShadow = true; chassis.add(rBump);
        const rHook = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.014, 8, 12), matRedHook);
        rHook.rotation.y = Math.PI / 2; rHook.position.set(0.62, 0.365, -2.18); chassis.add(rHook);

        for (const hy of [0.95, 0.69]) {
          const tgHinge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.068, 0.032), matPaint);
          tgHinge.position.set(-0.56, hy, -2.138); chassis.add(tgHinge);
        }
        const tgHandle = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.145, 0.032), matJetBlack);
        tgHandle.position.set(0.56, 0.88, -2.138); chassis.add(tgHandle);

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.775, 0.885, -2.125);
          tlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.195, 0.095), matJetBlack));
          const redFace = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.175, 0.020), tMat);
          redFace.position.z = -0.044; tlGrp.add(redFace);
          const revWin = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.048, 0.022), matReverse);
          revWin.position.set(0, -0.038, -0.048); tlGrp.add(revWin);
          chassis.add(tlGrp);
        }

        const spGrp = new THREE.Group();
        spGrp.position.set(0, 0.90, -2.265);
        const spTire = new THREE.Mesh(new THREE.CylinderGeometry(0.420, 0.420, 0.275, 24), matBlackFlare);
        spTire.rotation.x = Math.PI / 2; spTire.castShadow = true; spGrp.add(spTire);
        const spRimDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.285, 20), matJetBlack);
        spRimDrum.rotation.x = Math.PI / 2; spGrp.add(spRimDrum);
        const spLip = new THREE.Mesh(new THREE.TorusGeometry(0.238, 0.016, 8, 22), matBrightChrome);
        spLip.position.z = -0.142; spGrp.add(spLip);
        for (let si = 0; si < 5; si++) {
          const ang = (si * Math.PI * 2) / 5;
          const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.215, 0.022), matBrightChrome);
          spoke.position.set(Math.sin(ang) * 0.115, Math.cos(ang) * 0.115, -0.140);
          spoke.rotation.z = -ang;
          spGrp.add(spoke);
        }
        const spHub = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.045, 14), matJetBlack);
        spHub.rotation.x = Math.PI / 2; spHub.position.z = -0.145; spGrp.add(spHub);
        const sp3rdStem = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.05), matJetBlack);
        sp3rdStem.position.set(0, 0.39, 0.04); spGrp.add(sp3rdStem);
        const sp3rdLamp = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.042, 0.036), matTaillightL);
        sp3rdLamp.position.set(0, 0.465, 0.02); spGrp.add(sp3rdLamp);
        chassis.add(spGrp);
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.32, 0.88);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("jeep_wrangler", { arch: "overland", style: "overland_util",  rhd: false, beltY: 1.04, roofY: 1.62, seatZ:  0.06, yFloor: 0.56, cabW: 1.46, windZ: 0.74, windY: 1.34, windTilt: -0.34, dashDrop: 0.060, dashBack: 0.05, special: "rollbar" });
