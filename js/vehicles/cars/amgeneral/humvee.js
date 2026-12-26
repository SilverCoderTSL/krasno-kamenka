// Auto-modularized vehicle builder: humvee, humvee_recon, humvee_turret (Ironforge M998 / M1114 Scout / M1151 Gun-Truck)
KK.VehicleBuilder.registerCar(["humvee", "humvee_recon", "humvee_turret"], function(ctx) {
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
      // M1025 / M1043 SLANT-BACK HMMWV (1:1 BLUEPRINT REDESIGN!)
      // Ultra-Wide Low-Slung Military Chassis, 7-Slot Grille + Round Headlights,
      // Stepped Corner Blackout/Turn Pods, Louvered Clamshell Hood w/ Airlift Rings,
      // Mushroom-Cap Snorkel, Split Flat Windshield, 4 X-Stamped Armored Doors,
      // Roof Gunner Turret Ring, Iconic Slant-Back Rear & Military Tail/Pintle!
      // ======================================================================
      plateText = vehicleId === "humvee_recon" ? "IF-1114" : (vehicleId === "humvee_turret" ? "IF-1151" : "IF-M998");
      const isHumveeRecon = (vehicleId === "humvee_recon");
      const isHumveeTurret = (vehicleId === "humvee_turret");
      roundHL = true; hlY = 0.90; hlZ = 2.26; hlSpread = 0.56;
      const w = spec.bodyWidth || 2.14;
      const hwBody = w * 0.50;

      matPaint.roughness = 0.78;
      matPaint.metalness = 0.14;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matArmorDk    = new THREE.MeshStandardMaterial({ color: 0x262922, roughness: 0.88, metalness: 0.28 });
      const matSteel      = new THREE.MeshStandardMaterial({ color: 0x22262a, roughness: 0.58, metalness: 0.64 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.90, metalness: 0.10 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x1e221b, roughness: 0.92, metalness: 0.08, side: THREE.DoubleSide });
      const matSeatMil    = new THREE.MeshStandardMaterial({ color: 0x383b2e, roughness: 0.90, metalness: 0.04 });
      const matShutline   = new THREE.MeshBasicMaterial({ color: 0x111412 });
      const matAmberMil   = new THREE.MeshStandardMaterial({ color: 0xe6720a, emissive: 0x5c2400, roughness: 0.24, metalness: 0.12 });
      const matMilGlass   = new THREE.MeshStandardMaterial({
        color: 0x3b6c7e, emissive: 0x06161c, emissiveIntensity: 0.18,
        roughness: 0.08, metalness: 0.52,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matArmorDk, matSteel, matMatteBlk, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      // Lock wheel arches dynamically to exact spec.wheels axles (zero clipping!)
      const fWz = (spec.wheels && spec.wheels.length > 0) ? spec.wheels[0].z : 1.62;
      const rWz = (spec.wheels && spec.wheels.length > 0) ? spec.wheels[spec.wheels.length - 1].z : -1.58;
      const wRad = spec.wheelRadius || 0.46;
      const rArch = Math.min(0.555, wRad + 0.095);
      const archCy = 0.42;

      const hBotY = (z) => {
        let y = 0.46;
        if (z > 2.02) y += 0.24 * sstep(2.02, 2.26, z);
        else if (z < -2.02) y += 0.18 * sstep(-2.02, -2.28, z);
        for (const az of [fWz, rWz]) {
          const d = Math.abs(z - az);
          if (d < rArch) y = Math.max(y, archCy + Math.sqrt(Math.max(0, rArch * rArch - d * d)));
        }
        return y;
      };
      const hBeltY = (z) => {
        if (z >= 0.80) {
          const u = clamp01((z - 0.80) / (2.26 - 0.80));
          return 1.14 - 0.135 * Math.pow(u, 1.15);
        }
        return 1.14;
      };

      const rawZ = [-2.28, -2.14, -1.96, -0.82, -0.40, 0.02, 0.44, 0.80, 1.02, 2.10, 2.26];
      for (const az of [rWz, fWz]) {
        for (const frac of [-1.02, -0.94, -0.78, -0.56, -0.28, 0, 0.28, 0.56, 0.78, 0.94, 1.02]) {
          const z = az + frac * rArch;
          if (z > -2.26 && z < 2.24) rawZ.push(z);
        }
      }
      rawZ.sort((a, b) => a - b);
      const zStations = [];
      for (let i = 0; i < rawZ.length; i++) {
        if (zStations.length === 0 || rawZ[i] - zStations[zStations.length - 1] > 0.02) zStations.push(rawZ[i]);
      }

      // 1. 360-DEGREE WATERTIGHT WIDE-BODY HMMWV LOWER ARMOR HULL
      //    Front & rear end columns match hBotY / hBeltY cleanly so sides never poke out or leave gaps!
      {
        const vSteps = 8, nEnd = 10;
        const hullRings = [];
        const pushFrontCol = (tx) => {
          const zFront = 2.26 - 0.02 * (tx * tx);
          const yB = Math.max(0.70, hBotY(zFront));
          const yT = hBeltY(zFront);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const u = j / vSteps;
            const xM = hwBody - 0.015 * Math.pow(1 - u, 2.0);
            ring.push([tx * xM, yB + (yT - yB) * u, zFront]);
          }
          hullRings.push(ring);
        };
        const pushRearCol = (tx) => {
          const zRear = -2.28;
          const yB = Math.max(0.64, hBotY(zRear));
          const yT = hBeltY(zRear);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const u = j / vSteps;
            const xM = hwBody - 0.015 * Math.pow(1 - u, 2.0);
            ring.push([tx * xM, yB + (yT - yB) * u, zRear]);
          }
          hullRings.push(ring);
        };
        const pushSideCol = (sx, z) => {
          const yb = hBotY(z), yt = hBeltY(z), spanY = Math.max(0.06, yt - yb), ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const u = j / vSteps;
            const xM = hwBody - 0.015 * Math.pow(1 - u, 2.0);
            ring.push([sx * xM, yb + spanY * u, z]);
          }
          hullRings.push(ring);
        };
        for (let i = 0; i <= nEnd; i++) pushFrontCol(1.0 - (2.0 * i) / nEnd);
        for (let zi = zStations.length - 2; zi >= 1; zi--) pushSideCol(-1, zStations[zi]);
        for (let i = 0; i <= nEnd; i++) pushRearCol(-1.0 + (2.0 * i) / nEnd);
        for (let zi = 1; zi <= zStations.length - 2; zi++) pushSideCol(1, zStations[zi]);
        hullRings.push(hullRings[0]);
        chassis.add(this._buildSmoothLoft(hullRings, matPaint, true, 1.5, true));
      }

      // 2. ICONIC HMMWV FRONT FASCIA: 7-SLOT GRILLE, RECESSED ROUND HEADLIGHTS,
      //    STEPPED CORNER BLACKOUT PODS, HEAVY BUMPER, SHACKLES & 4-HOLE SKID!
      {
        const grBg = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.285, 0.045), matMatteBlk);
        grBg.position.set(0, 0.875, 2.255); chassis.add(grBg);
        for (let i = -3; i <= 3; i++) {
          const slot = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.215, 0.056), matArmorDk);
          slot.position.set(i * 0.115, 0.875, 2.262); chassis.add(slot);
          if (i < 3) {
            const bar = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.245, 0.062), matPaint);
            bar.position.set(i * 0.115 + 0.0575, 0.875, 2.266);
            chassis.add(bar);
          }
        }

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
          const hlBezel = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.016, 10, 20), matSteel);
          hlBezel.position.set(sx * 0.555, 0.880, 2.275); chassis.add(hlBezel);
          const hlBulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 10), sideLensMat);
          hlBulb.scale.set(1, 1, 0.42); hlBulb.position.set(sx * 0.555, 0.880, 2.268); chassis.add(hlBulb);

          const pod = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.12), matPaint);
          pod.position.set(sx * (hwBody - 0.13), 0.895, 2.235); chassis.add(pod);
          const ambLight = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.028, 14), matAmberMil);
          ambLight.rotation.x = Math.PI / 2; ambLight.position.set(sx * (hwBody - 0.13), 0.915, 2.295); chassis.add(ambLight);
          const boLight = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.045, 0.025), matMatteBlk);
          boLight.position.set(sx * (hwBody - 0.13), 0.835, 2.295); chassis.add(boLight);
        }

        const fBump = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.145, 0.19), matSteel);
        fBump.position.set(0, 0.695, 2.315); fBump.castShadow = true; chassis.add(fBump);
        const skidBar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.155, 0.06), matArmorDk);
        skidBar.position.set(0, 0.585, 2.24); skidBar.rotation.x = 0.22; chassis.add(skidBar);
        for (const hx of [-0.30, -0.10, 0.10, 0.30]) {
          const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.068, 10), matMatteBlk);
          hole.rotation.x = Math.PI / 2; hole.position.set(hx, 0.585, 2.245); chassis.add(hole);
        }
        for (const sx of [-0.54, 0.54]) {
          const sh = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.020, 8, 14), matSteel);
          sh.position.set(sx, 0.665, 2.415); chassis.add(sh);
        }
      }

      // 3. SLOPED CLAMSHELL HOOD ON `hoodPivot` w/ RECESSED LOUVERED RADIATOR GRILLE & AIRLIFT RINGS!
      hoodPivot.position.set(0, 1.14, 0.80);
      hoodPivot.rotation.x = 0;
      {
        const hoodLen = 1.46;
        const hoodTop = [
          [[-hwBody * 0.985, 0.00, 0.00], [-0.56, 0.045, 0.00], [0.56, 0.045, 0.00], [hwBody * 0.985, 0.00, 0.00]],
          [[-hwBody * 0.985, -0.055, 0.68], [-0.56, -0.005, 0.68], [0.56, -0.005, 0.68], [hwBody * 0.985, -0.055, 0.68]],
          [[-hwBody * 0.985, -0.132, hoodLen], [-0.54, -0.102, hoodLen], [0.54, -0.102, hoodLen], [hwBody * 0.985, -0.132, hoodLen]]
        ];
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        const hoodBot = hoodTop.map((r) => r.map((p) => [p[0] * 0.98, p[1] - 0.032, p[2]]));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
        // Close front & rear hood edges so no gap shows when hood opens or tilts
        hoodPivot.add(this._buildSmoothLoft([hoodTop[hoodTop.length - 1], hoodBot[hoodBot.length - 1]], matInteriorDk, false, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft([hoodTop[0], hoodBot[0]], matInteriorDk, true, 1.0, false));

        const ventWell = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.025, 0.66), matMatteBlk);
        ventWell.position.set(0, -0.032, 0.82); ventWell.rotation.x = 0.095; hoodPivot.add(ventWell);
        for (let vi = 0; vi < 9; vi++) {
          const vz = 0.54 + vi * 0.070;
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.018, 0.026), matSteel);
          slat.position.set(0, -0.015 - (vz - 0.68) * 0.095, vz);
          slat.rotation.x = 0.25; hoodPivot.add(slat);
        }
        for (const sx of [-1, 1]) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.016, 8, 14), matSteel);
          ring.rotation.y = Math.PI / 2; ring.position.set(sx * 0.56, 0.018, 0.78); hoodPivot.add(ring);
          const latch = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.095, 0.042), matMatteBlk);
          latch.position.set(sx * (hwBody - 0.01), -0.10, 0.16); hoodPivot.add(latch);
        }
      }

      // 4. 4-DOOR ARMORED CAB, SPLIT FLAT WINDSHIELD, X-STAMPED DOORS, ROOF TURRET RING & SLANT-BACK!
      const hRoofY = 1.74;
      const cabHW  = hwBody - 0.10;
      {
        // Flat Split 2-Piece Armored Windshield (z = 0.74 .. 0.60)
        const wsR = [
          [[-cabHW + 0.05, 1.14, 0.74], [cabHW - 0.05, 1.14, 0.74]],
          [[-cabHW + 0.05, hRoofY - 0.02, 0.60], [cabHW - 0.05, hRoofY - 0.02, 0.60]]
        ];
        chassis.add(this._buildSmoothLoft(wsR, matMilGlass, true, 1.0, false));
        const wsTopBar = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 2.02, 0.075, 0.085), matPaint);
        wsTopBar.position.set(0, hRoofY - 0.02, 0.60); chassis.add(wsTopBar);
        const wsBotBar = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 2.02, 0.055, 0.085), matPaint);
        wsBotBar.position.set(0, 1.145, 0.74); chassis.add(wsBotBar);
        const wsSplit = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.61, 0.065), matPaint);
        wsSplit.position.set(0, 1.445, 0.67); wsSplit.rotation.x = -0.23; chassis.add(wsSplit);

        // Flat Armored Cab Roof (z = 0.60 .. -0.78) + Circular Gunner Turret Ring & Split Hatch!
        const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 2.02, 0.075, 1.40), matPaint);
        roofSlab.position.set(0, hRoofY - 0.02, -0.09); roofSlab.castShadow = true; chassis.add(roofSlab);
        const roofHead = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 1.92, 0.024, 1.32), matInteriorDk);
        roofHead.position.set(0, hRoofY - 0.065, -0.09); chassis.add(roofHead);

        const tRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 10, 22), matSteel);
        tRing.rotation.x = Math.PI / 2; tRing.position.set(0, hRoofY + 0.045, -0.10); chassis.add(tRing);
        if (!isHumveeTurret) {
          const tHatch = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.43, 0.045, 18), matPaint);
          tHatch.position.set(0, hRoofY + 0.042, -0.10); chassis.add(tHatch);
          const tHatchBar = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.028, 0.055), matArmorDk);
          tHatchBar.position.set(0, hRoofY + 0.068, -0.10); chassis.add(tHatchBar);
        }

        // VARIANT B: M1114 "SCOUT" RECONNAISSANCE (FLIR/EO Mast + SATCOM Dome + Twin Whip Antennas)
        if (isHumveeRecon) {
          const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.14, 14), matArmorDk);
          mastBase.position.set(0, hRoofY + 0.12, -0.10); chassis.add(mastBase);
          const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.92, 12), matSteel);
          mastPole.position.set(0, hRoofY + 0.62, -0.10); chassis.add(mastPole);
          const flirYoke = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.22), matArmorDk);
          flirYoke.position.set(0, hRoofY + 1.08, -0.10); chassis.add(flirYoke);
          const flirPod = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.34), matPaint);
          flirPod.position.set(0, hRoofY + 1.24, -0.08); chassis.add(flirPod);
          const matLens = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.72, roughness: 0.12, metalness: 0.85 });
          const lensL = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 14), matLens);
          lensL.rotation.x = Math.PI / 2; lensL.position.set(-0.085, hRoofY + 1.24, 0.10); chassis.add(lensL);
          const lensR = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12), matLens);
          lensR.rotation.x = Math.PI / 2; lensR.position.set(0.085, hRoofY + 1.25, 0.10); chassis.add(lensR);
          // Rear SATCOM Dome & Twin VHF Whip Antennas
          const satBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.07, 16), matArmorDk);
          satBase.position.set(0.42, hRoofY + 0.03, -0.60); chassis.add(satBase);
          const satDome = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), matPaint);
          satDome.position.set(0.42, hRoofY + 0.06, -0.60); chassis.add(satDome);
          for (const ax of [-0.78, 0.78]) {
            const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 0.10, 8), matMatteBlk);
            antBase.position.set(ax, 1.24, -2.14); chassis.add(antBase);
            const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.015, 1.75, 6), matSteel);
            whip.position.set(ax, 2.12, -2.16); whip.rotation.x = -0.06; chassis.add(whip);
          }
        }

        // VARIANT C: M1151 "GUN-TRUCK" (360° Armored OGPK Gunner Shield + Live 25mm CROWS RWS Turret!)
        if (isHumveeTurret) {
          btrTurretPivot = new THREE.Group();
          btrTurretPivot.position.set(0, hRoofY + 0.06, -0.10);
          chassis.add(btrTurretPivot);

          // 5-Sided Up-Armored OGPK Gunner Turret Shield w/ Ballistic Glass Slits
          const shieldRing = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.52, 0.12, 18), matArmorDk);
          shieldRing.position.y = 0.06; btrTurretPivot.add(shieldRing);
          const shieldAngles = [0, 0.95, -0.95, 2.05, -2.05];
          for (let si = 0; si < shieldAngles.length; si++) {
            const ang = shieldAngles[si];
            const isFront = (si === 0);
            const pGrp = new THREE.Group();
            pGrp.rotation.y = ang;
            const plate = new THREE.Mesh(new THREE.BoxGeometry(isFront ? 0.62 : 0.48, isFront ? 0.54 : 0.46, 0.045), matPaint);
            plate.position.set(0, isFront ? 0.34 : 0.30, 0.48);
            plate.rotation.x = -0.14;
            pGrp.add(plate);
            const glassSlit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.055), matMilGlass);
            glassSlit.position.set(0, 0.46, 0.47);
            glassSlit.rotation.x = -0.14;
            pGrp.add(glassSlit);
            btrTurretPivot.add(pGrp);
          }

          // Live Pitching 25mm CROWS RWS Weapon Mount
          btrGunGroup = new THREE.Group();
          btrGunGroup.position.set(0, 0.64, 0.06);
          btrTurretPivot.add(btrGunGroup);

          const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.64), matArmorDk);
          cradle.position.set(0, 0, 0.12); btrGunGroup.add(cradle);
          const ammoBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.36), matPaint);
          ammoBox.position.set(-0.22, -0.02, 0.08); btrGunGroup.add(ammoBox);
          const rwsOptic = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.20, 0.26), matArmorDk);
          rwsOptic.position.set(0.22, 0.05, 0.14); btrGunGroup.add(rwsOptic);
          const matRwsLens = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.7, roughness: 0.15, metalness: 0.8 });
          const rwsLens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12), matRwsLens);
          rwsLens.rotation.x = Math.PI / 2; rwsLens.position.set(0.22, 0.05, 0.28); btrGunGroup.add(rwsLens);

          const brlJacket = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.48, 12), matSteel);
          brlJacket.rotation.x = Math.PI / 2; brlJacket.position.set(0, 0.02, 0.64); btrGunGroup.add(brlJacket);
          const brlTube = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.044, 1.38, 12), matSteel);
          brlTube.rotation.x = Math.PI / 2; brlTube.position.set(0, 0.02, 1.36); btrGunGroup.add(brlTube);
          const muzzleBrake = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.20), matArmorDk);
          muzzleBrake.position.set(0, 0.02, 2.06); btrGunGroup.add(muzzleBrake);

          btrMuzzleFlash = new THREE.Mesh(
            new THREE.ConeGeometry(0.22, 0.72, 8),
            new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.88 })
          );
          btrMuzzleFlash.rotation.x = Math.PI / 2;
          btrMuzzleFlash.position.set(0, 0.02, 2.48);
          btrMuzzleFlash.visible = false;
          btrGunGroup.add(btrMuzzleFlash);

          btrMuzzleTip = new THREE.Object3D();
          btrMuzzleTip.position.set(0, 0.02, 2.18);
          btrGunGroup.add(btrMuzzleTip);
        }

        // ICONIC M1025/M1043 SLANT-BACK REAR ARMOR DECK (z = -0.78 .. -2.28)
        const sbTop = [
          [[-cabHW, hRoofY - 0.01, -0.78], [cabHW, hRoofY - 0.01, -0.78]],
          [[-cabHW + 0.01, 1.24, -2.24], [cabHW - 0.01, 1.24, -2.24]],
          [[-cabHW + 0.01, 1.13, -2.28], [cabHW - 0.01, 1.13, -2.28]]
        ];
        chassis.add(this._buildSmoothLoft(sbTop, matPaint, false, 1.2, true));
        chassis.add(this._buildSmoothLoft(sbTop, matInteriorDk, true, 1.0, false));
        // Rear slant-back end wall + full-width rear deck & side shoulder ledges closing ALL rear gaps!
        const sbBackWall = new THREE.Mesh(new THREE.BoxGeometry(cabHW * 2.0, 0.14, 0.06), matPaint);
        sbBackWall.position.set(0, 1.18, -2.26); chassis.add(sbBackWall);
        const rearDeckCap = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.18), matPaint);
        rearDeckCap.position.set(0, 1.135, -2.20); chassis.add(rearDeckCap);
        for (const sx of [-1, 1]) {
          const shoulderLedge = new THREE.Mesh(new THREE.BoxGeometry(hwBody - cabHW + 0.04, 0.05, 3.08), matPaint);
          shoulderLedge.position.set(sx * ((hwBody + cabHW) * 0.5), 1.135, -0.74);
          chassis.add(shoulderLedge);
        }

        const sbLatch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.065, 0.042), matSteel);
        sbLatch.position.set(0, 1.19, -2.28); chassis.add(sbLatch);
        for (const sx of [-0.56, 0.56]) {
          const sbSeam = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.018, 1.50), matShutline);
          sbSeam.position.set(sx, 1.485, -1.52); sbSeam.rotation.x = -0.33; chassis.add(sbSeam);
        }

        // Pillars, Side Windows, X-Stamped Armored Doors, Rocker Armor & Slant-Back Side Panels!
        for (const sx of [-1, 1]) {
          for (const az of [fWz, rWz]) {
            const aR = [];
            for (let ai = 0; ai <= 14; ai++) {
              const ang = Math.PI * (1 - ai / 14);
              const pz = az + Math.cos(ang) * rArch, py = archCy + Math.sin(ang) * rArch;
              aR.push([[sx * (hwBody - 0.01), py, pz], [sx * (hwBody - 0.14), py - 0.012, pz]]);
            }
            chassis.add(this._buildSmoothLoft(aR, matMatteBlk, sx < 0, 1.0, false));
          }
          const rFlap = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.24, 0.026), matMatteBlk);
          rFlap.position.set(sx * (hwBody - 0.22), 0.36, -2.14); chassis.add(rFlap);

          const aP = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.62, 0.095), matPaint);
          aP.position.set(sx * (cabHW - 0.02), 1.445, 0.67); aP.rotation.x = -0.23; chassis.add(aP);
          const bP = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.60, 0.12), matPaint);
          bP.position.set(sx * (cabHW - 0.02), 1.445, -0.06); chassis.add(bP);
          const cP = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.60, 0.16), matPaint);
          cP.position.set(sx * (cabHW - 0.02), 1.445, -0.76); chassis.add(cP);

          // Solid Slant-Back Side Armor Panel enclosing rear cargo bay (exact world Z = -0.78 .. -2.28!)
          const sbSideRings = [
            [[sx * cabHW, 1.13, -0.78], [sx * cabHW, hRoofY - 0.01, -0.78]],
            [[sx * (cabHW - 0.01), 1.13, -2.24], [sx * (cabHW - 0.01), 1.24, -2.24]],
            [[sx * (cabHW - 0.01), 1.13, -2.28], [sx * (cabHW - 0.01), 1.14, -2.28]]
          ];
          chassis.add(this._buildSmoothLoft(sbSideRings, matPaint, sx < 0, 1.0, true));
          const sbSideInRings = sbSideRings.map((r) => r.map((p) => [p[0] - sx * 0.025, p[1], p[2]]));
          chassis.add(this._buildSmoothLoft(sbSideInRings, matInteriorDk, sx > 0, 1.0, false));

          // Recessed Square Armored Door Windows (Front & Rear!)
          for (const [zF, zB] of [[0.58, 0.02], [-0.14, -0.68]]) {
            const wLen = Math.abs(zF - zB);
            const zMid = (zF + zB) * 0.5;
            const dGlass = new THREE.Mesh(new THREE.PlaneGeometry(wLen, 0.44), matMilGlass);
            dGlass.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
            dGlass.position.set(sx * (cabHW - 0.01), 1.44, zMid); chassis.add(dGlass);
            const gTop = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.032, wLen + 0.04), matMatteBlk); gTop.position.set(sx * cabHW, 1.66, zMid); chassis.add(gTop);
            const gBot = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.032, wLen + 0.04), matMatteBlk); gBot.position.set(sx * cabHW, 1.21, zMid); chassis.add(gBot);
          }

          // ICONIC X-STAMPED LOWER ARMORED DOORS + EXTERNAL HINGES + PADDLE LATCHES!
          for (const [zF, zB] of [[0.66, -0.02], [-0.10, -0.78]]) {
            const zMid = (zF + zB) * 0.5;
            const dFrame = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.56, 0.62), matArmorDk);
            dFrame.position.set(sx * (hwBody - 0.004), 0.85, zMid); chassis.add(dFrame);
            const dInner = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.50, 0.56), matPaint);
            dInner.position.set(sx * (hwBody - 0.002), 0.85, zMid); chassis.add(dInner);
            for (const ang of [0.68, -0.68]) {
              const xBar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.044, 0.64), matArmorDk);
              xBar.position.set(sx * (hwBody + 0.008), 0.85, zMid); xBar.rotation.x = ang; chassis.add(xBar);
            }
            const latch = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.088, 0.068), matMatteBlk);
            latch.position.set(sx * (hwBody + 0.012), 1.02, zB + 0.11); chassis.add(latch);
            for (const hy of [1.04, 0.68]) {
              const hng = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.065, 0.082), matSteel);
              hng.position.set(sx * (hwBody + 0.008), hy, zF - 0.04); chassis.add(hng);
            }
          }

          const rock = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.105, 1.88), matSteel);
          rock.position.set(sx * (hwBody - 0.02), 0.50, -0.02); chassis.add(rock);

          const mArm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 6), matSteel);
          mArm.rotation.z = Math.PI / 2; mArm.position.set(sx * (cabHW + 0.11), 1.44, 0.64); chassis.add(mArm);
          const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.052), matMatteBlk);
          mHead.position.set(sx * (cabHW + 0.24), 1.46, 0.62); mHead.castShadow = true; chassis.add(mHead);

          const dc = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.66, 1.62), matInteriorDk);
          dc.position.set(sx * (cabHW - 0.05), 0.80, -0.04); chassis.add(dc);
        }

        // ICONIC RIGHT-SIDE (-X) MUSHROOM-CAP WADING SNORKEL + LEFT-REAR FUEL CAP + WHIP ANTENNA!
        const snkPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.060, 0.92, 12), matPaint);
        snkPipe.position.set(-(cabHW + 0.02), 1.44, 0.86); snkPipe.castShadow = true; chassis.add(snkPipe);
        const snkCap = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.068, 14), matMatteBlk);
        snkCap.position.set(-(cabHW + 0.02), 1.91, 0.86); chassis.add(snkCap);
        const fuelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.032, 12), matSteel);
        fuelCap.rotation.z = Math.PI / 2; fuelCap.position.set(hwBody + 0.008, 1.02, -0.96); chassis.add(fuelCap);
        const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.14, 8), matSteel);
        antBase.position.set(-(hwBody - 0.14), 1.24, -2.26); chassis.add(antBase);
        const whipAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.018, 2.25, 6), matMatteBlk);
        whipAnt.position.set(-(hwBody - 0.14), 2.38, -2.26); chassis.add(whipAnt);
      }

      // Interior Floor, Firewall & Rear Cargo Bulkhead
      const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.08, 4.10), matArmorDk);
      floorDeck.position.set(0, 0.50, -0.02); chassis.add(floorDeck);
      const fw = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.66, 0.08), matInteriorDk);
      fw.position.set(0, 0.82, 0.80); chassis.add(fw);
      const rearSeats = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 0.44), matSeatMil);
      rearSeats.position.set(0, 0.82, -0.52); chassis.add(rearSeats);

      // 5. MILITARY REAR BUMPER, OVAL TAILLIGHTS, TOW PINTLE & SHACKLES!
      {
        const rBump = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.16, 0.18), matSteel);
        rBump.position.set(0, 0.66, -2.32); rBump.castShadow = true; chassis.add(rBump);
        const pintle = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.018, 6, 12), matSteel);
        pintle.rotation.y = Math.PI / 2; pintle.position.set(0, 0.66, -2.42); chassis.add(pintle);
        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const rSh = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.018, 8, 12), matSteel);
          rSh.position.set(sx * 0.48, 0.64, -2.42); chassis.add(rSh);
          const tlPod = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.045, 14), matMatteBlk);
          tlPod.scale.set(1.0, 1.35, 1.0); tlPod.rotation.x = Math.PI / 2;
          tlPod.position.set(sx * (hwBody - 0.16), 0.92, -2.295); chassis.add(tlPod);
          const tlRed = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 8), tMat);
          tlRed.scale.set(1.0, 1.25, 0.45); tlRed.position.set(sx * (hwBody - 0.16), 0.92, -2.318); chassis.add(tlRed);
        }
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.44, 1.02);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("humvee",        { arch: "military", style: "military_apc", rhd: false, beltY: 1.14, roofY: 1.74, seatZ: 0.10, yFloor: 0.78, cabW: 1.88, windZ: 0.72, windY: 1.46, windTilt: -0.30, splitWind: true });
  KK.CockpitBuilder.registerConfig("humvee_recon",  { arch: "military", style: "military_apc", rhd: false, beltY: 1.14, roofY: 1.74, seatZ: 0.10, yFloor: 0.78, cabW: 1.88, windZ: 0.72, windY: 1.46, windTilt: -0.30, splitWind: true });
  KK.CockpitBuilder.registerConfig("humvee_turret", { arch: "military", style: "military_apc", rhd: false, beltY: 1.14, roofY: 1.74, seatZ: 0.10, yFloor: 0.78, cabW: 1.88, windZ: 0.72, windY: 1.46, windTilt: -0.30, splitWind: true });
}
