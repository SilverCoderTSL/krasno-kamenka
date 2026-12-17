// Auto-modularized vehicle builder: nsx_typer (1991 Hokura AXL-R Type-R (NA1))
KK.VehicleBuilder.registerCar("nsx_typer", function(ctx) {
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
      // DEV-EXCLUSIVE: 1991 HOKURA AXL-R TYPE-R (NA1 HONDA NSX) — EXACT 1:1 REMODEL!
      // Length: 4,420 mm | Width: 1,810 mm | Height: 1,172 mm | Wheelbase: 2,530 mm
      // Multi-section smooth-lofted curved aluminum monocoque, F-16 jet-black canopy,
      // flush curved pop-up headlights with enclosed fender buckets, deep mid-engine
      // side intakes, panoramic rear glass hatch revealing transverse 3.0L C30A
      // DOHC VTEC V6, integrated hoop wing & full-width smoked-ruby rear light bar!
      // ======================================================================
      plateText = "AXL-R90";
      roundHL = false;
      const w = spec.bodyWidth; // 1.810 m exact
      hlY = 0.56; hlZ = 1.94; hlSpread = 0.56;

      matPaint.roughness = 0.13;
      matPaint.metalness = 0.30;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x0c0f14, roughness: 0.11, metalness: 0.48 });
      const matShroudBlk  = new THREE.MeshStandardMaterial({ color: 0x0c0f14, roughness: 0.25, metalness: 0.35, side: THREE.DoubleSide });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.86, metalness: 0.10 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matSmokedTail = new THREE.MeshStandardMaterial({ color: 0x3b080e, emissive: 0x180204, emissiveIntensity: 0.25, roughness: 0.10, metalness: 0.56 });
      const matTurnClear  = new THREE.MeshBasicMaterial({ color: 0xf4f8fc });
      const matTurnAmber  = new THREE.MeshBasicMaterial({ color: 0xff9f0a });
      const matFogLens    = new THREE.MeshStandardMaterial({ color: 0xdce8f4, emissive: 0x3a4856, roughness: 0.18, metalness: 0.35 });
      const matCoolant    = new THREE.MeshStandardMaterial({ color: 0xeaf0f2, roughness: 0.45, metalness: 0.05 });
      const matYellowCap  = new THREE.MeshStandardMaterial({ color: 0xf0c419, roughness: 0.40 });
      const matAlum       = new THREE.MeshStandardMaterial({ color: 0xbac3cd, roughness: 0.30, metalness: 0.82 });
      const matRedBadge   = new THREE.MeshStandardMaterial({ color: 0xd91822, roughness: 0.22, metalness: 0.40 });
      // Reflective Blue-Smoked F-16 Canopy Glass (opacity 0.42 < 0.45 -> auto-hides in 1st-person POV!)
      const matNsxGlass   = new THREE.MeshStandardMaterial({
        color: 0x3a88bd, emissive: 0x092438, emissiveIntensity: 0.22,
        roughness: 0.06, metalness: 0.66,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matJetBlack, matMatteBlk, matInteriorDk, matSmokedTail
      ];

      // ----------------------------------------------------------------------
      // EXACT 1:1 1991 NA1 NSX PARAMETRIC CURVE FUNCTIONS
      // Length = 4.420m (z = -2.21..+2.21), Width = 1.810m (hw_max = 0.905m)
      // Wheelbase = 2.530m (Front +1.31, Rear -1.22), Standing Roof Height = 1.172m!
      // ----------------------------------------------------------------------
      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const nsxHW = (z) => {
        let hw = 0.875;
        hw += 0.018 * Math.exp(-Math.pow((z - 1.31) / 0.45, 2)); // Front fender swell (~0.893m)
        hw += 0.030 * Math.exp(-Math.pow((z + 1.22) / 0.55, 2)); // Rear haunch max = 0.905m (1,810 mm!)
        hw -= 0.022 * Math.exp(-Math.pow((z + 0.08) / 0.52, 2)); // Sleek concave door waist
        if (z > 1.56) {
          const u = clamp01((z - 1.56) / 0.66);
          hw -= 0.245 * Math.pow(u, 2.1); // Smooth curved wedge nose corner taper (0.630m at tip)
        }
        if (z < -1.62) {
          const u = clamp01((-1.62 - z) / 0.60);
          hw -= 0.140 * Math.pow(u, 2.0); // Sleek long tail corner taper (0.735m at tip)
        }
        return hw;
      };

      const nsxBeltY = (z) => {
        if (z >= 0.72) {
          const u = clamp01((z - 0.72) / (2.21 - 0.72));
          const base = 0.735 - 0.265 * Math.pow(u, 1.32);
          const archBump = 0.036 * Math.exp(-Math.pow((z - 1.31) / 0.42, 2));
          return base + archBump;
        } else if (z >= -1.62) {
          const u = clamp01((0.72 - z) / (0.72 + 1.62));
          return 0.735 + 0.045 * sstep(0.25, 1.0, u);
        } else {
          const u = clamp01((-1.62 - z) / (2.20 - 1.62));
          return 0.780 - 0.032 * Math.pow(u, 1.3);
        }
      };

      const nsxBotY = (z) => {
        let y = 0.115;
        if (z > 1.88) y += 0.030 * sstep(1.88, 2.21, z);
        else if (z < -1.78) y += 0.065 * sstep(-1.78, -2.20, z);
        const df = Math.abs(z - 1.31);
        if (df < 0.355) y = Math.max(y, 0.265 + Math.sqrt(Math.max(0, 0.355 * 0.355 - df * df)));
        const dr = Math.abs(z + 1.22);
        if (dr < 0.372) y = Math.max(y, 0.275 + Math.sqrt(Math.max(0, 0.372 * 0.372 - dr * dr)));
        return y;
      };

      const nsxTopInnerX = (z) => {
        if (z > 0.72) {
          const u = clamp01((z - 0.72) / (2.21 - 0.72));
          return 0.68 - 0.16 * Math.pow(u, 1.35);
        } else if (z > -1.62) {
          const u = clamp01((0.72 - z) / (0.72 + 1.62));
          return 0.725 - 0.03 * Math.sin(u * Math.PI);
        } else {
          const u = clamp01((-1.62 - z) / (2.20 - 1.62));
          return 0.73 - 0.08 * Math.pow(u, 1.35);
        }
      };

      // Exact curved hood height helper (shared by hood loft, pop-up headlight lids & nose bridge!)
      const nsxHoodY = (px, wz) => {
        const uZ = clamp01((wz - 0.72) / (2.19 - 0.72));
        const halfW = nsxTopInnerX(wz) + 0.014;
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, halfW)));
        const baseY = nsxBeltY(wz);
        const noseBlend = sstep(0.75, 1.0, uZ);
        const camber = (0.022 * (1 - noseBlend) + 0.012 * noseBlend) * (1 - tx * tx);
        const frontTuck = -0.012 * Math.pow(noseBlend, 1.6);
        return baseY + camber + frontTuck;
      };

      // Exact front & rear bumper plan-view Z contours so flank corners terminate cleanly inside bumpers!
      const nsxFrontCornerZ = (xAbs) => {
        const tx = clamp01(xAbs / 0.725);
        return 2.205 - 0.115 * (tx * tx);
      };
      const nsxRearCornerZ = (xAbs) => {
        const tx = clamp01(xAbs / 0.775);
        return -2.200 + 0.055 * (tx * tx);
      };

      const zStations = [
        -2.20, -2.10, -1.96, -1.80, -1.615,
        -1.592, -1.560, -1.510, -1.440, -1.355, -1.285, -1.220, -1.155, -1.085, -1.000, -0.930, -0.880, -0.848,
        -0.830, -0.72, -0.60, -0.45, -0.25, 0.05, 0.38, 0.72, 0.935,
        0.955, 0.985, 1.035, 1.100, 1.180, 1.245, 1.310, 1.375, 1.440, 1.520, 1.585, 1.635, 1.665,
        1.685, 1.82, 1.96, 2.09, 2.20
      ];

      // ----------------------------------------------------------------------
      // 1. SCULPTED CURVED LEFT & RIGHT NA1 ALUMINUM BODY FLANKS + SIDE AIR INTAKE SCOOPS!
      //    Corner Z is swept dynamically by radial X so side corners never poke past front/rear bumpers!
      // ----------------------------------------------------------------------
      const vSteps = 10;
      for (const sx of [-1, 1]) {
        const rings = [];
        for (let zi = 0; zi < zStations.length; zi++) {
          const z = zStations[zi];
          const hw = nsxHW(z);
          const yb = nsxBotY(z);
          const yt = nsxBeltY(z);
          const inX = nsxTopInnerX(z);
          const spanY = Math.max(0.055, yt - yb);
          const inArch = (Math.abs(z - 1.31) < 0.355) || (Math.abs(z + 1.22) < 0.372);
          const frontCornerBlend = sstep(1.88, 2.20, z);
          const rearCornerBlend  = sstep(-1.82, -2.20, z);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            let px, py, xMag;
            if (v <= 0.78) {
              const u = v / 0.78;
              py = yb + spanY * Math.pow(u, 0.96);
              const tuckBot = inArch ? 0.012 : 0.052;
              xMag = hw - tuckBot * Math.pow(1 - u, 2.0) + 0.028 * Math.sin(u * Math.PI) - 0.032 * Math.pow(u, 3.0);
              // Iconic sculpted NA1 mid-engine side air intake recess (z = -0.30 .. -0.78, y = 0.25 .. 0.62)!
              if (z < -0.26 && z > -0.82 && py > 0.24 && py < 0.64) {
                const uScoopZ = sstep(-0.26, -0.68, z) * sstep(-0.82, -0.74, z);
                const uScoopY = Math.sin(clamp01((py - 0.24) / 0.40) * Math.PI);
                xMag -= 0.072 * uScoopZ * uScoopY;
              }
              px = sx * xMag;
            } else {
              const u = (v - 0.78) / 0.22;
              const edgeX = hw - 0.032;
              xMag = edgeX + (inX - edgeX) * Math.pow(u, 0.92);
              px = sx * xMag;
              const popDip = (z > 1.56 && z < 1.98)
                ? 0.022 * Math.sin(clamp01((z - 1.56) / 0.42) * Math.PI) * Math.sin(u * Math.PI)
                : 0;
              py = yt + Math.sin(u * Math.PI) * 0.016 - 0.006 * u - popDip;
            }

            // Sweep corner Z smoothly into the front/rear bumper curve so ZERO side flank pokes out!
            let pz = z;
            if (frontCornerBlend > 0) {
              const zCap = nsxFrontCornerZ(xMag) - 0.006;
              pz = z * (1 - frontCornerBlend) + Math.min(z, zCap) * frontCornerBlend;
            }
            if (rearCornerBlend > 0) {
              const zCap = nsxRearCornerZ(xMag) + 0.006;
              pz = z * (1 - rearCornerBlend) + Math.max(z, zCap) * rearCornerBlend;
            }
            ring.push([px, py, pz]);
          }
          rings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rings, matPaint, sx > 0, 1.2, true));

        // Rolled dark inner wheel-arch return lips (staggered 15" front, 16" rear!)
        for (const [az, cy, rArch] of [[1.31, 0.265, 0.355], [-1.22, 0.275, 0.372]]) {
          const archRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1.0 - ai / 18);
            const pz = az + Math.cos(ang) * rArch;
            const py = cy + Math.sin(ang) * rArch;
            const xOut = nsxHW(pz) - 0.012;
            const xIn  = xOut - 0.088;
            archRings.push([[sx * xOut, py, pz], [sx * xIn, py - 0.010, pz]]);
          }
          chassis.add(this._buildSmoothLoft(archRings, matJetBlack, sx < 0, 1.0, false));
        }

        // Sleek Recessed NA1 Mid-Engine Side Air Duct
        const scoopIn = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.29, 0.14), matJetBlack);
        scoopIn.position.set(sx * (nsxHW(-0.69) - 0.068), 0.435, -0.69);
        chassis.add(scoopIn);
        const scoopVane = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.022, 0.20), matPaint);
        scoopVane.position.set(sx * (nsxHW(-0.66) - 0.056), 0.435, -0.66);
        chassis.add(scoopVane);

        // Matte-Black Lower Rocker Sill Edge
        const sillBlk = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.036, 1.80), matMatteBlk);
        sillBlk.position.set(sx * 0.835, 0.112, 0.04);
        chassis.add(sillBlk);

        // Front Amber Fender Side Marker + Rear Red Quarter Side Marker
        const fMarker = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.036, 0.105), matTurnAmber);
        fMarker.position.set(sx * (nsxHW(1.76) - 0.008), 0.365, 1.76);
        chassis.add(fMarker);
        const rMarker = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.038, 0.115), matRedBadge);
        rMarker.position.set(sx * (nsxHW(-1.78) - 0.006), 0.395, -1.78);
        chassis.add(rMarker);
      }

      // ----------------------------------------------------------------------
      // 2. SLEEK CURVED NA1 FRONT BUMPER, 3-PORT RADIATOR GRILLE, CLEAR+AMBER TURNS & CHIN LIP
      //    Outer width (0.635m) & lower edge (0.142m) sealed flush with swept flank ends!
      // ----------------------------------------------------------------------
      {
        const nFX = 18;
        const frontRings = [];
        for (let j = 0; j <= nFX; j++) {
          const tx = -1 + (2 * j) / nFX;
          const xW = tx * 0.725;
          const zNose = 2.210 - 0.115 * (tx * tx);
          const yTop  = 0.473 + 0.012 * (1 - tx * tx);
          const yBot  = 0.142 + 0.006 * (tx * tx);
          const ring = [];
          for (let iy = 0; iy <= 6; iy++) {
            const v = iy / 6;
            const y = yBot + v * (yTop - yBot);
            const bulge = 0.036 * Math.sin(Math.pow(v, 0.82) * Math.PI);
            ring.push([xW, y, zNose + bulge]);
          }
          frontRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(frontRings, matPaint, false, 1.0, true));

        // Matte-Black Wrap-Around NA1 Front Chin Lip Spoiler (tucked cleanly under front bumper)
        const chinRings = [];
        for (let j = 0; j <= nFX; j++) {
          const tx = -1 + (2 * j) / nFX;
          const xW = tx * 0.765;
          const zTip = 2.212 - 0.215 * (tx * tx);
          chinRings.push([
            [xW, 0.148, zTip - 0.22],
            [xW, 0.146, zTip],
            [xW, 0.112, zTip + 0.006],
            [xW, 0.112, zTip - 0.22]
          ]);
        }
        chassis.add(this._buildSmoothLoft(chinRings, matMatteBlk, true, 1.0, true));
      }

      // Recessed Center Lower Radiator Grille + Horizontal Painted Splitter Bar + Flanking Fog Lamps!
      const centerGrille = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.125, 0.055), matJetBlack);
      centerGrille.position.set(0, 0.235, 2.208);
      chassis.add(centerGrille);
      const splitterBar = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.026, 0.068), matPaint);
      splitterBar.position.set(0, 0.242, 2.222);
      chassis.add(splitterBar);

      // Iconic Silver-Framed Formula-Red H Nose Crest perched on the curved front nose!
      const hBezel = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.060, 0.012), matChrome);
      hBezel.position.set(0, 0.478, 2.138); hBezel.rotation.x = 0.26; chassis.add(hBezel);
      const hCore = new THREE.Mesh(new THREE.BoxGeometry(0.060, 0.048, 0.014), matRedBadge);
      hCore.position.set(0, 0.479, 2.140); hCore.rotation.x = 0.26; chassis.add(hCore);

      for (const sx of [-1, 1]) {
        const tGrp = new THREE.Group();
        tGrp.position.set(sx * 0.485, 0.358, 2.178);
        tGrp.rotation.y = sx * 0.26;
        tGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.052, 0.032), matJetBlack));
        const clr = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.040, 0.036), matTurnClear);
        clr.position.set(sx * -0.045, 0, 0.004); tGrp.add(clr);
        const amb = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.040, 0.036), matBlinker);
        amb.position.set(sx * 0.082, 0, 0.004); tGrp.add(amb);
        chassis.add(tGrp);

        const fogGrp = new THREE.Group();
        fogGrp.position.set(sx * 0.515, 0.228, 2.155);
        fogGrp.rotation.y = sx * 0.24;
        fogGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.095, 0.055), matJetBlack));
        const fogL = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.068, 0.032), matFogLens);
        fogL.position.set(sx * -0.02, 0, 0.018); fogGrp.add(fogL);
        chassis.add(fogGrp);
      }

      // ----------------------------------------------------------------------
      // 3. AUTHENTIC REAR-HINGED PURE-PIVOT POP-UP HEADLIGHTS + FULL ENCLOSED WELL TUBS
      //    Hinged flush at z = 1.60; rotates smoothly around X (-0.44 rad).
      //    Deep side cheeks, full bottom/rear pod belly, and 5-walled static fender bay
      //    eliminate ALL see-through gaps from any side or low camera angle!
      // ----------------------------------------------------------------------
      for (const sx of [-1, 1]) {
        const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
        const zHinge = 1.60;
        const yHinge = nsxHoodY(sx * 0.555, zHinge);
        const bayCenterX = sx * 0.555;

        // Recessed tilted floor strictly below the closed hood contour (zero permanent poke-through!)
        const bayFloor = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.024, 0.36), matJetBlack);
        bayFloor.position.set(bayCenterX, nsxHoodY(bayCenterX, 1.77) - 0.165, 1.77);
        bayFloor.rotation.x = 0.24;
        chassis.add(bayFloor);

        const popPivot = new THREE.Group();
        popPivot.position.set(bayCenterX, yHinge, zHinge);
        popPivot.userData.baseY = yHinge;
        popPivot.userData.purePivot = true;
        popPivot.userData.openAngle = 0.44;

        // 3A. Flush Curved Formula-Red Top Lid (matches exact nsxHoodY contour 100% seamlessly when closed!)
        const lidRings = [];
        for (let li = 0; li <= 4; li++) {
          const lz = (li / 4) * 0.34;
          const wz = zHinge + lz;
          const ring = [];
          for (let lj = 0; lj <= 4; lj++) {
            const tx = -1 + (2 * lj) / 4;
            const lx = tx * 0.142;
            const wy = nsxHoodY(bayCenterX + lx, wz) - yHinge;
            ring.push([lx, wy + 0.004, lz]);
          }
          lidRings.push(ring);
        }
        popPivot.add(this._buildSmoothLoft(lidRings, matPaint, false, 1.0, true));
        popPivot.add(this._buildSmoothLoft(lidRings, matJetBlack, true, 1.0, false));

        // 3B. Deep Enclosed Black Shroud Walls + Full Bottom Belly Pan!
        //     Reaches down to -0.225m at the hinge and -0.285m at the front so even when rotated
        //     upward by -0.44 rad (+0.15m lift at nose), the lower lip stays buried well below the fender!
        const leftSideRings = [], rightSideRings = [], bellyRings = [], rearPodRings = [];
        for (let li = 0; li <= 4; li++) {
          const u = li / 4;
          const lz = u * 0.34;
          const pL = lidRings[li][0], pR = lidRings[li][4];
          const botY = -0.148 - 0.048 * u;
          leftSideRings.push([[pL[0], pL[1] - 0.004, lz], [pL[0], botY, lz]]);
          rightSideRings.push([[pR[0], pR[1] - 0.004, lz], [pR[0], botY, lz]]);
          bellyRings.push([
            [pL[0], botY, lz],
            [pR[0], botY, lz]
          ]);
        }
        // Close the rear face of the pod at lz = 0 so nothing peeks through from behind the hinge
        rearPodRings.push([
          [lidRings[0][0][0], lidRings[0][0][1] - 0.008, 0.008],
          [lidRings[0][4][0], lidRings[0][4][1] - 0.008, 0.008]
        ]);
        rearPodRings.push([
          [lidRings[0][0][0], -0.148, 0.008],
          [lidRings[0][4][0], -0.148, 0.008]
        ]);
        popPivot.add(this._buildSmoothLoft(leftSideRings, matShroudBlk, false, 1.0, false));
        popPivot.add(this._buildSmoothLoft(rightSideRings, matShroudBlk, true, 1.0, false));
        popPivot.add(this._buildSmoothLoft(bellyRings, matShroudBlk, true, 1.0, false));
        popPivot.add(this._buildSmoothLoft(rearPodRings, matShroudBlk, true, 1.0, false));

        // 3C. Forward-Aimed Twin Rectangular Projector Faceplate (pre-pitched +0.44 rad to aim straight +Z when open!)
        const lampHead = new THREE.Group();
        lampHead.position.set(0, -0.152, 0.295);
        lampHead.rotation.x = 0.44;
        const faceBack = new THREE.Mesh(new THREE.BoxGeometry(0.282, 0.145, 0.055), matJetBlack);
        lampHead.add(faceBack);
        for (const lx of [-0.064, 0.064]) {
          const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.072, 0.022), matChrome);
          bezel.position.set(lx, 0.006, 0.022); lampHead.add(bezel);
          const proj = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.058, 0.026), sideLensMat);
          proj.position.set(lx, 0.006, 0.026); lampHead.add(proj);
        }
        popPivot.add(lampHead);

        chassis.add(popPivot);
        popupHeadlights.push(popPivot);
      }

      // ----------------------------------------------------------------------
      // 4. STATIONARY SEAMLESS CURVED NA1 FRONT HOOD (ZERO GAP AROUND POP-UP HEADLIGHTS!)
      // ----------------------------------------------------------------------
      {
        // 4A. Rear Wide Hood Deck (z = 0.72 .. 1.605) — full width all the way to the pop-up hinge line!
        const rearHoodRings = [];
        const rHZ = [0.72, 0.94, 1.18, 1.40, 1.54, 1.605];
        const nHX = 12;
        for (let hi = 0; hi < rHZ.length; hi++) {
          const wz = rHZ[hi];
          const halfHoodW = nsxTopInnerX(wz) + 0.072;
          const topRing = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const px = tx * halfHoodW;
            topRing.push([px, nsxHoodY(px, wz), wz]);
          }
          rearHoodRings.push(topRing);
        }
        chassis.add(this._buildSmoothLoft(rearHoodRings, matPaint, false, 1.0, true));

        // 4B. Center Hood Tongue cleanly filling between left & right pop-up headlights (x = -0.418..+0.418)!
        const frontHoodRings = [];
        const fHZ = [1.595, 1.74, 1.88, 2.02, 2.18];
        for (let hi = 0; hi < fHZ.length; hi++) {
          const wzBase = fHZ[hi];
          const uZ = clamp01((wzBase - 1.595) / (2.18 - 1.595));
          const noseArc = sstep(0.45, 1.0, uZ);
          const halfW = 0.418;
          const topRing = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            const wz = wzBase - 0.045 * (tx * tx) * noseArc;
            const px = tx * halfW;
            const yTop = (hi === fHZ.length - 1)
              ? (0.473 + 0.012 * (1 - tx * tx) + 0.004)
              : nsxHoodY(px, wz);
            topRing.push([px, yTop, wz]);
          }
          frontHoodRings.push(topRing);
        }
        chassis.add(this._buildSmoothLoft(frontHoodRings, matPaint, false, 1.0, true));

        // 4C. Outer Fender Trim Strips beside both pop-up lids (seals outer edge x = 0.692..fender crown!)
        for (const sx of [-1, 1]) {
          const stripRings = [];
          for (const wz of [1.59, 1.72, 1.84, 1.96]) {
            const xIn  = 0.692;
            const xOut = nsxHW(wz) - 0.024;
            stripRings.push([
              [sx * xIn,  nsxHoodY(sx * xIn, wz) - 0.001, wz],
              [sx * xOut, nsxBeltY(wz) - 0.001,           wz]
            ]);
          }
          chassis.add(this._buildSmoothLoft(stripRings, matPaint, sx < 0, 1.0, true));
        }

        // 4D. Smooth Fixed Nose Bridge Ahead of Pop-Ups (overlaps cleanly under lid front!)
        const nbRings = [];
        const nbZ = [1.93, 2.07, 2.21];
        for (let ni = 0; ni < nbZ.length; ni++) {
          const zBase = nbZ[ni];
          const u = ni / (nbZ.length - 1);
          const ring = [];
          for (let j = 0; j <= 14; j++) {
            const tx = -1 + (2 * j) / 14;
            const z = zBase - 0.115 * (tx * tx) * u;
            const px = tx * (ni === nbZ.length - 1 ? 0.725 : (nsxHW(Math.min(2.19, z)) - 0.016));
            const y = (ni === nbZ.length - 1)
              ? (0.473 + 0.012 * (1 - tx * tx))
              : (nsxHoodY(px, Math.min(2.19, z)) - 0.002);
            ring.push([px, y, z]);
          }
          nbRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(nbRings, matPaint, false, 1.0, true));
      }

      // ----------------------------------------------------------------------
      // 5. AUTHENTIC F-16 SMOOTH-ARCHING CANOPY, SWEEPING B-PILLAR SAIL
      //    & OPENING CURVED WRAP-AROUND REAR GLASS ENGINE HATCH ON `hoodPivot`!
      // ----------------------------------------------------------------------
      const canopyProfileY = (z) => {
        if (z >= -0.52) {
          const u = clamp01((0.18 - z) / 0.70);
          return 1.078 + 0.032 * Math.sin(u * Math.PI) + 0.006 * u;
        }
        const u = clamp01((-0.52 - z) / 1.16);
        return 1.084 + (0.778 - 1.084) * Math.pow(u, 1.12);
      };
      const canopyHalfW = (z) => {
        if (z >= -0.52) {
          const u = clamp01((0.18 - z) / 0.70);
          return 0.585 - 0.015 * u;
        }
        const u = clamp01((-0.52 - z) / 1.16);
        return 0.570 + (0.695 - 0.570) * Math.pow(u, 0.85);
      };

      // 5A. Steeply Raked Curved Wrap-Around Windshield
      {
        const wsRings = [];
        const nWX = 10;
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zBase = 0.75 + (0.18 - 0.75) * v;
          const yBase = 0.730 + (1.078 - 0.730) * Math.pow(v, 0.90);
          const halfW = 0.735 + (0.585 - 0.735) * v;
          const bowZ  = 0.088 * (1 - 0.22 * v);
          const ring = [];
          for (let j = 0; j <= nWX; j++) {
            const tx = -1 + (2 * j) / nWX;
            ring.push([tx * halfW, yBase + 0.024 * (1 - tx * tx), zBase + bowZ * (1 - tx * tx)]);
          }
          wsRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matNsxGlass, true, 1.0, false));

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.038, 0.13), matJetBlack);
        cowl.position.set(0, 0.732, 0.75); chassis.add(cowl);

        // GPU-Light Procedural Windshield Sunstrip Banner ("HOKURA // AXL-R  DEV")
        const banCv = document.createElement("canvas");
        banCv.width = 512; banCv.height = 64;
        const bctx = banCv.getContext("2d");
        bctx.fillStyle = "#0a0d12"; bctx.fillRect(0, 0, 512, 64);
        bctx.fillStyle = "#d91822"; bctx.fillRect(0, 56, 512, 8);
        bctx.fillStyle = "#f2f5f8"; bctx.font = "900 28px monospace"; bctx.textAlign = "center"; bctx.textBaseline = "middle";
        bctx.fillText("HOKURA // AXL-R", 218, 30);
        bctx.fillStyle = "#d91822"; bctx.fillRect(368, 14, 96, 32);
        bctx.fillStyle = "#ffffff"; bctx.font = "900 20px monospace";
        bctx.fillText("DEV", 416, 31);
        const matBanner = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(banCv), side: THREE.DoubleSide });
        const banGeo = new THREE.BufferGeometry();
        const bPos = [], bUv = [], bIdx = [];
        const bSegs = 12;
        const vBotB = 0.82, vTopB = 0.985;
        for (let r = 0; r <= 1; r++) {
          const v = r === 0 ? vBotB : vTopB;
          const zBase = 0.75 + (0.18 - 0.75) * v;
          const yBase = 0.730 + (1.078 - 0.730) * Math.pow(v, 0.90);
          const halfW = (0.735 + (0.585 - 0.735) * v) - 0.012;
          const bowZ  = 0.088 * (1 - 0.22 * v);
          for (let j = 0; j <= bSegs; j++) {
            const u = j / bSegs;
            // Looking from front (+Z toward -Z), left-to-right is +X to -X
            const tx = 1 - 2 * u;
            bPos.push(tx * halfW, yBase + 0.024 * (1 - tx * tx) + 0.004, zBase + bowZ * (1 - tx * tx) + 0.004);
            bUv.push(u, r);
          }
        }
        for (let j = 0; j < bSegs; j++) {
          const a = j, b = j + 1, c = bSegs + 1 + j, d = bSegs + 2 + j;
          bIdx.push(a, b, d, a, d, c);
        }
        banGeo.setAttribute("position", new THREE.Float32BufferAttribute(bPos, 3));
        banGeo.setAttribute("uv", new THREE.Float32BufferAttribute(bUv, 2));
        banGeo.setIndex(bIdx);
        banGeo.computeVertexNormals();
        chassis.add(new THREE.Mesh(banGeo, matBanner));
      }

      // 5B. Smoothly Arched Glossy Piano-Black F-16 Roof (z = +0.18..-0.54) + Solid Dark Headliner!
      {
        const roofRings = [];
        const headlinerRings = [];
        const rZ = [0.18, 0.04, -0.10, -0.24, -0.38, -0.52];
        const nRX = 10;
        for (let ri = 0; ri < rZ.length; ri++) {
          const z = rZ[ri];
          const halfW = canopyHalfW(z);
          const yEdge = canopyProfileY(z);
          const ring = [];
          const hRing = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const dome = 0.022 * (1 - tx * tx);
            ring.push([tx * halfW, yEdge + dome, z]);
            hRing.push([tx * (halfW - 0.012), yEdge + dome - 0.020, z]);
          }
          roofRings.push(ring);
          headlinerRings.push(hRing);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matJetBlack, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headlinerRings, matInteriorDk, false, 1.0, false));
      }

      const makeNsxPillar = (p0, p1, r0, r1, mat) => {
        const dir = new THREE.Vector3().subVectors(p1, p0);
        const len = dir.length();
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 8), mat);
        mesh.position.copy(p0).addScaledVector(dir, 0.5);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        mesh.castShadow = true;
        return mesh;
      };

      for (const sx of [-1, 1]) {
        // Steep Glossy Piano-Black F-16 A-Pillar
        chassis.add(makeNsxPillar(
          new THREE.Vector3(sx * 0.728, 0.735, 0.735),
          new THREE.Vector3(sx * 0.585, 1.078, 0.180),
          0.032, 0.030, matJetBlack
        ));
        // Smooth Curved Roof Side Cantrail following exact canopyProfileY(z)
        const railPts = [0.18, -0.02, -0.22, -0.40, -0.52];
        for (let ri = 0; ri < railPts.length - 1; ri++) {
          const z0 = railPts[ri], z1 = railPts[ri + 1];
          chassis.add(makeNsxPillar(
            new THREE.Vector3(sx * canopyHalfW(z0), canopyProfileY(z0), z0),
            new THREE.Vector3(sx * canopyHalfW(z1), canopyProfileY(z1), z1),
            0.030, 0.030, matJetBlack
          ));
        }

        // ICONIC NA1 SWEEPING GLOSSY-BLACK B/C PILLAR SAIL
        const sailRings = [];
        for (let si = 0; si <= 7; si++) {
          const u = si / 7;
          const yS = 1.086 + (0.748 - 1.086) * Math.pow(u, 0.94);
          const zFront = -0.34 + (-0.54 - (-0.34)) * Math.pow(u, 0.85);
          const zRear  = -0.54 + (-0.88 - (-0.54)) * Math.pow(u, 0.92);
          const xOut   = 0.572 + (0.744 - 0.572) * Math.pow(u, 0.88);
          sailRings.push([
            [sx * xOut, yS, zFront],
            [sx * (xOut + 0.012), yS, (zFront + zRear) * 0.5],
            [sx * (xOut - 0.008), yS, zRear]
          ]);
        }
        chassis.add(this._buildSmoothLoft(sailRings, matJetBlack, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(sailRings, matInteriorDk, sx > 0, 1.0, false));

        // Sleek Gloss-Black Lower Rear-Glass Trim Sill sitting flush along red fender shoulder (z = -0.84..-1.68)!
        const sillRings = [];
        for (let ti = 0; ti <= 6; ti++) {
          const u = ti / 6;
          const z = -0.84 + (-1.68 - (-0.84)) * u;
          const yB = nsxBeltY(z);
          const xO = nsxTopInnerX(z) + 0.026;
          sillRings.push([
            [sx * xO, yB + 0.003, z],
            [sx * (xO - 0.036), yB + 0.022, z]
          ]);
        }
        chassis.add(this._buildSmoothLoft(sillRings, matJetBlack, sx > 0, 1.0, false));

        // Curved Reflective Blue-Smoked Door Side Glass sampled along exact canopyProfileY curve!
        const sideGlassRings = [];
        const sgStations = [
          [0.72,  0.18],
          [0.42,  0.05],
          [0.14, -0.08],
          [-0.20, -0.21],
          [-0.53, -0.34]
        ];
        for (let gi = 0; gi < sgStations.length; gi++) {
          const [zBot, zTop] = sgStations[gi];
          const u = gi / (sgStations.length - 1);
          const xBot = 0.732 + 0.010 * u;
          const yBot = 0.730 + 0.016 * u;
          const xTop = canopyHalfW(zTop);
          const yTop = canopyProfileY(zTop);
          sideGlassRings.push([
            [sx * xBot, yBot, zBot],
            [sx * xTop, yTop, zTop]
          ]);
        }
        chassis.add(this._buildSmoothLoft(sideGlassRings, matNsxGlass, sx < 0, 1.0, false));
      }

      // 5C. OPENING CURVED WRAP-AROUND PANORAMIC REAR GLASS ENGINE HATCH (On `hoodPivot`!)
      const zHatchHinge = -0.52;
      const yHatchHinge = canopyProfileY(zHatchHinge);
      hoodPivot.position.set(0, yHatchHinge, zHatchHinge);
      hoodPivot.rotation.x = 0;
      hoodPivot.userData.openDir = 1;
      hoodPivot.userData.openAngle = 0.85;
      {
        const nHX = 16;
        const hatchGlassRings = [];
        const zList = [-0.52, -0.68, -0.86, -1.06, -1.28, -1.48, -1.66];
        for (let row = 0; row < zList.length; row++) {
          const wz = zList[row];
          const lz = wz - zHatchHinge;
          const u = row / (zList.length - 1);
          const yTop = canopyProfileY(wz) - yHatchHinge;
          const ySill = (nsxBeltY(wz) + 0.010) - yHatchHinge;
          const xTopW = canopyHalfW(wz);
          const xBotW = nsxTopInnerX(wz) + 0.012;
          const ring = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const absT = Math.abs(tx);
            const signT = tx < 0 ? -1 : 1;
            let px, py, pz = lz;
            if (absT <= 0.72) {
              const s = tx / 0.72;
              px = s * xTopW;
              py = yTop + 0.022 * (1 - s * s);
              pz = lz - 0.024 * (1 - s * s) * (0.35 + 0.65 * u);
            } else {
              const wU = (absT - 0.72) / 0.28;
              const easeW = wU * wU * (3 - 2 * wU);
              px = signT * (xTopW + (xBotW - xTopW) * Math.pow(wU, 0.85));
              py = yTop + (ySill - yTop) * easeW;
              const sailEdgeWz = -0.54 + (-0.86 - (-0.54)) * easeW;
              const effWz = Math.min(wz, sailEdgeWz);
              pz = effWz - zHatchHinge;
            }
            ring.push([px, py, pz]);
          }
          hatchGlassRings.push(ring);
        }
        hoodPivot.add(this._buildSmoothLoft(hatchGlassRings, matNsxGlass, true, 1.0, false));

        const leftFrameRings = [], rightFrameRings = [];
        for (let row = 0; row < zList.length; row++) {
          const pL0 = hatchGlassRings[row][0];
          const pR0 = hatchGlassRings[row][nHX];
          leftFrameRings.push([pL0, [pL0[0] + 0.032, pL0[1] + 0.012, pL0[2]]]);
          rightFrameRings.push([[pR0[0] - 0.032, pR0[1] + 0.012, pR0[2]], pR0]);
        }
        hoodPivot.add(this._buildSmoothLoft(leftFrameRings, matJetBlack, true, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft(rightFrameRings, matJetBlack, true, 1.0, false));

        const lastRow = hatchGlassRings[zList.length - 1];
        const prevRow = hatchGlassRings[zList.length - 2];
        const rearTrimRings = [[], []];
        for (let j = 0; j <= nHX; j++) {
          const pA = lastRow[j], pB = prevRow[j];
          rearTrimRings[0].push([pA[0] * 0.99 + pB[0] * 0.01, pA[1] * 0.82 + pB[1] * 0.18 + 0.004, pA[2] * 0.82 + pB[2] * 0.18]);
          rearTrimRings[1].push([pA[0], pA[1] + 0.004, pA[2]]);
        }
        hoodPivot.add(this._buildSmoothLoft(rearTrimRings, matJetBlack, true, 1.0, false));
      }

      // ----------------------------------------------------------------------
      // 5D. VISIBLE TRANSVERSE 3.0L C30A DOHC VTEC V6 ENGINE BAY + 100% SOLID INTERIOR LINER!
      // ----------------------------------------------------------------------
      {
        for (const sx of [-1, 1]) {
          const doorCard = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.54, 1.56), matInteriorDk);
          doorCard.position.set(sx * 0.750, 0.44, -0.02);
          chassis.add(doorCard);
          const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.065, 0.96), matJetBlack);
          armRest.position.set(sx * 0.715, 0.54, 0.05);
          chassis.add(armRest);
          const engSideWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.86), matInteriorDk);
          engSideWall.position.set(sx * 0.65, 0.54, -1.16);
          chassis.add(engSideWall);
        }
        const firewall = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.58, 0.08), matInteriorDk);
        firewall.position.set(0, 0.44, 0.72); chassis.add(firewall);
        const midBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.58, 0.08), matInteriorDk);
        midBulkhead.position.set(0, 0.44, -0.62); chassis.add(midBulkhead);
        const engineBayFloor = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.06, 1.05), matInteriorDk);
        engineBayFloor.position.set(0, 0.52, -1.15); chassis.add(engineBayFloor);
        const rearTrunkWall = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.56, 0.06), matInteriorDk);
        rearTrunkWall.position.set(0, 0.44, -2.14); chassis.add(rearTrunkWall);

        const vtecCv = document.createElement("canvas");
        vtecCv.width = 256; vtecCv.height = 96;
        const vctx = vtecCv.getContext("2d");
        vctx.fillStyle = "#1a1e24"; vctx.fillRect(0, 0, 256, 96);
        vctx.fillStyle = "#b8c2cc"; vctx.fillRect(10, 14, 236, 68);
        vctx.fillStyle = "#16191e"; vctx.font = "900 32px monospace"; vctx.textAlign = "center"; vctx.textBaseline = "middle";
        vctx.fillStyle = "#c81822"; vctx.fillRect(10, 14, 236, 14);
        vctx.fillStyle = "#16191e"; vctx.font = "900 26px monospace";
        vctx.fillText("HOKURA AXL-R", 128, 52);
        const matVtecPlate = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(vtecCv), roughness: 0.32, metalness: 0.65 });

        const engGrp = new THREE.Group();
        engGrp.position.set(0, 0.64, -1.14);
        engGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.34), matMatteBlk));
        const vtecPlate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.025, 0.16), matVtecPlate);
        vtecPlate.position.set(-0.04, 0.082, 0); engGrp.add(vtecPlate);
        for (const sz of [-0.22, 0.22]) {
          const vc = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.095, 0.11), matAlum);
          vc.position.set(-0.04, 0.02, sz); engGrp.add(vc);
        }
        const coolTank = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.18), matCoolant);
        coolTank.position.set(0.32, 0.06, 0.24); engGrp.add(coolTank);
        const coolCap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.024, 10), matYellowCap);
        coolCap.position.set(0.32, 0.145, 0.24); engGrp.add(coolCap);
        const alt = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.12, 12), matAlum);
        alt.rotation.z = Math.PI / 2; alt.position.set(0.34, 0.02, -0.06); engGrp.add(alt);
        const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.22), matMatteBlk);
        airbox.position.set(-0.44, 0.05, 0.14); engGrp.add(airbox);
        const brace = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.026, 0.038), matJetBlack);
        brace.position.set(0, 0.135, -0.02); brace.rotation.y = 0.26; engGrp.add(brace);
        chassis.add(engGrp);
      }

      // ----------------------------------------------------------------------
      // 6. SEAMLESS LONG NA1 REAR TRUNK DECK, INTEGRATED HOOP WING & FULL-WIDTH TAIL LIGHT BAR!
      //    Outer width (0.736m) & swept Z curve match swept flank rear corners with zero overhang!
      // ----------------------------------------------------------------------
      {
        const nRX = 16;
        const deckRings = [];
        const dZ = [-1.62, -1.82, -2.02, -2.14, -2.205];
        for (let di = 0; di < dZ.length; di++) {
          const isLip = (di === dZ.length - 1);
          const zBase = dZ[di];
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const halfW = isLip ? 0.775 : (nsxTopInnerX(zBase) + 0.065);
            const zCurve = isLip
              ? (-2.205 + 0.055 * (tx * tx))
              : (zBase + 0.025 * (tx * tx));
            const yBase = isLip ? 0.748 : nsxBeltY(zBase);
            const yCrown = (isLip ? 0.014 : 0.016) * (1 - tx * tx);
            ring.push([tx * halfW, yBase + yCrown, zCurve]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // 6A. ICONIC FULL-WIDTH SMOKED-RUBY NA1 TAIL-LIGHT BAR (Curved Edge-to-Edge across z = -2.205!)
        const tailBarRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.775;
          const zCurve = -2.205 + 0.055 * (tx * tx);
          const yTop = 0.748 + 0.014 * (1 - tx * tx);
          const yBot = 0.565 + 0.010 * (1 - tx * tx);
          tailBarRings.push([
            [xW, yBot, zCurve - 0.008],
            [xW, (yBot + yTop) * 0.5, zCurve - 0.016],
            [xW, yTop, zCurve]
          ]);
        }
        chassis.add(this._buildSmoothLoft(tailBarRings, matSmokedTail, true, 1.0, false));

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const segRings = [];
          for (let k = 0; k <= 6; k++) {
            const tx = sx * (0.24 + (k / 6) * 0.68);
            const xW = tx * 0.770;
            const zCurve = -2.222 + 0.055 * (tx * tx);
            segRings.push([
              [xW, 0.585, zCurve],
              [xW, 0.680, zCurve - 0.004]
            ]);
          }
          chassis.add(this._buildSmoothLoft(segRings, tMat, sx > 0, 1.0, false));

          const revLens = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.075, 0.022), matReverse);
          revLens.position.set(sx * 0.165, 0.635, -2.218);
          chassis.add(revLens);
        }
        const browRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.772;
          const zCurve = -2.222 + 0.055 * (tx * tx);
          browRings.push([[xW, 0.692, zCurve], [xW, 0.714, zCurve]]);
        }
        chassis.add(this._buildSmoothLoft(browRings, matJetBlack, true, 1.0, false));
        // Backlit-style "H O K U R A" center tailbar script (single quad, zero GPU cost!)
        const rsCv = document.createElement("canvas");
        rsCv.width = 256; rsCv.height = 48;
        const rctx = rsCv.getContext("2d");
        rctx.fillStyle = "#2b060a"; rctx.fillRect(0, 0, 256, 48);
        rctx.fillStyle = "#f2d6d8"; rctx.font = "800 20px monospace"; rctx.textAlign = "center"; rctx.textBaseline = "middle";
        rctx.fillText("H O K U R A", 128, 24);
        const rearBrand = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.048), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(rsCv) }));
        rearBrand.rotation.y = Math.PI;
        rearBrand.position.set(0, 0.635, -2.226);
        chassis.add(rearBrand);

        // 6B. SMOOTH ROUNDED NA1 REAR BUMPER STEP + RECESSED PLATE POCKET + BLACK LOWER VALANCE!
        //     Outer width (0.738m) & bottom height (0.180m) sealed flush with swept flank rear edge!
        const rearBumperRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xTop = tx * 0.775;
          const xMid = tx * 0.760;
          const xBot = tx * 0.718; // Tucks smoothly to match lower flank tuck (zero side-of-rear gap!)
          const zTop = -2.205 + 0.055 * (tx * tx);
          const yTop = 0.565 + 0.010 * (1 - tx * tx);
          rearBumperRings.push([
            [xBot, 0.168, zTop + 0.085],
            [xBot, 0.245, zTop + 0.032],
            [xMid, 0.340, zTop - 0.032],
            [xMid, 0.475, zTop - 0.048],
            [xTop, 0.538, zTop - 0.038],
            [xTop, yTop,  zTop - 0.008]
          ]);
        }
        chassis.add(this._buildSmoothLoft(rearBumperRings, matPaint, true, 1.0, true));

        const plateBox = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.175, 0.055), matJetBlack);
        plateBox.position.set(0, 0.355, -2.185);
        chassis.add(plateBox);
        // Tasteful Sharp Rear Aero: Widened Valance + 4-Fin Under-Diffuser + Subtle Corner Spats
        const lowerVal = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.125, 0.18), matMatteBlk);
        lowerVal.position.set(0, 0.210, -2.135);
        chassis.add(lowerVal);
        for (const fx of [-0.36, -0.14, 0.14, 0.36]) {
          const dFin = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.105, 0.24), matJetBlack);
          dFin.position.set(fx, 0.188, -2.145);
          chassis.add(dFin);
        }
        for (const sx of [-1, 1]) {
          const spat = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.085, 0.22), matMatteBlk);
          spat.position.set(sx * 0.722, 0.185, -2.06);
          chassis.add(spat);
        }

        // 6C. INTEGRATED FLUSH BODY-COLORED WRAP-AROUND HOOP WING + EMBEDDED LED 3RD BRAKE LIGHT!
        const wingRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.775;
          const zW = -2.135 + 0.060 * (tx * tx);
          const sideDrop = 0.075 * Math.pow(Math.abs(tx), 3.6);
          const yW = 0.855 + 0.016 * (1 - tx * tx) - sideDrop;
          wingRings.push([
            [xW, yW,         zW + 0.095],
            [xW, yW + 0.022, zW + 0.015],
            [xW, yW + 0.020, zW - 0.095],
            [xW, yW - 0.014, zW - 0.095],
            [xW, yW - 0.018, zW + 0.015],
            [xW, yW,         zW + 0.095]
          ]);
        }
        chassis.add(this._buildSmoothLoft(wingRings, matPaint, false, 1.0, true));

        for (const sx of [-1, 1]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.145, 0.19), matPaint);
          leg.position.set(sx * 0.742, 0.768, -2.075);
          leg.rotation.z = sx * 0.18;
          leg.castShadow = true;
          chassis.add(leg);
        }
        const thirdBrake = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.018, 0.022), matTaillightL);
        thirdBrake.position.set(0, 0.858, -2.232);
        chassis.add(thirdBrake);
        // Curved carbon-black Gurney wickerbill hugging exact wing trailing edge
        const gurneyRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -0.86 + (1.72 * j) / nRX;
          const xW = tx * 0.775;
          const zW = -2.135 + 0.060 * (tx * tx) - 0.095;
          const sideDrop = 0.075 * Math.pow(Math.abs(tx), 3.6);
          const yW = 0.855 + 0.016 * (1 - tx * tx) - sideDrop + 0.018;
          gurneyRings.push([
            [xW, yW,         zW + 0.016],
            [xW, yW + 0.018, zW + 0.002],
            [xW, yW + 0.018, zW - 0.010],
            [xW, yW,         zW - 0.006]
          ]);
        }
        chassis.add(this._buildSmoothLoft(gurneyRings, matJetBlack, false, 1.0, true));
      }

      // ----------------------------------------------------------------------
      // 7. SLEEK BODY-COLORED AERO WING MIRRORS + SOLID FLOOR TUB + TYPE-R COCKPIT!
      // ----------------------------------------------------------------------
      for (const sx of [-1, 1]) {
        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.775, 0.790, 0.44);
        const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.032, 0.055), matPaint);
        stalk.position.set(sx * 0.028, -0.022, 0);
        stalk.rotation.z = sx * 0.34;
        mGrp.add(stalk);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 8), matPaint);
        cap.scale.set(1.36, 0.68, 0.92);
        cap.position.set(sx * 0.095, 0.014, -0.01);
        mGrp.add(cap);
        const mGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.068), matChrome);
        mGlass.rotation.y = Math.PI;
        mGlass.position.set(sx * 0.095, 0.014, -0.080);
        mGrp.add(mGlass);
        chassis.add(mGrp);
      }

      // Wheel-well-free Floor Tub: narrow center spine (1.04m) + cabin floor strictly between axles!
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.065, 3.94), matJetBlack);
      floorSpine.position.set(0, 0.135, 0.00); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.065, 1.66), matJetBlack);
      floorMid.position.set(0, 0.135, 0.04); chassis.add(floorMid);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.21, 0.65);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("nsx_typer", { arch: "jdm",      style: "nsx_typer",      rhd: true,  beltY: 0.730, roofY: 1.11, seatZ: -0.02, yFloor: 0.34, cabW: 1.50, windZ: 0.62, windY: 0.91, windTilt: -0.98, special: "nsx_typer" });
