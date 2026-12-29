// ============================================================================
// js/vehicles/planes/models/a140_awacs.js — A-140M "Shmel" (A-50M Mainstay) AWACS
//   • Built directly on the existing 58 KB museum-grade IL-76MD airframe
//     (KK.PLANE_BUILDERS.il76): inherits full glazed navigator nose, 4 open-intake
//     D-30KP turbofans, swept anhedral wings, T-tail, multi-bogie oleo gear,
//     turquoise 4-engine cockpit, and full F-15E-grade X-Ray cutaway!
//   • Adds the iconic A-50M/A-140M AWACS conversion kit:
//       - Twin swept aerodynamic dorsal pylons + spinning 10.8m Shmel-140 Rotodome
//       - Nose aerial refueling (IFR) probe + cheek dielectric EW blisters
//       - Dorsal satcom radome hump + ventral blade antennas + wingtip EW pods!
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.PLANE_BUILDERS = KK.PLANE_BUILDERS || {};
  KK.PlaneModels = KK.PlaneModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  // Build A-140M AWACS directly on top of KK.PLANE_BUILDERS.il76!
  KK.PLANE_BUILDERS.a140_awacs = function buildA140AwacsMesh(pm, sp) {
    if (!KK.PLANE_BUILDERS.il76) return new THREE.Group();
    const root = KK.PLANE_BUILDERS.il76(pm, sp);
    const ud = root.userData || {};
    const ext = ud.exteriorGroup || root;

    const matHull   = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.36, metalness: 0.32 });
    const matDark   = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.52 });
    const matRadome = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.36 });
    const matAccent = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.34, metalness: 0.44 });
    const matChrome = new THREE.MeshStandardMaterial({ color: 0xdbe5f0, roughness: 0.18, metalness: 0.88 });
    const matCyan   = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    // 1. Twin Aerodynamic Swept Dorsal Pylons + Dorsal Satcom Hump
    const awacsKit = new THREE.Group();
    for (const sx of [-1.22, 1.22]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.1, 3.2), matHull);
      pylon.position.set(sx, 5.25, -3.4);
      pylon.rotation.z = sx > 0 ? -0.15 : 0.15;
      pylon.rotation.x = -0.10;
      awacsKit.add(pylon);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 0.85), matDark);
      brace.position.set(sx * 0.72, 4.45, -3.4);
      brace.rotation.z = sx > 0 ? 0.42 : -0.42;
      awacsKit.add(brace);
    }

    // Forward Dorsal Satcom Fairing + Cheek Dielectric EW Blisters + Nose IFR Refueling Probe
    const satcom = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 10), matHull);
    satcom.scale.set(0.85, 0.55, 2.6);
    satcom.position.set(0, 4.12, 6.2);
    awacsKit.add(satcom);

    for (const sx of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), matRadome);
      cheek.scale.set(0.45, 0.72, 2.8);
      cheek.position.set(sx * 2.18, 1.85, 9.6);
      awacsKit.add(cheek);
      // Wingtip EW jamming pods
      const tipPod = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 3.2, 10), matDark);
      tipPod.rotation.x = Math.PI * 0.5;
      tipPod.position.set(sx * 17.8, 3.15, -2.5);
      awacsKit.add(tipPod);
    }

    // Nose Aerial Refueling Probe (IFR)
    const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 2.6, 8), matChrome);
    probe.rotation.x = Math.PI * 0.44;
    probe.position.set(0, 2.55, 16.4);
    awacsKit.add(probe);

    // Ventral Dielectric Radome & Blade Antennas
    const ventralDome = new THREE.Mesh(new THREE.SphereGeometry(0.88, 12, 10), matRadome);
    ventralDome.scale.set(0.95, 0.45, 2.2);
    ventralDome.position.set(0, -0.22, 4.4);
    awacsKit.add(ventralDome);
    for (const az of [-6.5, -9.8]) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.55), matDark);
      blade.position.set(0, -0.45, az);
      awacsKit.add(blade);
    }
    ext.add(awacsKit);

    // 2. Iconic Spinning 10.8m "Shmel-140" Phased-Array Radar Rotodome (3.92m × 2 × 1.38 = 10.8m 1:1 IRL!)
    const rotodome = new THREE.Group();
    rotodome.position.set(0, 7.55, -3.55);
    const domeMain = new THREE.Mesh(new THREE.CylinderGeometry(3.92, 3.92, 0.72, 28), matDark);
    rotodome.add(domeMain);
    const domeTop = new THREE.Mesh(new THREE.CylinderGeometry(3.28, 3.86, 0.38, 28), matHull);
    domeTop.position.y = 0.54;
    rotodome.add(domeTop);
    const domeBot = new THREE.Mesh(new THREE.CylinderGeometry(3.86, 3.20, 0.34, 28), matHull);
    domeBot.position.y = -0.50;
    rotodome.add(domeBot);
    const radArray = new THREE.Mesh(new THREE.BoxGeometry(7.55, 0.42, 0.96), matAccent);
    rotodome.add(radArray);
    const radStrip = new THREE.Mesh(new THREE.BoxGeometry(7.10, 0.14, 1.02), matCyan);
    rotodome.add(radStrip);
    const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.88, 0.26, 14), matChrome);
    hubCap.position.y = 0.78;
    rotodome.add(hubCap);

    rotodome.userData._awacsRotodome = true;
    ext.add(rotodome);
    if (!ud.props) ud.props = [];
    ud.props.push(rotodome);

    // Apply 1.38x uniform scale so A-140M matches true 1:1 IRL Beriev A-50M (46.6m L × 50.5m W × 14.8m H)
    const S = 1.38;
    if (ud.exteriorGroup) ud.exteriorGroup.scale.setScalar(S);
    if (ud.internalGroup) ud.internalGroup.scale.setScalar(S);
    if (ud.cockpitEye) {
      ud.cockpitEye.x *= S;
      ud.cockpitEye.y *= S;
      ud.cockpitEye.z *= S;
    }

    return root;
  };

  // Also register in PlaneModels so modular registry checks see a140_awacs
  KK.PlaneModels.register("a140_awacs", function () {});
})();
