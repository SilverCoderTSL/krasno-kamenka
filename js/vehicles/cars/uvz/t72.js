// Auto-modularized vehicle builder: t72 (T-72B Main Battle Tank (Kontakt-1))
KK.VehicleBuilder.registerCar("t72", function(ctx) {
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
      plateText = "T-72B"; roundHL = true; hlY = 1.38; hlZ = 3.30; hlSpread = 1.32;
      const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x242e1e, roughness: 0.85, metalness: 0.30 });
      const matERA     = new THREE.MeshStandardMaterial({ color: 0x4a5b3e, roughness: 0.78, metalness: 0.24 });
      const matERA5    = new THREE.MeshStandardMaterial({ color: 0x35442b, roughness: 0.74, metalness: 0.34 });
      const matSteel   = new THREE.MeshStandardMaterial({ color: 0x3e444a, roughness: 0.52, metalness: 0.72 });
      const matTrack   = new THREE.MeshStandardMaterial({ color: 0x1b1e20, roughness: 0.90, metalness: 0.38 });
      const matGrouser = new THREE.MeshStandardMaterial({ color: 0x4a5056, roughness: 0.60, metalness: 0.75 });
      const matLogWood = new THREE.MeshStandardMaterial({ color: 0x5c3e24, roughness: 0.95 });
      const matIRLens  = new THREE.MeshBasicMaterial({ color: 0x331114 });
      const matShtora  = new THREE.MeshBasicMaterial({ color: 0xff1e2d });
      const matCopper  = new THREE.MeshStandardMaterial({ color: 0xb87333, roughness: 0.42, metalness: 0.78 });

      if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
      chassis.userData.extraShellMats.push(matArmorDk, matERA, matERA5, matSteel, matRubber);

      const hullShape = new THREE.Shape();
      hullShape.moveTo(-3.44, 0.70);
      hullShape.lineTo(2.76, 0.66);
      hullShape.lineTo(3.47, 1.18);
      hullShape.lineTo(1.78, 1.60);
      hullShape.lineTo(-2.96, 1.60);
      hullShape.lineTo(-3.48, 1.32);
      hullShape.closePath();
      chassis.add(this._extrudeSideProfile(hullShape, 2.34, matPaint, 0.04, 0.05));

      for (const sx of [-1, 1]) {
        const sponson = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 6.72), matArmorDk);
        sponson.position.set(sx * 1.455, 1.44, -0.02); sponson.castShadow = true; chassis.add(sponson);
        for (let kz = -2.45; kz <= 2.45; kz += 1.22) {
          const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 1.16), matRubber);
          skirt.position.set(sx * 1.755, 1.24, kz); chassis.add(skirt);
        }
        const fGuard = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.11, 0.64), matArmorDk);
        fGuard.position.set(sx * 1.455, 1.36, 3.34); fGuard.rotation.x = 0.28; chassis.add(fGuard);
        const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.042, 6, 10), matSteel);
        shackle.position.set(sx * 0.96, 1.12, 3.50); chassis.add(shackle);
        const bin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 2.2), matArmorDk);
        bin.position.set(sx * 1.46, 1.68, -0.85); bin.castShadow = true; chassis.add(bin);
      }

      for (let row = 0; row < 2; row++) {
        for (let col = -3; col <= 3; col++) {
          const brick = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.12, 0.44), matERA);
          brick.position.set(col * 0.32, 1.32 + row * 0.13, 2.98 - row * 0.48);
          brick.rotation.x = 0.23; brick.castShadow = true; chassis.add(brick);
        }
      }
      const splashV1 = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.13, 0.07), matArmorDk);
      splashV1.position.set(-0.50, 1.54, 2.22); splashV1.rotation.y = 0.36; chassis.add(splashV1);
      const splashV2 = splashV1.clone(); splashV2.position.x = 0.50; splashV2.rotation.y = -0.36; chassis.add(splashV2);

      tankDriverHoodMesh = new THREE.Group();
      const drvPeriscope = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.36), matArmorDk);
      drvPeriscope.position.set(0, 1.69, 1.98); tankDriverHoodMesh.add(drvPeriscope);
      const drvVisor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.06), matIRLens);
      drvVisor.position.set(0, 1.71, 2.16); tankDriverHoodMesh.add(drvVisor);
      chassis.add(tankDriverHoodMesh);

      for (let gz = -2.85; gz <= -1.35; gz += 0.32) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.07, 0.19), matRubber);
        louver.position.set(0, 1.63, gz); chassis.add(louver);
      }
      for (const dx of [-0.74, 0.74]) {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.92, 12), matArmorDk);
        drum.rotation.z = Math.PI / 2; drum.position.set(dx, 1.50, -3.56); drum.castShadow = true; chassis.add(drum);
      }
      const unditchLog = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 2.75, 10), matLogWood);
      unditchLog.rotation.z = Math.PI / 2; unditchLog.position.set(0, 1.10, -3.62); unditchLog.castShadow = true; chassis.add(unditchLog);

      const idlerGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.56, 16); idlerGeo.rotateZ(Math.PI / 2);
      const sprockGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.58, 14); sprockGeo.rotateZ(Math.PI / 2);
      const rollerGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.50, 10); rollerGeo.rotateZ(Math.PI / 2);
      const trackIdlers = [], trackSprockets = [];
      for (const sx of [-1, 1]) {
        const idl = new THREE.Mesh(idlerGeo, matSteel);
        idl.position.set(sx * 1.46, 0.96, 3.12); chassis.add(idl); trackIdlers.push(idl);
        const spr = new THREE.Mesh(sprockGeo, matSteel);
        spr.position.set(sx * 1.46, 0.98, -3.08); chassis.add(spr); trackSprockets.push(spr);
        for (const rz of [1.72, 0.0, -1.72]) {
          const rol = new THREE.Mesh(rollerGeo, matArmorDk);
          rol.position.set(sx * 1.46, 1.24, rz); chassis.add(rol);
        }
      }

      const makeTrackSide = (sx) => {
        const tx = sx * 1.46;
        const loopSpans = [];
        for (let k = 0; k < 16; k++) {
          const seg = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.085, 1.0), matTrack);
          seg.castShadow = true; seg.receiveShadow = true;
          root.add(seg);
          loopSpans.push(seg);
        }
        const cleats = [];
        for (let c = 0; c < 36; c++) {
          const cl = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.058, 0.13), matGrouser);
          root.add(cl);
          cleats.push(cl);
        }
        return { sx, tx, loopSpans, cleats };
      };
      trackSys = {
        left: makeTrackSide(-1),
        right: makeTrackSide(1),
        idlers: trackIdlers,
        sprockets: trackSprockets
      };

      tankTurretPivot = new THREE.Group();
      tankTurretPivot.position.set(0, 1.62, 0.16);
      chassis.add(tankTurretPivot);

      const dome = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.66, 0.78, 18), matPaint);
      dome.scale.set(1.06, 1.0, 1.15); dome.position.y = 0.36; dome.castShadow = true; tankTurretPivot.add(dome);
      const domeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.26, 0.18, 18), matPaint);
      domeCap.scale.set(1.04, 1.0, 1.10); domeCap.position.y = 0.80; tankTurretPivot.add(domeCap);

      for (const ang of [-0.95, -0.68, -0.42, 0.42, 0.68, 0.95]) {
        const era = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.19), matERA);
        era.position.set(Math.sin(ang) * 1.66, 0.40, Math.cos(ang) * 1.78);
        era.rotation.y = ang; era.rotation.x = -0.22; era.castShadow = true;
        tankTurretPivot.add(era);
      }

      for (const sx of [-1, 1]) {
        for (let t = 0; t < 4; t++) {
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.42, 7), matArmorDk);
          tube.position.set(sx * (1.44 + t * 0.06), 0.52 + (t % 2) * 0.07, 0.78 - t * 0.14);
          tube.rotation.x = Math.PI * 0.32; tube.rotation.z = -sx * 0.25;
          tankTurretPivot.add(tube);
        }
      }

      const lunaBox = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.23, 0.25, 12), matArmorDk);
      // v17.9 Removed T-72 Luna IR spotlight
      const lunaFace = new THREE.Mesh(new THREE.CircleGeometry(0.19, 12), matIRLens);
      // v17.9 Removed T-72 Luna IR lens
      const sightDog = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.30, 0.46), matArmorDk);
      sightDog.position.set(-0.58, 0.94, 0.66); tankTurretPivot.add(sightDog);

      const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.24, 12), matArmorDk);
      cupola.position.set(0.58, 0.94, -0.18); tankTurretPivot.add(cupola);
      // v14.4 INDEPENDENT 2-AXIS ROTATING & ELEVATING T-72B 14.5mm ROOF MG TURRET!
      matAutoBarrelHot = matSteel.clone();
      p140RwsPivot = new THREE.Group();
      p140RwsPivot.position.set(0.58, 1.06, -0.18);
      tankTurretPivot.add(p140RwsPivot);

      const mgRing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.10, 12), matArmorDk);
      mgRing.position.y = 0.05; p140RwsPivot.add(mgRing);
      const mgPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.14), matSteel);
      mgPost.position.set(0, 0.18, 0.08); p140RwsPivot.add(mgPost);

      p140RwsGunPitch = new THREE.Group();
      p140RwsGunPitch.position.set(0, 0.28, 0.08);
      p140RwsPivot.add(p140RwsGunPitch);

      const mgReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.20, 0.56), matArmorDk);
      mgReceiver.position.set(0, 0, 0.10); mgReceiver.castShadow = true; p140RwsGunPitch.add(mgReceiver);
      const mgAmmoBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.20, 0.30), matPaint);
      mgAmmoBox.position.set(0.18, -0.02, 0.04); p140RwsGunPitch.add(mgAmmoBox);
      const mgBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.046, 1.65, 8), matAutoBarrelHot);
      mgBarrel.rotation.x = Math.PI / 2; mgBarrel.position.set(0, 0.02, 1.15); mgBarrel.castShadow = true; p140RwsGunPitch.add(mgBarrel);
      p140RwsMuzzleTip = new THREE.Object3D();
      p140RwsMuzzleTip.position.set(0, 0.02, 2.02);
      p140RwsGunPitch.add(p140RwsMuzzleTip);

      tankCoaxFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.90, 7),
        new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92 })
      );
      tankCoaxFlash.rotation.x = Math.PI / 2; tankCoaxFlash.position.set(0, 0.02, 2.48); tankCoaxFlash.visible = false;
      p140RwsGunPitch.add(tankCoaxFlash);

      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 3.0, 5), matSteel);
      ant.position.set(-0.92, 2.18, -0.82); tankTurretPivot.add(ant);
      const bustle = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.38, 0.56), matArmorDk);
      bustle.position.set(0, 0.44, -1.76); tankTurretPivot.add(bustle);

      tankGunPitch = new THREE.Group();
      tankGunPitch.position.set(0, 0.44, 1.56);
      tankTurretPivot.add(tankGunPitch);

      const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.46, 0.44), matArmorDk);
      tankGunPitch.add(mantlet);

      tankBarrelSlide = new THREE.Group();
      tankGunPitch.add(tankBarrelSlide);

      const barrelBase = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.142, 2.15, 12), matPaint);
      barrelBase.rotation.x = Math.PI / 2; barrelBase.position.z = 1.08; barrelBase.castShadow = true; tankBarrelSlide.add(barrelBase);
      const evac = new THREE.Mesh(new THREE.CylinderGeometry(0.182, 0.182, 0.88, 12), matERA);
      evac.rotation.x = Math.PI / 2; evac.position.z = 2.42; evac.castShadow = true; tankBarrelSlide.add(evac);
      matMainBarrelHot = matSteel.clone();
      const barrelTip = new THREE.Mesh(new THREE.CylinderGeometry(0.090, 0.108, 1.98, 12), matMainBarrelHot);
      barrelTip.rotation.x = Math.PI / 2; barrelTip.position.z = 3.44; barrelTip.castShadow = true; tankBarrelSlide.add(barrelTip);

      tankMainFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.95, 3.1, 9),
        new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94 })
      );
      tankMainFlash.rotation.x = Math.PI / 2; tankMainFlash.position.z = 5.75; tankMainFlash.visible = false;
      tankBarrelSlide.add(tankMainFlash);

      // 3D VISUALS FOR ALL 5 CLASSIFIED T-72B UPGRADES!
      const upgSnorkel = new THREE.Group(); upgSnorkel.visible = false;
      const snPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 4.5, 10), matArmorDk);
      snPipe.position.set(-0.62, 3.05, -0.68); snPipe.castShadow = true; upgSnorkel.add(snPipe);
      const snCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.24, 10), matSteel);
      snCap.position.set(-0.62, 5.32, -0.68); upgSnorkel.add(snCap);
      tankTurretPivot.add(upgSnorkel);

      const upgEmp = new THREE.Group(); upgEmp.visible = false;
      for (const sx of [-1, 1]) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.30), matArmorDk);
        box.position.set(sx * 0.72, 0.44, 1.78); upgEmp.add(box);
        const eye = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.22), matShtora);
        eye.position.set(sx * 0.72, 0.44, 1.94); upgEmp.add(eye);
      }
      const braid = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.035, 6, 20), matCopper);
      braid.rotation.x = Math.PI / 2; braid.position.y = 0.14; upgEmp.add(braid);
      tankTurretPivot.add(upgEmp);

      const upgJammer = new THREE.Group(); upgJammer.visible = false;
      const jMast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.65, 8), matSteel);
      jMast.position.set(-0.78, 1.15, -0.25); upgJammer.add(jMast);
      const jDish = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.14, 0.24, 12), matSteel);
      jDish.rotation.x = Math.PI / 2; jDish.position.set(-0.78, 1.52, -0.10); upgJammer.add(jDish);
      const jCore = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0x00f5ff }));
      jCore.position.set(-0.78, 1.52, 0.04); upgJammer.add(jCore);
      tankTurretPivot.add(upgJammer);

      const upgK5 = new THREE.Group(); upgK5.visible = false;
      for (const sx of [-1, 1]) {
        const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.48, 0.42), matERA5);
        wedge.position.set(sx * 1.18, 0.42, 1.62);
        wedge.rotation.y = sx * 0.55; wedge.rotation.x = -0.18; wedge.castShadow = true; upgK5.add(wedge);
        const sideW = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 1.25), matERA5);
        sideW.position.set(sx * 1.66, 0.42, 0.45); sideW.castShadow = true; upgK5.add(sideW);
      }
      tankTurretPivot.add(upgK5);
      const upgK5Hull = new THREE.Group(); upgK5Hull.visible = false;
      for (const sx of [-1, 1]) {
        for (let kz = 0.2; kz <= 2.6; kz += 0.78) {
          const skEra = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.68), matERA5);
          skEra.position.set(sx * 1.82, 1.28, kz); skEra.castShadow = true; upgK5Hull.add(skEra);
        }
      }
      chassis.add(upgK5Hull);

      const upgFcs = new THREE.Group(); upgFcs.visible = false;
      const metSensor = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.95, 6), matSteel);
      metSensor.position.set(0.28, 1.32, -1.22); upgFcs.add(metSensor);
      const metHead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.22), matArmorDk);
      metHead.position.set(0.28, 1.80, -1.22); upgFcs.add(metHead);
      const thermHood = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.56), matERA5);
      thermHood.position.set(-0.58, 0.98, 0.72); upgFcs.add(thermHood);
      tankTurretPivot.add(upgFcs);

      tankUpgVisuals = { snorkel: upgSnorkel, emp: upgEmp, jammer: upgJammer, jammerDish: jDish, k5: upgK5, k5Hull: upgK5Hull, fcs: upgFcs };

      hoodPivot.position.set(0, 1.62, -1.25);
      const engDeckHatch = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.08, 1.28), matPaint);
      engDeckHatch.position.set(0, 0.04, -0.68); hoodPivot.add(engDeckHatch);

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
