// ============================================================================
// js/vehicles/cars/toyota/megacruiser_sam.js — Oregga Mammoth "Type-93" Kin-SAM
// Faithful JGSDF Type 93 "Closed Arrow" SAM Carrier on Mega Cruiser BXD10:
//   • Procedural JGSDF 3-tone woodland camouflage (olive / earth brown / charcoal)
//   • Wide squat 4WS portal-axle military utility chassis, X-stamped cab doors,
//     angled brush-guarded twin-headlight grille & twin front whip antennas
//   • Iconic Type-93 Rear Turret: Twin 4-cell square missile pods (8x depleting
//     Type-91 missiles!) flanking a central rectangular EO/IR + laser tracking head
// ============================================================================
window.KK = window.KK || {};
KK.VehicleBuilder = KK.VehicleBuilder || {};

(function () {
  "use strict";

  function makeJgsdfCamoTex() {
    if (KK._jgsdfCamoTex) return KK._jgsdfCamoTex;
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#3e4d34"; // JGSDF olive green base
    ctx.fillRect(0, 0, 256, 256);
    const blobs = [
      ["#4f3d2d", 42, 48, 56, 34, 0.3],
      ["#4f3d2d", 178, 72, 64, 38, -0.4],
      ["#4f3d2d", 96, 178, 72, 42, 0.2],
      ["#4f3d2d", 224, 210, 52, 36, -0.25],
      ["#222620", 120, 44, 42, 26, -0.3],
      ["#222620", 38, 152, 48, 28, 0.5],
      ["#222620", 196, 154, 44, 30, 0.15],
      ["#2d3826", 140, 118, 54, 28, -0.15]
    ];
    for (const [col, x, y, rx, ry, rot] of blobs) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    KK._jgsdfCamoTex = tex;
    return tex;
  }

  KK.VehicleBuilder.registerCar("megacruiser_sam", function (ctx) {
    const {
      chassis, vehicleId, spec, isLocal,
      matDark, matHeadlightL, matHeadlightR, matTaillightL, matTaillightR, matGlass
    } = ctx;

    const camoTex = makeJgsdfCamoTex();
    const matCamo   = new THREE.MeshStandardMaterial({ color: 0xffffff, map: camoTex, roughness: 0.78, metalness: 0.14 });
    const matOlive  = new THREE.MeshStandardMaterial({ color: 0x3b4733, roughness: 0.74, metalness: 0.22 });
    const matPod    = new THREE.MeshStandardMaterial({ color: 0x2b3228, roughness: 0.68, metalness: 0.32 });
    const matSteel  = new THREE.MeshStandardMaterial({ color: 0x262b30, roughness: 0.50, metalness: 0.72 });
    const matLensIR = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, emissive: 0x312e81, emissiveIntensity: 0.45, roughness: 0.10, metalness: 0.90 });
    const matLensTV = new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x78350f, emissiveIntensity: 0.35, roughness: 0.14, metalness: 0.85 });
    const matMslTip = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.35, metalness: 0.60 });

    const bodyStatic = new THREE.Group();
    const addBox = (w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
      bodyStatic.add(m);
      return m;
    };
    const addCyl = (rt, rb, h, seg, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
      m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
      bodyStatic.add(m);
      return m;
    };

    // 1. WIDE SQUAT MEGA CRUISER BXD10 CHASSIS, HOOD, BRUSH GUARD & 2-DOOR CAB
    // Heavy steel frame rails & wide underbody tub
    addBox(1.52, 0.26, 4.75, matSteel, 0, 0.56, 0.05);
    addBox(2.12, 0.42, 4.88, matCamo, 0, 0.92, 0.04);

    // Wide flared wheel-arch fenders & side steps
    for (const sx of [-1, 1]) {
      addBox(0.32, 0.12, 1.38, matCamo, sx * 0.96, 1.12,  1.72);
      addBox(0.32, 0.12, 1.38, matCamo, sx * 0.96, 1.12, -1.60);
      addBox(0.14, 0.06, 1.65, matSteel, sx * 1.04, 0.64,  0.12);
      // Side hood louver vents (distinctive JGSDF Mega Cruiser detail!)
      for (let v = 0; v < 4; v++) {
        addBox(0.04, 0.18, 0.05, matSteel, sx * 1.06, 1.16, 1.12 + v * 0.14, 0, 0, sx * 0.12);
      }
    }

    // Sloped wide military hood + recessed slatted grille + brush guard + twin round headlights
    addBox(1.88, 0.26, 1.56, matCamo, 0, 1.24, 1.66, 0.07, 0, 0);
    addBox(1.96, 0.36, 0.18, matSteel, 0, 0.72, 2.52); // Heavy front bumper
    addBox(1.36, 0.36, 0.08, matSteel, 0, 1.04, 2.46); // Grille recess
    for (let gx = -0.52; gx <= 0.53; gx += 0.26) {
      addBox(0.05, 0.34, 0.10, matCamo, gx, 1.04, 2.48);
    }
    // Brush guard bars & tow hooks
    addBox(1.72, 0.045, 0.045, matSteel, 0, 1.22, 2.54);
    addBox(1.72, 0.045, 0.045, matSteel, 0, 0.92, 2.54);
    for (const sx of [-1, 1]) {
      addCyl(0.11, 0.11, 0.08, 14, sx < 0 ? matHeadlightL : matHeadlightR, sx * 0.78, 1.06, 2.48, Math.PI * 0.5, 0, 0);
      addBox(0.08, 0.06, 0.06, matDark, sx * 0.95, 1.06, 2.48);
      // Twin angled front whip antennas (matching reference photo!)
      addCyl(0.012, 0.018, 1.75, 6, matSteel, sx * 0.88, 1.62, 2.42, -0.35, 0, sx * 0.18);
    }

    // Square 2-Door Military Cab w/ Flat Split Windshield & X-Stamped Doors
    addBox(1.98, 0.78, 1.52, matCamo, 0, 1.62, 0.28);
    addBox(1.94, 0.08, 1.58, matCamo, 0, 2.02, 0.26); // Flat roof
    // Angled flat windshield + central pillar
    addBox(1.74, 0.56, 0.06, matGlass, 0, 1.64, 1.04, -0.22, 0, 0);
    addBox(0.07, 0.58, 0.09, matCamo, 0, 1.64, 1.05, -0.22, 0, 0);
    for (const sx of [-1, 1]) {
      addBox(0.08, 0.62, 0.10, matCamo, sx * 0.92, 1.64, 1.03, -0.22, 0, 0);
      // Side cab window
      addBox(0.04, 0.48, 0.92, matGlass, sx * 1.00, 1.64, 0.24);
      // X-stamped armored door reinforcement
      addBox(0.04, 0.045, 0.62, matOlive, sx * 1.07, 1.02, 0.28,  0.65, 0, 0);
      addBox(0.04, 0.045, 0.62, matOlive, sx * 1.07, 1.02, 0.28, -0.65, 0, 0);
      // Side mirror arm & mirror
      addBox(0.18, 0.03, 0.03, matSteel, sx * 1.08, 1.74, 0.86);
      addBox(0.06, 0.22, 0.12, matSteel, sx * 1.16, 1.68, 0.86);
    }

    // Rear Open Utility Deck w/ Side Equipment Racks, Stowage Boxes & Tailgate
    addBox(2.04, 0.12, 2.08, matSteel, 0, 1.06, -1.46);
    for (const sx of [-1, 1]) {
      addBox(0.12, 0.34, 2.06, matCamo, sx * 1.02, 1.24, -1.46);
      // Side metal ladder/slat racks (visible in photo!)
      for (let rx = 0; rx < 3; rx++) {
        addBox(0.04, 0.03, 1.88, matSteel, sx * 1.10, 1.14 + rx * 0.11, -1.46);
      }
      // Taillights
      addBox(0.18, 0.10, 0.06, sx < 0 ? matTaillightL : matTaillightR, sx * 0.82, 0.94, -2.51);
    }
    addBox(1.98, 0.34, 0.12, matCamo, 0, 1.24, -2.46);
    addBox(1.96, 0.24, 0.16, matSteel, 0, 0.72, -2.50);

    // Tall rear comms whip antenna
    addCyl(0.012, 0.022, 2.45, 6, matSteel, -0.82, 2.38, -2.25);

    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(bodyStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    chassis.add(bodyStatic);

    // 2. ICONIC JGSDF TYPE-93 "CLOSED ARROW" 8-CELL KIN-SAM TURRET!
    const shilkaTurretPivot = new THREE.Group();
    shilkaTurretPivot.position.set(0, 1.12, -1.48);
    chassis.add(shilkaTurretPivot);

    const turBase = new THREE.Group();
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.94, 0.78), matPod);
    ped.position.set(0, 0.47, 0);
    turBase.add(ped);
    // Side yoke trunnion arms holding the twin 4-cell pods
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.22, 0.28), matSteel);
    crossBar.position.set(0, 1.08, 0);
    turBase.add(crossBar);
    for (const sx of [-0.52, 0.52]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.34), matPod);
      strut.position.set(sx, 0.96, 0);
      turBase.add(strut);
    }
    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(turBase, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    shilkaTurretPivot.add(turBase);

    // Elevating Launcher Assembly: Central Rectangular EO/IR Sensor Head + Twin 4-Cell Square Missile Pods!
    const shilkaGunPitch = new THREE.Group();
    shilkaGunPitch.position.set(0, 1.16, 0);
    shilkaTurretPivot.add(shilkaGunPitch);

    const launchStatic = new THREE.Group();
    // Central EO/IR/Laser Optical Tracking Box (exact match to photo!)
    const eoBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.74), matPod);
    eoBox.position.set(0, 0.16, 0.08);
    launchStatic.add(eoBox);
    // Large lower-left thermal FLIR lens + upper-right laser rangefinder & daylight TV lens
    const flirRing = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.08, 16), matSteel);
    flirRing.rotation.x = Math.PI * 0.5; flirRing.position.set(-0.10, 0.10, 0.46);
    launchStatic.add(flirRing);
    const flirLens = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.04, 16), matLensIR);
    flirLens.rotation.x = Math.PI * 0.5; flirLens.position.set(-0.10, 0.10, 0.49);
    launchStatic.add(flirLens);
    const tvLens = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.05, 14), matLensTV);
    tvLens.rotation.x = Math.PI * 0.5; tvLens.position.set(0.13, 0.24, 0.47);
    launchStatic.add(tvLens);
    const lrfLens = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.05, 10), matLensIR);
    lrfLens.rotation.x = Math.PI * 0.5; lrfLens.position.set(0.14, 0.08, 0.47);
    launchStatic.add(lrfLens);
    // Twin small dorsal IFF dipole blades on top of sensor box
    for (const sx of [-0.14, 0.14]) {
      const iff = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.10), matSteel);
      iff.position.set(sx, 0.52, -0.06);
      launchStatic.add(iff);
    }

    // Twin 4-Cell Square SAM Pods (left & right — 8 missiles total!)
    const shilkaSamTips = [];
    const shilkaSamMissiles = [];
    for (const podSide of [-1, 1]) {
      const px = podSide * 0.78;
      // Outer armored pod shell (2x2 rectangular canister cluster)
      const podShell = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 1.56), matPod);
      podShell.position.set(px, 0.16, 0.04);
      launchStatic.add(podShell);
      const podFrameF = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.60, 0.08), matSteel);
      podFrameF.position.set(px, 0.16, 0.80);
      launchStatic.add(podFrameF);
      const podFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.60, 0.08), matSteel);
      podFrameR.position.set(px, 0.16, -0.72);
      launchStatic.add(podFrameR);

      // 4 individual cells (2 cols x 2 rows) per pod
      for (const cy of [0.11, -0.11]) {
        for (const cx of [-0.10, 0.10]) {
          const cellRecess = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.06), matDark);
          cellRecess.position.set(px + cx, 0.16 + cy, 0.83);
          launchStatic.add(cellRecess);

          // Visible depleting Type-91 missile seeker dome inside each cell!
          const msl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), matMslTip);
          msl.position.set(px + cx, 0.16 + cy, 0.86);
          shilkaGunPitch.add(msl);
          shilkaSamMissiles.push(msl);

          const tip = new THREE.Object3D();
          tip.position.set(px + cx, 0.16 + cy, 0.96);
          shilkaGunPitch.add(tip);
          shilkaSamTips.push(tip);
        }
      }
    }

    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(launchStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    shilkaGunPitch.add(launchStatic);

    const cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
    Object.assign(ctx, {
      cockpit, shilkaTurretPivot, shilkaGunPitch, shilkaSamTips, shilkaSamMissiles,
      plateText: "JGSDF-93", hlY: 1.06, hlZ: 2.52, hlSpread: 0.78, roundHL: true
    });
  });

  if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
    KK.CockpitBuilder.registerConfig("megacruiser_sam", {
      arch: "military", style: "military_apc", rhd: true,
      beltY: 1.42, roofY: 1.98, seatZ: 0.15, yFloor: 0.82, cabW: 1.84, windZ: 1.04, windY: 1.62, windTilt: -0.22
    });
  }
})();
