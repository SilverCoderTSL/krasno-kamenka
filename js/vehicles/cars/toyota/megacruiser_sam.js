// ============================================================================
// js/vehicles/cars/toyota/megacruiser_sam.js — Oregga Mammoth "Type-93" Kin-SAM
// Built directly on top of the 1:1 sculpted Oregga Mammoth BXD20 (mega_cruiser):
//   • Reuses the full 1:1 Mega Cruiser chassis, cab, portal axles & cockpit
//   • Applies authentic JGSDF 3-tone woodland camouflage onto the body paint
//   • Reinforced rear roof turret deck + twin angled front whip antennas
//   • Iconic Type-93 "Closed Arrow" Turret: Twin 4-cell square missile pods
//     (8× depleting Type-91 missiles) flanking a central EO/IR + laser head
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
    const g = c.getContext("2d");
    g.fillStyle = "#3e4d34"; // JGSDF olive green base
    g.fillRect(0, 0, 256, 256);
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
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    KK._jgsdfCamoTex = tex;
    return tex;
  }

  KK.VehicleBuilder.registerCar("megacruiser_sam", function (ctx) {
    const camoTex = makeJgsdfCamoTex();
    if (ctx.matPaint && camoTex) {
      ctx.matPaint.color.setHex(0xffffff);
      ctx.matPaint.map = camoTex;
      ctx.matPaint.needsUpdate = true;
    }

    // Reuse the full 1:1 sculpted Oregga Mammoth BXD20 (mega_cruiser) builder!
    const baseFn = KK.VehicleBuilder._carBuilders && KK.VehicleBuilder._carBuilders.mega_cruiser;
    if (typeof baseFn === "function") {
      baseFn.call(this, ctx);
    }

    // Re-apply matte military finish after mega_cruiser sets gloss roughness
    if (ctx.matPaint) {
      ctx.matPaint.roughness = 0.78;
      ctx.matPaint.metalness = 0.14;
      ctx.matPaint.needsUpdate = true;
    }

    const { chassis, matDark } = ctx;
    const matPod    = new THREE.MeshStandardMaterial({ color: 0x2b3228, roughness: 0.68, metalness: 0.32 });
    const matSteel  = new THREE.MeshStandardMaterial({ color: 0x262b30, roughness: 0.50, metalness: 0.72 });
    const matLensIR = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, emissive: 0x312e81, emissiveIntensity: 0.45, roughness: 0.10, metalness: 0.90 });
    const matLensTV = new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x78350f, emissiveIntensity: 0.35, roughness: 0.14, metalness: 0.85 });
    const matMslTip = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.35, metalness: 0.60 });

    // Reinforced roof turret mounting platform + twin front whip antennas
    const mountStatic = new THREE.Group();
    const deckPlate = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.10, 1.88), matPod);
    deckPlate.position.set(0, 1.89, -1.24);
    mountStatic.add(deckPlate);
    const turRing = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.12, 18), matSteel);
    turRing.position.set(0, 1.98, -1.26);
    mountStatic.add(turRing);
    for (const sx of [-1, 1]) {
      const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.016, 1.72, 6), matSteel);
      whip.position.set(sx * 0.92, 1.62, 2.38);
      whip.rotation.set(-0.34, 0, sx * 0.16);
      mountStatic.add(whip);
    }
    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(mountStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    chassis.add(mountStatic);

    // ICONIC JGSDF TYPE-93 "CLOSED ARROW" 8-CELL KIN-SAM TURRET (360° SLEW!)
    const shilkaTurretPivot = new THREE.Group();
    shilkaTurretPivot.position.set(0, 2.04, -1.26);
    chassis.add(shilkaTurretPivot);

    const turBase = new THREE.Group();
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.72), matPod);
    ped.position.set(0, 0.26, 0);
    turBase.add(ped);
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.18, 0.24), matSteel);
    crossBar.position.set(0, 0.62, 0);
    turBase.add(crossBar);
    for (const sx of [-0.50, 0.50]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.30), matPod);
      strut.position.set(sx, 0.52, 0);
      turBase.add(strut);
    }
    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(turBase, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    shilkaTurretPivot.add(turBase);

    // Elevating Launcher Assembly: Central Rectangular EO/IR Sensor Head + Twin 4-Cell Square Missile Pods
    const shilkaGunPitch = new THREE.Group();
    shilkaGunPitch.position.set(0, 0.70, 0);
    shilkaTurretPivot.add(shilkaGunPitch);

    const launchStatic = new THREE.Group();
    const eoBox = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.50, 0.72), matPod);
    eoBox.position.set(0, 0.14, 0.08);
    launchStatic.add(eoBox);
    const flirRing = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16), matSteel);
    flirRing.rotation.x = Math.PI * 0.5; flirRing.position.set(-0.10, 0.08, 0.45);
    launchStatic.add(flirRing);
    const flirLens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 16), matLensIR);
    flirLens.rotation.x = Math.PI * 0.5; flirLens.position.set(-0.10, 0.08, 0.48);
    launchStatic.add(flirLens);
    const tvLens = new THREE.Mesh(new THREE.CylinderGeometry(0.070, 0.070, 0.05, 14), matLensTV);
    tvLens.rotation.x = Math.PI * 0.5; tvLens.position.set(0.13, 0.22, 0.46);
    launchStatic.add(tvLens);
    const lrfLens = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.05, 10), matLensIR);
    lrfLens.rotation.x = Math.PI * 0.5; lrfLens.position.set(0.14, 0.06, 0.46);
    launchStatic.add(lrfLens);
    for (const sx of [-0.14, 0.14]) {
      const iff = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.10), matSteel);
      iff.position.set(sx, 0.49, -0.06);
      launchStatic.add(iff);
    }

    // Twin 4-Cell Square SAM Pods (8 visibly depleting Type-91 missiles!)
    const shilkaSamTips = [];
    const shilkaSamMissiles = [];
    for (const podSide of [-1, 1]) {
      const px = podSide * 0.76;
      const podShell = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 1.54), matPod);
      podShell.position.set(px, 0.14, 0.04);
      launchStatic.add(podShell);
      const podFrameF = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.58, 0.08), matSteel);
      podFrameF.position.set(px, 0.14, 0.79);
      launchStatic.add(podFrameF);
      const podFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.58, 0.08), matSteel);
      podFrameR.position.set(px, 0.14, -0.71);
      launchStatic.add(podFrameR);

      for (const cy of [0.11, -0.11]) {
        for (const cx of [-0.10, 0.10]) {
          const cellRecess = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.06), matDark || matSteel);
          cellRecess.position.set(px + cx, 0.14 + cy, 0.82);
          launchStatic.add(cellRecess);

          const msl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), matMslTip);
          msl.position.set(px + cx, 0.14 + cy, 0.85);
          shilkaGunPitch.add(msl);
          shilkaSamMissiles.push(msl);

          const tip = new THREE.Object3D();
          tip.position.set(px + cx, 0.14 + cy, 0.95);
          shilkaGunPitch.add(tip);
          shilkaSamTips.push(tip);
        }
      }
    }

    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(launchStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    shilkaGunPitch.add(launchStatic);

    Object.assign(ctx, {
      shilkaTurretPivot, shilkaGunPitch, shilkaSamTips, shilkaSamMissiles,
      plateText: "JGSDF-93"
    });
  });

  if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
    KK.CockpitBuilder.registerConfig("megacruiser_sam", {
      arch: "military", style: "military_apc", rhd: true,
      beltY: 1.14, roofY: 1.76, seatZ: 0.18, yFloor: 0.66, cabW: 1.82, windZ: 0.90, windY: 1.44, windTilt: -0.24, dashDrop: 0.055, dashBack: 0.04, splitWind: false
    });
  }
})();
