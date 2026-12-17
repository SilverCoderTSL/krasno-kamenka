// Auto-modularized vehicle builder: mega_cruiser (Oregga Mammoth BXD20 (4WS Portal Titan))
KK.VehicleBuilder.registerCar("mega_cruiser", function(ctx) {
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
      // OREGGA MAMMOTH BXD20 (1:1 TOYOTA MEGA CRUISER 4WS) — WATERTIGHT REMODEL!
      // Length: 5,090 mm | Width: 2,170 mm | Height: 2,075 mm | Wheelbase: 3,395 mm
      // Track: 1,790 mm (±0.895 m) | Tires: 37Ãƒ—12.50R17.5 (r=0.465m, w=0.315m)
      // ======================================================================
      plateText = "MAMMOTH"; roundHL = false; hlY = 0.86; hlZ = 2.46; hlSpread = 0.84;
      const w = spec.bodyWidth;

      matPaint.roughness = 0.42;
      matPaint.metalness = 0.14;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matSteelBump  = new THREE.MeshStandardMaterial({ color: 0x1d2126, roughness: 0.74, metalness: 0.28 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.88, metalness: 0.08 });
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x0e1116, roughness: 0.26, metalness: 0.34 });
      const matAlumRack   = new THREE.MeshStandardMaterial({
        color: 0xdce4ed, emissive: 0x343d48, emissiveIntensity: 0.30,
        roughness: 0.24, metalness: 0.56
      });
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xeef4fa, emissive: 0x3a4350, emissiveIntensity: 0.34,
        roughness: 0.16, metalness: 0.50
      });
      const matClearChrome = new THREE.MeshStandardMaterial({
        color: 0xcbd7e6, emissive: 0x1e2632, emissiveIntensity: 0.24,
        roughness: 0.14, metalness: 0.48
      });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matSeatUtil   = new THREE.MeshStandardMaterial({ color: 0x2f343c, roughness: 0.88, metalness: 0.05 });
      const matShutline   = new THREE.MeshBasicMaterial({ color: 0x161a20 });
      const matAmber      = new THREE.MeshBasicMaterial({ color: 0xf48a0c });
      const matFogLens    = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0x45566a, roughness: 0.16, metalness: 0.30 });
      const matBeacon     = new THREE.MeshStandardMaterial({ color: 0xf2e6c8, emissive: 0x584c30, roughness: 0.20, transparent: true, opacity: 0.82 });
      const matMegaGlass  = new THREE.MeshStandardMaterial({
        color: 0x265878, emissive: 0x051420, emissiveIntensity: 0.20,
        roughness: 0.06, metalness: 0.62,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });
      const matCargoGlass = new THREE.MeshStandardMaterial({
        color: 0x163144, emissive: 0x030c14, emissiveIntensity: 0.16,
        roughness: 0.05, metalness: 0.66,
        transparent: true, opacity: 0.54, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matSteelBump, matMatteBlk, matJetBlack, matAlumRack, matBrightChrome, matClearChrome, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const mHW = (z) => {
        let hw = 1.085;
        if (z > 2.24) hw -= 0.045 * Math.pow(clamp01((z - 2.24) / 0.22), 1.8);
        if (z < -2.26) hw -= 0.032 * Math.pow(clamp01((-2.26 - z) / 0.18), 1.8);
        return hw;
      };
      const mBotY = (z) => {
        let y = 0.300;
        if (z > 2.16) y += 0.240 * sstep(2.16, 2.46, z);
        else if (z < -2.14) y += 0.190 * sstep(-2.14, -2.44, z);
        for (const az of [1.755, -1.640]) {
          const d = Math.abs(z - az);
          if (d < 0.575) {
            const trap = 0.300 + 0.640 * clamp01((0.575 - d) / 0.195);
            y = Math.max(y, Math.min(0.940, trap));
          }
        }
        return y;
      };
      const mBeltY = (z) => (z >= 1.02 ? (1.165 - 0.175 * Math.pow(clamp01((z - 1.02) / (2.46 - 1.02)), 1.05)) : 1.165);
      const mTopInX = (z) => (z > 1.02 ? (0.94 - 0.04 * clamp01((z - 1.02) / 1.44)) : 0.965);
      const mSideX = (z, u) => {
        const hw = mHW(z), yb = mBotY(z), yt = mBeltY(z);
        const py = yb + Math.max(0.08, yt - yb) * u;
        const inArch = (Math.abs(z - 1.755) < 0.575) || (Math.abs(z + 1.640) < 0.575);
        const tuckBot = inArch ? 0.012 : 0.038;
        let xMag = hw - tuckBot * Math.pow(1 - u, 1.8) - 0.014 * Math.pow(u, 2.8);
        xMag += 0.012 * Math.exp(-Math.pow((py - 0.72) / 0.045, 2));
        return xMag;
      };

      const zStations = [
        -2.44, -2.30, -2.23,
        -2.215, -2.14, -2.02, -1.86, -1.640, -1.42, -1.26, -1.14, -1.065,
        -1.04, -0.60, -0.10, 0.42, 0.90, 1.02, 1.16,
        1.180, 1.26, 1.38, 1.54, 1.755, 1.97, 2.13, 2.25, 2.330,
        2.36, 2.46
      ];

      // 1. SINGLE 360° WATERTIGHT MEGA CRUISER LOWER WIDEBODY HULL
      {
        const vSteps = 10, nEnd = 16;
        const hullRings = [];
        const pushFrontCol = (tx) => {
          const yBot = 0.540, yTop = 0.990;
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.86) {
              const u = v / 0.86;
              const inGrille = sstep(0.62, 0.54, Math.abs(tx));
              ring.push([tx * mSideX(2.46, u), yBot + (yTop - yBot) * u, 2.478 - 0.048 * inGrille - 0.020 * (tx * tx)]);
            } else {
              const u = (v - 0.86) / 0.14;
              const inGrille = sstep(0.62, 0.54, Math.abs(tx));
              const x0 = tx * (mHW(2.46) - 0.014);
              const z0 = 2.478 - 0.048 * inGrille - 0.020 * (tx * tx);
              ring.push([x0 * (1 - 0.04 * u), yTop + 0.008 * Math.sin(u * Math.PI), z0 - 0.045 * u]);
            }
          }
          hullRings.push(ring);
        };
        const pushRearCol = (tx) => {
          const yBot = 0.490, yTop = 1.165;
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.86) {
              const u = v / 0.86;
              ring.push([tx * mSideX(-2.44, u), yBot + (yTop - yBot) * u, -2.458 + 0.018 * (tx * tx)]);
            } else {
              const u = (v - 0.86) / 0.14;
              ring.push([tx * (mHW(-2.44) - 0.014) * (1 - 0.03 * u), yTop, -2.458 + 0.018 * (tx * tx) + 0.03 * u]);
            }
          }
          hullRings.push(ring);
        };
        const pushSideCol = (sx, z) => {
          const hw = mHW(z), yb = mBotY(z), yt = mBeltY(z), inX = mTopInX(z);
          const spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.86) {
              const u = v / 0.86;
              ring.push([sx * mSideX(z, u), yb + spanY * u, z]);
            } else {
              const u = (v - 0.86) / 0.14;
              const edgeX = hw - 0.014;
              ring.push([sx * (edgeX + (inX - edgeX) * u), yt + 0.010 * Math.sin(u * Math.PI), z]);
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

      // 2. BXD20 FRONT: 3-SLAT BODY-COLORED GRILLE, RECESSED RECTANGULAR HEADLIGHT PODS & STEEL WINCH BUMPER!
      {
        const grBg = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.30, 0.035), matJetBlack);
        grBg.position.set(0, 0.805, 2.432); chassis.add(grBg);
        for (const gy of [0.895, 0.805, 0.715]) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.032, 0.044), matPaint);
          slat.position.set(0, gy, 2.444); chassis.add(slat);
        }
        for (const gx of [-0.26, 0.26]) {
          const vbar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.29, 0.038), matMatteBlk);
          vbar.position.set(gx, 0.805, 2.438); chassis.add(vbar);
        }

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
          const pod = new THREE.Group();
          pod.position.set(sx * 0.815, 0.835, 2.468);
          pod.add(new THREE.Mesh(new THREE.BoxGeometry(0.365, 0.185, 0.045), matMatteBlk));
          const hlBezel = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.145, 0.022), matBrightChrome);
          hlBezel.position.set(sx * -0.068, 0, 0.018); pod.add(hlBezel);
          const hlLens = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.128, 0.024), sideLensMat);
          hlLens.position.set(sx * -0.068, 0, 0.022); pod.add(hlLens);
          const topClr = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.065, 0.024), matClearChrome);
          topClr.position.set(sx * 0.105, 0.038, 0.022); pod.add(topClr);
          const botAmb = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.065, 0.024), matAmber);
          botAmb.position.set(sx * 0.105, -0.038, 0.022); pod.add(botAmb);
          chassis.add(pod);
        }

        const fBumpMain = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.215, 0.24), matSteelBump);
        fBumpMain.position.set(0, 0.545, 2.495); fBumpMain.castShadow = true; chassis.add(fBumpMain);
        const fBumpRec = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.165, 0.06), matJetBlack);
        fBumpRec.position.set(0, 0.545, 2.605); chassis.add(fBumpRec);
        const winchDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.26, 12), matAlumRack);
        winchDrum.rotation.z = Math.PI / 2; winchDrum.position.set(0.28, 0.555, 2.615); chassis.add(winchDrum);
        const winchBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.12), matMatteBlk);
        winchBox.position.set(0.46, 0.62, 2.58); chassis.add(winchBox);
        const fSkidBar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.94, 10), matSteelBump);
        fSkidBar.rotation.z = Math.PI / 2; fSkidBar.position.set(0, 0.385, 2.48); chassis.add(fSkidBar);

        for (const sx of [-1, 1]) {
          const fgRim = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.088, 0.036), matJetBlack);
          fgRim.position.set(sx * 0.72, 0.545, 2.605); chassis.add(fgRim);
          const fgGlass = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.068, 0.040), matFogLens);
          fgGlass.position.set(sx * 0.72, 0.545, 2.608); chassis.add(fgGlass);
        }
      }

      // 3. OPENING ULTRA-WIDE SLOPING MEGA CRUISER HOOD ON `hoodPivot`
      hoodPivot.position.set(0, 1.165, 1.02);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.30, 0.65, 1.02, 1.32, 1.44];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const lz = hZ[hi], wz = 1.02 + lz, uZ = lz / 1.44;
          const hw = mTopInX(Math.min(2.46, wz)) + 0.045;
          const yBase = mBeltY(Math.min(2.46, wz)) - 1.165;
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const ctrStep = -0.018 * sstep(0.58, 0.48, Math.abs(tx)) * (0.4 + 0.6 * uZ);
            const yT = yBase + 0.022 + ctrStep;
            tR.push([tx * hw, yT, lz]);
            bR.push([tx * hw * 0.985, yT - 0.026, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
      }

      // 4. 5-SLAT DIAGONAL COWL VENTS, EXPOSED HINGES, PADDLE HANDLES & UTILITY MIRRORS!
      for (const sx of [-1, 1]) {
        for (const az of [1.755, -1.640]) {
          const aPts = [[az + 0.565, 0.31], [az + 0.380, 0.935], [az - 0.380, 0.935], [az - 0.565, 0.31]];
          const aRings = [];
          for (const [pz, py] of aPts) {
            const xO = mHW(Math.max(-2.42, Math.min(2.44, pz))) - 0.008;
            aRings.push([[sx * xO, py, pz], [sx * (xO - 0.14), py - 0.012, pz]]);
          }
          chassis.add(this._buildSmoothLoft(aRings, matJetBlack, sx > 0, 1.0, false));
        }

        for (let gi = 0; gi < 5; gi++) {
          const gill = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.145, 0.022), matJetBlack);
          gill.position.set(sx * 1.062, 1.065, 1.02 + gi * 0.044); gill.rotation.x = 0.28; chassis.add(gill);
        }
        const fMark = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.032, 0.068), matAmber);
        fMark.position.set(sx * 1.078, 0.86, 1.08); chassis.add(fMark);

        for (const hz of [0.84, -0.08]) {
          for (const hy of [0.96, 0.56]) {
            const hng = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.062, 0.075), matPaint);
            hng.position.set(sx * 1.082, hy, hz); chassis.add(hng);
          }
        }
        for (const hz of [0.06, -0.82]) {
          const hnd = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.068, 0.115), matJetBlack);
          hnd.position.set(sx * 1.080, 0.88, hz); chassis.add(hnd);
        }
        for (const sz of [0.88, -0.02, -0.94]) {
          const line = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.82, 0.010), matShutline);
          line.position.set(sx * 1.082, 0.72, sz); chassis.add(line);
        }

        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 1.02, 1.24, 0.86);
        const mArmLo = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), matJetBlack);
        mArmLo.rotation.z = Math.PI / 2; mArmLo.position.set(sx * 0.10, -0.05, 0.02); mGrp.add(mArmLo);
        const mArmUp = mArmLo.clone(); mArmUp.position.set(sx * 0.10, 0.10, 0.02); mGrp.add(mArmUp);
        const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.245, 0.068), matMatteBlk);
        mHead.position.set(sx * 0.185, 0.04, 0.02); mGrp.add(mHead);
        chassis.add(mGrp);
      }

      {
        const sCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.92, 1.02, 2.22),
          new THREE.Vector3(0.99, 1.14, 2.26),
          new THREE.Vector3(0.96, 1.22, 2.24)
        ]);
        chassis.add(new THREE.Mesh(new THREE.TubeGeometry(sCurve, 10, 0.012, 6, false), matJetBlack));
        const sMir = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.028, 16), matMatteBlk);
        sMir.rotation.x = Math.PI / 2; sMir.position.set(0.96, 1.24, 2.24); chassis.add(sMir);
      }

      // 5. 100% WATERTIGHT PANORAMIC 3-WINDOW FLAT-ROOF GREENHOUSE + ALUMINUM RACK!
      const mRoofY = 1.765;
      {
        const nRX = 12;
        const wsRings = [], roofRings = [], headRings = [];
        for (let row = 0; row <= 4; row++) {
          const v = row / 4;
          const zW = 1.02 + (0.82 - 1.02) * v, yW = 1.155 + (mRoofY - 1.155) * v, hwW = 0.965 + (0.925 - 0.965) * v;
          const rW = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.012 * (1 - tx * tx), zW + 0.032 * (1 - tx * tx)]);
          }
          wsRings.push(rW);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matMegaGlass, true, 1.0, false));

        for (const wx of [-0.54, 0.0, 0.54]) {
          const wip = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.018, 0.018), matJetBlack);
          wip.position.set(wx, 1.205, 1.035); wip.rotation.z = 0.06; chassis.add(wip);
        }
        const cowlSeal = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.042, 0.12), matJetBlack);
        cowlSeal.position.set(0, 1.170, 1.02); chassis.add(cowlSeal);

        const rZ = [0.82, 0.30, -0.30, -0.95, -1.65, -2.38];
        for (let ri = 0; ri < rZ.length; ri++) {
          const zB = rZ[ri], uR = ri / (rZ.length - 1);
          const fBow = 0.032 * Math.pow(1 - uR, 2.2);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const d = 0.016 * (1 - tx * tx);
            rT.push([tx * 0.945, mRoofY + d, zB + fBow * (1 - tx * tx)]);
            rH.push([tx * 0.925, mRoofY + d - 0.028, zB + fBow * (1 - tx * tx)]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        for (const sx of [-1, 1]) {
          const aR = [
            [[sx * 0.920, 1.155, 1.03], [sx * 0.990, 1.155, 1.01], [sx * 0.990, 1.155, 0.88]],
            [[sx * 0.885, mRoofY, 0.83], [sx * 0.952, mRoofY, 0.81], [sx * 0.952, mRoofY, 0.69]]
          ];
          chassis.add(this._buildSmoothLoft(aR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(aR, matInteriorDk, sx < 0, 1.0, false));

          const cantR = [
            [[sx * 0.940, mRoofY + 0.008,  0.82], [sx * 0.958, mRoofY - 0.055,  0.82]],
            [[sx * 0.940, mRoofY + 0.008, -2.38], [sx * 0.958, mRoofY - 0.055, -2.38]]
          ];
          chassis.add(this._buildSmoothLoft(cantR, matPaint, sx > 0, 1.0, true));

          const bR = [
            [[sx * 0.985, 1.155,  0.04], [sx * 0.985, 1.155, -0.10]],
            [[sx * 0.952, mRoofY, 0.02], [sx * 0.952, mRoofY, -0.12]]
          ];
          chassis.add(this._buildSmoothLoft(bR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(bR, matInteriorDk, sx < 0, 1.0, false));

          const cR = [
            [[sx * 0.985, 1.155, -0.84], [sx * 0.985, 1.155, -1.10]],
            [[sx * 0.952, mRoofY, -0.78], [sx * 0.952, mRoofY, -0.96]]
          ];
          chassis.add(this._buildSmoothLoft(cR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(cR, matInteriorDk, sx < 0, 1.0, false));

          const dR = [
            [[sx * 0.985, 1.155, -2.26], [sx * 0.985, 1.155, -2.44], [sx * 0.64, 1.155, -2.45]],
            [[sx * 0.950, mRoofY, -2.20], [sx * 0.950, mRoofY, -2.38], [sx * 0.62, mRoofY, -2.39]]
          ];
          chassis.add(this._buildSmoothLoft(dR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(dR, matInteriorDk, sx < 0, 1.0, false));

          const wSill = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.040, 3.30), matJetBlack);
          wSill.position.set(sx * 0.978, 1.168, -0.68); chassis.add(wSill);

          const fgR = [
            [[sx * 0.980, 1.150,  0.90], [sx * 0.948, mRoofY - 0.03,  0.71]],
            [[sx * 0.980, 1.150,  0.02], [sx * 0.948, mRoofY - 0.03,  0.00]]
          ];
          chassis.add(this._buildSmoothLoft(fgR, matMegaGlass, sx < 0, 1.0, false));
          const rgR = [
            [[sx * 0.980, 1.150, -0.08], [sx * 0.948, mRoofY - 0.03, -0.10]],
            [[sx * 0.980, 1.150, -0.86], [sx * 0.948, mRoofY - 0.03, -0.80]]
          ];
          chassis.add(this._buildSmoothLoft(rgR, matMegaGlass, sx < 0, 1.0, false));
          const cgR = [
            [[sx * 0.980, 1.150, -1.08], [sx * 0.948, mRoofY - 0.03, -0.94]],
            [[sx * 0.980, 1.150, -2.28], [sx * 0.948, mRoofY - 0.03, -2.22]]
          ];
          chassis.add(this._buildSmoothLoft(cgR, matCargoGlass, sx < 0, 1.0, false));

          const dc = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.86, 2.26), matInteriorDk);
          dc.position.set(sx * 0.96, 0.74, 0.04); chassis.add(dc);
          const cargoUp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 1.38), matInteriorDk);
          cargoUp.position.set(sx * 0.92, 1.05, -1.68); chassis.add(cargoUp);
          const cargoTub = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 1.24), matInteriorDk);
          cargoTub.position.set(sx * 0.72, 0.74, -1.64); chassis.add(cargoTub);
        }

        const rHeader = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.095, 0.06), matPaint);
        rHeader.position.set(0, mRoofY - 0.035, -2.385); chassis.add(rHeader);
        const rWinRim = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.56, 0.036), matJetBlack);
        rWinRim.position.set(0, 1.445, -2.422); rWinRim.rotation.x = 0.09; chassis.add(rWinRim);
        const rWinGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.50), matCargoGlass);
        rWinGlass.rotation.y = Math.PI; rWinGlass.rotation.x = -0.09;
        rWinGlass.position.set(0, 1.445, -2.438); chassis.add(rWinGlass);
        const rWiper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.020, 0.018), matJetBlack);
        rWiper.position.set(-0.08, 1.245, -2.448); rWiper.rotation.z = 0.08; chassis.add(rWiper);
        const rUndArm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.14), matJetBlack);
        rUndArm.position.set(0.42, 1.65, -2.48); chassis.add(rUndArm);
        const rUndMir = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.085, 0.035), matMatteBlk);
        rUndMir.position.set(0.38, 1.59, -2.53); rUndMir.rotation.x = 0.35; chassis.add(rUndMir);

        const rkY = mRoofY + 0.105;
        for (const sx of [-0.76, 0.76]) {
          const rkRail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.095, 1.92), matAlumRack);
          rkRail.position.set(sx, rkY, -1.24); rkRail.castShadow = true; chassis.add(rkRail);
          for (const rz of [-0.42, -1.24, -2.04]) {
            const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.065), matJetBlack);
            clamp.position.set(sx * 1.06, rkY - 0.055, rz); chassis.add(clamp);
          }
        }
        for (const rz of [-0.30, -0.78, -1.24, -1.70, -2.18]) {
          const cross = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.045, 0.045), matAlumRack);
          cross.position.set(0, rkY - 0.02, rz); chassis.add(cross);
        }
        for (const sx of [-0.68, 0.68]) {
          const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.055, 14), matPaint);
          bBase.position.set(sx, mRoofY + 0.038, 0.62); chassis.add(bBase);
          const bDome = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.095, 14), matBeacon);
          bDome.position.set(sx, mRoofY + 0.110, 0.62); chassis.add(bDome);
        }
        const antMast = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.78, 8), matMatteBlk);
        antMast.position.set(0.32, rkY + 0.42, -1.05); chassis.add(antMast);
        const antWhip = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 1.05, 6), matJetBlack);
        antWhip.position.set(-0.36, rkY + 0.55, -1.65); chassis.add(antWhip);
      }

      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.86, 0.08), matInteriorDk); fw.position.set(0, 0.74, 1.00); chassis.add(fw);
      const rearInWall = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.76, 0.06), matInteriorDk); rearInWall.position.set(0, 0.78, -2.38); chassis.add(rearInWall);
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.08, 4.66), matMatteBlk); floorSpine.position.set(0, 0.34, 0.02); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.08, 2.24), matMatteBlk); floorMid.position.set(0, 0.34, 0.05); chassis.add(floorMid);
      const centerTunnel = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 2.15), matInteriorDk); centerTunnel.position.set(0, 0.54, -0.05); chassis.add(centerTunnel);
      const row2Base = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.14, 0.48), matSeatUtil); row2Base.position.set(0, 0.72, -0.68); chassis.add(row2Base);
      const row2Back = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.50, 0.12), matSeatUtil); row2Back.position.set(0, 1.02, -0.90); row2Back.rotation.x = -0.14; chassis.add(row2Back);

      // 6. MEGA CRUISER REAR: STEEL BUMPER w/ INSET 3-ZONE LAMPS & SWING-OUT 37" RIGHT-REAR SPARE!
      {
        const rBump = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.195, 0.22), matSteelBump);
        rBump.position.set(0, 0.545, -2.475); rBump.castShadow = true; chassis.add(rBump);
        const pintle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.08), matJetBlack);
        pintle.position.set(0, 0.52, -2.59); chassis.add(pintle);

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.74, 0.545, -2.578);
          tlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.105, 0.032), matJetBlack));
          const ambL = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.082, 0.036), matAmber);
          ambL.position.set(sx * 0.115, 0, -0.004); tlGrp.add(ambL);
          const redL = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.082, 0.036), tMat);
          redL.position.set(sx * -0.010, 0, -0.004); tlGrp.add(redL);
          const revL = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.082, 0.036), matReverse);
          revL.position.set(sx * -0.125, 0, -0.004); tlGrp.add(revL);
          chassis.add(tlGrp);
        }

        const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.175, 0.014), matJetBlack);
        pFrame.position.set(0.24, 0.855, -2.464); chassis.add(pFrame);

        const carrierArm = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.065, 0.12), matSteelBump);
        carrierArm.position.set(-0.74, 0.68, -2.54); chassis.add(carrierArm);
        const carrierPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.08), matSteelBump);
        carrierPost.position.set(-0.56, 0.90, -2.55); chassis.add(carrierPost);

        const spGrp = new THREE.Group();
        spGrp.position.set(-0.56, 1.08, -2.62);
        const spTire = new THREE.Mesh(new THREE.CylinderGeometry(0.455, 0.455, 0.305, 24), matMatteBlk);
        spTire.rotation.x = Math.PI / 2; spTire.castShadow = true; spGrp.add(spTire);
        const spDish = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.315, 20), matPaint);
        spDish.rotation.x = Math.PI / 2; spGrp.add(spDish);
        const spHub = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.335, 14), matJetBlack);
        spHub.rotation.x = Math.PI / 2; spGrp.add(spHub);
        for (let li = 0; li < 6; li++) {
          const ang = (li * Math.PI * 2) / 6;
          const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 6), matBrightChrome);
          lug.rotation.x = Math.PI / 2; lug.position.set(Math.cos(ang) * 0.15, Math.sin(ang) * 0.15, -0.158); spGrp.add(lug);
        }
        chassis.add(spGrp);
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.34, 0.96);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("mega_cruiser", { arch: "military", style: "military_apc",   rhd: true,  beltY: 1.14, roofY: 1.76, seatZ:  0.18, yFloor: 0.66, cabW: 1.82, windZ: 0.90, windY: 1.44, windTilt: -0.24, dashDrop: 0.055, dashBack: 0.04, splitWind: false });
