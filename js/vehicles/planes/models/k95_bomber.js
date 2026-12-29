// ============================================================================
// js/vehicles/planes/models/k95_bomber.js — K-95 "Medved" (Tu-95MS Bear)
//   • High-detail strategic turboprop heavy carpet bomber:
//     - Procedural 1024×1024 bare-aluminum riveted Soviet bomber panel texture
//     - Chin "Obzor" mushroom radome, IFR nose probe, framed greenhouse cockpit
//     - 35° swept high-aspect wings w/ boundary-layer fences & landing-gear pods
//     - 4× massive NK-12 turboprop nacelles w/ chin oil coolers, exhaust stubs
//       & 8× contra-rotating 4-blade spinning propellers!
//     - Glazed twin-23mm AM-23 tail-gunner blister & red tactical wing stars!
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.PlaneModels = KK.PlaneModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  KK.PlaneModels.register("k95_bomber", function build_k95_bomber(ctx) {
    const {
      exteriorGroup, matBodyAlt, matAcc, matDark, matChrome, matTi, matGlass, matRoundel,
      ailerons, elevators, rudders, airbrakes, bombBayDoors, bombBayRotary,
      addOleoGear, addNavLights, addDetailedCockpit, addInternalXrayModules,
      addPropeller, addWingTrailingSurface, addFinTrailingRudder
    } = ctx;

    // Procedural 1024×1024 Bare-Metal Soviet Aluminum Panels & Rivets
    const makeBearMetalTex = () => {
      if (typeof document === "undefined") return null;
      const cv = document.createElement("canvas");
      cv.width = 1024; cv.height = 1024;
      const c = cv.getContext("2d");
      c.fillStyle = "#9ca3af";
      c.fillRect(0, 0, 1024, 1024);
      const tones = ["#a8b0bc", "#8e96a3", "#b2bac6", "#848c99"];
      for (let y = 0; y < 1024; y += 128) {
        for (let x = 0; x < 1024; x += 128) {
          c.fillStyle = tones[((x >> 7) + (y >> 7) * 3) % tones.length];
          c.fillRect(x, y, 128, 128);
        }
      }
      c.strokeStyle = "rgba(30, 41, 59, 0.45)";
      c.lineWidth = 2.0;
      for (let p = 0; p <= 1024; p += 128) {
        c.beginPath(); c.moveTo(p, 0); c.lineTo(p, 1024); c.stroke();
        c.beginPath(); c.moveTo(0, p); c.lineTo(1024, p); c.stroke();
      }
      c.fillStyle = "rgba(15, 23, 42, 0.36)";
      for (let y = 8; y < 1024; y += 128) {
        for (let x = 10; x < 1024; x += 16) c.fillRect(x, y, 2, 2);
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 3);
      tex.anisotropy = 4;
      return tex;
    };
    const matBear = new THREE.MeshStandardMaterial({
      color: 0xd1d5db, map: makeBearMetalTex(), roughness: 0.34, metalness: 0.62
    });

    // 1. Long Slender Tubular Soviet Bomber Fuselage (37m length)
    exteriorGroup.add(this._makeLoftedFuselage([
      [ 18.6,  1.45, 0.34, 0.34, 0.34, 0.0 ],
      [ 16.6,  1.52, 1.20, 1.16, 1.14, 0.05],
      [ 12.2,  1.72, 1.50, 1.56, 1.50, 0.06],
      [  2.0,  1.76, 1.54, 1.60, 1.54, 0.06],
      [ -9.0,  1.80, 1.40, 1.44, 1.38, 0.05],
      [-15.2,  1.94, 0.90, 0.98, 0.90, 0.03],
      [-18.8,  2.08, 0.38, 0.48, 0.38, 0.0 ]
    ], 22, matBear, { zF: 15.0, zR: 11.2, yFloor: 1.98, halfW: 1.26 }));

    // Chin Obzor mushroom radome, IFR refueling probe, forward-sloping sculpted cockpit & dorsal astro-dome
    const chinRadome = new THREE.Mesh(new THREE.SphereGeometry(0.96, 14, 10), matDark);
    chinRadome.scale.set(1.05, 0.68, 1.85); chinRadome.position.set(0, 0.68, 15.9); exteriorGroup.add(chinRadome);
    const ifrProbe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.4, 8), matChrome);
    ifrProbe.rotation.x = Math.PI * 0.46; ifrProbe.position.set(0, 2.18, 18.8); exteriorGroup.add(ifrProbe);

    exteriorGroup.add(this._makeSculptedCanopy(15.0, 11.4, 2.56, 1.24, 0.78, matGlass, matDark, 3));
    addDetailedCockpit(13.1, 2.30, true, "side");

    const astroDome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), matGlass);
    astroDome.position.set(0, 3.28, 9.2); exteriorGroup.add(astroDome);

    // Glazed Tail-Gunner Station + Twin 23mm AM-23 Tail Cannons
    const tailTurret = new THREE.Mesh(new THREE.SphereGeometry(0.60, 12, 10), matGlass);
    tailTurret.position.set(0, 2.15, -18.7); exteriorGroup.add(tailTurret);
    for (const bx of [-0.14, 0.14]) {
      const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.45, 6), matDark);
      gun.rotation.x = Math.PI * 0.5; gun.position.set(bx, 2.10, -19.65); exteriorGroup.add(gun);
    }

    // 2. Swept High-Aspect Wings (42m span) + Boundary-Layer Fences + 4× NK-12 Contra-Rotating Turboprops!
    for (const s of [-1, 1]) {
      const wing = this._makeExtrudedWing(5.3, 1.65, 20.8, 8.6, 0.44, matBear);
      wing.scale.x = s; wing.position.set(0, 2.15, 2.6); exteriorGroup.add(wing);

      // Wing boundary-layer fences + aft landing gear fairing pods
      for (const fx of [7.8, 14.2]) {
        const fence = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 3.2), matTi);
        fence.position.set(s * fx, 2.48, 1.2 - fx * 0.36); exteriorGroup.add(fence);
      }
      const gearPod = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.52, 5.8, 10), matBear);
      gearPod.rotation.x = Math.PI * 0.5; gearPod.position.set(s * 5.2, 1.72, -1.6); exteriorGroup.add(gearPod);

      const star = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.04, 5), matRoundel || matAcc);
      star.position.set(s * 15.2, 2.42, -3.8); exteriorGroup.add(star);

      const ail = addWingTrailingSurface(0, 2.22, 2.6, s, 5.3, 1.65, 20.8, 8.6, 0.62, 0.94, 0.84, 0.14, matAcc);
      ailerons.push({ mesh: ail, side: s });
      const flap = addWingTrailingSurface(0, 2.22, 2.6, s, 5.3, 1.65, 20.8, 8.6, 0.14, 0.58, 0.96, 0.16, matBodyAlt);
      airbrakes.push({ mesh: flap, axis: "x", openAngle: -0.68 });

      // Inner & Outer NK-12 Turboprop Nacelles w/ Chin Oil Cooler Scoops & Exhaust Pipes
      for (const [ex, ez] of [[5.2, 2.4], [10.8, -0.2]]) {
        const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.70, 0.84, 6.4, 14), matBear);
        nac.rotation.x = Math.PI * 0.5; nac.position.set(s * ex, 1.92, ez + 1.1); exteriorGroup.add(nac);
        const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 1.85), matDark);
        scoop.position.set(s * ex, 1.25, ez + 2.35); exteriorGroup.add(scoop);
        const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.25, 10), matTi);
        exh.rotation.x = Math.PI * 0.5; exh.position.set(s * ex, 1.88, ez - 2.35); exteriorGroup.add(exh);
        const noseSpin = new THREE.Mesh(new THREE.ConeGeometry(0.60, 1.15, 14), matChrome);
        noseSpin.rotation.x = Math.PI * 0.5; noseSpin.position.set(s * ex, 1.92, ez + 4.75); exteriorGroup.add(noseSpin);
        // Contra-rotating twin 4-blade propeller discs per engine!
        addPropeller(s * ex, 1.92, ez + 4.42, 2.60, 4);
        addPropeller(s * ex, 1.92, ez + 3.92, 2.50, 4);
      }
    }

    // 3. Swept Vertical Fin + Low-Mounted Swept Horizontal Stabilizers
    const vFin = this._makeExtrudedTailFin(5.9, 2.45, 7.4, 3.9, 0.36, matBear);
    vFin.position.set(0, 2.4, -14.6); exteriorGroup.add(vFin);
    const rud = addFinTrailingRudder(0, 2.4, -14.6, 5.9, 2.45, 7.4, 3.9, 1.18, 0.20, matAcc);
    rudders.push(rud);

    for (const s of [-1, 1]) {
      const hSt = this._makeExtrudedWing(3.3, 1.22, 7.1, 2.85, 0.24, matBear);
      hSt.scale.x = s; hSt.position.set(0, 2.65, -15.6); exteriorGroup.add(hSt);
      const elev = addWingTrailingSurface(0, 2.72, -15.6, s, 3.3, 1.22, 7.1, 2.85, 0.08, 0.92, 0.72, 0.14, matAcc);
      elevators.push({ mesh: elev, isCanard: false });
    }

    // 4. Animated Opening Ventral Bomb Bay Doors + Internal Rotary FAB-500 Drum (Opens in BOMB/AGM mode!)
    const bayCavity = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.56, 8.8), matDark);
    bayCavity.position.set(0, 0.44, 0.2); exteriorGroup.add(bayCavity);
    if (bombBayRotary) {
      const rotGrp = new THREE.Group();
      rotGrp.position.set(0, 0.54, 0.2);
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 7.6, 8), matTi);
      axle.rotation.x = Math.PI * 0.5; rotGrp.add(axle);
      const bGeo = new THREE.CylinderGeometry(0.17, 0.13, 2.2, 8);
      bGeo.rotateX(Math.PI * 0.5);
      for (let bi = 0; bi < 6; bi++) {
        const ang = (bi / 6) * Math.PI * 2;
        for (const bz of [-2.0, 2.0]) {
          const bm = new THREE.Mesh(bGeo, matBodyAlt);
          bm.position.set(Math.cos(ang) * 0.52, Math.sin(ang) * 0.52, bz);
          rotGrp.add(bm);
        }
      }
      exteriorGroup.add(rotGrp);
      bombBayRotary.push(rotGrp);
    }
    if (bombBayDoors) {
      for (const side of [-1, 1]) {
        const piv = new THREE.Group();
        piv.position.set(side * 1.06, 0.22, 0.2);
        const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.11, 9.0), matBear);
        doorLeaf.position.set(-side * 0.52, 0, 0);
        piv.add(doorLeaf);
        const innerRib = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.06, 8.6), matDark);
        innerRib.position.set(-side * 0.52, 0.06, 0);
        piv.add(innerRib);
        exteriorGroup.add(piv);
        bombBayDoors.push({ pivot: piv, side });
      }
    }

    // 5. Retractable 4-Wheel Heavy Bogie Gear + Nav Lights + Museum-Grade 4-Engine NK-12 Turboprop + Bomb Bay X-Ray
    addOleoGear(0, 0.35, 13.4, 3.05, 0.52, true, "nose", false, { bogie: 2, foldAxis: "x", foldSign: -1 });
    addOleoGear(-5.2, 0.40, 0.6, 3.15, 0.58, true, "left", false, { bogie: 4, foldAxis: "x", foldSign: -1 });
    addOleoGear( 5.2, 0.40, 0.6, 3.15, 0.58, true, "right", false, { bogie: 4, foldAxis: "x", foldSign: -1 });
    addNavLights(20.9, 2.22, -5.8, -19.0, 9.6, 18.6, 1.0);
    addInternalXrayModules({
      engType: "turboprop", twinEng: true, engX: 5.2, engR: 0.62, engLen: 6.2, engY: 1.92, engZ: 3.5,
      quadEngines: [
        { x:  10.8, y: 1.92, z:  0.9, modKey: "engine1" },
        { x:   5.2, y: 1.92, z:  3.5, modKey: "engine2" },
        { x:  -5.2, y: 1.92, z:  3.5, modKey: "engine3" },
        { x: -10.8, y: 1.92, z:  0.9, modKey: "engine4" }
      ],
      fuelW: 2.6, fuelH: 0.85, fuelL: 11.8, fuelY: 2.15, fuelZ: 0.2, wingFuelSpan: 15.2,
      wing: { x0: 1.5, y: 2.2, z: 2.6, rootChord: 5.3, tipChord: 1.65, span: 20.8, sweep: 8.6 },
      tailFin: { twin: false, x: 0, y: 2.4, z: -14.6, h: 7.4, sweep: 3.9 },
      sensorType: "aesa", radarZ: 15.9, radarY: 0.85, noseZ: 18.4, tailZ: -18.4,
      bulkW: 1.52, bulkH: 1.52, bulkY: 1.76
    });
  });
})();
