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
      // LAMBORGHINI R8.270 DCR TRACTOR — 1:1 ACCURATE ITALIAN OVERHAUL!
      // Cohesive curved bonnet + solid end-caps + zero hoodPivot clipping,
      // closed cab walls/floor/rear bulkhead, larger front tires with true
      // concentric top-arc front & rear fenders, properly oriented taillights,
      // work lights & beacons, and solid rear 3-point hitch!
      // ======================================================================
      plateText = "TORO-R8"; roundHL = false; hlY = 1.62; hlZ = 2.48; hlSpread = 0.42;

      // Enlarge front tires if spec.wheels is defined (tractor front ag-tires ~0.72m radius)
      const fWheel = (spec.wheels && spec.wheels.length > 0) ? spec.wheels[0] : null;
      const rWheel = (spec.wheels && spec.wheels.length > 0) ? spec.wheels[spec.wheels.length - 1] : null;
      if (fWheel) {
        const targetFrontRad = Math.max(fWheel.radius || 0.56, 0.72);
        fWheel.radius = targetFrontRad;
        if (fWheel.width) fWheel.width = Math.max(fWheel.width, 0.48);
        if (spec.wheels.length >= 2 && spec.wheels[1].z === fWheel.z) {
          spec.wheels[1].radius = targetFrontRad;
          if (spec.wheels[1].width) spec.wheels[1].width = Math.max(spec.wheels[1].width, 0.48);
        }
      }
      const fWz  = fWheel ? fWheel.z : 1.56;
      const fWy  = fWheel ? (fWheel.y !== undefined ? fWheel.y : fWheel.radius) : 0.72;
      const fRad = fWheel ? (fWheel.radius || 0.72) : 0.72;
      const fWx  = fWheel ? Math.abs(fWheel.x || 1.12) : 1.12;

      const rWz  = rWheel ? rWheel.z : -1.32;
      const rWy  = rWheel ? (rWheel.y !== undefined ? rWheel.y : rWheel.radius) : 0.98;
      const rRad = rWheel ? (rWheel.radius || 0.98) : 0.98;
      const rWx  = rWheel ? Math.abs(rWheel.x || 1.24) : 1.24;

      matPaint.roughness = 0.20;
      matPaint.metalness = 0.34;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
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

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const bonnetProfile = (z) => {
        const u = clamp01((z + 0.05) / 2.53);
        const hw = 0.64 - 0.13 * Math.pow(u, 1.35);
        const yBot = 1.04 + 0.06 * u;
        const yTop = 2.14 - 0.30 * Math.pow(u, 1.35);
        return { u, hw, yBot, yTop };
      };
      const bonnetPoint = (z, ang) => {
        const { hw, yBot, yTop } = bonnetProfile(z);
        const cx = Math.cos(ang);
        const sy = Math.sin(ang);
        const px = cx * hw * (0.94 + 0.06 * sy);
        const py = yBot + (yTop - yBot) * Math.pow(sy, 0.62);
        return [px, py, z];
      };

      // Helper: build a true concentric curved fender arch over the TOP of a tire (theta from +Y=0 forward/backward)
      const buildTireFender = (cx, cy, cz, innerR, thickness, width, thetaStart, thetaEnd, segs, mat) => {
        const rings = [];
        const outerR = innerR + thickness;
        for (let i = 0; i <= segs; i++) {
          const t = i / segs;
          const th = thetaStart + (thetaEnd - thetaStart) * t; // 0 = top (+Y), + = forward (+Z), - = rear (-Z)
          const sy = Math.cos(th);
          const sz = Math.sin(th);
          const yIn = cy + innerR * sy, zIn = cz + innerR * sz;
          const yOut = cy + outerR * sy, zOut = cz + outerR * sz;
          const xL = cx - width * 0.5, xR = cx + width * 0.5;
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

      // 1. HEAVY CAST-IRON LOWER TRACTOR CHASSIS SPINE, FRONT BALLAST WEIGHT & FRONT HITCH
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.56, 4.10), matSteel);
      spine.position.set(0, 0.96, 0.28); spine.castShadow = true; chassis.add(spine);

      const fWeight = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.52, 0.48), matSteel);
      fWeight.position.set(0, 0.98, 2.54); fWeight.castShadow = true; chassis.add(fWeight);
      for (const sx of [-0.42, 0.42]) {
        const fArm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.56), matBlackCab);
        fArm.position.set(sx, 0.78, 2.74); fArm.rotation.x = 0.18; chassis.add(fArm);
      }

      // 2. SCULPTED TAPERED SILVER-METALLIC BONNET + HOOD PIVOT LID + CLOSED UNDERSIDE
      {
        const nU = 12;
        const zList = [-0.05, 0.35, 0.85, 1.35, 1.85, 2.25, 2.48];
        const hoodRings = zList.map((z) => {
          const ring = [];
          for (let j = 0; j <= nU; j++) {
            ring.push(bonnetPoint(z, Math.PI * (j / nU)));
          }
          return ring;
        });
        chassis.add(this._buildSmoothLoft(hoodRings, matPaint, true, 1.2, true));
        const hoodUnder = hoodRings.map((r) => r.map((p) => [p[0] * 0.97, Math.max(1.02, p[1] - 0.03), p[2]]));
        chassis.add(this._buildSmoothLoft(hoodUnder, matInteriorDk, false, 1.0, false));

        const hPivotY = bonnetProfile(-0.05).yTop + 0.008;
        hoodPivot.position.set(0, hPivotY, -0.05);
        hoodPivot.rotation.x = 0;
        const pivotRings = zList.map((z) => {
          const lz = z + 0.05;
          const ring = [];
          for (let j = 2; j <= nU - 2; j++) {
            const pt = bonnetPoint(z, Math.PI * (j / nU));
            ring.push([pt[0] * 0.99, pt[1] - hPivotY + 0.004, lz]);
          }
          return ring;
        });
        hoodPivot.add(this._buildSmoothLoft(pivotRings, matPaint, true, 1.0, true));

        // Front Nose Grille Faceplate + 4 Upper Headlights + Vertical Slats + 2 Lower Work Lamps
        const grBg = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.64, 0.06), matBlackCab);
        grBg.position.set(0, 1.44, 2.46); grBg.rotation.x = 0.12; chassis.add(grBg);
        for (let hi = 0; hi < 4; hi++) {
          const hx = -0.27 + hi * 0.18;
          const hMat = hi < 2 ? matHeadlightR : matHeadlightL;
          const hl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.04), hMat);
          hl.position.set(hx, 1.67, 2.47); hl.rotation.x = 0.12; chassis.add(hl);
        }
        for (let si = -5; si <= 5; si++) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.36, 0.03), matPaint);
          slat.position.set(si * 0.072, 1.44, 2.495); slat.rotation.x = 0.12; chassis.add(slat);
        }
        for (const sx of [-0.26, 0.26]) {
          const loL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.085, 0.04), matWorkLight);
          loL.position.set(sx, 1.18, 2.50); loL.rotation.x = 0.12; chassis.add(loL);
        }

        // 5 Angled Black Side Cooling Gills along both hood flanks
        for (const sx of [-1, 1]) {
          for (let gi = 0; gi < 5; gi++) {
            const gz = 0.50 + gi * 0.26;
            const gPt = bonnetPoint(gz, sx > 0 ? 0.35 : Math.PI - 0.35);
            const gill = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.32, 0.065), matBlackCab);
            gill.position.set(gPt[0] + sx * 0.012, gPt[1] - 0.05, gz);
            gill.rotation.x = 0.34;
            chassis.add(gill);
          }
        }
      }

      // 3. PANORAMIC 4-PILLAR GLASS CAB, ENCLOSED WALLS, CONTOURED ROOF, WORK LIGHTS, BEACONS & EXHAUST
      const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.16, 1.88), matBlackCab);
      cabFloor.position.set(0, 1.52, -0.96); chassis.add(cabFloor);

      const cabRearBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.62, 0.10), matInteriorDk);
      cabRearBulkhead.position.set(0, 1.86, -1.86); chassis.add(cabRearBulkhead);
      for (const sx of [-1, 1]) {
        const cabLowerSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 1.82), matInteriorDk);
        cabLowerSide.position.set(sx * 0.84, 1.84, -0.96); chassis.add(cabLowerSide);
      }

      const roofLower = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.12, 2.06), matBlackCab);
      roofLower.position.set(0, 3.12, -0.96); roofLower.castShadow = true; chassis.add(roofLower);
      const roofUpper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.12, 1.98), matPaint);
      roofUpper.position.set(0, 3.23, -0.96); roofUpper.castShadow = true; chassis.add(roofUpper);

      for (const sx of [-0.62, 0.62]) {
        const fWl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), matWorkLight);
        fWl.position.set(sx, 3.14, 0.08); chassis.add(fWl);
        const rWl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), matWorkLight);
        rWl.position.set(sx, 3.14, -2.00); chassis.add(rWl);
        const bStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.24, 8), matBlackCab);
        bStalk.position.set(sx * 0.78, 3.38, -1.78); chassis.add(bStalk);
        const bDome = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.074, 0.16, 12), matAmberBcn);
        bDome.position.set(sx * 0.78, 3.56, -1.78); chassis.add(bDome);
      }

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
        const mArm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 6), matBlackCab);
        mArm.rotation.z = Math.PI / 2; mArm.position.set(sx * 1.02, 2.94, -0.08); chassis.add(mArm);
        const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.30, 0.06), matBlackCab);
        mHead.position.set(sx * 1.18, 2.94, -0.08); chassis.add(mHead);
      }

      const exhPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 1.72, 12), matMatteBlk);
      exhPipe.position.set(-0.98, 2.48, 0.08); exhPipe.castShadow = true; chassis.add(exhPipe);
      const exhTip = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.085, 0.26, 10), matMatteBlk);
      exhTip.position.set(-1.02, 3.38, 0.08); exhTip.rotation.z = -0.35; chassis.add(exhTip);

      const fTank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.72), matMatteBlk);
      fTank.position.set(0.84, 1.18, 0.14); fTank.castShadow = true; chassis.add(fTank);
      for (const lz of [-0.14, -0.54]) {
        const sRail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.05, 0.05), matBlackCab);
        sRail.position.set(0.96, 1.08, lz); sRail.rotation.z = -0.22; chassis.add(sRail);
      }
      for (let si = 0; si < 4; si++) {
        const rung = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.42), matBrightAlu);
        rung.position.set(1.06 - si * 0.06, 0.66 + si * 0.24, -0.34); chassis.add(rung);
      }

      // 4. TRUE TOP-ARC CURVED FRONT & REAR FENDERS (CONCENTRIC WITH WHEELS, ZERO SIDEWAYS TILT!)
      for (const sx of [-1, 1]) {
        // Front mudguard hugging top of enlarged front tire (theta -0.82 to +0.82 rad around +Y crown)
        const fInnerR = fRad + 0.09;
        const fGuard = buildTireFender(sx * fWx, fWy, fWz, fInnerR, 0.032, 0.56, -0.82, 0.82, 16, matMatteBlk);
        chassis.add(fGuard);
        // Front fender mounting bracket arm to axle hub
        const fBracket = new THREE.Mesh(new THREE.BoxGeometry(0.05, fInnerR * 0.85, 0.06), matSteel);
        fBracket.position.set(sx * (fWx - 0.22), fWy + fInnerR * 0.42, fWz);
        chassis.add(fBracket);

        // Swept Silver-and-Black Rear Arch Fender wrapping cleanly over top of rear tire (-1.05 to +0.95 rad)
        const rInnerR = rRad + 0.14;
        const rArchSilver = buildTireFender(sx * rWx, rWy, rWz, rInnerR, 0.042, 0.62, -1.08, 0.95, 20, matPaint);
        chassis.add(rArchSilver);
        const rArchTrim = buildTireFender(sx * (rWx + 0.28), rWy, rWz, rInnerR - 0.01, 0.048, 0.14, -1.08, 0.95, 20, matBlackCab);
        chassis.add(rArchTrim);

        // Integrated Rear Taillight/Turn Pod mounted cleanly on the rear tip of the swept rear fender!
        const tMat = sx < 0 ? matTaillightL : matTaillightR;
        const tipAngle = -1.05;
        const podR = rInnerR + 0.04;
        const podY = rWy + podR * Math.cos(tipAngle);
        const podZ = rWz + podR * Math.sin(tipAngle);
        const tlPod = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.10), matBlackCab);
        tlPod.position.set(sx * rWx, podY, podZ); chassis.add(tlPod);
        const tlRed = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.04), tMat);
        tlRed.position.set(sx * (rWx + 0.05), podY, podZ - 0.055); chassis.add(tlRed);
        const tlAmb = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.04), matAmberBcn);
        tlAmb.position.set(sx * (rWx - 0.06), podY, podZ - 0.055); chassis.add(tlAmb);
      }

      const rFascia = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.56, 0.12), matBlackCab);
      rFascia.position.set(0, 1.72, -1.94); chassis.add(rFascia);
      const spDisc = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.26), matSpeed50);
      spDisc.rotation.y = Math.PI; spDisc.position.set(0.26, 1.66, -2.01); chassis.add(spDisc);

      const hitchBlock = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.84, 0.44), matSteel);
      hitchBlock.position.set(0, 1.04, -2.06); hitchBlock.castShadow = true; chassis.add(hitchBlock);
      const topLink = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.58, 8), matBrightAlu);
      topLink.rotation.x = Math.PI / 2 - 0.24; topLink.position.set(0, 1.38, -2.36); chassis.add(topLink);
      for (const sx of [-0.36, 0.36]) {
        const dArm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.72), matBlackCab);
        dArm.position.set(sx, 0.78, -2.42); chassis.add(dArm);
        const hCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.52, 8), matSteel);
        hCyl.position.set(sx, 1.12, -2.30); chassis.add(hCyl);
      }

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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("lambo_tractor", { arch: "special",  style: "ancient_soviet", rhd: false, beltY: 1.68, roofY: 3.12, seatZ: -0.95, yFloor: 1.56, cabW: 1.80, windZ: -0.05, windY: 2.38, windTilt: -0.08, special: "tractor" });
