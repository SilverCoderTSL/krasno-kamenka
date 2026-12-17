// ============================================================================
// js/vehicles/cars/bowline/corsair_ss.js
// 2013 Bowline Corsair SS (5th-Gen Chevrolet Camaro SS 6.2L V8 — Supreme Detail!)
// Length: 4,836 mm | Width: 1,918 mm | Height: 1,377 mm | Wheelbase: 2,852 mm
// ============================================================================
(function() {
  KK.VehicleBuilder.registerCar("corsair_ss", function(ctx) {
    const {
      vehicleId, vState, isLocal, isStaticProp, spec, root, chassis, cockpitCfg,
      popupHeadlights, basePaintHex, basePaintColor, cleanTireColor, mudBrownColor,
      snowWhiteColor, _usePhysicalPaint, matPaint, matTrim, matRubber, matCarbon,
      matGlass, matMetal, matGalv, matChrome, matSpring, matTire, rimHex, matRim,
      matBrake, matBrakeRotor, matBarrelIn, matHeadlightL, matHeadlightR, matHeadlight,
      matTaillightL, matTaillightR, matTaillight, matBlinker, matReverse, matEngineBlk,
      matDirtOverlay, hoodPivot
    } = ctx;
    let {
      cockpit,
      btrTurretPivot, btrGunGroup, btrMuzzleFlash, btrMuzzleTip,
      tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash,
      trackSys, tankDriverHoodMesh, tankUpgVisuals, tankXrayAnim,
      gradTurretPivot, gradPodPitch, gradFlashMesh,
      shilkaTurretPivot, shilkaGunPitch, shilkaBarrels, shilkaRadarDish, shilkaFlashes, shilkaXrayAnim,
      p140SturmGroup, p140ApsFlash, p140XrayAnim, p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip,
      matMainBarrelHot, matAutoBarrelHot,
      plateText, hlY, hlZ, hlSpread, roundHL
    } = ctx;

    {
      // ======================================================================
      // 2013 BOWLINE CORSAIR SS (5TH-GEN CAMARO SS — 1:1 SUPREME DETAIL)
      // Length: 4,836 mm (z = -2.418 .. +2.418)
      // Width:  1,918 mm (hw_max = 0.959 m at rear haunches!)
      // Height: 1,377 mm (standing roof crown = 1.377 m)
      // Wheelbase: 2,852 mm (Front axle +1.486 m, Rear axle -1.366 m)
      // ======================================================================
      plateText = "CORS-62";
      roundHL = false;
      hlY = 0.63;
      hlZ = 2.34;
      hlSpread = 0.68;

      matPaint.roughness = 0.12;
      matPaint.metalness = 0.26;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;

      const matPaintDS      = matPaint.clone();
      matPaintDS.side       = THREE.DoubleSide;
      const matJetBlack     = new THREE.MeshStandardMaterial({ color: 0x0b0e14, roughness: 0.20, metalness: 0.42 });
      const matMatteBlk     = new THREE.MeshStandardMaterial({ color: 0x14171d, roughness: 0.86, metalness: 0.10 });
      const matWheelLiner   = new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.94, metalness: 0.04, side: THREE.DoubleSide });
      const matRallyStripe  = new THREE.MeshStandardMaterial({
        color: 0x11141a, roughness: 0.36, metalness: 0.22,
        polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
      });
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xf2f7fc, emissive: 0x3a4452, emissiveIntensity: 0.32,
        roughness: 0.12, metalness: 0.74
      });
      const matDarkChrome   = new THREE.MeshStandardMaterial({ color: 0x1b212b, roughness: 0.18, metalness: 0.68 });
      const matRedBadge     = new THREE.MeshStandardMaterial({
        color: 0xd91822, emissive: 0x4a060a, emissiveIntensity: 0.28,
        roughness: 0.20, metalness: 0.48
      });
      const matRubyLens     = new THREE.MeshStandardMaterial({
        color: 0x9e0b14, emissive: 0x5c050a, emissiveIntensity: 0.58,
        roughness: 0.10, metalness: 0.44
      });
      const matRubyCore     = new THREE.MeshStandardMaterial({
        color: 0xff222e, emissive: 0xc80d18, emissiveIntensity: 0.95,
        roughness: 0.12, metalness: 0.20
      });
      const matHaloWhite    = new THREE.MeshBasicMaterial({ color: 0xf4faff });
      const matAmberMarker  = new THREE.MeshStandardMaterial({ color: 0xff8806, emissive: 0xc85800, emissiveIntensity: 0.65, roughness: 0.18, metalness: 0.25 });
      const matRedMarker    = new THREE.MeshStandardMaterial({ color: 0xd81822, emissive: 0x6e080e, emissiveIntensity: 0.55, roughness: 0.18, metalness: 0.25 });
      const matFogLens      = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0x45566a, roughness: 0.16, metalness: 0.32 });
      const matInteriorDk   = new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matShutline     = new THREE.MeshBasicMaterial({ color: 0x141820 });
      const matAlum         = new THREE.MeshStandardMaterial({ color: 0xbac4cf, roughness: 0.28, metalness: 0.84 });
      const matSteel        = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.45, metalness: 0.78 });
      const matRedV8        = new THREE.MeshStandardMaterial({ color: 0xd91822, roughness: 0.26, metalness: 0.34 });
      const matHeadGlass    = new THREE.MeshStandardMaterial({
        color: 0xdcf0ff, roughness: 0.05, metalness: 0.34,
        transparent: true, opacity: 0.20, depthWrite: false, side: THREE.DoubleSide
      });
      const matCoupeGlass   = new THREE.MeshStandardMaterial({
        color: 0x183c54, emissive: 0x040e16, emissiveIntensity: 0.20,
        roughness: 0.05, metalness: 0.70,
        transparent: true, opacity: 0.46, depthWrite: false, side: THREE.DoubleSide
      });

      // Copyright-safe Bowline Crimson Red Hex-Shield Emblem (matching Silvano 1500)
      const buildBowlineEmblem = (scale = 1.0) => {
        const grp = new THREE.Group();
        const hexShape = new THREE.Shape();
        const w = 0.115 * scale, h = 0.046 * scale, c = 0.028 * scale;
        hexShape.moveTo(-w + c, -h);
        hexShape.lineTo( w - c, -h);
        hexShape.lineTo( w,      0);
        hexShape.lineTo( w - c,  h);
        hexShape.lineTo(-w + c,  h);
        hexShape.lineTo(-w,      0);
        hexShape.closePath();

        const rimGeo = new THREE.ExtrudeGeometry(hexShape, { depth: 0.014 * scale, bevelEnabled: false });
        rimGeo.center();
        grp.add(new THREE.Mesh(rimGeo, matBrightChrome));

        const coreGeo = new THREE.ExtrudeGeometry(hexShape, { depth: 0.016 * scale, bevelEnabled: false });
        coreGeo.center();
        const core = new THREE.Mesh(coreGeo, matRedBadge);
        core.scale.set(0.86, 0.78, 1.0);
        core.position.z = 0.002 * scale;
        grp.add(core);

        const slash = new THREE.Mesh(new THREE.BoxGeometry(0.024 * scale, 0.072 * scale, 0.020 * scale), matBrightChrome);
        slash.rotation.z = -0.34;
        slash.position.z = 0.003 * scale;
        grp.add(slash);
        return grp;
      };

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matPaintDS, matJetBlack, matMatteBlk, matWheelLiner, matRallyStripe,
        matBrightChrome, matDarkChrome, matRedBadge, matInteriorDk
      ];

      // ----------------------------------------------------------------------
      // EXACT 1:1 5TH-GEN CAMARO SS PARAMETRIC CURVE FUNCTIONS
      // ----------------------------------------------------------------------
      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const cHW = (z) => {
        let hw = 0.905;
        hw += 0.034 * Math.exp(-Math.pow((z - 1.486) / 0.46, 2)); // Front muscular fender (~0.939m)
        hw += 0.056 * Math.exp(-Math.pow((z + 1.366) / 0.56, 2)); // Iconic wide Camaro rear hips (0.961m)
        hw -= 0.024 * Math.exp(-Math.pow((z - 0.05) / 0.58, 2));  // Coke-bottle door waist
        if (z > 1.76) hw -= 0.165 * Math.pow(clamp01((z - 1.76) / 0.54), 2.0);
        if (z < -1.78) hw -= 0.145 * Math.pow(clamp01((-1.78 - z) / 0.54), 1.95);
        return hw;
      };

      const cBeltY = (z) => {
        if (z >= 0.78) {
          const u = clamp01((z - 0.78) / (2.30 - 0.78));
          return 0.905 - 0.148 * Math.pow(u, 1.38) + 0.020 * Math.exp(-Math.pow((z - 1.486) / 0.38, 2));
        } else if (z >= -1.72) {
          const u = clamp01((0.78 - z) / (0.78 + 1.72));
          return 0.905 + 0.072 * sstep(0.15, 0.95, u);
        } else {
          const u = clamp01((-1.72 - z) / (2.32 - 1.72));
          return 0.977 - 0.025 * Math.pow(u, 1.35);
        }
      };

      const cBotY = (z) => {
        let y = 0.145;
        if (z > 1.96) y += 0.014 * sstep(1.96, 2.30, z);
        else if (z < -1.92) y += 0.068 * sstep(-1.92, -2.32, z);
        for (const [az, rA] of [[1.486, 0.375], [-1.366, 0.385]]) {
          const d = Math.abs(z - az);
          if (d < rA) y = Math.max(y, 0.355 + Math.sqrt(Math.max(0, rA * rA - d * d)));
        }
        return y;
      };

      const cTopInX = (z) => {
        if (z > 0.78) return 0.775 - 0.115 * Math.pow(clamp01((z - 0.78) / 1.52), 1.30);
        if (z < -1.72) return 0.790 - 0.080 * Math.pow(clamp01((-1.72 - z) / 0.60), 1.30);
        return 0.785;
      };

      const cFrontCornerX = cHW(2.30);
      const cFrontZ = (tx, u) => {
        const vProw = 0.132 * (1 - Math.abs(tx));
        const forwardLean = 0.036 * Math.sin(u * Math.PI * 0.85);
        return 2.300 + vProw + forwardLean * (1 - 0.45 * tx * tx);
      };

      const cRearCornerX = cHW(-2.32);
      const cRearZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const step = (u < 0.38)
          ? (0.038 * Math.sin((u / 0.38) * Math.PI * 0.5))
          : (0.038 - 0.050 * ((u - 0.38) / 0.62));
        const tipZ = -2.418 - step * cFade;
        return tipZ - (tipZ - (-2.320)) * (tx * tx);
      };

      const cSideX = (z, u) => {
        const hw = cHW(z);
        const inArch = (Math.abs(z - 1.486) < 0.375) || (Math.abs(z + 1.366) < 0.385);
        const endFade = sstep(2.30, 2.08, z) * sstep(-2.32, -2.10, z);
        const tuckBot = inArch ? 0.010 : (0.036 + 0.022 * endFade);
        const bulge   = 0.020 + 0.016 * endFade;
        const shoulderCrease = 0.015 * Math.exp(-Math.pow((u - 0.86) / 0.075, 2));
        return hw - tuckBot * Math.pow(1 - u, 2.0) + bulge * Math.sin(u * Math.PI) - 0.036 * Math.pow(u, 2.6) + shoulderCrease;
      };

      const zStations = [
        -2.32, -2.16, -2.00, -1.84,
        -1.760, -1.71, -1.64, -1.55, -1.46, -1.366, -1.27, -1.18, -1.09, -1.02, -0.975,
        -0.88, -0.52, -0.14, 0.24, 0.62, 0.78, 1.02,
        1.105, 1.15, 1.22, 1.31, 1.40, 1.486, 1.57, 1.66, 1.75, 1.82, 1.868,
        1.96, 2.08, 2.20, 2.30
      ];

      // ----------------------------------------------------------------------
      // 1. SINGLE 360° WATERTIGHT SHARED-VERTEX CAMARO SS MUSCLE HULL
      // ----------------------------------------------------------------------
      {
        const vSteps = 12, nEnd = 18;
        const hullRings = [];

        const pushFrontCol = (tx) => {
          const yB = 0.159, yT = 0.757 - 0.012 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * cSideX(2.30, u), yB + (yT - yB) * u, cFrontZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (cFrontCornerX - 0.036), z0 = cFrontZ(tx, 1.0);
              ring.push([x0 * (1 - 0.05 * u), yT + 0.008 * Math.sin(u * Math.PI), z0 - 0.048 * u]);
            }
          }
          hullRings.push(ring);
        };

        const pushRearCol = (tx) => {
          const yB = 0.213, yT = 0.952 - 0.008 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * cSideX(-2.32, u), yB + (yT - yB) * u, cRearZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (cRearCornerX - 0.036), z0 = cRearZ(tx, 1.0);
              ring.push([x0 * (1 - 0.04 * u), yT, z0 + 0.040 * u]);
            }
          }
          hullRings.push(ring);
        };

        const pushSideCol = (sx, z) => {
          const hw = cHW(z), yb = cBotY(z), yt = cBeltY(z), inX = cTopInX(z);
          const spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([sx * cSideX(z, u), yb + spanY * u, z]);
            } else {
              const u = (v - 0.84) / 0.16;
              const edgeX = hw - 0.036;
              ring.push([sx * (edgeX + (inX - edgeX) * u), yt + 0.012 * Math.sin(u * Math.PI), z]);
            }
          }
          hullRings.push(ring);
        };

        for (let i = 0; i <= nEnd; i++) pushFrontCol(1.0 - (2.0 * i) / nEnd);
        for (let zi = zStations.length - 2; zi >= 1; zi--) pushSideCol(-1, zStations[zi]);
        for (let i = 0; i <= nEnd; i++) pushRearCol(-1.0 + (2.0 * i) / nEnd);
        for (let zi = 1; zi <= zStations.length - 2; zi++) pushSideCol(1, zStations[zi]);
        hullRings.push(hullRings[0]);
        chassis.add(this._buildSmoothLoft(hullRings, matPaint, true, 1.6, true));
      }

      // Sealed inner wheel-well tubs (clean dark liners, zero thin-film artifact)
      for (const [az, rA] of [[1.486, 0.375], [-1.366, 0.385]]) {
        for (const sx of [-1, 1]) {
          const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.50, rA * 2.1), matWheelLiner);
          backWall.position.set(sx * 0.56, 0.48, az);
          chassis.add(backWall);
          const topRoof = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, rA * 1.8), matWheelLiner);
          topRoof.position.set(sx * 0.71, 0.74, az);
          chassis.add(topRoof);
        }
      }

      const frontSurf = (tx, y, zPad = 0.016) => {
        const yB = 0.159, yT = 0.757 - 0.012 * (tx * tx);
        const u = clamp01((y - yB) / Math.max(0.05, yT - yB));
        return [tx * cSideX(2.30, u), y, cFrontZ(tx, u) + zPad];
      };

      const rearSurf = (tx, y, zPad = 0.016) => {
        const yB = 0.213, yT = 0.952 - 0.008 * (tx * tx);
        const u = clamp01((y - yB) / Math.max(0.05, yT - yB));
        return [tx * cSideX(-2.32, u), y, cRearZ(tx, u) - zPad];
      };

      // ----------------------------------------------------------------------
      // 2. MENACING 5TH-GEN CAMARO SS FRONT FASCIA
      // ----------------------------------------------------------------------
      {
        const nG = 20;
        const uGrTopY = (tx) => 0.688 - 0.014 * Math.pow(Math.abs(tx), 1.6);
        const uGrBotY = (tx) => 0.556 + 0.024 * Math.pow(Math.abs(tx), 1.35);

        const uGrRings = [];
        for (let j = 0; j <= nG; j++) {
          const tx = -0.95 + (1.90 * j) / nG;
          uGrRings.push([
            frontSurf(tx, uGrBotY(tx), 0.015),
            frontSurf(tx, uGrTopY(tx), 0.015)
          ]);
        }
        chassis.add(this._buildSmoothLoft(uGrRings, matJetBlack, false, 1.0, false));

        // Overhanging Angry Hood/Bumper Brow Lip
        const browR = [];
        for (let j = 0; j <= nG; j++) {
          const tx = -0.96 + (1.92 * j) / nG;
          const yT = uGrTopY(tx);
          browR.push([
            frontSurf(tx, yT - 0.004, 0.030),
            frontSurf(tx, yT + 0.016, 0.016)
          ]);
        }
        chassis.add(this._buildSmoothLoft(browR, matPaint, false, 1.0, true));

        // 3D Egg-Crate / Honeycomb Grille Slats
        for (const f of [0.28, 0.52, 0.76]) {
          const slatR = [];
          for (let j = 0; j <= 14; j++) {
            const tx = -0.60 + (1.20 * j) / 14;
            const yC = uGrBotY(tx) + (uGrTopY(tx) - uGrBotY(tx)) * f;
            slatR.push([
              frontSurf(tx, yC - 0.006, 0.021),
              frontSurf(tx, yC + 0.006, 0.021)
            ]);
          }
          chassis.add(this._buildSmoothLoft(slatR, matMatteBlk, false, 1.0, false));
        }
        for (let vi = -4; vi <= 4; vi++) {
          const tx = vi * 0.135;
          const yB = uGrBotY(tx), yT = uGrTopY(tx);
          const pMid = frontSurf(tx, (yB + yT) * 0.5, 0.020);
          const vRib = new THREE.Mesh(new THREE.BoxGeometry(0.012, (yT - yB) * 0.92, 0.012), matMatteBlk);
          vRib.position.set(pMid[0], pMid[1], pMid[2]);
          vRib.rotation.y = tx * 0.22;
          chassis.add(vRib);
        }

        // Copyright-Safe Bowline Crimson Hex-Shield Front Emblem
        const pBow = frontSurf(0, 0.620, 0.034);
        const frontEmblem = buildBowlineEmblem(0.78);
        frontEmblem.position.set(0, pBow[1], pBow[2]);
        chassis.add(frontEmblem);

        // Sculpted SS "Mail-Slot" Front Fascia Intake Vent
        const mailR = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -0.28 + (0.56 * j) / 10;
          const dip = 0.008 * (1 - Math.abs(tx) / 0.28);
          mailR.push([
            frontSurf(tx, 0.714 - dip, 0.016),
            frontSurf(tx, 0.738 - dip, 0.016)
          ]);
        }
        chassis.add(this._buildSmoothLoft(mailR, matJetBlack, false, 1.0, false));

        // Wide Slatted Lower Air Dam
        const loDamR = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -0.58 + (1.16 * j) / 14;
          loDamR.push([
            frontSurf(tx * 1.06, 0.215, 0.016),
            frontSurf(tx * 0.94, 0.352, 0.016)
          ]);
        }
        chassis.add(this._buildSmoothLoft(loDamR, matJetBlack, false, 1.0, false));
        for (const ly of [0.250, 0.285, 0.320]) {
          const lSlat = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -0.54 + (1.08 * j) / 10;
            lSlat.push([frontSurf(tx, ly - 0.005, 0.021), frontSurf(tx, ly + 0.005, 0.021)]);
          }
          chassis.add(this._buildSmoothLoft(lSlat, matMatteBlk, false, 1.0, false));
        }

        // Sharp Lower Chin Splitter
        const chinR = [];
        for (let j = 0; j <= 16; j++) {
          const tx = -1 + (2 * j) / 16;
          const pT = frontSurf(tx, 0.162, 0.016);
          chinR.push([
            [pT[0], 0.165, pT[2] - 0.22],
            [pT[0], 0.162, pT[2] + 0.026],
            [pT[0], 0.136, pT[2] + 0.030],
            [pT[0], 0.136, pT[2] - 0.22]
          ]);
        }
        chassis.add(this._buildSmoothLoft(chinR, matMatteBlk, true, 1.0, true));

        // Menacing Clipped-Brow Halo Headlights + Inboard Turn Signals + Deep Fog Pockets
        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          const hlB = [], hlG = [];
          for (const txH of [0.60, 0.78, 0.94]) {
            hlB.push([frontSurf(sx * txH, uGrBotY(txH) + 0.004, 0.018), frontSurf(sx * txH, uGrTopY(txH) - 0.002, 0.018)]);
            hlG.push([frontSurf(sx * txH, uGrBotY(txH) + 0.004, 0.029), frontSurf(sx * txH, uGrTopY(txH) - 0.002, 0.029)]);
          }
          chassis.add(this._buildSmoothLoft(hlB, matDarkChrome, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlG, matHeadGlass, sx < 0, 1.0, false));

          const pHL = frontSurf(sx * 0.81, 0.630, 0.023);
          const halo = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.0065, 8, 22, Math.PI * 1.48), matHaloWhite);
          halo.position.set(pHL[0], pHL[1], pHL[2]);
          halo.rotation.z = Math.PI * 0.76;
          halo.rotation.y = sx * 0.24;
          chassis.add(halo);

          const proj = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 8), sideLensMat);
          proj.scale.set(1, 0.90, 0.42);
          proj.position.set(pHL[0], pHL[1], pHL[2] + 0.003);
          chassis.add(proj);

          const pTurn = frontSurf(sx * 0.66, 0.625, 0.022);
          const turnBlk = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.068, 0.010), matAmberMarker);
          turnBlk.position.set(pTurn[0], pTurn[1], pTurn[2]);
          turnBlk.rotation.y = sx * 0.16;
          chassis.add(turnBlk);

          const pFog = frontSurf(sx * 0.77, 0.285, 0.017);
          const fogPocket = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.050, 0.028, 18), matJetBlack);
          fogPocket.rotation.x = Math.PI / 2; fogPocket.rotation.z = sx * -0.24;
          fogPocket.position.set(pFog[0], pFog[1], pFog[2]); chassis.add(fogPocket);
          const fogRing = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.005, 8, 16), matDarkChrome);
          fogRing.position.set(pFog[0], pFog[1], pFog[2] + 0.012); fogRing.rotation.y = sx * 0.24; chassis.add(fogRing);
          const fogBulb = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 8), matFogLens);
          fogBulb.scale.set(1, 1, 0.40);
          fogBulb.position.set(pFog[0], pFog[1], pFog[2] + 0.009); chassis.add(fogBulb);

          // Flush-Mounted Front Amber & Rear Red Side Markers
          const fMark = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.024, 0.125), matAmberMarker);
          fMark.position.set(sx * (cSideX(1.98, 0.48) - 0.002), 0.455, 1.98);
          fMark.rotation.y = sx * -0.10;
          chassis.add(fMark);

          const rMark = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.024, 0.125), matRedMarker);
          rMark.position.set(sx * (cSideX(-1.98, 0.48) - 0.002), 0.475, -1.98);
          rMark.rotation.y = sx * 0.08;
          chassis.add(rMark);
        }
      }

      // ----------------------------------------------------------------------
      // 3. OPENING LONG MUSCLE HOOD + ZERO-CLIP TWIN RALLY STRIPES ON `hoodPivot`
      // ----------------------------------------------------------------------
      hoodPivot.position.set(0, 0.905, 0.78);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.28, 0.60, 0.94, 1.26, 1.52];
        const nHX = 16;

        const evalHoodPt = (tx, hi, yPad = 0) => {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi];
          const uZ = lzB / 1.52;
          const noseArc = sstep(0.50, 1.0, uZ);
          const lz = isF
            ? (cFrontZ(tx, 1.0) - 0.044 - 0.78)
            : (lzB - 0.085 * Math.abs(tx) * noseArc);
          const wz = 0.78 + lz;
          const hw = isF
            ? ((cFrontCornerX - 0.036) * 0.97)
            : (cTopInX(Math.min(2.30, wz)) + 0.048);
          const px = tx * hw;
          const cowlDome = 0.032 * Math.sin(uZ * Math.PI * 0.92) * sstep(0.46, 0.26, Math.abs(tx));
          const yT = isF
            ? (0.757 - 0.012 * (tx * tx) - 0.905 + 0.004)
            : (cBeltY(Math.min(2.30, wz)) - 0.905 + 0.020 * (1 - tx * tx) + cowlDome);
          return [px, yT + yPad, lz];
        };

        for (let hi = 0; hi < hZ.length; hi++) {
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const p = evalHoodPt(tx, hi, 0);
            tR.push(p);
            bR.push([p[0] * 0.985, p[1] - 0.022, p[2]]);
          }
          hoodTop.push(tR);
          hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));

        // Twin Matte-Black Camaro Rally Stripes — sampled cleanly over the cowl dome!
        for (const sx of [-1, 1]) {
          const stR = [];
          const txSamples = [0.06, 0.13, 0.20, 0.27, 0.33];
          for (let hi = 0; hi < hZ.length - 1; hi++) {
            const row = [];
            for (const tAbs of txSamples) {
              row.push(evalHoodPt(sx * tAbs, hi, 0.006));
            }
            stR.push(row);
          }
          hoodPivot.add(this._buildSmoothLoft(stR, matRallyStripe, sx < 0, 1.0, false));
        }
      }

      // ----------------------------------------------------------------------
      // 3B. 6.2L LS3 V8 ENGINE BAY + FULL RWD X-RAY DRIVETRAIN
      // ----------------------------------------------------------------------
      {
        const engGrp = new THREE.Group();
        engGrp.position.set(0, 0.56, 1.44);

        const v8Blk = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.38, 0.62), matAlum);
        engGrp.add(v8Blk);
        for (const sx of [-1, 1]) {
          const head = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.58), matRedV8);
          head.position.set(sx * 0.24, 0.16, 0); head.rotation.z = sx * -0.45; engGrp.add(head);
        }
        const intake = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.54), matMatteBlk);
        intake.position.set(0, 0.22, 0); engGrp.add(intake);
        const rad = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.34, 0.05), matAlum);
        rad.position.set(0, -0.02, 0.62); engGrp.add(rad);
        const brace = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.024, 0.036), matRedV8);
        brace.position.set(0, 0.24, -0.04); engGrp.add(brace);
        chassis.add(engGrp);

        const driveShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.20, 10), matSteel);
        driveShaft.rotation.x = Math.PI / 2; driveShaft.position.set(0, 0.34, -0.18); chassis.add(driveShaft);
        const rearDiff = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), matSteel);
        rearDiff.position.set(0, 0.34, -1.366); chassis.add(rearDiff);
        for (const sx of [-1, 1]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.085, 3.92), matSteel);
          rail.position.set(sx * 0.45, 0.22, 0.04); chassis.add(rail);
          const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 3.40, 8), matAlum);
          pipe.rotation.x = Math.PI / 2; pipe.position.set(sx * 0.18, 0.21, -0.35); chassis.add(pipe);
          const muff = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.42), matAlum);
          muff.position.set(sx * 0.54, 0.25, -2.02); chassis.add(muff);
        }
      }

      // ----------------------------------------------------------------------
      // 4. LOW-SLUNG GUN-SLIT 2-DOOR CAMARO COUPE GREENHOUSE + B-PILLAR
      // ----------------------------------------------------------------------
      const cRoofY = (z) => {
        const u = clamp01((0.18 - z) / 1.38);
        return 1.326 + 0.028 * Math.sin(u * Math.PI) - 0.016 * u;
      };
      const cRoofW = (z) => {
        const u = clamp01((0.18 - z) / 1.38);
        return 0.635 - 0.038 * Math.pow(u, 1.25);
      };

      {
        const nRX = 14;
        const wsRings = [], roofRings = [], headRings = [], rwRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 0.82 + (0.18 - 0.82) * v;
          const yW = 0.902 + (1.326 - 0.902) * Math.pow(v, 0.90);
          const hwW = 0.785 + (0.635 - 0.785) * v;
          const rW = [], rR = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.022 * (1 - tx * tx), zW + 0.068 * (1 - 0.22 * v) * (1 - tx * tx)]);

            const zTopR = -1.20 - 0.040 * (1 - tx * tx);
            const yTopR = cRoofY(-1.20) + 0.020 * (1 - tx * tx);
            const xTopR = tx * cRoofW(-1.20);
            const zBotR = -1.86 - 0.022 * (1 - tx * tx);
            const yBotR = 0.975;
            const xBotR = tx * 0.710;
            rR.push([xTopR + (xBotR - xTopR) * v, yTopR + (yBotR - yTopR) * v, zTopR + (zBotR - zTopR) * v]);
          }
          wsRings.push(rW);
          rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matCoupeGlass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, matCoupeGlass, true, 1.0, false));

        const rZ = [0.18, -0.08, -0.38, -0.68, -0.96, -1.20];
        for (let ri = 0; ri < rZ.length; ri++) {
          const zB = rZ[ri], uR = ri / (rZ.length - 1), hw = cRoofW(zB), yE = cRoofY(zB);
          const fB = 0.052 * Math.pow(1 - uR, 2.2), rB = -0.040 * Math.pow(uR, 2.2);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX, d = 0.022 * (1 - tx * tx);
            rT.push([tx * hw, yE + d, zB + (fB + rB) * (1 - tx * tx)]);
            rH.push([tx * (hw - 0.016), yE + d - 0.022, zB + (fB + rB) * (1 - tx * tx)]);
          }
          roofRings.push(rT);
          headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        // Cowl + Windshield Wipers
        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.036, 0.14), matMatteBlk);
        cowl.position.set(0, 0.905, 0.82); chassis.add(cowl);
        for (const wx of [-0.28, 0.24]) {
          const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.012, 0.016), matJetBlack);
          wiper.position.set(wx, 0.930, 0.82); wiper.rotation.y = 0.12; chassis.add(wiper);
        }

        // Shark-Fin Roof Antenna
        const finBase = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.078, 4), matJetBlack);
        finBase.scale.set(0.55, 1.0, 1.85);
        finBase.rotation.x = -0.46;
        finBase.position.set(0, cRoofY(-1.08) + 0.042, -1.08);
        chassis.add(finBase);

        // Opaque Rear Parcel Shelf & Trunk Bulkhead (prevents see-through under rear glass!)
        const parcelShelf = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.045, 0.98), matInteriorDk);
        parcelShelf.position.set(0, 0.935, -1.42);
        chassis.add(parcelShelf);
        const rearBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.58, 0.06), matInteriorDk);
        rearBulkhead.position.set(0, 0.65, -0.96);
        chassis.add(rearBulkhead);

        for (const sx of [-1, 1]) {
          // Rolled Black Inner Wheel-Arch Return Liners
          for (const [az, rA] of [[1.486, 0.375], [-1.366, 0.385]]) {
            const aR = [];
            for (let ai = 0; ai <= 16; ai++) {
              const ang = Math.PI * (1 - ai / 16);
              const pz = az + Math.cos(ang) * rA, py = 0.355 + Math.sin(ang) * rA;
              const xO = cHW(pz) - 0.010;
              aR.push([[sx * xO, py, pz], [sx * (xO - 0.11), py - 0.012, pz]]);
            }
            chassis.add(this._buildSmoothLoft(aR, matMatteBlk, sx < 0, 1.0, false));
          }

          // Subtle Lower Rocker Side Skirt
          const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.042, 2.02), matMatteBlk);
          skirt.position.set(sx * 0.865, 0.155, 0.06);
          chassis.add(skirt);

          // Sculpted 3 Recessed Diagonal Camaro Fender Gills
          for (let g = 0; g < 3; g++) {
            const gz = -0.81 - g * 0.058;
            const gx = cSideX(gz, 0.46);
            const gillSlot = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.23, 0.020), matJetBlack);
            gillSlot.position.set(sx * (gx + 0.002), 0.48, gz);
            gillSlot.rotation.x = 0.24;
            chassis.add(gillSlot);
            const gillRidge = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.22, 0.012), matPaint);
            gillRidge.position.set(sx * (gx + 0.006), 0.48, gz + 0.014);
            gillRidge.rotation.x = 0.24;
            chassis.add(gillRidge);
          }

          // Swept Body-Colored A-Pillar
          const aPil = [];
          for (let k = 0; k <= 5; k++) {
            const v = k / 5;
            const z = 0.82 + (0.18 - 0.82) * v;
            const y = 0.902 + (1.326 - 0.902) * Math.pow(v, 0.90);
            const hw = 0.785 + (0.635 - 0.785) * v;
            aPil.push([
              [sx * (hw - 0.036), y + 0.008, z + 0.012],
              [sx * (hw + 0.008), y + 0.004, z],
              [sx * (hw + 0.004), y - 0.010, z - 0.052]
            ]);
          }
          chassis.add(this._buildSmoothLoft(aPil, matPaintDS, sx > 0, 1.0, true));

          // Gloss-Black B-Pillar
          const bPil = [
            [[sx * 0.802, 0.930, -0.46], [sx * 0.802, 0.936, -0.56]],
            [[sx * (cRoofW(-0.38) + 0.008), cRoofY(-0.38) - 0.010, -0.38], [sx * (cRoofW(-0.48) + 0.008), cRoofY(-0.48) - 0.010, -0.48]]
          ];
          chassis.add(this._buildSmoothLoft(bPil, matJetBlack, sx > 0, 1.0, false));

          // Roof Cantrail
          const cantR = [];
          for (const z of [0.18, -0.08, -0.38, -0.68, -0.96, -1.20]) {
            const hw = cRoofW(z), yE = cRoofY(z);
            cantR.push([
              [sx * (hw - 0.014), yE + 0.006, z],
              [sx * (hw + 0.014), yE - 0.004, z],
              [sx * (hw + 0.022), yE - 0.042, z]
            ]);
          }
          chassis.add(this._buildSmoothLoft(cantR, matPaintDS, sx > 0, 1.0, true));

          // Thick Muscular Camaro C-Pillar Fastback Sail
          const cOut = [];
          for (let ci = 0; ci <= 6; ci++) {
            const u = ci / 6;
            const yC = cRoofY(-1.20) + (0.975 - cRoofY(-1.20)) * u;
            const zF = -0.84 + (-1.18 - (-0.84)) * u;
            const zB = -1.20 + (-1.86 - (-1.20)) * u;
            const xO = cRoofW(-1.20) + (0.815 - cRoofW(-1.20)) * u;
            const xI = (cRoofW(-1.20) - 0.02) + (0.710 - (cRoofW(-1.20) - 0.02)) * u;
            cOut.push([
              [sx * xO, yC, zF],
              [sx * (xO + 0.010), yC, (zF + zB) * 0.5],
              [sx * (xO + 0.004), yC, zB],
              [sx * xI, yC, zB - 0.014]
            ]);
          }
          chassis.add(this._buildSmoothLoft(cOut, matPaintDS, sx < 0, 1.0, true));

          // Low Gun-Slit 2-Door Coupe Side Glass + Black Lower Window Trim Strip
          const sideG = [
            [[sx * 0.785, 0.905,  0.76], [sx * cRoofW(0.14),  cRoofY(0.14)  - 0.012,  0.14]],
            [[sx * 0.798, 0.932, -0.50], [sx * cRoofW(-0.42), cRoofY(-0.42) - 0.012, -0.42]],
            [[sx * 0.805, 0.968, -1.16], [sx * cRoofW(-0.84), cRoofY(-0.84) - 0.012, -0.84]]
          ];
          chassis.add(this._buildSmoothLoft(sideG, matCoupeGlass, sx < 0, 1.0, false));

          const trimB = [
            [[sx * 0.790, 0.900, 0.76],  [sx * 0.790, 0.916, 0.76]],
            [[sx * 0.802, 0.926, -0.50], [sx * 0.802, 0.942, -0.50]],
            [[sx * 0.809, 0.962, -1.16], [sx * 0.809, 0.978, -1.16]]
          ];
          chassis.add(this._buildSmoothLoft(trimB, matJetBlack, sx < 0, 1.0, false));

          // Door-Mounted Aero Wing Mirror + Flush Door Handle + Door Shutlines
          const mStalk = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.026, 0.052), matJetBlack);
          mStalk.position.set(sx * 0.835, 0.945, 0.52); mStalk.rotation.z = sx * 0.16; chassis.add(mStalk);
          const mCap = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), matPaint);
          mCap.scale.set(1.42, 0.64, 0.90); mCap.position.set(sx * 0.915, 0.968, 0.50); chassis.add(mCap);

          const hBody = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.026, 0.145), matPaint);
          hBody.position.set(sx * (cSideX(-0.34, 0.80) + 0.010), 0.825, -0.34); chassis.add(hBody);

          for (const sz of [0.76, -0.58]) {
            const yb = cBotY(sz), yt = cBeltY(sz);
            const sR = [];
            for (let si = 0; si <= 6; si++) {
              const u = 0.06 + 0.88 * (si / 6);
              sR.push([
                [sx * (cSideX(sz, u) + 0.003), yb + (yt - yb) * u, sz - 0.003],
                [sx * (cSideX(sz, u) + 0.003), yb + (yt - yb) * u, sz + 0.003]
              ]);
            }
            chassis.add(this._buildSmoothLoft(sR, matShutline, sx < 0, 1.0, false));
          }

          const dc = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.68, 1.66), matInteriorDk);
          dc.position.set(sx * 0.78, 0.56, -0.04); chassis.add(dc);
        }
      }

      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.68, 0.08), matInteriorDk);
      fw.position.set(0, 0.56, 0.78); chassis.add(fw);
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.065, 4.08), matMatteBlk);
      floorSpine.position.set(0, 0.17, 0.02); chassis.add(floorSpine);

      // ----------------------------------------------------------------------
      // 5. MENACING 5TH-GEN CAMARO SS REAR END (ZERO-CLIP DIFFUSER & STRIPES!)
      // ----------------------------------------------------------------------
      {
        const nRX = 18;
        const evalDeckPt = (tx, v, yPad = 0) => {
          const zStart = -1.86 - 0.022 * (1 - tx * tx);
          const zEnd   = cRearZ(tx, 1.0) + 0.038;
          const zCur   = zStart + (zEnd - zStart) * v;
          const hwStart = cTopInX(-1.86) + 0.046;
          const hwEnd   = (cRearCornerX - 0.036) * 0.98;
          const hw      = hwStart + (hwEnd - hwStart) * v;
          const yStart  = 0.975 + 0.008 * (1 - tx * tx);
          const yEnd    = (0.952 - 0.008 * (tx * tx)) + 0.006 * (1 - tx * tx);
          return [tx * hw, yStart + (yEnd - yStart) * v + yPad, zCur];
        };

        const deckRings = [];
        for (let di = 0; di <= 5; di++) {
          const v = di / 5;
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            ring.push(evalDeckPt(tx, v, 0));
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // Twin Matte-Black Trunk Rally Stripes — exact curved deck sampling!
        for (const sx of [-1, 1]) {
          const tSt = [];
          const txSamples = [0.06, 0.14, 0.22, 0.30];
          for (let di = 0; di <= 5; di++) {
            const v = di / 5;
            const row = [];
            for (const tAbs of txSamples) {
              row.push(evalDeckPt(sx * tAbs, v, 0.006));
            }
            tSt.push(row);
          }
          chassis.add(this._buildSmoothLoft(tSt, matRallyStripe, sx > 0, 1.0, false));
        }

        // Sleek Low-Profile Factory Camaro SS Pedestal Lip Spoiler
        const wingR = [];
        for (let j = 0; j <= 16; j++) {
          const tx = -1 + (2 * j) / 16;
          const xW = tx * 0.76;
          const zW = -2.33 + 0.042 * (tx * tx);
          const yW = 0.996 + 0.008 * (1 - tx * tx) - 0.006 * Math.pow(Math.abs(tx), 3);
          wingR.push([
            [xW, yW,         zW + 0.06],
            [xW, yW + 0.018, zW - 0.075],
            [xW, yW - 0.006, zW - 0.075],
            [xW, yW - 0.010, zW + 0.06]
          ]);
        }
        chassis.add(this._buildSmoothLoft(wingR, matPaint, false, 1.0, true));
        for (const sx of [-1, 1]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.045, 0.095), matPaint);
          post.position.set(sx * 0.44, 0.975, -2.32); chassis.add(post);
        }

        // Trunk-Lip 3rd Brake Light + Copyright-Safe Bowline Crimson Hex-Shield Emblem
        const p3rd = rearSurf(0, 0.930, 0.016);
        const thirdBrake = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.010), matRubyCore);
        thirdBrake.position.set(0, p3rd[1], p3rd[2]); chassis.add(thirdBrake);

        const pRBow = rearSurf(0, 0.835, 0.022);
        const rearEmblem = buildBowlineEmblem(0.72);
        rearEmblem.rotation.y = Math.PI;
        rearEmblem.position.set(0, pRBow[1], pRBow[2]);
        chassis.add(rearEmblem);

        // Sculpted Rear Bumper Horizontal Crease + Recessed License Plate Pocket
        const creaseR = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -0.92 + (1.84 * j) / 14;
          creaseR.push([rearSurf(tx, 0.728, 0.016), rearSurf(tx, 0.738, 0.018)]);
        }
        chassis.add(this._buildSmoothLoft(creaseR, matShutline, true, 1.0, false));

        const pPlate = rearSurf(0, 0.565, 0.014);
        const pAlc = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.165, 0.018), matJetBlack);
        pAlc.position.set(0, pPlate[1], pPlate[2]); chassis.add(pAlc);

        // CLEAN, ZERO-CLIP AGGRESSIVE MATTE-BLACK REAR DIFFUSER (3-row curved valence!)
        const diffR = [];
        for (let j = 0; j <= 16; j++) {
          const tx = -0.88 + (1.76 * j) / 16;
          const arch = 0.022 * (1 - tx * tx);
          const yTop = 0.425 + arch;
          const yMid = 0.318 + arch * 0.5;
          diffR.push([
            rearSurf(tx * 1.02, 0.213, 0.020),
            rearSurf(tx * 0.99, yMid,  0.020),
            rearSurf(tx * 0.96, yTop,  0.018)
          ]);
        }
        chassis.add(this._buildSmoothLoft(diffR, matMatteBlk, true, 1.0, false));

        // Crisp Gloss-Black Diffuser Top Accent Lip
        const diffLip = [];
        for (let j = 0; j <= 16; j++) {
          const tx = -0.88 + (1.76 * j) / 16;
          const yTop = 0.425 + 0.022 * (1 - tx * tx);
          diffLip.push([
            rearSurf(tx * 0.96, yTop - 0.014, 0.024),
            rearSurf(tx * 0.96, yTop + 0.004, 0.022)
          ]);
        }
        chassis.add(this._buildSmoothLoft(diffLip, matJetBlack, true, 1.0, false));

        // Sleek Vertical Rear Diffuser Aero Strakes seated cleanly on the black valence
        for (const fx of [-0.30, -0.10, 0.10, 0.30]) {
          const pFin = rearSurf(fx, 0.305, 0.026);
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.165, 0.032), matJetBlack);
          fin.position.set(pFin[0], pFin[1], pFin[2]);
          chassis.add(fin);
        }

        // ICONIC 5TH-GEN CAMARO QUAD-POD DEEP-BEZEL TAILLIGHTS
        const makeCamaroPod = (w, h, r, depth, mat, zOff) => {
          const sh = new THREE.Shape();
          const hw = w * 0.5, hh = h * 0.5;
          sh.moveTo(-hw + r, -hh);
          sh.lineTo( hw - r, -hh);
          sh.quadraticCurveTo( hw, -hh,  hw, -hh + r);
          sh.lineTo( hw,  hh - r);
          sh.quadraticCurveTo( hw,  hh,  hw - r,  hh);
          sh.lineTo(-hw + r,  hh);
          sh.quadraticCurveTo(-hw,  hh, -hw,  hh - r);
          sh.lineTo(-hw, -hh + r);
          sh.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
          const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.010, bevelSize: 0.006, bevelSegments: 2 });
          g.translate(0, 0, -depth * 0.5 + zOff);
          return new THREE.Mesh(g, mat);
        };

        for (const sx of [-1, 1]) {
          const sideTailMat = (sx < 0) ? matTaillightL : matTaillightR;
          for (const [txP, wP, rotY] of [[0.78, 0.175, -0.22], [0.51, 0.170, -0.10]]) {
            const pPod = rearSurf(sx * txP, 0.835, 0.020);
            const podG = new THREE.Group();
            podG.position.set(pPod[0], pPod[1], pPod[2]);
            podG.rotation.y = sx * rotY;
            podG.add(makeCamaroPod(wP + 0.024, 0.128, 0.018, 0.030, matDarkChrome,   0.005));
            podG.add(makeCamaroPod(wP + 0.010, 0.114, 0.015, 0.028, matBrightChrome, 0.001));
            podG.add(makeCamaroPod(wP - 0.002, 0.100, 0.012, 0.028, sideTailMat,    -0.004));
            podG.add(makeCamaroPod(wP * 0.62,  0.056, 0.008, 0.026, matRubyCore,    -0.008));
            chassis.add(podG);
          }

          // Recessed Reverse Lamps + Dual Chrome Exhaust Tips framed inside Diffuser
          const pRev = rearSurf(sx * 0.56, 0.565, 0.016);
          const revHousing = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.040, 0.014), matJetBlack);
          revHousing.position.set(pRev[0], pRev[1], pRev[2]); chassis.add(revHousing);
          const revLamp = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.026, 0.016), matReverse);
          revLamp.position.set(pRev[0], pRev[1], pRev[2] - 0.002); chassis.add(revLamp);

          const pEx = rearSurf(sx * 0.66, 0.305, 0.022);
          const exBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.04, 16), matJetBlack);
          exBezel.rotation.x = Math.PI * 0.5; exBezel.position.set(pEx[0], pEx[1], pEx[2] + 0.010); chassis.add(exBezel);
          const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.060, 0.16, 16), matBrightChrome);
          tip.rotation.x = Math.PI * 0.5; tip.position.set(pEx[0], pEx[1], pEx[2] + 0.025); chassis.add(tip);
          const tipIn = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.166, 14), matJetBlack);
          tipIn.rotation.x = Math.PI * 0.5; tipIn.position.set(pEx[0], pEx[1], pEx[2] + 0.021); chassis.add(tipIn);
        }
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
    }

    Object.assign(ctx, {
      cockpit,
      btrTurretPivot, btrGunGroup, btrMuzzleFlash, btrMuzzleTip,
      tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash,
      trackSys, tankDriverHoodMesh, tankUpgVisuals, tankXrayAnim,
      gradTurretPivot, gradPodPitch, gradFlashMesh,
      shilkaTurretPivot, shilkaGunPitch, shilkaBarrels, shilkaRadarDish, shilkaFlashes, shilkaXrayAnim,
      p140SturmGroup, p140ApsFlash, p140XrayAnim, p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip,
      matMainBarrelHot, matAutoBarrelHot,
      plateText, hlY, hlZ, hlSpread, roundHL
    });
  });

  if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
    KK.CockpitBuilder.registerConfig("corsair_ss", {
      arch: "sport", style: "jdm_sports", rhd: false,
      beltY: 0.90, roofY: 1.35, seatZ: -0.18, yFloor: 0.36, cabW: 1.48,
      windZ: 0.64, windY: 1.12, windTilt: -0.86, dashDrop: 0.06, dashBack: 0.05
    });
  }
})();
