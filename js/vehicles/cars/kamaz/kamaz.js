// Auto-modularized vehicle builder: kamaz (Kamstroy K-4310 6x6 Heavy Truck)
KK.VehicleBuilder.registerCar("kamaz", function(ctx) {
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
      // KAMAZ-4310 6x6 MILITARY CARGO TRUCK — 1:1 ACCURATE REDESIGN!
      // Iconic Forward-Control Cab-Over w/ 3-Slat Lower Grille, Round Recessed
      // Headlights, Upper Vertical Vent Louvres, Split Flat Windshield, Corner
      // Fluted Air Deflectors, Heavy Steel Bumper w/ Amber Turn Lamps & Hanging
      // Stirrup Steps, Black Arch Fenders, Behind-Cab Spare & Mushroom Snorkel,
      // Chassis Fuel/Air Tanks, Corrugated Drop-Side Troop Bed, Arched Tarpaulin
      // Bows, Rear Mudflaps, Horizontal Military Taillights & Heavy Tow Pintle!
      // ======================================================================
      plateText = "KMS-4310"; roundHL = true; hlY = 1.24; hlZ = 3.44; hlSpread = 0.86;

      matPaint.roughness = 0.72;
      matPaint.metalness = 0.14;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matArmorDk    = new THREE.MeshStandardMaterial({ color: 0x2a3122, roughness: 0.86, metalness: 0.22 });
      const matSteel      = new THREE.MeshStandardMaterial({ color: 0x222629, roughness: 0.58, metalness: 0.62 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x16191c, roughness: 0.90, metalness: 0.08 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x1c201a, roughness: 0.92, metalness: 0.06, side: THREE.DoubleSide });
      const matWoodBed    = new THREE.MeshStandardMaterial({ color: 0x454e34, roughness: 0.88, metalness: 0.08 });
      const matAmberMil   = new THREE.MeshStandardMaterial({ color: 0xe6720a, emissive: 0x5c2400, roughness: 0.24, metalness: 0.12 });
      const matChromeRing = new THREE.MeshStandardMaterial({ color: 0xd0d8e0, roughness: 0.22, metalness: 0.78 });
      const matCabGlass   = new THREE.MeshStandardMaterial({
        color: 0x356478, emissive: 0x05141c, emissiveIntensity: 0.18,
        roughness: 0.08, metalness: 0.56,
        transparent: true, opacity: 0.40, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matArmorDk, matSteel, matMatteBlk, matWoodBed, matInteriorDk
      ];

      // 1. FORWARD-CONTROL KAMAZ-4310 CAB (z = 1.24 .. 3.40, y = 0.96 .. 2.48, w = 2.38m)
      const cabHW = 1.18;
      // Lower cab tub (y = 0.96 .. 1.66)
      const cabLower = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 2, 0.70, 2.16), matPaint);
      cabLower.position.set(0, 1.31, 2.32); cabLower.castShadow = true; cabLower.receiveShadow = true; chassis.add(cabLower);
      const cabBackWall = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 2, 0.86, 0.12), matPaint);
      cabBackWall.position.set(0, 2.04, 1.30); cabBackWall.castShadow = true; chassis.add(cabBackWall);

      // Slightly domed KamAZ roof cap + 3 iconic amber Soviet roof clearance lights + right-side spotlight!
      const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 1.94, 0.09, 2.02), matPaint);
      cabRoof.position.set(0, 2.46, 2.25); cabRoof.castShadow = true; chassis.add(cabRoof);
      const cabHeadliner = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 1.84, 0.03, 1.92), matInteriorDk);
      cabHeadliner.position.set(0, 2.40, 2.25); chassis.add(cabHeadliner);
      for (const rx of [-0.26, 0, 0.26]) {
        const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.045, 10), matAmberMil);
        cl.position.set(rx, 2.525, 3.16); chassis.add(cl);
      }
      // Roof searchlight mounted on front-right (-X) corner
      const spotBase = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.12, 8), matSteel);
      spotBase.position.set(-1.12, 2.48, 3.12); chassis.add(spotBase);
      const spotLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.09, 12), matMatteBlk);
      spotLamp.rotation.x = Math.PI / 2; spotLamp.position.set(-1.12, 2.56, 3.14); chassis.add(spotLamp);

      // Split 2-Piece Raked KamAZ Windshield (z = 3.38 -> 3.24) + Center Mullion + Twin Wipers
      const wsR = [
        [[-cabHW + 0.10, 1.66, 3.38], [cabHW - 0.10, 1.66, 3.38]],
        [[-cabHW + 0.10, 2.42, 3.24], [cabHW - 0.10, 2.42, 3.24]]
      ];
      chassis.add(this._buildSmoothLoft(wsR, matCabGlass, true, 1.0, false));
      const wsMid = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.78, 0.065), matPaint);
      wsMid.position.set(0, 2.04, 3.31); wsMid.rotation.x = -0.18; chassis.add(wsMid);
      const wsBrow = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 1.98, 0.09, 0.10), matPaint);
      wsBrow.position.set(0, 2.42, 3.25); chassis.add(wsBrow);
      const wsSill = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 2.00, 0.06, 0.08), matMatteBlk);
      wsSill.position.set(0, 1.66, 3.38); chassis.add(wsSill);

      // 2. ICONIC KAMAZ-4310 FRONT FACE: UPPER VENT SLOTS, 3-SLAT GRILLE, ROUND HEADLIGHTS & HEAVY BUMPER!
      {
        // Upper right-offset vertical air-intake louvre row (iconic KamAZ 4310 cab face!)
        for (let vi = 0; vi < 13; vi++) {
          const vSlot = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.11, 0.025), matMatteBlk);
          vSlot.position.set(0.18 + vi * 0.058, 1.54, 3.405); chassis.add(vSlot);
        }
        // Horizontal lower radiator grille recess + 3 wide horizontal painted slats!
        const grBg = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.34, 0.05), matMatteBlk);
        grBg.position.set(0, 1.24, 3.395); chassis.add(grBg);
        for (const gy of [1.14, 1.24, 1.34]) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.048, 0.065), matPaint);
          bar.position.set(0, gy, 3.405); chassis.add(bar);
        }
        const grV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.065), matPaint);
        grV.position.set(0, 1.24, 3.405); chassis.add(grV);

        // Twin Round Recessed Headlights + Iconic Corner Fluted Air-Deflector Cheek Louvres!
        for (const sx of [-1, 1]) {
          const sideHL = (sx < 0) ? matHeadlightL : matHeadlightR;
          const hlBezel = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.016, 10, 20), matChromeRing);
          hlBezel.position.set(sx * 0.86, 1.24, 3.425); chassis.add(hlBezel);
          const hlBulb = new THREE.Mesh(new THREE.SphereGeometry(0.102, 14, 10), sideHL);
          hlBulb.scale.set(1, 1, 0.42); hlBulb.position.set(sx * 0.86, 1.24, 3.418); chassis.add(hlBulb);

          // Fluted corner air-deflector ribs on left & right cab cheeks
          for (let ri = 0; ri < 4; ri++) {
            const rib = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.032, 0.06), matPaint);
            rib.position.set(sx * 1.12, 1.10 + ri * 0.09, 3.37); chassis.add(rib);
          }
        }

        // Heavy-Duty Black Steel Front Bumper w/ Recessed Amber Turn Signals, Tow Hooks & Hanging Stirrup Steps!
        const fBump = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.28, 0.24), matSteel);
        fBump.position.set(0, 0.90, 3.48); fBump.castShadow = true; chassis.add(fBump);
        for (const sx of [-1, 1]) {
          const turnBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.04), matMatteBlk);
          turnBox.position.set(sx * 0.92, 0.90, 3.595); chassis.add(turnBox);
          const turnLens = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 12), matAmberMil);
          turnLens.rotation.x = Math.PI / 2; turnLens.position.set(sx * 0.92, 0.90, 3.612); chassis.add(turnLens);
          const towHook = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.022, 6, 12), matSteel);
          towHook.position.set(sx * 0.52, 0.86, 3.62); chassis.add(towHook);
          // Hanging steel cab-entry stirrup step under front wheel!
          const stirrup = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 6, 12, Math.PI), matSteel);
          stirrup.rotation.set(Math.PI, Math.PI / 2, 0);
          stirrup.position.set(sx * 1.16, 0.72, 2.74); chassis.add(stirrup);
        }
      }

      // 3. CAB PILLARS, SIDE WINDOWS, BLACK WHEEL-ARCH FENDERS, DOOR HANDLES & OUTRIGGER MIRRORS!
      for (const sx of [-1, 1]) {
        const aP = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.80, 0.11), matPaint);
        aP.position.set(sx * (cabHW - 0.04), 2.04, 3.30); aP.rotation.x = -0.18; chassis.add(aP);
        const bP = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.80, 0.14), matPaint);
        bP.position.set(sx * (cabHW - 0.04), 2.04, 1.98); chassis.add(bP);
        const cP = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.80, 0.24), matPaint);
        cP.position.set(sx * (cabHW - 0.04), 2.04, 1.38); chassis.add(cP);

        // Door window + rear sleeper quarter window
        const dGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.64), matCabGlass);
        dGlass.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        dGlass.position.set(sx * (cabHW - 0.02), 2.02, 2.64); chassis.add(dGlass);
        const qGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), matCabGlass);
        qGlass.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        qGlass.position.set(sx * (cabHW - 0.02), 2.02, 1.70); chassis.add(qGlass);

        // Iconic Black Curved Front Wheel-Arch Fender Flare + Amber Side Marker + Chrome Door Handle!
        const fArch = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.085, 8, 18, Math.PI * 0.82), matMatteBlk);
        fArch.rotation.set(0, Math.PI / 2, 0.18);
        fArch.position.set(sx * 1.22, 0.82, 2.34); chassis.add(fArch);
        const sAmb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), matAmberMil);
        sAmb.position.set(sx * (cabHW + 0.015), 1.48, 3.14); chassis.add(sAmb);
        const dHnd = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.042, 0.15), matChromeRing);
        dHnd.position.set(sx * (cabHW + 0.018), 1.50, 2.12); chassis.add(dHnd);

        // Tall Tubular Outrigger Truck Wing Mirrors!
        const mArmTop = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), matSteel);
        mArmTop.rotation.z = Math.PI / 2; mArmTop.position.set(sx * (cabHW + 0.16), 2.26, 3.12); chassis.add(mArmTop);
        const mArmBot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), matSteel);
        mArmBot.rotation.z = Math.PI / 2; mArmBot.position.set(sx * (cabHW + 0.16), 1.78, 3.12); chassis.add(mArmBot);
        const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.055), matMatteBlk);
        mHead.position.set(sx * (cabHW + 0.32), 2.02, 3.10); mHead.castShadow = true; chassis.add(mHead);
      }

      // 4. BEHIND-CAB EQUIPMENT: SPARE TIRE CRADLE, MUSHROOM AIR-INTAKE SNORKEL, FUEL TANKS & AIR BOTTLES!
      const snkPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 1.38, 10), matPaint);
      snkPipe.position.set(0.86, 1.98, 1.08); snkPipe.castShadow = true; chassis.add(snkPipe);
      const snkCap = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.135, 0.085, 14), matPaint);
      snkCap.position.set(0.86, 2.70, 1.08); chassis.add(snkCap);
      const exhPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.060, 1.85, 8), matSteel);
      exhPipe.position.set(-0.98, 1.82, 1.08); chassis.add(exhPipe);

      const spareTire = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.38, 18), matTire);
      spareTire.rotation.x = Math.PI / 2; spareTire.position.set(-0.28, 1.56, 0.94); spareTire.castShadow = true; chassis.add(spareTire);
      const spareRim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.40, 12), matArmorDk);
      spareRim.rotation.x = Math.PI / 2; spareRim.position.set(-0.28, 1.56, 0.94); chassis.add(spareRim);

      // Chassis-mounted rectangular fuel tanks, battery box & stacked compressed-air receiver cylinders!
      for (const sx of [-1, 1]) {
        const fTank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.96), matMatteBlk);
        fTank.position.set(sx * 0.96, 0.86, 0.62); fTank.castShadow = true; chassis.add(fTank);
        for (const ay of [0.76, 0.98]) {
          const airCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.56, 10), matSteel);
          airCyl.rotation.z = Math.PI / 2; airCyl.position.set(sx * 0.96, ay, -0.14); chassis.add(airCyl);
        }
      }

      // 5. CORRUGATED MILITARY DROP-SIDE CARGO BED + ARCHED TARPAULIN BOWS + REAR LIGHTS & PINTLE!
      const bedLen = 4.68;
      const bedZ   = -1.52;
      const bedW   = 2.44;
      const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.18, bedLen), matArmorDk);
      bedFloor.position.set(0, 1.18, bedZ); bedFloor.castShadow = true; bedFloor.receiveShadow = true; chassis.add(bedFloor);

      // Tall Front Cargo Headboard Bulkhead
      const headBoard = new THREE.Mesh(new THREE.BoxGeometry(bedW, 1.24, 0.10), matWoodBed);
      headBoard.position.set(0, 1.84, bedZ + bedLen * 0.5 - 0.05); headBoard.castShadow = true; chassis.add(headBoard);

      // Corrugated Left/Right Drop-Side Walls w/ Vertical Steel Stake Posts & Horizontal Ribs!
      for (const sx of [-1, 1]) {
        const sWall = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.78, bedLen), matWoodBed);
        sWall.position.set(sx * (bedW * 0.5 - 0.05), 1.66, bedZ); sWall.castShadow = true; chassis.add(sWall);
        for (const ry of [1.40, 1.56, 1.72, 1.88]) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.036, bedLen - 0.08), matArmorDk);
          rib.position.set(sx * (bedW * 0.5 - 0.05), ry, bedZ); chassis.add(rib);
        }
        for (const pz of [0.74, -0.38, -1.52, -2.66, -3.78]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.84, 0.085), matArmorDk);
          post.position.set(sx * (bedW * 0.5 - 0.05), 1.66, pz); chassis.add(post);
        }
        // Heavy Rear Tandem Mudflaps + Horizontal Military Taillights!
        const rFlap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.035), matMatteBlk);
        rFlap.position.set(sx * 0.96, 0.88, -3.44); chassis.add(rFlap);
        const tMat = sx < 0 ? matTaillightL : matTaillightR;
        const tlBox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.06), matMatteBlk);
        tlBox.position.set(sx * 0.92, 1.06, -3.86); chassis.add(tlBox);
        const tlRed = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.095, 0.065), tMat);
        tlRed.position.set(sx * 0.86, 1.06, -3.865); chassis.add(tlRed);
        const tlAmb = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.095, 0.065), matAmberMil);
        tlAmb.position.set(sx * 1.03, 1.06, -3.865); chassis.add(tlAmb);
      }

      // Corrugated Rear Drop-Gate
      const backGate = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.78, 0.10), matWoodBed);
      backGate.position.set(0, 1.66, bedZ - bedLen * 0.5 + 0.05); backGate.castShadow = true; chassis.add(backGate);
      for (const ry of [1.40, 1.56, 1.72, 1.88]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(bedW - 0.08, 0.036, 0.125), matArmorDk);
        rib.position.set(0, ry, bedZ - bedLen * 0.5 + 0.05); chassis.add(rib);
      }

      // Iconic Peaked Soviet Military Tarpaulin Canopy Frame Bows + Longitudinal Battens!
      for (const bz of [0.68, -0.42, -1.52, -2.62, -3.72]) {
        const bowCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.17, 2.04, bz),
          new THREE.Vector3(-1.17, 2.48, bz),
          new THREE.Vector3(-0.72, 2.72, bz),
          new THREE.Vector3( 0.00, 2.86, bz),
          new THREE.Vector3( 0.72, 2.72, bz),
          new THREE.Vector3( 1.17, 2.48, bz),
          new THREE.Vector3( 1.17, 2.04, bz)
        ]);
        const bowMesh = new THREE.Mesh(new THREE.TubeGeometry(bowCurve, 14, 0.026, 6, false), matArmorDk);
        chassis.add(bowMesh);
      }
      for (const [bx, by] of [[-1.17, 2.48], [0, 2.86], [1.17, 2.48]]) {
        const batten = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 4.44), matArmorDk);
        batten.position.set(bx, by, -1.52); chassis.add(batten);
      }

      // Heavy Rear Crossmember & Tow Pintle
      const rCross = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.22, 0.16), matSteel);
      rCross.position.set(0, 0.90, -3.82); chassis.add(rCross);
      const rPintle = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.024, 6, 12), matSteel);
      rPintle.rotation.y = Math.PI / 2; rPintle.position.set(0, 0.90, -3.94); chassis.add(rPintle);

      hoodPivot.position.set(0, 1.48, 3.42);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.48, 0.08), matPaint);
      panel.position.set(0, -0.24, 0.05); hoodPivot.add(panel);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("kamaz", { arch: "soviet",   style: "ancient_soviet", rhd: false, beltY: 1.56, roofY: 2.48, seatZ:  2.25, yFloor: 1.32, cabW: 2.18, windZ: 3.35, windY: 1.96, windTilt: -0.14, splitWind: true });
