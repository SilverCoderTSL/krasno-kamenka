// ============================================================================
// js/vehicles/planes/models/k160_bomber.js — K-160 "Belyy Lebed" (Tu-160M)
//   • High-detail supersonic strategic heavy carpet bomber:
//     - Procedural 1024×1024 anti-flash white panel-line/rivet canvas texture
//     - Blended wing-body chines, IFR nose probe, framed 4-crew cockpit canopy
//     - Variable-geometry swept wings with wing-glove fairings & flap tracks
//     - Twin under-root boundary-layer splitter boxes with 4× NK-32 afterburners
//     - Cruciform all-moving tail, ventral twin rotary bomb bays & red stars!
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.PlaneModels = KK.PlaneModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  KK.PlaneModels.register("k160_bomber", function build_k160_bomber(ctx) {
    const {
      exteriorGroup, matBodyAlt, matAcc, matDark, matChrome, matTi, matGlass, matRoundel,
      ailerons, elevators, rudders, airbrakes, bombBayDoors, bombBayRotary,
      addOleoGear, addNavLights, addDetailedCockpit, addInternalXrayModules,
      addJetNozzle, addWingTrailingSurface, addFinTrailingRudder
    } = ctx;

    // Procedural 1024×1024 Anti-Flash White Strategic Bomber Panel Lines & Rivets
    const makeWhiteSwanTex = () => {
      if (typeof document === "undefined") return null;
      const cv = document.createElement("canvas");
      cv.width = 1024; cv.height = 1024;
      const c = cv.getContext("2d");
      c.fillStyle = "#f1f5f9";
      c.fillRect(0, 0, 1024, 1024);
      // Subtle thermal tile tonal variation
      c.fillStyle = "rgba(203, 213, 225, 0.25)";
      for (let i = 0; i < 16; i++) {
        c.fillRect((i * 193) % 896, (i * 271) % 896, 128, 128);
      }
      c.strokeStyle = "rgba(51, 65, 85, 0.34)";
      c.lineWidth = 1.8;
      for (let p = 0; p <= 1024; p += 128) {
        c.beginPath(); c.moveTo(p, 0); c.lineTo(p, 1024); c.stroke();
        c.beginPath(); c.moveTo(0, p); c.lineTo(1024, p); c.stroke();
      }
      c.fillStyle = "rgba(71, 85, 105, 0.28)";
      for (let y = 8; y < 1024; y += 128) {
        for (let x = 12; x < 1024; x += 20) c.fillRect(x, y, 2, 2);
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 3);
      tex.anisotropy = 4;
      return tex;
    };
    const matSwan = new THREE.MeshStandardMaterial({
      color: 0xffffff, map: makeWhiteSwanTex(), roughness: 0.30, metalness: 0.24
    });
    const matRadome = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.14 });

    // 1. Sleek Blended-Body Supersonic Fuselage (38m length) + Dorsal Spine
    exteriorGroup.add(this._makeLoftedFuselage([
      [ 19.6,  1.22, 0.12, 0.12, 0.12, 0.0 ],
      [ 16.4,  1.30, 0.94, 0.84, 0.80, 0.10],
      [ 12.2,  1.56, 1.62, 1.50, 1.28, 0.18],
      [  5.0,  1.66, 2.55, 1.64, 1.42, 0.26],
      [ -6.8,  1.66, 2.38, 1.56, 1.36, 0.22],
      [-14.5,  1.76, 1.32, 1.18, 0.96, 0.10],
      [-19.2,  1.92, 0.32, 0.44, 0.32, 0.0 ]
    ], 24, matSwan, { zF: 14.2, zR: 10.0, yFloor: 1.94, halfW: 1.28 }));

    // Dielectric nose radome tip, supersonic pitot boom & retractable IFR probe fairing
    const noseTip = new THREE.Mesh(new THREE.ConeGeometry(0.58, 2.6, 14), matRadome);
    noseTip.rotation.x = Math.PI * 0.5; noseTip.position.set(0, 1.24, 18.6); exteriorGroup.add(noseTip);
    const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.095, 2.4, 8), matChrome);
    pitot.rotation.x = Math.PI * 0.5; pitot.position.set(0, 1.22, 20.8); exteriorGroup.add(pitot);

    // Sculpted 4-Crew Bomber Canopy + Anti-Glare Black Nose Panel
    const antiGlare = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 2.8), matDark);
    antiGlare.position.set(0, 2.40, 14.8); antiGlare.rotation.x = 0.16; exteriorGroup.add(antiGlare);
    exteriorGroup.add(this._makeSculptedCanopy(14.0, 10.2, 2.48, 1.26, 0.80, matGlass, matDark, 3));
    addDetailedCockpit(12.1, 2.22, true, "side");

    // Dorsal avionics spine & ANIMATED OPENING TWIN VENTRAL ROTARY BOMB BAYS (Swings open in BOMB/AGM mode!)
    const spine = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.48, 18.5), matSwan);
    spine.position.set(0, 3.12, -1.8); exteriorGroup.add(spine);
    const bayCavity = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.52, 11.4), matDark);
    bayCavity.position.set(0, 0.46, -1.2); exteriorGroup.add(bayCavity);
    // Visible internal rotary bomb drum loaded with 6× FAB-500M bombs inside the open bay!
    if (bombBayRotary) {
      const rotGrp = new THREE.Group();
      rotGrp.position.set(0, 0.56, -1.2);
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 9.8, 8), matTi);
      axle.rotation.x = Math.PI * 0.5; rotGrp.add(axle);
      const bGeo = new THREE.CylinderGeometry(0.18, 0.14, 2.3, 8);
      bGeo.rotateX(Math.PI * 0.5);
      for (let bi = 0; bi < 6; bi++) {
        const ang = (bi / 6) * Math.PI * 2;
        for (const bz of [-2.8, 2.4]) {
          const bm = new THREE.Mesh(bGeo, matBodyAlt);
          bm.position.set(Math.cos(ang) * 0.56, Math.sin(ang) * 0.56, bz);
          rotGrp.add(bm);
        }
      }
      exteriorGroup.add(rotGrp);
      bombBayRotary.push(rotGrp);
    }
    if (bombBayDoors) {
      for (const side of [-1, 1]) {
        const piv = new THREE.Group();
        piv.position.set(side * 1.12, 0.24, -1.2);
        const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.12, 11.6), matSwan);
        doorLeaf.position.set(-side * 0.55, 0, 0);
        piv.add(doorLeaf);
        const innerRib = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 11.2), matDark);
        innerRib.position.set(-side * 0.55, 0.07, 0);
        piv.add(innerRib);
        exteriorGroup.add(piv);
        bombBayDoors.push({ pivot: piv, side });
      }
    }

    // 2. Blended Wing-Glove Chines + Dramatic Swept Variable-Geometry Outer Wings (38m span)
    for (const s of [-1, 1]) {
      const glove = this._makeExtrudedWing(11.2, 7.0, 5.6, 4.4, 0.54, matSwan);
      glove.scale.x = s; glove.position.set(0, 1.66, 3.0); exteriorGroup.add(glove);

      const outerWing = this._makeExtrudedWing(5.4, 1.68, 14.6, 8.8, 0.36, matSwan);
      outerWing.scale.x = s; outerWing.position.set(s * 5.2, 1.66, -0.8); exteriorGroup.add(outerWing);

      // Wing pivot fairing seals + 3 underwing flap-track canoes per wing
      const pivotSeal = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.48, 4.6), matDark);
      pivotSeal.position.set(s * 5.3, 1.78, -0.2); exteriorGroup.add(pivotSeal);
      for (const fx of [8.2, 12.0, 15.6]) {
        const canoe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 2.4, 6), matBodyAlt);
        canoe.rotation.x = Math.PI * 0.5;
        canoe.position.set(s * fx, 1.44, -4.6 - (fx - 8.2) * 0.52);
        exteriorGroup.add(canoe);
      }

      // Red tactical star roundel on outer wings
      const star = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.04, 5), matRoundel || matAcc);
      star.position.set(s * 12.4, 1.88, -5.2); exteriorGroup.add(star);

      const ail = addWingTrailingSurface(s * 5.2, 1.72, -0.8, s, 5.4, 1.68, 14.6, 8.8, 0.58, 0.94, 0.84, 0.14, matAcc);
      ailerons.push({ mesh: ail, side: s });
      const flap = addWingTrailingSurface(s * 5.2, 1.72, -0.8, s, 5.4, 1.68, 14.6, 8.8, 0.12, 0.54, 0.94, 0.15, matBodyAlt);
      airbrakes.push({ mesh: flap, axis: "x", openAngle: -0.62 });

      // Twin side-by-side NK-32 supersonic engine box nacelles with splitter ramp & 4 afterburners!
      const nacBox = new THREE.Mesh(new THREE.BoxGeometry(2.82, 1.56, 11.2), matSwan);
      nacBox.position.set(s * 3.35, 0.84, -3.2); exteriorGroup.add(nacBox);
      const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.48, 2.2), matDark);
      splitter.position.set(s * 3.35, 0.84, 2.35); exteriorGroup.add(splitter);
      const intakeLip = new THREE.Mesh(new THREE.BoxGeometry(2.68, 1.36, 0.42), matDark);
      intakeLip.position.set(s * 3.35, 0.84, 2.45); exteriorGroup.add(intakeLip);
      const tiShroud = new THREE.Mesh(new THREE.BoxGeometry(2.74, 1.42, 1.65), matTi);
      tiShroud.position.set(s * 3.35, 0.84, -8.35); exteriorGroup.add(tiShroud);

      addJetNozzle(s * 2.62, 0.84, -9.15, 0.66, 1.18, true);
      addJetNozzle(s * 4.08, 0.84, -9.15, 0.66, 1.18, true);
    }

    // 3. Tall Swept Cruciform Tail + All-Moving Stabilators + Tail Warning Radar Stinger
    const vFin = this._makeExtrudedTailFin(7.0, 2.9, 7.8, 4.6, 0.40, matSwan);
    vFin.position.set(0, 2.1, -14.8); exteriorGroup.add(vFin);
    const rud = addFinTrailingRudder(0, 2.1, -14.8, 7.0, 2.9, 7.8, 4.6, 1.28, 0.22, matAcc);
    rudders.push(rud);
    const tailStinger = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.4, 10), matRadome);
    tailStinger.rotation.x = -Math.PI * 0.5; tailStinger.position.set(0, 1.92, -20.2); exteriorGroup.add(tailStinger);

    for (const s of [-1, 1]) {
      const hSt = this._makeExtrudedWing(3.9, 1.38, 6.6, 3.3, 0.25, matSwan);
      hSt.scale.x = s; hSt.position.set(0, 5.4, -16.8); exteriorGroup.add(hSt);
      const elev = addWingTrailingSurface(0, 5.45, -16.8, s, 3.9, 1.38, 6.6, 3.3, 0.08, 0.92, 0.74, 0.14, matAcc);
      elevators.push({ mesh: elev, isCanard: false });
    }

    // 4. Retractable 6-Wheel Heavy Bogie Gear + Nav Lights + Museum-Grade 4-Engine NK-32 + Rotary Bomb Bay X-Ray
    addOleoGear(0, 0.35, 11.8, 3.1, 0.54, true, "nose", false, { bogie: 2, foldAxis: "x", foldSign: -1 });
    addOleoGear(-3.3, 0.38, -2.4, 3.15, 0.58, true, "left", false, { bogie: 6, foldAxis: "z", foldSign: -1 });
    addOleoGear( 3.3, 0.38, -2.4, 3.15, 0.58, true, "right", false, { bogie: 6, foldAxis: "z", foldSign: 1 });
    addNavLights(19.6, 1.72, -9.4, -19.6, 9.8, 19.6, 1.0);
    addInternalXrayModules({
      engType: "afterburner", twinEng: true, engX: 3.35, engR: 0.62, engLen: 8.6, engY: 0.84, engZ: -4.2,
      quadEngines: [
        { x:  4.08, y: 0.84, z: -4.2, modKey: "engine1" },
        { x:  2.62, y: 0.84, z: -4.2, modKey: "engine2" },
        { x: -2.62, y: 0.84, z: -4.2, modKey: "engine3" },
        { x: -4.08, y: 0.84, z: -4.2, modKey: "engine4" }
      ],
      fuelW: 3.4, fuelH: 0.88, fuelL: 12.6, fuelY: 2.05, fuelZ: 0.8, wingFuelSpan: 13.5,
      wing: { x0: 1.6, y: 1.7, z: 2.0, rootChord: 7.0, tipChord: 1.68, span: 19.2, sweep: 8.8 },
      tailFin: { twin: false, x: 0, y: 2.1, z: -14.8, h: 7.8, sweep: 4.6 },
      sensorType: "aesa", radarZ: 17.8, radarY: 1.35, noseZ: 19.0, tailZ: -18.5,
      bulkW: 2.15, bulkH: 1.48, bulkY: 1.68
    });
  });
})();
