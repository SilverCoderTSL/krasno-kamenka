// ============================================================================
// js/world/structures/elephants_foot_reactor.js
// Modular Landmark Builder: Vostochny Unit-4 Nuclear Reactor Complex &
// "Elephant's Foot" Molten Corium Core Chamber + Site-140 NE Reactor Breach.
// Edit this file directly to expand or customize the reactor & Elephant's Foot!
// ============================================================================
window.KK = window.KK || {};
window.KK.Structures = window.KK.Structures || {};

KK.Structures.buildUnit4ReactorComplex = function buildUnit4ReactorComplex(world, ctx) {
  const {
    pr, baseY, addBoxCollider,
    matCharred, matConcrete, matPanelka, matRebar,
    matHazard, matRust, matSodium, matWhtPaint, matRedPaint,
    matCherenkov, matCorium, matRadGlow
  } = ctx;

  const reacY = (pr._baseH !== undefined) ? pr._baseH : world.getBaseHeight(pr.cx, pr.cz);
  const reacGrp = new THREE.Group();
  reacGrp.name = "Vostochny_Unit4_Nuclear_Complex";
  reacGrp.position.set(pr.cx, reacY, pr.cz);

  // Concrete reactor plant apron slab
  const plantPad = new THREE.Mesh(new THREE.BoxGeometry(520, 0.4, 380), matCharred);
  plantPad.position.set(0, 0.2, 0); reacGrp.add(plantPad);

  // 3 TOWERING 95-METER HYPERBOLIC CONCRETE COOLING TOWERS (1 half-collapsed!)
  const ctPositions = [[-165, -75, false], [-55, -105, false], [155, -80, true]];
  for (const [cx, cz, collapsed] of ctPositions) {
    const h1 = collapsed ? 46 : 58;
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(24, 38, h1, 16, 1, true), matConcrete);
    lower.position.set(cx, h1 * 0.5, cz); reacGrp.add(lower);
    if (!collapsed) {
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(29, 24, 38, 16, 1, true), matPanelka);
      upper.position.set(cx, 58 + 19, cz); reacGrp.add(upper);
    } else {
      for (let rb = 0; rb < 10; rb++) {
        const a = (rb / 10) * Math.PI * 2;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 12 + (rb % 3) * 6, 0.9), matRebar);
        bar.position.set(cx + Math.cos(a) * 25, 48, cz + Math.sin(a) * 25);
        bar.rotation.z = 0.25 * Math.cos(a); reacGrp.add(bar);
      }
    }
    addBoxCollider(pr.cx + cx, pr.cz + cz, 34, 34, reacY - 2, reacY + 95, "Nuclear Cooling Tower");
  }

  // ENCLOSED ENTERABLE UNIT-4 REACTOR BUILDING (130m x 72m x 40m) WITH ARMORED FRONT BREACH ARCHWAY!
  const matReactorInt = new THREE.MeshStandardMaterial({
    color: 0x262a2e, emissive: 0x0a2824, emissiveIntensity: 0.45, roughness: 0.92
  });
  for (const sx of [-44, 44]) {
    const hallSide = new THREE.Mesh(new THREE.BoxGeometry(42, 38, 72), matConcrete);
    hallSide.position.set(sx, 19, 20); reacGrp.add(hallSide);
    addBoxCollider(pr.cx + sx, pr.cz + 20, 21.5, 36.5, reacY - 2, reacY + 40, "Unit-4 Reactor Hall Wall");
  }
  const hallBack = new THREE.Mesh(new THREE.BoxGeometry(130, 38, 18), matCharred);
  hallBack.position.set(0, 19, -14); reacGrp.add(hallBack);
  addBoxCollider(pr.cx, pr.cz - 14, 65, 9.5, reacY - 2, reacY + 40, "Unit-4 Reactor Back Wall");

  // Front enclosed reactor facade with a 18m-wide x 13m-tall drive-through blast breach portal!
  for (const sx of [-18.5, 18.5]) {
    const fWing = new THREE.Mesh(new THREE.BoxGeometry(19, 38, 6), matConcrete);
    fWing.position.set(sx, 19, 54); reacGrp.add(fWing);
    addBoxCollider(pr.cx + sx, pr.cz + 54, 9.8, 3.4, reacY - 2, reacY + 40, "Unit-4 Front Containment Wall");
  }
  const fLintel = new THREE.Mesh(new THREE.BoxGeometry(22, 25, 6.5), matCharred);
  fLintel.position.set(0, 25.5, 54); reacGrp.add(fLintel);
  addBoxCollider(pr.cx, pr.cz + 54, 11.2, 3.5, reacY + 13.0, reacY + 38.5, "Unit-4 Breach Lintel");
  const fWarnBar = new THREE.Mesh(new THREE.BoxGeometry(20, 1.6, 7.0), matHazard);
  fWarnBar.position.set(0, 13.4, 54); reacGrp.add(fWarnBar);

  // Partially collapsed roof slabs + interior darkened chamber ceiling over the Elephant's Foot!
  const hallRoofBack = new THREE.Mesh(new THREE.BoxGeometry(134, 4.2, 40), matReactorInt);
  hallRoofBack.position.set(0, 39, 4); hallRoofBack.rotation.x = 0.08; reacGrp.add(hallRoofBack);
  addBoxCollider(pr.cx, pr.cz + 4, 67, 20.5, reacY + 36.0, reacY + 42.5, "Unit-4 Reactor Roof Back");
  const hallRoofFront = new THREE.Mesh(new THREE.BoxGeometry(134, 3.8, 22), matCharred);
  hallRoofFront.position.set(0, 37, 44); hallRoofFront.rotation.x = -0.06; reacGrp.add(hallRoofFront);
  addBoxCollider(pr.cx, pr.cz + 44, 67, 11.5, reacY + 34.5, reacY + 40.5, "Unit-4 Reactor Roof Front");

  // Interior Reactor Core Chamber: Shattered Steel Catwalks, Overhead Crane Gantry, Coolant Pipes & Control Room Window!
  for (const sx of [-21, 21]) {
    const catwalk = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.8, 56), matRust);
    catwalk.position.set(sx, 14.5, 22); reacGrp.add(catwalk);
    addBoxCollider(pr.cx + sx, pr.cz + 22, 2.5, 28, reacY + 13.8, reacY + 15.2, "Unit-4 Interior Catwalk");
    for (let pi = 0; pi < 4; pi++) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 32, 8), matRust);
      pipe.position.set(sx + (sx > 0 ? 1.5 : -1.5), 16, 4 + pi * 12);
      reacGrp.add(pipe);
    }
  }
  // Control-room observation window glowing sickly amber high on the back wall
  const ctrlWin = new THREE.Mesh(new THREE.BoxGeometry(26, 4.2, 0.8), matSodium);
  ctrlWin.position.set(0, 21, -4.6); reacGrp.add(ctrlWin);

  // Partially Collapsed Steel New Safe Confinement Arch Ribs spanning over Unit-4!
  for (let ar = 0; ar < 5; ar++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(62, 2.6, 6, 18, Math.PI), matRust);
    rib.position.set(0, 6, -4 + ar * 16);
    rib.rotation.z = (ar === 4) ? 0.12 : 0;
    reacGrp.add(rib);
  }

  // ICONIC 115-METER RED-AND-WHITE STRIPED CHERNOBYL VENT STACK!
  for (let seg = 0; seg < 6; seg++) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(4.2 - seg * 0.35, 4.6 - seg * 0.35, 19, 10), (seg % 2 === 0) ? matWhtPaint : matRedPaint);
    st.position.set(22, 10 + seg * 19, -4); reacGrp.add(st);
  }
  addBoxCollider(pr.cx + 22, pr.cz - 4, 4.8, 4.8, reacY, reacY + 116, "Unit-4 115m Vent Stack");

  // INSIDE THE REACTOR CORE CHAMBER: "ELEPHANT'S FOOT" MOLTEN CORIUM & CHERENKOV-BLUE REACTOR PIT!
  const coreRim = new THREE.Mesh(new THREE.TorusGeometry(13.5, 1.8, 8, 20), matReactorInt);
  coreRim.rotation.x = Math.PI * 0.5;
  coreRim.position.set(0, 1.2, 22); reacGrp.add(coreRim);
  const coreFloor = new THREE.Mesh(new THREE.CylinderGeometry(13.2, 14.5, 0.6, 16), matCherenkov);
  coreFloor.position.set(0, 0.45, 22); reacGrp.add(coreFloor);
  // Multi-lobed melted corium "Elephant's Foot" mass inside the reactor core pit!
  const efMain = new THREE.Mesh(new THREE.DodecahedronGeometry(5.6, 1), matCorium);
  efMain.scale.set(1.35, 0.72, 1.25); efMain.position.set(0, 3.2, 22); reacGrp.add(efMain);
  const efFlow1 = new THREE.Mesh(new THREE.DodecahedronGeometry(3.8, 1), matRadGlow);
  efFlow1.scale.set(1.6, 0.45, 1.3); efFlow1.position.set(3.8, 1.4, 25); reacGrp.add(efFlow1);
  const efFlow2 = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 1), matCherenkov);
  efFlow2.scale.set(1.4, 0.55, 1.1); efFlow2.position.set(-3.6, 1.8, 23); reacGrp.add(efFlow2);
  // Shattered overhead graphite control-rod cap ("Elena" biological shield lid tilted inside the hall!)
  const bioLid = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 10.5, 2.6, 14), matRust);
  bioLid.position.set(0, 14.2, 15); bioLid.rotation.set(1.18, 0.25, 0.22); reacGrp.add(bioLid);
  addBoxCollider(pr.cx, pr.cz + 15, 8.5, 5.5, reacY + 9.0, reacY + 20.5, "Unit-4 Bio-Shield Lid");
  for (let cr = 0; cr < 8; cr++) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 9.5, 6), matRebar);
    rod.position.set(-7 + cr * 2.0, 10.2, 18); rod.rotation.x = 0.45; reacGrp.add(rod);
  }
  addBoxCollider(pr.cx, pr.cz + 22, 5.5, 5.5, reacY, reacY + 6.0, "Elephant's Foot Corium Mass");

  const rSign = world._makeLoreSignMesh(14.0, 4.2, "#121712", "#84cc16",
    "VOSTOCHNY COMBINE — UNIT-4 NUCLEAR REACTOR HALL",
    "BIO-SHIELD BREACHED • ELEPHANT'S FOOT CORIUM INSIDE",
    "FATAL GAMMA FLUX — ARMORED NBC RIG ADVISED");
  rSign.position.set(0, 8.0, 74); reacGrp.add(rSign);

  return reacGrp;
};

// Animated Cherenkov aura & rising radiation motes mounted at the REAL Unit-4 Elephant's Foot (68000, -75778)
// (Replaces the obsolete duplicate alcove that used to sit inside Chernograd-0 plaza!)
KK.Structures.buildNorthElephantsFootBreach = function buildNorthElephantsFootBreach(northIslands) {
  const pr = KK.PEPEL_REACTOR || { cx: 68000, cz: -75800 };
  const cx = pr.cx, cz = pr.cz + 22;
  const cy = (pr._baseH !== undefined) ? pr._baseH : northIslands._h(cx, cz);
  const g = new THREE.Group();
  g.position.set(cx, cy, cz);

  const glowHalo = new THREE.Mesh(new THREE.SphereGeometry(6.8, 14, 10), northIslands.m.cherenkov);
  glowHalo.scale.set(1.25, 0.85, 1.15); glowHalo.position.y = 3.2; g.add(glowHalo);
  northIslands.anims.push({ type: "pulse", mesh: glowHalo, speed: 3.4, base: 1.0, amp: 0.14 });

  for (let i = 0; i < 12; i++) {
    const mote = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), i % 2 === 0 ? northIslands.m.cherenkov : northIslands.m.radLime);
    mote.position.set((Math.random() - 0.5) * 14.0, 1.4 + Math.random() * 6.5, (Math.random() - 0.5) * 12.0);
    g.add(mote);
    northIslands.anims.push({ type: "float", mesh: mote, baseY: mote.position.y, speed: 1.6 + i * 0.2, amp: 0.75 });
  }

  northIslands._registerSite("north_elephants_foot", cx, cz, g, 1600);
};
