// Auto-modularized vehicle builder: lambo_tractor (Toroferro R8.270 (Fat Ape's Tractor))
KK.VehicleBuilder.registerCar("lambo_tractor", function(ctx) {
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
      // LAMBORGHINI R8.270 DCR TRACTOR — 1:1 ACCURATE ITALIAN REDESIGN!
      // Sculpted Tapered Silver-Metallic Hood, 4-Light Upper Grille Row + 2 Lower
      // Work Lamps, 5 Angled Side Cooling Gills, Front Ballast Weight & Hitch,
      // Curved Black Front Fenders & Swept Silver/Black Rear Arch Fenders w/
      // Integrated Taillight Pods, Panoramic 4-Pillar Glass Cab, Contoured Roof
      // w/ Work Lights & Amber Beacons, A-Pillar Curved Exhaust Stack, 4-Step
      // Entry Ladder, Side Fuel Tank & Detailed Rear 3-Point Hydraulic Hitch!
      // ======================================================================
      plateText = "TORO-R8"; roundHL = false; hlY = 1.62; hlZ = 2.48; hlSpread = 0.42;

      matPaint.roughness = 0.20;
      matPaint.metalness = 0.34;
      const matBlackCab   = new THREE.MeshStandardMaterial({ color: 0x161a20, roughness: 0.36, metalness: 0.42 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x1a1e23, roughness: 0.88, metalness: 0.10 });
      const matSteel      = new THREE.MeshStandardMaterial({ color: 0x262b32, roughness: 0.52, metalness: 0.68 });
      const matBrightAlu  = new THREE.MeshStandardMaterial({ color: 0xd8e0e8, roughness: 0.24, metalness: 0.78 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matAmberBcn   = new THREE.MeshStandardMaterial({ color: 0xf5820a, emissive: 0x8a3a00, roughness: 0.18, transparent: true, opacity: 0.90 });
      const matWorkLight  = new THREE.MeshBasicMaterial({ color: 0xf8fcff });
      const matCabGlass   = new THREE.MeshStandardMaterial({
        color: 0x2a5a72, emissive: 0x05141e, emissiveIntensity: 0.18,
        roughness: 0.06, metalness: 0.62,
        transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide
      });

      // Procedural Rear "50" Speed-Limit Disc & "R8.270" Side Badge
      const spCv = document.createElement("canvas");
      spCv.width = 128; spCv.height = 128;
      const spCtx = spCv.getContext("2d");
      spCtx.clearRect(0, 0, 128, 128);
      spCtx.fillStyle = "#f4f6f8"; spCtx.beginPath(); spCtx.arc(64, 64, 56, 0, Math.PI * 2); spCtx.fill();
      spCtx.strokeStyle = "#181c20"; spCtx.lineWidth = 8; spCtx.stroke();
      spCtx.fillStyle = "#181c20"; spCtx.font = "900 58px sans-serif";
      spCtx.textAlign = "center"; spCtx.textBaseline = "middle";
      spCtx.fillText("50", 64, 68);
      const matSpeed50 = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(spCv), transparent: true, alphaTest: 0.12, roughness: 0.45, depthWrite: false
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matBlackCab, matMatteBlk, matSteel, matBrightAlu, matInteriorDk
      ];

      // 1. HEAVY CAST-IRON LOWER TRACTOR CHASSIS SPINE, FRONT BALLAST WEIGHT & FRONT HITCH!
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.56, 4.10), matSteel);
      spine.position.set(0, 0.96, 0.28); spine.castShadow = true; chassis.add(spine);

      // Front cast-iron ballast weight block + twin lower front 3-point hitch arms
      const fWeight = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.52, 0.48), matSteel);
      fWeight.position.set(0, 0.98, 2.54); fWeight.castShadow = true; chassis.add(fWeight);
      for (const sx of [-0.42, 0.42]) {
        const fArm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.56), matBlackCab);
        fArm.position.set(sx, 0.78, 2.74); fArm.rotation.x = -0.18; chassis.add(fArm);
      }

      // 2. SCULPTED TAPERED SILVER-METALLIC ITALIAN BONNET (z = -0.05 .. +2.48)!
      {
        const nU = 10;
        const hoodRings = [];
        const zList = [-0.05, 0.35, 0.85, 1.35, 1.85, 2.25, 2.48];
        for (let zi = 0; zi < zList.length; zi++) {
          const z = zList[zi];
          const u = (z + 0.05) / 2.53; // 0 at cab, 1 at nose tip
          const hw = 0.64 - 0.13 * Math.pow(u, 1.35);
          const yBot = 1.04 + 0.06 * u;
          const yTop = 2.14 - 0.30 * Math.pow(u, 1.35);
          const ring = [];
          for (let j = 0; j <= nU; j++) {
            const ang = Math.PI * (j / nU); // 0 (+X side) -> PI/2 (crown) -> PI (-X side)
            const cx = Math.cos(ang);
            const sy = Math.sin(ang);
            const px = cx * hw * (0.94 + 0.06 * Math.sin(ang));
            const py = yBot + (yTop - yBot) * Math.pow(sy, 0.62);
            ring.push([px, py, z]);
          }
          hoodRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(hoodRings, matPaint, true, 1.2, true));

        // Front Nose Grille Faceplate + 4 Iconic Upper Rectangular Headlights + Vertical Grille Slats + 2 Lower Work Lamps!
        const grBg = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.06), matBlackCab);
        grBg.position.set(0, 1.44, 2.46); grBg.rotation.x = -0.14; chassis.add(grBg);
        // 4 iconic upper-row rectangular headlights across top of grille (exact R8.270 signature!)
        for (let hi = 0; hi < 4; hi++) {
          const hx = -0.27 + hi * 0.18;
          const hMat = hi < 2 ? matHeadlightR : matHeadlightL;
          const hl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.04), hMat);
          hl.position.set(hx, 1.67, 2.46); hl.rotation.x = -0.14; chassis.add(hl);
        }
        // Vertical silver-grey radiator grille slats
        for (let si = -5; si <= 5; si++) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.36, 0.03), matPaint);
          slat.position.set(si * 0.072, 1.44, 2.49); slat.rotation.x = -0.14; chassis.add(slat);
        }
        // Twin lower recessed rectangular bumper work lights
        for (const sx of [-0.26, 0.26]) {
          const loL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.085, 0.04), matWorkLight);
          loL.position.set(sx, 1.18, 2.50); loL.rotation.x = -0.14; chassis.add(loL);
        }

        // 5 Iconic Angled Black Side Cooling Gills along both hood flanks!
        for (const sx of [-1, 1]) {
          const gPanel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 1.38), matBlackCab);
          gPanel.position.set(sx * 0.59, 1.54, 1.02); gPanel.rotation.y = sx * -0.05; chassis.add(gPanel);
          for (let gi = 0; gi < 5; gi++) {
            const gz = 0.50 + gi * 0.26;
            const gill = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.34, 0.065), matPaint);
            gill.position.set(sx * 0.595, 1.54, gz); gill.rotation.x = 0.34; chassis.add(gill);
          }
        }
      }

      // 3. PANORAMIC 4-PILLAR GLASS CAB, CONTOURED ROOF, WORK LIGHTS, AMBER BEACONS & A-PILLAR EXHAUST!
      const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.16, 1.88), matBlackCab);
      cabFloor.position.set(0, 1.52, -0.96); chassis.add(cabFloor);

      // Sleek overhanging silver-and-black contoured tractor roof canopy
      const roofLower = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.12, 2.06), matBlackCab);
      roofLower.position.set(0, 3.12, -0.96); roofLower.castShadow = true; chassis.add(roofLower);
      const roofUpper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.12, 1.98), matPaint);
      roofUpper.position.set(0, 3.23, -0.96); roofUpper.castShadow = true; chassis.add(roofUpper);

      // Front & Rear Recessed Roof Work Lights + Twin Amber Rotating Beacons on Stalks!
      for (const sx of [-0.62, 0.62]) {
        const fWl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), matWorkLight);
        fWl.position.set(sx, 3.14, 0.08); chassis.add(fWl);
        const rWl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), matWorkLight);
        rWl.position.set(sx, 3.14, -2.00); chassis.add(rWl);
        const bStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.24, 8), matBlackCab);
        bStalk.position.set(sx * 1.48, 3.28, -0.22); chassis.add(bStalk);
        const bDome = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.074, 0.16, 12), matAmberBcn);
        bDome.position.set(sx * 1.48, 3.46, -0.22); chassis.add(bDome);
      }

      // 4 Slim Gloss-Black Structural Pillars + Panoramic Wrap Glass!
      for (const [cx, cz] of [[-0.84, -0.06], [0.84, -0.06], [-0.84, -1.86], [0.84, -1.86]]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.095, 1.56, 0.095), matBlackCab);
        post.position.set(cx, 2.34, cz); post.castShadow = true; chassis.add(post);
      }
      const fGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 1.48), matCabGlass);
      fGlass.position.set(0, 2.34, -0.04); chassis.add(fGlass);
      const rGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 1.48), matCabGlass);
      rGlass.rotation.y = Math.PI; rGlass.position.set(0, 2.34, -1.88); chassis.add(rGlass);
      for (const sx of [-1, 1]) {
        const sGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 1.48), matCabGlass);
        sGlass.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        sGlass.position.set(sx * 0.85, 2.34, -0.96); chassis.add(sGlass);
        // Tubular outrigger tractor mirrors
        const mArm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 6), matBlackCab);
        mArm.rotation.z = Math.PI / 2; mArm.position.set(sx * 1.02, 2.94, -0.08); chassis.add(mArm);
        const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.30, 0.06), matBlackCab);
        mHead.position.set(sx * 1.18, 2.94, -0.08); chassis.add(mHead);
      }

      // Iconic Right-Side (-X) Vertical Matte-Black Exhaust Stack hugging A-Pillar w/ Angled Rain Tip!
      const exhPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 1.72, 12), matMatteBlk);
      exhPipe.position.set(-0.98, 2.48, 0.08); exhPipe.castShadow = true; chassis.add(exhPipe);
      const exhTip = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.085, 0.26, 10), matMatteBlk);
      exhTip.position.set(-1.04, 3.38, 0.08); exhTip.rotation.z = 0.42; chassis.add(exhTip);

      // Left-Side (+X) 4-Step Angled Aluminum Cab Entry Ladder + Molded Black Diesel Fuel Tank!
      const fTank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.72), matMatteBlk);
      fTank.position.set(0.84, 1.18, 0.14); fTank.castShadow = true; chassis.add(fTank);
      for (const lz of [-0.14, -0.54]) {
        const sRail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.05, 0.05), matBlackCab);
        sRail.position.set(0.96, 1.08, lz); sRail.rotation.z = 0.22; chassis.add(sRail);
      }
      for (let si = 0; si < 4; si++) {
        const rung = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.42), matBrightAlu);
        rung.position.set(1.06 - si * 0.06, 0.66 + si * 0.24, -0.34); chassis.add(rung);
      }

      // 4. CURVED FRONT FENDERS, SWEPT SILVER/BLACK REAR ARCH FENDERS w/ TAILLIGHT PODS & 3-POINT REAR HITCH!
      const fWz = (spec.wheels && spec.wheels.length > 0) ? spec.wheels[0].z : 1.56;
      const rWz = (spec.wheels && spec.wheels.length > 0) ? spec.wheels[spec.wheels.length - 1].z : -1.32;
      for (const sx of [-1, 1]) {
        // Curved black front mudguard over front tire
        const fGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.56, 14, 1, true, -0.75, 1.50), matMatteBlk);
        fGuard.rotation.z = Math.PI / 2;
        fGuard.position.set(sx * 1.14, 0.78, fWz); chassis.add(fGuard);

        // Iconic Swept Silver-and-Black Curved Rear Arch Fender wrapping over massive rear tire!
        const rArchSilver = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.62, 18, 1, true, -0.95, 1.85), matPaint);
        rArchSilver.rotation.z = Math.PI / 2;
        rArchSilver.position.set(sx * 1.24, 1.02, rWz); rArchSilver.castShadow = true; chassis.add(rArchSilver);
        const rArchTrim = new THREE.Mesh(new THREE.CylinderGeometry(1.195, 1.195, 0.14, 18, 1, true, -0.95, 1.85), matBlackCab);
        rArchTrim.rotation.z = Math.PI / 2;
        rArchTrim.position.set(sx * 1.50, 1.02, rWz); chassis.add(rArchTrim);

        // Integrated Oval Rear Taillight/Turn Pod on Rear Fender Tip (exact image_265acd.jpg!)
        const tMat = sx < 0 ? matTaillightL : matTaillightR;
        const tlPod = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.10), matBlackCab);
        tlPod.position.set(sx * 1.24, 1.98, rWz - 0.88); chassis.add(tlPod);
        const tlRed = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.04), tMat);
        tlRed.position.set(sx * 1.29, 1.98, rWz - 0.93); chassis.add(tlRed);
        const tlAmb = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.04), matAmberBcn);
        tlAmb.position.set(sx * 1.18, 1.98, rWz - 0.93); chassis.add(tlAmb);
      }

      // Rear Cab Fascia + "50" Speed Disc + Heavy 3-Point Hydraulic Rear Hitch Assembly!
      const rFascia = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.56, 0.12), matBlackCab);
      rFascia.position.set(0, 1.72, -1.94); chassis.add(rFascia);
      const spDisc = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.26), matSpeed50);
      spDisc.rotation.y = Math.PI; spDisc.position.set(0.26, 1.66, -2.01); chassis.add(spDisc);

      const hitchBlock = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.84, 0.44), matSteel);
      hitchBlock.position.set(0, 1.04, -2.06); hitchBlock.castShadow = true; chassis.add(hitchBlock);
      // Central top-link turnbuckle + twin lower hydraulic draft arms + lift cylinders
      const topLink = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.58, 8), matBrightAlu);
      topLink.rotation.x = Math.PI / 2 - 0.24; topLink.position.set(0, 1.38, -2.36); chassis.add(topLink);
      for (const sx of [-0.36, 0.36]) {
        const dArm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.72), matBlackCab);
        dArm.position.set(sx, 0.78, -2.42); chassis.add(dArm);
        const hCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.52, 8), matSteel);
        hCyl.position.set(sx, 1.12, -2.30); chassis.add(hCyl);
      }

      hoodPivot.position.set(0, 2.14, -0.05);
      const hPanel = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.06, 2.18), matPaint);
      hPanel.position.set(0, 0.02, 1.08); hoodPivot.add(hPanel);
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
