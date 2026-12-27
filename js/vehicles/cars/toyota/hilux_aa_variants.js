// ============================================================================
// js/vehicles/cars/toyota/hilux_aa_variants.js — Oregga Taurus N70 Technicals:
//   • hilux_aa:  360° Bed-Mounted Twin 14.5mm KPV / ZPU-2 Heavy Anti-Air MG
//   • hilux_sam: 360° Bed-Mounted Quad Strela-2M IR Ground-to-Air SAM Pedestal
// ============================================================================
window.KK = window.KK || {};
KK.VehicleBuilder = KK.VehicleBuilder || {};

(function () {
  "use strict";

  function buildHiluxTechnicalBase(ctx) {
    // Reuse the full 1:1 Oregga Taurus N70 pickup chassis & cockpit!
    const baseFn = KK.VehicleBuilder._carBuilders && KK.VehicleBuilder._carBuilders.hilux;
    if (typeof baseFn === "function") {
      baseFn.call(this, ctx);
    }
    const { chassis, matDark, matMetal } = ctx;
    const matCrate = new THREE.MeshStandardMaterial({ color: 0x4b5336, roughness: 0.88, metalness: 0.14 });
    const matSteel = matMetal || new THREE.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.48, metalness: 0.72 });
    const matGun   = new THREE.MeshStandardMaterial({ color: 0x1e2329, roughness: 0.42, metalness: 0.82 });

    // Welded steel reinforcement plate & heavy ammo crates in pickup bed
    const bedGrp = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.06, 1.56), matSteel);
    plate.position.set(0, 0.68, -1.66);
    bedGrp.add(plate);
    for (const sx of [-0.48, 0.48]) {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.66), matCrate);
      crate.position.set(sx, 0.82, -2.02);
      bedGrp.add(crate);
    }
    // Tubular steel pedestal base welded to bed floor
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.64, 12), matGun);
    ped.position.set(0, 1.00, -1.62);
    bedGrp.add(ped);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.08, 16), matSteel);
    ring.position.set(0, 1.34, -1.62);
    bedGrp.add(ring);

    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(bedGrp, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    chassis.add(bedGrp);
    return { matCrate, matSteel, matGun, matDark };
  }

  // 1. HILUX-AA (TWIN 14.5mm KPV / ZPU-2 HEAVY ANTI-AIR MG)
  KK.VehicleBuilder.registerCar("hilux_aa", function (ctx) {
    const { matCrate, matSteel, matGun } = buildHiluxTechnicalBase.call(this, ctx);
    const { chassis } = ctx;
    const matOlive = new THREE.MeshStandardMaterial({ color: 0x454c37, roughness: 0.76, metalness: 0.30 });
    const matBrass = new THREE.MeshStandardMaterial({ color: 0xb89640, roughness: 0.38, metalness: 0.84 });
    const matFlash = new THREE.MeshBasicMaterial({ color: 0xffc83d, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false });

    const shilkaTurretPivot = new THREE.Group();
    shilkaTurretPivot.position.set(0, 1.38, -1.62);
    chassis.add(shilkaTurretPivot);

    // Turret traverse yoke, gunner seat, foot pedals & angled splinter gun shield
    const turStatic = new THREE.Group();
    const baseDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.08, 14), matOlive);
    turStatic.add(baseDeck);
    for (const sx of [-0.26, 0.26]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.36), matOlive);
      cheek.position.set(sx, 0.32, 0.04);
      turStatic.add(cheek);
    }
    // Gunner's tubular seat behind the mount
    const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.42, 8), matSteel);
    seatPost.position.set(0, 0.22, -0.44);
    turStatic.add(seatPost);
    const seatPad = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.34), matGun);
    seatPad.position.set(0, 0.44, -0.44);
    turStatic.add(seatPad);
    // Light angled splinter shield
    const shieldL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.54, 0.035), matOlive);
    shieldL.position.set(-0.34, 0.48, 0.26); shieldL.rotation.x = -0.18; shieldL.rotation.y = 0.22;
    turStatic.add(shieldL);
    const shieldR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.54, 0.035), matOlive);
    shieldR.position.set( 0.34, 0.48, 0.26); shieldR.rotation.x = -0.18; shieldR.rotation.y = -0.22;
    turStatic.add(shieldR);
    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(turStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    shilkaTurretPivot.add(turStatic);

    // Elevating Twin 14.5mm KPV Cradle
    const shilkaGunPitch = new THREE.Group();
    shilkaGunPitch.position.set(0, 0.54, 0.06);
    shilkaTurretPivot.add(shilkaGunPitch);

    const gunStatic = new THREE.Group();
    const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.20, 0.72), matGun);
    gunStatic.add(cradle);
    // Spiderweb AA ring sight
    const sightStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.24, 6), matSteel);
    sightStem.position.set(0, 0.22, 0.14);
    gunStatic.add(sightStem);
    const sightRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.010, 6, 16), matSteel);
    sightRing.position.set(0, 0.34, 0.14);
    gunStatic.add(sightRing);

    const shilkaBarrels = [];
    const shilkaFlashes = [];
    const shilkaMuzzleTips = [];

    for (const sx of [-0.15, 0.15]) {
      // Side ammo drum + brass feed chute
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.14, 12), matCrate);
      drum.rotation.z = Math.PI * 0.5;
      drum.position.set(sx * 2.35, 0.04, -0.02);
      gunStatic.add(drum);
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.12), matBrass);
      belt.position.set(sx * 1.45, 0.06, -0.02);
      gunStatic.add(belt);

      // Recoiling barrel assembly
      const bGrp = new THREE.Group();
      const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 0.68, 10), matSteel);
      jacket.rotation.x = Math.PI * 0.5; jacket.position.set(sx, 0, 0.68);
      bGrp.add(jacket);
      const bbl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.030, 1.32, 10), matGun);
      bbl.rotation.x = Math.PI * 0.5; bbl.position.set(sx, 0, 1.54);
      bGrp.add(bbl);
      const fh = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 8), matGun);
      fh.rotation.x = -Math.PI * 0.5; fh.position.set(sx, 0, 2.26);
      bGrp.add(fh);
      if (KK.mergeStaticGroup) {
        KK.mergeStaticGroup(bGrp, null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
      }
      shilkaGunPitch.add(bGrp);
      shilkaBarrels.push(bGrp);

      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 7), matFlash);
      fl.rotation.x = Math.PI * 0.5;
      fl.position.set(sx, 0, 2.68);
      fl.visible = false;
      shilkaGunPitch.add(fl);
      shilkaFlashes.push(fl);

      const tip = new THREE.Object3D();
      tip.position.set(sx, 0, 2.34);
      shilkaGunPitch.add(tip);
      shilkaMuzzleTips.push(tip);
    }

    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(gunStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    shilkaGunPitch.add(gunStatic);

    Object.assign(ctx, { shilkaTurretPivot, shilkaGunPitch, shilkaBarrels, shilkaFlashes, shilkaMuzzleTips });
  });

  // 2. HILUX-SAM (QUAD STRELA-2M IR GROUND-TO-AIR SAM PEDESTAL)
  KK.VehicleBuilder.registerCar("hilux_sam", function (ctx) {
    const { matSteel, matGun } = buildHiluxTechnicalBase.call(this, ctx);
    const { chassis } = ctx;
    const matTube  = new THREE.MeshStandardMaterial({ color: 0x3b4a30, roughness: 0.72, metalness: 0.28 });
    const matRed   = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45, metalness: 0.35 });
    const matOptic = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.45, roughness: 0.14, metalness: 0.85 });

    const shilkaTurretPivot = new THREE.Group();
    shilkaTurretPivot.position.set(0, 1.38, -1.62);
    chassis.add(shilkaTurretPivot);

    // Pedestal traverse fork & operator seat
    const turStatic = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.09, 14), matTube);
    turStatic.add(base);
    for (const sx of [-0.22, 0.22]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.54, 0.24), matSteel);
      arm.position.set(sx, 0.30, 0);
      turStatic.add(arm);
    }
    const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.42, 8), matSteel);
    seatPost.position.set(0, 0.22, -0.44);
    turStatic.add(seatPost);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.32), matGun);
    seat.position.set(0, 0.44, -0.44);
    turStatic.add(seat);
    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(turStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    shilkaTurretPivot.add(turStatic);

    // Elevating Quad Strela-2M Launcher Rack + Central Optical Seeker
    const shilkaGunPitch = new THREE.Group();
    shilkaGunPitch.position.set(0, 0.56, 0);
    shilkaTurretPivot.add(shilkaGunPitch);

    const rackStatic = new THREE.Group();
    const beam = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 0.22), matSteel);
    rackStatic.add(beam);
    // Central optical/IR seeker sight box
    const optBox = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.38), matGun);
    optBox.position.set(0, 0.18, 0.04);
    rackStatic.add(optBox);
    const optLens = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 12), matOptic);
    optLens.rotation.x = Math.PI * 0.5;
    optLens.position.set(0, 0.18, 0.24);
    rackStatic.add(optLens);

    const shilkaSamTips = [];
    const shilkaSamMissiles = [];
    const tubePos = [[-0.44, 0.16], [0.44, 0.16], [-0.44, -0.08], [0.44, -0.08]];
    for (let i = 0; i < 4; i++) {
      const [tx, ty] = tubePos[i];
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 1.52, 12), matTube);
      tube.rotation.x = Math.PI * 0.5;
      tube.position.set(tx, ty, 0.08);
      rackStatic.add(tube);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.12, 12), matGun);
      collar.rotation.x = Math.PI * 0.5;
      collar.position.set(tx, ty, 0.80);
      rackStatic.add(collar);

      // Visible depleting Strela-2M missile nosecone inside each launch tube
      const msl = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.26, 10), matRed);
      msl.rotation.x = Math.PI * 0.5;
      msl.position.set(tx, ty, 0.86);
      shilkaGunPitch.add(msl);
      shilkaSamMissiles.push(msl);

      const tip = new THREE.Object3D();
      tip.position.set(tx, ty, 0.96);
      shilkaGunPitch.add(tip);
      shilkaSamTips.push(tip);
    }

    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(rackStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    shilkaGunPitch.add(rackStatic);

    Object.assign(ctx, { shilkaTurretPivot, shilkaGunPitch, shilkaSamTips, shilkaSamMissiles, plateText: "STRELA-2" });
  });

  if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
    const hiluxCockpit = { arch: "overland", style: "overland_util", rhd: true, beltY: 1.01, roofY: 1.64, seatZ: 0.22, yFloor: 0.56, cabW: 1.56, windZ: 0.90, windY: 1.33, windTilt: -0.66, dashDrop: 0.065, dashBack: 0.05 };
    KK.CockpitBuilder.registerConfig("hilux_aa", Object.assign({}, hiluxCockpit));
    KK.CockpitBuilder.registerConfig("hilux_sam", Object.assign({}, hiluxCockpit));
  }
})();
