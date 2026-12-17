// Auto-modularized vehicle builder: maz537 (Beloruss M-537 8x8 Heavy Tractor)
KK.VehicleBuilder.registerCar("maz537", function(ctx) {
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
      // MAZ-537A / MAZ-537G 8x8 SOVIET HEAVY BALLAST TRACTOR — 1:1 REDESIGN!
      // Wide Flat-Faced 4-Man Forward Cab, Split 2-Piece Windshields, Center
      // Roof Searchlight & 3 Clearance Lamps, Protruding Round Headlight Pods
      // w/ Outer Amber Indicators, Heavy Striped Front Bumper w/ Tow Cable &
      // Stirrup Steps, Colossal 38.8L D12A V12 Engine Bay w/ Vertical Louvres,
      // Roof Cooling Flaps & Red Fire Extinguisher, Side Access Ladders,
      // Ribbed Steel Ballast Cargo Bed, Forged Rear Tow Hook & Heavy Mudflaps!
      // ======================================================================
      plateText = "BMZ-537"; roundHL = true; hlY = 1.62; hlZ = 4.44; hlSpread = 0.94;

      matPaint.roughness = 0.74;
      matPaint.metalness = 0.14;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matArmorDk    = new THREE.MeshStandardMaterial({ color: 0x242e22, roughness: 0.86, metalness: 0.22 });
      const matSteel      = new THREE.MeshStandardMaterial({ color: 0x22262a, roughness: 0.56, metalness: 0.66 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x16191c, roughness: 0.92, metalness: 0.08 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x1a2018, roughness: 0.92, metalness: 0.06, side: THREE.DoubleSide });
      const matAmberMil   = new THREE.MeshStandardMaterial({ color: 0xe6720a, emissive: 0x5c2400, roughness: 0.24, metalness: 0.12 });
      const matRedExt     = new THREE.MeshStandardMaterial({ color: 0xb8221e, roughness: 0.42, metalness: 0.22 });
      const matCable      = new THREE.MeshStandardMaterial({ color: 0x6a7076, roughness: 0.55, metalness: 0.68 });
      const matChromeRing = new THREE.MeshStandardMaterial({ color: 0xd0d8e0, roughness: 0.22, metalness: 0.78 });
      const matCabGlass   = new THREE.MeshStandardMaterial({
        color: 0x356478, emissive: 0x05141c, emissiveIntensity: 0.18,
        roughness: 0.08, metalness: 0.56,
        transparent: true, opacity: 0.40, depthWrite: false, side: THREE.DoubleSide
      });

      // Procedural Yellow-and-Black Hazard-Striped Heavy Steel Front Bumper Texture!
      const bCv = document.createElement("canvas");
      bCv.width = 512; bCv.height = 64;
      const bCtx = bCv.getContext("2d");
      bCtx.fillStyle = "#1a1d20"; bCtx.fillRect(0, 0, 512, 64);
      bCtx.fillStyle = "#e8b414";
      for (let bx = 12; bx < 168; bx += 34) bCtx.fillRect(bx, 0, 17, 64);
      for (let bx = 344; bx < 500; bx += 34) bCtx.fillRect(bx, 0, 17, 64);
      const matHazardBump = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(bCv), roughness: 0.62, metalness: 0.45
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matArmorDk, matSteel, matMatteBlk, matHazardBump, matInteriorDk
      ];

      // 1. WIDE FLAT-FACED MAZ-537 4-MAN FORWARD CAB (z = 2.02 .. 4.40, y = 1.18 .. 2.78, w = 2.74m)
      const cabHW = 1.36;
      const cabLower = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 2, 0.86, 2.38), matPaint);
      cabLower.position.set(0, 1.61, 3.21); cabLower.castShadow = true; cabLower.receiveShadow = true; chassis.add(cabLower);
      const cabRear = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 2, 0.78, 0.14), matPaint);
      cabRear.position.set(0, 2.40, 2.09); cabRear.castShadow = true; chassis.add(cabRear);
      const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 1.96, 0.10, 2.32), matPaint);
      cabRoof.position.set(0, 2.76, 3.19); cabRoof.castShadow = true; chassis.add(cabRoof);
      const cabHeadliner = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 1.88, 0.03, 2.22), matInteriorDk);
      cabHeadliner.position.set(0, 2.70, 3.19); chassis.add(cabHeadliner);

      // Iconic Center Roof Searchlight + 3 Amber Soviet Clearance Lamps + Roof Grab Handles!
      for (const rx of [-0.28, 0, 0.28]) {
        const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.045, 10), matAmberMil);
        cl.position.set(rx, 2.83, 4.28); chassis.add(cl);
      }
      const spotStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.030, 0.12, 8), matSteel);
      spotStem.position.set(0.06, 2.84, 4.12); chassis.add(spotStem);
      const spotHead = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.095, 14), matSteel);
      spotHead.rotation.x = Math.PI / 2; spotHead.position.set(0.06, 2.94, 4.14); chassis.add(spotHead);
      const spotLens = new THREE.Mesh(new THREE.CircleGeometry(0.082, 14), matHeadlightL);
      spotLens.position.set(0.06, 2.94, 4.19); chassis.add(spotLens);

      // Split 2-Piece Flat Armored Windshield (z = 4.40) + Center Mullion + Twin Wipers
      for (const sx of [-0.64, 0.64]) {
        const wp = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.66), matCabGlass);
        wp.position.set(sx, 2.38, 4.39); chassis.add(wp);
        const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.05), matMatteBlk);
        wFrame.position.set(sx, 2.04, 4.40); chassis.add(wFrame);
        const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.02, 0.02), matMatteBlk);
        wiper.position.set(sx, 2.48, 4.415); wiper.rotation.z = 0.62; chassis.add(wiper);
      }
      const wsMid = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.76, 0.10), matPaint);
      wsMid.position.set(0, 2.38, 4.36); chassis.add(wsMid);
      const wsTopBar = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 2.0, 0.09, 0.12), matPaint);
      wsTopBar.position.set(0, 2.74, 4.35); chassis.add(wsTopBar);

      // 2. ICONIC MAZ-537 FRONT FACE: PROTRUDING ROUND HEADLIGHT PODS, OUTER AMBER INDICATORS,
      //    HEAVY HAZARD-STRIPED FRONT BUMPER, DRAPED TOW CABLE, CLEVIS & HANGING STIRRUP STEPS!
      {
        for (const sx of [-1, 1]) {
          const sideHL = (sx < 0) ? matHeadlightL : matHeadlightR;
          // Raised cylindrical painted headlight bucket + chrome rim + sealed beam
          const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.175, 0.10, 18), matPaint);
          pod.rotation.x = Math.PI / 2; pod.position.set(sx * 0.94, 1.62, 4.42); chassis.add(pod);
          const rim = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.018, 10, 18), matChromeRing);
          rim.position.set(sx * 0.94, 1.62, 4.47); chassis.add(rim);
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.102, 14, 10), sideHL);
          bulb.scale.set(1, 1, 0.40); bulb.position.set(sx * 0.94, 1.62, 4.462); chassis.add(bulb);
          // Outer amber bullet turn-signal lamp right beside headlight pod
          const ambPod = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.06, 12), matAmberMil);
          ambPod.rotation.x = Math.PI / 2; ambPod.position.set(sx * 1.19, 1.66, 4.42); chassis.add(ambPod);
        }

        // Heavy Steel Front Bumper w/ Hazard Stripes + Center Winch Clevis + Draped Steel Tow Cable!
        const megaBump = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.36, 0.28), matHazardBump);
        megaBump.position.set(0, 1.12, 4.54); megaBump.castShadow = true; chassis.add(megaBump);
        const clevis = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.16), matSteel);
        clevis.position.set(0, 1.06, 4.66); chassis.add(clevis);
        const fTowCable = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.12, 1.24, 4.68),
          new THREE.Vector3(-0.55, 0.92, 4.72),
          new THREE.Vector3( 0.00, 0.88, 4.73),
          new THREE.Vector3( 0.55, 0.92, 4.72),
          new THREE.Vector3( 1.12, 1.24, 4.68)
        ]);
        chassis.add(new THREE.Mesh(new THREE.TubeGeometry(fTowCable, 18, 0.024, 6, false), matCable));

        for (const sx of [-1, 1]) {
          // Under-bumper hanging steel stirrup steps + auxiliary fog lamps!
          const stirrup = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 6, 12, Math.PI), matSteel);
          stirrup.rotation.set(Math.PI, 0, 0);
          stirrup.position.set(sx * 1.12, 0.86, 4.52); chassis.add(stirrup);
          const fog = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.07, 12), matSteel);
          fog.rotation.x = Math.PI / 2; fog.position.set(sx * 1.28, 0.88, 4.48); chassis.add(fog);
        }
      }

      // Cab Side Pillars, Windows, Doors & Heavy Tubular Wing Mirrors!
      for (const sx of [-1, 1]) {
        const aP = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.78, 0.14), matPaint);
        aP.position.set(sx * (cabHW - 0.05), 2.38, 4.32); chassis.add(aP);
        const bP = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.78, 0.18), matPaint);
        bP.position.set(sx * (cabHW - 0.05), 2.38, 3.12); chassis.add(bP);
        const cP = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.78, 0.24), matPaint);
        cP.position.set(sx * (cabHW - 0.05), 2.38, 2.16); chassis.add(cP);
        const fWin = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.62), matCabGlass);
        fWin.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        fWin.position.set(sx * (cabHW - 0.02), 2.38, 3.72); chassis.add(fWin);
        const rWin = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.62), matCabGlass);
        rWin.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        rWin.position.set(sx * (cabHW - 0.02), 2.38, 2.66); chassis.add(rWin);

        // Heavy Tubular Outrigger Mirrors
        for (const my of [2.56, 2.10]) {
          const mArm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 6), matSteel);
          mArm.rotation.z = Math.PI / 2; mArm.position.set(sx * (cabHW + 0.16), my, 4.18); chassis.add(mArm);
        }
        const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.055), matMatteBlk);
        mHead.position.set(sx * (cabHW + 0.32), 2.33, 4.16); mHead.castShadow = true; chassis.add(mHead);
      }

      // 3. COLOSSAL 38.8L D12A-525 V12 ARMORED ENGINE COMPARTMENT (z = -0.34 .. +2.02)!
      const engBox = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.56, 2.34), matPaint);
      engBox.position.set(0, 2.00, 0.85); engBox.castShadow = true; engBox.receiveShadow = true; chassis.add(engBox);
      // Curved heavy winch / transmission cowling tucked behind engine bay (z = -0.32 .. -1.05)
      const winchHood = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.78, 0.84), matPaint);
      winchHood.position.set(0, 1.72, -0.68); winchHood.castShadow = true; chassis.add(winchHood);

      for (const sx of [-1, 1]) {
        // Protruding Rectangular Side Air-Cleaner Intake Boxes + Vertical Radiator Louvres!
        const intakeBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.88, 0.72), matPaint);
        intakeBox.position.set(sx * 1.34, 2.12, 1.38); intakeBox.castShadow = true; chassis.add(intakeBox);
        for (let li = 0; li < 8; li++) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.82, 0.05), matMatteBlk);
          slat.position.set(sx * 1.30, 2.12, 0.08 + li * 0.11); chassis.add(slat);
        }
        // Wide Flat Steel Over-Wheel Fenders/Walkways + Side Access Ladder between Axles 2 & 3!
        const fenderWalk = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.10, 4.78), matPaint);
        fenderWalk.position.set(sx * 1.24, 1.34, 0.94); fenderWalk.castShadow = true; chassis.add(fenderWalk);
        // Vertical 3-rung steel access ladder between axle 2 and axle 3
        for (const lz of [-0.42, -0.02]) {
          const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.96, 6), matSteel);
          rail.position.set(sx * 1.48, 0.90, lz); chassis.add(rail);
        }
        for (const ly of [0.56, 0.82, 1.08]) {
          const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 6), matSteel);
          rung.rotation.x = Math.PI / 2; rung.position.set(sx * 1.48, ly, -0.22); chassis.add(rung);
        }
        // Twin under-frame cylindrical fuel tanks
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.38, 12), matArmorDk);
        tank.rotation.x = Math.PI / 2; tank.position.set(sx * 0.88, 0.96, -0.18); chassis.add(tank);
      }

      // Red Fire Extinguisher mounted on right-rear (-X) corner of engine housing (exact image_2653ca.jpg detail!)
      const fireExt = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.56, 12), matRedExt);
      fireExt.position.set(-1.38, 1.88, -0.12); chassis.add(fireExt);

      // Hinged Angled Roof Radiator Cooling Flaps on Top of Engine Bay!
      hoodPivot.position.set(0, 2.78, 1.82);
      for (const fz of [-0.52, -1.42]) {
        const flap = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.07, 0.72), matArmorDk);
        flap.position.set(0, 0.08, fz); flap.rotation.x = 0.18; hoodPivot.add(flap);
      }

      // 4. HEAVY-DUTY RIBBED STEEL BALLAST / CARGO BED (z = -0.96 .. -4.64, w = 2.82m)!
      const bedLen = 3.68;
      const bedZ   = -2.80;
      const bedW   = 2.82;
      const bedDeck = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.22, bedLen), matArmorDk);
      bedDeck.position.set(0, 1.36, bedZ); bedDeck.castShadow = true; bedDeck.receiveShadow = true; chassis.add(bedDeck);

      // Front bulkhead of ballast bed
      const bedFront = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.96, 0.12), matPaint);
      bedFront.position.set(0, 1.92, bedZ + bedLen * 0.5 - 0.06); bedFront.castShadow = true; chassis.add(bedFront);

      // Heavy Steel Side Walls w/ 6 Bold External Vertical Stiffening Ribs!
      for (const sx of [-1, 1]) {
        const bSide = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.96, bedLen), matPaint);
        bSide.position.set(sx * (bedW * 0.5 - 0.06), 1.92, bedZ); bSide.castShadow = true; chassis.add(bSide);
        for (let ri = 0; ri < 6; ri++) {
          const rz = (bedZ + bedLen * 0.5 - 0.16) - ri * 0.67;
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 0.09), matPaint);
          rib.position.set(sx * (bedW * 0.5 + 0.01), 1.92, rz); chassis.add(rib);
        }
        // Heavy Rear Tandem Mudflaps + Rectangular Red Military Taillights!
        const rFlap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.52, 0.04), matMatteBlk);
        rFlap.position.set(sx * 1.02, 0.96, -4.58); chassis.add(rFlap);
        const rApron = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.34, 0.08), matPaint);
        rApron.position.set(sx * 1.02, 1.32, -4.58); chassis.add(rApron);
        const tMat = sx < 0 ? matTaillightL : matTaillightR;
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.05), tMat);
        tl.position.set(sx * 1.06, 1.32, -4.63); chassis.add(tl);
      }

      // Heavy Ribbed Rear Tailgate + Iconic Massive Forged Center Tow Hook + Lower Rear Pintle!
      const tailW = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.96, 0.12), matPaint);
      tailW.position.set(0, 1.92, -4.58); tailW.castShadow = true; chassis.add(tailW);
      for (const rx of [-1.02, -0.48, 0.48, 1.02]) {
        const rRib = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.96, 0.08), matPaint);
        rRib.position.set(rx, 1.92, -4.65); chassis.add(rRib);
      }
      // Massive forged steel tow hook on tailgate center (exact image_26572b.jpg & image_265747.jpg!)
      const hookMount = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 0.10), matArmorDk);
      hookMount.position.set(0, 1.84, -4.66); chassis.add(hookMount);
      const bigHook = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.036, 8, 14, Math.PI * 1.35), matChromeRing);
      bigHook.rotation.z = Math.PI * 0.85; bigHook.position.set(0, 1.68, -4.74); chassis.add(bigHook);
      const lowerCross = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 0.18), matSteel);
      lowerCross.position.set(0, 1.12, -4.56); chassis.add(lowerCross);
      const rPintle = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.028, 6, 12), matSteel);
      rPintle.rotation.y = Math.PI / 2; rPintle.position.set(0, 1.06, -4.68); chassis.add(rPintle);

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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("maz537", { arch: "soviet",   style: "ancient_soviet", rhd: false, beltY: 1.90, roofY: 2.78, seatZ:  3.18, yFloor: 1.56, cabW: 2.48, windZ: 4.38, windY: 2.30, windTilt: -0.05, splitWind: true });
