// Auto-modularized vehicle builder: rangerover (Groundover Monarch L405 V8 Autobiography)
KK.VehicleBuilder.registerCar("rangerover", function(ctx) {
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
      // GROUNDOVER MONARCH L405 V8 AUTOBIOGRAPHY — 100% WATERTIGHT 1:1 REMODEL!
      // Length: 4,999 mm | Width: 1,984 mm | Height: 1,835 mm | Wheelbase: 2,922 mm
      // Track: 1,690 / 1,683 mm | Tires: 275/45 R21 on Silver Multi-Spoke Alloys
      // ======================================================================
      plateText = "MONARCH"; roundHL = false; hlY = 0.84; hlZ = 2.40; hlSpread = 0.72;
      const w = spec.bodyWidth; // 1.984 m exact

      matPaint.roughness = 0.13;
      matPaint.metalness = 0.34;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matAtlasSilver = new THREE.MeshStandardMaterial({
        color: 0xdce3ec, emissive: 0x343d48, emissiveIntensity: 0.30,
        roughness: 0.22, metalness: 0.52
      });
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xf0f6fc, emissive: 0x3c4654, emissiveIntensity: 0.34,
        roughness: 0.14, metalness: 0.54
      });
      const matGlossBlack = new THREE.MeshStandardMaterial({ color: 0x0b0e13, roughness: 0.12, metalness: 0.48 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x161a20, roughness: 0.86, metalness: 0.10 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matLeatherIv  = new THREE.MeshStandardMaterial({ color: 0xc2b8a6, roughness: 0.72, metalness: 0.06 });
      const matShutline   = new THREE.MeshBasicMaterial({ color: 0x0f1218 });
      const matDrlWhite   = new THREE.MeshBasicMaterial({ color: 0xf8fcff });
      const matRedHalo    = new THREE.MeshBasicMaterial({ color: 0xf01824 });
      const matSmokedLens = new THREE.MeshStandardMaterial({ color: 0x141820, roughness: 0.14, metalness: 0.62 });
      const matHeadGlass  = new THREE.MeshStandardMaterial({
        color: 0xdcf0ff, roughness: 0.05, metalness: 0.32,
        transparent: true, opacity: 0.26, depthWrite: false
      });
      const matFloatingGlass = new THREE.MeshStandardMaterial({
        color: 0x183850, emissive: 0x040f18, emissiveIntensity: 0.18,
        roughness: 0.05, metalness: 0.68,
        transparent: true, opacity: 0.48, depthWrite: false, side: THREE.DoubleSide
      });
      const matPrivacyGlass = new THREE.MeshStandardMaterial({
        color: 0x0d1b28, emissive: 0x02080f, emissiveIntensity: 0.15,
        roughness: 0.04, metalness: 0.74,
        transparent: true, opacity: 0.68, depthWrite: false, side: THREE.DoubleSide
      });

      const grCv = document.createElement("canvas");
      grCv.width = 512; grCv.height = 192;
      const gCtx = grCv.getContext("2d");
      gCtx.fillStyle = "#0e1117"; gCtx.fillRect(0, 0, 512, 192);
      gCtx.strokeStyle = "#d8e0ea"; gCtx.lineWidth = 7;
      for (let row = 0; row < 6; row++) {
        const cy = 18 + row * 31;
        const off = (row % 2) * 26;
        for (let col = -1; col < 12; col++) {
          const cx = col * 52 + off;
          gCtx.beginPath();
          gCtx.moveTo(cx + 8, cy - 11); gCtx.lineTo(cx + 38, cy - 11);
          gCtx.lineTo(cx + 46, cy); gCtx.lineTo(cx + 38, cy + 11);
          gCtx.lineTo(cx + 8, cy + 11); gCtx.lineTo(cx, cy);
          gCtx.closePath();
          gCtx.stroke();
        }
      }
      const matL405Grille = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(grCv), emissive: 0x202630, emissiveIntensity: 0.24,
        roughness: 0.24, metalness: 0.46
      });

      const makeSpacedBadgeMat = (text, colorHex, bgHex = null) => {
        const cv = document.createElement("canvas");
        cv.width = 512; cv.height = 64;
        const ctx = cv.getContext("2d");
        if (bgHex) { ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 512, 64); }
        else ctx.clearRect(0, 0, 512, 64);
        ctx.fillStyle = colorHex;
        ctx.font = "800 32px sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(text, 256, 34);
        const tex = new THREE.CanvasTexture(cv);
        tex.anisotropy = 4;
        return new THREE.MeshStandardMaterial({
          map: tex, transparent: !bgHex, alphaTest: bgHex ? 0 : 0.12,
          emissive: bgHex ? 0x12161c : 0x38424e, emissiveIntensity: 0.28,
          roughness: 0.18, metalness: 0.48, depthWrite: !!bgHex,
          polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
        });
      };
      const matHoodLetters = makeSpacedBadgeMat("M  O  N  A  R  C  H", "#e6edf5");
      const matRearFinisher = makeSpacedBadgeMat("M  O  N  A  R  C  H", "#e8eff7", "#0b0e13");

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matAtlasSilver, matBrightChrome, matL405Grille, matRearFinisher,
        matGlossBlack, matMatteBlk, matSmokedLens, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const rHWBase = (z) => {
        let hw = 0.968;
        hw -= 0.008 * Math.exp(-Math.pow((z - 0.05) / 0.72, 2));
        if (z > 1.96) hw -= 0.135 * Math.pow(clamp01((z - 1.96) / 0.42), 2.0);
        if (z < -1.96) hw -= 0.115 * Math.pow(clamp01((-1.96 - z) / 0.40), 1.95);
        return hw;
      };
      const rArchBump = (z, y) => {
        let b = 0;
        for (const az of [1.545, -1.377]) {
          const r = Math.hypot(z - az, y - 0.335);
          if (r > 0.450 && r < 0.580 && y > 0.22) {
            const v = 0.024 * sstep(0.454, 0.480, r) * (1.0 - sstep(0.525, 0.575, r));
            if (v > b) b = v;
          }
        }
        return b;
      };
      const rBeltY = (z) => {
        if (z >= 0.94) {
          const u = clamp01((z - 0.94) / (2.38 - 0.94));
          return 1.045 - 0.082 * Math.pow(u, 1.38);
        }
        return 1.045 + 0.052 * sstep(0.94, -2.36, z);
      };
      const rBotY = (z) => {
        let y = 0.215;
        if (z > 2.06) y += 0.025 * sstep(2.06, 2.38, z);
        else if (z < -1.96) y += 0.068 * sstep(-1.96, -2.36, z);
        for (const az of [1.545, -1.377]) {
          const d = Math.abs(z - az);
          if (d < 0.458) y = Math.max(y, 0.335 + Math.sqrt(Math.max(0, 0.458 * 0.458 - d * d)));
        }
        return y;
      };
      const rTopInX = (z) => (z > 0.94 ? (0.82 - 0.07 * clamp01((z - 0.94) / 1.44)) : 0.840);
      const rHoodY = (px, lz) => {
        const wz = 0.94 + lz;
        const uZ = clamp01(lz / 1.54);
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, rTopInX(Math.min(2.38, wz)) + 0.02)));
        const noseBlend = sstep(0.72, 1.0, uZ);
        const channel = -0.008 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow((Math.abs(tx) - 0.64) / 0.09, 2));
        return (rBeltY(Math.min(2.38, wz)) - 1.045) + 0.020 * (1 - tx * tx) * (1 - 0.30 * noseBlend) + channel - 0.012 * Math.pow(noseBlend, 1.5);
      };

      const rFrontCornerX = rHWBase(2.38);
      const rFrontZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const rake = (u < 0.34)
          ? (-0.048 * Math.pow(1 - u / 0.34, 1.5))
          : (-0.072 * Math.pow((u - 0.34) / 0.66, 1.25));
        const tipZ = 2.499 + rake * cFade;
        return tipZ - (tipZ - 2.380) * (tx * tx);
      };
      const rRearCornerX = rHWBase(-2.36);
      const rRearZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        let stepOut = 0;
        if (u < 0.18) stepOut = -0.055 * (1 - u / 0.18);
        else if (u < 0.34) stepOut = 0.022 * Math.sin(((u - 0.18) / 0.16) * Math.PI * 0.5);
        else if (u < 0.42) stepOut = 0.022 - 0.044 * ((u - 0.34) / 0.08);
        else stepOut = -0.022 + 0.010 * ((u - 0.42) / 0.58);
        const tipZ = -2.478 - stepOut * cFade;
        return tipZ - (tipZ - (-2.360)) * (tx * tx);
      };
      const rSideX = (z, u) => {
        const hw = rHWBase(z);
        const yb = rBotY(z), yt = rBeltY(z);
        const py = yb + Math.max(0.08, yt - yb) * Math.pow(u, 0.97);
        const inArch = (Math.abs(z - 1.545) < 0.458) || (Math.abs(z + 1.377) < 0.458);
        const endFade = sstep(2.38, 2.22, z) * sstep(-2.36, -2.20, z);
        const tuckBot = inArch ? 0.010 : (0.018 + 0.022 * endFade);
        const bulge   = 0.010 + 0.014 * endFade;
        let xMag = hw - tuckBot * Math.pow(1 - u, 2.0) + bulge * Math.sin(u * Math.PI) - 0.024 * Math.pow(u, 3.0);
        xMag += rArchBump(z, py);
        xMag += 0.008 * Math.exp(-Math.pow((py - 0.93) / 0.045, 2));
        return xMag;
      };

      const zStations = [
        -2.36, -2.20, -2.02, -1.86, -1.845,
        -1.835, -1.795, -1.725, -1.630, -1.510, -1.377, -1.244, -1.124, -1.029, -0.959, -0.919,
        -0.890, -0.54, -0.15, 0.24, 0.62, 0.94, 1.06,
        1.087, 1.125, 1.195, 1.290, 1.410, 1.545, 1.680, 1.800, 1.895, 1.965, 2.003,
        2.03, 2.15, 2.27, 2.38
      ];

      // 1. SINGLE 360° WATERTIGHT SHARED-VERTEX L405 UNIBODY HULL
      {
        const vSteps = 12, nEnd = 16;
        const hullRings = [];
        const pushFrontCol = (tx) => {
          const yBot = 0.240, yTop = 0.964 - 0.006 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * rSideX(2.38, u), yBot + (yTop - yBot) * Math.pow(u, 0.97), rFrontZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (rFrontCornerX - 0.024), z0 = rFrontZ(tx, 1.0);
              ring.push([x0 * (1 - 0.05 * u), yTop + Math.sin(u * Math.PI) * 0.008 - 0.004 * u, z0 - 0.042 * u * (1 - 0.45 * tx * tx)]);
            }
          }
          hullRings.push(ring);
        };
        const pushRearCol = (tx) => {
          const yBot = 0.282, yTop = 1.098;
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * rSideX(-2.36, u), yBot + (yTop - yBot) * Math.pow(u, 0.97), rRearZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (rRearCornerX - 0.024), z0 = rRearZ(tx, 1.0);
              ring.push([x0 * (1 - 0.04 * u), yTop - 0.004 * u, z0 + 0.032 * u]);
            }
          }
          hullRings.push(ring);
        };
        const pushSideCol = (sx, z) => {
          const hw = rHWBase(z), yb = rBotY(z), yt = rBeltY(z), inX = rTopInX(z);
          const spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([sx * rSideX(z, u), yb + spanY * Math.pow(u, 0.97), z]);
            } else {
              const u = (v - 0.84) / 0.16;
              const edgeX = hw - 0.024;
              ring.push([sx * (edgeX + (inX - edgeX) * Math.pow(u, 0.90)), yt + Math.sin(u * Math.PI) * 0.012 - 0.005 * u, z]);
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

      // 2. VERTICAL 3-GILL ATLAS-SILVER FRONT DOOR BLADE, FULL-LENGTH LOWER SPEAR, HANDLES & MIRRORS!
      for (const sx of [-1, 1]) {
        for (const az of [1.545, -1.377]) {
          const aRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1 - ai / 18);
            const pz = az + Math.cos(ang) * 0.458, py = 0.335 + Math.sin(ang) * 0.458;
            const xO = rHWBase(pz) + rArchBump(pz, py + 0.02) - 0.008;
            aRings.push([[sx * xO, py, pz], [sx * (xO - 0.115), py - 0.012, pz]]);
          }
          chassis.add(this._buildSmoothLoft(aRings, matGlossBlack, sx < 0, 1.0, false));
        }

        const gillRings = [];
        for (const gz of [0.68, 0.79, 0.90]) {
          const yb = rBotY(gz), yt = rBeltY(gz), spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= 6; j++) {
            const py = 0.33 + (1.01 - 0.33) * (j / 6);
            const uE = clamp01((py - yb) / spanY);
            ring.push([sx * (rSideX(gz, uE) + 0.010), py, gz]);
          }
          gillRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(gillRings, matAtlasSilver, sx > 0, 1.0, false));
        for (const gz of [0.73, 0.79, 0.85]) {
          const groove = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.56, 0.012), matGlossBlack);
          groove.position.set(sx * (rSideX(gz, 0.62) + 0.013), 0.70, gz); chassis.add(groove);
        }

        for (const [zA, zB, yLo, yHi] of [[-0.88, 0.90, 0.33, 0.385], [-2.30, -1.86, 0.39, 0.445]]) {
          const spR = [];
          for (let k = 0; k <= 6; k++) {
            const z = zA + (zB - zA) * (k / 6);
            const yb = rBotY(z), yt = rBeltY(z), spanY = Math.max(0.08, yt - yb);
            spR.push([
              [sx * (rSideX(z, clamp01((yLo - yb) / spanY)) + 0.011), yLo, z],
              [sx * (rSideX(z, clamp01((yHi - yb) / spanY)) + 0.011), yHi, z]
            ]);
          }
          chassis.add(this._buildSmoothLoft(spR, matAtlasSilver, sx > 0, 1.0, false));
        }

        for (const hz of [0.10, -0.78]) {
          const xD = rSideX(hz, 0.84);
          const hBody = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.032, 0.165), matPaint);
          hBody.position.set(sx * (xD + 0.014), 0.945, hz); chassis.add(hBody);
          const hTop = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.010, 0.160), matBrightChrome);
          hTop.position.set(sx * (xD + 0.015), 0.962, hz); chassis.add(hTop);
        }

        for (const sz of [0.92, -0.06, -0.90]) {
          const yb = rBotY(sz), yt = rBeltY(sz);
          const sR = [];
          for (let si = 0; si <= 6; si++) {
            const u = 0.08 + 0.88 * (si / 6);
            sR.push([[sx * (rSideX(sz, u) + 0.005), yb + (yt - yb) * u, sz - 0.004], [sx * (rSideX(sz, u) + 0.005), yb + (yt - yb) * u, sz + 0.004]]);
          }
          chassis.add(this._buildSmoothLoft(sR, matShutline, sx < 0, 1.0, false));
        }

        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.84, 1.085, 0.64);
        const mArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.036, 0.068), matGlossBlack);
        mArm.position.set(sx * 0.045, -0.008, 0); mArm.rotation.z = sx * 0.18; mGrp.add(mArm);
        const mCap = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 10), matPaint);
        mCap.scale.set(1.38, 0.72, 0.92); mCap.position.set(sx * 0.132, 0.025, -0.01); mGrp.add(mCap);
        const mLed = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.014, 0.018), matDrlWhite);
        mLed.position.set(sx * 0.135, 0.022, 0.072); mLed.rotation.y = sx * -0.15; mGrp.add(mLed);
        chassis.add(mGrp);
      }

      // 3. L405 FRONT FASCIA: ATLAS MESH GRILLE, PIXEL-LED TWIN-LOOP DRLs & 3-BLADE SILVER INTAKES!
      {
        const chinR = [];
        for (let j = 0; j <= 16; j++) {
          const tx = -1 + (2 * j) / 16;
          const xW = tx * (rFrontCornerX * 0.94), zF = rFrontZ(tx, 0.04);
          chinR.push([[xW, 0.245, zF], [xW, 0.205, zF - 0.05], [xW, 0.205, zF - 0.24]]);
        }
        chassis.add(this._buildSmoothLoft(chinR, matGlossBlack, true, 1.0, false));

        const grMeshR = [];
        for (let j = 0; j <= 12; j++) {
          const tx = -0.54 + (1.08 * j) / 12;
          const xTop = tx * rFrontCornerX, xBot = xTop * 0.90;
          grMeshR.push([[xBot, 0.695, rFrontZ(tx * 0.90, 0.64) + 0.012], [xTop, 0.905, rFrontZ(tx, 0.94) + 0.012]]);
        }
        chassis.add(this._buildSmoothLoft(grMeshR, matL405Grille, false, 1.0, false));
        for (const [gy, gh, txM] of [[0.906, 0.018, 0.55], [0.694, 0.020, 0.50]]) {
          const fR = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -txM + (2 * txM * j) / 10;
            const zS = rFrontZ(tx, clamp01((gy - 0.24) / 0.72)) + 0.016;
            fR.push([[tx * rFrontCornerX, gy - gh * 0.5, zS], [tx * rFrontCornerX, gy + gh * 0.5, zS]]);
          }
          chassis.add(this._buildSmoothLoft(fR, matBrightChrome, false, 1.0, false));
        }
        for (const sx of [-1, 1]) {
          const gSide = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.225, 0.028), matBrightChrome);
          gSide.position.set(sx * 0.445, 0.800, rFrontZ(sx * 0.53, 0.79) + 0.016);
          gSide.rotation.z = sx * -0.14; chassis.add(gSide);
        }

        const loCenter = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -0.92 + (1.84 * j) / 14;
          const xW = tx * rFrontCornerX;
          loCenter.push([[xW, 0.295, rFrontZ(tx, 0.10) + 0.008], [xW, 0.365, rFrontZ(tx, 0.20) + 0.008]]);
        }
        chassis.add(this._buildSmoothLoft(loCenter, matGlossBlack, false, 1.0, false));
        const chinBar = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -0.88 + (1.76 * j) / 14;
          const zB = rFrontZ(tx, 0.14) + 0.016;
          chinBar.push([[tx * rFrontCornerX, 0.308, zB], [tx * rFrontCornerX, 0.324, zB]]);
        }
        chassis.add(this._buildSmoothLoft(chinBar, matBrightChrome, false, 1.0, false));

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          const txI = sx * 0.74;
          const zI = rFrontZ(txI, 0.36) + 0.012;
          const inBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.165, 0.028), matGlossBlack);
          inBox.position.set(txI * rFrontCornerX, 0.485, zI); inBox.rotation.y = sx * 0.24; chassis.add(inBox);
          for (const ly of [-0.048, 0.0, 0.048]) {
            const blade = new THREE.Mesh(new THREE.BoxGeometry(0.305, 0.016, 0.032), matAtlasSilver);
            blade.position.set(txI * rFrontCornerX, 0.485 + ly, zI + 0.004); blade.rotation.y = sx * 0.24; chassis.add(blade);
          }

          const hlPts = [
            [0.465, rFrontZ(0.55, 0.80) + 0.012, 0.720, 0.892],
            [0.620, rFrontZ(0.74, 0.80) + 0.014, 0.722, 0.896],
            [0.775, rFrontZ(0.92, 0.80) + 0.014, 0.735, 0.902],
            [0.885, 2.345,                       0.768, 0.914],
            [0.935, 2.180,                       0.822, 0.928],
            [0.958, 2.040,                       0.895, 0.938]
          ];
          const hlBowl = [], hlGlass = [];
          for (let hi = 0; hi < hlPts.length; hi++) {
            const [xm, z, yb, yt] = hlPts[hi];
            const ym = (yb + yt) * 0.5;
            hlBowl.push([[sx * (xm + (hi >= 3 ? 0.004 : 0)), yb, z + (hi <= 2 ? 0.006 : 0)], [sx * (xm + (hi >= 3 ? 0.010 : 0)), ym, z + (hi <= 2 ? 0.010 : 0)], [sx * (xm + (hi >= 3 ? 0.004 : 0)), yt, z - 0.002]]);
            hlGlass.push([[sx * (xm + (hi >= 3 ? 0.008 : 0)), yb, z + (hi <= 2 ? 0.016 : 0.004)], [sx * (xm + (hi >= 3 ? 0.020 : 0.004)), ym, z + (hi <= 2 ? 0.024 : 0.008)], [sx * (xm + (hi >= 3 ? 0.008 : 0)), yt, z + (hi <= 2 ? 0.008 : 0)]]);
          }
          chassis.add(this._buildSmoothLoft(hlBowl, matSmokedLens, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlGlass, matHeadGlass, sx < 0, 1.0, false));

          const drlGrp = new THREE.Group();
          drlGrp.position.set(sx * 0.635, 0.805, rFrontZ(sx * 0.76, 0.80) + 0.024);
          drlGrp.rotation.y = sx * 0.22;
          const drlBot = new THREE.Mesh(new THREE.BoxGeometry(0.285, 0.016, 0.016), matDrlWhite);
          drlBot.position.set(0, -0.056, 0); drlGrp.add(drlBot);
          const drlOut = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.115, 0.016), matDrlWhite);
          drlOut.position.set(sx * 0.135, 0.0, 0); drlGrp.add(drlOut);
          const drlInTop = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.015, 0.016), matDrlWhite);
          drlInTop.position.set(sx * -0.075, 0.008, 0.002); drlGrp.add(drlInTop);
          const drlInSide = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.068, 0.016), matDrlWhite);
          drlInSide.position.set(sx * -0.130, -0.024, 0.002); drlGrp.add(drlInSide);
          const drlInMid = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.068, 0.016), matDrlWhite);
          drlInMid.position.set(sx * -0.020, -0.024, 0.002); drlGrp.add(drlInMid);
          for (const px of [-0.075 * sx, 0.055 * sx]) {
            const prj = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.044, 0.020), sideLensMat);
            prj.position.set(px, 0.028, -0.002); drlGrp.add(prj);
          }
          chassis.add(drlGrp);
        }
      }

      // 4. OPENING CLAMSHELL L405 HOOD ON `hoodPivot` + SPACED "M O N A R C H" NOSE LETTERS!
      hoodPivot.position.set(0, 1.045, 0.94);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.25, 0.54, 0.82, 1.10, 1.32, 1.48];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi];
          const noseArc = sstep(0.55, 1.0, lzB / 1.48);
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (rFrontZ(tx, 1.0) - 0.036 - 0.94) : (lzB - 0.085 * (tx * tx) * noseArc);
            const wz = 0.94 + lz;
            const hw = isF ? ((rFrontCornerX - 0.024) * 0.96) : (rTopInX(Math.min(2.38, wz)) + 0.042);
            const px = tx * hw;
            const yT = isF ? (0.964 - 0.006 * (tx * tx) - 1.045 + 0.003) : rHoodY(px, lz);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.024, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));

        const hBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.095), matHoodLetters);
        hBadge.rotation.x = -Math.PI / 2 + 0.22;
        hBadge.position.set(0, rHoodY(0, 1.38) + 0.012, 1.38);
        hBadge.renderOrder = 4;
        hoodPivot.add(hBadge);
      }

      // 5. ICONIC L405 "FLOATING ROOF" GREENHOUSE + GLOSS-BLACK PILLARS + IVORY CABIN!
      const rRoofY = (z) => {
        const u = clamp01((0.38 - z) / 2.48);
        return 1.665 - 0.042 * Math.pow(u, 1.45);
      };
      const rRoofW = (z) => 0.728 - 0.032 * Math.pow(clamp01((0.38 - z) / 2.48), 1.35);

      {
        const nRX = 12;
        const wsRings = [], roofRings = [], headRings = [], rwRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 0.96 + (0.38 - 0.96) * v, yW = 1.042 + (1.665 - 1.042) * Math.pow(v, 0.92), hwW = 0.848 + (0.728 - 0.848) * v;
          const rW = [], rR = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.022 * (1 - tx * tx), zW + 0.062 * (1 - 0.15 * v) * (1 - tx * tx)]);

            const zTopR = -2.10 - 0.032 * (1 - tx * tx);
            const yTopR = 1.623 + 0.018 * (1 - tx * tx);
            const xTopR = tx * 0.696;
            const zBotR = rRearZ(tx * 0.94, 1.0) + 0.014;
            const yBotR = 1.098;
            const xBotR = tx * ((rRearCornerX - 0.024) * 0.94);
            rR.push([xTopR + (xBotR - xTopR) * v, yTopR + (yBotR - yTopR) * v, zTopR + (zBotR - zTopR) * v]);
          }
          wsRings.push(rW); rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matFloatingGlass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, matPrivacyGlass, true, 1.0, false));

        const rZList = [0.38, 0.04, -0.36, -0.82, -1.28, -1.72, -2.10];
        for (let ri = 0; ri < rZList.length; ri++) {
          const zBase = rZList[ri], uR = ri / (rZList.length - 1);
          const hw = rRoofW(zBase), yE = rRoofY(zBase);
          const fBow = 0.052 * Math.pow(1 - uR, 2.2), rBow = -0.032 * Math.pow(uR, 2.2);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const d = 0.022 * (1 - tx * tx);
            const zCur = zBase + (fBow + rBow) * (1 - tx * tx);
            rT.push([tx * hw, yE + d, zCur]);
            rH.push([tx * (hw - 0.016), yE + d - 0.024, zCur]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.040, 0.14), matGlossBlack); cowl.position.set(0, 1.045, 0.96); chassis.add(cowl);

        const spBlade = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.058, 0.18), matPaint);
        spBlade.position.set(0, 1.622, -2.18); spBlade.rotation.x = -0.08; spBlade.castShadow = true; chassis.add(spBlade);
        const sp3rd = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.022), matRedHalo);
        sp3rd.position.set(0, 1.608, -2.272); chassis.add(sp3rd);
        const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.072, 4), matPaint);
        sharkFin.scale.set(0.55, 1.0, 2.4); sharkFin.rotation.x = -0.35;
        sharkFin.position.set(0, 1.672, -1.78); chassis.add(sharkFin);
      }

      for (const sx of [-1, 1]) {
        const aRings = [];
        for (let k = 0; k <= 5; k++) {
          const v = k / 5;
          const z = 0.96 + (0.38 - 0.96) * v, y = 1.042 + (1.665 - 1.042) * Math.pow(v, 0.92), hw = 0.848 + (0.728 - 0.848) * v;
          aRings.push([[sx * (hw - 0.042), y + 0.008, z + 0.012], [sx * (hw + 0.006), y + 0.004, z], [sx * (hw + 0.002), y - 0.012, z - 0.055]]);
        }
        chassis.add(this._buildSmoothLoft(aRings, matGlossBlack, sx > 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(aRings, matInteriorDk, sx < 0, 1.0, false));

        const cantRings = [];
        for (const z of [0.38, 0.02, -0.38, -0.84, -1.30, -1.72, -2.10]) {
          const hw = rRoofW(z), yE = rRoofY(z);
          cantRings.push([[sx * (hw - 0.015), yE + 0.006, z], [sx * (hw + 0.012), yE - 0.004, z], [sx * (hw + 0.020), yE - 0.044, z]]);
        }
        chassis.add(this._buildSmoothLoft(cantRings, matPaint, sx > 0, 1.0, true));

        for (const [zb, zt, wP] of [[-0.08, -0.10, 0.050], [-0.96, -0.98, 0.055]]) {
          const pR = [
            [[sx * 0.855, 1.062, zb + wP], [sx * 0.855, 1.062, zb - wP]],
            [[sx * 0.725, rRoofY(zt) - 0.01, zt + wP], [sx * 0.725, rRoofY(zt) - 0.01, zt - wP]]
          ];
          chassis.add(this._buildSmoothLoft(pR, matGlossBlack, sx > 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(pR, matInteriorDk, sx < 0, 1.0, false));
        }

        const dRings = [];
        for (let di = 0; di <= 5; di++) {
          const u = di / 5;
          const yD = 1.622 + (1.098 - 1.622) * u;
          const zSide = -2.06 + (-2.30 - (-2.06)) * u, xSide = 0.706 + ((rRearCornerX - 0.024) - 0.706) * u;
          const zBack = -2.10 + (rRearZ(0.92, 1.0) + 0.012 - (-2.10)) * u, xBack = 0.680 + ((rRearCornerX - 0.024) * 0.92 - 0.680) * u;
          dRings.push([[sx * xSide, yD, zSide + 0.14], [sx * (xSide + 0.004), yD, zSide], [sx * xBack, yD, zBack]]);
        }
        chassis.add(this._buildSmoothLoft(dRings, matGlossBlack, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(dRings, matInteriorDk, sx > 0, 1.0, false));

        const sideGlass = [
          [[sx * 0.848, 1.048,  0.90], [sx * 0.728, 1.648,  0.34]],
          [[sx * 0.855, 1.062, -0.08], [sx * 0.725, 1.646, -0.10]],
          [[sx * 0.855, 1.078, -0.96], [sx * 0.720, 1.635, -0.98]]
        ];
        chassis.add(this._buildSmoothLoft(sideGlass, matFloatingGlass, sx < 0, 1.0, false));
        const cargoGlass = [
          [[sx * 0.855, 1.078, -0.98], [sx * 0.720, 1.635, -1.00]],
          [[sx * (rRearCornerX - 0.022), 1.096, -2.18], [sx * 0.706, 1.618, -1.96]]
        ];
        chassis.add(this._buildSmoothLoft(cargoGlass, matPrivacyGlass, sx < 0, 1.0, false));

        const dc = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.82, 1.88), matInteriorDk);
        dc.position.set(sx * 0.845, 0.64, 0.08); chassis.add(dc);
        const cargoUp = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.26, 1.24), matInteriorDk);
        cargoUp.position.set(sx * 0.76, 0.96, -1.52); chassis.add(cargoUp);
        const cargoTub = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 1.24), matInteriorDk);
        cargoTub.position.set(sx * 0.64, 0.66, -1.42); chassis.add(cargoTub);
        const engApron = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.44, 1.08), matInteriorDk);
        engApron.position.set(sx * 0.65, 0.64, 1.54); chassis.add(engApron);
      }

      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.82, 0.08), matInteriorDk); fw.position.set(0, 0.64, 0.94); chassis.add(fw);
      const cargoFloor = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.06, 1.40), matInteriorDk); cargoFloor.position.set(0, 0.54, -1.52); chassis.add(cargoFloor);
      {
        const tgIn = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -0.84 + (1.68 * j) / 10;
          const xW = tx * (rRearCornerX - 0.06), zIn = rRearZ(tx, 0.70) + 0.092;
          tgIn.push([[xW, 0.46, zIn], [xW, 1.07, zIn]]);
        }
        chassis.add(this._buildSmoothLoft(tgIn, matInteriorDk, false, 1.0, false));
      }
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.075, 4.42), matMatteBlk); floorSpine.position.set(0, 0.23, 0.02); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.075, 1.90), matMatteBlk); floorMid.position.set(0, 0.23, 0.08); chassis.add(floorMid);
      const row2Base = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.14, 0.48), matLeatherIv); row2Base.position.set(0, 0.66, -0.78); chassis.add(row2Base);
      const row2Back = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.50, 0.12), matLeatherIv); row2Back.position.set(0, 0.96, -1.00); row2Back.rotation.x = -0.14; chassis.add(row2Back);

      // 6. GLOSS-BLACK "M O N A R C H" FINISHER, CHROME SPEAR, TRAPEZOIDAL PLATE & TWIN-HALO LED TAILLIGHTS!
      {
        const finRings = [];
        for (let j = 0; j <= 12; j++) {
          const tx = 0.76 - (1.52 * j) / 12;
          const xW = tx * (rRearCornerX - 0.024), zF = rRearZ(tx, 0.90) - 0.012;
          finRings.push([[xW, 0.985, zF], [xW, 1.068, zF]]);
        }
        chassis.add(this._buildSmoothLoft(finRings, matRearFinisher, false, 1.0, false));

        const chBarR = [];
        for (let j = 0; j <= 12; j++) {
          const tx = -0.76 + (1.52 * j) / 12;
          const xW = tx * (rRearCornerX - 0.024), zC = rRearZ(tx, 0.86) - 0.015;
          chBarR.push([[xW, 0.964, zC], [xW, 0.984, zC]]);
        }
        chassis.add(this._buildSmoothLoft(chBarR, matBrightChrome, true, 1.0, false));

        const trapShape = new THREE.Shape();
        trapShape.moveTo(-0.34, -0.105); trapShape.lineTo(0.34, -0.105);
        trapShape.lineTo(0.40, 0.105);   trapShape.lineTo(-0.40, 0.105);
        trapShape.closePath();
        const trapGeo = new THREE.ExtrudeGeometry(trapShape, { depth: 0.012, bevelEnabled: false });
        const trapAlc = new THREE.Mesh(trapGeo, matGlossBlack);
        trapAlc.position.set(0, 0.855, -2.444); chassis.add(trapAlc);

        const splitSeam = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.012, 0.014), matShutline);
        splitSeam.position.set(0, 0.725, -2.456); chassis.add(splitSeam);
        const rearDiff = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.11, 0.16), matGlossBlack);
        rearDiff.position.set(0, 0.305, -2.405); chassis.add(rearDiff);

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.780, 0.810, -2.385);
          tlGrp.rotation.y = sx * -0.10;
          tlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.405, 0.155), matGlossBlack));
          const lCov = new THREE.Mesh(new THREE.BoxGeometry(0.168, 0.388, 0.148), matSmokedLens);
          lCov.position.set(sx * 0.008, 0, -0.008); tlGrp.add(lCov);

          for (const hy of [0.102, -0.088]) {
            const hTop = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.018, 0.018), tMat); hTop.position.set(0, hy + 0.052, -0.078); tlGrp.add(hTop);
            const hBot = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.018, 0.018), tMat); hBot.position.set(0, hy - 0.052, -0.078); tlGrp.add(hBot);
            const hL   = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.120, 0.018), tMat); hL.position.set(-0.054, hy, -0.078); tlGrp.add(hL);
            const hR   = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.120, 0.018), tMat); hR.position.set( 0.054, hy, -0.078); tlGrp.add(hR);
            if (hy > 0) {
              const hIn = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.044, 0.016), matReverse);
              hIn.position.set(0, hy, -0.076); tlGrp.add(hIn);
            }
          }
          const bRef = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.026, 0.018), tMat);
          bRef.position.set(0, -0.170, -0.078); tlGrp.add(bRef);
          const sideFin = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.045, 0.115), tMat);
          sideFin.position.set(sx * 0.092, 0.135, 0.015); tlGrp.add(sideFin);
          chassis.add(tlGrp);
        }
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.25, 0.78);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("rangerover", { arch: "overland", style: "luxury",         rhd: true,  beltY: 1.03, roofY: 1.66, seatZ:  0.08, yFloor: 0.56, cabW: 1.64, windZ: 0.82, windY: 1.35, windTilt: -0.66, dashDrop: 0.065, dashBack: 0.05, special: "wood_trim" });
