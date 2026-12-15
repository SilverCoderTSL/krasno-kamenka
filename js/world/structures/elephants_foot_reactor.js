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
    addBoxCollider(pr.cx + cx, pr.cz + cz, 34, 34, baseY - 2, baseY + 95, "Nuclear Cooling Tower");
  }

  // ENCLOSED ENTERABLE UNIT-4 REACTOR BUILDING (130m x 72m x 40m) WITH ARMORED FRONT BREACH ARCHWAY!
  const matReactorInt = new THREE.MeshStandardMaterial({
    color: 0x262a2e, emissive: 0x0a2824, emissiveIntensity: 0.45, roughness: 0.92
  });
  for (const sx of [-44, 44]) {
    const hallSide = new THREE.Mesh(new THREE.BoxGeometry(42, 38, 72), matConcrete);
    hallSide.position.set(sx, 19, 20); reacGrp.add(hallSide);
    addBoxCollider(pr.cx + sx, pr.cz + 20, 21.5, 36.5, baseY - 2, baseY + 40, "Unit-4 Reactor Hall Wall");
  }
  const hallBack = new THREE.Mesh(new THREE.BoxGeometry(130, 38, 18), matCharred);
  hallBack.position.set(0, 19, -14); reacGrp.add(hallBack);
  addBoxCollider(pr.cx, pr.cz - 14, 65, 9.5, baseY - 2, baseY + 40, "Unit-4 Reactor Back Wall");

  // Front enclosed reactor facade with a 18m-wide x 13m-tall drive-through blast breach portal!
  for (const sx of [-18.5, 18.5]) {
    const fWing = new THREE.Mesh(new THREE.BoxGeometry(19, 38, 6), matConcrete);
    fWing.position.set(sx, 19, 54); reacGrp.add(fWing);
    addBoxCollider(pr.cx + sx, pr.cz + 54, 9.8, 3.4, baseY - 2, baseY + 40, "Unit-4 Front Containment Wall");
  }
  const fLintel = new THREE.Mesh(new THREE.BoxGeometry(22, 25, 6.5), matCharred);
  fLintel.position.set(0, 25.5, 54); reacGrp.add(fLintel);
  const fWarnBar = new THREE.Mesh(new THREE.BoxGeometry(20, 1.6, 7.0), matHazard);
  fWarnBar.position.set(0, 13.4, 54); reacGrp.add(fWarnBar);

  // Partially collapsed roof slabs + interior darkened chamber ceiling over the Elephant's Foot!
  const hallRoofBack = new THREE.Mesh(new THREE.BoxGeometry(134, 4.2, 40), matReactorInt);
  hallRoofBack.position.set(0, 39, 4); hallRoofBack.rotation.x = 0.08; reacGrp.add(hallRoofBack);
  const hallRoofFront = new THREE.Mesh(new THREE.BoxGeometry(134, 3.8, 22), matCharred);
  hallRoofFront.position.set(0, 37, 44); hallRoofFront.rotation.x = -0.06; reacGrp.add(hallRoofFront);

  // Interior Reactor Core Chamber: Shattered Steel Catwalks, Overhead Crane Gantry, Coolant Pipes & Control Room Window!
  for (const sx of [-21, 21]) {
    const catwalk = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.8, 56), matRust);
    catwalk.position.set(sx, 14.5, 22); reacGrp.add(catwalk);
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
  for (let cr = 0; cr < 8; cr++) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 9.5, 6), matRebar);
    rod.position.set(-7 + cr * 2.0, 10.2, 18); rod.rotation.x = 0.45; reacGrp.add(rod);
  }
  addBoxCollider(pr.cx, pr.cz + 22, 5.5, 5.5, baseY, baseY + 6.0, "Elephant's Foot Corium Mass");

  const rSign = world._makeLoreSignMesh(14.0, 4.2, "#121712", "#84cc16",
    "VOSTOCHNY COMBINE — UNIT-4 NUCLEAR REACTOR HALL",
    "BIO-SHIELD BREACHED • ELEPHANT'S FOOT CORIUM INSIDE",
    "FATAL GAMMA FLUX — ARMORED NBC RIG ADVISED");
  rSign.position.set(0, 8.0, 74); reacGrp.add(rSign);

  return reacGrp;
};

KK.Structures.buildNorthElephantsFootBreach = function buildNorthElephantsFootBreach(northIslands) {
  const cx = 68065, cz = -68025;
  const cy = northIslands._h(cx, cz);
  const g = new THREE.Group();
  g.position.set(cx, cy, cz);

  // Cracked Lower Breach Alcove jutting from the Reactor Sarcophagus South Wall
  const floor = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 12), northIslands.m.concDk);
  floor.position.set(0, 0.1, 0); g.add(floor);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(14.5, 1.4, 11.5), northIslands.m.concDk);
  roof.position.set(0, 5.8, -0.5); roof.rotation.z = 0.05; g.add(roof);
  for (const sx of [-6.8, 6.8]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.4, 6.0, 11.5), northIslands.m.conc);
    w.position.set(sx, 3.0, -0.5); g.add(w);
  }

  // Sculpted Melted Corium "Elephant's Foot" Mass + Cherenkov Blue Glow!
  const coriumGrp = new THREE.Group();
  coriumGrp.position.set(0, 0.35, -2.5);
  const mainBlob = new THREE.Mesh(new THREE.DodecahedronGeometry(2.15, 1), northIslands.m.corium);
  mainBlob.scale.set(1.35, 0.72, 1.15); mainBlob.position.y = 1.05; coriumGrp.add(mainBlob);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.95, 8, 6), northIslands.m.corium);
    lobe.scale.set(1.2, 0.55, 1.0);
    lobe.position.set(Math.cos(a) * 1.85, 0.45, Math.sin(a) * 1.45);
    coriumGrp.add(lobe);
  }
  const glowHalo = new THREE.Mesh(new THREE.SphereGeometry(3.4, 12, 10), northIslands.m.cherenkov);
  glowHalo.scale.set(1.2, 0.85, 1.1); glowHalo.position.y = 1.4; coriumGrp.add(glowHalo);
  northIslands.anims.push({ type: "pulse", mesh: glowHalo, speed: 3.8, base: 1.0, amp: 0.14 });
  g.add(coriumGrp);

  // Rising glowing radiation motes
  for (let i = 0; i < 10; i++) {
    const mote = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), i % 2 === 0 ? northIslands.m.cherenkov : northIslands.m.radLime);
    mote.position.set((Math.random() - 0.5) * 7.5, 1.0 + Math.random() * 3.8, -2.5 + (Math.random() - 0.5) * 5.0);
    g.add(mote);
    northIslands.anims.push({ type: "float", mesh: mote, baseY: mote.position.y, speed: 1.6 + i * 0.22, amp: 0.65 });
  }

  const sign = northIslands._makeSign(7.0, 2.4, "#141a10", "#38bdf8", "10,000 ROENTGEN / HR", "CORE BREACH • CORIUM", "EXTREME LETHAL RADIATION");
  sign.position.set(0, 6.8, 5.2); g.add(sign);

  northIslands._registerSite("north_elephants_foot", cx, cz, g, 1400);
};
