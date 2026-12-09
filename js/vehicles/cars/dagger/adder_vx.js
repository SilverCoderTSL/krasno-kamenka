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
      // 2015 DAGGER ADDER VX-1 GTS — EXACT 1:1 SCULPTED V10 SUPERCAR MODEL!
      // Length: 4,462 mm | Width: 1,940 mm | Height: 1,247 mm | Wheelbase: 2,509 mm
      // Curb Weight: 1,520 kg | 8.4L OHV NA V10 (645 HP / 814 Nm) | 6-Speed RWD
      // ======================================================================
      plateText = "ADDER VX";
      roundHL = false;
      hlY = 0.56; hlZ = 2.08; hlSpread = 0.66;

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.40;
      const matGlossCarbon = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: this._getCarbonWeaveTex(), roughness: 0.24, metalness: 0.34
      });
      const matHoneycomb = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: this._getHoneycombTex(), roughness: 0.78, metalness: 0.20
      });
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x0b0e13, roughness: 0.14, metalness: 0.45 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x161a20, roughness: 0.84, metalness: 0.12 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matDarkChrome = new THREE.MeshStandardMaterial({ color: 0x525a66, roughness: 0.20, metalness: 0.86 });
      const matBilletAlu  = new THREE.MeshStandardMaterial({ color: 0xd8dfe6, roughness: 0.18, metalness: 0.92 });
      const matCrimson    = new THREE.MeshStandardMaterial({ color: 0xd61422, roughness: 0.22, metalness: 0.35 });
      const matDrl        = new THREE.MeshBasicMaterial({ color: 0xf4faff });
      const matTurnAmber  = new THREE.MeshBasicMaterial({ color: 0xff8c0a });
      const matRedRefl    = new THREE.MeshBasicMaterial({ color: 0xc8121c });
      const matVxGlass    = new THREE.MeshStandardMaterial({
        color: 0x2c688f, emissive: 0x071a29, emissiveIntensity: 0.20,
        roughness: 0.06, metalness: 0.68,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matGlossCarbon, matJetBlack, matMatteBlk, matInteriorDk, matDarkChrome, matBilletAlu, matCrimson
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      // Exact Coke-bottle Viper VX-1 half-width profile (max = 0.970 m -> 1,940 mm exact!)
      const vxHW = (z) => {
        let hw = 0.924;
        hw += 0.034 * Math.exp(-Math.pow((z - 1.305) / 0.44, 2)); // Muscular front fender flare (~0.958m)
        hw += 0.046 * Math.exp(-Math.pow((z + 1.204) / 0.52, 2)); // Voluptuous rear haunch (0.970m exact!)
        hw -= 0.026 * Math.exp(-Math.pow((z - 0.18) / 0.50, 2));  // Classic cinched Coke-bottle waist
        if (z > 1.66) {
          const u = clamp01((z - 1.66) / 0.57);
          hw -= 0.255 * Math.pow(u, 2.05);
        }
        if (z < -1.62) {
          const u = clamp01((-1.62 - z) / 0.61);
          hw -= 0.195 * Math.pow(u, 1.95);
        }
        return hw;
      };

      // Exact side shoulder / beltline height profile (long sweeping nose + muscular rising rear haunch!)
      const vxBeltY = (z) => {
        if (z >= 0.36) {
          const u = clamp01((z - 0.36) / (2.23 - 0.36));
          const base = 0.810 - 0.240 * Math.pow(u, 1.42);
          const fenderCrest = 0.068 * Math.exp(-Math.pow((z - 1.305) / 0.42, 2));
          return base + fenderCrest;
        } else if (z >= -1.52) {
          const u = clamp01((0.36 - z) / (0.36 + 1.52));
          // Slight dip along door then strong swell over rear wheel haunch!
          const haunch = 0.095 * sstep(0.24, 0.88, u) + 0.018 * Math.exp(-Math.pow((z + 1.204) / 0.45, 2));
          return 0.810 + haunch;
        } else {
          const u = clamp01((-1.52 - z) / (2.23 - 1.52));
          return 0.905 - 0.048 * Math.pow(u, 1.35);
        }
      };

      // Lower sill + crisp circular wheel-arch cutouts (front z=+1.305, rear z=-1.204)
      const vxBotY = (z) => {
        let y = 0.125;
        if (z > 1.92) y += 0.022 * sstep(1.92, 2.23, z);
        else if (z < -1.82) y += 0.062 * sstep(-1.82, -2.23, z);
        const df = Math.abs(z - 1.305);
        if (df < 0.395) y = Math.max(y, 0.285 + Math.sqrt(Math.max(0, 0.395 * 0.395 - df * df)));
        const dr = Math.abs(z + 1.204);
        if (dr < 0.408) y = Math.max(y, 0.285 + Math.sqrt(Math.max(0, 0.408 * 0.408 - dr * dr)));
        return y;
      };

      const vxTopInnerX = (z) => {
        if (z > 0.36) {
          const u = clamp01((z - 0.36) / (2.23 - 0.36));
          return 0.725 - 0.185 * Math.pow(u, 1.35);
        } else if (z > -1.52) {
          const u = clamp01((0.36 - z) / (0.36 + 1.52));
          return 0.725 + 0.035 * Math.sin(u * Math.PI);
        } else {
          const u = clamp01((-1.52 - z) / (2.23 - 1.52));
          return 0.735 - 0.105 * Math.pow(u, 1.35);
        }
      };

      // Sculpted long clamshell hood surface (power dome + gentle taper to low nose)
      const vxHoodY = (px, lz) => {
        const wz = 0.36 + lz;
        const uZ = clamp01(lz / 1.85);
        const halfW = vxTopInnerX(wz) + 0.020;
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, halfW)));
        const baseY = vxBeltY(wz) - 0.810;
        const noseBlend = sstep(0.72, 1.0, uZ);
        const camber = (0.032 * (1 - noseBlend) + 0.015 * noseBlend) * (1 - tx * tx);
        const powerDome = 0.032 * Math.sin(clamp01(uZ * 1.08) * Math.PI) * Math.exp(-Math.pow(tx / 0.40, 2));
        const frontTuck = -0.016 * Math.pow(noseBlend, 1.5);
        return baseY + camber + powerDome + frontTuck + 0.005;
      };

      const zStations = [
        -2.22, -2.10, -1.94, -1.78, -1.64,
        -1.612, -1.580, -1.525, -1.445, -1.350, -1.280, -1.204, -1.128, -1.055, -0.960, -0.880, -0.825, -0.796,
        -0.775, -0.52, -0.22, 0.08, 0.36, 0.56, 0.76, 0.885,
        0.910, 0.942, 0.995, 1.075, 1.165, 1.235, 1.305, 1.375, 1.445, 1.535, 1.615, 1.670, 1.700,
        1.730, 1.86, 1.98, 2.08, 2.16
      ];

      // 1. SCULPTED COKE-BOTTLE FLANKS + DEEP BOOMERANG SIDE GILLS + WHEEL ARCH LINERS!
      const vSteps = 10;
      for (const sx of [-1, 1]) {
        const rings = [];
        for (let zi = 0; zi < zStations.length; zi++) {
          const z = zStations[zi];
          const hw = vxHW(z);
          const yb = vxBotY(z);
          const yt = vxBeltY(z);
          const inX = vxTopInnerX(z);
          const spanY = Math.max(0.055, yt - yb);
          const inArch = (Math.abs(z - 1.305) < 0.395) || (Math.abs(z + 1.204) < 0.408);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            let px, py;
            if (v <= 0.78) {
              const u = v / 0.78;
              py = yb + spanY * Math.pow(u, 0.95);
              const tuckBot = inArch ? 0.015 : 0.052;
              let xMag = hw - tuckBot * Math.pow(1 - u, 1.9) + 0.036 * Math.sin(u * Math.PI) - 0.032 * Math.pow(u, 2.9);
              // Iconic VX-1 deep scalloped boomerang side gill cove behind front wheel!
              if (z > 0.34 && z < 0.90 && py > 0.18 && py < 0.72) {
                const uV = sstep(0.34, 0.64, z) * sstep(0.90, 0.76, z);
                const uH = Math.sin(clamp01((py - 0.18) / 0.54) * Math.PI);
                xMag -= 0.082 * uV * uH;
              }
              // Sculpted lower rocker character line sweeping back toward side exhaust port
              if (z > -0.78 && z < 0.58) {
                xMag -= 0.022 * Math.exp(-Math.pow((py - 0.30) / 0.10, 2));
              }
              px = sx * xMag;
            } else {
              const u = (v - 0.78) / 0.22;
              const edgeX = hw - 0.032;
              px = sx * (edgeX + (inX - edgeX) * Math.pow(u, 0.90));
              py = yt + Math.sin(u * Math.PI) * 0.020 - 0.006 * u;
            }
            ring.push([px, py, z]);
          }
          rings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rings, matPaint, sx > 0, 1.2, true));

        // Wheel-arch inner return lips
        for (const [az, rArch] of [[1.305, 0.395], [-1.204, 0.408]]) {
          const archRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1.0 - ai / 18);
            const pz = az + Math.cos(ang) * rArch;
            const py = 0.285 + Math.sin(ang) * rArch;
            const xOut = vxHW(pz) - 0.015;
            const xIn  = xOut - 0.095;
            archRings.push([[sx * xOut, py, pz], [sx * xIn, py - 0.010, pz]]);
          }
          chassis.add(this._buildSmoothLoft(archRings, matJetBlack, sx < 0, 1.0, false));
        }

        // Deep Boomerang Side Gill Extractor Vent (recessed dark mesh + painted leading edge!)
        const gillBack = new THREE.Mesh(new THREE.BoxGeometry(0.060, 0.42, 0.22), matHoneycomb);
        gillBack.position.set(sx * (vxHW(0.76) - 0.070), 0.44, 0.76);
        gillBack.rotation.x = 0.22;
        chassis.add(gillBack);
        const gillLeading = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.46, 0.085), matPaint);
        gillLeading.position.set(sx * (vxHW(0.86) - 0.018), 0.44, 0.86);
        gillLeading.rotation.x = 0.22;
        chassis.add(gillLeading);

        // Lower Rocker Sill + Recessed Side-Exit Exhaust Pocket (actual pipes added in _buildDynamicExhaust!)
        const sillSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.062, 1.66), matPaint);
        sillSkirt.position.set(sx * 0.905, 0.145, 0.05);
        chassis.add(sillSkirt);
        const sillCarbon = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.026, 1.64), matGlossCarbon);
        sillCarbon.position.set(sx * 0.912, 0.118, 0.05);
        chassis.add(sillCarbon);

        // Front Amber & Rear Red Side Marker Reflectors (exact VX-1 placement)
        const fRefl = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.135, 0.024), matTurnAmber);
        fRefl.position.set(sx * (vxHW(1.76) - 0.008), 0.39, 1.76);
        fRefl.rotation.x = 0.20;
        chassis.add(fRefl);
        const rRefl = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.125, 0.024), matRedRefl);
        rRefl.position.set(sx * (vxHW(-1.66) - 0.006), 0.46, -1.66);
        rRefl.rotation.x = -0.14;
        chassis.add(rRefl);

        // Sleek Aerodynamic Viper Side Mirrors (body-colored cap on sculpted stalk!)
        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.830, 0.835, 0.12);
        const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.030, 0.062), matPaint);
        stalk.position.set(sx * 0.032, -0.020, 0); stalk.rotation.z = sx * 0.32; mGrp.add(stalk);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 8), matPaint);
        cap.scale.set(1.36, 0.66, 0.94); cap.position.set(sx * 0.105, 0.015, -0.01); mGrp.add(cap);
        const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.125, 0.068), matDarkChrome);
        mirrorGlass.rotation.y = Math.PI; mirrorGlass.position.set(sx * 0.108, 0.015, -0.082); mGrp.add(mirrorGlass);
        chassis.add(mGrp);
      }

      // Iconic Machined Billet Aluminum Racing Fuel Filler Cap on Right Rear Quarter Shoulder!
      {
        const fuelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.074, 0.022, 18), matBilletAlu);
        fuelCap.position.set(-0.795, 0.862, -1.36);
        fuelCap.rotation.z = 0.72;
        fuelCap.rotation.x = -0.10;
        chassis.add(fuelCap);
        const fuelRing = new THREE.Mesh(new THREE.TorusGeometry(0.073, 0.008, 8, 18), matJetBlack);
        fuelRing.position.set(-0.798, 0.864, -1.36);
        fuelRing.rotation.y = Math.PI / 2;
        fuelRing.rotation.x = 0.72;
        chassis.add(fuelRing);
      }

      // 2. ICONIC VX-1 FRONT FASCIA: CROSSHAIR FANG GRILLE, SWEPT-BACK HID HEADLIGHTS & CHIN SPLITTER!
      {
        const nX = 16;
        // Sculpted curved upper nose cap seamlessly meeting hood leading edge
        const noseRings = [];
        for (let ix = 0; ix <= nX; ix++) {
          const tx = -1 + (2 * ix) / nX;
          const xW = tx * 0.745;
          const zCurve = 2.230 - 0.155 * (tx * tx);
          const yTop = 0.568 + 0.020 * (1 - tx * tx);
          noseRings.push([
            [xW, yTop + 0.012, zCurve - 0.14],
            [xW, yTop,         zCurve - 0.02],
            [xW, yTop - 0.048, zCurve + 0.014],
            [xW, yTop - 0.118, zCurve - 0.005]
          ]);
        }
        chassis.add(this._buildSmoothLoft(noseRings, matPaint, true, 1.0, true));

        // Lower carbon-fiber aerodynamic chin splitter
        const lipRings = [];
        for (let ix = 0; ix <= nX; ix++) {
          const tx = -1 + (2 * ix) / nX;
          const xW = tx * 0.855;
          const zTip = 2.236 - 0.22 * (tx * tx);
          lipRings.push([
            [xW, 0.155, zTip - 0.24],
            [xW, 0.152, zTip],
            [xW, 0.122, zTip + 0.012],
            [xW, 0.122, zTip - 0.24]
          ]);
        }
        chassis.add(this._buildSmoothLoft(lipRings, matGlossCarbon, true, 1.0, true));
      }

      // Solid front inner bulkhead so ZERO gap exposes the engine bay through the nose
      const frontBulk = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.42, 0.08), matJetBlack);
      frontBulk.position.set(0, 0.34, 2.08);
      chassis.add(frontBulk);

      // Wide-Mouth Iconic VX-1 Fang / Crosshair Grille!
      const mainMouth = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.245, 0.08), matHoneycomb);
      mainMouth.position.set(0, 0.275, 2.175);
      chassis.add(mainMouth);
      // Black upper & lower grille surround lips
      const mouthTopLip = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.026, 0.06), matJetBlack);
      mouthTopLip.position.set(0, 0.398, 2.202); chassis.add(mouthTopLip);
      const mouthBotLip = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.026, 0.06), matJetBlack);
      mouthBotLip.position.set(0, 0.160, 2.210); chassis.add(mouthBotLip);
      // Signature Crosshair Divider (vertical fang post + sleek horizontal bar)
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.245, 0.055), matPaint);
      crossV.position.set(0, 0.278, 2.208); chassis.add(crossV);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.026, 0.045), matJetBlack);
      crossH.position.set(0, 0.278, 2.204); chassis.add(crossH);

      // Front Dagger Fang Shield Emblem centered on nose tip!
      const fBadgeBack = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.072, 0.022), matJetBlack);
      fBadgeBack.position.set(0, 0.475, 2.238); fBadgeBack.rotation.x = -0.25; chassis.add(fBadgeBack);
      const fBadgeCore = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.048, 0.024), matCrimson);
      fBadgeCore.position.set(0, 0.475, 2.242); fBadgeCore.rotation.x = -0.25; chassis.add(fBadgeCore);

      for (const sx of [-1, 1]) {
        const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

        // Sculpted Front Bumper Corner Cheeks flanking the main mouth & meeting flanks cleanly at z=2.16!
        const cPts = [
          [vxHW(2.16) - 0.012, 2.160],
          [0.745,              2.185],
          [0.655,              2.204],
          [0.560,              2.214],
          [0.515,              2.218]
        ];
        const cRings = [];
        for (let ci = 0; ci < cPts.length; ci++) {
          const [cx, cz] = cPts[ci];
          const u = ci / (cPts.length - 1);
          const yTopC = 0.462 + 0.020 * u;
          const ring = [];
          for (let jy = 0; jy <= 5; jy++) {
            const v = jy / 5;
            const y = 0.148 + v * (yTopC - 0.148);
            const pxMag = (ci === cPts.length - 1) ? (0.535 - v * 0.045) : (cx - 0.018 * Math.pow(1 - v, 2));
            ring.push([sx * pxMag, y, cz + 0.012 * Math.sin(v * Math.PI)]);
          }
          cRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(cRings, matPaint, sx > 0, 1.0, true));

        // Outer brake-cooling cheek duct tucked cleanly into bumper corner
        const cheekDuct = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.15, 0.045), matJetBlack);
        cheekDuct.position.set(sx * 0.655, 0.255, 2.192);
        cheekDuct.rotation.y = sx * 0.34;
        chassis.add(cheekDuct);

        // Swept-back Aggressive VX-1 Projector Headlights + Signature White Eyebrow LED DRLs!
        const hlGrp = new THREE.Group();
        hlGrp.position.set(sx * 0.640, 0.565, 2.095);
        hlGrp.rotation.set(0.32, sx * 0.38, sx * -0.14);
        const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.095, 0.16), matJetBlack);
        hlGrp.add(hlHousing);
        // Dual HID/LED projector pods inside dark housing
        for (const [lx, rPod] of [[-0.065, 0.032], [0.048, 0.026]]) {
          const pod = new THREE.Mesh(new THREE.CylinderGeometry(rPod, rPod, 0.035, 14), sideLensMat);
          pod.rotation.x = Math.PI / 2;
          pod.position.set(sx * lx, 0.002, 0.072);
          hlGrp.add(pod);
        }
        // Signature VX-1 white LED eyebrow DRL blade along upper/outer edge
        const drlTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.014, 0.024), matDrl);
        drlTop.position.set(0, 0.038, 0.078);
        hlGrp.add(drlTop);
        const drlWing = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.072, 0.024), matDrl);
        drlWing.position.set(sx * 0.152, 0.005, 0.078);
        drlWing.rotation.z = sx * -0.22;
        hlGrp.add(drlWing);
        chassis.add(hlGrp);
      }

      // 3. ULTRA-LONG CLAMSHELL VIPER HOOD ON `hoodPivot` (SNOUT NACA SCOOP + TWIN HEAT VENTS!)
      hoodPivot.position.set(0, 0.810, 0.36);
      hoodPivot.rotation.x = 0;
      {
        const matHoodUnder = new THREE.MeshStandardMaterial({ color: 0x707882, map: this._getCarbonWeaveTex(), roughness: 0.58, metalness: 0.30 });
        const hoodTopRings = [];
        const hoodBotRings = [];
        const hZ = [0.00, 0.24, 0.50, 0.78, 1.06, 1.34, 1.60, 1.855];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isFront = (hi === hZ.length - 1);
          const lzBase = hZ[hi];
          const uZ = clamp01(lzBase / 1.855);
          const noseArc = sstep(0.50, 1.0, uZ);
          const topRing = [];
          const botRing = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isFront ? (1.855 - 0.155 * (tx * tx)) : (lzBase - 0.155 * (tx * tx) * noseArc);
            const wz = 0.36 + lz;
            const halfW = isFront ? 0.745 : (vxTopInnerX(wz) + 0.044);
            const px = tx * halfW;
            const yTop = isFront
              ? ((0.568 + 0.020 * (1 - tx * tx)) - 0.810 + 0.005)
              : vxHoodY(px, lz);
            topRing.push([px, yTop, lz]);
            botRing.push([px * 0.985, yTop - 0.022, lz]);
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

        // Signature Central Snout NACA Intake Scoop (front center of hood!)
        const nacaRings = [];
        for (const [lz, wHalf] of [[1.38, 0.135], [1.62, 0.088]]) {
          const ring = [];
          for (let j = 0; j <= 6; j++) {
            const tx = -1 + (2 * j) / 6;
            const px = tx * wHalf;
            ring.push([px, vxHoodY(px, lz) + 0.008, lz]);
          }
          nacaRings.push(ring);
        }
        hoodPivot.add(this._buildSmoothLoft(nacaRings, matJetBlack, false, 1.0, false));
        const nacaMouth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.036), matHoneycomb);
        nacaMouth.position.set(0, vxHoodY(0, 1.40) + 0.012, 1.40);
        hoodPivot.add(nacaMouth);

        // Twin Angled V10 Heat-Extractor Hood Vents flanking the power dome!
        for (const sx of [-1, 1]) {
          const eVentRings = [];
          for (const [lz, xShift] of [[0.78, 0.34], [1.14, 0.39]]) {
            const ring = [];
            for (const dx of [-0.085, 0, 0.085]) {
              const px = sx * xShift + dx;
              ring.push([px, vxHoodY(px, lz) + 0.008, lz]);
            }
            eVentRings.push(ring);
          }
          hoodPivot.add(this._buildSmoothLoft(eVentRings, matHoneycomb, false, 1.0, false));
          const vFrame = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.014, 0.028), matJetBlack);
          vFrame.position.set(sx * 0.34, vxHoodY(sx * 0.34, 0.78) + 0.010, 0.78);
          hoodPivot.add(vFrame);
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
          const yBase = 0.805 + (1.185 - 0.805) * Math.pow(v, 0.88);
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
        cowl.position.set(0, 0.806, 0.40); chassis.add(cowl);
      }

      // Iconic Double-Bubble Roof (twin subtle raised domes over driver & passenger, max y = 1.247 m!)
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
            // Double-bubble cross-section: two domes centered at tx = ±0.45 with shallow centerline valley!
            const baseCrown = 0.018 * (1 - tx * tx);
            const bubbleL = 0.020 * Math.exp(-Math.pow((tx + 0.44) / 0.34, 2));
            const bubbleR = 0.020 * Math.exp(-Math.pow((tx - 0.44) / 0.34, 2));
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
          new THREE.Vector3(sx * 0.752, 0.808, 0.37),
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
          const zRear  = -0.72 + (-1.84 - (-0.72)) * u;
          const xOut   = 0.568 + (0.825 - 0.568) * Math.pow(u, 0.86);
          const xIn    = 0.495 + (0.655 - 0.495) * u;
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
          [[sx * 0.752, 0.806,  0.36], [sx * 0.600, 1.180, -0.14]],
          [[sx * 0.768, 0.832, -0.16], [sx * 0.585, 1.212, -0.40]],
          [[sx * 0.785, 0.868, -0.82], [sx * 0.568, 1.172, -0.60]]
        ];
        chassis.add(this._buildSmoothLoft(sideGlassRings, matVxGlass, sx < 0, 1.0, false));

        // Iconic VX-1 Black Scalloped Rear-Quarter Window Bezel / Vent Notch!
        const qNotch = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.145, 0.22), matJetBlack);
        qNotch.position.set(sx * 0.710, 0.995, -0.82);
        qNotch.rotation.set(-0.22, sx * -0.18, sx * -0.28);
        chassis.add(qNotch);
      }

      // Large Curved Fastback Rear Hatch Glass
      {
        const rwRings = [];
        const nRX = 10;
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const z = -0.72 + (-1.82 - (-0.72)) * v;
          const y = vxRoofY(z);
          const halfW = 0.495 + (0.640 - 0.495) * v;
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            ring.push([tx * halfW, y + 0.024 * (1 - tx * tx), z - 0.025 * (1 - tx * tx)]);
          }
          rwRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rwRings, matVxGlass, true, 1.0, false));
      }

      // 100% Solid Dark Interior Cabin Shell (zero wheel-well clipping!)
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
        const parcelShelf = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.06, 0.92), matInteriorDk);
        parcelShelf.position.set(0, 0.84, -1.32); chassis.add(parcelShelf);
        const rearBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.64, 0.08), matInteriorDk);
        rearBulkhead.position.set(0, 0.48, -1.04); chassis.add(rearBulkhead);
        const innerTailWall = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.60, 0.06), matInteriorDk);
        innerTailWall.position.set(0, 0.50, -2.14); chassis.add(innerTailWall);
      }

      // 5. ICONIC VX-1 REAR END: UPSWEPT DUCKTAIL SPOILER, SMOKED LED LOOP TAILLIGHTS & DIFFUSER!
      {
        const nRX = 16;
        // Rear Decklid flowing into Ducktail
        const deckRings = [];
        const dZ = [-1.80, -1.96, -2.10, -2.210];
        for (let di = 0; di < dZ.length; di++) {
          const isLip = (di === dZ.length - 1);
          const zBase = dZ[di];
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const halfW = isLip ? 0.775 : (vxTopInnerX(zBase) + 0.042);
            const zCurve = isLip ? (-2.210 + 0.082 * (tx * tx)) : (zBase + 0.048 * (tx * tx));
            const yBase = isLip ? 0.858 : vxBeltY(zBase);
            ring.push([tx * halfW, yBase + 0.018 * (1 - tx * tx), zCurve]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // Signature Tall Upswept Integrated VX-1 Ducktail Spoiler!
        const duckRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.785;
          const zC = -2.200 + 0.082 * (tx * tx);
          const yB = 0.858 + 0.018 * (1 - tx * tx);
          const lipLift = 0.086 * (1.0 - 0.20 * tx * tx);
          duckRings.push([
            [xW, yB,                   zC + 0.16],
            [xW, yB + lipLift,         zC - 0.032],
            [xW, yB + lipLift - 0.024, zC - 0.042],
            [xW, yB - 0.010,           zC]
          ]);
        }
        chassis.add(this._buildSmoothLoft(duckRings, matPaint, true, 1.0, true));

        // Rear Fascia Panel
        const rearRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.775;
          const zCurve = -2.210 + 0.082 * (tx * tx);
          const yTop = 0.858 + 0.018 * (1 - tx * tx);
          const ring = [];
          for (let iy = 0; iy <= 5; iy++) {
            const v = iy / 5;
            const y = 0.36 + v * (yTop - 0.36);
            const zPush = -0.025 * Math.sin(v * Math.PI);
            ring.push([xW, y, zCurve + zPush]);
          }
          rearRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rearRings, matPaint, true, 1.0, true));

        // Recessed Smoked Wraparound VX-1 LED Taillight Pods (Left & Right)!
        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.545, 0.715, -2.195);
          tlGrp.rotation.y = sx * -0.18;
          // Dark smoked teardrop bezel
          const pod = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.115, 0.065), matJetBlack);
          tlGrp.add(pod);
          // Upper & lower glowing red LED light-blade loops
          const ledTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.020, 0.028), tMat);
          ledTop.position.set(0, 0.034, -0.028); tlGrp.add(ledTop);
          const ledBot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.020, 0.028), tMat);
          ledBot.position.set(sx * -0.01, -0.032, -0.028); tlGrp.add(ledBot);
          const ledOut = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.086, 0.028), tMat);
          ledOut.position.set(sx * 0.180, 0.001, -0.028); tlGrp.add(ledOut);
          const ledIn = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.068, 0.028), tMat);
          ledIn.position.set(sx * -0.180, 0.002, -0.028); tlGrp.add(ledIn);
          // Crisp inner reverse light bar
          const revBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.024), matReverse);
          revBar.position.set(sx * -0.06, 0.0, -0.026); tlGrp.add(revBar);
          chassis.add(tlGrp);
        }

        // Center Rear Shield Emblem & Recessed License Plate Pocket
        const rBadgeBack = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.076, 0.022), matJetBlack);
        rBadgeBack.position.set(0, 0.805, -2.230); chassis.add(rBadgeBack);
        const rBadgeCore = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.050, 0.024), matCrimson);
        rBadgeCore.position.set(0, 0.805, -2.234); chassis.add(rBadgeCore);

        const platePocket = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.20, 0.045), matJetBlack);
        platePocket.position.set(0, 0.620, -2.212);
        chassis.add(platePocket);

        // Aggressive Full-Width Lower Rear Diffuser (clean — exhaust exits the side sills!)
        const diffRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.81;
          const zCurve = -2.195 + 0.135 * (tx * tx);
          diffRings.push([
            [xW, 0.145, zCurve + 0.06],
            [xW, 0.245, zCurve - 0.025],
            [xW, 0.375, zCurve - 0.012]
          ]);
        }
        chassis.add(this._buildSmoothLoft(diffRings, matMatteBlk, true, 1.0, true));

        for (const fx of [-0.46, -0.28, -0.10, 0.10, 0.28, 0.46]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.175, 0.22), matGlossCarbon);
          fin.position.set(fx, 0.230, -2.14);
          chassis.add(fin);
        }
        // Rear lower red reflectors
        for (const sx of [-1, 1]) {
          const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.024), matRedRefl);
          rBar.position.set(sx * 0.62, 0.395, -2.185);
          rBar.rotation.y = sx * -0.20;
          chassis.add(rBar);
        }
      }

      // Wheel-well-free Floor Tub (narrow center spine + cabin pan strictly between arches!)
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.075, 4.02), matJetBlack);
      floorSpine.position.set(0, 0.145, 0.00); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.075, 1.66), matJetBlack);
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
