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
      hlY = 0.56; hlZ = 2.02; hlSpread = 0.62;

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.42;
      const matGlossCarbon = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: this._getCarbonWeaveTex(), roughness: 0.22, metalness: 0.36
      });
      const matHoneycomb = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: this._getHoneycombTex(), roughness: 0.78, metalness: 0.20
      });
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x0b0e13, roughness: 0.16, metalness: 0.45 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x151920, roughness: 0.84, metalness: 0.12 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matDarkChrome = new THREE.MeshStandardMaterial({ color: 0x525a66, roughness: 0.18, metalness: 0.88 });
      const matBilletAlu  = new THREE.MeshStandardMaterial({ color: 0xd8dfe6, roughness: 0.18, metalness: 0.92 });
      const matCrimson    = new THREE.MeshStandardMaterial({ color: 0xd61422, roughness: 0.22, metalness: 0.35 });
      const matDrl        = new THREE.MeshBasicMaterial({ color: 0xf4faff });
      const matTurnAmber  = new THREE.MeshBasicMaterial({ color: 0xff8c0a });
      const matRedRefl    = new THREE.MeshBasicMaterial({ color: 0xc8121c });
      const matHlGlass    = new THREE.MeshStandardMaterial({
        color: 0xdceeff, roughness: 0.06, metalness: 0.25,
        transparent: true, opacity: 0.28, depthWrite: false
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
      // those exact endpoints so seams are 100% mathematically watertight!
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
          hw -= 0.175 * Math.pow(u, 1.85);
        }
        if (z < -1.52) {
          const u = clamp01((-1.52 - z) / (-Z_REAR_CORNER - 1.52));
          hw -= 0.150 * Math.pow(u, 1.80);
        }
        return hw;
      };

      // Blueprint side shoulder / beltline height profile
      const vxBeltY = (z) => {
        if (z >= 0.36) {
          const u = clamp01((z - 0.36) / (2.22 - 0.36));
          const base = 0.815 - 0.295 * Math.pow(u, 1.48);
          const fenderCrest = 0.068 * Math.exp(-Math.pow((z - 1.305) / 0.38, 2));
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
          y += 0.025 * sstep(1.72, Z_FRONT_CORNER, z);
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
          return 0.725 - 0.195 * Math.pow(u, 1.38);
        } else if (z > -1.48) {
          const u = clamp01((0.36 - z) / (0.36 + 1.48));
          return 0.725 + 0.032 * Math.sin(u * Math.PI);
        } else {
          const u = clamp01((-1.48 - z) / (-Z_REAR_CORNER - 1.48));
          return 0.735 - 0.085 * Math.pow(u, 1.30);
        }
      };

      // Sculpted long clamshell hood surface
      const vxHoodY = (px, lz) => {
        const wz = 0.36 + lz;
        const uZ = clamp01(lz / 1.84);
        const halfW = vxTopInnerX(wz) + 0.024;
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, halfW)));
        const baseY = vxBeltY(wz) - 0.815;
        const noseBlend = sstep(0.66, 1.0, uZ);
        const camber = (0.034 * (1 - noseBlend) + 0.016 * noseBlend) * (1 - tx * tx);
        const powerDome = 0.028 * Math.sin(clamp01(uZ * 1.05) * Math.PI) * Math.exp(-Math.pow(tx / 0.38, 2));
        const frontDrop = -0.022 * Math.pow(noseBlend, 1.6);
        return baseY + camber + powerDome + frontDrop + 0.004;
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

      // Machined Billet Aluminum Racing Fuel Filler Cap on Right Rear Quarter Shoulder
      {
        const fuelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.070, 0.020, 18), matBilletAlu);
        fuelCap.position.set(-0.790, 0.865, -1.36);
        fuelCap.rotation.z = 0.72;
        fuelCap.rotation.x = -0.10;
        chassis.add(fuelCap);
        const fuelRing = new THREE.Mesh(new THREE.TorusGeometry(0.069, 0.007, 8, 18), matJetBlack);
        fuelRing.position.set(-0.793, 0.867, -1.36);
        fuelRing.rotation.y = Math.PI / 2;
        fuelRing.rotation.x = 0.72;
        chassis.add(fuelRing);
      }

      // ======================================================================
      // 2. WATERTIGHT GEN V VIPER WRAPAROUND FRONT FASCIA, GRILLE & HEADLIGHTS
      // Uses flip=false (T1=+X, T2=+Y => normal=+Z outward!) and samples exact
      // flankSidePt(Z_FRONT_CORNER, u) at tx=±1 so there are ZERO panel gaps!
      // ======================================================================
      const frontNoseZ = (tx) => (Z_FRONT_CORNER - 0.004) + 0.215 * Math.pow(1 - tx * tx, 0.72);
      const frontNoseTopY = (tx) => vxBeltY(Z_FRONT_CORNER) - 0.052 * (1 - tx * tx);
      const frontNoseBotY = (tx) => vxBotY(Z_FRONT_CORNER) - 0.018 * (1 - tx * tx);

      {
        const nFX = 28;
        const nFY = 8;
        const frontBumperRings = [];
        for (let ix = 0; ix <= nFX; ix++) {
          const tx = -1 + (2 * ix) / nFX;
          const zEdge = frontNoseZ(tx);
          const yTop = frontNoseTopY(tx);
          const yBot = frontNoseBotY(tx);
          const centerWeight = 1 - tx * tx;

          const ring = [];
          for (let jy = 0; jy <= nFY; jy++) {
            const u = jy / nFY;
            const [edgeX, edgeY] = flankSidePt(Z_FRONT_CORNER, u);
            // Match exact flank X/Y profile at tx=±1, smoothly rounding into nose center
            const x = tx * edgeX;
            const y = edgeY * (1 - centerWeight) + (yBot + u * (yTop - yBot)) * centerWeight;
            // Blueprint side profile: smooth aerodynamic nose bulge at mid-height
            const bulge = (0.044 * Math.sin(u * Math.PI) - 0.014 * (1 - u)) * centerWeight;
            ring.push([x, y, zEdge + bulge]);
          }
          frontBumperRings.push(ring);
        }
        // T1 = +X, T2 = +Y => T1 x T2 = +Z (OUTWARD) => flip = false!
        chassis.add(this._buildSmoothLoft(frontBumperRings, matPaint, false, 1.0, true));

        // Top fender-to-nose transition bridge closing the upper shoulder crease at z=Z_FRONT_CORNER
        const noseCapRings = [];
        for (let ix = 0; ix <= nFX; ix++) {
          const tx = -1 + (2 * ix) / nFX;
          const [edgeX] = flankSidePt(Z_FRONT_CORNER, 1.0);
          const x = tx * edgeX;
          const zF = frontNoseZ(tx);
          const yF = frontNoseTopY(tx);
          noseCapRings.push([
            [x * 0.94, yF + 0.012, zF - 0.10],
            [x,        yF,         zF]
          ]);
        }
        // T1 = +X, T2 = +Z => T1 x T2 = -Y => flip = true gives +Y (UPWARD)!
        chassis.add(this._buildSmoothLoft(noseCapRings, matPaint, true, 1.0, true));

        // Sleek Carbon-Fiber Front Chin Splitter tucked cleanly under the rounded nose
        const lipRings = [];
        for (let ix = 0; ix <= nFX; ix++) {
          const tx = -1 + (2 * ix) / nFX;
          const [botX] = flankSidePt(Z_FRONT_CORNER, 0.0);
          const xW = tx * (botX + 0.015);
          const zTip = frontNoseZ(tx);
          lipRings.push([
            [xW, 0.148, zTip - 0.22],
            [xW, 0.144, zTip + 0.016],
            [xW, 0.120, zTip + 0.022],
            [xW, 0.120, zTip - 0.22]
          ]);
        }
        chassis.add(this._buildSmoothLoft(lipRings, matGlossCarbon, true, 1.0, true));

        // Solid inner front bulkhead behind nose
        const frontBulk = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.34, 0.08), matJetBlack);
        frontBulk.position.set(0, 0.31, 1.98);
        chassis.add(frontBulk);

        // Helper to evaluate front bumper surface Z at any (x, y) so grille & lights sit flush!
        const frontSurfZ = (x, y) => {
          const [midX] = flankSidePt(Z_FRONT_CORNER, 0.45);
          const tx = Math.max(-0.98, Math.min(0.98, x / midX));
          const yTop = frontNoseTopY(tx);
          const yBot = frontNoseBotY(tx);
          const u = clamp01((y - yBot) / Math.max(0.05, yTop - yBot));
          const cw = 1 - tx * tx;
          return frontNoseZ(tx) + (0.044 * Math.sin(u * Math.PI) - 0.014 * (1 - u)) * cw;
        };

        // Iconic Gen V Viper Wide Smiling Lower Mouth Grille (flush on curved painted bumper!)
        const nGX = 18;
        const grilleRings = [];
        const bezelRingsTop = [];
        const bezelRingsBot = [];
        for (let ix = 0; ix <= nGX; ix++) {
          const tg = -1 + (2 * ix) / nGX; // -1..+1 across grille width
          const x = tg * 0.45;
          // Blueprint Gen V Viper mouth: sleek wide oval/trapezoid, low on bumper
          const hHalf = 0.068 * Math.pow(1 - 0.55 * tg * tg, 0.70);
          const yMid = 0.250 + 0.008 * tg * tg;
          const y0 = yMid - hHalf;
          const y1 = yMid + hHalf;
          grilleRings.push([
            [x, y0,   frontSurfZ(x, y0)   + 0.006],
            [x, yMid, frontSurfZ(x, yMid) + 0.009],
            [x, y1,   frontSurfZ(x, y1)   + 0.006]
          ]);
          bezelRingsTop.push([
            [x * 1.03, y1 - 0.005, frontSurfZ(x * 1.03, y1) + 0.012],
            [x * 1.03, y1 + 0.011, frontSurfZ(x * 1.03, y1 + 0.011) + 0.010]
          ]);
          bezelRingsBot.push([
            [x * 1.03, y0 - 0.011, frontSurfZ(x * 1.03, y0 - 0.011) + 0.010],
            [x * 1.03, y0 + 0.005, frontSurfZ(x * 1.03, y0) + 0.012]
          ]);
        }
        // T1 = +X, T2 = +Y => +Z outward => flip = false!
        chassis.add(this._buildSmoothLoft(grilleRings, matHoneycomb, false, 1.0, false));
        chassis.add(this._buildSmoothLoft(bezelRingsTop, matJetBlack, false, 1.0, false));
        chassis.add(this._buildSmoothLoft(bezelRingsBot, matJetBlack, false, 1.0, false));

        // Signature Viper Center Crosshair / Fang Divider (tapered body-color vertical fang + sleek bar)
        const fangRings = [];
        for (let ix = 0; ix <= 4; ix++) {
          const tf = -1 + (2 * ix) / 4;
          const xTop = tf * 0.028;
          const xBot = tf * 0.016;
          const yBot = 0.180, yMid = 0.250, yTop = 0.320;
          fangRings.push([
            [xBot, yBot, frontSurfZ(xBot, yBot) + 0.016],
            [(xBot + xTop) * 0.5, yMid, frontSurfZ((xBot + xTop) * 0.5, yMid) + 0.019],
            [xTop, yTop, frontSurfZ(xTop, yTop) + 0.016]
          ]);
        }
        chassis.add(this._buildSmoothLoft(fangRings, matPaint, false, 1.0, true));

        // Subtle horizontal crossbar inside grille
        const hBarRings = [];
        for (let ix = 0; ix <= 12; ix++) {
          const tg = -1 + (2 * ix) / 12;
          const x = tg * 0.43;
          const yMid = 0.252 + 0.006 * tg * tg;
          hBarRings.push([
            [x, yMid - 0.008, frontSurfZ(x, yMid) + 0.013],
            [x, yMid + 0.008, frontSurfZ(x, yMid) + 0.013]
          ]);
        }
        chassis.add(this._buildSmoothLoft(hBarRings, matJetBlack, false, 1.0, false));

        // Outer Brake-Cooling Cheek Intakes (flush curved lofts flanking the main grille!)
        for (const sx of [-1, 1]) {
          const ductRings = [];
          for (let id = 0; id <= 6; id++) {
            const u = id / 6;
            const x = sx * (0.505 + u * 0.155);
            const hHalf = 0.048 * Math.sin(u * Math.PI * 0.92 + 0.12);
            const yMid = 0.252 + 0.014 * u;
            const y0 = yMid - hHalf;
            const y1 = yMid + hHalf;
            ductRings.push([
              [x, y0,   frontSurfZ(x, y0)   + 0.007],
              [x, yMid, frontSurfZ(x, yMid) + 0.010],
              [x, y1,   frontSurfZ(x, y1)   + 0.007]
            ]);
          }
          // When sx = +1, x increases -> T1=+X, T2=+Y -> +Z (flip=false). When sx = -1, x decreases -> flip=true.
          chassis.add(this._buildSmoothLoft(ductRings, matHoneycomb, sx < 0, 1.0, false));
        }

        // Front Viper Fang Shield Emblem flush on curved nose bridge above grille
        const badgeZ = frontSurfZ(0, 0.415) + 0.010;
        const fBadgeBack = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.058, 0.014), matJetBlack);
        fBadgeBack.position.set(0, 0.415, badgeZ); fBadgeBack.rotation.x = -0.32; chassis.add(fBadgeBack);
        const fBadgeCore = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.038, 0.016), matCrimson);
        fBadgeCore.position.set(0, 0.415, badgeZ + 0.002); fBadgeCore.rotation.x = -0.32; chassis.add(fBadgeCore);

        // Blueprint-Accurate Gen V Viper Swept-Back Cat-Eye Headlights!
        // Mounted flush along the sloping fender/nose crest (from nose corner sweeping back toward wheel arch)
        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          // Sleek tapered dark headlight bucket lofted directly onto the nose/fender surface
          const hlBackRings = [];
          const hlDrlRings  = [];
          const hlGlassRings = [];
          const nHL = 10;
          for (let ih = 0; ih <= nHL; ih++) {
            const u = ih / nHL; // 0 = inner nose tip, 1 = outer swept-back fender tip
            const x = sx * (0.435 + u * 0.295);
            const z = 2.135 - u * 0.255;
            const yCenter = 0.475 + u * 0.145;
            // Cat-eye almond width: pointed at inner & outer ends, fuller in the middle
            const halfH = 0.052 * Math.sin(Math.pow(u, 0.80) * Math.PI) + 0.008;
            const yLo = yCenter - halfH;
            const yHi = yCenter + halfH;
            const zOut = z + 0.016 * Math.sin(u * Math.PI);
            hlBackRings.push([
              [x, yLo, zOut + 0.008],
              [x, yHi, zOut - 0.018]
            ]);
            // Signature Gen V Viper bright white LED DRL fang tracing the lower outer edge!
            hlDrlRings.push([
              [x, yLo + 0.002, zOut + 0.016],
              [x, yLo + 0.014, zOut + 0.013]
            ]);
            // Smooth aerodynamic outer glass lens
            hlGlassRings.push([
              [x, yLo, zOut + 0.018],
              [x, yCenter, zOut + 0.020],
              [x, yHi, zOut - 0.006]
            ]);
          }
          // T1 along u: for sx=+1, dX>0, dZ<0; T2=+Y => T1 x T2 points (+Z, +X) outward! flip = (sx < 0)
          chassis.add(this._buildSmoothLoft(hlBackRings, matJetBlack, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlDrlRings, matDrl, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlGlassRings, matHlGlass, sx < 0, 1.0, false));

          // Dual Crisp HID/LED Projector Lenses nestled cleanly inside the dark bucket
          const podMain = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.024, 14), sideLensMat);
          podMain.rotation.set(Math.PI / 2 - 0.18, sx * 0.36, 0);
          podMain.position.set(sx * 0.545, 0.525, 2.055);
          chassis.add(podMain);

          const podOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.024, 14), sideLensMat);
          podOuter.rotation.set(Math.PI / 2 - 0.22, sx * 0.44, 0);
          podOuter.position.set(sx * 0.625, 0.562, 1.988);
          chassis.add(podOuter);

          // Amber turn signal accent tucked at outer corner of headlight
          const hlAmber = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.014, 0.014), matTurnAmber);
          hlAmber.position.set(sx * 0.688, 0.592, 1.925);
          hlAmber.rotation.set(0.28, sx * 0.52, sx * 0.22);
          chassis.add(hlAmber);
        }
      }

      // 3. ULTRA-LONG CLAMSHELL VIPER HOOD ON `hoodPivot` (SLEEK NACA SCOOP + CURVED GILL VENTS!)
      hoodPivot.position.set(0, 0.815, 0.36);
      hoodPivot.rotation.x = 0;
      {
        const matHoodUnder = new THREE.MeshStandardMaterial({ color: 0x707882, map: this._getCarbonWeaveTex(), roughness: 0.58, metalness: 0.30 });
        const hoodTopRings = [];
        const hoodBotRings = [];
        const hZ = [0.00, 0.24, 0.50, 0.78, 1.06, 1.34, 1.60, 1.84];
        const nHX = 16;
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
              ? (frontNoseTopY(tx) - 0.815 + 0.004)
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
        for (const [lz, wHalf] of [[1.38, 0.100], [1.56, 0.064], [1.68, 0.032]]) {
          const ring = [];
          for (let j = 0; j <= 6; j++) {
            const tx = -1 + (2 * j) / 6;
            const px = tx * wHalf;
            ring.push([px, vxHoodY(px, lz) + 0.006, lz]);
          }
          nacaRings.push(ring);
        }
        hoodPivot.add(this._buildSmoothLoft(nacaRings, matJetBlack, false, 1.0, false));
        const nacaMouth = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.018, 0.028), matHoneycomb);
        nacaMouth.position.set(0, vxHoodY(0, 1.40) + 0.010, 1.40);
        hoodPivot.add(nacaMouth);

        // Blueprint-Accurate Twin Swept V10 Heat-Extractor Hood Louvers
        for (const sx of [-1, 1]) {
          const eVentRings = [];
          for (const [lz, xShift, wHalf] of [[0.82, 0.34, 0.052], [1.06, 0.38, 0.044], [1.28, 0.37, 0.028]]) {
            const ring = [];
            for (const dx of [-wHalf, 0, wHalf]) {
              const px = sx * xShift + dx;
              ring.push([px, vxHoodY(px, lz) + 0.006, lz]);
            }
            eVentRings.push(ring);
          }
          hoodPivot.add(this._buildSmoothLoft(eVentRings, matHoneycomb, false, 1.0, false));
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

        // Teardrop Side Window Glass
        const sideGlassRings = [
          [[sx * 0.752, 0.808,  0.36], [sx * 0.600, 1.180, -0.14]],
          [[sx * 0.768, 0.835, -0.16], [sx * 0.585, 1.212, -0.40]],
          [[sx * 0.782, 0.870, -0.82], [sx * 0.568, 1.172, -0.60]]
        ];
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
      // 5. WATERTIGHT GEN V VIPER WRAPAROUND REAR END (ZERO PANEL GAPS!)
      // Directly samples flankSidePt(Z_REAR_CORNER, u) at tx=±1 so the rear
      // fascia welds seamlessly onto both curved rear flanks with 0.000mm gap!
      // ======================================================================
      {
        const nRX = 28;
        const nRY = 8;
        const [rCornerTopX] = flankSidePt(Z_REAR_CORNER, 1.0);
        const rCornerTopY = vxBeltY(Z_REAR_CORNER);
        const rCornerBotY = vxBotY(Z_REAR_CORNER);
        const rearEdgeZ = (tx) => (Z_REAR_CORNER + 0.004) - 0.155 * Math.pow(1 - tx * tx, 0.78);
        const rearTopY  = (tx) => rCornerTopY + 0.018 * (1 - tx * tx);
        const rearBotY  = (tx) => rCornerBotY + 0.065 * (1 - tx * tx);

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

        // Signature Integrated Upswept Gen V Viper Ducktail Spoiler (flip=false => outward normals!)
        const duckRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * rCornerTopX;
          const zC = rearEdgeZ(tx);
          const yB = rearTopY(tx);
          const lipLift = 0.075 * (1.0 - 0.38 * tx * tx);
          duckRings.push([
            [xW, yB - 0.004,           zC + 0.14],
            [xW, yB + lipLift,         zC - 0.028],
            [xW, yB + lipLift - 0.022, zC - 0.036],
            [xW, yB - 0.014,           zC + 0.004]
          ]);
        }
        chassis.add(this._buildSmoothLoft(duckRings, matPaint, false, 1.0, true));

        // Watertight Wraparound Rear Fascia (matches curved flank wall 100% at tx=±1!)
        const rearRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const zEdge = rearEdgeZ(tx);
          const yTop = rearTopY(tx);
          const yBot = rearBotY(tx);
          const cw = 1 - tx * tx;
          const ring = [];
          for (let iy = 0; iy <= nRY; iy++) {
            const u = iy / nRY;
            const [edgeX, edgeY] = flankSidePt(Z_REAR_CORNER, u);
            const x = tx * edgeX;
            const y = edgeY * (1 - cw) + (yBot + u * (yTop - yBot)) * cw;
            // Subtle mid-height bumper bulge + clean lower tuck
            const zPush = (-0.026 * Math.sin(u * Math.PI) + 0.018 * (1 - u)) * cw;
            ring.push([x, y, zEdge + zPush]);
          }
          rearRings.push(ring);
        }
        // T1 = +X, T2 = +Y => +Z (inward for rear) => flip = true gives -Z (OUTWARD)!
        chassis.add(this._buildSmoothLoft(rearRings, matPaint, true, 1.0, true));

        // Blueprint-Accurate Smoked Cat-Eye LED Loop Taillights (glowing cleanly in front of bezel!)
        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.510, 0.725, -2.128);
          tlGrp.rotation.y = sx * -0.25;

          // Sleek tapered dark smoked bezel
          const pod = new THREE.Mesh(new THREE.SphereGeometry(0.112, 14, 10), matJetBlack);
          pod.scale.set(1.75, 0.42, 0.28);
          tlGrp.add(pod);

          // Glowing continuous red LED light-blade loop clearly proud of the dark bezel
          const ledTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.016, 0.022), tMat);
          ledTop.position.set(0, 0.026, -0.036);
          ledTop.rotation.z = sx * 0.05;
          tlGrp.add(ledTop);

          const ledBot = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.016, 0.022), tMat);
          ledBot.position.set(sx * -0.01, -0.024, -0.036);
          ledBot.rotation.z = sx * -0.04;
          tlGrp.add(ledBot);

          const ledOut = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.062, 0.022), tMat);
          ledOut.position.set(sx * 0.156, 0.002, -0.036);
          tlGrp.add(ledOut);

          const ledIn = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.054, 0.022), tMat);
          ledIn.position.set(sx * -0.150, 0.002, -0.036);
          tlGrp.add(ledIn);

          // Crisp inner reverse light bar
          const revBar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.016, 0.020), matReverse);
          revBar.position.set(sx * -0.04, 0.001, -0.034);
          tlGrp.add(revBar);

          chassis.add(tlGrp);
        }

        // Center Rear Viper Shield Emblem & Sculpted License Plate Pocket
        const rBadgeBack = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.066, 0.018), matJetBlack);
        rBadgeBack.position.set(0, 0.818, -2.176); chassis.add(rBadgeBack);
        const rBadgeCore = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.044, 0.020), matCrimson);
        rBadgeCore.position.set(0, 0.818, -2.179); chassis.add(rBadgeCore);

        const platePocket = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.175, 0.036), matJetBlack);
        platePocket.position.set(0, 0.635, -2.168);
        chassis.add(platePocket);

        // Blueprint-Accurate Arched Lower Rear Diffuser (welded cleanly under rear fascia)
        const [rBotX] = flankSidePt(Z_REAR_CORNER, 0.0);
        const diffRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * rBotX;
          const zCurve = rearEdgeZ(tx) + 0.020;
          const yTop = rearBotY(tx) + 0.012;
          const yBot = 0.195 + 0.075 * (tx * tx);
          diffRings.push([
            [xW, yBot, zCurve + 0.08],
            [xW, yBot + 0.032, zCurve - 0.012],
            [xW, yTop, zCurve + 0.006]
          ]);
        }
        chassis.add(this._buildSmoothLoft(diffRings, matMatteBlk, true, 1.0, true));

        // Vertical Carbon-Fiber Diffuser Strakes
        for (const fx of [-0.42, -0.25, -0.085, 0.085, 0.25, 0.42]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.140, 0.18), matGlossCarbon);
          fin.position.set(fx, 0.258, -2.08);
          chassis.add(fin);
        }

        // Rear lower red reflectors tucked along bumper lower edge
        for (const sx of [-1, 1]) {
          const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.018, 0.020), matRedRefl);
          rBar.position.set(sx * 0.56, 0.365, -2.110);
          rBar.rotation.y = sx * -0.28;
          chassis.add(rBar);
        }
      }

      // Wheel-well-free Floor Tub (narrow center spine + cabin pan strictly between arches)
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.075, 3.88), matJetBlack);
      floorSpine.position.set(0, 0.145, 0.00); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.075, 1.64), matJetBlack);
      floorMid.position.set(0, 0.145, 0.05); chassis.add(floorMid);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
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
