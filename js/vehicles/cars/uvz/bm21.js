// Auto-modularized vehicle builder: bm21 (BM-21 "Grad" 6x6 Katyusha MLRS)
KK.VehicleBuilder.registerCar("bm21", function(ctx) {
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
      // BM-21 "GRAD" (URAL-4320 6x6 122mm MLRS) — 1:1 ACCURATE REDESIGN!
      // Long-Nose Ural-4320 Cab, 8-Slot Vertical Radiator Grille, Beveled
      // Fender-Cheek Headlights, Heavy Steel Bumper w/ Lower Radiator Cage,
      // Right-Side Mushroom Air Filter, Split Windshield w/ 3 Amber Roof Lamps,
      // Behind-Cab Spare Tire Cradle, Side Fuel Tanks & Stowage Boxes, True
      // Top-Arc Tandem Rear Fenders (no reversed/flipped arch!), Rotating/
      // Elevating 40-Tube (4x10) 122mm Launch Rack & Rear Aiming Handwheels!
      // ======================================================================
      plateText = "BM-21"; roundHL = true; hlY = 1.38; hlZ = 3.48; hlSpread = 0.88;

      matPaint.roughness = 0.76;
      matPaint.metalness = 0.14;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matArmorDk    = new THREE.MeshStandardMaterial({ color: 0x252e20, roughness: 0.86, metalness: 0.24 });
      const matTube       = new THREE.MeshStandardMaterial({ color: 0x323a2d, roughness: 0.62, metalness: 0.56 });
      const matSteel      = new THREE.MeshStandardMaterial({ color: 0x22262a, roughness: 0.56, metalness: 0.66 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x16191c, roughness: 0.90, metalness: 0.08 });
      const matBore       = new THREE.MeshBasicMaterial({ color: 0x0a0c0e });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x1c201a, roughness: 0.92, metalness: 0.06, side: THREE.DoubleSide });
      const matAmberMil   = new THREE.MeshStandardMaterial({ color: 0xe6720a, emissive: 0x5c2400, roughness: 0.24, metalness: 0.12 });
      const matRedExt     = new THREE.MeshStandardMaterial({ color: 0xb8221e, roughness: 0.42, metalness: 0.22 });
      const matChromeRing = new THREE.MeshStandardMaterial({ color: 0xd0d8e0, roughness: 0.22, metalness: 0.78 });
      const matCabGlass   = new THREE.MeshStandardMaterial({
        color: 0x356478, emissive: 0x05141c, emissiveIntensity: 0.18,
        roughness: 0.08, metalness: 0.56,
        transparent: true, opacity: 0.40, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matArmorDk, matTube, matSteel, matMatteBlk, matInteriorDk
      ];

      // True concentric top-arc fender helper (theta = 0 at +Y top crown, +Z forward, -Z rear)
      const buildTopArcFender = (cx, cy, cz, innerR, thickness, width, thetaStart, thetaEnd, segs, mat) => {
        const rings = [];
        const outerR = innerR + thickness;
        const xL = cx - width * 0.5, xR = cx + width * 0.5;
        for (let i = 0; i <= segs; i++) {
          const t = i / segs;
          const th = thetaStart + (thetaEnd - thetaStart) * t;
          const sy = Math.cos(th);
          const sz = Math.sin(th);
          const yIn = cy + innerR * sy, zIn = cz + innerR * sz;
          const yOut = cy + outerR * sy, zOut = cz + outerR * sz;
          rings.push([
            [xL, yIn,  zIn],
            [xL, yOut, zOut],
            [xR, yOut, zOut],
            [xR, yIn,  zIn],
            [xL, yIn,  zIn]
          ]);
        }
        return this._buildSmoothLoft(rings, mat, false, 1.0, true);
      };

      // 1. HEAVY URAL-4320 STEEL LADDER FRAME, FRONT BUMPER & LOWER RADIATOR BRUSH GUARD!
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.30, 7.10), matSteel);
      frame.position.set(0, 0.96, 0.0); frame.castShadow = true; chassis.add(frame);

      const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.30, 0.28), matSteel);
      bumper.position.set(0, 1.08, 3.64); bumper.castShadow = true; chassis.add(bumper);
      const guardBar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.04, 0.05), matSteel);
      guardBar.position.set(0, 0.72, 3.56); chassis.add(guardBar);
      for (let gi = -4; gi <= 4; gi++) {
        const gPost = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.28, 0.03), matSteel);
        gPost.position.set(gi * 0.13, 0.86, 3.56); chassis.add(gPost);
      }

      // 2. LONG-NOSE URAL-4320 ENGINE HOOD, 8-SLOT VERTICAL GRILLE & SWEPT FRONT FENDERS!
      const noseMain = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.78, 1.36), matPaint);
      noseMain.position.set(0, 1.54, 2.84); noseMain.castShadow = true; noseMain.receiveShadow = true; chassis.add(noseMain);
      const hoodCrown = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.12, 1.32), matPaint);
      hoodCrown.position.set(0, 1.96, 2.82); hoodCrown.rotation.x = 0.05; hoodCrown.castShadow = true; chassis.add(hoodCrown);

      const grBg = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.56, 0.06), matMatteBlk);
      grBg.position.set(0, 1.54, 3.52); chassis.add(grBg);
      for (let gi = -3; gi <= 3; gi++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.54, 0.085), matPaint);
        bar.position.set(gi * 0.145, 1.54, 3.535); chassis.add(bar);
      }

      for (const sx of [-1, 1]) {
        const sideHL = (sx < 0) ? matHeadlightL : matHeadlightR;
        const fTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 1.32), matPaint);
        fTop.position.set(sx * 0.92, 1.56, 2.74); fTop.castShadow = true; chassis.add(fTop);
        const fDrop = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.78), matPaint);
        fDrop.position.set(sx * 0.92, 1.24, 1.90); fDrop.rotation.x = -0.92; chassis.add(fDrop);
        const fStep = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.42), matSteel);
        fStep.position.set(sx * 0.96, 0.88, 1.52); chassis.add(fStep);

        const hlBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.30, 0.24), matPaint);
        hlBox.position.set(sx * 0.88, 1.38, 3.36); hlBox.castShadow = true; chassis.add(hlBox);
        const hlRim = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.015, 8, 18), matChromeRing);
        hlRim.position.set(sx * 0.88, 1.36, 3.485); chassis.add(hlRim);
        const hlBulb = new THREE.Mesh(new THREE.SphereGeometry(0.086, 12, 10), sideHL);
        hlBulb.scale.set(1, 1, 0.42); hlBulb.position.set(sx * 0.88, 1.36, 3.478); chassis.add(hlBulb);
        const mBulb = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 10), matAmberMil);
        mBulb.rotation.x = Math.PI / 2; mBulb.position.set(sx * 1.02, 1.46, 3.485); chassis.add(mBulb);

        for (let li = 0; li < 7; li++) {
          const luv = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.05), matMatteBlk);
          luv.position.set(sx * 0.665, 1.72, 2.34 + li * 0.12); chassis.add(luv);
        }
      }
      const airBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.26, 12), matMatteBlk);
      airBody.position.set(-0.92, 1.72, 3.16); chassis.add(airBody);
      const airCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.06, 12), matMatteBlk);
      airCap.position.set(-0.92, 1.88, 3.16); chassis.add(airCap);
      const fireExt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 10), matRedExt);
      fireExt.position.set(0.98, 1.74, 2.08); chassis.add(fireExt);

      // 3. URAL-4320 CAB (z = 0.86 .. 2.20, y = 1.12 .. 2.58, w = 2.04m)
      const cabHW = 1.02;
      const cabLower = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 2, 0.78, 1.34), matPaint);
      cabLower.position.set(0, 1.51, 1.53); cabLower.castShadow = true; chassis.add(cabLower);
      const cabBack = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 2, 0.72, 0.12), matPaint);
      cabBack.position.set(0, 2.22, 0.92); cabBack.castShadow = true; chassis.add(cabBack);
      const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 1.96, 0.10, 1.24), matPaint);
      cabRoof.position.set(0, 2.58, 1.48); cabRoof.castShadow = true; chassis.add(cabRoof);
      for (const rx of [-0.24, 0, 0.24]) {
        const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.045, 10), matAmberMil);
        cl.position.set(rx, 2.65, 2.04); chassis.add(cl);
      }

      const wsR = [
        [[-cabHW + 0.08, 1.90, 2.18], [cabHW - 0.08, 1.90, 2.18]],
        [[-cabHW + 0.08, 2.54, 2.04], [cabHW - 0.08, 2.54, 2.04]]
      ];
      chassis.add(this._buildSmoothLoft(wsR, matCabGlass, true, 1.0, false));
      const wsMid = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.06), matPaint);
      wsMid.position.set(0, 2.22, 2.11); wsMid.rotation.x = -0.22; chassis.add(wsMid);
      for (const sx of [-1, 1]) {
        const aP = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.09), matPaint);
        aP.position.set(sx * (cabHW - 0.03), 2.22, 2.11); aP.rotation.x = -0.22; chassis.add(aP);
        const bP = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.18), matPaint);
        bP.position.set(sx * (cabHW - 0.03), 2.22, 1.02); chassis.add(bP);
        const sWin = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.56), matCabGlass);
        sWin.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        sWin.position.set(sx * (cabHW - 0.02), 2.22, 1.58); chassis.add(sWin);
        for (const my of [2.42, 1.98]) {
          const mArm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.30, 6), matSteel);
          mArm.rotation.z = Math.PI / 2; mArm.position.set(sx * (cabHW + 0.14), my, 2.02); chassis.add(mArm);
        }
        const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.05), matMatteBlk);
        mHead.position.set(sx * (cabHW + 0.28), 2.20, 2.00); chassis.add(mHead);
      }

      // 4. BEHIND-CAB SPARE TIRE CRADLE, FUEL TANKS, STOWAGE BOXES & TRUE TOP-ARC TANDEM REAR FENDERS!
      const spareCradle = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.10, 0.38), matArmorDk);
      spareCradle.position.set(0.0, 1.72, 0.52); chassis.add(spareCradle);
      const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.34, 16), matTire);
      spare.rotation.x = Math.PI / 2; spare.position.set(0.0, 1.98, 0.52); spare.castShadow = true; chassis.add(spare);
      const spareRim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.36, 12), matArmorDk);
      spareRim.rotation.x = Math.PI / 2; spareRim.position.set(0.0, 1.98, 0.52); chassis.add(spareRim);

      // Tandem rear wheel Z coordinates from spec.wheels if present (default Ural-4320 tandem -1.55 and -2.75)
      const rearWheels = (spec.wheels || []).filter((wItem) => wItem.z < 0.2);
      const rAxle1Z = rearWheels.length >= 2 ? rearWheels[0].z : -1.55;
      const rAxle2Z = rearWheels.length >= 2 ? rearWheels[rearWheels.length - 1].z : -2.75;
      const rAxleY  = rearWheels.length > 0 && rearWheels[0].y !== undefined ? rearWheels[0].y : 0.62;
      const rWheelR = rearWheels.length > 0 && rearWheels[0].radius ? rearWheels[0].radius : 0.62;
      const rArchR  = rWheelR + 0.10;

      for (const sx of [-1, 1]) {
        const ft = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 1.12), matMatteBlk);
        ft.position.set(sx * 0.92, 0.98, 0.28); ft.castShadow = true; chassis.add(ft);
        const sBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.26, 0.92), matPaint);
        sBox.position.set(sx * 0.92, 1.36, -0.32); chassis.add(sBox);

        // True top-arc curved tandem rear fenders over both rear axles (no reversed arch!)
        const fnd1 = buildTopArcFender(sx * 0.96, rAxleY, rAxle1Z, rArchR, 0.045, 0.58, -0.95, 0.95, 16, matPaint);
        chassis.add(fnd1);
        const fnd2 = buildTopArcFender(sx * 0.96, rAxleY, rAxle2Z, rArchR, 0.045, 0.58, -0.95, 0.95, 16, matPaint);
        chassis.add(fnd2);
        const fndBridge = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.045, Math.abs(rAxle1Z - rAxle2Z)), matPaint);
        fndBridge.position.set(sx * 0.96, rAxleY + rArchR + 0.022, (rAxle1Z + rAxle2Z) * 0.5);
        fndBridge.castShadow = true;
        chassis.add(fndBridge);

        // Rear mudflap hanging cleanly at rear of second axle
        const flapZ = rAxle2Z - rArchR * Math.sin(0.95);
        const flapY = rAxleY + rArchR * Math.cos(0.95);
        const rMud = new THREE.Mesh(new THREE.BoxGeometry(0.54, Math.max(0.28, flapY - 0.52), 0.035), matMatteBlk);
        rMud.position.set(sx * 0.96, (flapY + 0.52) * 0.5, flapZ - 0.02);
        chassis.add(rMud);

        const tMat = sx < 0 ? matTaillightL : matTaillightR;
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.05), tMat);
        tl.position.set(sx * 0.88, 1.06, -3.56); chassis.add(tl);
      }
      const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.20, 3.86), matArmorDk);
      rearDeck.position.set(0, 1.24, -1.62); rearDeck.castShadow = true; chassis.add(rearDeck);
      const rCross = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.24, 0.18), matSteel);
      rCross.position.set(0, 0.96, -3.54); chassis.add(rCross);
      const rPintle = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.024, 6, 12), matSteel);
      rPintle.rotation.y = Math.PI / 2; rPintle.position.set(0, 0.96, -3.66); chassis.add(rPintle);

      // 5. ROTATING & ELEVATING 40-TUBE (4x10) 122mm 9P132 "GRAD" ROCKET LAUNCHER POD!
      gradTurretPivot = new THREE.Group();
      gradTurretPivot.position.set(0, 1.38, -2.05);
      chassis.add(gradTurretPivot);

      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.88, 0.32, 16), matArmorDk);
      pedestal.position.y = 0.16; gradTurretPivot.add(pedestal);
      const gearHouse = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.46, 1.62), matPaint);
      gearHouse.position.set(0, 0.48, 0.08); gearHouse.castShadow = true; gradTurretPivot.add(gearHouse);
      for (const sx of [-0.94, 0.94]) {
        const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.64), matSteel);
        cradle.position.set(sx, 0.72, -0.34); gradTurretPivot.add(cradle);
      }

      const aimArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.96), matSteel);
      aimArm.position.set(0.86, 0.46, -1.16); gradTurretPivot.add(aimArm);
      const handWheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 6, 12), matMatteBlk);
      handWheel.rotation.y = Math.PI / 2; handWheel.position.set(0.98, 0.34, -1.42); gradTurretPivot.add(handWheel);

      gradPodPitch = new THREE.Group();
      gradPodPitch.position.set(0, 0.94, -0.34);
      gradTurretPivot.add(gradPodPitch);

      for (const sx of [-0.95, 0.95]) {
        const sPlate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.80, 2.38), matPaint);
        sPlate.position.set(sx, 0.24, 0.46); sPlate.castShadow = true; gradPodPitch.add(sPlate);
        for (const ry of [0.02, 0.22, 0.42]) {
          const band = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.045, 2.36), matArmorDk);
          band.position.set(sx, ry, 0.46); gradPodPitch.add(band);
        }
      }
      const rackBase = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.10, 2.42), matArmorDk);
      rackBase.position.set(0, -0.18, 0.46); gradPodPitch.add(rackBase);

      const tubeGeo = new THREE.CylinderGeometry(0.072, 0.072, 3.16, 8);
      tubeGeo.rotateX(Math.PI / 2);
      const boreGeo = new THREE.CircleGeometry(0.056, 8);
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 10; col++) {
          const tx = -0.81 + col * 0.18;
          const ty = -0.04 + row * 0.18;
          const tube = new THREE.Mesh(tubeGeo, matTube);
          tube.position.set(tx, ty, 0.54);
          gradPodPitch.add(tube);
          const fBore = new THREE.Mesh(boreGeo, matBore);
          fBore.position.set(tx, ty, 2.125); gradPodPitch.add(fBore);
          const rBore = new THREE.Mesh(boreGeo, matBore);
          rBore.rotation.y = Math.PI; rBore.position.set(tx, ty, -1.045); gradPodPitch.add(rBore);
        }
      }

      gradFlashMesh = new THREE.Mesh(
        new THREE.ConeGeometry(1.05, 3.4, 9),
        new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.90 })
      );
      gradFlashMesh.rotation.x = -Math.PI / 2;
      gradFlashMesh.position.set(0, 0.22, -2.85);
      gradFlashMesh.visible = false;
      gradPodPitch.add(gradFlashMesh);

      hoodPivot.position.set(0, 1.94, 2.20);
      const hPanel = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 1.24), matPaint);
      hPanel.position.set(0, 0.02, 0.62); hoodPivot.add(hPanel);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("bm21", { arch: "soviet",   style: "ancient_soviet", rhd: false, beltY: 1.90, roofY: 2.52, seatZ:  1.50, yFloor: 1.32, cabW: 1.88, windZ: 2.02, windY: 2.22, windTilt: -0.18, dashDrop: 0.04, dashBack: 0.12 });
