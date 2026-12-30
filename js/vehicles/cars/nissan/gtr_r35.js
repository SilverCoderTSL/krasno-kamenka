// ============================================================================
// Gen 3 v16 Vehicle Builder: gtr_r35 (Nissan GT-R R35 CBA/DBA-R35, 2009–2016)
// Blueprint-locked 1:1 parametric rebuild for Krasno-Kamenka Oblast (KKO)
// Dimensions: L 4,650 mm | W 1,895 mm | H 1,370 mm | WB 2,780 mm
// Tracks: Front 1,590 mm | Rear 1,600 mm
// Gen 3 v16 Polish & Final Geometry Fixes:
//  - Lofted enclosed inner wheel-well tunnels (-8 mm strictly inside fenders,
//    eliminates 100% of floating wheel-well cylinder flaps!)
//  - Razor-sharp, sleek R35 angular teardrop headlights: thin 2.6 mm flush
//    seam bezel, bright sculpted chrome multi-reflector bowl, 3 crisp
//    staggered projector pods & sharp lower LED accent
//  - Flush tangent-aligned recessed quad afterburner taillights (17.9° outer,
//    6.8° inner — zero poke-out in side profile!)
//  - Flush-tucked matte-black rear diffuser framed cleanly by the white
//    wrapped rear bumper cheeks (zero boxy slab overhang!)
// ============================================================================
KK.VehicleBuilder.registerCar("gtr_r35", function(ctx) {
  console.log("gtr_r35 NEW HEADLIGHTS build");
  const {
    vehicleId, vState, isLocal, isStaticProp, spec, root, chassis, cockpitCfg,
    popupHeadlights, basePaintHex, basePaintColor, cleanTireColor, mudBrownColor,
    snowWhiteColor, _usePhysicalPaint, matPaint, matTrim, matRubber, matCarbon,
    matGlass, matMetal, matGalv, matChrome, matSpring, matTire, rimHex, matRim,
    matBrake, matBrakeRotor, matBarrelIn, matHeadlightL, matHeadlightR,
    matHeadlight, matTaillightL, matTaillightR, matTaillight, matBlinker,
    matReverse, matEngineBlk, matDirtOverlay, hoodPivot
  } = ctx;
  let {
    cockpit, btrTurretPivot, btrGunGroup, btrMuzzleFlash, btrMuzzleTip,
    tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash,
    trackSys, tankDriverHoodMesh, tankUpgVisuals, tankXrayAnim, gradTurretPivot,
    gradPodPitch, gradFlashMesh, shilkaTurretPivot, shilkaGunPitch, shilkaBarrels,
    shilkaRadarDish, shilkaFlashes, shilkaXrayAnim, p140SturmGroup, p140ApsFlash,
    p140XrayAnim, p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip,
    matMainBarrelHot, matAutoBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  {
    plateText = "PT-R";
    hlY = 0.635;
    hlZ = 2.13;
    hlSpread = 0.63;

    matPaint.roughness = 0.14;
    matPaint.metalness = 0.34;
    matPaint.side = THREE.DoubleSide;
    matPaint.needsUpdate = true;

    const matGlossBlack = new THREE.MeshStandardMaterial({
      color: 0x0d1015, roughness: 0.16, metalness: 0.48
    });
    const matMatteBlk = new THREE.MeshStandardMaterial({
      color: 0x171a20, roughness: 0.82, metalness: 0.12, side: THREE.DoubleSide
    });
    const matCharcoalTrim = new THREE.MeshStandardMaterial({
      color: 0x22262e, roughness: 0.54, metalness: 0.30, side: THREE.DoubleSide
    });
    const matHoneycomb = new THREE.MeshStandardMaterial({
      color: 0x1b1f26,
      map: this._getHoneycombTex ? this._getHoneycombTex() : null,
      roughness: 0.84,
      metalness: 0.18,
      side: THREE.DoubleSide
    });
    const matInteriorDk = new THREE.MeshStandardMaterial({
      color: 0x12151a, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide
    });
    const matShutline = new THREE.MeshStandardMaterial({
      color: 0x181c22, roughness: 0.92, metalness: 0.05
    });
    const matBrightChrom = new THREE.MeshStandardMaterial({
      color: 0xf4f8fc, emissive: 0x353f4c, emissiveIntensity: 0.28,
      roughness: 0.10, metalness: 0.90
    });
    const matReflector = new THREE.MeshStandardMaterial({
      color: 0xe2eaf4, emissive: 0x2c3644, emissiveIntensity: 0.26,
      roughness: 0.14, metalness: 0.88, side: THREE.DoubleSide
    });
    const matExhaustSteel = new THREE.MeshStandardMaterial({
      color: 0xc8d0da, roughness: 0.18, metalness: 0.92, side: THREE.DoubleSide
    });
    const matExhaustDark = new THREE.MeshStandardMaterial({
      color: 0x090b0e, roughness: 0.95, metalness: 0.10, side: THREE.DoubleSide
    });
    const matFmicSilver = new THREE.MeshStandardMaterial({
      color: 0xbcc6d2, roughness: 0.32, metalness: 0.78
    });
    const matRedBadge = new THREE.MeshStandardMaterial({
      color: 0xd91822, roughness: 0.24, metalness: 0.26
    });
    const matSmokedBowl = new THREE.MeshStandardMaterial({
      color: 0x141922, roughness: 0.22, metalness: 0.56, side: THREE.DoubleSide
    });
    const matDrl = new THREE.MeshBasicMaterial({ color: 0xf8fcff });
    const matAmberSignal = new THREE.MeshStandardMaterial({
      color: 0xff8c1a, emissive: 0xcc5200, emissiveIntensity: 0.42,
      roughness: 0.16, metalness: 0.45, side: THREE.DoubleSide
    });
    const matFogRed = new THREE.MeshBasicMaterial({ color: 0xd81820 });
    const matTailLensRed = new THREE.MeshStandardMaterial({
      color: 0xa80e16, emissive: 0x450406, emissiveIntensity: 0.45,
      roughness: 0.14, metalness: 0.22, side: THREE.DoubleSide
    });
    const matHeadGlass = new THREE.MeshStandardMaterial({
      color: 0xeaf6ff, roughness: 0.04, metalness: 0.26,
      transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
    });
    const matR35Glass = new THREE.MeshStandardMaterial({
      color: 0x203b52, emissive: 0x06121d, emissiveIntensity: 0.18,
      roughness: 0.05, metalness: 0.74,
      transparent: true, opacity: 0.50, depthWrite: false, side: THREE.DoubleSide
    });

    chassis.userData.extraShellMats = [
      ...(chassis.userData.extraShellMats || []),
      matGlossBlack, matMatteBlk, matCharcoalTrim, matInteriorDk,
      matRedBadge, matBrightChrom, matReflector, matAmberSignal, matExhaustSteel, matSmokedBowl, matTailLensRed
    ];

    const clamp01 = (x) => Math.max(0, Math.min(1, x));
    const sstep = (e0, e1, x) => {
      const t = clamp01((x - e0) / (e1 - e0));
      return t * t * (3 - 2 * t);
    };

    // ------------------------------------------------------------------------
    // 1:1 CBA/DBA-R35 PARAMETRIC ENVELOPE
    // ------------------------------------------------------------------------
    const AXLE_F = 1.39;
    const AXLE_R = -1.39;
    const ARCH_R = 0.400;
    const Z_F_START = 2.06;
    const Z_R_START = -2.08;

    const gtrHW = (z) => {
      let hw = 0.892;
      hw += 0.046 * Math.exp(-Math.pow((z - AXLE_F) / 0.42, 2)); // front fender flare
      hw += 0.0555 * Math.exp(-Math.pow((z - AXLE_R) / 0.50, 2)); // rear haunch = 0.9475m
      hw -= 0.022 * Math.exp(-Math.pow((z - 0.02) / 0.52, 2));   // door waist taper
      if (z > 1.70) hw -= 0.110 * Math.pow(clamp01((z - 1.70) / (Z_F_START - 1.70)), 1.85);
      if (z < -1.72) hw -= 0.095 * Math.pow(clamp01((-1.72 - z) / (-Z_R_START - 1.72)), 1.85);
      return hw;
    };

    const gtrBeltY = (z) => {
      if (z >= 0.86) {
        const u = clamp01((z - 0.86) / (Z_F_START - 0.86));
        const base = 0.870 - 0.255 * Math.pow(u, 1.85);
        const crest = 0.026 * Math.exp(-Math.pow((z - AXLE_F) / 0.36, 2));
        return base + crest;
      } else if (z >= -1.72) {
        const u = clamp01((0.86 - z) / (0.86 + 1.72));
        return 0.870 + 0.068 * sstep(0, 1, u);
      } else {
        const u = clamp01((-1.72 - z) / (-Z_R_START - 1.72));
        return 0.938 - 0.024 * Math.pow(u, 1.25);
      }
    };

    const gtrBotY = (z) => {
      let y = 0.150;
      if (z > 1.86) y += 0.005 * sstep(1.86, Z_F_START, z);
      else if (z < -1.84) y += 0.065 * sstep(-1.84, Z_R_START, z);
      const df = Math.abs(z - AXLE_F);
      if (df < ARCH_R) y = Math.max(y, 0.335 + Math.sqrt(Math.max(0, ARCH_R * ARCH_R - df * df)));
      const dr = Math.abs(z - AXLE_R);
      if (dr < ARCH_R) y = Math.max(y, 0.335 + Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dr * dr)));
      return y;
    };

    const gtrTopInX = (z) => {
      if (z > 0.86) return 0.728 - 0.135 * Math.pow(clamp01((z - 0.86) / (Z_F_START - 0.86)), 1.30);
      if (z > -1.72) return 0.760 + 0.020 * Math.sin(clamp01((0.86 - z) / 2.58) * Math.PI);
      return 0.745 - 0.065 * Math.pow(clamp01((-1.72 - z) / (-Z_R_START - 1.72)), 1.35);
    };

    const sideProfileX = (z, v, isArch) => {
      const hw = gtrHW(z);
      const tuck = isArch ? 0.0 : (-0.022 * Math.pow(1 - v, 2.0));
      const bulge = 0.022 * Math.sin(v * Math.PI);
      let doorSculpt = 0.0;
      if (z > -0.94 && z < 0.84) {
        const zEnv = sstep(-0.94, -0.70, z) * sstep(0.84, 0.62, z);
        const coveCenter = 0.26 + 0.05 * clamp01((0.84 - z) / 1.78);
        const cove = -0.032 * Math.exp(-Math.pow((v - coveCenter) / 0.13, 2));
        const ridge = 0.012 * Math.exp(-Math.pow((v - (coveCenter + 0.22)) / 0.09, 2));
        doorSculpt = zEnv * (cove + ridge);
      }
      return hw + tuck + bulge + doorSculpt;
    };

    const rCornerHW = gtrHW(Z_R_START);
    const fCornerHW = gtrHW(Z_F_START);

    const frontCurveZ = (xAbs, v) => {
      const zCenter = 2.335 - 0.095 * Math.pow(clamp01(v), 1.20);
      const t = clamp01(xAbs / fCornerHW);
      return Z_F_START + (zCenter - Z_F_START) * Math.pow(Math.max(0, 1 - t * t), 0.56);
    };

    const rearCurveZ = (xAbs, v = 0.5) => {
      const zCenter = -2.325 + 0.014 * Math.pow(clamp01(v), 1.20);
      const t = clamp01(xAbs / rCornerHW);
      return Z_R_START + (zCenter - Z_R_START) * Math.pow(Math.max(0, 1 - Math.pow(t, 2.6)), 0.55);
    };

    const hoodSurfY = (px, lz) => {
      const wz = 0.86 + lz;
      const uZ = clamp01(lz / 1.38);
      const halfHoodW = gtrTopInX(Math.min(Z_F_START, wz)) + 0.028;
      const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, halfHoodW)));
      const baseY = gtrBeltY(Math.min(Z_F_START, wz)) - 0.870;
      const noseBlend = sstep(0.68, 1.0, uZ);
      const camber = (0.022 * (1 - noseBlend) + 0.010 * noseBlend) * (1 - tx * tx);
      const domeW = 0.40 - 0.08 * uZ;
      const domeH = 0.022 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow(tx / domeW, 2));
      const ridgePos = 0.56 - 0.14 * uZ;
      const ridge = 0.010 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow((Math.abs(tx) - ridgePos) / 0.09, 2));
      const frontTuck = -0.022 * Math.pow(noseBlend, 1.45);
      return baseY + camber + domeH + ridge + 0.004 + frontTuck;
    };

    // ------------------------------------------------------------------------
    // 1. ONE CONTINUOUS WRAP-AROUND SHELL PER SIDE:
    //    Rear Corner Wrap -> Sculpted Flank (w/ Headlight Bed) -> Front Nose!
    // ------------------------------------------------------------------------
    const shellPaint = [], hoodPaint = [];
    const sideZ = [
      -2.08, -1.98, -1.89, -1.815,
      -1.79, -1.74, -1.67, -1.59, -1.49, -1.39, -1.29, -1.19, -1.11, -1.04, -0.99,
      -0.92, -0.78, -0.60, -0.35, 0.00, 0.35, 0.62, 0.84, 0.90, 0.96,
      0.99, 1.04, 1.11, 1.19, 1.29, 1.39, 1.49, 1.59, 1.67, 1.74, 1.79,
      1.86, 1.94, 2.00, 2.06
    ];

    for (const sx of [-1, 1]) {
      const continuousRings = [];

      // A) REAR CORNER WRAP (8 smooth stations using EXACT rearCurveZ, framing diffuser!)
      const yBotR = gtrBotY(Z_R_START);
      const yBeltR = gtrBeltY(Z_R_START);
      const xInR = gtrTopInX(Z_R_START);
      const nR = 8;
      for (let ri = 0; ri < nR; ri++) {
        const u = ri / nR;
        const sU = Math.sin(u * Math.PI * 0.5);
        const xBase = 0.70 + (rCornerHW - 0.70) * sU;
        const pts = [];
        for (let k = 0; k <= 6; k++) {
          const v = k / 6;
          const yArch = 0.012 * Math.max(0, 1 - Math.pow(xBase / 0.74, 2)) * v;
          const y = yBotR + (yBeltR + yArch - yBotR) * v;
          const bulge = 0.022 * Math.sin(v * Math.PI) - 0.022 * Math.pow(1 - v, 2.0);
          const xOut = xBase + bulge * sU;
          const zOut = rearCurveZ(xBase, v);
          pts.push([sx * xOut, y, zOut]);
        }
        const zTop = rearCurveZ(xBase, 1.0);
        pts.push([sx * ((xBase + xInR) * 0.5), yBeltR + 0.010, zTop + 0.020 * (1 - sU)]);
        pts.push([sx * (xInR - 0.015), yBeltR + 0.006, zTop + 0.045 * (1 - sU)]);
        continuousRings.push(pts);
      }

      // B) MAIN SCULPTED FLANK + RECESSED HEADLIGHT BED
      for (const z of sideZ) {
        const yBot = gtrBotY(z);
        const yBelt = gtrBeltY(z);
        const xIn = gtrTopInX(z);
        const yTop = (z > 0.86) ? (0.870 + hoodSurfY(sx * xIn, z - 0.86)) : (yBelt + 0.010);
        const isArch = (Math.abs(z - AXLE_F) < ARCH_R) || (Math.abs(z - AXLE_R) < ARCH_R);

        const pts = [];
        for (let k = 0; k <= 6; k++) {
          const v = k / 6;
          const y = yBot + (yBelt - yBot) * v;
          const x = sideProfileX(z, v, isArch);
          pts.push([sx * x, y, z]);
        }
        const xBelt = sideProfileX(z, 1.0, isArch);
        const xMid = (xBelt + xIn) * 0.5 + 0.014;
        const hlBedMask = sstep(1.64, 1.80, z);
        const yMid = Math.max(yBelt, yTop) + 0.008 * (1 - hlBedMask) - 0.034 * hlBedMask;
        pts.push([sx * xMid, yMid, z]);
        pts.push([sx * (xIn - 0.015), yTop - 0.004 - 0.026 * hlBedMask, z]);
        continuousRings.push(pts);
      }

      // C) FRONT CORNER WRAP -> TRAPEZOIDAL GRILLE EDGE
      const yBotF = gtrBotY(Z_F_START);
      const yBeltF = gtrBeltY(Z_F_START);
      const nF = 10;
      for (let fi = 1; fi <= nF; fi++) {
        const u = fi / nF;
        const pts = [];
        for (let k = 0; k <= 6; k++) {
          const v = k / 6;
          const xGrille = 0.44 - 0.12 * v;
          const xStart = sideProfileX(Z_F_START, v, false);
          const ease = Math.sin(u * Math.PI * 0.5);
          const x = xStart + (xGrille - xStart) * (1 - Math.cos(u * Math.PI * 0.5));
          const yTop = yBeltF + (0.585 - yBeltF) * ease;
          const y = yBotF + (yTop - yBotF) * v;
          const z = frontCurveZ(x, v) + 0.012 * Math.sin(v * Math.PI) * u;
          pts.push([sx * x, y, z]);
        }
        const pTop = pts[6];
        const hlFrontDip = 0.034 * (1 - sstep(0.52, 0.88, u));
        pts.push([pTop[0] * 0.97, pTop[1] + 0.004 - hlFrontDip, pTop[2] - 0.028]);
        pts.push([pTop[0] * 0.93, pTop[1] + 0.001 - hlFrontDip, pTop[2] - 0.060]);
        continuousRings.push(pts);
      }

      shellPaint.push(this._buildSmoothLoft(continuousRings, matPaint, sx > 0, 1.0, true));
      chassis.add(shellPaint[shellPaint.length - 1]);

      // Flange running back under hood and lamp from the top edge of the nose (lamp opening is cut later)
      {
        const flange = continuousRings.slice(-(nF + 1)).map(r => {
          const e = r[r.length - 1];
          return [[e[0], e[1] - 0.001, e[2] + 0.006], [e[0], e[1] - 0.012, e[2] - 0.06], [e[0], e[1] - 0.022, e[2] - 0.17]];
        });
        shellPaint.push(this._buildSmoothLoft(flange, matPaint, sx > 0, 1.0, true));
        chassis.add(shellPaint[shellPaint.length - 1]);
      }

      // Smooth 16-sample door shutlines
      for (const seamZ of [0.76, -0.52]) {
        const seamPts = [];
        const yB = gtrBotY(seamZ) + 0.025;
        const yT = gtrBeltY(seamZ) - 0.010;
        for (let k = 0; k <= 16; k++) {
          const v = k / 16;
          const y = yB + (yT - yB) * v;
          const x = sideProfileX(seamZ, v, false) + 0.004;
          seamPts.push(new THREE.Vector3(sx * x, y, seamZ));
        }
        chassis.add(new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPts), 24, 0.0026, 5, false),
          matShutline
        ));
      }

      if (sx > 0) {
        const fuelCap = new THREE.Mesh(new THREE.RingGeometry(0.068, 0.072, 24), matShutline);
        fuelCap.rotation.y = Math.PI / 2;
        fuelCap.position.set(sideProfileX(-1.58, 0.80, true) + 0.004, 0.815, -1.58);
        chassis.add(fuelCap);
      }

      // PURE LOFTED ENCLOSED WHEEL-WELL TUNNELS (-8 mm strictly INSIDE fenders — ZERO flaps!)
      for (const az of [AXLE_F, AXLE_R]) {
        const tunnelRings = [];
        for (let ai = 0; ai <= 18; ai++) {
          const ang = Math.PI * (1.0 - ai / 18);
          const pz = az + Math.cos(ang) * ARCH_R;
          const py = 0.335 + Math.sin(ang) * ARCH_R;
          const xOut = gtrHW(pz) - 0.008;
          const xIn = gtrHW(pz) - 0.34;
          tunnelRings.push([
            [sx * xOut, py, pz],
            [sx * (xOut - 0.08), py - 0.006, pz],
            [sx * xIn, py - 0.008, pz]
          ]);
        }
        chassis.add(this._buildSmoothLoft(tunnelRings, matInteriorDk, sx < 0, 1.0, false));

        // Inner wheel-well backing wall strictly at xIn = gtrHW(az) - 0.34
        // Upper half-disc only (thetaStart 0, length PI) so nothing hangs below the arch line
        const wellBack = new THREE.Mesh(new THREE.CircleGeometry(ARCH_R + 0.005, 24, 0, Math.PI), matInteriorDk);
        wellBack.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        wellBack.position.set(sx * (gtrHW(az) - 0.34), 0.335, az);
        chassis.add(wellBack);
      }

      // Authentic DBA-R35 front fender side vent + horizontal chrome upper crest
      const ventShape = new THREE.Shape();
      ventShape.moveTo(-0.072, 0.180);
      ventShape.lineTo(0.040, 0.180);
      ventShape.lineTo(-0.016, -0.180);
      ventShape.lineTo(-0.054, -0.180);
      ventShape.closePath();
      const ventGeo = new THREE.ExtrudeGeometry(ventShape, { depth: 0.016, bevelEnabled: false });
      ventGeo.rotateY(sx > 0 ? Math.PI / 2 : -Math.PI / 2);
      const sideVent = new THREE.Mesh(ventGeo, matMatteBlk);
      sideVent.position.set(sx * (gtrHW(0.86) + 0.010), 0.56, 0.86);
      chassis.add(sideVent);

      const ventFin = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.038, 0.092), matBrightChrom);
      ventFin.position.set(sx * (gtrHW(0.86) + 0.016), 0.692, 0.855);
      chassis.add(ventFin);
      const ventTag = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.016, 0.028), matRedBadge);
      ventTag.position.set(sx * (gtrHW(0.86) + 0.018), 0.692, 0.835);
      chassis.add(ventTag);

      // YXZ-Ordered Tangent-Matched Cheek LED DRL Strip (dead-level & flush)
      const drlSegs = [
        { x: 0.565, rotY: 0.336 },
        { x: 0.650, rotY: 0.451 }
      ];
      for (const seg of drlSegs) {
        const zSeg = frontCurveZ(seg.x, 0.36) + 0.008;
        const sg = new THREE.Group();
        sg.rotation.order = 'YXZ';
        sg.position.set(sx * seg.x, 0.315 + (seg.x - 0.6075) * 0.365, zSeg);
        sg.rotation.z = sx * 0.35;
        sg.rotation.y = sx * seg.rotY;
        sg.rotation.x = -0.15;

        sg.add(new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.028, 0.014), matCharcoalTrim));
        const sb = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.018, 0.010), matBrightChrom);
        sb.position.z = 0.005;
        sg.add(sb);
        for (let di = -1; di <= 1; di++) {
          const led = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.012, 0.008), matDrl);
          led.position.set(di * 0.026, 0, 0.009);
          sg.add(led);
        }
        chassis.add(sg);

        const cr = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.016, 0.014), matMatteBlk);
        cr.rotation.order = 'YXZ';
        cr.rotation.z = sx * 0.35;
        cr.position.set(sx * seg.x, 0.240 + (seg.x - 0.6075) * 0.365, frontCurveZ(seg.x, 0.18) + 0.008);
        cr.rotation.y = sx * seg.rotY;
        cr.rotation.x = -0.15;
        chassis.add(cr);
      }
    }

    // ------------------------------------------------------------------------
    // 2. SLEEK CENTER FRONT NOSE BRIDGE, TRAPEZOIDAL GRILLE & CHIN SPLITTER
    // ------------------------------------------------------------------------
    {
      const bridgeRings = [];
      for (let i = 0; i <= 10; i++) {
        const x = -0.34 + (0.68 * i) / 10;
        const zLo = frontCurveZ(Math.abs(x), 0.84);
        const zHi = frontCurveZ(Math.abs(x), 1.0);
        bridgeRings.push([
          [x, 0.520, zLo + 0.008],
          [x, 0.555, (zLo + zHi) * 0.5 + 0.008],
          [x, 0.585, zHi - 0.010]
        ]);
      }
      shellPaint.push(this._buildSmoothLoft(bridgeRings, matPaint, false, 1.0, true));
      chassis.add(shellPaint[shellPaint.length - 1]);

      // Closing strip across the hood-to-bumper joint
      const joint = [];
      for (let i = 0; i <= 20; i++) {
        const x = -0.46 + (0.92 * i) / 20;
        const z = frontCurveZ(Math.abs(x), 1.0);
        joint.push([[x, 0.552, z + 0.022], [x, 0.578, z + 0.012], [x, 0.593, z - 0.002], [x, 0.590, z - 0.07]]);
      }
      shellPaint.push(this._buildSmoothLoft(joint, matPaint, false, 1.0, true));
      chassis.add(shellPaint[shellPaint.length - 1]);

      const mouthRings = [];
      for (let j = 0; j <= 12; j++) {
        const u = -1 + (2 * j) / 12;
        const xBot = u * 0.45;
        const xTop = u * 0.34;
        const zBot = frontCurveZ(Math.abs(xBot), 0.0) - 0.045;
        const zTop = frontCurveZ(Math.abs(xTop), 0.90) - 0.045;
        mouthRings.push([[xBot, 0.155, zBot], [xTop, 0.525, zTop]]);
      }
      chassis.add(this._buildSmoothLoft(mouthRings, matHoneycomb, false, 1.0, false));

      // Curved FMIC core matching mouthRings curvature (-10 mm behind mesh -> ZERO clipping!)
      const fmicRings = [];
      for (let j = 0; j <= 10; j++) {
        const u = -1 + (2 * j) / 10;
        const xF = u * 0.34;
        const zLo = frontCurveZ(Math.abs(xF), 0.10) - 0.056;
        const zHi = frontCurveZ(Math.abs(xF), 0.48) - 0.056;
        fmicRings.push([[xF, 0.185, zLo], [xF, 0.330, zHi]]);
      }
      chassis.add(this._buildSmoothLoft(fmicRings, matFmicSilver, false, 1.0, false));

      // Solid dark enclosed front grille radiator box/guards (top, bottom, left, right, back)
      // so you can NEVER see inside the car through the front grille or nose seams!
      const grilleBoxBack = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.38, 0.04), matInteriorDk);
      grilleBoxBack.position.set(0, 0.345, 1.98);
      chassis.add(grilleBoxBack);
      const grilleBoxTop = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.03, 0.14), matInteriorDk);
      grilleBoxTop.position.set(0, 0.510, 2.04);
      chassis.add(grilleBoxTop);
      const grilleBoxBot = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.03, 0.16), matInteriorDk);
      grilleBoxBot.position.set(0, 0.162, 2.05);
      chassis.add(grilleBoxBot);
      for (const sx of [-1, 1]) {
        const grilleGuard = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.36, 0.14), matInteriorDk);
        grilleGuard.position.set(sx * 0.40, 0.340, 2.04);
        grilleGuard.rotation.z = sx * 0.26;
        chassis.add(grilleGuard);
      }

      const barRings = [];
      for (let j = 0; j <= 12; j++) {
        const xW = -0.35 + (0.70 * j) / 12;
        const zLo = frontCurveZ(Math.abs(xW), 0.44);
        const zHi = frontCurveZ(Math.abs(xW), 0.62);
        barRings.push([
          [xW, 0.350, zLo - 0.045],
          [xW, 0.350, zLo + 0.008],
          [xW, 0.432, zHi + 0.008],
          [xW, 0.432, zHi - 0.045]
        ]);
      }
      chassis.add(this._buildSmoothLoft(barRings, matCharcoalTrim, true, 1.0, true));

      const upperFrame = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.31, 0.516, frontCurveZ(0.31, 0.84) + 0.004),
        new THREE.Vector3(-0.28, 0.438, frontCurveZ(0.28, 0.64) + 0.008),
        new THREE.Vector3( 0.00, 0.434, frontCurveZ(0.00, 0.64) + 0.010),
        new THREE.Vector3( 0.28, 0.438, frontCurveZ(0.28, 0.64) + 0.008),
        new THREE.Vector3( 0.31, 0.516, frontCurveZ(0.31, 0.84) + 0.004)
      ]);
      chassis.add(new THREE.Mesh(new THREE.TubeGeometry(upperFrame, 24, 0.006, 8, false), matBrightChrom));

      const gtrPlate = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.044, 0.012), matBrightChrom);
      gtrPlate.position.set(0, 0.478, frontCurveZ(0, 0.74) - 0.012);
      chassis.add(gtrPlate);
      const gtrRed = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.018, 0.014), matRedBadge);
      gtrRed.position.set(0, 0.470, frontCurveZ(0, 0.74) - 0.010);
      chassis.add(gtrRed);

      const fPlate = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.095, 0.014), matGlossBlack);
      fPlate.position.set(0, 0.388, frontCurveZ(0, 0.52) + 0.014);
      fPlate.rotation.x = -0.18;
      chassis.add(fPlate);

      const lipRings = [];
      for (let i = 0; i <= 20; i++) {
        const u = -1 + (2 * i) / 20;
        const xW = u * (fCornerHW + 0.014);
        const zTip = frontCurveZ(Math.abs(xW), 0.0) + 0.028;
        const yL = 0.128 + Math.pow(Math.max(0, Math.abs(u) - 0.84) / 0.16, 1.4) * 0.018;
        lipRings.push([
          [xW, yL + 0.028, zTip - 0.22],
          [xW, yL + 0.024, zTip],
          [xW, yL, zTip + 0.006],
          [xW, yL, zTip - 0.22]
        ]);
      }
      chassis.add(this._buildSmoothLoft(lipRings, matMatteBlk, true, 1.0, true));
    }

    // ------------------------------------------------------------------------
    // 4. OPENING POWER-DOME HOOD + RECESSED TWIN NACA DUCTS
    // ------------------------------------------------------------------------
    hoodPivot.position.set(0, 0.870, 0.86);
    hoodPivot.rotation.x = 0;
    {
      const matHoodUnder = new THREE.MeshStandardMaterial({ color: 0x1a1d23, roughness: 0.72, metalness: 0.22 });
      const hoodTopRings = [], hoodBotRings = [];
      const hZ = [0.00, 0.22, 0.44, 0.68, 0.92, 1.15, 1.38];
      const nHX = 14;
      for (let hi = 0; hi < hZ.length; hi++) {
        const isF = (hi === hZ.length - 1);
        const lzBase = hZ[hi];
        const noseArc = sstep(0.55, 1.0, lzBase / 1.38);
        const topRing = [], botRing = [];
        for (let j = 0; j <= nHX; j++) {
          const tx = -1 + (2 * j) / nHX;
          const halfHoodW = isF ? 0.445 : (gtrTopInX(Math.min(Z_F_START, 0.86 + lzBase)) + 0.010);
          const px = tx * halfHoodW;
          const lz = isF ? (frontCurveZ(Math.abs(px), 1.0) - 0.008 - 0.86) : (lzBase - 0.120 * (tx * tx) * noseArc);
          const yTop = isF ? ((0.585 + 0.008 * (tx * tx)) - 0.870 + 0.002) : hoodSurfY(px, lz);
          topRing.push([px, yTop, lz]);
          botRing.push([px * 0.985, yTop - 0.022, lz]);
        }
        hoodTopRings.push(topRing);
        hoodBotRings.push(botRing);
      }
      hoodPaint.push(this._buildSmoothLoft(hoodTopRings, matPaint, false, 1.0, true));
      hoodPivot.add(hoodPaint[hoodPaint.length - 1]);
      hoodPaint.push(this._buildSmoothLoft(hoodBotRings, matHoodUnder, true, 1.0, false));
      hoodPivot.add(hoodPaint[hoodPaint.length - 1]);

      for (const sx of [-1, 1]) {
        const nacaZ = [0.34, 0.45, 0.58, 0.72];
        const nacaBezel = [], nacaPocket = [];
        for (let ni = 0; ni < nacaZ.length; ni++) {
          const lz = nacaZ[ni];
          const u = ni / (nacaZ.length - 1);
          const halfW = 0.068 * (1.0 - 0.78 * Math.pow(u, 1.15));
          const cx = sx * (0.312 - 0.018 * u);
          const yL = hoodSurfY(cx - halfW, lz), yC = hoodSurfY(cx, lz), yR = hoodSurfY(cx + halfW, lz);
          nacaBezel.push([[cx - halfW, yL + 0.003, lz], [cx, yC + 0.005, lz], [cx + halfW, yR + 0.003, lz]]);
          const inW = halfW * 0.72;
          nacaPocket.push([[cx - inW, yL + 0.004, lz], [cx, yC + 0.006, lz], [cx + inW, yR + 0.004, lz]]);
        }
        hoodPivot.add(this._buildSmoothLoft(nacaBezel, matMatteBlk, false, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft(nacaPocket, matExhaustDark, false, 1.0, false));
      }
    }

    // ------------------------------------------------------------------------
    // HEADLIGHTS: real opening cut in hood/fender, black bucket inside, flush glass
    // ------------------------------------------------------------------------
    {
      // Convex top-view outline [x, z] of the right lamp (mirrored for the left)
      const HL = [[0.455,2.185],[0.600,2.140],[0.700,2.000],[0.755,1.820],[0.750,1.660],[0.450,2.120]];
      const DEPTH = 0.038;
      const cx = HL.reduce((t, q) => t + q[0], 0) / HL.length;
      const cz = HL.reduce((t, q) => t + q[1], 0) / HL.length;

      for (const sx of [-1, 1]) {
        const surf = [];   // paint triangles around the lamp, used to measure the true surface height
        const poly = HL.map(q => [sx * q[0], q[1]]);
        const mx = sx * cx;

        // Cut the outline out of one paint mesh
        const cut = (mesh, oy, oz) => {
          const g = mesh.geometry, P = g.attributes.position.array;
          const N = g.attributes.normal ? g.attributes.normal.array : null;
          const I = g.index ? g.index.array : null;
          const out = [], nrm = [];
          const count = I ? I.length : P.length / 3;
          const vert = (i) => [P[i*3], P[i*3+1] + oy, P[i*3+2] + oz, N ? N[i*3] : 0, N ? N[i*3+1] : 1, N ? N[i*3+2] : 0];
          const emit = (pl) => {
            for (let k = 1; k + 1 < pl.length; k++) for (const v of [pl[0], pl[k], pl[k+1]]) {
              out.push(v[0], v[1] - oy, v[2] - oz);
              nrm.push(v[3], v[4], v[5]);
            }
          };
          const clip = (pl, a, b, keepInside) => {
            const side = (v) => {
              const c = (b[0]-a[0]) * (v[2]-a[1]) - (b[1]-a[1]) * (v[0]-a[0]);
              const towardCentre = (b[0]-a[0]) * (cz-a[1]) - (b[1]-a[1]) * (mx-a[0]);
              return (c * Math.sign(towardCentre)) * (keepInside ? 1 : -1);
            };
            const res = [];
            for (let i = 0; i < pl.length; i++) {
              const u = pl[i], v = pl[(i+1) % pl.length], du = side(u), dv = side(v);
              if (du >= 0) res.push(u);
              if ((du >= 0) !== (dv >= 0)) res.push(u.map((n, k) => n + (v[k]-n) * du / (du-dv)));
            }
            return res;
          };
          for (let i = 0; i < count; i += 3) {
            const tri = [0,1,2].map(k => vert(I ? I[i+k] : i+k));
            // leave the under-body and far-away triangles alone
            if (Math.max(...tri.map(v => v[1])) < 0.45 || Math.max(...tri.map(v => v[2])) < 1.6 ||
                Math.max(...tri.map(v => v[0]*sx)) < 0.40) { emit(tri); continue; }
            surf.push(tri);
            let rest = tri;
            for (let e = 0; e < poly.length && rest.length > 2; e++) {
              const a = poly[e], b = poly[(e+1) % poly.length];
              emit(clip(rest, a, b, false));
              rest = clip(rest, a, b, true);
            }
          }
          g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
          g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
          if (g.attributes.uv) g.deleteAttribute('uv');
          g.setIndex(null);
        };
        for (const m of shellPaint) cut(m, 0, 0);
        for (const m of hoodPaint) cut(m, 0.870, 0.86);

        const heightAt = (x, z) => {
          let best = null;
          for (const [a, b, c] of surf) {
            const d = (b[2]-c[2])*(a[0]-c[0]) + (c[0]-b[0])*(a[2]-c[2]);
            if (Math.abs(d) < 1e-9) continue;
            const u = ((b[2]-c[2])*(x-c[0]) + (c[0]-b[0])*(z-c[2])) / d;
            const v = ((c[2]-a[2])*(x-c[0]) + (a[0]-c[0])*(z-c[2])) / d;
            if (u < -0.001 || v < -0.001 || u + v > 1.001) continue;
            const y = u*a[1] + v*b[1] + (1-u-v)*c[1];
            if (best === null || y > best) best = y;
          }
          if (best !== null) return best;
          let near = 1e9;
          for (const tri of surf) for (const q of tri) {
            const d = Math.hypot(q[0]-x, q[2]-z);
            if (d < near) { near = d; best = q[1]; }
          }
          return best === null ? 0.65 : best;
        };

        const rim = [];
        poly.forEach((a, e) => {
          const b = poly[(e+1) % poly.length];
          for (let k = 0; k < 12; k++) rim.push([a[0] + (b[0]-a[0])*k/12, a[1] + (b[1]-a[1])*k/12]);
        });
        // average the rim heights so overlapping panels cannot leave steps in the edge
        let rimY = rim.map(q => heightAt(q[0], q[1]));
        for (let pass = 0; pass < 12; pass++) {
          rimY = rimY.map((y, k) => (rimY[(k + rim.length - 1) % rim.length] + 2 * y + rimY[(k + 1) % rim.length]) / 4);
        }
        // one smooth curved surface (least-squares quadratic through the rim) for everything inside
        const basis = (x, z) => { const a = x - mx, b = z - cz; return [1, a, b, a*a, a*b, b*b]; };
        const M = [0,1,2,3,4,5].map(() => [0,0,0,0,0,0,0]);
        rim.forEach((q, k) => {
          const t = basis(q[0], q[1]).concat(rimY[k]);
          for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) M[i][j] += t[i] * t[j];
        });
        for (let i = 0; i < 6; i++) for (let r = 0; r < 6; r++) {
          if (r === i) continue;
          const f = M[r][i] / M[i][i];
          for (let j = i; j < 7; j++) M[r][j] -= f * M[i][j];
        }
        const smoothY = (x, z) => basis(x, z).reduce((t, v, i) => t + v * M[i][6] / M[i][i], 0);
        // rings from the centre out to the rim, sunk by 'drop' below the paint
        const sheet = (scale, drop) => scale.map(f => rim.map(q => {
          const x = mx + (q[0]-mx)*f, z = cz + (q[1]-cz)*f;
          const k = rim.indexOf(q);   // meet the rim exactly, stay smooth inside
          return [x, smoothY(x, z) + (rimY[k] - smoothY(q[0], q[1])) * Math.pow(f, 6) - drop, z];
        }));
        const build = (rings, mat) => {
          const pos = [], idx = [], n = rim.length;
          rings.forEach(r => r.forEach(v => pos.push(...v)));
          for (let j = 0; j + 1 < rings.length; j++) for (let k = 0; k < n; k++) {
            const a = j*n+k, b = j*n+(k+1)%n, c = a+n, d = b+n;
            idx.push(a, c, b, b, c, d);
          }
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          g.setIndex(idx);
          g.computeVertexNormals();
          const mesh = new THREE.Mesh(g, mat);
          chassis.add(mesh);
          return mesh;
        };
        const scales = [0.02, 0.2, 0.35, 0.5, 0.62, 0.74, 0.84, 0.92, 1.0];
        build(sheet(scales, DEPTH), matSmokedBowl);                                   // floor
        build([sheet([1], 0)[0], sheet([1], DEPTH)[0]], matMatteBlk);                 // walls
        build(sheet(scales, 0.002), matHeadGlass).renderOrder = 6;                    // glass

        const at = (x, z, drop) => new THREE.Vector3(sx*x, smoothY(sx*x, z) - drop, z);
        const strip = (pts, drop, radius, mat) => chassis.add(new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => at(q[0], q[1], drop))), 32, radius, 8, false), mat));
        // smooth body-colour surround covers the cut paint edges, then a thin black seal
        const lip = rim.map((q, k) => {
          const d = Math.hypot(q[0] - mx, q[1] - cz);
          const x = q[0] + (q[0] - mx) / d * 0.018, z = q[1] + (q[1] - cz) / d * 0.018;
          return [x, Math.max(heightAt(x, z), rimY[k] - 0.012) + 0.0015, z];
        });
        build([rim.map((q, k) => [q[0], rimY[k] + 0.0025, q[1]]), lip], matPaint);
        // body-colour apron under the front of the lamp closes the slot above the bumper
        {
          const pos = [], idx = [];
          lip.forEach((a, k) => {
            const b = lip[(k + 1) % lip.length];
            if (a[2] < 1.95 || b[2] < 1.95) return;
            const n = pos.length / 3;
            pos.push(a[0], a[1], a[2], b[0], b[1], b[2], a[0], a[1] - 0.11, a[2], b[0], b[1] - 0.11, b[2]);
            idx.push(n, n+2, n+1, n+1, n+2, n+3);
          });
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          g.setIndex(idx);
          g.computeVertexNormals();
          chassis.add(new THREE.Mesh(g, matPaint));
        }
        const sealPts = rim.map((q, k) => new THREE.Vector3(q[0], rimY[k] + 0.003, q[1]));
        chassis.add(new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sealPts, true), 144, 0.0032, 8, true), matMatteBlk));
        // curved panel following the paint, from four [x, z] corners
        const panel = (q, drop, mat) => {
          const rows = [], n = 8;
          for (let j = 0; j <= n; j++) {
            const v = j / n, row = [];
            for (let i = 0; i <= n; i++) {
              const u = i / n;
              const x = sx * ((q[0][0]*(1-u) + q[1][0]*u)*(1-v) + (q[3][0]*(1-u) + q[2][0]*u)*v);
              const z = (q[0][1]*(1-u) + q[1][1]*u)*(1-v) + (q[3][1]*(1-u) + q[2][1]*u)*v;
              row.push([x, smoothY(x, z) - drop, z]);
            }
            rows.push(row);
          }
          const pos = rows.flat(2), idx = [];
          for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
            const a = j*(n+1)+i, c = a+n+1;
            idx.push(a, c, a+1, a+1, c, c+1);
          }
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          g.setIndex(idx);
          g.computeVertexNormals();
          chassis.add(new THREE.Mesh(g, mat));
        };
        panel([[0.520,2.090],[0.610,2.085],[0.715,1.925],[0.620,1.925]], 0.018, matReflector);  // chrome projector bay
        panel([[0.640,1.865],[0.705,1.865],[0.740,1.740],[0.732,1.735]], 0.014, matAmberSignal); // amber reflector
        // white LED lightning bolt: up the inner edge, across, then back to the rear tip
        strip([[0.485,2.120],[0.520,2.040],[0.580,1.960],[0.630,1.900],[0.698,1.886],[0.730,1.815],[0.742,1.710]], 0.003, 0.007, matDrl);
        // chrome blade under the LED guide gives it depth
        strip([[0.485,2.120],[0.520,2.040],[0.580,1.960],[0.630,1.900],[0.698,1.886],[0.730,1.815],[0.742,1.710]], 0.014, 0.009, matBrightChrom);
        // three projector lenses in chrome rings
        for (const [x, z, r] of [[0.565,2.065,0.024],[0.625,2.000,0.020],[0.675,1.935,0.019]]) {
          // upright projector facing forward, leaned back and toed out like the fender
          const pod = new THREE.Group();
          pod.position.copy(at(x, z, 0.012));
          pod.rotation.order = 'YXZ';
          pod.rotation.y = sx * 0.30;
          pod.rotation.x = -0.70;
          const lens = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), sx < 0 ? matHeadlightL : matHeadlightR);
          lens.scale.set(1, 1, 0.7);
          const barrel = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.003, r * 0.7, 0.024, 24, 1, true), matBrightChrom);
          barrel.rotation.x = Math.PI / 2;
          barrel.position.z = -0.012;
          const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.003, 0.0035, 8, 24), matBrightChrom);
          pod.add(lens, barrel, ring);
          chassis.add(pod);
        }
      }
    }

    // ------------------------------------------------------------------------
    // 5. FASTBACK GREENHOUSE (BODY-COLORED ROOF & ZERO-Z-FIGHTING C-PILLARS)
    // ------------------------------------------------------------------------
    const gtrRoofY = (z) => {
      const u = clamp01((0.24 - z) / 1.12);
      return 1.270 + 0.036 * Math.sin(u * Math.PI) - 0.012 * u;
    };
    const gtrRoofW = (z) => {
      const u = clamp01((0.24 - z) / 1.12);
      return 0.622 - 0.030 * u;
    };

    {
      const wsRings = [];
      for (let row = 0; row <= 5; row++) {
        const v = row / 5;
        const zBase = 0.88 + (0.24 - 0.88) * v;
        const yBase = 0.866 + (1.270 - 0.866) * Math.pow(v, 0.90);
        const halfW = 0.768 + (0.622 - 0.768) * v;
        const bowZ = 0.072 * (1 - 0.35 * v);
        const ring = [];
        for (let j = 0; j <= 12; j++) {
          const tx = -1 + (2 * j) / 12;
          ring.push([tx * halfW, yBase + 0.024 * (1 - tx * tx), zBase + bowZ * (1 - tx * tx)]);
        }
        wsRings.push(ring);
      }
      chassis.add(this._buildSmoothLoft(wsRings, matR35Glass, true, 1.0, false));

      const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.042, 0.14), matGlossBlack);
      cowl.position.set(0, 0.868, 0.89);
      chassis.add(cowl);

      const roofRings = [], headlinerRings = [];
      const rZ = [0.24, 0.04, -0.18, -0.42, -0.66, -0.88];
      for (let ri = 0; ri < rZ.length; ri++) {
        const z = rZ[ri], u = ri / (rZ.length - 1);
        const halfW = gtrRoofW(z), yEdge = gtrRoofY(z);
        const bowF = 0.047 * Math.pow(1 - u, 2.2);
        const ring = [], hRing = [];
        for (let j = 0; j <= 12; j++) {
          const tx = -1 + (2 * j) / 12;
          const dome = 0.026 * (1 - tx * tx);
          const zCur = z + bowF * (1 - tx * tx);
          ring.push([tx * halfW, yEdge + dome, zCur]);
          hRing.push([tx * (halfW - 0.014), yEdge + dome - 0.024, zCur]);
        }
        roofRings.push(ring);
        headlinerRings.push(hRing);
      }
      chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
      chassis.add(this._buildSmoothLoft(headlinerRings, matInteriorDk, false, 1.0, false));

      const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.076, 4), matPaint);
      sharkFin.scale.set(0.55, 1.0, 1.85);
      sharkFin.rotation.x = -0.48;
      sharkFin.position.set(0, gtrRoofY(-0.72) + 0.032, -0.72);
      chassis.add(sharkFin);
    }

    const makeCurvedTubePillar = (p0, p1, r0, r1, mat) => {
      const dir = new THREE.Vector3().subVectors(p1, p0);
      const len = dir.length();
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 8), mat);
      mesh.position.copy(p0).addScaledVector(dir, 0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      mesh.castShadow = true;
      return mesh;
    };

    for (const sx of [-1, 1]) {
      chassis.add(makeCurvedTubePillar(
        new THREE.Vector3(sx * 0.762, 0.870, 0.865),
        new THREE.Vector3(sx * 0.616, 1.252, 0.258),
        0.028, 0.022, matGlossBlack
      ));

      const cantRings = [];
      for (const z of [0.24, 0.04, -0.18, -0.42, -0.66, -0.88]) {
        const hw = gtrRoofW(z), yE = gtrRoofY(z);
        cantRings.push([
          [sx * (hw - 0.012), yE + 0.006, z],
          [sx * (hw + 0.018), yE - 0.002, z],
          [sx * (hw + 0.026), yE - 0.034, z]
        ]);
      }
      chassis.add(this._buildSmoothLoft(cantRings, matPaint, sx > 0, 1.0, true));

      chassis.add(makeCurvedTubePillar(
        new THREE.Vector3(sx * 0.768, 0.894, -0.40),
        new THREE.Vector3(sx * gtrRoofW(-0.44), gtrRoofY(-0.44) - 0.01, -0.44),
        0.022, 0.020, matGlossBlack
      ));

      const sailRings = [], sailInnerRings = [];
      for (let ci = 0; ci <= 8; ci++) {
        const u = ci / 8;
        const yTop = gtrRoofY(-0.88) + (0.938 - gtrRoofY(-0.88)) * Math.pow(u, 0.90);
        const zFront = -0.80 + (-1.20 - (-0.80)) * Math.pow(u, 0.82);
        const zRear = -0.88 + (-1.76 - (-0.88)) * u;
        const xOuter = gtrRoofW(-0.88) + (0.805 - gtrRoofW(-0.88)) * Math.pow(u, 0.86);
        const xInner = 0.535 + (0.652 - 0.535) * u;
        sailRings.push([
          [sx * xOuter, yTop - 0.008, zFront],
          [sx * (xOuter + 0.012), yTop - 0.002, (zFront + zRear) * 0.5],
          [sx * (xOuter - 0.008), yTop + 0.006, zRear],
          [sx * xInner, yTop + 0.002, zRear]
        ]);
        sailInnerRings.push([
          [sx * (xOuter - 0.025), yTop - 0.022, zFront],
          [sx * (xInner - 0.020), yTop - 0.016, zRear]
        ]);
      }
      chassis.add(this._buildSmoothLoft(sailRings, matPaint, sx > 0, 1.0, true));
      chassis.add(this._buildSmoothLoft(sailInnerRings, matInteriorDk, sx < 0, 1.0, false));

      const sideGlassRings = [
        [[sx * 0.768, 0.866,  0.84], [sx * gtrRoofW(0.24),  gtrRoofY(0.24)  - 0.01,  0.24]],
        [[sx * 0.778, 0.882,  0.14], [sx * gtrRoofW(-0.04), gtrRoofY(-0.04) - 0.01, -0.04]],
        [[sx * 0.780, 0.896, -0.40], [sx * gtrRoofW(-0.44), gtrRoofY(-0.44) - 0.01, -0.44]],
        [[sx * 0.785, 0.912, -0.88], [sx * gtrRoofW(-0.80), gtrRoofY(-0.80) - 0.01, -0.80]],
        [[sx * 0.798, 0.930, -1.21], [sx * 0.745, 1.030, -1.10]]
      ];
      chassis.add(this._buildSmoothLoft(sideGlassRings, matR35Glass, sx < 0, 1.0, false));

      const doorCard = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.62, 1.72), matInteriorDk);
      doorCard.position.set(sx * 0.770, 0.54, -0.02);
      chassis.add(doorCard);
    }

    // Fastback rear glass
    {
      const rwRings = [];
      const yTopR = gtrRoofY(-0.88);
      for (let row = 0; row <= 4; row++) {
        const v = row / 4;
        const z = -0.88 + (-1.76 - (-0.88)) * v;
        const y = yTopR + (0.938 - yTopR) * Math.pow(v, 0.95);
        const halfW = 0.538 + (0.656 - 0.538) * v;
        const ring = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -1 + (2 * j) / 10;
          ring.push([tx * halfW, y + 0.020 * (1 - tx * tx), z - 0.020 * (1 - tx * tx)]);
        }
        rwRings.push(ring);
      }
      chassis.add(this._buildSmoothLoft(rwRings, matR35Glass, true, 1.0, false));
    }

    const firewall = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.68, 0.08), matInteriorDk);
    firewall.position.set(0, 0.54, 0.85);
    chassis.add(firewall);
    const parcelShelf = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.06, 0.88), matInteriorDk);
    parcelShelf.position.set(0, 0.892, -1.36);
    chassis.add(parcelShelf);

    // ------------------------------------------------------------------------
    // 6. SILKY-SMOOTH PUNCHED-HOLE REAR FASCIA, TANGENT-ALIGNED RECESSED
    //    QUAD AFTERBURNER TAILLIGHTS & FLUSH-TUCKED DBA-R35 REAR DIFFUSER!
    // ------------------------------------------------------------------------
    {
      const yBeltR = gtrBeltY(Z_R_START);
      const rearHalfW = 0.72;

      const deckRings = [];
      const dZ = [-1.72, -1.92, -2.10, -2.28];
      for (let di = 0; di < dZ.length; di++) {
        const isLip = (di === dZ.length - 1);
        const zBase = dZ[di];
        const ring = [];
        for (let j = 0; j <= 16; j++) {
          const tx = -1 + (2 * j) / 16;
          const halfW = isLip ? rearHalfW : (gtrTopInX(zBase) + 0.032);
          const xW = tx * halfW;
          const zCurve = isLip ? (rearCurveZ(Math.abs(xW), 1.0) + 0.002) : (zBase + 0.032 * (tx * tx));
          const yBase = isLip ? yBeltR : gtrBeltY(zBase);
          ring.push([xW, yBase + 0.012 * (1 - tx * tx), zCurve]);
        }
        deckRings.push(ring);
      }
      chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

      const rearShape = new THREE.Shape();
      rearShape.moveTo(-rearHalfW, 0.425);
      rearShape.lineTo( rearHalfW, 0.425);
      rearShape.lineTo( rearHalfW, yBeltR);
      for (let i = 1; i <= 16; i++) {
        const tx = 1 - (2 * i) / 16;
        const xTop = tx * rearHalfW;
        const yTop = yBeltR + 0.012 * (1 - tx * tx);
        rearShape.lineTo(xTop, yTop);
      }
      rearShape.closePath();

      // [cx, cy, radius, exact_tangent_yaw]
      const tailSpecs = [
        [-0.575, 0.788, 0.100,  0.305],
        [-0.350, 0.788, 0.076,  0.118],
        [ 0.350, 0.788, 0.076, -0.118],
        [ 0.575, 0.788, 0.100, -0.305]
      ];
      for (const [cx, cy, cr] of tailSpecs) {
        const hole = new THREE.Path();
        hole.absarc(cx, cy, cr, 0, Math.PI * 2, true);
        rearShape.holes.push(hole);
      }

      const plateHole = new THREE.Path();
      plateHole.moveTo(-0.23, 0.495);
      plateHole.lineTo( 0.23, 0.495);
      plateHole.lineTo( 0.26, 0.665);
      plateHole.lineTo(-0.26, 0.665);
      plateHole.closePath();
      rearShape.holes.push(plateHole);

      const rearGeo = new THREE.ShapeGeometry(rearShape, 24);
      // ShapeGeometry only has outline vertices: split long edges so bending can follow rearCurveZ
      {
        const p = Array.from(rearGeo.attributes.position.array);
        let idx = Array.from(rearGeo.index.array);
        const MAX_EDGE = 0.07;
        for (let split = true; split;) {
          split = false;
          const cache = new Map(), next = [];
          const mid = (a, b) => {
            if (Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1]) <= MAX_EDGE) return -1;
            const key = a < b ? a + "_" + b : b + "_" + a;
            if (!cache.has(key)) {
              cache.set(key, p.length / 3);
              p.push((p[a * 3] + p[b * 3]) / 2, (p[a * 3 + 1] + p[b * 3 + 1]) / 2, 0);
              split = true;
            }
            return cache.get(key);
          };
          for (let i = 0; i < idx.length; i += 3) {
            let v = [idx[i], idx[i + 1], idx[i + 2]];
            let m = [mid(v[0], v[1]), mid(v[1], v[2]), mid(v[2], v[0])];
            const n = m.filter(x => x >= 0).length;
            if (n === 0) { next.push(...v); continue; }
            // rotate so that the split edges come first
            while (!(n === 3 || (m[0] >= 0 && (n === 1 || m[1] >= 0)))) {
              v = [v[1], v[2], v[0]];
              m = [m[1], m[2], m[0]];
            }
            const [a, b, c] = v, [ab, bc, ca] = m;
            if (n === 1) next.push(a, ab, c, ab, b, c);
            else if (n === 2) next.push(ab, b, bc, a, ab, bc, a, bc, c);
            else next.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
          }
          idx = next;
        }
        rearGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        rearGeo.setIndex(idx);
      }
      const pos = rearGeo.attributes.position;
      const normals = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vNorm = clamp01((vy - 0.425) / (yBeltR - 0.425));
        const zBent = rearCurveZ(Math.abs(vx), vNorm);
        pos.setZ(i, zBent);

        const eps = 0.004;
        const dzdx = (rearCurveZ(Math.abs(vx + eps), vNorm) - rearCurveZ(Math.abs(vx - eps), vNorm)) / (2 * eps);
        const dzdy = (rearCurveZ(Math.abs(vx), clamp01(vNorm + 0.01)) - rearCurveZ(Math.abs(vx), clamp01(vNorm - 0.01))) / (0.02 * (yBeltR - 0.425));
        const nLen = Math.hypot(dzdx, dzdy, -1) || 1;
        normals[i * 3]     = dzdx / nLen;
        normals[i * 3 + 1] = dzdy / nLen;
        normals[i * 3 + 2] = -1.0 / nLen;
      }
      rearGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
      // Flip triangle winding so geometric front-face points toward -Z (prevents DoubleSide normal inversion!)
      const rIdx = rearGeo.index;
      if (rIdx) {
        const arr = rIdx.array;
        for (let i = 0; i < arr.length; i += 3) {
          const tmp = arr[i + 1];
          arr[i + 1] = arr[i + 2];
          arr[i + 2] = tmp;
        }
        rIdx.needsUpdate = true;
      }
      const rearPanelMesh = new THREE.Mesh(rearGeo, matPaint);
      rearPanelMesh.castShadow = true;
      rearPanelMesh.receiveShadow = true;
      chassis.add(rearPanelMesh);

      const rearTub = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.34, 0.36), matInteriorDk);
      rearTub.position.set(0, 0.34, -2.06);
      chassis.add(rearTub);

      const zPlateC = rearCurveZ(0, 0.5);
      // Full 5-sided recessed trapezoidal license plate container (back + top, bottom, left, right walls)
      // so you can NEVER see inside the rear bumper from any angle!
      const pocketBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.19, 0.014), matPaint);
      pocketBack.position.set(0, 0.580, zPlateC + 0.056);
      chassis.add(pocketBack);

      const pWallTop = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.014, 0.068), matPaint);
      pWallTop.position.set(0, 0.668, zPlateC + 0.026);
      chassis.add(pWallTop);

      const pWallBot = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.014, 0.068), matPaint);
      pWallBot.position.set(0, 0.492, zPlateC + 0.026);
      chassis.add(pWallBot);

      for (const sx of [-1, 1]) {
        const pWallSide = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.182, 0.068), matPaint);
        pWallSide.position.set(sx * 0.246, 0.580, zPlateC + 0.026);
        pWallSide.rotation.z = sx * -0.175;
        chassis.add(pWallSide);
      }
      const plateRect = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.125, 0.008), matGlossBlack);
      plateRect.position.set(0, 0.578, zPlateC + 0.044);
      chassis.add(plateRect);
      const plateFrame = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.105, 0.008), matBrightChrom);
      plateFrame.position.set(0, 0.578, zPlateC + 0.040);
      chassis.add(plateFrame);

      const rearBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.010, 16), matBrightChrom);
      rearBadge.rotation.x = Math.PI / 2;
      rearBadge.position.set(0, 0.818, rearCurveZ(0, 0.85) - 0.008);
      chassis.add(rearBadge);
      const rearGtrTag = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.038, 0.010), matRedBadge);
      rearGtrTag.position.set(-0.220, 0.742, rearCurveZ(0.22, 0.75) - 0.008);
      chassis.add(rearGtrTag);

      // Flush Tangent-Aligned Recessed Quad Afterburner Taillights (ZERO side poke-out!)
      for (const [tx, ty, radT, yawT] of tailSpecs) {
        const tMat = tx < 0 ? matTaillightL : matTaillightR;
        const zSurf = rearCurveZ(Math.abs(tx), 0.82) + (Math.abs(tx) > 0.5 ? 0.008 : 0.004);

        const tlGrp = new THREE.Group();
        tlGrp.position.set(tx, ty, zSurf);
        tlGrp.rotation.y = yawT;

        const rim = new THREE.Mesh(new THREE.TorusGeometry(radT, 0.006, 10, 28), matMatteBlk);
        tlGrp.add(rim);

        const bucketWall = new THREE.Mesh(
          new THREE.CylinderGeometry(radT, radT * 0.85, 0.058, 24, 1, true),
          matSmokedBowl
        );
        bucketWall.rotation.x = Math.PI / 2;
        bucketWall.position.z = 0.029;
        tlGrp.add(bucketWall);

        const backPlate = new THREE.Mesh(new THREE.CircleGeometry(radT * 0.86, 20), matTailLensRed);
        backPlate.rotation.y = Math.PI;
        backPlate.position.z = 0.050;
        tlGrp.add(backPlate);

        const outerHalo = new THREE.Mesh(new THREE.TorusGeometry(radT * 0.78, 0.015, 10, 26), tMat);
        outerHalo.position.z = 0.022;
        tlGrp.add(outerHalo);

        const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(radT * 0.42, 0.009, 8, 18), tMat);
        innerHalo.position.z = 0.028;
        tlGrp.add(innerHalo);

        const centerDot = new THREE.Mesh(
          new THREE.CircleGeometry(radT * 0.28, 14),
          Math.abs(tx) < 0.5 ? matReverse : matBrightChrom
        );
        centerDot.rotation.y = Math.PI;
        centerDot.position.z = 0.034;
        tlGrp.add(centerDot);

        chassis.add(tlGrp);
      }

      // Flush-Tucked Trapezoidal DBA-R35 Matte-Black Rear Diffuser (framed cleanly by white cheeks!)
      const diffRings = [];
      for (let j = 0; j <= 16; j++) {
        const tx = -1 + (2 * j) / 16;
        const xTop = tx * 0.715;
        const xBot = tx * 0.730;
        const zTop = rearCurveZ(Math.abs(xTop), 0.30) + 0.006;
        const zMid = rearCurveZ(Math.abs(xBot), 0.12) + 0.002;
        const zBot = rearCurveZ(Math.abs(xBot), 0.0) + 0.042;
        const edgeTaper = 0.032 * Math.pow(Math.abs(tx), 3.0);
        diffRings.push([
          [xBot, 0.195, -1.82],
          [xBot, 0.215, zBot],
          [xBot, 0.295, zMid],
          [xTop, 0.428 - edgeTaper, zTop]
        ]);
      }
      chassis.add(this._buildSmoothLoft(diffRings, matMatteBlk, true, 1.0, true));

      for (const sy of [0.275, 0.325, 0.375]) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.014, 0.024), matCharcoalTrim);
        slat.position.set(0, sy, rearCurveZ(0, 0.18) - 0.002);
        chassis.add(slat);
      }

      const fogLamp = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.024, 0.018), matFogRed);
      fogLamp.position.set(0, 0.275, rearCurveZ(0, 0.14) - 0.008);
      chassis.add(fogLamp);

      for (const sx of [-1, 1]) {
        for (const offset of [0.505, 0.635]) {
          const ex = sx * offset;
          const zEx = rearCurveZ(Math.abs(ex), 0.15) - 0.002;
          const tipGrp = new THREE.Group();
          tipGrp.position.set(ex, 0.305, zEx);
          tipGrp.rotation.y = sx * -0.14;

          const outerPipe = new THREE.Mesh(
            new THREE.CylinderGeometry(0.050, 0.048, 0.130, 20, 1, true),
            matExhaustSteel
          );
          outerPipe.rotation.x = Math.PI / 2;
          outerPipe.position.z = 0.022;
          tipGrp.add(outerPipe);

          const lipRing = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.005, 8, 20), matExhaustSteel);
          lipRing.position.z = -0.042;
          tipGrp.add(lipRing);

          const innerDark = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.120, 16), matExhaustDark);
          innerDark.rotation.x = Math.PI / 2;
          innerDark.position.z = 0.026;
          tipGrp.add(innerDark);

          chassis.add(tipGrp);
        }

        // Flush, exact-tangent slim red side reflector marker (+20.4 deg — ZERO clipping!)
        const xRefl = sideProfileX(-1.92, 0.68, false) + 0.004;
        const rRefl = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.145, 0.018), matRedBadge);
        rRefl.position.set(sx * xRefl, 0.675, -1.92);
        rRefl.rotation.y = sx * 0.357;
        chassis.add(rRefl);

        // Sleek low-mounted louvered rear bumper corner vent (+22.5 deg exact fender tangent!)
        const vGrp = new THREE.Group();
        vGrp.position.set(sx * (sideProfileX(-1.96, 0.14, false) + 0.004), 0.285, -1.96);
        vGrp.rotation.y = sx * 0.393;
        vGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.085, 0.115), matMatteBlk));
        for (const ly of [-0.018, 0.018]) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.010, 0.110), matCharcoalTrim);
          slat.position.y = ly;
          vGrp.add(slat);
        }
        chassis.add(vGrp);
      }
    }

    // ------------------------------------------------------------------------
    // 7. SLEEK BODY-COLORED LOW-SLUNG DBA-R35 PEDESTAL REAR WING
    // ------------------------------------------------------------------------
    {
      const wingRings = [];
      for (let j = 0; j <= 14; j++) {
        const tx = -1 + (2 * j) / 14;
        const xW = tx * 0.72;
        const yArch = 1.028 + 0.016 * (1 - tx * tx);
        const zSweep = -2.07 - 0.036 * (tx * tx);
        wingRings.push([
          [xW, yArch - 0.005, zSweep + 0.105],
          [xW, yArch + 0.015, zSweep + 0.018],
          [xW, yArch + 0.018, zSweep - 0.115],
          [xW, yArch + 0.006, zSweep - 0.115],
          [xW, yArch - 0.008, zSweep + 0.012],
          [xW, yArch - 0.005, zSweep + 0.105]
        ]);
      }
      chassis.add(this._buildSmoothLoft(wingRings, matPaint, false, 1.0, true));

      const centerPillar = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.105, 0.095), matPaint);
      centerPillar.position.set(0, 0.975, -2.065);
      chassis.add(centerPillar);

      const epShape = new THREE.Shape();
      epShape.moveTo(-0.12, -0.055);
      epShape.lineTo( 0.10, -0.055);
      epShape.lineTo( 0.07,  0.045);
      epShape.lineTo(-0.11,  0.035);
      epShape.closePath();
      const epGeo = new THREE.ExtrudeGeometry(epShape, { depth: 0.024, bevelEnabled: false });
      epGeo.rotateY(Math.PI / 2);
      for (const sx of [-1, 1]) {
        const endP = new THREE.Mesh(epGeo, matPaint);
        endP.position.set(sx * 0.715 - 0.012, 0.985, -2.09);
        chassis.add(endP);
      }
    }

    // ------------------------------------------------------------------------
    // 8. SIDE SKIRTS, FLUSH DOOR HANDLES & SCULPTED BODY-COLORED MIRRORS
    // ------------------------------------------------------------------------
    for (const sx of [-1, 1]) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.068, 1.88), matMatteBlk);
      skirt.position.set(sx * 0.892, 0.172, 0.02);
      chassis.add(skirt);

      const dHandle = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.026, 0.145), matBrightChrom);
      dHandle.position.set(sx * (sideProfileX(-0.28, 0.85, false) + 0.006), 0.785, -0.28);
      chassis.add(dHandle);

      const mGrp = new THREE.Group();
      mGrp.position.set(sx * 0.832, 0.902, 0.56);
      const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.036, 0.056), matMatteBlk);
      stalk.position.set(sx * 0.018, -0.028, 0);
      stalk.rotation.z = sx * 0.34;
      mGrp.add(stalk);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.080, 14, 10), matPaint);
      cap.scale.set(1.32, 0.68, 0.86);
      cap.position.set(sx * 0.098, 0.016, -0.008);
      mGrp.add(cap);

      chassis.add(mGrp);
    }

    const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.075, 4.18), matMatteBlk);
    floorSpine.position.set(0, 0.185, 0.01);
    chassis.add(floorSpine);
    const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.075, 1.80), matMatteBlk);
    floorMid.position.set(0, 0.185, 0.02);
    chassis.add(floorMid);

    cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
    // No _addWheelWellLiners here: bespoke lofted tunnels above already enclose the wells.
  }

  Object.assign(ctx, {
    cockpit, btrTurretPivot, btrGunGroup, btrMuzzleFlash, btrMuzzleTip,
    tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash,
    trackSys, tankDriverHoodMesh, tankUpgVisuals, tankXrayAnim, gradTurretPivot,
    gradPodPitch, gradFlashMesh, shilkaTurretPivot, shilkaGunPitch, shilkaBarrels,
    shilkaRadarDish, shilkaFlashes, shilkaXrayAnim, p140SturmGroup, p140ApsFlash,
    p140XrayAnim, p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip,
    matMainBarrelHot, matAutoBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("gtr_r35", {
    arch: "jdm", style: "jdm_sports", rhd: true,
    beltY: 0.87, roofY: 1.32, seatZ: -0.06, yFloor: 0.44,
    cabW: 1.54, windZ: 0.56, windY: 1.09, windTilt: -0.94,
    dashDrop: 0.085, dashBack: 0.06, special: "r35_mfd"
  });
}
