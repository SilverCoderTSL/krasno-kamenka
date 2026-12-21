// ============================================================================
// js/world/structures/pepel_czd_airfield.js
// Modular Landmark Builder: Chernograd-0 Dead-Zone Airfield (CZD)
// (Dual runways, crashed aircraft wreck, collapsed terminal, ATC tower, hangar).
// Edit this file directly to expand or customize the CZD airfield!
// ============================================================================
window.KK = window.KK || {};
window.KK.Structures = window.KK.Structures || {};

KK.Structures.buildChernogradAirfield = function buildChernogradAirfield(world, ctx) {
  const {
    pa, airY, addBoxCollider, addHaggardSurvivor,
    matAsphalt, matStripe, matRoadCrack, matRust, matCharred,
    matConcrete, matDarkCore, matBeacon, matSodium
  } = ctx;

  const airGrp = new THREE.Group();
  airGrp.name = "Chernograd0_CZD_Airfield";
  airGrp.position.set(pa.cx, airY, pa.cz);

  const rwyW = new THREE.Mesh(new THREE.BoxGeometry(46, 0.26, 1460), matAsphalt);
  rwyW.position.set(pa.rwyWestX, 0.22, 0); airGrp.add(rwyW);
  for (let i = -14; i <= 14; i++) {
    const mk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.29, 22), matStripe);
    mk.position.set(pa.rwyWestX, 0.25, i * 48); airGrp.add(mk);
  }
  const rwyE = new THREE.Mesh(new THREE.BoxGeometry(44, 0.26, 1420), matRoadCrack);
  rwyE.position.set(pa.rwyEastX, 0.22, 0); airGrp.add(rwyE);
  const wreckFuse = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 46, 10), matRust);
  wreckFuse.rotation.set(0, 0.35, Math.PI / 2); wreckFuse.position.set(pa.rwyEastX, 3.1, 180); airGrp.add(wreckFuse);
  const wreckWing = new THREE.Mesh(new THREE.BoxGeometry(42, 0.8, 7.5), matCharred);
  wreckWing.position.set(pa.rwyEastX - 4, 2.2, 185); wreckWing.rotation.y = 0.35; airGrp.add(wreckWing);
  if (world._addOrientedBoxCollider) {
    world._addOrientedBoxCollider(pa.cx + pa.rwyEastX, pa.cz + 180, 23, 3.5, airY, airY + 6.5, 0.35, "CZD Crashed Airliner");
    world._addOrientedBoxCollider(pa.cx + pa.rwyEastX - 4, pa.cz + 185, 21, 4.0, airY, airY + 3.5, 0.35, "CZD Crashed Airliner Wing");
  } else {
    addBoxCollider(pa.cx + pa.rwyEastX, pa.cz + 180, 22, 10, airY, airY + 6.5, "CZD Crashed Airliner");
  }

  const term = new THREE.Mesh(new THREE.BoxGeometry(88, 16, 210), matCharred);
  term.position.set(0, 8, 0); airGrp.add(term);
  addBoxCollider(pa.cx, pa.cz, 44.5, 105.5, airY - 2, airY + 17, "CZD Collapsed Terminal");
  const atc = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 11, 58, 8), matConcrete);
  atc.position.set(0, 29, -155); atc.rotation.z = 0.08; airGrp.add(atc);
  addBoxCollider(pa.cx, pa.cz - 155, 11, 11, airY - 2, airY + 62, "CZD ATC Tower");
  const atcCab = new THREE.Mesh(new THREE.CylinderGeometry(12, 9, 9, 8), matDarkCore);
  atcCab.position.set(-4.5, 59, -155); airGrp.add(atcCab);
  const atcBeacon = new THREE.Mesh(new THREE.SphereGeometry(1.3, 8, 6), matBeacon);
  atcBeacon.position.set(-4.5, 65.5, -155); airGrp.add(atcBeacon);

  const hngRoof = new THREE.Mesh(new THREE.BoxGeometry(52, 2.0, 56), matConcrete);
  hngRoof.position.set(-140, 16.5, 220); airGrp.add(hngRoof);
  addBoxCollider(pa.cx - 140, pa.cz + 220, 26.5, 28.5, airY + 15.2, airY + 18.0, "CZD Hangar Roof");
  for (const sx of [-25, 25]) {
    const hw = new THREE.Mesh(new THREE.BoxGeometry(2.0, 16.5, 56), matConcrete);
    hw.position.set(-140 + sx, 8.25, 220); airGrp.add(hw);
    addBoxCollider(pa.cx - 140 + sx, pa.cz + 220, 1.4, 28.5, airY - 2, airY + 17, "CZD Hangar Wall");
  }
  const hngLamp = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 1.2), matSodium);
  hngLamp.position.set(-140, 15.2, 246); airGrp.add(hngLamp);

  return airGrp;
};
