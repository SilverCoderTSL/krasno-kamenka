// Auto-modularized vehicle builder: porsche_dakar (Grandektov Donneripp 992 GT3)
KK.VehicleBuilder.registerCar("porsche_dakar", function(ctx) {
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
      // 2026 GRANDEKTOV DONNERIPP 992.2 GT3 — 360° WATERTIGHT SEAMLESS 1:1 REMODEL!
      // Length: 4,570 mm | Width: 1,852 mm | Height: 1,279 mm | Wheelbase: 2,457 mm
      // Single continuous closed-loop perimeter unibody (ZERO front/side/rear corner gaps!),
      // crisp integrated oval Matrix LED frog-eye headlights, sunken carbon-stripe bonnet
      // w/ twin nostrils, smooth 911 teardrop flyline, grounded swan-neck wing & center pipes!
      // ======================================================================
      plateText = "GT-9922"; roundHL = true; hlY = 0.67; hlZ = 1.98; hlSpread = 0.68;
      const w = spec.bodyWidth; // 1.852 m exact

      matPaint.roughness = 0.13;
      matPaint.metalness = 0.24;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matGlossCarbon = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._getCarbonWeaveTex(), roughness: 0.22, metalness: 0.34 });
      const matHoneycomb   = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._getHoneycombTex(), roughness: 0.80, metalness: 0.18 });
      const matJetBlack    = new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.14, metalness: 0.45 });
      const matMatteBlk    = new THREE.MeshStandardMaterial({ color: 0x171b22, roughness: 0.86, metalness: 0.10 });
      const matInteriorDk  = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matSmoked      = new THREE.MeshStandardMaterial({ color: 0x12161e, roughness: 0.16, metalness: 0.65 });
      const matDrl         = new THREE.MeshBasicMaterial({ color: 0xf6fbff });
      const matRedRefl     = new THREE.MeshBasicMaterial({ color: 0xc8121c });
      const mat911Glass    = new THREE.MeshStandardMaterial({
        color: 0x3b8ec4, emissive: 0x092438, emissiveIntensity: 0.22,
        roughness: 0.06, metalness: 0.68, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matGlossCarbon, matJetBlack, matMatteBlk, matInteriorDk, matSmoked
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const pHW = (z) => {
        let hw = 0.878;
        hw += 0.022 * Math.exp(-Math.pow((z - 1.250) / 0.44, 2));
        hw += 0.048 * Math.exp(-Math.pow((z + 1.207) / 0.56, 2)); // 0.926m = 1,852mm exact!
        hw -= 0.022 * Math.exp(-Math.pow((z - 0.06) / 0.50, 2));
        if (z > 1.56) hw -= 0.185 * Math.pow(clamp01((z - 1.56) / 0.62), 2.0);
        if (z < -1.58) hw -= 0.155 * Math.pow(clamp01((-1.58 - z) / 0.62), 2.0);
        return hw;
      };
      const pBeltY = (z, isEnd, tx = 0) => {
        if (isEnd === "front") return 0.525 + 0.055 * (tx * tx); // smooth front bumper height rising to fenders!
        if (isEnd === "rear")  return 0.840 + 0.014 * (1 - tx * tx);
        if (z >= 0.68) {
          const u = clamp01((z - 0.68) / (2.14 - 0.68));
          return 0.800 - 0.220 * Math.pow(u, 1.32) + 0.058 * Math.exp(-Math.pow((z - 1.250) / 0.42, 2));
        } else if (z >= -1.62) {
          return 0.800 + 0.095 * sstep(0.15, 1.0, (0.68 - z) / 2.30);
        }
        return 0.895 - 0.055 * Math.pow(clamp01((-1.62 - z) / 0.52), 1.3);
      };
      const pBotY = (z, isEnd) => {
        if (isEnd === "front") return 0.145;
        if (isEnd === "rear")  return 0.265;
        let y = 0.125;
        if (z > 1.90) y += 0.020 * sstep(1.90, 2.14, z);
        else if (z < -1.82) y += 0.140 * sstep(-1.82, -2.14, z);
        const df = Math.abs(z - 1.250); if (df < 0.392) y = Math.max(y, 0.290 + Math.sqrt(Math.max(0, 0.392 * 0.392 - df * df)));
        const dr = Math.abs(z + 1.207); if (dr < 0.415) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.415 * 0.415 - dr * dr)));
        return y;
      };
      const pTopInX = (z) => {
        if (z > 0.68) return 0.65 - 0.13 * Math.pow(clamp01((z - 0.68) / 1.46), 1.3);
        return 0.72;
      };
      const pBonnetY = (px, wz) => {
        const uZ = clamp01((wz - 0.68) / (2.28 - 0.68));
        const halfW = pTopInX(Math.min(2.14, wz)) + 0.02;
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, halfW)));
        return (0.798 - 0.273 * Math.pow(uZ, 1.25)) + 0.015 * (1 - tx * tx);
      };

      const sideZ = [
        -2.14, -2.02, -1.86, -1.64,
        -1.622, -1.585, -1.525, -1.445, -1.350, -1.280, -1.207, -1.134, -1.064, -0.969, -0.889, -0.829, -0.792,
        -0.770, -0.48, -0.16, 0.18, 0.48, 0.68, 0.83,
        0.858, 0.892, 0.945, 1.020, 1.110, 1.180, 1.250, 1.320, 1.390, 1.480, 1.555, 1.608, 1.642,
        1.670, 1.82, 1.98, 2.14
      ];

      // 1. SINGLE 360° WATERTIGHT SEAMLESS 911 UNIBODY HULL (ZERO CORNER GAPS!)
      const perim = this._sampleCarPerimeter({
        zFrontStart: 2.14, zFrontTip: 2.285,
        zRearStart: -2.14, zRearTip: -2.285,
        sideZList: sideZ, hwFn: pHW, beltFn: pBeltY, botFn: pBotY, topInXFn: pTopInX,
        topYFn: (xIn, zIn, kind, tx) => {
          if (kind === "front") return 0.525 + 0.048 * (tx * tx);
          if (kind === "rear")  return 0.840 + 0.014 * (1 - tx * tx);
          return (zIn > 0.72) ? pBonnetY(xIn, zIn) : (pBeltY(zIn, false) - 0.006);
        },
        isArchFn: (z) => (Math.abs(z - 1.250) < 0.392) || (Math.abs(z + 1.207) < 0.415),
        bulgeSide: 0.032, bulgeEnd: 0.024, nEnd: 14
      });
      chassis.add(this._buildSeamlessPerimeterHull(perim.pts, matPaint, 1.2));

      // Rolled dark inner wheel arches + sleek side skirts + door handles + mirrors
      for (const sx of [-1, 1]) {
        for (const [az, cy, rArch] of [[1.250, 0.290, 0.392], [-1.207, 0.295, 0.415]]) {
          const archRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1 - ai / 18);
            const pz = az + Math.cos(ang) * rArch, py = cy + Math.sin(ang) * rArch;
            const xOut = pHW(pz) - 0.010;
            archRings.push([[sx * xOut, py, pz], [sx * (xOut - 0.088), py - 0.010, pz]]);
          }
          chassis.add(this._buildSmoothLoft(archRings, matJetBlack, sx < 0, 1.0, false));
        }
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.044, 1.62), matMatteBlk);
        skirt.position.set(sx * 0.845, 0.125, 0.03); chassis.add(skirt);
        const dHandle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.026, 0.145), matPaint);
        dHandle.position.set(sx * (pHW(-0.22) + 0.010), 0.735, -0.22); chassis.add(dHandle);

        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.815, 0.845, 0.44);
        const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.030, 0.056), matJetBlack);
        stalk.position.set(sx * 0.03, -0.020, 0); stalk.rotation.z = sx * 0.34; mGrp.add(stalk);
        const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 8), matGlossCarbon);
        capTop.scale.set(1.36, 0.66, 0.90); capTop.position.set(sx * 0.098, 0.015, -0.01); mGrp.add(capTop);
        chassis.add(mGrp);
      }

      // 2. CLEAN CONTOURED GT3 FRONT INTAKE, CARBON SPLITTER & CRISP FROG-EYE OVAL MATRIX LEDs!
      {
        const nFX = 16;
        // Curved GT3 Front Honeycomb Grille sitting cleanly +0.026m proud of seamless nose surface!
        const gRings = [];
        for (let j = 0; j <= 12; j++) {
          const tx = -0.82 + (1.64 * j) / 12;
          const xW = tx * perim.fCornerHW;
          const zG = perim.fZ(tx) + 0.026;
          gRings.push([[xW, 0.165, zG], [xW, 0.375 - 0.020 * (tx * tx), zG + 0.004]]);
        }
        chassis.add(this._buildSmoothLoft(gRings, matHoneycomb, false, 1.2, false));

        // Matte-Black Wrap-Around Front Chin Splitter
        const lipRings = [];
        for (let j = 0; j <= nFX; j++) {
          const tx = -1 + (2 * j) / nFX;
          const xW = tx * (perim.fCornerHW + 0.032);
          const zTip = perim.fZ(tx) + 0.036;
          lipRings.push([[xW, 0.148, zTip - 0.22], [xW, 0.146, zTip], [xW, 0.114, zTip + 0.008], [xW, 0.114, zTip - 0.22]]);
        }
        chassis.add(this._buildSmoothLoft(lipRings, matMatteBlk, true, 1.0, true));

        // Clean Crisp 3D Tilted Oval Porsche Frog-Eye Matrix LED Headlights perched naturally on fender cannons!
        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
          const txD = sx * 0.54;
          const blade = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.21, 0.048), matGlossCarbon);
          blade.position.set(txD * perim.fCornerHW, 0.268, perim.fZ(txD) + 0.018);
          blade.rotation.set(-0.06, sx * 0.20, sx * -0.18);
          chassis.add(blade);

          // Single clean sculpted tilted oval pod seated directly into the curved fender crown (ZERO messy ribbons!)
          const hlPod = new THREE.Group();
          hlPod.position.set(sx * 0.655, 0.665, 1.88);
          hlPod.rotation.set(-0.78, sx * 0.18, sx * 0.10); // angled backward cleanly along the sloping 911 fender!
          const podBase = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.128, 0.065, 22), matSmoked);
          podBase.scale.set(0.86, 1.0, 1.22); podBase.rotation.x = Math.PI / 2; podBase.position.z = -0.022; hlPod.add(podBase);
          const chromeRing = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.011, 8, 22), matChrome);
          chromeRing.scale.set(0.86, 1.22, 1.0); chromeRing.position.z = 0.008; hlPod.add(chromeRing);
          const optic = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 8), sideLensMat);
          optic.scale.set(1.0, 1.0, 0.55); optic.position.z = 0.012; hlPod.add(optic);
          for (const [dx, dy] of [[-0.052, 0.042], [0.052, 0.042], [-0.052, -0.042], [0.052, -0.042]]) {
            const dBar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.011, 0.016), matDrl);
            dBar.position.set(dx, dy, 0.016); hlPod.add(dBar);
          }
          chassis.add(hlPod);
        }
      }

      // 3. SEAMLESS SUNKEN 992 GT3 FRUNK BONNET (Snaps 100% flush to perimeter inner edge -> ZERO gaps!)
      {
        const hoodRings = [];
        const hZ = [0.68, 0.90, 1.14, 1.38, 1.62, 1.86, 2.08, 2.24];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const wzB = hZ[hi];
          const noseArc = sstep(0.55, 1.0, (wzB - 0.68) / (2.24 - 0.68));
          const ring = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const wz = isF ? (perim.fZ(tx) - 0.035) : (wzB - 0.125 * (tx * tx) * noseArc);
            const hw = isF ? (perim.fCornerHW * 0.94) : (pTopInX(Math.min(2.14, wz)) + 0.045);
            const px = tx * hw;
            const yT = isF ? (0.525 + 0.048 * (tx * tx) + 0.002) : pBonnetY(px, wz);
            ring.push([px, yT, wz]);
          }
          hoodRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(hoodRings, matPaint, false, 1.0, true));

        // Exposed Carbon Racing Stripe + Twin GT3 Hood Nostrils + Crest
        const stripeRings = [];
        for (let hi = 0; hi < hZ.length; hi++) {
          const wz = Math.min(2.22, hZ[hi]);
          const uZ = clamp01((wz - 0.68) / (2.22 - 0.68));
          const sw = 0.165 - 0.040 * uZ;
          stripeRings.push([[-sw, pBonnetY(-sw, wz) + 0.005, wz], [0, pBonnetY(0, wz) + 0.006, wz], [sw, pBonnetY(sw, wz) + 0.005, wz]]);
        }
        chassis.add(this._buildSmoothLoft(stripeRings, matGlossCarbon, false, 1.0, false));
        for (const sx of [-1, 1]) {
          const nos = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.020, 0.095), matJetBlack);
          nos.position.set(sx * 0.24, pBonnetY(sx * 0.24, 1.88) + 0.004, 1.88);
          nos.rotation.set(0.22, sx * -0.06, 0); chassis.add(nos);
        }
        const crest = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.012, 0.064), new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.25, metalness: 0.8 }));
        crest.position.set(0, pBonnetY(0, 2.06) + 0.007, 2.06); crest.rotation.x = 0.24; chassis.add(crest);
      }

      // 4. CONTINUOUS TEARDROP 911 FLYLINE ROOF (EXACT 1,279 mm HEIGHT) + SOLID INTERIOR + REAR ENGINE DECK!
      const pFlyY = (z) => (z >= -0.22 ? (1.190 + 0.036 * Math.sin(clamp01((0.20 - z) / 0.42) * Math.PI * 0.65)) : (1.224 + (0.875 - 1.224) * Math.pow(clamp01((-0.22 - z) / 1.72), 1.38)));
      const pFlyW = (z) => (z >= -0.22 ? (0.595 - 0.010 * clamp01((0.20 - z) / 0.42)) : (0.585 + (0.725 - 0.585) * Math.pow(clamp01((-0.22 - z) / 1.72), 0.90)));

      {
        const wsRings = [], rwRings = [], roofRings = [], headRings = [], rStripe = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 0.72 + (0.20 - 0.72) * v, yW = 0.800 + (1.190 - 0.800) * Math.pow(v, 0.92), hwW = 0.720 + (0.595 - 0.720) * v;
          const zR = -0.76 + (-1.62 - (-0.76)) * v, yR = pFlyY(zR), hwR = 0.540 + (0.640 - 0.540) * v;
          const rW = [], rR = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            rW.push([tx * hwW, yW + 0.022 * (1 - tx * tx), zW + 0.085 * (1 - 0.22 * v) * (1 - tx * tx)]);
            rR.push([tx * hwR, yR + 0.022 * (1 - tx * tx), zR - 0.022 * (1 - tx * tx)]);
          }
          wsRings.push(rW); rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, mat911Glass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, mat911Glass, true, 1.0, false));
        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.038, 0.13), matJetBlack); cowl.position.set(0, 0.802, 0.72); chassis.add(cowl);

        for (const z of [0.20, 0.02, -0.18, -0.38, -0.58, -0.78]) {
          const hw = pFlyW(z), yE = pFlyY(z), rT = [], rH = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            const d = 0.024 * (1 - tx * tx);
            rT.push([tx * hw, yE + d, z]); rH.push([tx * (hw - 0.012), yE + d - 0.022, z]);
          }
          roofRings.push(rT); headRings.push(rH);
          rStripe.push([[-0.165, yE + 0.025, z], [0, yE + 0.029, z], [0.165, yE + 0.025, z]]);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(rStripe, matGlossCarbon, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));
      }

      const make911P = (p0, p1, r, mat) => {
        const d = new THREE.Vector3().subVectors(p1, p0);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat);
        m.position.copy(p0).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
        m.castShadow = true; return m;
      };
      for (const sx of [-1, 1]) {
        chassis.add(make911P(new THREE.Vector3(sx * 0.720, 0.802, 0.705), new THREE.Vector3(sx * 0.595, 1.190, 0.200), 0.030, matPaint));
        const rPts = [0.20, -0.04, -0.28, -0.52, -0.78];
        for (let ri = 0; ri < rPts.length - 1; ri++) chassis.add(make911P(new THREE.Vector3(sx * pFlyW(rPts[ri]), pFlyY(rPts[ri]), rPts[ri]), new THREE.Vector3(sx * pFlyW(rPts[ri + 1]), pFlyY(rPts[ri + 1]), rPts[ri + 1]), 0.030, matPaint));
        chassis.add(make911P(new THREE.Vector3(sx * 0.732, 0.825, -0.44), new THREE.Vector3(sx * 0.592, 1.192, -0.42), 0.019, matJetBlack));
        const cRings = [];
        for (let ci = 0; ci <= 8; ci++) {
          const u = ci / 8, zR = -0.76 + (-1.94 - (-0.76)) * u, zF = -0.68 + (-1.14 - (-0.68)) * Math.pow(u, 0.82);
          const yS = pFlyY(zR), xO = pFlyW(zR) + 0.075 * Math.pow(u, 0.85), xI = pFlyW(zR) - 0.045;
          cRings.push([[sx * xO, yS - 0.014, zF], [sx * (xO + 0.008), yS - 0.004, (zF + zR) * 0.5], [sx * (xO - 0.012), yS + 0.006, zR], [sx * xI, yS + 0.002, zR]]);
        }
        chassis.add(this._buildSmoothLoft(cRings, matPaint, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(cRings, matInteriorDk, sx > 0, 1.0, false));
        const sg = [
          [[sx * 0.722, 0.800,  0.69], [sx * 0.595, 1.188,  0.20]],
          [[sx * 0.730, 0.812,  0.10], [sx * 0.588, 1.224, -0.14]],
          [[sx * 0.735, 0.826, -0.44], [sx * 0.592, 1.196, -0.42]],
          [[sx * 0.742, 0.846, -0.86], [sx * 0.618, 1.132, -0.74]],
          [[sx * 0.758, 0.868, -1.14], [sx * 0.695, 0.960, -1.04]]
        ];
        chassis.add(this._buildSmoothLoft(sg, mat911Glass, sx < 0, 1.0, false));
        const dc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.58, 1.56), matInteriorDk); dc.position.set(sx * 0.74, 0.48, 0.02); chassis.add(dc);
      }
      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.60, 0.08), matInteriorDk); fw.position.set(0, 0.48, 0.68); chassis.add(fw);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.60, 0.08), matInteriorDk); rb.position.set(0, 0.48, -0.82); chassis.add(rb);

      hoodPivot.position.set(0, pFlyY(-1.60), -1.60); hoodPivot.rotation.x = 0; hoodPivot.userData.openDir = 1; hoodPivot.userData.openAngle = 0.78;
      const deckLid = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.036, 0.42), matJetBlack);
      deckLid.position.set(0, -0.05, -0.22); deckLid.rotation.x = 0.24; hoodPivot.add(deckLid);

      // 5. SEAMLESS REAR DECK, GROUNDED SWAN-NECK WING, DUCKTAIL, FULL-WIDTH LED BAR & DIFFUSER!
      {
        const nRX = 16;
        const deckRings = [];
        for (let di = 0; di < 4; di++) {
          const zBase = [-1.62, -1.86, -2.06, -2.24][di];
          const isLip = (di === 3);
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const zC = isLip ? (perim.rZ(tx) + 0.035) : (zBase + 0.045 * (tx * tx));
            const hw = isLip ? (perim.rCornerHW * 0.94) : (pTopInX(zBase) + 0.045);
            const yB = isLip ? 0.840 : pBeltY(zBase, false);
            ring.push([tx * hw, yB + 0.015 * (1 - tx * tx), zC]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // Integrated Ducktail Lip
        const duckRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.72, zC = -2.18 + 0.065 * (tx * tx), yB = 0.855 + 0.016 * (1 - tx * tx);
          duckRings.push([[xW, yB, zC + 0.14], [xW, yB + 0.062, zC - 0.04], [xW, yB + 0.042, zC - 0.05], [xW, yB - 0.006, zC]]);
        }
        chassis.add(this._buildSmoothLoft(duckRings, matPaint, true, 1.0, true));

        // Razor-Slim Full-Width 992 Crimson LED Taillight Bar proud of seamless rear surface!
        const tlChan = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const zC = perim.rZ(tx) - 0.028;
          tlChan.push([[tx * perim.rCornerHW * 0.96, 0.742, zC], [tx * perim.rCornerHW * 0.96, 0.788, zC]]);
        }
        chassis.add(this._buildSmoothLoft(tlChan, matJetBlack, true, 1.0, false));
        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const barR = [];
          for (let k = 0; k <= 8; k++) {
            const tx = sx * (k / 8);
            const zC = perim.rZ(tx) - 0.034;
            barR.push([[tx * perim.rCornerHW * 0.95, 0.756, zC], [tx * perim.rCornerHW * 0.95, 0.774, zC]]);
          }
          chassis.add(this._buildSmoothLoft(barR, tMat, sx > 0, 1.0, false));
          const rRef = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 0.024), matRedRefl);
          rRef.position.set(sx * 0.56, 0.625, perim.rZ(sx * 0.74) - 0.020); rRef.rotation.y = sx * -0.18; chassis.add(rRef);
        }
        const platePocket = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.175, 0.03), matJetBlack);
        platePocket.position.set(0, 0.505, -2.295); chassis.add(platePocket);

        // Lower Rear Diffuser & Fins framing Twin Center-Exit Exhausts
        const diffRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * perim.rCornerHW, zC = perim.rZ(tx) - 0.012;
          diffRings.push([[xW, 0.15, zC + 0.07], [xW, 0.24, zC - 0.015], [xW, 0.355, zC - 0.004]]);
        }
        chassis.add(this._buildSmoothLoft(diffRings, matMatteBlk, true, 1.0, true));
        for (const fx of [-0.46, -0.28, 0.28, 0.46]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.16, 0.22), matMatteBlk);
          fin.position.set(fx, 0.235, -2.21); chassis.add(fin);
        }

        // GROUNDED 992.2 GT3 SWAN-NECK WING
        const wingRings = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -1 + (2 * j) / 14;
          const xW = tx * 0.74, yA = 1.095 + 0.020 * (1 - tx * tx), zS = -2.06 - 0.048 * (tx * tx);
          wingRings.push([[xW, yA - 0.004, zS + 0.135], [xW, yA + 0.022, zS + 0.025], [xW, yA + 0.030, zS - 0.145], [xW, yA + 0.015, zS - 0.145], [xW, yA - 0.008, zS + 0.020], [xW, yA - 0.004, zS + 0.135]]);
        }
        chassis.add(this._buildSmoothLoft(wingRings, matPaint, false, 1.0, true));
        for (const sx of [-1, 1]) {
          const snCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(sx * 0.34, 0.760, -1.92),
            new THREE.Vector3(sx * 0.34, 0.940, -1.94),
            new THREE.Vector3(sx * 0.34, 1.132, -1.97),
            new THREE.Vector3(sx * 0.34, 1.158, -2.04),
            new THREE.Vector3(sx * 0.34, 1.112, -2.08)
          ]);
          const snStrut = new THREE.Mesh(new THREE.TubeGeometry(snCurve, 16, 0.022, 8, false), matJetBlack);
          snStrut.castShadow = true; chassis.add(snStrut);
          const deckFoot = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.045, 0.14), matJetBlack);
          deckFoot.position.set(sx * 0.34, 0.875, -1.93); chassis.add(deckFoot);
          const wingCleat = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.036, 0.15), matJetBlack);
          wingCleat.position.set(sx * 0.34, 1.116, -2.08); chassis.add(wingCleat);
          const endp = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.145, 0.31), matJetBlack);
          endp.position.set(sx * 0.745, 1.095, -2.11); endp.rotation.z = sx * -0.06; chassis.add(endp);
        }
      }

      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.065, 4.02), matMatteBlk); floorSpine.position.set(0, 0.135, 0.00); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.065, 1.58), matMatteBlk); floorMid.position.set(0, 0.135, 0.02); chassis.add(floorMid);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.24, 0.71);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("porsche_dakar", { arch: "jdm",      style: "supercar",       rhd: false, beltY: 0.80, roofY: 1.21, seatZ: -0.12, yFloor: 0.36, cabW: 1.48, windZ: 0.56, windY: 1.00, windTilt: -0.94, dashDrop: 0.050, dashBack: 0.06, special: "r35_mfd" });
