// Auto-modularized vehicle builder: btr80 (Volgastroy VTR-80 8x8 Amphibious)
KK.VehicleBuilder.registerCar("btr80", function(ctx) {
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
      // BTR-80A 8x8 AMPHIBIOUS IFV (BPPU-1 30mm 2A72 TURRET) — 1:1 REDESIGN!
      // Faceted Octagonal Boat-Hull, Sharp Amphibious Prow w/ Folded Wave-Breaker
      // Trim Vane & Draped Tow Cable, Armored Windshield Visors & Periscopes,
      // Brush-Guarded Headlights, Split Clamshell Side Troop Doors, 3 Firing
      // Ports/Side, Roof Grab Rails, Rear-Quarter Tapered Exhaust Mufflers,
      // Pioneer Shovel & Axe, 5 Transverse Engine Deck Louvres, Rear Water-Jet
      // Hydro-Nozzle, & BPPU-1 Conical Turret w/ Overhead 30mm 2A72 Cradle,
      // 6x 81mm Tucha Smoke Launchers & Top-Mounted Red-Lens IR Spotlight!
      // ======================================================================
      plateText = "BTR-80A"; roundHL = true; hlY = 1.46; hlZ = 3.22; hlSpread = 0.96;
      const w = spec.bodyWidth;

      matPaint.roughness = 0.78;
      matPaint.metalness = 0.18;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matArmorDk    = new THREE.MeshStandardMaterial({ color: 0x262f23, roughness: 0.86, metalness: 0.24 });
      const matSteel      = new THREE.MeshStandardMaterial({ color: 0x22262a, roughness: 0.56, metalness: 0.66 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.90, metalness: 0.08 });
      const matCable      = new THREE.MeshStandardMaterial({ color: 0x62686e, roughness: 0.58, metalness: 0.66 });
      const matWood       = new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.84, metalness: 0.04 });
      const matIrRedLens  = new THREE.MeshStandardMaterial({ color: 0x4a1212, emissive: 0x220404, roughness: 0.16, metalness: 0.62 });
      const matAmberMil   = new THREE.MeshStandardMaterial({ color: 0xe6720a, emissive: 0x5c2400, roughness: 0.24, metalness: 0.12 });
      const matChromeRing = new THREE.MeshStandardMaterial({ color: 0xd0d8e0, roughness: 0.22, metalness: 0.78 });
      const matVisorGlass = new THREE.MeshStandardMaterial({
        color: 0x284e5e, emissive: 0x041218, emissiveIntensity: 0.18,
        roughness: 0.08, metalness: 0.62,
        transparent: true, opacity: 0.48, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matArmorDk, matSteel, matMatteBlk, matCable
      ];

      // 1. FACETED AMPHIBIOUS BOAT-HULL LOWER TUB + SLOPED OCTAGONAL UPPER SUPERSTRUCTURE!
      const lowerHull = new THREE.Shape();
      this._traceBottomWithWheelArches(lowerHull, -3.66, 2.72, 0.72, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.42));
      lowerHull.lineTo(3.74, 1.36);     // sharp amphibious prow!
      lowerHull.lineTo(3.56, 1.48);
      lowerHull.lineTo(-3.70, 1.48);
      lowerHull.closePath();
      chassis.add(this._extrudeSideProfile(lowerHull, w - 0.14, matPaint, 0.04, 0.05));

      const upperHull = new THREE.Shape();
      upperHull.moveTo(-3.64, 1.44);
      upperHull.lineTo(3.48, 1.44);
      upperHull.lineTo(2.14, 2.02);     // long sloped nose glacis
      upperHull.lineTo(-2.45, 2.02);    // flat armored crew roof
      upperHull.lineTo(-3.62, 1.68);    // sloped rear engine deck
      upperHull.closePath();
      chassis.add(this._extrudeSideProfile(upperHull, w - 0.56, matPaint, 0.05, 0.06, cockpitCfg));

      // 2. OCTAGONAL TUMBLEHOME SIDE CHEEKS, CLAMSHELL TROOP DOORS, FIRING PORTS, GRAB RAILS & EXHAUSTS!
      for (const sx of [-1, 1]) {
        const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 5.48), matPaint);
        cheek.position.set(sx * (w * 0.43), 1.72, -0.34);
        cheek.rotation.z = sx * 0.40;
        cheek.castShadow = true; chassis.add(cheek);

        // Armored Side Mudguard Chine Running Full Length Over 8x8 Wheels
        const mudguard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 6.22), matArmorDk);
        mudguard.position.set(sx * (w * 0.47), 1.40, -0.02); chassis.add(mudguard);

        // Iconic BTR-80 Split Clamshell Side Troop Door (Upper + Lower Half between Axles 2 & 3!)
        const doorUpper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, 0.94), matArmorDk);
        doorUpper.position.set(sx * (w * 0.45), 1.70, 0.04); doorUpper.rotation.z = sx * 0.38; chassis.add(doorUpper);
        const doorLower = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.50, 0.94), matArmorDk);
        doorLower.position.set(sx * (w * 0.485), 1.12, 0.04); chassis.add(doorLower);

        // 3 Angled Side Vision/Firing Port Blisters per Flank
        for (const pz of [1.46, -0.76, -1.52]) {
          const port = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.30), matArmorDk);
          port.position.set(sx * (w * 0.445), 1.76, pz); port.rotation.z = sx * 0.36; chassis.add(port);
        }

        // Tubular Infantry Grab Rails Along Upper Side Roof Edge
        const gRail = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.45, 6), matSteel);
        gRail.rotation.x = Math.PI / 2; gRail.position.set(sx * (w * 0.39), 2.02, -0.42); chassis.add(gRail);

        // Massive Tapered Armored Rear-Quarter Exhaust Muffler (exact image_26ae3a.png!)
        const mufMain = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.68, 12), matArmorDk);
        mufMain.rotation.x = Math.PI / 2; mufMain.position.set(sx * (w * 0.41), 1.88, -2.52); mufMain.castShadow = true; chassis.add(mufMain);
        const mufTip = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 0.42, 10), matSteel);
        mufTip.rotation.x = Math.PI / 2; mufTip.position.set(sx * (w * 0.41), 1.88, -3.52); chassis.add(mufTip);

        // Side Rear Armored Stowage Bin
        const sBin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.68), matPaint);
        sBin.position.set(sx * (w * 0.46), 1.62, -2.56); chassis.add(sBin);
      }

      // Pioneer Shovel & Axe Strapped to Rear-Left (+X) Hull Flank (exact image_26ae3a.png!)
      const shvHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.05, 6), matWood);
      shvHandle.rotation.x = Math.PI / 2; shvHandle.position.set(w * 0.47, 1.56, -2.28); chassis.add(shvHandle);
      const shvBlade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.24), matSteel);
      shvBlade.position.set(w * 0.47, 1.56, -2.86); chassis.add(shvBlade);
      const axeHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 6), matWood);
      axeHandle.rotation.x = Math.PI / 2; axeHandle.position.set(w * 0.47, 1.44, -2.18); chassis.add(axeHandle);

      // 3. BOW DETAILS: WAVE-BREAKER TRIM VANE, 4 BUMPER PADS, DRAPED TOW CABLE, VISORS & BRUSH-GUARDED LIGHTS!
      const trimVane = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.52, 0.07), matPaint);
      trimVane.position.set(0, 1.52, 3.38); trimVane.rotation.x = -0.78; chassis.add(trimVane);
      for (const bx of [-0.94, -0.74, 0.74, 0.94]) {
        const pad = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.12), matMatteBlk);
        pad.position.set(bx, 1.38, 3.68); chassis.add(pad);
      }
      // Draped steel tow cable on right-front (-X) bow shackle -> front fender (exact image_26ae1b.png!)
      const bowCable = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.02, 1.06, 3.66),
        new THREE.Vector3(-1.26, 1.02, 3.42),
        new THREE.Vector3(-1.32, 1.36, 2.96),
        new THREE.Vector3(-1.30, 1.46, 2.15)
      ]);
      chassis.add(new THREE.Mesh(new THREE.TubeGeometry(bowCable, 18, 0.022, 6, false), matCable));

      for (const sx of [-1, 1]) {
        const sideHL = (sx < 0) ? matHeadlightL : matHeadlightR;
        // Twin armored driver/commander windshield visors + raised eyebrow shutters
        const visorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.30, 0.08), matArmorDk);
        visorFrame.position.set(sx * 0.54, 1.84, 2.54); visorFrame.rotation.x = -0.45; chassis.add(visorFrame);
        const visorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.20, 0.10), matVisorGlass);
        visorGlass.position.set(sx * 0.54, 1.84, 2.55); visorGlass.rotation.x = -0.45; chassis.add(visorGlass);
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.055, 0.32), matPaint);
        brow.position.set(sx * 0.54, 2.02, 2.48); brow.rotation.x = 0.24; chassis.add(brow);
        // Bow tow shackle
        const hook = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.030, 6, 10), matSteel);
        hook.position.set(sx * 1.04, 1.08, 3.66); chassis.add(hook);
        // Brush-guarded round headlight + amber turn indicator on front cheek
        const hlGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.145, 0.16, 14, 1, true), matArmorDk);
        hlGuard.rotation.x = Math.PI / 2; hlGuard.position.set(sx * 0.96, 1.54, 3.16); chassis.add(hlGuard);
        const hlBulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 8), sideHL);
        hlBulb.scale.set(1, 1, 0.45); hlBulb.position.set(sx * 0.96, 1.54, 3.22); chassis.add(hlBulb);
        const ambInd = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 10), matAmberMil);
        ambInd.rotation.x = Math.PI / 2; ambInd.position.set(sx * 1.15, 1.46, 3.18); chassis.add(ambInd);
      }
      // Commander's Front-Center OU-3GA2 Searchlight right ahead of turret
      const cSpotRim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.18, 14), matArmorDk);
      cSpotRim.rotation.x = Math.PI / 2; cSpotRim.position.set(-0.22, 2.16, 1.88); chassis.add(cSpotRim);
      const cSpotLens = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14), matHeadlightR);
      cSpotLens.position.set(-0.22, 2.16, 1.98); chassis.add(cSpotLens);

      // Tall Rear-Left Whip Radio Antenna on Hull Roof (exact image_26ae1b.png!)
      const hullAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.020, 2.35, 6), matMatteBlk);
      hullAnt.position.set(0.76, 3.16, -1.05); chassis.add(hullAnt);

      // 4. BPPU-1 CONICAL BTR-80A TURRET + OVERHEAD 30mm 2A72 CRADLE + 6x TUCHA SMOKE LAUNCHERS + RED IR SPOTLIGHT!
      btrTurretPivot = new THREE.Group();
      btrTurretPivot.position.set(0, 2.24, 0.72);
      chassis.add(btrTurretPivot);

      // Conical armored turret base + sloped front collar + rear protective bustle rail
      const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.86, 0.48, 16), matPaint);
      turretBase.castShadow = true; btrTurretPivot.add(turretBase);
      const turretCollar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.62), matPaint);
      turretCollar.position.set(0, 0.36, 0.12); turretCollar.rotation.x = -0.32; btrTurretPivot.add(turretCollar);

      // Overhead BPPU-1 Angular Breech & Ammo Feed Housing perched above turret ring (signature BTR-80A silhouette!)
      const breechBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.38, 0.88), matPaint);
      breechBox.position.set(0, 0.62, -0.32); breechBox.castShadow = true; btrTurretPivot.add(breechBox);
      const gunCradle = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.68), matArmorDk);
      gunCradle.position.set(0, 0.56, 0.38); btrTurretPivot.add(gunCradle);

      // 6x 81mm 902V "Tucha" Smoke Grenade Launchers (3 per side angled upward-forward!)
      for (const sx of [-1, 1]) {
        for (let ti = 0; ti < 3; ti++) {
          const sTube = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.36, 8), matArmorDk);
          sTube.position.set(sx * (0.28 + ti * 0.07), 0.64 - ti * 0.04, 0.06 - ti * 0.05);
          sTube.rotation.set(0.68, sx * (0.14 + ti * 0.06), 0);
          btrTurretPivot.add(sTube);
        }
      }

      // Signature Top-Mounted Red-Lens IR Searchlight perched directly above the 30mm gun!
      const irBody = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.22, 16), matArmorDk);
      irBody.rotation.x = Math.PI / 2; irBody.position.set(0, 0.92, 0.18); btrTurretPivot.add(irBody);
      const irLens = new THREE.Mesh(new THREE.CircleGeometry(0.135, 16), matIrRedLens);
      irLens.position.set(0, 0.92, 0.295); btrTurretPivot.add(irLens);

      // Rear turret protective steel hoop rail
      const tRail = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.03, 0.03), matSteel);
      tRail.position.set(0, 0.52, -0.94); btrTurretPivot.add(tRail);

      // 30mm 2A72 Long-Barrel Autocannon + Fluted Muzzle Brake + Coaxial 7.62mm PKT MG (Upgradeable/Toggleable!)
      btrGunGroup = new THREE.Group();
      btrGunGroup.visible = false;
      const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.28, 0.38), matArmorDk);
      mantlet.position.set(0, 0.56, 0.72); btrGunGroup.add(mantlet);
      matAutoBarrelHot = matSteel.clone();
      const barrel30mm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.046, 2.38, 10), matAutoBarrelHot);
      barrel30mm.rotation.x = Math.PI / 2; barrel30mm.position.set(0, 0.56, 1.98); barrel30mm.castShadow = true; btrGunGroup.add(barrel30mm);
      const muzzleBrake = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, 0.22, 8), matMatteBlk);
      muzzleBrake.rotation.x = Math.PI / 2; muzzleBrake.position.set(0, 0.56, 3.22); btrGunGroup.add(muzzleBrake);
      const coaxBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.05, 6), matSteel);
      coaxBarrel.rotation.x = Math.PI / 2; coaxBarrel.position.set(-0.16, 0.54, 1.38); btrGunGroup.add(coaxBarrel);
      btrMuzzleFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 1.15, 7),
        new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92 })
      );
      btrMuzzleFlash.rotation.x = Math.PI / 2; btrMuzzleFlash.position.set(0, 0.56, 3.80); btrMuzzleFlash.visible = false;
      btrGunGroup.add(btrMuzzleFlash);
      btrTurretPivot.add(btrGunGroup);

      // 5. REAR ENGINE DECK LOUVRES, STOWAGE BASKET, WATER-JET HYDRO-NOZZLE & REAR LIGHTS!
      for (let gi = 0; gi < 5; gi++) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.07, 0.16), matArmorDk);
        louver.position.set(0, 1.98 - gi * 0.045, -1.55 - gi * 0.30); chassis.add(louver);
      }
      // Rear deck rectangular stowage basket
      const rBasket = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.44), matArmorDk);
      rBasket.position.set(0.32, 1.88, -3.14); chassis.add(rBasket);

      // Armored Rear Water-Jet Hydro-Nozzle + Twin Rear Bumperettes + Military Taillights!
      const jetShroud = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.58, 0.38), matArmorDk);
      jetShroud.position.set(0, 1.02, -3.72); chassis.add(jetShroud);
      const jetNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.36, 12), matSteel);
      jetNozzle.rotation.x = Math.PI / 2; jetNozzle.position.set(0, 0.98, -3.88); chassis.add(jetNozzle);

      for (const sx of [-1, 1]) {
        const rBum = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.28, 0.18), matPaint);
        rBum.position.set(sx * 0.72, 1.24, -3.72); chassis.add(rBum);
        const tMat = sx < 0 ? matTaillightL : matTaillightR;
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.05), tMat);
        tl.position.set(sx * 0.84, 1.48, -3.72); chassis.add(tl);
      }

      hoodPivot.position.set(0, 2.02, -1.25);
      const engHatch = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 1.32), matPaint);
      engHatch.position.set(0, 0.03, -0.68); hoodPivot.add(engHatch);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
      this._addWheelWellLiners(chassis, spec, matSteel, 0.72, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.42));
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("btr80", { arch: "military", style: "military_apc",   rhd: false, beltY: 1.48, roofY: 2.02, seatZ:  1.75, yFloor: 1.10, cabW: 1.92, windZ: 2.58, windY: 1.84, windTilt: -0.45, special: "btr_visor" });
