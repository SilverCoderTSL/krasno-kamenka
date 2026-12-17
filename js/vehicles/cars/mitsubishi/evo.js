// Auto-modularized vehicle builder: evo (2005 Molibition Revolution IX (CT9A))
KK.VehicleBuilder.registerCar("evo", function(ctx) {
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
      // PHASE 1: 2005 MOLIBITION REVOLUTION IX (CT9A LANCER EVO IX) — BLUEPRINT 1:1!
      // Length: 4,490 mm | Width: 1,770 mm | Height: 1,450 mm | Wheelbase: 2,625 mm | Track: 1,515 mm
      // 360° Watertight Seamless Unibody (ZERO front/rear corner gaps!), Crisp Full-Length
      // Beltline Crease, Evo IX Bumper w/ Twin Oval Intercooler Ducts + Huge FMIC + Carbon Lip,
      // Inverted-Trapezoid Upper Grille, Sharp Smoked Multi-Projector Headlights, Recessed Mesh
      // Hood Extractor, Roof Vortex Generators, Rear Wiper, Tall Tapered-Endplate Carbon Wing &
      // Iconic Triangular Altezza Clear/Smoked Dual-Ruby-Circle Taillights!
      // ======================================================================
      plateText = "EVO-IX"; roundHL = false; hlY = 0.62; hlZ = 2.18; hlSpread = 0.65;
      const w = spec.bodyWidth; // 1.770 m exact

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.26;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matGlossCarbon = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._getCarbonWeaveTex(), roughness: 0.22, metalness: 0.34 });
      const matHoneycomb   = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._getHoneycombTex(), roughness: 0.78, metalness: 0.20 });
      const matJetBlack    = new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.15, metalness: 0.44 });
      const matMatteBlk    = new THREE.MeshStandardMaterial({ color: 0x171b22, roughness: 0.86, metalness: 0.10 });
      const matInteriorDk  = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matFmicSilver  = new THREE.MeshStandardMaterial({ color: 0xc2cbd6, roughness: 0.34, metalness: 0.78 });
      const matSmokedLens  = new THREE.MeshStandardMaterial({ color: 0x1b2028, roughness: 0.16, metalness: 0.62 });
      const matClearAltez  = new THREE.MeshStandardMaterial({ color: 0xd8e2ee, roughness: 0.12, metalness: 0.68 });
      const matRedBadge    = new THREE.MeshStandardMaterial({ color: 0xd91822, roughness: 0.24, metalness: 0.35 });
      const matAmber       = new THREE.MeshBasicMaterial({ color: 0xff8c08 });
      const matRedRefl     = new THREE.MeshBasicMaterial({ color: 0xc8121c });
      const matHeadGlass   = new THREE.MeshStandardMaterial({ color: 0xe2f3ff, roughness: 0.06, metalness: 0.30, transparent: true, opacity: 0.26, depthWrite: false });
      const matEvoGlass    = new THREE.MeshStandardMaterial({
        color: 0x3b8ec4, emissive: 0x092438, emissiveIntensity: 0.22,
        roughness: 0.06, metalness: 0.66, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matGlossCarbon, matJetBlack, matMatteBlk, matInteriorDk, matSmokedLens
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      // Blueprint CT9A Plan Width (1,770mm max across blistered rear fenders; crisp boxy rally-sedan corners!)
      const eHW = (z) => {
        let hw = 0.852;
        hw += 0.028 * Math.exp(-Math.pow((z - 1.345) / 0.44, 2)); // Blistered aluminum front fender (~0.880m)
        hw += 0.033 * Math.exp(-Math.pow((z + 1.280) / 0.48, 2)); // Wide boxy CT9A rear quarter = 0.885m (1,770mm!)
        hw -= 0.012 * Math.exp(-Math.pow((z - 0.02) / 0.58, 2));
        if (z > 1.72) hw -= 0.095 * Math.pow(clamp01((z - 1.72) / 0.44), 1.9);
        if (z < -1.72) hw -= 0.088 * Math.pow(clamp01((-1.72 - z) / 0.44), 1.9);
        return hw;
      };
      // Blueprint CT9A Beltline: sharp straight horizontal wedge sloping firmly down to low aggressive nose (y=0.65)!
      const eBeltY = (z, isEnd, tx = 0) => {
        if (isEnd === "front") return 0.648 + 0.022 * (tx * tx);
        if (isEnd === "rear")  return 0.915 + 0.014 * (1 - tx * tx);
        if (z >= 0.84) {
          const u = clamp01((z - 0.84) / (2.14 - 0.84));
          return 0.875 - 0.205 * Math.pow(u, 1.18); // crisp straight Evo wedge nose!
        } else if (z >= -1.64) {
          return 0.875 + 0.048 * sstep(0.0, 1.0, (0.84 - z) / 2.48); // clean rising shoulder to upright trunk (0.923m)
        }
        return 0.923 - 0.008 * clamp01((-1.64 - z) / 0.50);
      };
      const eBotY = (z, isEnd) => {
        if (isEnd === "front") return 0.145;
        if (isEnd === "rear")  return 0.215;
        let y = 0.155;
        if (z > 1.88) y -= 0.010 * sstep(1.88, 2.14, z); // Evo IX lower front chin skirt drops crisp & low!
        else if (z < -1.86) y += 0.060 * sstep(-1.86, -2.14, z);
        const df = Math.abs(z - 1.345); if (df < 0.382) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.382 * 0.382 - df * df)));
        const dr = Math.abs(z + 1.280); if (dr < 0.382) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.382 * 0.382 - dr * dr)));
        return y;
      };
      const eTopInX = (z) => (z > 0.84 ? (0.71 - 0.06 * clamp01((z - 0.84) / 1.30)) : 0.72);
      const eHoodY = (px, lz) => {
        const wz = 0.84 + lz;
        const uZ = clamp01(lz / 1.40);
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, eTopInX(Math.min(2.14, wz)) + 0.02)));
        const noseBlend = sstep(0.75, 1.0, uZ);
        // Subtle twin V-creases flanking the recessed Evo hood mesh vent (image_09fc85.jpg!)
        const vRidge = 0.007 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow((Math.abs(tx) - 0.56) / 0.10, 2));
        return (eBeltY(Math.min(2.14, wz), false) - 0.875) + (0.018 * (1 - noseBlend) + 0.010 * noseBlend) * (1 - tx * tx) + vRidge - 0.014 * Math.pow(noseBlend, 1.5);
      };

      const sideZ = [
        -2.14, -2.00, -1.84, -1.68,
        -1.662, -1.625, -1.565, -1.490, -1.395, -1.280, -1.165, -1.070, -0.995, -0.935, -0.898,
        -0.870, -0.50, -0.10, 0.30, 0.66, 0.84, 0.94,
        0.963, 1.000, 1.055, 1.135, 1.230, 1.345, 1.460, 1.555, 1.635, 1.690, 1.727,
        1.76, 1.90, 2.02, 2.14
      ];

      // 1. SINGLE 360° WATERTIGHT SEAMLESS CT9A EVO IX UNIBODY HULL (ZERO PANEL GAPS!)
      const perim = this._sampleCarPerimeter({
        zFrontStart: 2.14, zFrontTip: 2.245,
        zRearStart: -2.14, zRearTip: -2.245,
        sideZList: sideZ, hwFn: eHW, beltFn: eBeltY, botFn: eBotY, topInXFn: eTopInX,
        topYFn: (xIn, zIn, kind, tx) => {
          if (kind === "front") return 0.648 + 0.020 * (tx * tx);
          if (kind === "rear")  return 0.915 + 0.014 * (1 - tx * tx);
          return (zIn > 0.84) ? (0.875 + eHoodY(xIn, zIn - 0.84)) : (eBeltY(zIn, false) - 0.006);
        },
        // Crisp full-length horizontal CT9A character crease running headlight -> taillight (image_09fc63.jpg!)
        creaseFn: (z, isEnd) => (!isEnd ? { y: 0.72 + 0.04 * clamp01((0.8 - z) / 2.4), amt: 0.014 } : null),
        isArchFn: (z) => (Math.abs(z - 1.345) < 0.382) || (Math.abs(z + 1.280) < 0.382),
        bulgeSide: 0.020, bulgeEnd: 0.022, nEnd: 14
      });
      chassis.add(this._buildSeamlessPerimeterHull(perim.pts, matPaint, 1.2));

      // Rolled inner wheel arches, crisp flat CT9A side skirts, handles, side markers & square-ish Evo mirrors!
      for (const sx of [-1, 1]) {
        for (const az of [1.345, -1.280]) {
          const aRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1 - ai / 18);
            const pz = az + Math.cos(ang) * 0.382, py = 0.295 + Math.sin(ang) * 0.382;
            const xO = eHW(pz) - 0.010;
            aRings.push([[sx * xO, py, pz], [sx * (xO - 0.088), py - 0.010, pz]]);
          }
          chassis.add(this._buildSmoothLoft(aRings, matJetBlack, sx < 0, 1.0, false));
        }
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.090, 1.80), matPaint);
        skirt.position.set(sx * 0.845, 0.195, 0.03); chassis.add(skirt);
        for (const hz of [0.10, -0.70]) {
          const dh = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.030, 0.135), matPaint);
          dh.position.set(sx * (eHW(hz) + 0.008), 0.775, hz); chassis.add(dh);
        }
        // Clear oval front fender repeater & red rear bumper side marker (image_09fc63.jpg!)
        const fRep = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.022, 0.052), matClearAltez);
        fRep.position.set(sx * (eHW(0.84) + 0.006), 0.675, 0.84); chassis.add(fRep);
        const rSide = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.032, 0.115), matRedRefl);
        rSide.position.set(sx * (eHW(-1.90) + 0.006), 0.525, -1.90); chassis.add(rSide);

        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.79, 0.915, 0.52);
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.032, 0.055), matJetBlack);
        st.position.set(sx * 0.025, -0.020, 0); st.rotation.z = sx * 0.30; mGrp.add(st);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.105, 0.115), matPaint);
        cap.position.set(sx * 0.098, 0.015, -0.01); mGrp.add(cap);
        chassis.add(mGrp);
      }

      // 2. UNMISTAKABLE EVO IX FRONT FASCIA (image_09fc85.jpg!):
      //    Huge Rectangular FMIC Mouth + Twin Signature Oval Bumper Ducts + Twin Horizontal Slots +
      //    Inverted-Trapezoid Black Mesh Grille w/ 3-Diamond Emblem + Razor-Sharp Smoked Headlights!
      {
        const nFX = 16;
        // Gloss-Carbon Front Chin Lip
        const lipRings = [];
        for (let j = 0; j <= nFX; j++) {
          const tx = -1 + (2 * j) / nFX;
          const xW = tx * (perim.fCornerHW + 0.028), zTip = perim.fZ(tx) + 0.038;
          lipRings.push([[xW, 0.155, zTip - 0.22], [xW, 0.152, zTip], [xW, 0.122, zTip + 0.008], [xW, 0.122, zTip - 0.22]]);
        }
        chassis.add(this._buildSmoothLoft(lipRings, matGlossCarbon, true, 1.0, true));

        // Center Lower FMIC Radiator Mouth (Gleaming Silver Intercooler behind dark mesh!)
        const fmicRings = [];
        for (let j = 0; j <= 8; j++) {
          const tx = -0.38 + (0.76 * j) / 8;
          const xW = tx * perim.fCornerHW, zG = perim.fZ(tx) + 0.025;
          fmicRings.push([[xW, 0.185, zG], [xW, 0.385, zG]]);
        }
        chassis.add(this._buildSmoothLoft(fmicRings, matFmicSilver, false, 1.0, false));
        chassis.add(this._buildSmoothLoft(fmicRings.map(r => r.map(p => [p[0], p[1], p[2] + 0.004])), matHoneycomb, false, 1.0, false));

        // Twin Slim Horizontal Bumper Cooling Slots right above the FMIC (exact Evo IX bumper cue in image_09fc85.jpg!)
        for (const sx of [-1, 1]) {
          const slot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.025), matJetBlack);
          slot.position.set(sx * 0.15, 0.422, 2.264); chassis.add(slot);
        }

        // Inverted-Trapezoid Upper Black-Mesh Mitsubishi Grille + Chrome 3-Diamond Emblem!
        const upG = [];
        for (let j = 0; j <= 8; j++) {
          const tx = -0.44 + (0.88 * j) / 8;
          const xW = tx * perim.fCornerHW, zG = perim.fZ(tx) + 0.026;
          const botLift = Math.pow(Math.abs(tx) / 0.44, 1.6) * 0.028;
          upG.push([[xW, 0.495 + botLift, zG], [xW, 0.618, zG - 0.004]]);
        }
        chassis.add(this._buildSmoothLoft(upG, matHoneycomb, false, 1.0, false));
        // Chrome 3-diamond emblem centered in upper grille
        for (const [dx, dy, rz] of [[0, 0.024, 0], [-0.026, -0.014, 0.55], [0.026, -0.014, -0.55]]) {
          const dm = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.036, 0.014), matChrome);
          dm.position.set(dx, 0.545 + dy, 2.275); dm.rotation.z = rz; chassis.add(dm);
        }

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          // SIGNATURE EVO IX OVAL LOWER INTERCOOLER-PIPE DUCT (`O` hole flanking FMIC — image_09fc85.jpg!)
          const txO = sx * 0.48;
          const ovalRim = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.011, 8, 16), matPaint);
          ovalRim.scale.set(1.30, 0.72, 1.0);
          ovalRim.position.set(txO * perim.fCornerHW, 0.232, perim.fZ(txO) + 0.026);
          ovalRim.rotation.y = sx * 0.14; chassis.add(ovalRim);
          const ovalHole = new THREE.Mesh(new THREE.CircleGeometry(0.042, 14), matJetBlack);
          ovalHole.scale.set(1.26, 0.68, 1.0);
          ovalHole.position.set(txO * perim.fCornerHW, 0.232, perim.fZ(txO) + 0.027);
          ovalHole.rotation.y = sx * 0.14; chassis.add(ovalHole);

          // Wide Outer Rectangular Side Oil-Cooler Duct
          const txD = sx * 0.76;
          const oDuct = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.105, 0.036), matJetBlack);
          oDuct.position.set(txD * perim.fCornerHW, 0.340, perim.fZ(txD) + 0.020);
          oDuct.rotation.y = sx * 0.24; chassis.add(oDuct);

          // RAZOR-SHARP HORIZONTAL EVO IX SMOKED MULTI-PROJECTOR HEADLIGHT + AMBER LOWER-OUTER STRIP!
          const txH = sx * 0.74;
          const hlGrp = new THREE.Group();
          hlGrp.position.set(txH * perim.fCornerHW, 0.568, perim.fZ(txH) + 0.022);
          hlGrp.rotation.set(0.06, sx * 0.22, sx * -0.02);
          hlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.118, 0.045), matSmokedLens));
          for (const [lx, pr] of [[-0.088 * sx, 0.038], [0.008 * sx, 0.040], [0.102 * sx, 0.032]]) {
            const ref = new THREE.Mesh(new THREE.CylinderGeometry(pr + 0.006, pr + 0.006, 0.022, 14), matChrome);
            ref.rotation.x = Math.PI / 2; ref.position.set(lx, 0.010, 0.016); hlGrp.add(ref);
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(pr, 10, 8), sideLensMat);
            bulb.scale.set(1, 0.88, 0.55); bulb.position.set(lx, 0.010, 0.024); hlGrp.add(bulb);
          }
          const ambBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.026), matBlinker);
          ambBar.position.set(sx * 0.045, -0.040, 0.018); hlGrp.add(ambBar);
          const hlGlass = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.124, 0.024), matHeadGlass);
          hlGlass.position.z = 0.026; hlGrp.add(hlGlass);
          chassis.add(hlGrp);
        }
      }

      // 3. OPENING ALUMINUM EVO IX HOOD (SEALED TO SEAMLESS HULL) + WIDE RECESSED MESH EXTRACTOR VENT!
      hoodPivot.position.set(0, 0.875, 0.84);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.24, 0.50, 0.76, 1.02, 1.24, 1.38];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi];
          const noseArc = sstep(0.55, 1.0, lzB / 1.38);
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (perim.fZ(tx) - 0.032 - 0.84) : (lzB - 0.095 * (tx * tx) * noseArc);
            const wz = 0.84 + lz;
            const hw = isF ? (perim.fCornerHW * 0.94) : (eTopInX(Math.min(2.14, wz)) + 0.045);
            const px = tx * hw;
            const yT = isF ? (0.648 + 0.020 * (tx * tx) - 0.875 + 0.002) : eHoodY(px, lz);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.022, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));

        // Signature Wide Recessed Evo IX Hood Mesh Extractor Vent (flush, NOT a raised Subaru scoop!)
        const vRings = [];
        for (const [lz, vw] of [[0.46, 0.36], [0.64, 0.34], [0.80, 0.28]]) {
          const r = [];
          for (let j = 0; j <= 8; j++) {
            const tx = -1 + (2 * j) / 8;
            const px = tx * vw;
            r.push([px, eHoodY(px, lz) + 0.005, lz]);
          }
          vRings.push(r);
        }
        hoodPivot.add(this._buildSmoothLoft(vRings, matHoneycomb, false, 1.0, false));
        const vFrame = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.014, 0.032), matJetBlack);
        vFrame.position.set(0, eHoodY(0, 0.46) + 0.006, 0.46); hoodPivot.add(vFrame);
      }

      // 4. CRISP CT9A 4-DOOR SEDAN GREENHOUSE (EXACT 1,450 mm HEIGHT -> roof_yc = 1.403m!)
      //    + ROOF VORTEX GENERATORS + TALL CENTER-REAR MAST ANTENNA + REAR GLASS WIPER (image_09fc69.jpg!)
      const eRoofY = (z) => 1.380 + 0.023 * Math.sin(clamp01((0.30 - z) / 1.28) * Math.PI);
      const eRoofW = (z) => 0.620 - 0.022 * Math.abs(clamp01((0.30 - z) / 1.28) - 0.5);
      {
        const wsRings = [], rwRings = [], roofRings = [], headRings = [];
        for (let row = 0; row <= 4; row++) {
          const v = row / 4;
          const zW = 0.85 + (0.30 - 0.85) * v, yW = 0.870 + (1.380 - 0.870) * Math.pow(v, 0.92), hwW = 0.735 + (0.618 - 0.735) * v;
          const zR = -0.98 + (-1.62 - (-0.98)) * v, yR = 1.380 + (0.923 - 1.380) * Math.pow(v, 0.94), hwR = 0.610 + (0.730 - 0.610) * v;
          const rW = [], rR = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            rW.push([tx * hwW, yW + 0.018 * (1 - tx * tx), zW + 0.068 * (1 - tx * tx)]);
            rR.push([tx * hwR, yR + 0.018 * (1 - tx * tx), zR - 0.032 * (1 - tx * tx)]);
          }
          wsRings.push(rW); rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matEvoGlass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, matEvoGlass, true, 1.0, false));
        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.036, 0.13), matJetBlack); cowl.position.set(0, 0.872, 0.85); chassis.add(cowl);

        for (const z of [0.30, 0.04, -0.22, -0.48, -0.74, -0.98]) {
          const hw = eRoofW(z), yE = eRoofY(z), rT = [], rH = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            const d = 0.022 * (1 - tx * tx);
            rT.push([tx * hw, yE + d, z]); rH.push([tx * (hw - 0.012), yE + d - 0.022, z]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        // Signature Evo IX Roof Vortex Generators (9 shark-teeth fins across rear roof edge!) + Tall Center Mast Antenna!
        for (let vi = -4; vi <= 4; vi++) {
          const fin = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.032, 3), matJetBlack);
          fin.scale.set(0.55, 1.0, 2.2); fin.rotation.x = -0.35;
          fin.position.set(vi * 0.115, 1.402 - Math.abs(vi) * 0.002, -0.92);
          chassis.add(fin);
        }
        const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.026, 8), matJetBlack);
        antBase.position.set(0, 1.404, -0.96); chassis.add(antBase);
        const antWhip = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.007, 0.34, 6), matJetBlack);
        antWhip.position.set(0, 1.555, -1.04); antWhip.rotation.x = -0.48; chassis.add(antWhip);

        // Iconic JDM Evo Rear Windshield Wiper parked on right side (-X) of rear glass (image_09fc69.jpg!)
        const rWiper = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.018), matJetBlack);
        rWiper.position.set(-0.22, 0.99, -1.56); rWiper.rotation.set(0.55, 0, 0.08); chassis.add(rWiper);
      }

      const makeEvoP = (p0, p1, r, mat) => {
        const d = new THREE.Vector3().subVectors(p1, p0);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat);
        m.position.copy(p0).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
        m.castShadow = true; return m;
      };
      for (const sx of [-1, 1]) {
        chassis.add(makeEvoP(new THREE.Vector3(sx * 0.735, 0.875, 0.83), new THREE.Vector3(sx * 0.618, 1.380, 0.30), 0.032, matPaint));
        chassis.add(makeEvoP(new THREE.Vector3(sx * 0.618, 1.382, 0.30), new THREE.Vector3(sx * 0.610, 1.380, -0.98), 0.032, matPaint));
        // Strong forward-slanted glossy black B-pillar (exact image_09fc63.jpg!)
        chassis.add(makeEvoP(new THREE.Vector3(sx * 0.745, 0.892, -0.18), new THREE.Vector3(sx * 0.620, 1.396, -0.24), 0.028, matJetBlack));
        // Crisp angular CT9A C-pillar sail (straighter, sharper than Subaru's rounded bubble!)
        const cS = [];
        for (let ci = 0; ci <= 6; ci++) {
          const u = ci / 6;
          const yS = 1.380 + (0.923 - 1.380) * u;
          const zF = -0.84 + (-1.18 - (-0.84)) * u, zR = -0.98 + (-1.62 - (-0.98)) * u;
          const xO = 0.610 + (0.750 - 0.610) * u;
          cS.push([[sx * xO, yS, zF], [sx * (xO + 0.008), yS, (zF + zR) * 0.5], [sx * (xO - 0.010), yS, zR]]);
        }
        chassis.add(this._buildSmoothLoft(cS, matPaint, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(cS, matInteriorDk, sx > 0, 1.0, false));
        const sg = [
          [[sx * 0.738, 0.875,  0.81], [sx * 0.618, 1.378,  0.30]],
          [[sx * 0.745, 0.892, -0.18], [sx * 0.620, 1.396, -0.24]],
          [[sx * 0.752, 0.912, -1.16], [sx * 0.612, 1.376, -0.84]]
        ];
        chassis.add(this._buildSmoothLoft(sg, matEvoGlass, sx < 0, 1.0, false));
        const dc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.64, 1.72), matInteriorDk);
        dc.position.set(sx * 0.75, 0.54, 0.04); chassis.add(dc);
      }
      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.66, 0.08), matInteriorDk); fw.position.set(0, 0.54, 0.82); chassis.add(fw);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.66, 0.08), matInteriorDk); rb.position.set(0, 0.54, -1.08); chassis.add(rb);
      const ps = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.05, 0.68), matInteriorDk); ps.position.set(0, 0.898, -1.34); chassis.add(ps);
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.00, 0.065, 4.02), matMatteBlk); floorSpine.position.set(0, 0.165, 0.0); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.065, 1.74), matMatteBlk); floorMid.position.set(0, 0.165, 0.04); chassis.add(floorMid);

      // 5. SEAMLESS UPRIGHT CT9A TRUNK, TALL TAPERED EVO IX CARBON WING & TRIANGULAR ALTEZZA TAILLIGHTS!
      {
        const nRX = 16;
        const deckRings = [];
        for (let di = 0; di < 4; di++) {
          const zB = [-1.62, -1.82, -2.02, -2.21][di];
          const isLip = (di === 3);
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const zC = isLip ? (perim.rZ(tx) + 0.032) : (zB + 0.035 * (tx * tx));
            const hw = isLip ? (perim.rCornerHW * 0.94) : (eTopInX(zB) + 0.045);
            const yB = isLip ? 0.915 : eBeltY(zB, false);
            ring.push([tx * hw, yB + 0.014 * (1 - tx * tx), zC]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // Center Rear 3-Diamond Emblem + Red MR/IX Trunk Tag + Recessed Plate Pocket (image_09fc69.jpg!)
        const pBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.175, 0.03), matJetBlack);
        pBox.position.set(0, 0.465, -2.252); chassis.add(pBox);
        for (const [dx, dy, rz] of [[0, 0.022, 0], [-0.024, -0.012, 0.55], [0.024, -0.012, -0.55]]) {
          const dm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.034, 0.012), matChrome);
          dm.position.set(dx, 0.845 + dy, -2.262); dm.rotation.z = rz; chassis.add(dm);
        }
        const mrBadge = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.026, 0.012), matRedBadge);
        mrBadge.position.set(-0.32, 0.72, -2.256); chassis.add(mrBadge);

        // ICONIC EVO IX TRIANGULAR-SLOPED CLEAR/SMOKED ALTEZZA TAILLIGHTS w/ DUAL RUBY CIRCLES (image_09fc69.jpg!)
        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const txT = sx * 0.70;
          const tlGrp = new THREE.Group();
          tlGrp.position.set(txT * perim.rCornerHW, 0.785, perim.rZ(txT) - 0.022);
          tlGrp.rotation.y = sx * -0.14;
          // Distinct triangular-trapezoid smoked Altezza housing (taller outside, tapers smoothly inward!)
          const tlShape = new THREE.Shape();
          tlShape.moveTo(-0.20, -0.068);
          tlShape.lineTo( 0.20, -0.068);
          tlShape.lineTo( sx > 0 ? 0.14 : 0.20, sx > 0 ? 0.078 : 0.030);
          tlShape.lineTo( sx > 0 ? -0.20 : -0.14, sx > 0 ? 0.030 : 0.078);
          tlShape.closePath();
          const tlGeo = new THREE.ExtrudeGeometry(tlShape, { depth: 0.032, bevelEnabled: false });
          tlGeo.translate(0, 0, -0.016);
          tlGrp.add(new THREE.Mesh(tlGeo, matClearAltez));
          // Dark smoked inner backing + 2 signature bold ruby-red circles + inner reverse circle!
          for (const [ox, oy, rPod, pMat] of [[sx * 0.085, 0.008, 0.044, tMat], [sx * -0.025, 0.006, 0.038, tMat], [sx * -0.125, -0.015, 0.026, matReverse]]) {
            const bezel = new THREE.Mesh(new THREE.CylinderGeometry(rPod + 0.006, rPod + 0.006, 0.016, 14), matJetBlack);
            bezel.rotation.x = Math.PI / 2; bezel.position.set(ox, oy, -0.015); tlGrp.add(bezel);
            const pod = new THREE.Mesh(new THREE.CylinderGeometry(rPod, rPod, 0.018, 14), pMat);
            pod.rotation.x = Math.PI / 2; pod.position.set(ox, oy, -0.018); tlGrp.add(pod);
          }
          chassis.add(tlGrp);
        }

        // ICONIC TALL EVO IX WING: Swept-Back Tapered Painted Endplates (angled slightly inward at top!) + Carbon Blade!
        const evoBlade = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.036, 0.22), matGlossCarbon);
        evoBlade.position.set(0, 1.295, -2.06); evoBlade.rotation.x = 0.06; evoBlade.castShadow = true; chassis.add(evoBlade);
        for (const sx of [-1, 1]) {
          // True tapered sculpted Evo wing endplate shape (wide at trunk base, swept backward & narrower at top — image_09fc63.jpg!)
          const epShape = new THREE.Shape();
          epShape.moveTo(-0.18, 0.00);
          epShape.lineTo( 0.16, 0.00);
          epShape.lineTo( 0.08, 0.42);
          epShape.lineTo(-0.14, 0.42);
          epShape.closePath();
          const epGeo = new THREE.ExtrudeGeometry(epShape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 });
          epGeo.translate(0, 0, -0.0225);
          epGeo.rotateY(Math.PI / 2);
          const epMesh = new THREE.Mesh(epGeo, matPaint);
          epMesh.position.set(sx * 0.675, 0.895, -2.02);
          epMesh.rotation.z = sx * 0.14; // classic inward lean at top matching image_09fc69.jpg!
          epMesh.castShadow = true;
          chassis.add(epMesh);
        }
        const evo3rd = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.016, 0.020), matTaillightL);
        evo3rd.position.set(0, 1.295, -2.175); chassis.add(evo3rd);
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.23, 0.72);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("evo", { arch: "jdm",      style: "jdm_sports",     rhd: true,  beltY: 0.86, roofY: 1.38, seatZ: -0.02, yFloor: 0.44, cabW: 1.46, windZ: 0.60, windY: 1.12, windTilt: -0.82, dashDrop: 0.075, dashBack: 0.06 });
