// Auto-modularized vehicle builder: shilka (ZSU-23-4 "Shilka" Quad-23mm SPAAG)
KK.VehicleBuilder.registerCar("shilka", function(ctx) {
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
      // ZSU-23-4M "SHILKA" SPAAG — 1:1 ACCURATE BLUEPRINT REDESIGN!
      // GM-575 Low Boat-Shaped Tracked Hull, Sloped Glacis w/ Stamped Driver
      // Hatch, Twin Curved Tow Cables & Trim Vane, Twin-Lamp Armored Fender
      // Nacelles, Side Access Hatches & Rear Unditching Log, Wide Low-Profile
      // Rounded-Cheek Turret w/ X-Stamped Panels, Tactical "401" Decal, Quad
      // 23mm 2A7 Water-Cooled Cannons w/ Brace Clamps & Solid 1RL33 Gun Dish!
      // ======================================================================
      plateText = "ZSU-23"; roundHL = true; hlY = 1.24; hlZ = 3.12; hlSpread = 1.08;

      matPaint.roughness = 0.78;
      matPaint.metalness = 0.16;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matArmorDk  = new THREE.MeshStandardMaterial({ color: 0x263120, roughness: 0.86, metalness: 0.24 });
      const matSteel    = new THREE.MeshStandardMaterial({ color: 0x353b40, roughness: 0.50, metalness: 0.72 });
      const matGunMetal = new THREE.MeshStandardMaterial({ color: 0x1d2024, roughness: 0.36, metalness: 0.82 });
      const matTrack    = new THREE.MeshStandardMaterial({ color: 0x1a1d1f, roughness: 0.90, metalness: 0.36 });
      const matGrouser  = new THREE.MeshStandardMaterial({ color: 0x4a5056, roughness: 0.62, metalness: 0.72 });
      const matDish     = new THREE.MeshStandardMaterial({ color: 0x4d5d43, roughness: 0.62, metalness: 0.32, side: THREE.DoubleSide });
      const matDishFace = new THREE.MeshStandardMaterial({ color: 0x5c6d50, roughness: 0.54, metalness: 0.28, side: THREE.DoubleSide });
      const matMudflap  = new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.94, metalness: 0.04 });
      const matLogWood  = new THREE.MeshStandardMaterial({ color: 0x6a5c46, roughness: 0.92, metalness: 0.04 });
      const matRedExt   = new THREE.MeshStandardMaterial({ color: 0xb8221e, roughness: 0.42, metalness: 0.22 });
      const matCable    = new THREE.MeshStandardMaterial({ color: 0x686e74, roughness: 0.55, metalness: 0.68 });
      const matOpticG   = new THREE.MeshStandardMaterial({ color: 0x1d4e5a, roughness: 0.12, metalness: 0.65 });

      // Crisp Stenciled Soviet Tactical Turret Number "401" Decal
      const numCv = document.createElement("canvas");
      numCv.width = 128; numCv.height = 64;
      const nCtx = numCv.getContext("2d");
      nCtx.clearRect(0, 0, 128, 64);
      nCtx.fillStyle = "#ecece4";
      nCtx.font = "900 42px monospace";
      nCtx.textAlign = "center"; nCtx.textBaseline = "middle";
      nCtx.fillText("401", 64, 34);
      const matTacNum = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(numCv), transparent: true, alphaTest: 0.12,
        roughness: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
      });

      if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
      chassis.userData.extraShellMats.push(matArmorDk, matSteel, matGunMetal, matDish, matDishFace, matMudflap, matRubber);

      // 1. ACCURATE GM-575 TRACKED ARMORED HULL (6.54m x 3.12m!)
      // Lower boat hull tub between tracks + wide overhanging armored sponsons!
      const hullShape = new THREE.Shape();
      hullShape.moveTo(-3.16, 0.58);
      hullShape.lineTo(2.58, 0.56);
      hullShape.lineTo(3.22, 1.00);
      hullShape.lineTo(2.12, 1.46);
      hullShape.lineTo(-2.82, 1.46);
      hullShape.lineTo(-3.24, 1.12);
      hullShape.closePath();
      chassis.add(this._extrudeSideProfile(hullShape, 2.22, matPaint, 0.03, 0.04));

      // Upper hull full-width armored sponson deck & sloped side cheeks over tracks
      for (const sx of [-1, 1]) {
        const spTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 6.26), matPaint);
        spTop.position.set(sx * 1.28, 1.38, -0.02); spTop.castShadow = true; chassis.add(spTop);
        const spSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 6.10), matPaint);
        spSkirt.position.set(sx * 1.54, 1.24, -0.02); spSkirt.castShadow = true; chassis.add(spSkirt);
        // Front & rear rubber mudflaps overhanging tracks
        const fFlap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.26, 0.045), matMudflap);
        fFlap.position.set(sx * 1.28, 1.02, 3.10); fFlap.rotation.x = 0.16; chassis.add(fFlap);
        const rFlap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.045), matMudflap);
        rFlap.position.set(sx * 1.28, 0.92, -3.14); chassis.add(rFlap);

        // Iconic GM-575 Armored Front Fender Headlight Nacelle w/ Twin Recessed Lamps!
        const nac = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.22, 0.44), matPaint);
        nac.position.set(sx * 1.26, 1.36, 2.86); nac.castShadow = true; chassis.add(nac);
        const nacHood = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.48), matPaint);
        nacHood.position.set(sx * 1.26, 1.48, 2.90); chassis.add(nacHood);
        const nacRec = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.06), matMudflap);
        nacRec.position.set(sx * 1.26, 1.36, 3.07); chassis.add(nacRec);
        const sideHL = (sx < 0) ? matHeadlightL : matHeadlightR;
        const mainL = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.05, 14), sideHL);
        mainL.rotation.x = Math.PI / 2; mainL.position.set(sx * 1.17, 1.36, 3.09); chassis.add(mainL);
        const irL = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.05, 12), matArmorDk);
        irL.rotation.x = Math.PI / 2; irL.position.set(sx * 1.35, 1.36, 3.09); chassis.add(irL);

        // GM-575 Side Hull Stamped Access Doors, Battery Panel & Side Tow Cable!
        const bigPanel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 1.24), matPaint);
        bigPanel.position.set(sx * 1.54, 1.28, 0.34); chassis.add(bigPanel);
        const bigTrim = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.34, 1.14), matArmorDk);
        bigTrim.position.set(sx * 1.54, 1.28, 0.34); chassis.add(bigTrim);
        const fwdDoor = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.36, 0.46), matPaint);
        fwdDoor.position.set(sx * 1.55, 1.28, 1.48); chassis.add(fwdDoor);
        const rearDoor = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.62), matPaint);
        rearDoor.position.set(sx * 1.54, 1.26, -2.55); chassis.add(rearDoor);
        const sideCable = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.40, 8), matCable);
        sideCable.rotation.x = Math.PI / 2; sideCable.position.set(sx * 1.56, 1.16, -0.78); chassis.add(sideCable);
      }

      // Front Glacis Details: Horizontal Splash Trim Vane, 3 Tow Hooks, Twin Looped Steel Tow Cables & Stamped Driver Hatch!
      const trimVane = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.08, 0.14), matPaint);
      trimVane.position.set(0, 1.02, 3.22); chassis.add(trimVane);
      for (const tx of [-0.78, 0, 0.78]) {
        const hook = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.022, 6, 10), matSteel);
        hook.position.set(tx, 0.78, 2.98); chassis.add(hook);
      }
      const cableCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.78, 0.98, 3.16),
        new THREE.Vector3(-0.35, 0.86, 3.18),
        new THREE.Vector3( 0.00, 0.82, 3.19),
        new THREE.Vector3( 0.35, 0.86, 3.18),
        new THREE.Vector3( 0.78, 0.98, 3.16)
      ]);
      chassis.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 16, 0.024, 6, false), matCable));

      // Stamped Driver's Armored Hatch (Front-Left +X) + Commander Hatch (Front-Right -X)
      tankDriverHoodMesh = new THREE.Group();
      const drvHatch = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.62), matPaint);
      drvHatch.position.set(0.32, 1.32, 2.52); drvHatch.rotation.x = 0.38; tankDriverHoodMesh.add(drvHatch);
      const drvV1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.44), matArmorDk);
      drvV1.position.set(0.22, 1.36, 2.52); drvV1.rotation.set(0.38, 0.34, 0); tankDriverHoodMesh.add(drvV1);
      const drvV2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.44), matArmorDk);
      drvV2.position.set(0.42, 1.36, 2.52); drvV2.rotation.set(0.38, -0.34, 0); tankDriverHoodMesh.add(drvV2);
      for (const px of [0.16, 0.32, 0.48]) {
        const peri = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.08), matOpticG);
        peri.position.set(px, 1.48, 2.18); tankDriverHoodMesh.add(peri);
      }
      const rHatch = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.07, 12), matPaint);
      rHatch.position.set(-0.56, 1.34, 2.48); rHatch.rotation.x = 0.38; tankDriverHoodMesh.add(rHatch);
      chassis.add(tankDriverHoodMesh);

      // Rear Engine Deck Cooling Louvres + Iconic Strapped Wooden Unditching Log!
      for (let gz = -2.72; gz <= -1.48; gz += 0.26) {
        const luv = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.045, 0.16), matArmorDk);
        luv.position.set(0, 1.48, gz); chassis.add(luv);
      }
      const unditchLog = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 2.68, 12), matLogWood);
      unditchLog.rotation.z = Math.PI / 2;
      unditchLog.position.set(0, 1.24, -3.26); unditchLog.castShadow = true; chassis.add(unditchLog);
      for (const lx of [-0.95, 0.95]) {
        const strap = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.018, 6, 12), matSteel);
        strap.rotation.y = Math.PI / 2; strap.position.set(lx, 1.24, -3.26); chassis.add(strap);
      }
      for (const sx of [-1, 1]) {
        const tMat = sx < 0 ? matTaillightL : matTaillightR;
        const rLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 10), tMat);
        rLamp.rotation.x = Math.PI / 2; rLamp.position.set(sx * 1.32, 1.26, -3.14); chassis.add(rLamp);
      }

      // Front Idlers, Rear Sprockets & Gap-Free Closed-Loop Bouncing Tracks!
      const idlGeo = new THREE.CylinderGeometry(0.30, 0.30, 0.48, 14); idlGeo.rotateZ(Math.PI / 2);
      const sprGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.50, 12); sprGeo.rotateZ(Math.PI / 2);
      const trackIdlers = [], trackSprockets = [];
      for (const sx of [-1, 1]) {
        const idl = new THREE.Mesh(idlGeo, matSteel); idl.position.set(sx * 1.28, 0.88, 2.86); chassis.add(idl); trackIdlers.push(idl);
        const spr = new THREE.Mesh(sprGeo, matSteel); spr.position.set(sx * 1.28, 0.90, -2.84); chassis.add(spr); trackSprockets.push(spr);
      }
      const makeTrackSide = (sx) => {
        const tx = sx * 1.28;
        const loopSpans = [], cleats = [];
        for (let k = 0; k < 16; k++) {
          const seg = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.075, 1.0), matTrack);
          seg.castShadow = true; root.add(seg); loopSpans.push(seg);
        }
        for (let c = 0; c < 34; c++) {
          const cl = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.12), matGrouser);
          root.add(cl); cleats.push(cl);
        }
        return { sx, tx, loopSpans, cleats, isShilka: true };
      };
      trackSys = { left: makeTrackSide(-1), right: makeTrackSide(1), idlers: trackIdlers, sprockets: trackSprockets, isShilka: true };

      // 2. ICONIC LOW, WIDE, ROUNDED-CHEEK ZSU-23-4M TURRET!
      shilkaTurretPivot = new THREE.Group();
      shilkaTurretPivot.position.set(0, 1.48, -0.05);
      chassis.add(shilkaTurretPivot);

      // Turret ring race collar
      const ringCollar = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.22, 0.14, 24), matArmorDk);
      ringCollar.position.set(0, 0.06, -0.04); shilkaTurretPivot.add(ringCollar);

      // Main low-profile sloped rear/mid turret body (leaves front-center open for quad-gun trough!)
      const stV = [
        [-1.18, 0.10,  0.42], [ 1.18, 0.10,  0.42],
        [-1.26, 0.10, -0.45], [ 1.26, 0.10, -0.45],
        [-1.12, 0.10, -1.42], [ 1.12, 0.10, -1.42],
        [-0.98, 0.68,  0.34], [ 0.98, 0.68,  0.34],
        [-1.06, 0.68, -0.45], [ 1.06, 0.68, -0.45],
        [-0.94, 0.64, -1.30], [ 0.94, 0.64, -1.30]
      ];
      const stF = [
        [0,1,7,6], [0,6,8,2], [2,8,10,4], [1,3,9,7], [3,5,11,9], [4,10,11,5],
        [6,7,9,8], [8,9,11,10]
      ];
      const stMesh = this._buildFacetedMesh(stV, stF, matPaint, 0.35);
      stMesh.castShadow = true;
      shilkaTurretPivot.add(stMesh);

      // Iconic Left & Right Rounded-Top Forward Gun-Bay Sponsons (split around central 23mm gun trough!)
      for (const sx of [-1, 1]) {
        // Forward cheek armor wall flanking the quad cannon cradle
        const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 1.08), matPaint);
        cheek.position.set(sx * 0.80, 0.38, 0.84); cheek.castShadow = true; shilkaTurretPivot.add(cheek);
        // Rounded bulbous outer ammo/cooling blister (unmistakable Shilka turret silhouette!)
        const blister = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 1.34, 12), matPaint);
        blister.rotation.x = Math.PI / 2;
        blister.scale.set(0.86, 1.0, 0.72);
        blister.position.set(sx * 1.18, 0.42, 0.42); blister.castShadow = true; shilkaTurretPivot.add(blister);
        const blistFront = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), matPaint);
        blistFront.scale.set(0.84, 0.70, 0.75);
        blistFront.position.set(sx * 1.18, 0.42, 1.08); shilkaTurretPivot.add(blistFront);

        // Two Signature X-Stamped Turret Side Access Panels (exact image_2640bf.jpg cue!)
        for (const pz of [0.22, -0.58]) {
          const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.52), matArmorDk);
          pFrame.position.set(sx * 1.24, 0.34, pz); shilkaTurretPivot.add(pFrame);
          const pIn = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, 0.46), matPaint);
          pIn.position.set(sx * 1.245, 0.34, pz); shilkaTurretPivot.add(pIn);
          for (const ang of [0.58, -0.58]) {
            const xB = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.036, 0.46), matArmorDk);
            xB.position.set(sx * 1.252, 0.34, pz); xB.rotation.x = ang; shilkaTurretPivot.add(xB);
          }
        }

        // White Stenciled Tactical Number "401" on Turret Side Cheek!
        const numPl = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), matTacNum);
        numPl.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        numPl.position.set(sx * 1.38, 0.42, 0.52); shilkaTurretPivot.add(numPl);

        // Rear-side turret stowage box
        const sBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.46), matArmorDk);
        sBox.position.set(sx * 1.18, 0.36, -1.10); shilkaTurretPivot.add(sBox);
      }

      // Red Fire Extinguisher mounted on Left-Rear (+X) Turret Cheek (exact image_264124.jpg detail!)
      const fireExt = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.34, 10), matRedExt);
      fireExt.position.set(1.24, 0.38, -0.86); shilkaTurretPivot.add(fireExt);

      // Commander's Cupola w/ Spherical Optical Sight + Gunner's Hatch + Whip Antenna
      const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.16, 14), matPaint);
      cupola.position.set(0.44, 0.74, -0.05); shilkaTurretPivot.add(cupola);
      const optStem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.18, 10), matArmorDk);
      optStem.position.set(0.44, 0.88, 0.04); shilkaTurretPivot.add(optStem);
      const optHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), matPaint);
      optHead.position.set(0.44, 0.99, 0.04); shilkaTurretPivot.add(optHead);
      const optLens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 10), matOpticG);
      optLens.rotation.x = Math.PI / 2; optLens.position.set(0.44, 0.99, 0.14); shilkaTurretPivot.add(optLens);
      const gHatch = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.10, 12), matPaint);
      gHatch.position.set(-0.46, 0.72, -0.05); shilkaTurretPivot.add(gHatch);
      const turAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.016, 1.85, 6), matSteel);
      turAnt.position.set(0.78, 1.56, -0.45); shilkaTurretPivot.add(turAnt);

      // 3. 1RL33 "GUN DISH" (RPK-2 TOBOL) RADAR ON TWIN A-FRAME FOLDING MAST!
      const rPed = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.56), matArmorDk);
      rPed.position.set(0, 0.74, -0.96); shilkaTurretPivot.add(rPed);
      for (const sx of [-0.26, 0.26]) {
        const legF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.11), matArmorDk);
        legF.position.set(sx, 1.14, -0.84); legF.rotation.x = -0.16; shilkaTurretPivot.add(legF);
        const legR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.74, 0.11), matArmorDk);
        legR.position.set(sx, 1.14, -1.06); legR.rotation.x = 0.14; shilkaTurretPivot.add(legR);
      }

      shilkaRadarDish = new THREE.Group();
      shilkaRadarDish.position.set(0, 1.56, -0.94);
      // Heavy cylindrical elevation drum & electronics housing behind dish
      const rDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.56, 14), matArmorDk);
      rDrum.rotation.z = Math.PI / 2; rDrum.position.set(0, -0.04, -0.22); shilkaRadarDish.add(rDrum);
      const rTrans = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.36), matPaint);
      rTrans.position.set(0, 0.0, -0.22); shilkaRadarDish.add(rTrans);
      // Solid, thick, circular 1RL33 parabolic radome dish (authentic olive-green saucer silhouette!)
      const dishBody = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.62, 0.24, 24), matDish);
      dishBody.rotation.x = Math.PI / 2; dishBody.position.z = 0.08; dishBody.castShadow = true; shilkaRadarDish.add(dishBody);
      const dishDome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.34), matDishFace);
      dishDome.rotation.x = Math.PI / 2; dishDome.scale.set(1.0, 0.36, 1.0);
      dishDome.position.z = 0.12; shilkaRadarDish.add(dishDome);
      const dishRim = new THREE.Mesh(new THREE.TorusGeometry(0.67, 0.036, 8, 24), matArmorDk);
      dishRim.position.z = 0.20; shilkaRadarDish.add(dishRim);
      shilkaTurretPivot.add(shilkaRadarDish);

      // 4. QUAD 23mm 2A7 WATER-COOLED AUTOCANNONS IN CENTRAL RECESSED TROUGH!
      shilkaGunPitch = new THREE.Group();
      shilkaGunPitch.position.set(0, 0.44, 0.88);
      shilkaTurretPivot.add(shilkaGunPitch);

      const qMantlet = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.46, 0.62), matArmorDk);
      shilkaGunPitch.add(qMantlet);

      // Twin side stabilizer tie-bar frames linking upper & lower barrels (iconic Shilka gun cluster look!)
      for (const sx of [-0.26, 0.26]) {
        const tie1 = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, 0.08), matSteel);
        tie1.position.set(sx, 0, 1.28); shilkaGunPitch.add(tie1);
        const tie2 = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.26, 0.06), matSteel);
        tie2.position.set(sx, 0, 1.96); shilkaGunPitch.add(tie2);
      }

      shilkaBarrels = [];
      shilkaFlashes = [];
      var shilkaMuzzleTips = [];
      const bOffsets = [[-0.26, 0.11], [0.26, 0.11], [-0.26, -0.11], [0.26, -0.11]];
      const flashMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.94 });
      for (const [bx, by] of bOffsets) {
        const bGrp = new THREE.Group();
        bGrp.position.set(bx, by, 0);
        // Thick corrugated water-cooling jacket sleeve
        const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 1.18, 10), matArmorDk);
        jacket.rotation.x = Math.PI / 2; jacket.position.z = 0.68; bGrp.add(jacket);
        if (!matAutoBarrelHot) matAutoBarrelHot = matGunMetal.clone();
        // Long slender 2A7 23mm barrel tube
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 1.56, 10), matAutoBarrelHot);
        tube.rotation.x = Math.PI / 2; tube.position.z = 1.76; tube.castShadow = true; bGrp.add(tube);
        // Iconic flared conical 23mm flash suppressor
        const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.026, 0.22, 10), matGunMetal);
        cone.rotation.x = Math.PI / 2; cone.position.z = 2.60; bGrp.add(cone);
        const mTip = new THREE.Object3D();
        mTip.position.set(0, 0, 2.72);
        bGrp.add(mTip);
        shilkaMuzzleTips.push(mTip);
        const fl = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72, 6), flashMat);
        fl.rotation.x = Math.PI / 2; fl.position.z = 3.02; fl.visible = false; bGrp.add(fl);
        shilkaGunPitch.add(bGrp);
        shilkaBarrels.push(bGrp);
        shilkaFlashes.push(fl);
      }

      // 5. ZSU-23-4M4 TWIN-POD 4x IGLA-S / STRELA SAM LAUNCHERS (2 pods x 2 tubes on turret sides!)
      var shilkaSamTips = [];
      var shilkaSamMissiles = [];
      const matSamTube = new THREE.MeshStandardMaterial({ color: 0x3b4a30, roughness: 0.68, metalness: 0.25 });
      const matSamBand = new THREE.MeshStandardMaterial({ color: 0xe6b800, roughness: 0.45, metalness: 0.2 });
      const matSamSeeker = new THREE.MeshStandardMaterial({ color: 0xc1121f, roughness: 0.25, metalness: 0.55 });
      for (const sx of [-1, 1]) {
        const podGrp = new THREE.Group();
        podGrp.position.set(sx * 1.44, 0.62, -0.18);
        podGrp.rotation.x = -0.34; // Elevated ~20 deg for clean anti-air launch clearance!
        // Heavy steel side-mount cradle bracket
        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.52), matArmorDk);
        bracket.position.set(-sx * 0.12, -0.06, 0); podGrp.add(bracket);
        const railPlate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.88), matArmorDk);
        podGrp.add(railPlate);
        // 2 stacked Igla-S fiberglass launch tubes per side (4 total)
        for (const ty of [0.10, -0.10]) {
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 1.56, 12), matSamTube);
          tube.rotation.x = Math.PI / 2; tube.position.set(sx * 0.04, ty, 0.06); tube.castShadow = true;
          podGrp.add(tube);
          const band = new THREE.Mesh(new THREE.CylinderGeometry(0.059, 0.059, 0.09, 12), matSamBand);
          band.rotation.x = Math.PI / 2; band.position.set(sx * 0.04, ty, 0.56);
          podGrp.add(band);
          const rearCap = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.08, 12), matArmorDk);
          rearCap.rotation.x = Math.PI / 2; rearCap.position.set(sx * 0.04, ty, -0.71);
          podGrp.add(rearCap);
          // Visible missile seeker nosecone inside front lip (hides when tube fired!)
          const nose = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.18, 10), matSamSeeker);
          nose.rotation.x = Math.PI / 2; nose.position.set(sx * 0.04, ty, 0.88);
          podGrp.add(nose);
          shilkaSamMissiles.push(nose);
          // Exact 3D world firing point at front of launch tube
          const sTip = new THREE.Object3D();
          sTip.position.set(sx * 0.04, ty, 0.96);
          podGrp.add(sTip);
          shilkaSamTips.push(sTip);
        }
        shilkaTurretPivot.add(podGrp);
      }

      hoodPivot.position.set(0, 1.48, -1.30);
      const engDeckHatch = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.07, 1.24), matPaint);
      engDeckHatch.position.set(0, 0.04, -0.62); hoodPivot.add(engDeckHatch);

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
    shilkaMuzzleTips,
    shilkaSamTips,
    shilkaSamMissiles,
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("shilka", { arch: "military", style: "military_apc",   rhd: false, beltY: 1.44, roofY: 1.88, seatZ:  1.80, yFloor: 0.92, cabW: 1.74, windZ: 2.32, windY: 1.62, windTilt: -0.25, special: "t72_periscope" });
