// Auto-modularized vehicle builder: hilux (Oregga Taurus N70 Double-Cab 4x4)
KK.VehicleBuilder.registerCar("hilux", function(ctx) {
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
      // 2005–2011 OREGGA TAURUS N70 DOUBLE-CAB 4x4 (7TH-GEN GCC HILUX) — 1:1 REMODEL!
      // Length: 5,255 mm | Width: 1,760 mm | Height: 1,810 mm | Wheelbase: 3,085 mm
      // Track: 1,510 / 1,510 mm | Tires: 205R16 / 255/70R15 on Silver 6-Spokes
      // Watertight 360° Double-Cab + True Separated Hollow Pickup Cargo Bed,
      // Twin-Bar Chrome Grille (Debadged), Swept Clear Multi-Reflector Headlights,
      // Body-Colored Bumper w/ Vertical Intake Struts & Louvered Fog Covers,
      // Gleaming Chrome Mirrors & Handles, Iconic GCC Red/Gold/Black Side Decals
      // ("4x4 2700"), White Tubular 4-Bar Cab Headache Rack, Ribbed Black Bedliner,
      // Bold Red "OREGGA" Tailgate, Stacked Vertical Taillights & Chrome Step Bumper!
      // ======================================================================
      plateText = "TAURUS"; roundHL = false; hlY = 0.80; hlZ = 2.52; hlSpread = 0.65;
      const w = spec.bodyWidth; // 1.835 m exact wide-body 4x4

      matPaint.roughness = 0.15;
      matPaint.metalness = 0.18;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xeef4fa, emissive: 0x3a4350, emissiveIntensity: 0.34,
        roughness: 0.15, metalness: 0.50
      });
      const matClearChrome = new THREE.MeshStandardMaterial({
        color: 0xcbd7e6, emissive: 0x1e2632, emissiveIntensity: 0.24,
        roughness: 0.14, metalness: 0.50
      });
      const matLampBezel  = new THREE.MeshStandardMaterial({ color: 0x1a1f28, roughness: 0.30, metalness: 0.45 });
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x101319, roughness: 0.22, metalness: 0.36 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x191d23, roughness: 0.88, metalness: 0.08 });
      const matBedliner   = new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.94, metalness: 0.05 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matShutline   = new THREE.MeshBasicMaterial({ color: 0x222730 });
      const matHeadGlass  = new THREE.MeshStandardMaterial({
        color: 0xdcf0ff, roughness: 0.06, metalness: 0.30,
        transparent: true, opacity: 0.26, depthWrite: false
      });
      const matCabGlass   = new THREE.MeshStandardMaterial({
        color: 0x285d80, emissive: 0x051420, emissiveIntensity: 0.20,
        roughness: 0.06, metalness: 0.62,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      // Procedural Iconic GCC Red/Gold/Black Sweeping Side Decal Graphics ("4x4 2700" — image_253f5f.jpg!)
      const makeGccSideDecalMat = (flipX = false) => {
        const cv = document.createElement("canvas");
        cv.width = 1024; cv.height = 256;
        const ctx = cv.getContext("2d");
        ctx.clearRect(0, 0, 1024, 256);
        ctx.save();
        if (flipX) { ctx.translate(1024, 0); ctx.scale(-1, 1); }
        // Sweeping crimson-red upper & lower flame/wave swoosh from front fender -> doors -> bed!
        const redGrad = ctx.createLinearGradient(60, 0, 960, 0);
        redGrad.addColorStop(0.0, "#8f0e16");
        redGrad.addColorStop(0.45, "#d61a24");
        redGrad.addColorStop(1.0, "#a8121b");
        ctx.fillStyle = redGrad;
        ctx.beginPath();
        ctx.moveTo(80, 128);
        ctx.bezierCurveTo(260, 48, 520, 72, 920, 96);
        ctx.lineTo(955, 110);
        ctx.bezierCurveTo(540, 104, 300, 134, 140, 174);
        ctx.closePath();
        ctx.fill();

        // Champagne-gold inner sweep ribbon!
        const goldGrad = ctx.createLinearGradient(120, 0, 880, 0);
        goldGrad.addColorStop(0.0, "#b8964e");
        goldGrad.addColorStop(0.5, "#e6cc86");
        goldGrad.addColorStop(1.0, "#9e7e3c");
        ctx.fillStyle = goldGrad;
        ctx.beginPath();
        ctx.moveTo(155, 148);
        ctx.bezierCurveTo(330, 88, 560, 96, 860, 104);
        ctx.lineTo(820, 118);
        ctx.bezierCurveTo(530, 120, 340, 132, 210, 166);
        ctx.closePath();
        ctx.fill();

        // Sleek dark-charcoal lower accent slash
        ctx.fillStyle = "#1c2028";
        ctx.beginPath();
        ctx.moveTo(210, 166);
        ctx.bezierCurveTo(390, 132, 600, 122, 895, 114);
        ctx.lineTo(860, 126);
        ctx.bezierCurveTo(590, 136, 400, 152, 255, 180);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Draw crisp readable "4x4 2700" badge on the rear bed quarter (never mirrored!)
        const bx = flipX ? 132 : 892;
        ctx.fillStyle = "#c81620";
        ctx.font = "italic 900 44px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("4x4", bx, 178);
        ctx.fillStyle = "#222730";
        ctx.font = "italic 800 26px sans-serif";
        ctx.fillText("2700", bx, 208);

        const tex = new THREE.CanvasTexture(cv);
        tex.anisotropy = 4;
        return new THREE.MeshStandardMaterial({
          map: tex, transparent: true, alphaTest: 0.12, roughness: 0.26, metalness: 0.14,
          depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
        });
      };

      // Procedural Bold Crimson-Red "O R E G G A" Tailgate Lettering Decal (Copyright-Safe GCC Classic!)
      const tgCv = document.createElement("canvas");
      tgCv.width = 512; tgCv.height = 128;
      const tCtx = tgCv.getContext("2d");
      tCtx.clearRect(0, 0, 512, 128);
      tCtx.fillStyle = "#c91420";
      tCtx.font = "900 88px sans-serif";
      tCtx.textAlign = "center"; tCtx.textBaseline = "middle";
      tCtx.fillText("OREGGA", 256, 66);
      const matTailgateDecal = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(tgCv), transparent: true, roughness: 0.30, metalness: 0.08,
        depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matBrightChrome, matClearChrome, matLampBezel, matJetBlack, matMatteBlk, matBedliner, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      // ----------------------------------------------------------------------
      // PARAMETRIC 7TH-GEN GCC HILUX DOUBLE-CAB CURVES (5,255 Ãƒ— 1,760 Ãƒ— 1,810 mm)
      // ----------------------------------------------------------------------
      const hHWBase = (z) => {
        let hw = 0.8995;
        if (z > 1.98) hw -= 0.125 * Math.pow(clamp01((z - 1.98) / 0.48), 2.0); // Rounded Hilux nose corners!
        return hw;
      };
      // Subtle molded OEM wheel-arch contour (+18mm crisp lip -> total width = 1,760 mm exact!)
      const hArchFlare = (z, y) => {
        let b = 0;
        for (const az of [1.640, -1.445]) {
          const r = Math.hypot(z - az, y - 0.335);
          if (r > 0.430 && r < 0.540 && y > 0.24) {
            const v = 0.018 * sstep(0.435, 0.460, r) * (1.0 - sstep(0.495, 0.535, r));
            if (v > b) b = v;
          }
        }
        return b;
      };
      const hBeltY = (z) => {
        if (z >= 1.02) {
          const u = clamp01((z - 1.02) / (2.46 - 1.02));
          return 1.020 - 0.145 * Math.pow(u, 1.28) + 0.012 * Math.exp(-Math.pow((z - 1.640) / 0.42, 2));
        }
        return 1.020 + 0.024 * clamp01((1.02 - z) / 1.80);
      };
      const hBotY = (z) => {
        let y = 0.255;
        if (z > 2.16) y += 0.025 * sstep(2.16, 2.46, z);
        const df = Math.abs(z - 1.640);
        if (df < 0.440) y = Math.max(y, 0.335 + Math.sqrt(Math.max(0, 0.440 * 0.440 - df * df)));
        return y;
      };
      const hTopInX = (z) => (z > 1.02 ? (0.775 - 0.08 * clamp01((z - 1.02) / 1.44)) : 0.792);
      const hHoodY = (px, lz) => {
        const wz = 1.02 + lz;
        const uZ = clamp01(lz / 1.56);
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, hTopInX(Math.min(2.46, wz)) + 0.02)));
        const noseBlend = sstep(0.70, 1.0, uZ);
        const crease = 0.008 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow((Math.abs(tx) - 0.56) / 0.12, 2));
        return (hBeltY(Math.min(2.46, wz)) - 1.020) + (0.026 * (1 - noseBlend) + 0.014 * noseBlend) * (1 - tx * tx) + crease - 0.010 * Math.pow(noseBlend, 1.4);
      };

      const hFrontCornerX = hHWBase(2.46);
      const hFrontZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        // Authentic 2005–2011 Hilux rounded nose: tucked lower chin -> rounded bumper face -> gently raked grille!
        const rake = (u < 0.34)
          ? (-0.072 * Math.pow(1 - u / 0.34, 1.6))
          : (-0.068 * Math.pow((u - 0.34) / 0.66, 1.3));
        const tipZ = 2.625 + rake * cFade;
        return tipZ - (tipZ - 2.460) * (tx * tx);
      };
      const hSideX = (z, u) => {
        const hw = hHWBase(z);
        const yb = hBotY(z), yt = hBeltY(z);
        const py = yb + Math.max(0.08, yt - yb) * Math.pow(u, 0.97);
        const inArch = Math.abs(z - 1.640) < 0.440;
        const endFade = sstep(2.46, 2.30, z) * sstep(-0.78, -0.68, z);
        const tuckBot = inArch ? 0.010 : (0.022 + 0.024 * endFade);
        const bulge   = 0.012 + 0.014 * endFade;
        let xMag = hw - tuckBot * Math.pow(1 - u, 2.0) + bulge * Math.sin(u * Math.PI) - 0.022 * Math.pow(u, 3.0);
        xMag += hArchFlare(z, py);
        return xMag;
      };

      // ----------------------------------------------------------------------
      // 1. SINGLE 360° WATERTIGHT DOUBLE-CAB LOWER HULL (z = -0.78 .. +2.625!)
      // ----------------------------------------------------------------------
      const cabZStations = [
        -0.78, -0.62, -0.34, 0.00, 0.38, 0.72, 1.02, 1.15, 1.19,
        1.202, 1.235, 1.295, 1.375, 1.475, 1.565, 1.640, 1.715, 1.805, 1.905, 1.985, 2.045, 2.078,
        2.10, 2.22, 2.34, 2.46
      ];
      {
        const vSteps = 12, nEnd = 16;
        const hullRings = [];
        const pushFrontCol = (tx) => {
          const yBot = 0.278 + 0.002 * (tx * tx);
          const yTop = 0.880 - 0.005 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.82) {
              const u = v / 0.82;
              ring.push([tx * hSideX(2.46, u), yBot + (yTop - yBot) * Math.pow(u, 0.97), hFrontZ(tx, u)]);
            } else {
              const u = (v - 0.82) / 0.18;
              const x0 = tx * (hFrontCornerX - 0.022), z0 = hFrontZ(tx, 1.0);
              ring.push([x0 * (1 - 0.06 * u), yTop + Math.sin(u * Math.PI) * 0.010 - 0.005 * u, z0 - 0.045 * u * (1 - 0.45 * tx * tx)]);
            }
          }
          hullRings.push(ring);
        };
        const pushCabBackCol = (tx) => {
          const yBot = 0.255, yTop = 1.044;
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.82) {
              const u = v / 0.82;
              ring.push([tx * hSideX(-0.78, u), yBot + (yTop - yBot) * Math.pow(u, 0.97), -0.78 - 0.012 * (1 - tx * tx)]);
            } else {
              const u = (v - 0.82) / 0.18;
              ring.push([tx * (hHWBase(-0.78) - 0.022) * (1 - 0.04 * u), yTop - 0.004 * u, -0.78 + 0.03 * u]);
            }
          }
          hullRings.push(ring);
        };
        const pushSideCol = (sx, z) => {
          const hw = hHWBase(z), yb = hBotY(z), yt = hBeltY(z), inX = hTopInX(z);
          const spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.82) {
              const u = v / 0.82;
              ring.push([sx * hSideX(z, u), yb + spanY * Math.pow(u, 0.97), z]);
            } else {
              const u = (v - 0.82) / 0.18;
              const edgeX = hw - 0.022;
              ring.push([sx * (edgeX + (inX - edgeX) * Math.pow(u, 0.90)), yt + Math.sin(u * Math.PI) * 0.014 - 0.006 * u, z]);
            }
          }
          hullRings.push(ring);
        };

        for (let i = 0; i <= nEnd; i++) pushFrontCol(1.0 - (2.0 * i) / nEnd);
        for (let zi = cabZStations.length - 2; zi >= 1; zi--) pushSideCol(-1, cabZStations[zi]);
        for (let i = 0; i <= nEnd; i++) pushCabBackCol(-1.0 + (2.0 * i) / nEnd);
        for (let zi = 1; zi <= cabZStations.length - 2; zi++) pushSideCol(1, cabZStations[zi]);
        hullRings.push(hullRings[0]);
        chassis.add(this._buildSmoothLoft(hullRings, matPaint, true, 1.5, true));
      }

      // ----------------------------------------------------------------------
      // 2. TRUE SEPARATED HOLLOW PICKUP CARGO BED (z = -0.84 .. -2.53, 6cm CAB GAP!)
      //    Curved outer bed walls w/ carved rear wheel arch, ribbed black bedliner,
      //    thick black rail caps + rope tie-down hooks & bold red "OREGGA" tailgate!
      // ----------------------------------------------------------------------
      const bedZStations = [
        -2.53, -2.38, -2.20, -2.02, -1.895,
        -1.883, -1.845, -1.785, -1.700, -1.600, -1.520, -1.445, -1.370, -1.290, -1.190, -1.105, -1.045, -1.007,
        -0.985, -0.84
      ];
      const hBedBotY = (z) => {
        let y = 0.270;
        if (z < -2.18) y += 0.075 * sstep(-2.18, -2.53, z); // clean rear departure angle!
        const dr = Math.abs(z + 1.445);
        if (dr < 0.440) y = Math.max(y, 0.335 + Math.sqrt(Math.max(0, 0.440 * 0.440 - dr * dr)));
        return y;
      };
      const hBedSideX = (z, u) => {
        const hw = 0.8995 - 0.020 * Math.pow(clamp01((-2.18 - z) / 0.35), 1.8);
        const yb = hBedBotY(z), yt = 1.055;
        const py = yb + (yt - yb) * Math.pow(u, 0.97);
        const inArch = Math.abs(z + 1.445) < 0.440;
        const tuckBot = inArch ? 0.010 : 0.036;
        let xMag = hw - tuckBot * Math.pow(1 - u, 2.0) + 0.020 * Math.sin(u * Math.PI) - 0.016 * Math.pow(u, 3.0);
        xMag += hArchFlare(z, py);
        return xMag;
      };

      for (const sx of [-1, 1]) {
        // Outer sculpted cargo bed side panel wrapping over top rail into inner black bedliner!
        const bRings = [];
        for (let zi = 0; zi < bedZStations.length; zi++) {
          const z = bedZStations[zi];
          const yb = hBedBotY(z), yt = 1.055;
          const ring = [];
          for (let j = 0; j <= 10; j++) {
            const u = j / 10;
            const py = yb + (yt - yb) * Math.pow(u, 0.97);
            ring.push([sx * hBedSideX(z, u), py, z]);
          }
          bRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(bRings, matPaint, sx > 0, 1.0, true));

        // Rolled dark inner arch lips for BOTH front (cab) & rear (bed) wheel wells!
        for (const az of [1.640, -1.445]) {
          const aRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1 - ai / 18);
            const pz = az + Math.cos(ang) * 0.440, py = 0.335 + Math.sin(ang) * 0.440;
            const xO = (az > 0 ? hHWBase(pz) : 0.8995) + hArchFlare(pz, py + 0.02) - 0.008;
            aRings.push([[sx * xO, py, pz], [sx * (xO - 0.115), py - 0.012, pz]]);
          }
          chassis.add(this._buildSmoothLoft(aRings, matJetBlack, sx < 0, 1.0, false));
        }

        // Matte-Black Textured Inner Bed Wall + Top Plastic Bed-Rail Cap + 3 Rope Tie-Down Hooks (image_253f9e.jpg!)
        const inWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.46, 1.66), matBedliner);
        inWall.position.set(sx * 0.782, 0.84, -1.68); chassis.add(inWall);
        const bedWellHump = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.88), matBedliner);
        bedWellHump.position.set(sx * 0.688, 0.72, -1.445); chassis.add(bedWellHump);
        const railCap = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.044, 1.71), matMatteBlk);
        railCap.position.set(sx * 0.840, 1.068, -1.685); chassis.add(railCap);
        for (const tz of [-1.14, -1.68, -2.22]) {
          const hook = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 6, 10, Math.PI), matPaint);
          hook.rotation.set(Math.PI, Math.PI / 2, 0);
          hook.position.set(sx * 0.902, 1.022, tz); chassis.add(hook);
        }
        // Seal front face of cargo bed wall at z = -0.84 (visible through the 6cm cab-bed gap!)
        const bedFrontCap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.04), matPaint);
        bedFrontCap.position.set(sx * 0.828, 0.66, -0.84); chassis.add(bedFrontCap);
      }

      // Open Pickup Bed Floor + Ribbed Bedliner Ridges + Front Bed Bulkhead!
      const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 1.68), matBedliner);
      bedFloor.position.set(0, 0.60, -1.68); chassis.add(bedFloor);
      for (let ri = -5; ri <= 5; ri++) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.018, 1.60), matJetBlack);
        rib.position.set(ri * 0.12, 0.646, -1.68); chassis.add(rib);
      }
      const bedHeadboard = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.50, 0.06), matBedliner);
      bedHeadboard.position.set(0, 0.84, -0.86); chassis.add(bedHeadboard);

      // Solid Painted Drop-Down Rear Tailgate w/ Top Black Liner Cap, Chrome Handle & Bold Red "OREGGA" Decal!
      const tgOuter = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.56, 0.075), matPaint);
      tgOuter.position.set(0, 0.795, -2.515); tgOuter.castShadow = true; chassis.add(tgOuter);
      const tgInnerLiner = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.48, 0.03), matBedliner);
      tgInnerLiner.position.set(0, 0.81, -2.47); chassis.add(tgInnerLiner);
      const tgCap = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.044, 0.11), matMatteBlk);
      tgCap.position.set(0, 1.072, -2.515); chassis.add(tgCap);
      // Bold Red "OREGGA" Tailgate Graphic (facing -Z rear, readable left-to-right!)
      const tgDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.265), matTailgateDecal);
      tgDecal.rotation.y = Math.PI;
      tgDecal.position.set(0, 0.78, -2.556); chassis.add(tgDecal);
      // Top-Center Chrome Tailgate Latch Handle + Slim Red High-Mount Brake Light!
      const tgHandle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.024), matBrightChrome);
      tgHandle.position.set(0, 0.995, -2.558); chassis.add(tgHandle);
      const tg3rd = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.022, 0.020), matTaillightL);
      tg3rd.position.set(0, 0.945, -2.556); chassis.add(tg3rd);

      // ----------------------------------------------------------------------
      // 3. ICONIC GCC SIDE DECALS ("4x4 2700"), CHROME MIRRORS, HANDLES & SIDE STEPS!
      // ----------------------------------------------------------------------
      for (const sx of [-1, 1]) {
        const decalMat = makeGccSideDecalMat(sx < 0);
        // Order stations LEFT-TO-RIGHT from viewer's outside perspective on BOTH sides so text NEVER mirrors!
        // sx > 0 (+X, car left): viewer's left is FRONT (+2.02, u=0) -> right is REAR (-2.46, u=1), flip=false!
        // sx < 0 (-X, car right): viewer's left is REAR (-2.46, u=0) -> right is FRONT (+2.02, u=1), flip=false!
        // 7-Row Multi-Station Contour-Locked Decal Loft (uniform +11mm proud of curved door/bed at EVERY vertex -> NEVER vanishes!)
        const dRings = [];
        const dzBase = [-2.46, -2.26, -2.04, -1.80, -1.45, -1.10, -0.88, -0.76, -0.45, -0.10, 0.25, 0.60, 0.95, 1.28, 1.64, 1.88, 2.04];
        const dzList = sx > 0 ? dzBase.slice().reverse() : dzBase;
        const vDec = 6;
        for (let di = 0; di < dzList.length; di++) {
          const z = dzList[di];
          const isBed = (z < -0.80);
          const yb = isBed ? hBedBotY(z) : hBotY(z);
          const yt = isBed ? 1.055 : hBeltY(z);
          const spanY = Math.max(0.08, yt - yb);
          const yLo = isBed ? 0.66 : (0.64 + 0.04 * clamp01((1.2 - z) / 2.0));
          const yHi = isBed ? 1.03 : (0.98 + 0.04 * clamp01((1.2 - z) / 2.0));
          const ring = [];
          for (let j = 0; j <= vDec; j++) {
            const py = yLo + (yHi - yLo) * (j / vDec);
            const uEst = clamp01((py - yb) / spanY);
            const xSurf = (isBed ? hBedSideX(z, uEst) : hSideX(z, uEst)) + 0.011;
            ring.push([sx * xSurf, py, z]);
          }
          dRings.push(ring);
        }
        const decMesh = this._buildSmoothLoft(dRings, decalMat, false, 1.0, false);
        decMesh.renderOrder = 4;
        chassis.add(decMesh);

        // Silver/Black Cab-Length Side Step Running Board (stops cleanly at cab back z = -0.76 — image_253f5f.jpg!)
        const stepMain = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.042, 1.82), matBrightChrome);
        stepMain.position.set(sx * 0.922, 0.250, 0.16); stepMain.castShadow = true; chassis.add(stepMain);
        const stepPad = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.012, 1.76), matMatteBlk);
        stepPad.position.set(sx * 0.922, 0.275, 0.16); chassis.add(stepPad);

        // Molded Black Front & Rear Mudflaps
        for (const mz of [1.18, -1.90]) {
          const flap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.022), matMatteBlk);
          flap.position.set(sx * 0.795, 0.255, mz); chassis.add(flap);
        }

        // Gleaming Chrome Pull-Bar Door Handles (4 Doors!) + Curve-Hugging Door Shutlines!
        for (const hz of [0.22, -0.52]) {
          const xD = hSideX(hz, 0.84);
          const cup = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.050, 0.12), matInteriorDk);
          cup.position.set(sx * (xD + 0.001), 0.910, hz); chassis.add(cup);
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.028, 0.15), matBrightChrome);
          bar.position.set(sx * (xD + 0.016), 0.915, hz); chassis.add(bar);
        }
        for (const sz of [1.00, 0.04]) {
          const yb = hBotY(sz), yt = hBeltY(sz);
          const sR = [];
          for (let si = 0; si <= 6; si++) {
            const u = 0.06 + 0.90 * (si / 6);
            sR.push([[sx * (hSideX(sz, u) + 0.004), yb + (yt - yb) * u, sz - 0.004], [sx * (hSideX(sz, u) + 0.004), yb + (yt - yb) * u, sz + 0.004]]);
          }
          chassis.add(this._buildSmoothLoft(sR, matShutline, sx < 0, 1.0, false));
        }

        // ICONIC GLEAMING CHROME HILUX WING MIRRORS (image_253f27.png & image_253f5f.jpg!)
        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.808, 1.055, 0.78);
        const mTri = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.13, 0.15), matJetBlack);
        mTri.position.set(sx * -0.015, 0.035, 0.05); mTri.rotation.x = -0.35; mGrp.add(mTri);
        const mArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.038, 0.065), matJetBlack);
        mArm.position.set(sx * 0.045, -0.005, 0); mArm.rotation.z = sx * 0.18; mGrp.add(mArm);
        const mShape = new THREE.Shape();
        mShape.moveTo(-0.088, -0.062); mShape.lineTo(0.088, -0.056);
        mShape.quadraticCurveTo(0.104, 0.00, 0.086, 0.072);
        mShape.lineTo(-0.076, 0.074);
        mShape.quadraticCurveTo(-0.098, 0.01, -0.088, -0.062);
        const mGeo = new THREE.ExtrudeGeometry(mShape, { depth: 0.072, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.018, bevelSegments: 3 });
        mGeo.translate(0, 0, -0.036);
        const mCap = new THREE.Mesh(mGeo, matBrightChrome);
        mCap.position.set(sx * 0.125, 0.038, -0.015); mCap.rotation.y = sx * -0.14; mGrp.add(mCap);
        chassis.add(mGrp);
      }

      // ----------------------------------------------------------------------
      // 4. ICONIC 7TH-GEN GCC HILUX FRONT FASCIA (image_253f27.png!):
      //    Twin-Bar Chrome Grille (Debadged), Swept Clear Multi-Reflector Headlights,
      //    Wide Recessed Lower Mouth w/ Vertical Struts & Round Louvered Fog Covers!
      // ----------------------------------------------------------------------
      {
        // Deep Black Recessed Trapezoidal Grille Cavity
        const grBack = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -0.58 + (1.16 * j) / 10;
          const xTop = tx * (hFrontCornerX - 0.02), xBot = xTop * 0.88;
          grBack.push([[xBot, 0.640, hFrontZ(tx * 0.88, 0.60) + 0.008], [xTop, 0.848, hFrontZ(tx, 0.94) + 0.008]]);
        }
        chassis.add(this._buildSmoothLoft(grBack, matJetBlack, false, 1.0, false));

        // Signature 2005–2011 Hilux Thick Gleaming Chrome Center Crossbar (unbroken, debadged!) + Dark Inner Mesh Bars!
        const cBar = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -0.54 + (1.08 * j) / 10;
          const xW = tx * (hFrontCornerX - 0.02), zC = hFrontZ(tx, 0.77) + 0.018;
          cBar.push([[xW, 0.720, zC], [xW, 0.768, zC]]);
        }
        chassis.add(this._buildSmoothLoft(cBar, matBrightChrome, false, 1.0, false));

        // Subtle Horizontal Dark Louver Bars above & below the chrome bar + Outer Painted Grille Surround Lip!
        for (const gy of [0.808, 0.680]) {
          const sR = [];
          for (let j = 0; j <= 8; j++) {
            const tx = -0.52 + (1.04 * j) / 8;
            const zS = hFrontZ(tx, clamp01((gy - 0.28) / 0.60)) + 0.013;
            sR.push([[tx * (hFrontCornerX - 0.02), gy - 0.010, zS], [tx * (hFrontCornerX - 0.02), gy + 0.010, zS]]);
          }
          chassis.add(this._buildSmoothLoft(sR, matMatteBlk, false, 1.0, false));
        }

        // Wide Recessed Lower Front Bumper Radiator Mouth w/ 4 Signature Vertical Painted Struts (image_253f27.png!)
        const loMouth = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -0.62 + (1.24 * j) / 10;
          const xW = tx * (hFrontCornerX - 0.015);
          loMouth.push([
            [xW, 0.365, hFrontZ(tx, 0.16) + 0.008],
            [xW, 0.495, hFrontZ(tx, 0.36) + 0.008]
          ]);
        }
        chassis.add(this._buildSmoothLoft(loMouth, matJetBlack, false, 1.0, false));
        for (const vx of [-0.30, -0.11, 0.11, 0.30]) {
          const vStrut = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.132, 0.026), matPaint);
          vStrut.position.set(vx, 0.430, hFrontZ(vx / hFrontCornerX, 0.26) + 0.014);
          chassis.add(vStrut);
        }

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          // Iconic GCC Round Body-Colored Louvered Fog-Light Blanks on outer bumper cheeks (image_253f27.png!)
          const txF = sx * 0.80;
          const zF = hFrontZ(txF, 0.26) + 0.014;
          const fogDish = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.058, 0.016, 16), matJetBlack);
          fogDish.rotation.x = Math.PI / 2; fogDish.rotation.z = sx * -0.26;
          fogDish.position.set(txF * (hFrontCornerX - 0.015), 0.435, zF); chassis.add(fogDish);
          for (const ly of [-0.026, 0.0, 0.026]) {
            const lBar = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.014, 0.020), matPaint);
            lBar.position.set(txF * (hFrontCornerX - 0.015), 0.435 + ly, zF + 0.006);
            lBar.rotation.y = sx * 0.26; chassis.add(lBar);
          }

          // LARGE SWEPT-BACK WRAP-AROUND CLEAR-CHROME MULTI-REFLECTOR HILUX HEADLIGHTS!
          const hlPts = [
            [0.445, hFrontZ(0.58, 0.80) + 0.010, 0.652, 0.858],
            [0.570, hFrontZ(0.75, 0.80) + 0.012, 0.650, 0.864],
            [0.705, hFrontZ(0.92, 0.80) + 0.012, 0.665, 0.872],
            [0.785, 2.455,                       0.692, 0.882],
            [0.838, 2.340,                       0.745, 0.896],
            [0.872, 2.235,                       0.818, 0.908],
            [0.888, 2.155,                       0.885, 0.916]
          ];
          const hlTrimR = [], hlBowlR = [], hlGlassR = [];
          for (let hi = 0; hi < hlPts.length; hi++) {
            const [xm, z, yb, yt] = hlPts[hi];
            const ym = (yb + yt) * 0.5;
            hlTrimR.push([
              [sx * (xm + (hi >= 3 ? 0.003 : 0)), yb - 0.010, z + (hi <= 2 ? 0.003 : 0)],
              [sx * (xm + (hi >= 3 ? 0.006 : 0)), ym,         z + (hi <= 2 ? 0.005 : 0)],
              [sx * (xm + (hi >= 3 ? 0.003 : 0)), yt + 0.010, z - 0.004]
            ]);
            hlBowlR.push([
              [sx * (xm + (hi >= 3 ? 0.005 : 0)), yb, z + (hi <= 2 ? 0.006 : 0)],
              [sx * (xm + (hi >= 3 ? 0.012 : 0)), ym, z + (hi <= 2 ? 0.010 : 0)],
              [sx * (xm + (hi >= 3 ? 0.005 : 0)), yt, z - 0.002]
            ]);
            hlGlassR.push([
              [sx * (xm + (hi >= 3 ? 0.008 : 0)), yb, z + (hi <= 2 ? 0.014 : 0.004)],
              [sx * (xm + (hi >= 3 ? 0.022 : 0.004)), ym, z + (hi <= 2 ? 0.024 : 0.008)],
              [sx * (xm + (hi >= 3 ? 0.008 : 0)), yt, z + (hi <= 2 ? 0.008 : 0)]
            ]);
          }
          chassis.add(this._buildSmoothLoft(hlTrimR, matLampBezel, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlBowlR, matClearChrome, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlGlassR, matHeadGlass, sx < 0, 1.0, false));

          // Large Main Multi-Reflector Halogen Bulb + Outer Amber Vertical Turn Chamber!
          const pZ1 = hFrontZ(0.76, 0.80) + 0.018;
          const mainRef = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.010, 8, 18), matBrightChrome);
          mainRef.position.set(sx * 0.585, 0.755, pZ1); mainRef.rotation.y = sx * 0.28; chassis.add(mainRef);
          const mainBulb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 8), sideLensMat);
          mainBulb.scale.set(1, 0.95, 0.52); mainBulb.position.set(sx * 0.585, 0.755, pZ1 + 0.006); chassis.add(mainBulb);

          const turnAmb = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.115, 0.095), matBlinker);
          turnAmb.position.set(sx * 0.778, 0.785, 2.435); turnAmb.rotation.set(0.10, sx * 0.45, 0); chassis.add(turnAmb);
        }
      }

      // ----------------------------------------------------------------------
      // 5. OPENING CURVED HILUX HOOD ON `hoodPivot` (SOLID UNDERSIDE, ZERO FRONT GAP!)
      // ----------------------------------------------------------------------
      hoodPivot.position.set(0, 1.020, 1.02);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.25, 0.52, 0.80, 1.08, 1.32, 1.54];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi];
          const noseArc = sstep(0.55, 1.0, lzB / 1.54);
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (hFrontZ(tx, 1.0) - 0.036 - 1.02) : (lzB - 0.115 * (tx * tx) * noseArc);
            const wz = 1.02 + lz;
            const hw = isF ? ((hFrontCornerX - 0.022) * 0.96) : (hTopInX(Math.min(2.46, wz)) + 0.042);
            const px = tx * hw;
            const yT = isF ? (0.880 - 0.005 * (tx * tx) - 1.020 + 0.003) : hHoodY(px, lz);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.024, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
      }

      // ----------------------------------------------------------------------
      // 6. FLUSH-FRAMED 4-DOOR DOUBLE-CAB GREENHOUSE (EXACT 1,810 mm HEIGHT -> y_c = 1.670 m!)
      //    + ICONIC GCC 4-BAR WHITE TUBULAR CAB HEADACHE RACK!
      // ----------------------------------------------------------------------
      const hRoofY = (z) => {
        const u = clamp01((0.46 - z) / 1.12);
        return 1.640 + 0.030 * Math.sin(u * Math.PI); // peak 1.670 m -> 1,810 mm standing height!
      };
      const hRoofW = (z) => 0.688 - 0.015 * Math.abs(clamp01((0.46 - z) / 1.12) - 0.5);

      {
        const nRX = 12;
        const wsRings = [], roofRings = [], headRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 1.04 + (0.46 - 1.04) * v, yW = 1.018 + (1.640 - 1.018) * Math.pow(v, 0.92), hwW = 0.796 + (0.688 - 0.796) * v;
          const bowW = 0.068 * (1 - 0.15 * v);
          const rW = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.024 * (1 - tx * tx), zW + bowW * (1 - tx * tx)]);
          }
          wsRings.push(rW);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matCabGlass, true, 1.0, false));

        const rZList = [0.46, 0.22, -0.06, -0.36, -0.66];
        for (let ri = 0; ri < rZList.length; ri++) {
          const zBase = rZList[ri], uR = ri / (rZList.length - 1);
          const hw = hRoofW(zBase), yE = hRoofY(zBase);
          const frontBow = 0.058 * Math.pow(1 - uR, 2.2);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const d = 0.024 * (1 - tx * tx);
            const zCur = zBase + frontBow * (1 - tx * tx);
            rT.push([tx * hw, yE + d, zCur]);
            rH.push([tx * (hw - 0.016), yE + d - 0.024, zCur]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        // Flat Rear Double-Cab Window Glass (z = -0.68 -> -0.77)
        const rearCabGlass = [
          [[-0.56, 1.61, -0.67], [0.56, 1.61, -0.67]],
          [[-0.64, 1.06, -0.77], [0.64, 1.06, -0.77]]
        ];
        chassis.add(this._buildSmoothLoft(rearCabGlass, matCabGlass, false, 1.0, false));
        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.040, 0.14), matJetBlack);
        cowl.position.set(0, 1.022, 1.04); chassis.add(cowl);

        // ICONIC GCC 4-BAR WHITE TUBULAR CAB HEADACHE RACK (image_253f27.png, image_253f9e.jpg, image_253fdc.jpg!)
        const hrZ = -0.855;
        const hrCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.78, 1.06, hrZ),
          new THREE.Vector3(-0.65, 1.65, hrZ),
          new THREE.Vector3(-0.56, 1.71, hrZ),
          new THREE.Vector3( 0.56, 1.71, hrZ),
          new THREE.Vector3( 0.65, 1.65, hrZ),
          new THREE.Vector3( 0.78, 1.06, hrZ)
        ]);
        const hrOuter = new THREE.Mesh(new THREE.TubeGeometry(hrCurve, 22, 0.026, 8, false), matPaint);
        hrOuter.castShadow = true; chassis.add(hrOuter);
        // 4 vertical protective cab-window steel guard bars + 2 signature upper ladder-stop horns!
        for (const bx of [-0.36, -0.12, 0.12, 0.36]) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.63, 0.026), matPaint);
          bar.position.set(bx, 1.385, hrZ); chassis.add(bar);
        }
        for (const sx of [-1, 1]) {
          const horn = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.11, 0.032), matPaint);
          horn.position.set(sx * 0.56, 1.755, hrZ); chassis.add(horn);
        }
      }

      // Flush Lofted A/B/C Pillars + Door Windows + Solid Interior Cabin Walls!
      for (const sx of [-1, 1]) {
        const aRings = [];
        for (let k = 0; k <= 5; k++) {
          const v = k / 5;
          const z = 1.04 + (0.46 - 1.04) * v, y = 1.018 + (1.640 - 1.018) * Math.pow(v, 0.92), hw = 0.796 + (0.688 - 0.796) * v;
          aRings.push([[sx * (hw - 0.042), y + 0.008, z + 0.012], [sx * (hw + 0.006), y + 0.004, z], [sx * (hw + 0.002), y - 0.012, z - 0.055]]);
        }
        chassis.add(this._buildSmoothLoft(aRings, matPaint, sx > 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(aRings, matInteriorDk, sx < 0, 1.0, false));

        const cantRings = [];
        for (const z of [0.46, 0.18, -0.12, -0.40, -0.66]) {
          const hw = hRoofW(z), yE = hRoofY(z);
          cantRings.push([[sx * (hw - 0.015), yE + 0.006, z], [sx * (hw + 0.012), yE - 0.004, z], [sx * (hw + 0.022), yE - 0.046, z]]);
        }
        chassis.add(this._buildSmoothLoft(cantRings, matPaint, sx > 0, 1.0, true));

        // Slim Black B-Pillar separating front & rear double-cab doors
        const bRings = [
          [[sx * 0.804, 1.032, 0.08], [sx * 0.804, 1.032, -0.02]],
          [[sx * 0.692, 1.652, 0.05], [sx * 0.692, 1.652, -0.05]]
        ];
        chassis.add(this._buildSmoothLoft(bRings, matJetBlack, sx > 0, 1.0, false));
        chassis.add(this._buildSmoothLoft(bRings, matInteriorDk, sx < 0, 1.0, false));

        // Sculpted Rounded Body-Colored Double-Cab Rear C-Pillar Wrapping Around to Back Window!
        const cRings = [];
        for (let ci = 0; ci <= 6; ci++) {
          const u = ci / 6;
          const yS = 1.640 + (1.044 - 1.640) * u;
          const zF = -0.54 + (-0.64 - (-0.54)) * u;
          const zB = -0.66 + (-0.78 - (-0.66)) * u;
          const xO = 0.688 + (0.804 - 0.688) * u;
          const xIn = 0.560 + (0.640 - 0.560) * u;
          cRings.push([[sx * xO, yS, zF], [sx * (xO + 0.008), yS, zB], [sx * xIn, yS, zB - 0.004]]);
        }
        chassis.add(this._buildSmoothLoft(cRings, matPaint, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(cRings, matInteriorDk, sx > 0, 1.0, false));

        const doorGlassR = [
          [[sx * 0.794, 1.020,  0.98], [sx * 0.688, 1.628,  0.43]],
          [[sx * 0.804, 1.032,  0.03], [sx * 0.692, 1.652,  0.00]],
          [[sx * 0.804, 1.040, -0.62], [sx * 0.688, 1.632, -0.54]]
        ];
        chassis.add(this._buildSmoothLoft(doorGlassR, matCabGlass, sx < 0, 1.0, false));

        // Solid Dark Interior Door Cards strictly between cab front arch & cab back!
        const dc = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.76, 1.76), matInteriorDk);
        dc.position.set(sx * 0.796, 0.64, 0.14); chassis.add(dc);
        const engApron = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.44, 1.05), matInteriorDk);
        engApron.position.set(sx * 0.60, 0.64, 1.64); chassis.add(engApron);
      }

      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.76, 0.08), matInteriorDk); fw.position.set(0, 0.64, 1.02); chassis.add(fw);
      const cabBackIn = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.76, 0.06), matInteriorDk); cabBackIn.position.set(0, 0.64, -0.74); chassis.add(cabBackIn);
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.075, 4.72), matMatteBlk); floorSpine.position.set(0, 0.275, 0.02); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.075, 1.78), matMatteBlk); floorMid.position.set(0, 0.275, 0.16); chassis.add(floorMid);
      const underSpare = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.22, 16), matRubber); underSpare.position.set(0, 0.24, -1.92); chassis.add(underSpare);

      // ----------------------------------------------------------------------
      // 7. VERTICAL STACKED WRAP-AROUND HILUX TAILLIGHTS & GLEAMING CHROME STEP BUMPER!
      //    (image_253f9e.jpg, image_253fbf.jpg, image_253fdc.jpg!)
      // ----------------------------------------------------------------------
      for (const sx of [-1, 1]) {
        const tMat = sx < 0 ? matTaillightL : matTaillightR;
        // Wrap-around vertical stacked taillight pod wrapping seamlessly around rear bed corner!
        const tlGrp = new THREE.Group();
        tlGrp.position.set(sx * 0.846, 0.795, -2.495);
        // Dark outer gasket frame
        tlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.395, 0.155), matLampBezel));
        // Upper Ruby-Red Brake/Tail Chamber (wraps onto side!)
        const upRed = new THREE.Mesh(new THREE.BoxGeometry(0.138, 0.145, 0.150), tMat);
        upRed.position.set(sx * 0.008, 0.115, -0.008); tlGrp.add(upRed);
        // Middle Clear-Chrome Reverse & Turn Chamber!
        const midClr = new THREE.Mesh(new THREE.BoxGeometry(0.138, 0.125, 0.150), matClearChrome);
        midClr.position.set(sx * 0.008, -0.020, -0.008); tlGrp.add(midClr);
        const revStrip = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.052, 0.020), matReverse);
        revStrip.position.set(sx * -0.005, -0.042, -0.078); tlGrp.add(revStrip);
        const ambSig = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.048, 0.020), matBlinker);
        ambSig.position.set(sx * -0.005, 0.012, -0.078); tlGrp.add(ambSig);
        // Lower Ruby-Red Reflector Chamber!
        const loRed = new THREE.Mesh(new THREE.BoxGeometry(0.138, 0.095, 0.150), tMat);
        loRed.position.set(sx * 0.008, -0.135, -0.008); tlGrp.add(loRed);
        chassis.add(tlGrp);
      }

      // ICONIC GLEAMING CHROME HILUX REAR STEP BUMPER w/ Recessed Black Center License-Plate Step (image_253fdc.jpg!)
      for (const sx of [-1, 1]) {
        const chWing = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.175, 0.22), matBrightChrome);
        chWing.position.set(sx * 0.62, 0.455, -2.545); chWing.castShadow = true; chassis.add(chWing);
        const chCorner = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.175, 0.24), matBrightChrome);
        chCorner.position.set(sx * 0.892, 0.455, -2.475); chassis.add(chCorner);
        const wingPad = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.024, 0.20), matMatteBlk);
        wingPad.position.set(sx * 0.62, 0.550, -2.545); chassis.add(wingPad);
      }
      // Recessed Matte-Black Center Bumper Step & Plate Alcove between left & right chrome wings!
      const stepCenter = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.155, 0.18), matMatteBlk);
      stepCenter.position.set(0, 0.455, -2.515); chassis.add(stepCenter);
      const stepTop = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.026, 0.20), matJetBlack);
      stepTop.position.set(0, 0.542, -2.535); chassis.add(stepTop);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.27, 0.78);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("hilux", { arch: "overland", style: "overland_util",  rhd: true,  beltY: 1.01, roofY: 1.64, seatZ:  0.22, yFloor: 0.56, cabW: 1.56, windZ: 0.90, windY: 1.33, windTilt: -0.66, dashDrop: 0.065, dashBack: 0.05 });
