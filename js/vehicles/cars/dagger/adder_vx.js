// Auto-modularized vehicle builder: adder_vx (2015 Dagger Adder VX-1 GTS — 8.4L V10)
KK.VehicleBuilder.registerCar("adder_vx", function(ctx) {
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
      // 2015 DAGGER ADDER VX-1 GTS — BLUEPRINT-ACCURATE GEN V VIPER SRT COUPE
      // Length: 4,462 mm | Width: 1,940 mm | Height: 1,247 mm | Wheelbase: 2,509 mm
      // Curb Weight: 1,520 kg | 8.4L OHV NA V10 (645 HP / 814 Nm) | 6-Speed RWD
      // ======================================================================
      plateText = "ADDER VX";
      roundHL = false;
      hlY = 0.63; hlZ = 1.84; hlSpread = 0.67;

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.42;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matGlossCarbon = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: this._getCarbonWeaveTex(), roughness: 0.22, metalness: 0.36
      });
      const matHoneycomb = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: this._getHoneycombTex(), roughness: 0.78, metalness: 0.20
      });
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x0b0e13, roughness: 0.16, metalness: 0.45 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x1a1f28, roughness: 0.78, metalness: 0.16 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matDarkChrome = new THREE.MeshStandardMaterial({ color: 0x525a66, roughness: 0.18, metalness: 0.88 });
      const matBilletAlu  = new THREE.MeshStandardMaterial({ color: 0xd8dfe6, roughness: 0.18, metalness: 0.92 });
      const matCrimson    = new THREE.MeshStandardMaterial({ color: 0xd61422, roughness: 0.22, metalness: 0.35 });
      const matDrl        = new THREE.MeshBasicMaterial({ color: 0xf4faff });
      const matTurnAmber  = new THREE.MeshBasicMaterial({ color: 0xff8c0a });
      const matRedRefl    = new THREE.MeshBasicMaterial({ color: 0xc8121c });
      const matHlGlass    = new THREE.MeshStandardMaterial({
        color: 0xe6f2ff, roughness: 0.06, metalness: 0.28,
        transparent: true, opacity: 0.22, depthWrite: false
      });
      const matVxGlass    = new THREE.MeshStandardMaterial({
        color: 0x265e82, emissive: 0x061624, emissiveIntensity: 0.20,
        roughness: 0.06, metalness: 0.68,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matGlossCarbon, matJetBlack, matMatteBlk, matInteriorDk, matDarkChrome, matBilletAlu, matCrimson
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      // ----------------------------------------------------------------------
      // BLUEPRINT-MATCHED BODY PROFILE FUNCTIONS
      // Flanks terminate cleanly at z = -2.02 (rear) and z = +2.02 (front).
      // Front and rear wraparound fascias sample flankSidePt() directly at
      // those exact endpoints so seams are 100% mathematically watertight.
      // ----------------------------------------------------------------------
      const Z_REAR_CORNER  = -2.02;
      const Z_FRONT_CORNER =  2.02;

      // Exact Coke-bottle Gen V Viper half-width profile (max = 0.970 m -> 1,940 mm)
      const vxHW = (z) => {
        let hw = 0.922;
        hw += 0.036 * Math.exp(-Math.pow((z - 1.305) / 0.42, 2)); // Muscular front fender flare (~0.958m)
        hw += 0.048 * Math.exp(-Math.pow((z + 1.204) / 0.48, 2)); // Voluptuous rear haunch (0.970m exact)
        hw -= 0.032 * Math.exp(-Math.pow((z - 0.16) / 0.48, 2));  // Deep Coke-bottle waist
        if (z > 1.56) {
          const u = clamp01((z - 1.56) / (Z_FRONT_CORNER - 1.56));
          hw -= 0.145 * Math.pow(u, 1.85);
        }
        if (z < -1.52) {
          const u = clamp01((-1.52 - z) / (-Z_REAR_CORNER - 1.52));
          hw -= 0.140 * Math.pow(u, 1.80);
        }
        return hw;
      };

      // Blueprint side shoulder / beltline height profile
      const vxBeltY = (z) => {
        if (z >= 0.36) {
          const u = clamp01((z - 0.36) / (2.22 - 0.36));
          const base = 0.815 - 0.315 * Math.pow(u, 1.42);
          const fenderCrest = 0.074 * Math.exp(-Math.pow((z - 1.305) / 0.38, 2));
          return base + fenderCrest;
        } else if (z >= -1.48) {
          const u = clamp01((0.36 - z) / (0.36 + 1.48));
          const haunch = 0.092 * sstep(0.22, 0.86, u) + 0.022 * Math.exp(-Math.pow((z + 1.204) / 0.42, 2));
          return 0.815 + haunch;
        } else {
          const u = clamp01((-1.48 - z) / (-Z_REAR_CORNER - 1.48));
          return 0.910 - 0.042 * Math.pow(u, 1.30);
        }
      };

      // Lower sill + crisp circular wheel arches + blueprint upswept rear valance
      const vxBotY = (z) => {
        let y = 0.130;
        if (z > 1.72) {
          y += 0.020 * sstep(1.72, Z_FRONT_CORNER, z);
        } else if (z < -1.60) {
          y += 0.140 * Math.pow(sstep(-1.60, Z_REAR_CORNER, z), 1.15);
        }
        const df = Math.abs(z - 1.305);
        if (df < 0.395) y = Math.max(y, 0.285 + Math.sqrt(Math.max(0, 0.395 * 0.395 - df * df)));
        const dr = Math.abs(z + 1.204);
        if (dr < 0.408) y = Math.max(y, 0.285 + Math.sqrt(Math.max(0, 0.408 * 0.408 - dr * dr)));
        return y;
      };

      const vxTopInnerX = (z) => {
        if (z > 0.36) {
          const u = clamp01((z - 0.36) / (2.22 - 0.36));
          return 0.725 - 0.175 * Math.pow(u, 1.38);
        } else if (z > -1.48) {
          const u = clamp01((0.36 - z) / (0.36 + 1.48));
          return 0.725 + 0.032 * Math.sin(u * Math.PI);
        } else {
          const u = clamp01((-1.48 - z) / (-Z_REAR_CORNER - 1.48));
          return 0.735 - 0.080 * Math.pow(u, 1.30);
        }
      };

      // Sculpted long clamshell hood surface
      const vxHoodY = (px, lz) => {
        const wz = 0.36 + lz;
        const uZ = clamp01(lz / 1.84);
        const halfW = vxTopInnerX(wz) + 0.024;
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, halfW)));
        const baseY = vxBeltY(wz) - 0.815;
        const noseBlend = sstep(0.62, 1.0, uZ);
        const camber = (0.022 * (1 - noseBlend) + 0.008 * noseBlend) * (1 - tx * tx);
        const powerDome = 0.024 * Math.sin(clamp01(uZ * 1.05) * Math.PI) * Math.exp(-Math.pow(tx / 0.34, 2));
        const frontDrop = -0.032 * Math.pow(noseBlend, 1.5);
        return baseY + camber + powerDome + frontDrop + 0.002;
      };

      // Shared outer-flank side-wall profile helper (u in [0..1] from bottom sill to top shoulder)
      const flankSidePt = (z, u) => {
        const hw = vxHW(z);
        const yb = vxBotY(z);
        const yt = vxBeltY(z);
        const spanY = Math.max(0.055, yt - yb);
        const inArch = (Math.abs(z - 1.305) < 0.395) || (Math.abs(z + 1.204) < 0.408);
        const py = yb + spanY * Math.pow(u, 0.94);
        const tuckBot = inArch ? 0.014 : 0.050;
        let xMag = hw - tuckBot * Math.pow(1 - u, 1.85) + 0.036 * Math.sin(u * Math.PI) - 0.032 * Math.pow(u, 2.8);
        // Iconic Gen V Viper scalloped boomerang side gill cove behind front wheel
        if (z > 0.34 && z < 0.89 && py > 0.19 && py < 0.71) {
          const uV = sstep(0.34, 0.62, z) * sstep(0.89, 0.74, z);
          const uH = Math.sin(clamp01((py - 0.19) / 0.52) * Math.PI);
          xMag -= 0.088 * uV * uH;
        }
        // Sculpted lower rocker character line sweeping back toward side-exit exhaust
        if (z > -0.78 && z < 0.56) {
          xMag -= 0.020 * Math.exp(-Math.pow((py - 0.29) / 0.095, 2));
        }
        return [xMag, py];
      };

      const vSteps = 10;
      const buildFlankRing = (z, sx) => {
        const hw = vxHW(z);
        const yt = vxBeltY(z);
        const inX = vxTopInnerX(z);
        const ring = [];
        for (let j = 0; j <= vSteps; j++) {
          const v = j / vSteps;
          let px, py;
          if (v <= 0.78) {
            const u = v / 0.78;
            const [xMag, yVal] = flankSidePt(z, u);
            px = sx * xMag;
            py = yVal;
          } else {
            const u = (v - 0.78) / 0.22;
            const edgeX = hw - 0.032;
            px = sx * (edgeX + (inX - edgeX) * Math.pow(u, 0.90));
            py = yt + Math.sin(u * Math.PI) * 0.020 - 0.006 * u;
          }
          ring.push([px, py, z]);
        }
        return ring;
      };

      const zStations = [
        Z_REAR_CORNER, -1.94, -1.84, -1.72, -1.64,
        -1.612, -1.580, -1.525, -1.445, -1.350, -1.280, -1.204, -1.128, -1.055, -0.960, -0.880, -0.825, -0.796,
        -0.775, -0.52, -0.22, 0.08, 0.36, 0.56, 0.76, 0.885,
        0.910, 0.942, 0.995, 1.075, 1.165, 1.235, 1.305, 1.375, 1.445, 1.535, 1.615, 1.670, 1.700,
        1.730, 1.84, 1.94, Z_FRONT_CORNER
      ];

      // 1. SCULPTED COKE-BOTTLE FLANKS + BOOMERANG SIDE GILLS + WHEEL ARCH LINERS
      for (const sx of [-1, 1]) {
        const rings = [];
        for (let zi = 0; zi < zStations.length; zi++) {
          rings.push(buildFlankRing(zStations[zi], sx));
        }
        chassis.add(this._buildSmoothLoft(rings, matPaint, sx > 0, 1.2, true));

        // Wheel-arch inner return lips
        for (const [az, rArch] of [[1.305, 0.395], [-1.204, 0.408]]) {
          const archRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1.0 - ai / 18);
            const pz = az + Math.cos(ang) * rArch;
            const py = 0.285 + Math.sin(ang) * rArch;
            const xOut = vxHW(pz) - 0.014;
            const xIn  = xOut - 0.095;
            archRings.push([[sx * xOut, py, pz], [sx * xIn, py - 0.010, pz]]);
          }
          chassis.add(this._buildSmoothLoft(archRings, matJetBlack, sx < 0, 1.0, false));
        }

        // Sleek Recessed Boomerang Side Gill Extractor Vent
        const gillMesh = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.38, 0.16), matHoneycomb);
        gillMesh.position.set(sx * (vxHW(0.75) - 0.072), 0.44, 0.75);
        gillMesh.rotation.x = 0.26;
        chassis.add(gillMesh);
        const gillStrake = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.40, 0.065), matPaint);
        gillStrake.position.set(sx * (vxHW(0.84) - 0.022), 0.44, 0.84);
        gillStrake.rotation.x = 0.26;
        chassis.add(gillStrake);

        // Lower Rocker Sill + Side-Exit Exhaust Cutout Trim
        const sillSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.058, 1.62), matPaint);
        sillSkirt.position.set(sx * 0.895, 0.148, 0.05);
        chassis.add(sillSkirt);
        const sillCarbon = new THREE.Mesh(new THREE.BoxGeometry(0.110, 0.024, 1.60), matGlossCarbon);
        sillCarbon.position.set(sx * 0.902, 0.122, 0.05);
        chassis.add(sillCarbon);

        // Side-exit exhaust bezel pocket ahead of rear wheel
        const exhBezel = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.078, 0.24), matJetBlack);
        exhBezel.position.set(sx * (vxHW(-0.62) - 0.024), 0.175, -0.62);
        chassis.add(exhBezel);
        const exhTip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.030, 0.05, 12), matDarkChrome);
        exhTip.rotation.z = Math.PI / 2;
        exhTip.position.set(sx * (vxHW(-0.62) - 0.015), 0.175, -0.62);
        chassis.add(exhTip);

        // Front Amber & Rear Red Side Marker Reflectors
        const fRefl = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.095, 0.022), matTurnAmber);
        fRefl.position.set(sx * (vxHW(1.78) - 0.008), 0.36, 1.78);
        fRefl.rotation.x = 0.22;
        chassis.add(fRefl);
        const rRefl = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.090, 0.022), matRedRefl);
        rRefl.position.set(sx * (vxHW(-1.74) - 0.006), 0.45, -1.74);
        rRefl.rotation.x = -0.14;
        chassis.add(rRefl);

        // Sleek Aerodynamic Gen V Viper Side Mirrors
        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.825, 0.835, 0.12);
        const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.028, 0.056), matPaint);
        stalk.position.set(sx * 0.030, -0.018, 0); stalk.rotation.z = sx * 0.30; mGrp.add(stalk);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.076, 12, 8), matPaint);
        cap.scale.set(1.38, 0.64, 0.92); cap.position.set(sx * 0.100, 0.014, -0.01); mGrp.add(cap);
        const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.062), matDarkChrome);
        mirrorGlass.rotation.y = Math.PI; mirrorGlass.position.set(sx * 0.102, 0.014, -0.078); mGrp.add(mirrorGlass);
        chassis.add(mGrp);
      }

      // Machined Billet Aluminum Racing Fuel Filler Cap on Right Rear Quarter Shoulder (ring parented cleanly!)
      {
        const fuelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.070, 0.020, 18), matBilletAlu);
        fuelCap.position.set(-0.790, 0.865, -1.36);
        fuelCap.rotation.z = 0.72;
        fuelCap.rotation.x = -0.10;
        const fuelRing = new THREE.Mesh(new THREE.TorusGeometry(0.069, 0.007, 8, 18), matJetBlack);
        fuelRing.rotation.x = Math.PI / 2;
        fuelRing.position.y = 0.004;
        fuelCap.add(fuelRing);
        chassis.add(fuelCap);
      }

      // ======================================================================
      // 2. FINALIZED GEN V VIPER FRONT FASCIA, TALL WIDE GRILLE & CAT-EYE LIGHTS
      // Every front feature (grille, crosshair, ducts, cat-eye headlights) is
      // mapped directly onto evalFrontBumper(tx, u) with strict outward offset
      // so NOTHING ever gets clipped by the hood or nose!
      // ======================================================================
      const frontNoseZ    = (tx) => (Z_FRONT_CORNER - 0.004) + 0.175 * Math.pow(1 - tx * tx, 0.52);
      const frontNoseTopY = (tx) => vxBeltY(Z_FRONT_CORNER) - 0.075 * (1 - tx * tx);
      const frontNoseBotY = (tx) => vxBotY(Z_FRONT_CORNER) - 0.014 * (1 - tx * tx);

      const evalFrontBumper = (tx, u) => {
        const [edgeX, edgeY] = flankSidePt(Z_FRONT_CORNER, u);
        const cw = 1 - tx * tx;
        const x = tx * edgeX;
        const y = edgeY * (1 - cw) + (frontNoseBotY(tx) + u * (frontNoseTopY(tx) - frontNoseBotY(tx))) * cw;
        const bulge = (0.020 * Math.sin(u * Math.PI) - 0.010 * (1 - u)) * cw;
        const z = frontNoseZ(tx) + bulge;
        return [x, y, z];
      };

      {
        const nFX = 32;
        const nFY = 10;
        const frontBumperRings = [];
        for (let ix = 0; ix <= nFX; ix++) {
          const tx = -1 + (2 * ix) / nFX;
          const ring = [];
          for (let jy = 0; jy <= nFY; jy++) {
            ring.push(evalFrontBumper(tx, jy / nFY));
          }
          frontBumperRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(frontBumperRings, matPaint, false, 1.0, true));

        // Upper shoulder transition bridge closing nose-to-hood seam cleanly
        const noseCapRings = [];
        for (let ix = 0; ix <= nFX; ix++) {
          const tx = -1 + (2 * ix) / nFX;
          const [x, yF, zF] = evalFrontBumper(tx, 1.0);
          noseCapRings.push([
            [x * 0.94, yF + 0.014, zF - 0.11],
            [x,        yF,         zF]
          ]);
        }
        chassis.add(this._buildSmoothLoft(noseCapRings, matPaint, true, 1.0, true));

        // Sleek Carbon-Fiber Front Chin Splitter tucked cleanly under the nose
        const lipRings = [];
        for (let ix = 0; ix <= nFX; ix++) {
          const tx = -1 + (2 * ix) / nFX;
          const [xB, , zB] = evalFrontBumper(tx, 0.0);
          const xW = xB * 1.015;
          lipRings.push([
            [xW, 0.146, zB - 0.22],
            [xW, 0.142, zB + 0.022],
            [xW, 0.118, zB + 0.028],
            [xW, 0.118, zB - 0.22]
          ]);
        }
        chassis.add(this._buildSmoothLoft(lipRings, matGlossCarbon, true, 1.0, true));

        // Solid inner front bulkhead behind nose
        const frontBulk = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.34, 0.08), matJetBlack);
        frontBulk.position.set(0, 0.31, 1.98);
        chassis.add(frontBulk);

        // --------------------------------------------------------------------
        // ICONIC GEN V VIPER TALL, WIDE LOWER GRILLE + CROSSHAIR FANG + DUCTS
        // Spans y ≈ 0.19m..0.38m, x ≈ ±0.53m — matches blueprint proportions!
        // --------------------------------------------------------------------
        const nGX = 22;
        const grilleRings = [];
        const bezelTopRings = [];
        const bezelBotRings = [];
        for (let ix = 0; ix <= nGX; ix++) {
          const tg = -1 + (2 * ix) / nGX; // -1..+1 across wide Viper mouth
          const tx = tg * 0.68;           // Wide aggressive grin (x ≈ -0.53..+0.53m)
          const uCenter = 0.44 + 0.02 * tg * tg;
          const uHalf   = 0.27 * Math.pow(1 - 0.55 * tg * tg, 0.50);
          const u0 = Math.max(0.08, uCenter - uHalf);
          const u1 = Math.min(0.74, uCenter + uHalf);
          const p0 = evalFrontBumper(tx, u0);
          const pm = evalFrontBumper(tx, uCenter);
          const p1 = evalFrontBumper(tx, u1);
          grilleRings.push([
            [p0[0], p0[1], p0[2] + 0.011],
            [pm[0], pm[1], pm[2] + 0.014],
            [p1[0], p1[1], p1[2] + 0.011]
          ]);
          // Crisp gloss-black outer grille surround lip
          const pTopIn  = evalFrontBumper(tx * 1.02, u1 - 0.018);
          const pTopOut = evalFrontBumper(tx * 1.02, Math.min(0.79, u1 + 0.032));
          bezelTopRings.push([
            [pTopIn[0],  pTopIn[1],  pTopIn[2]  + 0.016],
            [pTopOut[0], pTopOut[1], pTopOut[2] + 0.013]
          ]);
          const pBotOut = evalFrontBumper(tx * 1.02, Math.max(0.03, u0 - 0.032));
          const pBotIn  = evalFrontBumper(tx * 1.02, u0 + 0.018);
          bezelBotRings.push([
            [pBotOut[0], pBotOut[1], pBotOut[2] + 0.013],
            [pBotIn[0],  pBotIn[1],  pBotIn[2]  + 0.016]
          ]);
        }
        chassis.add(this._buildSmoothLoft(grilleRings, matHoneycomb, false, 1.0, false));
        chassis.add(this._buildSmoothLoft(bezelTopRings, matJetBlack, false, 1.0, false));
        chassis.add(this._buildSmoothLoft(bezelBotRings, matJetBlack, false, 1.0, false));

        // Signature Bold Body-Color Viper Center Crosshair Fang (tapered V-pillar)
        const fangRings = [];
        for (let ix = 0; ix <= 4; ix++) {
          const tf = -1 + (2 * ix) / 4;
          const pB = evalFrontBumper(tf * 0.028, 0.16);
          const pM = evalFrontBumper(tf * 0.040, 0.44);
          const pT = evalFrontBumper(tf * 0.056, 0.72);
          fangRings.push([
            [pB[0], pB[1], pB[2] + 0.020],
            [pM[0], pM[1], pM[2] + 0.024],
            [pT[0], pT[1], pT[2] + 0.020]
          ]);
        }
        chassis.add(this._buildSmoothLoft(fangRings, matPaint, false, 1.0, true));

        // Horizontal Viper Crosshair Bar spanning the mouth
        const hBarRings = [];
        for (let ix = 0; ix <= 14; ix++) {
          const tg = -1 + (2 * ix) / 14;
          const tx = tg * 0.66;
          const uM = 0.44 + 0.02 * tg * tg;
          const pLo = evalFrontBumper(tx, uM - 0.024);
          const pHi = evalFrontBumper(tx, uM + 0.024);
          hBarRings.push([
            [pLo[0], pLo[1], pLo[2] + 0.019],
            [pHi[0], pHi[1], pHi[2] + 0.019]
          ]);
        }
        chassis.add(this._buildSmoothLoft(hBarRings, matJetBlack, false, 1.0, false));

        // Outer Brake-Cooling Cheek Intakes flanking the main Viper mouth
        for (const sx of [-1, 1]) {
          const ductRings = [];
          for (let id = 0; id <= 6; id++) {
            const w = id / 6;
            const tx = sx * (0.73 + w * 0.22);
            const uCenter = 0.42 + 0.04 * w;
            const uHalf   = 0.18 * Math.sin(w * Math.PI * 0.90 + 0.14);
            const p0 = evalFrontBumper(tx, uCenter - uHalf);
            const pm = evalFrontBumper(tx, uCenter);
            const p1 = evalFrontBumper(tx, uCenter + uHalf);
            ductRings.push([
              [p0[0], p0[1], p0[2] + 0.011],
              [pm[0], pm[1], pm[2] + 0.014],
              [p1[0], p1[1], p1[2] + 0.011]
            ]);
          }
          chassis.add(this._buildSmoothLoft(ductRings, matHoneycomb, sx < 0, 1.0, false));
        }

        // Front Viper Fang Shield Emblem centered cleanly on the slim nose bridge above grille
        const bPt = evalFrontBumper(0, 0.85);
        const fBadgeBack = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.060, 0.014), matJetBlack);
        fBadgeBack.position.set(0, bPt[1], bPt[2] + 0.013); fBadgeBack.rotation.x = -0.25; chassis.add(fBadgeBack);
        const fBadgeCore = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.040, 0.016), matCrimson);
        fBadgeCore.position.set(0, bPt[1], bPt[2] + 0.016); fBadgeCore.rotation.x = -0.25; chassis.add(fBadgeCore);

        // Tasteful ACR-Inspired Carbon-Fiber Front Corner Dive Planes (Canards)
        for (const sx of [-1, 1]) {
          const cPt = evalFrontBumper(sx * 0.94, 0.28);
          const canard = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.014, 0.14), matGlossCarbon);
          canard.position.set(cPt[0] + sx * 0.018, cPt[1], cPt[2] - 0.02);
          canard.rotation.set(0.18, sx * -0.42, sx * -0.16);
          chassis.add(canard);
        }

        // --------------------------------------------------------------------
        // REAL-PHOTO-MATCHED GEN V VIPER HOOD / FENDER-MOUNTED HEADLIGHTS!
        // Sweeps dramatically back along the sloped upper fender & hood crest
        // (z = 2.06 -> 1.50) with dark gloss housing, outer-rim white LED DRL
        // boomerang, chrome-shrouded HID projector & domed clear lens cover!
        // --------------------------------------------------------------------
        const vxUpperSurfY = (xAbs, z) => {
          const zc = Math.min(z, Z_FRONT_CORNER);
          const hw = vxHW(zc);
          const yt = vxBeltY(zc);
          const inX = vxTopInnerX(zc);
          const edgeX = hw - 0.032;
          let yF = yt - 0.006;
          if (xAbs >= inX) {
            const u = clamp01((edgeX - xAbs) / Math.max(0.02, edgeX - inX));
            yF = yt + Math.sin(u * Math.PI) * 0.020 - 0.006 * u;
          }
          const yH = 0.815 + vxHoodY(xAbs, zc - 0.36);
          let yBase = Math.max(yF, yH);
          if (z > Z_FRONT_CORNER) {
            yBase -= (z - Z_FRONT_CORNER) * 0.42;
          }
          return yBase;
        };

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          const hlBackRings  = [];
          const hlDrlRings   = [];
          const hlGlassRings = [];
          const nHL = 16;

          for (let ih = 0; ih <= nHL; ih++) {
            const w = ih / nHL; // 0 = sharp inner-front tip near nose seam, 1 = sharp rear-outer fender tip
            const z = 2.06 - w * 0.56; // 56 cm long swept-back teardrop along fender crest
            const xCenter = 0.50 + 0.34 * Math.pow(w, 0.78);
            const halfW = 0.086 * Math.sin(Math.pow(w, 0.72) * Math.PI) + 0.005;
            const xIn  = xCenter - halfW * 0.90;
            const maxEdge = vxHW(Math.min(z, Z_FRONT_CORNER)) - 0.022;
            const xOut = Math.min(xCenter + halfW * 1.05, maxEdge);
            const xMid = 0.5 * (xIn + xOut);

            const yIn  = vxUpperSurfY(xIn,  z);
            const yMid = vxUpperSurfY(xMid, z);
            const yOut = vxUpperSurfY(xOut, z);

            // Deep glossy black teardrop headlight housing sitting flush on fender/hood
            hlBackRings.push([
              [sx * xIn,  yIn  + 0.009, z],
              [sx * xMid, yMid + 0.011, z],
              [sx * xOut, yOut + 0.009, z]
            ]);

            // Signature Gen V Viper bright white LED DRL boomerang tracing the outer rim
            const xDrlIn = xOut - 0.020 * (0.4 + 0.6 * Math.sin(w * Math.PI));
            const yDrlIn = vxUpperSurfY(xDrlIn, z);
            hlDrlRings.push([
              [sx * xDrlIn, yDrlIn + 0.015, z + 0.003],
              [sx * xOut,   yOut   + 0.015, z + 0.004]
            ]);

            // Smooth, slightly domed clear aerodynamic outer lens cover
            hlGlassRings.push([
              [sx * xIn,  yIn  + 0.013, z],
              [sx * xMid, yMid + 0.026, z],
              [sx * xOut, yOut + 0.013, z]
            ]);
          }
          // Audited normals: flip = (sx > 0) gives (+Y ≈ +0.93, +Z ≈ +0.29) UP + FORWARD!
          const hlFlip = (sx > 0);
          chassis.add(this._buildSmoothLoft(hlBackRings, matJetBlack, hlFlip, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlDrlRings, matDrl, hlFlip, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlGlassRings, matHlGlass, hlFlip, 1.0, false));

          // Main Chrome-Shrouded HID Projector Lens + Secondary Inner Projector
          for (const [wPod, rPod, xBias] of [[0.44, 0.030, 0.006], [0.22, 0.020, -0.004]]) {
            const zP = 2.06 - wPod * 0.56;
            const xP = 0.50 + 0.34 * Math.pow(wPod, 0.78) + xBias;
            const yP = vxUpperSurfY(xP, zP) + 0.018;

            const shroud = new THREE.Mesh(new THREE.TorusGeometry(rPod + 0.005, 0.005, 8, 18), matBilletAlu);
            shroud.position.set(sx * xP, yP + 0.002, zP + 0.005);
            shroud.rotation.set(-0.48, sx * 0.28, 0);
            chassis.add(shroud);

            const lens = new THREE.Mesh(new THREE.CylinderGeometry(rPod, rPod, 0.018, 14), sideLensMat);
            lens.rotation.set(Math.PI / 2 - 0.48, sx * 0.28, 0);
            lens.position.set(sx * xP, yP, zP);
            chassis.add(lens);
          }

          // Subtle amber side-accent marker tucked in the rear-outer corner of the lens
          const zAmb = 2.06 - 0.76 * 0.56;
          const xAmb = Math.min(0.50 + 0.34 * Math.pow(0.76, 0.78) + 0.036, vxHW(zAmb) - 0.030);
          const yAmb = vxUpperSurfY(xAmb, zAmb) + 0.015;
          const hlAmber = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.010, 0.055), matTurnAmber);
          hlAmber.position.set(sx * xAmb, yAmb, zAmb);
          hlAmber.rotation.set(0.32, sx * -0.45, 0);
          chassis.add(hlAmber);
        }
      }

      // 3. ULTRA-LONG CLAMSHELL VIPER HOOD ON `hoodPivot` (SLEEK NACA SCOOP + TWIN LOUVER VENTS!)
      hoodPivot.position.set(0, 0.815, 0.36);
      hoodPivot.rotation.x = 0;
      {
        const matHoodUnder = new THREE.MeshStandardMaterial({ color: 0x707882, map: this._getCarbonWeaveTex(), roughness: 0.58, metalness: 0.30 });
        const hoodTopRings = [];
        const hoodBotRings = [];
        const hZ = [0.00, 0.24, 0.50, 0.78, 1.06, 1.34, 1.60, 1.84];
        const nHX = 18;
        const [frontEdgeX] = flankSidePt(Z_FRONT_CORNER, 1.0);
        for (let hi = 0; hi < hZ.length; hi++) {
          const isFront = (hi === hZ.length - 1);
          const lzBase = hZ[hi];
          const uZ = clamp01(lzBase / 1.84);
          const noseArc = sstep(0.45, 1.0, uZ);
          const topRing = [];
          const botRing = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const frontZLocal = frontNoseZ(tx) - 0.36;
            const lz = isFront ? frontZLocal : (lzBase + (frontZLocal - 1.84) * noseArc * 0.65);
            const wz = 0.36 + lz;
            const halfW = isFront ? frontEdgeX : (vxTopInnerX(wz) + 0.044);
            const px = tx * halfW;
            const yTop = isFront
              ? (frontNoseTopY(tx) - 0.815 + 0.003)
              : vxHoodY(px, lz);
            topRing.push([px, yTop, lz]);
            botRing.push([px * 0.985, yTop - 0.020, lz]);
          }
          hoodTopRings.push(topRing);
          hoodBotRings.push(botRing);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTopRings, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBotRings, matHoodUnder, true, 1.0, false));

        const lEdge = [], rEdge = [];
        for (let hi = 0; hi < hZ.length; hi++) {
          lEdge.push([hoodTopRings[hi][0], hoodBotRings[hi][0]]);
          rEdge.push([hoodTopRings[hi][nHX], hoodBotRings[hi][nHX]]);
        }
        hoodPivot.add(this._buildSmoothLoft(lEdge, matHoodUnder, false, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft(rEdge, matHoodUnder, true, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft([hoodTopRings[hZ.length - 1], hoodBotRings[hZ.length - 1]], matHoodUnder, false, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft([hoodTopRings[0], hoodBotRings[0]], matHoodUnder, true, 1.0, false));

        // Signature Central Snout NACA Intake Scoop (sleek tapered triangle matching blueprint!)
        const nacaRings = [];
        for (const [lz, wHalf] of [[1.38, 0.095], [1.56, 0.060], [1.68, 0.028]]) {
          const ring = [];
          for (let j = 0; j <= 6; j++) {
            const tx = -1 + (2 * j) / 6;
            const px = tx * wHalf;
            ring.push([px, vxHoodY(px, lz) + 0.006, lz]);
          }
          nacaRings.push(ring);
        }
        hoodPivot.add(this._buildSmoothLoft(nacaRings, matJetBlack, false, 1.0, false));
        const nacaMouth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.016, 0.026), matHoneycomb);
        nacaMouth.position.set(0, vxHoodY(0, 1.40) + 0.009, 1.40);
        hoodPivot.add(nacaMouth);

        // Iconic Twin Gloss-Carbon GTS Racing Stripes hugging the clamshell hood (clears NACA scoop & reaches nose lip!)
        for (const sx of [-1, 1]) {
          const stRings = [];
          for (const lz of [0.02, 0.36, 0.72, 1.08, 1.42, 1.66, 1.815]) {
            const xIn = sx * 0.105;
            const xOut = sx * 0.255;
            stRings.push([
              [xIn,  vxHoodY(xIn, lz)  + 0.005, lz],
              [xOut, vxHoodY(xOut, lz) + 0.005, lz]
            ]);
          }
          hoodPivot.add(this._buildSmoothLoft(stRings, matGlossCarbon, sx < 0, 1.0, false));
        }

        // Blueprint-Accurate Twin Swept V10 Heat-Extractor Hood Louvers
        for (const sx of [-1, 1]) {
          const eVentRings = [];
          for (const [lz, xShift, wHalf] of [[0.84, 0.34, 0.048], [1.08, 0.38, 0.042], [1.30, 0.37, 0.024]]) {
            const ring = [];
            for (const dx of [-wHalf, 0, wHalf]) {
              const px = sx * xShift + dx;
              ring.push([px, vxHoodY(px, lz) + 0.006, lz]);
            }
            eVentRings.push(ring);
          }
          hoodPivot.add(this._buildSmoothLoft(eVentRings, matHoneycomb, false, 1.0, false));
          for (const lzSlat of [0.94, 1.06, 1.18]) {
            const slat = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.008, 0.016), matPaint);
            slat.position.set(sx * 0.37, vxHoodY(sx * 0.37, lzSlat) + 0.010, lzSlat);
            slat.rotation.y = sx * -0.14;
            hoodPivot.add(slat);
          }
        }
      }

      // 4. DOUBLE-BUBBLE ROOF & REARWARD FASTBACK GREENHOUSE (EXACT 1,247 mm HEIGHT!)
      const vxRoofY = (z) => {
        if (z >= -0.72) {
          const u = clamp01((-0.14 - z) / 0.58);
          return 1.185 + 0.044 * Math.sin(u * Math.PI) - 0.012 * u;
        }
        const u = clamp01((-0.72 - z) / 1.12);
        return 1.173 + (0.875 - 1.173) * Math.pow(u, 1.12);
      };
      const vxRoofW = (z) => {
        if (z >= -0.72) {
          const u = clamp01((-0.14 - z) / 0.58);
          return 0.600 - 0.036 * u;
        }
        const u = clamp01((-0.72 - z) / 1.12);
        return 0.564 + (0.695 - 0.564) * Math.pow(u, 0.88);
      };

      // Curved Wraparound Windshield
      {
        const wsRings = [];
        const nWX = 10;
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zBase = 0.38 + (-0.14 - 0.38) * v;
          const yBase = 0.808 + (1.185 - 0.808) * Math.pow(v, 0.88);
          const halfW = 0.755 + (0.600 - 0.755) * v;
          const bowZ  = 0.115 * (1 - 0.20 * v);
          const ring = [];
          for (let j = 0; j <= nWX; j++) {
            const tx = -1 + (2 * j) / nWX;
            ring.push([tx * halfW, yBase + 0.024 * (1 - tx * tx), zBase + bowZ * (1 - tx * tx)]);
          }
          wsRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matVxGlass, true, 1.0, false));

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.042, 0.14), matJetBlack);
        cowl.position.set(0, 0.808, 0.40); chassis.add(cowl);
      }

      // Iconic Double-Bubble Roof (twin raised domes over driver & passenger, max y = 1.247 m!)
      {
        const roofRings = [];
        const headRings = [];
        const rZ = [-0.14, -0.28, -0.42, -0.58, -0.72];
        const nRX = 12;
        for (let ri = 0; ri < rZ.length; ri++) {
          const z = rZ[ri];
          const halfW = vxRoofW(z);
          const yEdge = vxRoofY(z);
          const ring = [];
          const hRing = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const baseCrown = 0.018 * (1 - tx * tx);
            const bubbleL = 0.022 * Math.exp(-Math.pow((tx + 0.44) / 0.34, 2));
            const bubbleR = 0.022 * Math.exp(-Math.pow((tx - 0.44) / 0.34, 2));
            const dome = baseCrown + bubbleL + bubbleR;
            ring.push([tx * halfW, yEdge + dome, z]);
            hRing.push([tx * (halfW - 0.012), yEdge + dome - 0.020, z]);
          }
          roofRings.push(ring);
          headRings.push(hRing);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));
        for (const sx of [-1, 1]) {
          const rStRings = [];
          for (let ri = 0; ri < rZ.length; ri++) {
            const z = rZ[ri];
            const halfW = vxRoofW(z);
            const yEdge = vxRoofY(z);
            const xA = sx * 0.100, xB = sx * 0.245;
            const txA = xA / halfW, txB = xB / halfW;
            const dA = 0.018 * (1 - txA * txA) + 0.022 * Math.exp(-Math.pow((txA + 0.44) / 0.34, 2)) + 0.022 * Math.exp(-Math.pow((txA - 0.44) / 0.34, 2));
            const dB = 0.018 * (1 - txB * txB) + 0.022 * Math.exp(-Math.pow((txB + 0.44) / 0.34, 2)) + 0.022 * Math.exp(-Math.pow((txB - 0.44) / 0.34, 2));
            rStRings.push([
              [xA, yEdge + dA + 0.004, z],
              [xB, yEdge + dB + 0.004, z]
            ]);
          }
          chassis.add(this._buildSmoothLoft(rStRings, matGlossCarbon, sx > 0, 1.0, false));
        }
      }

      const makeVxPillar = (p0, p1, r0, r1, mat) => {
        const dir = new THREE.Vector3().subVectors(p1, p0);
        const len = dir.length();
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 8), mat);
        mesh.position.copy(p0).addScaledVector(dir, 0.5);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        mesh.castShadow = true;
        return mesh;
      };

      for (const sx of [-1, 1]) {
        // Painted A-Pillar
        chassis.add(makeVxPillar(
          new THREE.Vector3(sx * 0.752, 0.810, 0.37),
          new THREE.Vector3(sx * 0.600, 1.183, -0.14),
          0.034, 0.032, matPaint
        ));
        // Roof side rails
        const railZ = [-0.14, -0.34, -0.54, -0.72];
        for (let ri = 0; ri < railZ.length - 1; ri++) {
          const z0 = railZ[ri], z1 = railZ[ri + 1];
          chassis.add(makeVxPillar(
            new THREE.Vector3(sx * vxRoofW(z0), vxRoofY(z0), z0),
            new THREE.Vector3(sx * vxRoofW(z1), vxRoofY(z1), z1),
            0.032, 0.032, matPaint
          ));
        }
        // Sculpted Sweeping Fastback C-Pillar Sail Panels
        const cSail = [];
        for (let ci = 0; ci <= 8; ci++) {
          const u = ci / 8;
          const yS = 1.172 + (0.875 - 1.172) * Math.pow(u, 0.92);
          const zFront = -0.60 + (-0.98 - (-0.60)) * Math.pow(u, 0.85);
          const zRear  = -0.72 + (-1.82 - (-0.72)) * u;
          const xOut   = 0.568 + (0.810 - 0.568) * Math.pow(u, 0.86);
          const xIn    = 0.495 + (0.640 - 0.495) * u;
          cSail.push([
            [sx * xOut, yS - 0.008, zFront],
            [sx * (xOut + 0.012), yS - 0.002, (zFront + zRear) * 0.5],
            [sx * (xOut - 0.010), yS + 0.006, zRear],
            [sx * xIn, yS + 0.002, zRear]
          ]);
        }
        chassis.add(this._buildSmoothLoft(cSail, matPaint, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(cSail, matInteriorDk, sx > 0, 1.0, false));

        // Teardrop Side Window Glass (5-station arch matching exact vxRoofY / vxRoofW curve!)
        const sideGlassRings = [];
        const sgPts = [
          [0.36, -0.14],
          [0.10, -0.26],
          [-0.16, -0.38],
          [-0.48, -0.49],
          [-0.82, -0.60]
        ];
        for (let gi = 0; gi < sgPts.length; gi++) {
          const [zB, zT] = sgPts[gi];
          const u = gi / (sgPts.length - 1);
          sideGlassRings.push([
            [sx * (0.752 + 0.030 * u), 0.808 + 0.062 * u, zB],
            [sx * vxRoofW(zT), vxRoofY(zT), zT]
          ]);
        }
        chassis.add(this._buildSmoothLoft(sideGlassRings, matVxGlass, sx < 0, 1.0, false));

        // Iconic Gen V Viper Scalloped Rear-Quarter Window Kick-Up Accent
        const qNotch = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.135, 0.20), matJetBlack);
        qNotch.position.set(sx * 0.708, 0.995, -0.82);
        qNotch.rotation.set(-0.22, sx * -0.18, sx * -0.28);
        chassis.add(qNotch);
      }

      // Large Curved Fastback Rear Hatch Glass
      {
        const rwRings = [];
        const nRX = 10;
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const z = -0.72 + (-1.80 - (-0.72)) * v;
          const y = vxRoofY(z);
          const halfW = 0.495 + (0.630 - 0.495) * v;
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            ring.push([tx * halfW, y + 0.024 * (1 - tx * tx), z - 0.025 * (1 - tx * tx)]);
          }
          rwRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rwRings, matVxGlass, true, 1.0, false));
      }

      // 100% Solid Dark Interior Cabin Shell (zero wheel-well clipping)
      {
        for (const sx of [-1, 1]) {
          const doorCard = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.60, 1.56), matInteriorDk);
          doorCard.position.set(sx * 0.78, 0.48, 0.05); chassis.add(doorCard);
          const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.070, 0.88), matJetBlack);
          armRest.position.set(sx * 0.74, 0.60, -0.18); chassis.add(armRest);
          const engApron = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.34, 0.96), matInteriorDk);
          engApron.position.set(sx * 0.65, 0.36, 1.06); chassis.add(engApron);
        }
        const firewall = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.64, 0.08), matInteriorDk);
        firewall.position.set(0, 0.48, 0.36); chassis.add(firewall);
        const parcelShelf = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.06, 0.90), matInteriorDk);
        parcelShelf.position.set(0, 0.84, -1.30); chassis.add(parcelShelf);
        const rearBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.64, 0.08), matInteriorDk);
        rearBulkhead.position.set(0, 0.48, -1.04); chassis.add(rearBulkhead);
        const innerTailWall = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.56, 0.06), matInteriorDk);
        innerTailWall.position.set(0, 0.52, -2.00); chassis.add(innerTailWall);
      }

      // ======================================================================
      // 5. POLISHED WATERTIGHT GEN V VIPER REAR END (LOCKED — ALREADY GREAT!)
      // ======================================================================
      {
        const nRX = 32;
        const nRY = 10;
        const [rCornerTopX] = flankSidePt(Z_REAR_CORNER, 1.0);
        const rCornerTopY = vxBeltY(Z_REAR_CORNER);
        const rCornerBotY = vxBotY(Z_REAR_CORNER);
        const rearEdgeZ = (tx) => (Z_REAR_CORNER + 0.004) - 0.155 * Math.pow(1 - tx * tx, 0.74);
        const rearTopY  = (tx) => rCornerTopY + 0.018 * (1 - tx * tx);
        const rearBotY  = (tx) => rCornerBotY + 0.115 * Math.pow(1 - tx * tx, 0.85);

        const evalRearBumper = (tx, u) => {
          const [edgeX, edgeY] = flankSidePt(Z_REAR_CORNER, u);
          const cw = 1 - tx * tx;
          const x = tx * edgeX;
          const y = edgeY * (1 - cw) + (rearBotY(tx) + u * (rearTopY(tx) - rearBotY(tx))) * cw;
          const zPush = (-0.024 * Math.sin(u * Math.PI) + 0.018 * (1 - u)) * cw;
          const z = rearEdgeZ(tx) + zPush;
          return [x, y, z];
        };

        // Rear Decklid flowing seamlessly from rear glass to ducktail base
        const deckRings = [];
        const dZ = [-1.78, -1.90, Z_REAR_CORNER];
        for (let di = 0; di < dZ.length; di++) {
          const isEdge = (di === dZ.length - 1);
          const zBase = dZ[di];
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const halfW = isEdge ? rCornerTopX : (vxTopInnerX(zBase) + 0.048);
            const zCurve = isEdge ? rearEdgeZ(tx) : (zBase - 0.055 * (1 - tx * tx));
            const yBase = isEdge ? rearTopY(tx) : (vxBeltY(zBase) + 0.018 * (1 - tx * tx));
            ring.push([tx * halfW, yBase, zCurve]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // Signature Pronounced Upswept Gen V Viper Ducktail Spoiler
        const duckRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * rCornerTopX;
          const zC = rearEdgeZ(tx);
          const yB = rearTopY(tx);
          const lipLift = 0.090 * (1.0 - 0.36 * tx * tx);
          duckRings.push([
            [xW, yB - 0.004,           zC + 0.14],
            [xW, yB + lipLift,         zC - 0.034],
            [xW, yB + lipLift - 0.022, zC - 0.044],
            [xW, yB - 0.014,           zC + 0.004]
          ]);
        }
        chassis.add(this._buildSmoothLoft(duckRings, matPaint, false, 1.0, true));

        // Watertight Wraparound Rear Fascia
        const rearRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const ring = [];
          for (let iy = 0; iy <= nRY; iy++) {
            ring.push(evalRearBumper(tx, iy / nRY));
          }
          rearRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rearRings, matPaint, true, 1.0, true));

        // Wide Wraparound Gen V Viper Smoked Cat-Eye LED Loop Taillights
        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const tlBezelRings = [];
          const tlTopLed     = [];
          const tlBotLed     = [];
          const tlRevRings   = [];
          const nTL = 12;

          for (let it = 0; it <= nTL; it++) {
            const w = it / nTL;
            const tx = sx * (0.37 + w * 0.56);
            const uCenter = 0.68 + 0.04 * w;
            const uHalf   = 0.105 * Math.sin(Math.pow(w, 0.78) * Math.PI * 0.96 + 0.08) + 0.015;
            const uLo = uCenter - uHalf;
            const uHi = uCenter + uHalf;

            const pLo = evalRearBumper(tx, uLo);
            const pHi = evalRearBumper(tx, uHi);
            tlBezelRings.push([
              [pLo[0], pLo[1], pLo[2] - 0.010],
              [pHi[0], pHi[1], pHi[2] - 0.010]
            ]);

            const pT0 = evalRearBumper(tx, uHi - 0.032);
            const pT1 = evalRearBumper(tx, uHi - 0.004);
            tlTopLed.push([
              [pT0[0], pT0[1], pT0[2] - 0.018],
              [pT1[0], pT1[1], pT1[2] - 0.018]
            ]);
            const pB0 = evalRearBumper(tx, uLo + 0.004);
            const pB1 = evalRearBumper(tx, uLo + 0.032);
            tlBotLed.push([
              [pB0[0], pB0[1], pB0[2] - 0.018],
              [pB1[0], pB1[1], pB1[2] - 0.018]
            ]);

            if (w >= 0.15 && w <= 0.55) {
              const pR0 = evalRearBumper(tx, uCenter - 0.018);
              const pR1 = evalRearBumper(tx, uCenter + 0.018);
              tlRevRings.push([
                [pR0[0], pR0[1], pR0[2] - 0.017],
                [pR1[0], pR1[1], pR1[2] - 0.017]
              ]);
            }
          }
          const tlFlip = (sx > 0);
          chassis.add(this._buildSmoothLoft(tlBezelRings, matJetBlack, tlFlip, 1.0, false));
          chassis.add(this._buildSmoothLoft(tlTopLed, tMat, tlFlip, 1.0, false));
          chassis.add(this._buildSmoothLoft(tlBotLed, tMat, tlFlip, 1.0, false));
          chassis.add(this._buildSmoothLoft(tlRevRings, matReverse, tlFlip, 1.0, false));

          for (const wCap of [0.04, 0.96]) {
            const txC = sx * (0.37 + wCap * 0.56);
            const uCenter = 0.68 + 0.04 * wCap;
            const uHalf   = 0.105 * Math.sin(Math.pow(wCap, 0.78) * Math.PI * 0.96 + 0.08) + 0.015;
            const pMid = evalRearBumper(txC, uCenter);
            const capH = Math.abs(evalRearBumper(txC, uCenter + uHalf)[1] - evalRearBumper(txC, uCenter - uHalf)[1]);
            const endBar = new THREE.Mesh(new THREE.BoxGeometry(0.022, capH, 0.018), tMat);
            endBar.position.set(pMid[0], pMid[1], pMid[2] - 0.014);
            endBar.rotation.y = sx * -0.22;
            chassis.add(endBar);
          }
        }

        // Center Rear Viper Shield Emblem & Flush Trapezoidal License Plate Pocket
        const rBadgePt = evalRearBumper(0, 0.87);
        const rBadgeBack = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.066, 0.016), matJetBlack);
        rBadgeBack.position.set(0, rBadgePt[1], rBadgePt[2] - 0.010); chassis.add(rBadgeBack);
        const rBadgeCore = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.044, 0.018), matCrimson);
        rBadgeCore.position.set(0, rBadgePt[1], rBadgePt[2] - 0.013); chassis.add(rBadgeCore);

        const plateRings = [];
        for (let ip = 0; ip <= 8; ip++) {
          const tp = -1 + (2 * ip) / 8;
          const tx = tp * 0.31;
          const p0 = evalRearBumper(tx, 0.44);
          const p1 = evalRearBumper(tx, 0.72);
          plateRings.push([
            [p0[0], p0[1], p0[2] - 0.008],
            [p1[0], p1[1], p1[2] - 0.008]
          ]);
        }
        chassis.add(this._buildSmoothLoft(plateRings, matJetBlack, true, 1.0, false));

        // Prominent Blueprint-Accurate Arched Lower Rear Diffuser
        const [rBotX] = flankSidePt(Z_REAR_CORNER, 0.0);
        const diffRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * rBotX;
          const zCurve = rearEdgeZ(tx) + 0.018;
          const yTop = rearBotY(tx) + 0.014;
          const yBot = 0.190 + 0.080 * (tx * tx);
          diffRings.push([
            [xW, yBot, zCurve + 0.07],
            [xW, yBot + 0.036, zCurve - 0.014],
            [xW, yTop, zCurve + 0.004]
          ]);
        }
        chassis.add(this._buildSmoothLoft(diffRings, matMatteBlk, true, 1.0, true));

        // Vertical Carbon-Fiber Diffuser Strakes
        for (const fx of [-0.46, -0.28, -0.10, 0.10, 0.28, 0.46]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.175, 0.20), matGlossCarbon);
          fin.position.set(fx, 0.280, -2.09);
          chassis.add(fin);
        }

        // Rear lower red reflectors flush on lower bumper corners
        for (const sx of [-1, 1]) {
          const refPt = evalRearBumper(sx * 0.76, 0.22);
          const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.018, 0.016), matRedRefl);
          rBar.position.set(refPt[0], refPt[1], refPt[2] - 0.010);
          rBar.rotation.y = sx * -0.28;
          chassis.add(rBar);
        }
      }

      // Wheel-well-free Floor Tub (narrow center spine + cabin pan strictly between arches)
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.075, 3.88), matJetBlack);
      floorSpine.position.set(0, 0.145, 0.00); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.075, 1.64), matJetBlack);
      floorMid.position.set(0, 0.145, 0.05); chassis.add(floorMid);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.22, 0.70);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("adder_vx", { arch: "jdm",      style: "supercar",       rhd: false, beltY: 0.800, roofY: 1.18, seatZ: -0.32, yFloor: 0.34, cabW: 1.48, windZ: 0.30, windY: 1.00, windTilt: -1.02, dashDrop: 0.125, dashBack: 0.08, special: "r35_mfd" });
