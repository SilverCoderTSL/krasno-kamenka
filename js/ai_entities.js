// ============================================================================
// js/ai_entities.js (v13.9) — Biome-Specific Wildlife (Taiga Deer, River Fish,
// Snowy Mountain Goats, Desert Camels), Loose Crates & Directional Winch Cable!
// ============================================================================
window.KK = window.KK || {};

KK.EntityManager = class EntityManager {
  constructor(scene, world) {
    this.scene = scene; this.world = world;
    this.deers = []; this.goats = []; this.camels = []; this.fishes = []; this.looseCrates = [];
    this.zebras = []; this.giraffes = []; this.macaws = []; this.boars = []; this.polarBears = []; this.radWolves = [];

    // v14.4 THICK 3D HIGH-VISIBILITY WINCH CABLE (12-segment 3D cylinder rope + glowing hook!)
    this.winchGroup = new THREE.Group();
    this.winchGroup.visible = false;
    this.winchSegs = [];
    const ropeGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.0, 8);
    const ropeMat = new THREE.MeshStandardMaterial({
      color: 0xffc300, emissive: 0xff7b00, emissiveIntensity: 0.55,
      roughness: 0.42, metalness: 0.55
    });
    for (let s = 0; s < 12; s++) {
      const seg = new THREE.Mesh(ropeGeo, ropeMat);
      seg.castShadow = true;
      seg.frustumCulled = false;
      this.winchGroup.add(seg);
      this.winchSegs.push(seg);
    }
    this.winchHook = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.055, 8, 14),
      new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff3b30, emissiveIntensity: 0.65, roughness: 0.35, metalness: 0.7 })
    );
    this.winchHook.frustumCulled = false;
    this.winchGroup.add(this.winchHook);
    this.scene.add(this.winchGroup);
    this._winchYAxis = new THREE.Vector3(0, 1, 0);
    this._winchPts = [];
    for (let i = 0; i <= 12; i++) this._winchPts.push(new THREE.Vector3());
    this._ropeGeo = ropeGeo;
    this._ropeMat = ropeMat;
    this._hookGeo = new THREE.TorusGeometry(0.18, 0.055, 8, 14);
    this._hookMat = new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff3b30, emissiveIntensity: 0.65, roughness: 0.35, metalness: 0.7 });
    this.remoteWinches = new Map(); // peerId -> { group, segs, hook, data }

    this.matDeerFur   = new THREE.MeshStandardMaterial({ color: 0x6e4b30, roughness: 0.9 });
    this.matDeerBelly = new THREE.MeshStandardMaterial({ color: 0xc9b498, roughness: 0.9 });
    this.matAntler    = new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.8 });
    this.matGoatWool  = new THREE.MeshStandardMaterial({ color: 0xedf2f4, roughness: 0.92 });
    this.matGoatHorn  = new THREE.MeshStandardMaterial({ color: 0x3a3632, roughness: 0.85 });
    this.matCamelFur  = new THREE.MeshStandardMaterial({ color: 0xc99a5b, roughness: 0.94 });
    this.matFish      = new THREE.MeshStandardMaterial({ color: 0x56cfe1, roughness: 0.25, metalness: 0.55 });
    this.matFishFin   = new THREE.MeshStandardMaterial({ color: 0xff9f1c, roughness: 0.50 });

    // Re-enabled Wildlife & River Fish Schools scaled by graphics tier / host setting (#58, #71, #92)!
    this.seaCreatures = [];
    this._wildlifeTier = "med";
    this._spawnInitialWildlife("med");

    this.spawnLooseCrate(-22, -2.5, "standard");
    this.spawnLooseCrate(-20.6, -2.5, "fuel_drums");
    this.spawnLooseCrate(-19.2, -2.5, "fragile");

    // Real-Model Regional NPC Traffic Pool (lazy-built on demand = 0ms boot cost!)
    this.npcTraffic = [];
    this._npcTrafficInit = false;
    this._npcInteractCd = 0;
  }

  _buildDeerMesh(hasAntlers) {
    const grp = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.56, 1.35), this.matDeerFur);
    body.position.y = 1.02; body.castShadow = true; grp.add(body);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.52, 0.30), this.matDeerFur);
    neck.position.set(0, 1.38, 0.58); neck.rotation.x = 0.25; grp.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.42), this.matDeerFur);
    head.position.set(0, 1.64, 0.78); grp.add(head);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe6ff99 });
    for (const ex of [-0.11, 0.11]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), eyeMat);
      eye.position.set(ex, 1.68, 0.88); grp.add(eye);
    }
    if (hasAntlers) {
      for (const sx of [-1, 1]) {
        const ant = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.45, 0.05), this.matAntler);
        ant.position.set(sx * 0.14, 1.92, 0.68); ant.rotation.z = -sx * 0.35; grp.add(ant);
      }
    }
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.20, 0.12), this.matDeerBelly);
    tail.position.set(0, 1.12, -0.72); grp.add(tail);
    const legs = [];
    for (const [lx, lz] of [[-0.2, 0.48], [0.2, 0.48], [-0.2, -0.48], [0.2, -0.48]]) {
      const piv = new THREE.Group(); piv.position.set(lx, 0.78, lz);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.78, 0.11), this.matDeerFur);
      leg.position.y = -0.39; piv.add(leg); grp.add(piv); legs.push(piv);
    }
    grp.userData.legs = legs; return grp;
  }

  _buildGoatMesh() {
    const grp = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.50, 1.05), this.matGoatWool);
    body.position.y = 0.82; body.castShadow = true; grp.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.36), this.matGoatWool);
    head.position.set(0, 1.14, 0.60); grp.add(head);
    const beard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.08), this.matGoatWool);
    beard.position.set(0, 0.94, 0.70); grp.add(beard);
    for (const sx of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.42, 6), this.matGoatHorn);
      horn.position.set(sx * 0.10, 1.38, 0.52); horn.rotation.x = -0.55; horn.rotation.z = -sx * 0.22; grp.add(horn);
    }
    const legs = [];
    for (const [lx, lz] of [[-0.17, 0.36], [0.17, 0.36], [-0.17, -0.36], [0.17, -0.36]]) {
      const piv = new THREE.Group(); piv.position.set(lx, 0.60, lz);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.60, 0.09), this.matGoatHorn);
      leg.position.y = -0.30; piv.add(leg); grp.add(piv); legs.push(piv);
    }
    grp.userData.legs = legs; return grp;
  }

  _buildCamelMesh() {
    const grp = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.86, 1.85), this.matCamelFur);
    body.position.y = 1.62; body.castShadow = true; grp.add(body);
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 8), this.matCamelFur);
    hump.scale.set(0.9, 1.05, 1.25); hump.position.set(0, 2.22, -0.05); grp.add(hump);
    const neck1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 0.36), this.matCamelFur);
    neck1.position.set(0, 1.98, 1.05); neck1.rotation.x = 0.55; grp.add(neck1);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.32, 0.56), this.matCamelFur);
    head.position.set(0, 2.42, 1.44); grp.add(head);
    const legs = [];
    for (const [lx, lz] of [[-0.28, 0.68], [0.28, 0.68], [-0.28, -0.68], [0.28, -0.68]]) {
      const piv = new THREE.Group(); piv.position.set(lx, 1.24, lz);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.24, 0.14), this.matCamelFur);
      leg.position.y = -0.62; piv.add(leg); grp.add(piv); legs.push(piv);
    }
    grp.userData.legs = legs; return grp;
  }

  _getFishShared() {
    if (this._fishShared) return this._fishShared;
    const G = THREE;
    const mkMat = (col, r = 0.30, m = 0.45) => new G.MeshStandardMaterial({ color: col, roughness: r, metalness: m });
    this._fishShared = {
      geo: {
        body:    new G.SphereGeometry(0.14, 12, 8),
        belly:   new G.SphereGeometry(0.115, 10, 6),
        stripe:  new G.BoxGeometry(0.155, 0.032, 0.46),
        eyeW:    new G.SphereGeometry(0.026, 7, 6),
        eyeP:    new G.SphereGeometry(0.017, 6, 5),
        pedunc:  new G.CylinderGeometry(0.032, 0.068, 0.16, 7),
        tailFin: new G.ConeGeometry(0.075, 0.24, 4),
        dorsal:  new G.ConeGeometry(0.085, 0.18, 4),
        pecFin:  new G.ConeGeometry(0.055, 0.16, 4),
        pelvFin: new G.ConeGeometry(0.038, 0.11, 4)
      },
      matEyeW: new G.MeshStandardMaterial({ color: 0xeef4f8, roughness: 0.18, metalness: 0.1 }),
      matEyeP: new G.MeshStandardMaterial({ color: 0x090c10, roughness: 0.10, metalness: 0.2 }),
      species: {
        grayling: {
          name: "Siberian Grayling",
          body: mkMat(0x6b8fa8, 0.24, 0.58),
          belly: mkMat(0xdce6ee, 0.34, 0.30),
          stripe: mkMat(0x88a9c4, 0.28, 0.50),
          fin: mkMat(0x8c6d8e, 0.48, 0.18),
          scale: [0.82, 1.02, 2.75],
          dorsalScale: [0.22, 1.25, 1.75]
        },
        trout: {
          name: "River Brook Trout",
          body: mkMat(0x4c6244, 0.32, 0.36),
          belly: mkMat(0xe6dcc8, 0.40, 0.18),
          stripe: mkMat(0xc96b68, 0.35, 0.28),
          fin: mkMat(0xa8643c, 0.52, 0.12),
          scale: [0.85, 1.06, 2.65],
          dorsalScale: [0.20, 0.92, 1.35]
        },
        carp: {
          name: "Golden River Carp",
          body: mkMat(0xb88438, 0.28, 0.48),
          belly: mkMat(0xf0deb4, 0.38, 0.22),
          stripe: mkMat(0xd4a44a, 0.30, 0.44),
          fin: mkMat(0xc46028, 0.50, 0.14),
          scale: [1.05, 1.32, 2.60],
          dorsalScale: [0.22, 1.05, 1.85]
        },
        pike: {
          name: "Northern Pike",
          body: mkMat(0x3a5234, 0.34, 0.32),
          belly: mkMat(0xd4dcc4, 0.42, 0.18),
          stripe: mkMat(0x6b8252, 0.38, 0.24),
          fin: mkMat(0x5d6442, 0.54, 0.10),
          scale: [0.74, 0.84, 3.65],
          dorsalScale: [0.18, 0.78, 1.25]
        },
        dace: {
          name: "Silver River Dace",
          body: mkMat(0x98aab8, 0.20, 0.68),
          belly: mkMat(0xf0f6fa, 0.26, 0.45),
          stripe: mkMat(0x526474, 0.28, 0.52),
          fin: mkMat(0x6c7a86, 0.46, 0.20),
          scale: [0.70, 0.88, 2.25],
          dorsalScale: [0.18, 0.82, 1.15]
        }
      },
      speciesOrder: ["grayling", "trout", "carp", "pike", "dace"]
    };
    return this._fishShared;
  }

  _buildFishMesh(speciesKey = null) {
    const sh = this._getFishShared();
    const key = (speciesKey && sh.species[speciesKey])
      ? speciesKey
      : sh.speciesOrder[Math.floor(Math.random() * sh.speciesOrder.length)];
    const sp = sh.species[key];
    const G = sh.geo;
    const grp = new THREE.Group();

    // 1. Streamlined fusiform body (tapered fish cross-section, NOT a cone!)
    const body = new THREE.Mesh(G.body, sp.body);
    body.scale.set(sp.scale[0], sp.scale[1], sp.scale[2]);
    grp.add(body);

    // 2. Pale ventral belly & subtle lateral flank stripe
    const belly = new THREE.Mesh(G.belly, sp.belly);
    belly.scale.set(sp.scale[0] * 0.88, sp.scale[1] * 0.62, sp.scale[2] * 0.86);
    belly.position.set(0, -0.048 * sp.scale[1], 0.015);
    grp.add(belly);

    const stripe = new THREE.Mesh(G.stripe, sp.stripe);
    stripe.scale.set(sp.scale[0] * 1.18, sp.scale[1] * 0.9, sp.scale[2] * 0.34);
    stripe.position.set(0, 0.012, 0.02);
    grp.add(stripe);

    // 3. Glossy eyes on both sides of head (+Z is nose/forward)
    const headZ = 0.14 * sp.scale[2] * 0.66;
    const eyeX = 0.14 * sp.scale[0] * 0.62;
    const eyeY = 0.032 * sp.scale[1];
    for (const sx of [-1, 1]) {
      const ew = new THREE.Mesh(G.eyeW, sh.matEyeW);
      ew.position.set(sx * eyeX, eyeY, headZ);
      grp.add(ew);
      const ep = new THREE.Mesh(G.eyeP, sh.matEyeP);
      ep.position.set(sx * (eyeX + 0.013), eyeY, headZ + 0.010);
      grp.add(ep);
    }

    // 4. Swept Dorsal Fin (top)
    const dorsal = new THREE.Mesh(G.dorsal, sp.fin);
    dorsal.scale.set(sp.dorsalScale[0], sp.dorsalScale[1], sp.dorsalScale[2]);
    dorsal.rotation.x = -0.36;
    dorsal.position.set(0, 0.14 * sp.scale[1] * 1.05, -0.04);
    grp.add(dorsal);

    // 5. Paired Pectoral Fins (side fins angled outward & back) + Pelvic Fin
    for (const sx of [-1, 1]) {
      const pec = new THREE.Mesh(G.pecFin, sp.fin);
      pec.scale.set(0.24, 0.95, 1.05);
      pec.position.set(sx * 0.14 * sp.scale[0] * 0.85, -0.045 * sp.scale[1], 0.06);
      pec.rotation.set(-0.55, sx * 0.42, sx * 1.08);
      grp.add(pec);
    }
    const pelv = new THREE.Mesh(G.pelvFin, sp.fin);
    pelv.scale.set(0.22, 0.85, 1.15);
    pelv.rotation.x = Math.PI + 0.42;
    pelv.position.set(0, -0.14 * sp.scale[1] * 0.88, -0.10);
    grp.add(pelv);

    // 6. Articulated Forked Caudal Tail Pivot (wags dynamically while swimming!)
    const tailPiv = new THREE.Group();
    tailPiv.position.set(0, 0, -0.14 * sp.scale[2] * 0.88);
    const ped = new THREE.Mesh(G.pedunc, sp.body);
    ped.rotation.x = Math.PI * 0.5;
    ped.position.z = -0.06;
    tailPiv.add(ped);

    // V-shaped forked tail (upper & lower lobes)
    for (const sy of [1, -1]) {
      const lobe = new THREE.Mesh(G.tailFin, sp.fin);
      lobe.scale.set(0.20, 1.05, 0.85);
      lobe.position.set(0, sy * 0.068, -0.18);
      lobe.rotation.x = sy > 0 ? (-Math.PI * 0.5 - 0.42) : (-Math.PI * 0.5 + 0.42);
      tailPiv.add(lobe);
    }
    grp.add(tailPiv);

    grp.userData.tailPiv = tailPiv;
    grp.userData.species = key;
    return grp;
  }

  _spawnIslandAnimal(kind, idx, cx, cz) {
    const grp = new THREE.Group();
    const legs = [];
    let wings = null;

    if (kind === "zebra") {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 1.48), this.matZebraW);
      body.position.y = 1.08; body.castShadow = true; grp.add(body);
      for (const sz of [-0.46, -0.16, 0.14, 0.44]) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.61, 0.56, 0.12), this.matZebraB);
        st.position.set(0, 1.09, sz); grp.add(st);
      }
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.58, 0.32), this.matZebraW);
      neck.position.set(0, 1.44, 0.62); neck.rotation.x = 0.28; grp.add(neck);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.46), this.matZebraB);
      head.position.set(0, 1.66, 0.84); grp.add(head);
      for (const [lx, lz] of [[-0.20, 0.52], [0.20, 0.52], [-0.20, -0.52], [0.20, -0.52]]) {
        const lg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.84, 0.11), this.matZebraW);
        lg.position.set(lx, 0.42, lz); grp.add(lg); legs.push(lg);
      }
      this.zebras.push({ id: idx, gx: cx, gy: 10, gz: cz, yaw: Math.random() * 6.28, state: "graze", timer: 2 + Math.random() * 4, phase: Math.random() * 6, mesh: grp, legs });
    } else if (kind === "giraffe") {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.88, 1.85), this.matGiraffe);
      body.position.y = 2.05; body.castShadow = true; grp.add(body);
      for (const sz of [-0.45, 0.05, 0.48]) {
        const sp = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.34, 0.28), this.matGirSpot);
        sp.position.set(0, 2.08, sz); grp.add(sp);
      }
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.35, 0.34), this.matGiraffe);
      neck.position.set(0, 3.35, 0.78); neck.rotation.x = 0.16; grp.add(neck);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.54), this.matGiraffe);
      head.position.set(0, 4.48, 1.05); grp.add(head);
      for (const [lx, lz] of [[-0.28, 0.66], [0.28, 0.66], [-0.28, -0.66], [0.28, -0.66]]) {
        const lg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.72, 0.14), this.matGiraffe);
        lg.position.set(lx, 0.86, lz); grp.add(lg); legs.push(lg);
      }
      this.giraffes.push({ id: idx, gx: cx, gy: 10, gz: cz, yaw: Math.random() * 6.28, state: "wander", timer: 3 + Math.random() * 5, phase: Math.random() * 6, mesh: grp, legs });
    } else if (kind === "macaw") {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.20, 0.58), this.matMacawR);
      grp.add(body);
      const wL = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.28), this.matMacawB);
      wL.position.set(-0.38, 0.04, 0); grp.add(wL);
      const wR = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.28), this.matMacawB);
      wR.position.set(0.38, 0.04, 0); grp.add(wR);
      wings = [wL, wR];
      this.macaws.push({ id: idx, gx: cx, gy: 24, gz: cz, yaw: Math.random() * 6.28, altOff: 9 + Math.random() * 14, phase: Math.random() * 6, mesh: grp, wings });
    } else if (kind === "boar") {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 1.05), this.matBoar);
      body.position.y = 0.58; body.castShadow = true; grp.add(body);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.34), this.matBoar);
      snout.position.set(0, 0.56, 0.62); grp.add(snout);
      for (const [lx, lz] of [[-0.20, 0.35], [0.20, 0.35], [-0.20, -0.35], [0.20, -0.35]]) {
        const lg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.11), this.matBoar);
        lg.position.set(lx, 0.21, lz); grp.add(lg); legs.push(lg);
      }
      this.boars.push({ id: idx, gx: cx, gy: 10, gz: cz, yaw: Math.random() * 6.28, state: "wander", timer: 2 + Math.random() * 4, phase: Math.random() * 6, mesh: grp, legs });
    } else if (kind === "polarBear") {
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.96, 2.05), this.matPolar);
      body.position.y = 1.08; body.castShadow = true; grp.add(body);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.66), this.matPolar);
      head.position.set(0, 1.24, 1.24); grp.add(head);
      for (const [lx, lz] of [[-0.36, 0.68], [0.36, 0.68], [-0.36, -0.68], [0.36, -0.68]]) {
        const lg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.24), this.matPolar);
        lg.position.set(lx, 0.36, lz); grp.add(lg); legs.push(lg);
      }
      this.polarBears.push({ id: idx, gx: cx, gy: 10, gz: cz, yaw: Math.random() * 6.28, state: "wander", timer: 3 + Math.random() * 5, phase: Math.random() * 6, mesh: grp, legs });
    } else if (kind === "radWolf") {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 1.25), this.matRadWolf);
      body.position.y = 0.78; grp.add(body);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.42), this.matRadWolf);
      head.position.set(0, 0.92, 0.76); grp.add(head);
      for (const ex of [-0.08, 0.08]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 5, 5), this.matRadEye);
        eye.position.set(ex, 0.96, 0.98); grp.add(eye);
      }
      for (const [lx, lz] of [[-0.16, 0.42], [0.16, 0.42], [-0.16, -0.42], [0.16, -0.42]]) {
        const lg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.62, 0.10), this.matRadWolf);
        lg.position.set(lx, 0.31, lz); grp.add(lg); legs.push(lg);
      }
      this.radWolves.push({ id: idx, gx: cx, gy: 10, gz: cz, yaw: Math.random() * 6.28, state: "wander", timer: 2 + Math.random() * 4, phase: Math.random() * 6, mesh: grp, legs });
    }
    grp.visible = false;
    this.scene.add(grp);
  }

  _spawnDeer(index, cx, cz) {
    const idx = (index !== undefined) ? index : this.deers.length;
    const x = (typeof cx === "number" && Number.isFinite(cx)) ? cx : ((Math.random() - 0.5) * 240);
    const z = (typeof cz === "number" && Number.isFinite(cz)) ? cz : ((Math.random() - 0.5) * 240);
    const y = (this.world && this.world.getTerrainInfo) ? this.world.getTerrainInfo(x, z, false).height : 10;
    const mesh = this._buildDeerMesh(idx % 2 === 0);
    mesh.visible = false;
    this.scene.add(mesh);
    this.deers.push({ id: idx, gx: x, gy: y, gz: z, hp: 60, deadTimer: 0, yaw: Math.random() * 6.28, state: "graze", timer: 2 + Math.random() * 5, phase: Math.random() * 10, stunTimer: 0, mesh });
  }
  _spawnGoat(index, cx, cz) {
    const mesh = this._buildGoatMesh(); this.scene.add(mesh);
    this.goats.push({ id: index, gx: cx, gy: 180, gz: cz, yaw: Math.random() * 6.28, state: "graze", timer: 2 + Math.random() * 5, phase: Math.random() * 10, mesh });
  }
  _spawnCamel(index, cx, cz) {
    const mesh = this._buildCamelMesh(); this.scene.add(mesh);
    this.camels.push({ id: index, gx: cx, gy: 15, gz: cz, yaw: Math.random() * 6.28, state: "graze", timer: 3 + Math.random() * 6, phase: Math.random() * 10, stunTimer: 0, mesh });
  }
  _spawnFish(index) {
    const idx = (index !== undefined) ? index : this.fishes.length;
    const sh = this._getFishShared();
    const schoolId = idx % 5;
    // Each school has a signature river species, with occasional mixed stragglers
    const spKey = (idx % 7 === 0)
      ? sh.speciesOrder[(schoolId + 2) % sh.speciesOrder.length]
      : sh.speciesOrder[schoolId % sh.speciesOrder.length];
    const mesh = this._buildFishMesh(spKey);
    const sizeScale = 0.76 + Math.random() * 0.52;
    mesh.scale.setScalar(sizeScale);
    this.scene.add(mesh);
    this.fishes.push({
      id: idx,
      schoolId,
      species: spKey,
      sizeScale,
      gx: 440,
      gy: 0,
      gz: 58,
      yaw: 0,
      speed: 1.85 + Math.random() * 1.25,
      depthOff: -(0.22 + Math.random() * 0.58),
      offLong: (Math.random() - 0.5) * 16.0,
      offLat: (Math.random() - 0.5) * 0.72,
      fleeTimer: 0,
      phase: Math.random() * 12,
      jumpPhase: Math.random() * 18,
      mesh
    });
  }

  // ==========================================================================
  // v15.4.1 MINECRAFT-STYLE OCEAN SEA LIFE ECOSYSTEM (8 Species!)
  // Cod, Salmon, 6 Tropical Reef Fish, Inflating Pufferfish, Leaping Dolphins,
  // Gliding Sea Turtles, Manta Rays & Deep-Sea Squid — Strictly Ocean-Only!
  // ==========================================================================
  _initSeaEcosystem() {
    const matCod     = new THREE.MeshStandardMaterial({ color: 0x9b8b6b, roughness: 0.45, metalness: 0.25 });
    const matSalmon  = new THREE.MeshStandardMaterial({ color: 0xc94a38, roughness: 0.35, metalness: 0.35 });
    const matSalHead = new THREE.MeshStandardMaterial({ color: 0x3b6e5c, roughness: 0.40 });
    const matPuffer  = new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.55 });
    const matPuffSpk = new THREE.MeshStandardMaterial({ color: 0xfff0b3, roughness: 0.6 });
    const matDolphin = new THREE.MeshStandardMaterial({ color: 0x7b9bb5, roughness: 0.26, metalness: 0.30 });
    const matDolBel  = new THREE.MeshStandardMaterial({ color: 0xdce6f0, roughness: 0.35 });
    const matTurtle  = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.65 });
    const matShell   = new THREE.MeshStandardMaterial({ color: 0x40916c, roughness: 0.55 });
    const matManta   = new THREE.MeshStandardMaterial({ color: 0x222a38, roughness: 0.38, metalness: 0.25 });
    const matSquid   = new THREE.MeshStandardMaterial({ color: 0x2b3a67, roughness: 0.50 });
    const matEyeBlk  = new THREE.MeshBasicMaterial({ color: 0x0b0d10 });
    const tropColors = [0xff6b2b, 0x00b4d8, 0xffd60a, 0x9b5de5, 0xf15bb5, 0x2ec4b6];
    const tropMats = tropColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.32, metalness: 0.28 }));
    const matWhite = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.4 });

    const addSea = (kind, mesh, speed, zone, extra = {}) => {
      mesh.visible = false;
      this.scene.add(mesh);
      this.seaCreatures.push(Object.assign({
        kind, mesh, speed, zone,
        gx: 0, gy: -33, gz: 0, yaw: Math.random() * 6.28,
        phase: Math.random() * 14, jumpPhase: Math.random() * 10,
        puffAmt: 0
      }, extra));
    };

    // 1. 10 Cod (Temperate / All Seas)
    for (let i = 0; i < 10; i++) {
      const g = new THREE.Group();
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.30, 0.85), matCod); g.add(b);
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.30), matCod); t.position.z = -0.55; g.add(t);
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.36), matCod); d.position.y = 0.20; g.add(d);
      addSea("cod", g, 3.2, "any", { tail: t });
    }
    // 2. 8 Salmon (Cool / Northern & Coastal Seas)
    for (let i = 0; i < 8; i++) {
      const g = new THREE.Group();
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 1.05), matSalmon); g.add(b);
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.32, 0.34), matSalHead); h.position.z = 0.56; g.add(h);
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.32, 0.34), matSalmon); t.position.z = -0.68; g.add(t);
      addSea("salmon", g, 4.2, "north", { tail: t });
    }
    // 3. 12 Vibrant Tropical Reef Fish (Warm Southern / Tropika / Savanna Seas!)
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group();
      const cm = tropMats[i % tropMats.length];
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.62), cm); g.add(b);
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.39, 0.14), matWhite); st.position.z = 0.08; g.add(st);
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.30, 0.24), cm); t.position.z = -0.42; g.add(t);
      addSea("tropical", g, 3.8, "south", { tail: t });
    }
    // 4. 6 Pufferfish (Inflates into a spiky ball when boats/players come near!)
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.52), matPuffer); g.add(core);
      const spikes = new THREE.Group();
      for (const [sx, sy, sz] of [[0.28,0,0],[-0.28,0,0],[0,0.28,0],[0,-0.28,0],[0,0,0.30],[0,0,-0.30]]) {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 4), matPuffSpk);
        sp.position.set(sx, sy, sz); spikes.add(sp);
      }
      spikes.visible = false; g.add(spikes);
      addSea("puffer", g, 1.9, "south", { spikes });
    }
    // 5. 6 Playful Dolphins (Leap in graceful arcs alongside your boat!)
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 2.45), matDolphin); g.add(b);
      const bel = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 2.2), matDolBel); bel.position.y = -0.26; g.add(bel);
      const sn = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.68), matDolphin); sn.position.set(0, -0.06, 1.48); g.add(sn);
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.52), matDolphin); fin.position.set(0, 0.45, -0.1); fin.rotation.x = -0.35; g.add(fin);
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.10, 0.55), matDolphin); t.position.set(0, 0, -1.45); g.add(t);
      addSea("dolphin", g, 11.5, "any", { tail: t });
    }
    // 6. 5 Sea Turtles (Flapping flippers near beaches & warm straits!)
    for (let i = 0; i < 5; i++) {
      const g = new THREE.Group();
      const sh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.36, 1.35), matShell); g.add(sh);
      const hd = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.44), matTurtle); hd.position.set(0, 0, 0.85); g.add(hd);
      const fL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.32), matTurtle); fL.position.set(-0.82, -0.05, 0.32); g.add(fL);
      const fR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.32), matTurtle); fR.position.set( 0.82, -0.05, 0.32); g.add(fR);
      addSea("turtle", g, 2.4, "south", { finL: fL, finR: fR });
    }
    // 7. 4 Manta Rays (Wide diamond gliders just beneath the waves!)
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group();
      const core = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 2.2), matManta); g.add(core);
      const wL = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.10, 1.45), matManta); wL.position.set(-1.5, 0, 0.1); g.add(wL);
      const wR = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.10, 1.45), matManta); wR.position.set( 1.5, 0, 0.1); g.add(wR);
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 2.2, 5), matManta); tail.rotation.x = Math.PI / 2; tail.position.z = -2.0; g.add(tail);
      addSea("manta", g, 4.6, "any", { finL: wL, finR: wR });
    }
    // 8. 5 Ocean Squid (Bobbing with trailing tentacles in deep northern/open seas!)
    for (let i = 0; i < 5; i++) {
      const g = new THREE.Group();
      const hd = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.92, 0.72), matSquid); hd.position.y = 0.25; g.add(hd);
      for (const sx of [-0.22, 0.22]) {
        const e = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.06), matEyeBlk); e.position.set(sx, 0.15, 0.38); g.add(e);
      }
      const tentGrp = new THREE.Group(); tentGrp.position.y = -0.25;
      for (let t = 0; t < 6; t++) {
        const a = (t / 6) * Math.PI * 2;
        const tn = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.95, 0.10), matSquid);
        tn.position.set(Math.cos(a) * 0.22, -0.45, Math.sin(a) * 0.22); tentGrp.add(tn);
      }
      g.add(tentGrp);
      addSea("squid", g, 2.1, "north", { tail: tentGrp });
    }
  }

  spawnLooseCrate(gx, gz, cargoType = "standard") {
    const cDef = KK.CARGO_TYPES[cargoType] || KK.CARGO_TYPES.standard;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.95), new THREE.MeshStandardMaterial({ color: cDef.color, roughness: 0.85 }));
    mesh.castShadow = true; this.scene.add(mesh);
    const gy = this.world.getTerrainInfo(gx, gz, false).height + 0.36;
    this.looseCrates.push({ gx, gy, gz, cargoType, mesh });
  }

  findNearestCrate(gx, gz, maxDist = 3.2) {
    let best = null, bestD = maxDist;
    for (let i = 0; i < this.looseCrates.length; i++) {
      const c = this.looseCrates[i];
      const d = Math.hypot(c.gx - gx, c.gz - gz);
      if (d < bestD) { bestD = d; best = { crate: c, idx: i, dist: d }; }
    }
    return best;
  }

  removeCrate(idx) {
    const c = this.looseCrates[idx];
    if (c) { this.scene.remove(c.mesh); this.looseCrates.splice(idx, 1); }
  }

  _spawnInitialWildlife(tier = "med") {
    this._wildlifeTier = tier || "med";
    const budgets = {
      potato: { deer: 4,  fish: 10 },
      low:    { deer: 8,  fish: 18 },
      med:    { deer: 14, fish: 28 },
      high:   { deer: 22, fish: 42 }
    };
    const b = budgets[this._wildlifeTier] || budgets.med;
    if (this._spawnDeer) {
      while (this.deers.length < b.deer) this._spawnDeer();
    }
    if (this._spawnFish) {
      while (this.fishes.length < b.fish) this._spawnFish();
    }
    for (let i = 0; i < this.deers.length; i++) {
      if (this.deers[i] && this.deers[i].mesh) this.deers[i].mesh.visible = (i < b.deer);
      if (this.deers[i]) this.deers[i]._tierDisabled = (i >= b.deer);
    }
    for (let i = 0; i < this.fishes.length; i++) {
      if (this.fishes[i] && this.fishes[i].mesh) this.fishes[i].mesh.visible = (i < b.fish);
      if (this.fishes[i]) this.fishes[i]._tierDisabled = (i >= b.fish);
    }
  }

  setWildlifeTier(tier) {
    if (!tier || tier === this._wildlifeTier) return;
    this._spawnInitialWildlife(tier);
  }

  // v17.0 ONE-HIT KILLABLE ANIMALS & SHOOTABLE RIVER FISH (#58, #71, #92)!
  hitAnimalAt(wx, wy, wz, radius = 3.2, dmg = 100, weaponName = "gunfire") {
    const lists = [
      { arr: this.deers,  label: "Deer",          oneHit: true },
      { arr: this.goats,  label: "Mountain Goat", oneHit: true },
      { arr: this.camels, label: "Desert Camel",  oneHit: false },
      { arr: this.fishes, label: "River Fish",    oneHit: true }
    ];
    for (const grp of lists) {
      if (!grp.arr) continue;
      for (const a of grp.arr) {
        if (a._tierDisabled || a.deadTimer > 0) continue;
        const d = Math.hypot(a.gx - wx, a.gz - wz);
        if (d <= radius && Math.abs((a.gy || wy) - wy) < 4.5) {
          a.hp = grp.oneHit ? 0 : ((a.hp !== undefined ? a.hp : 60) - dmg);
          if (a.hp <= 0) {
            a.deadTimer = 28.0;
            a.stunTimer = 28.0;
            if (a.mesh) a.mesh.rotation.z = Math.PI / 2;
            return { hit: true, killed: true, label: grp.label, x: a.gx, y: a.gy, z: a.gz };
          }
          a.stunTimer = 2.0;
          return { hit: true, killed: false, label: grp.label, x: a.gx, y: a.gy, z: a.gz };
        }
      }
    }
    return null;
  }

  update(dt, vehicle, weatherSys, onDeerImpact, sirenPos, seaFocus = null, highFlight = false) {
    this._aiFrame = ((this._aiFrame || 0) + 1) % 3;
    const px = seaFocus ? seaFocus.x : vehicle.pos.x, pz = seaFocus ? seaFocus.z : vehicle.pos.z;
    if (highFlight) {
      if (!this._groundWildHidden) {
        this._groundWildHidden = true;
        for (const arr of [this.deers, this.goats, this.camels]) {
          if (arr) for (let i = 0; i < arr.length; i++) if (arr[i] && arr[i].mesh) arr[i].mesh.visible = false;
        }
      }
      return;
    }
    this._groundWildHidden = false;
    const playerBiomes = this.world.getBiomeWeights(px, pz);
    const isDuskOrNight = (weatherSys.timeOfDay > 17.5 || weatherSys.timeOfDay < 6.5);
    this._updateNpcTraffic(dt, vehicle, px, pz, isDuskOrNight);

    // 1. TAIGA-ONLY DEER
    const inTaiga = (playerBiomes.taiga || 0) > 0.16;
    for (const d of this.deers) {
      if (d._tierDisabled) { if (d.mesh) d.mesh.visible = false; continue; }
      if (d.deadTimer > 0) { d.deadTimer -= dt; if (d.deadTimer <= 0) { d.hp = 60; if (d.mesh) d.mesh.rotation.z = 0; } continue; }
      if (!inTaiga) { d.mesh.visible = false; continue; }
      const hasCoords = Number.isFinite(d.gx) && Number.isFinite(d.gz);
      const distToPlayer = hasCoords ? Math.hypot(d.gx - px, d.gz - pz) : Infinity;
      const curTaiga = hasCoords ? (this.world.getBiomeWeights(d.gx, d.gz).taiga || 0) : 0;
      if (!hasCoords || distToPlayer > 340 || curTaiga < 0.15) {
        let placed = false;
        for (let attempt = 0; attempt < 10; attempt++) {
          const ang = Math.random() * Math.PI * 2, rad = 45 + Math.random() * 210;
          const nx = px + Math.cos(ang) * rad, nz = pz + Math.sin(ang) * rad;
          if ((this.world.getBiomeWeights(nx, nz).taiga || 0) > 0.18 && (!this.world.isDryInland || this.world.isDryInland(nx, nz, 5.0, 4.0))) {
            d.gx = nx;
            d.gz = nz;
            d.gy = this.world.getTerrainInfo(nx, nz, false).height;
            d.state = "wander";
            d.stunTimer = 0;
            d.mesh.rotation.z = 0;
            d.mesh.visible = true;
            placed = true;
            break;
          }
        }
        if (!placed) { d.mesh.visible = false; continue; }
      } else {
        d.mesh.visible = true;
      }
      if (d.stunTimer > 0) { d.stunTimer -= dt; d.mesh.rotation.z = Math.PI * 0.48; if (d.stunTimer <= 0) d.mesh.rotation.z = 0; }
      else {
        d.timer -= dt;
        const dSiren = sirenPos ? Math.hypot(d.gx - sirenPos.x, d.gz - sirenPos.z) : 9999;
        if (dSiren < 220) { d.state = "flee"; d.yaw = Math.atan2(d.gx - sirenPos.x, d.gz - sirenPos.z); d.timer = 4.0; }
        else if (distToPlayer < 45 && vehicle.speedKmh > 18) {
          if (vehicle.headlights && isDuskOrNight && Math.random() < 0.32 && d.state !== "flee") { d.state = "freeze"; d.timer = 2.0; }
          else if (d.state !== "freeze") { d.state = "flee"; d.yaw = Math.atan2(d.gx - px, d.gz - pz) + (Math.random() - 0.5) * 0.9; d.timer = 3.2; }
        } else if (d.timer <= 0) { d.state = Math.random() < 0.45 ? "graze" : "wander"; d.yaw += (Math.random() - 0.5) * 2.2; d.timer = 3 + Math.random() * 5; }
        const spd = d.state === "flee" ? 13.5 : (d.state === "wander" ? 2.6 : 0);
        if (spd > 0) {
          const dnx = d.gx + Math.sin(d.yaw) * spd * dt, dnz = d.gz + Math.cos(d.yaw) * spd * dt; if (!this.world.isDryInland || this.world.isDryInland(dnx, dnz, 5.0, 4.0)) { d.gx = dnx; d.gz = dnz; } else { d.yaw += Math.PI * 0.75; }
          d.phase += dt * (d.state === "flee" ? 14 : 6);
          const sw = Math.sin(d.phase) * (d.state === "flee" ? 0.85 : 0.42);
          const legs = d.mesh.userData.legs;
          legs[0].rotation.x = sw; legs[1].rotation.x = -sw; legs[2].rotation.x = -sw; legs[3].rotation.x = sw;
        }
        const deerHitRad = Math.max(2.55, Math.max(vehicle.spec.bodyWidth, vehicle.spec.bodyLen * 0.56) * 0.54 + 0.75);
        if (distToPlayer < deerHitRad && vehicle.speedKmh > 10 && Math.abs(d.gy - vehicle.pos.y) < 2.8) { d.hp = 0; d.deadTimer = 28.0; d.stunTimer = 28.0; if (onDeerImpact) onDeerImpact("deer", vehicle.speedKmh, d.gx, d.gz); }
      }
      if (this._aiFrame === 0 || d.gy === undefined) {
        const ti = this.world.getTerrainInfo(d.gx, d.gz, false);
        d.gy = ti.height; d._wet = ti.waterDepth >= 0.3;
      }
      this.world.toLocal(d.gx, d.gy, d.gz, d.mesh.position);
      d.mesh.rotation.y = d.yaw; d.mesh.visible = distToPlayer < 290 && !d._wet;
    }

    // 2. SNOWY MOUNTAIN GOATS
    const inSnowMtn = (playerBiomes.mountains > 0.32 || vehicle.pos.y > 135 || weatherSys.weather === "snow");
    for (const g of this.goats) {
      if (g.deadTimer > 0) { g.deadTimer -= dt; if (g.deadTimer <= 0) { g.hp = 60; if (g.mesh) g.mesh.rotation.z = 0; } continue; }
      if (!inSnowMtn) { g.mesh.visible = false; continue; }
      const dP = Math.hypot(g.gx - px, g.gz - pz);
      if (dP > 320) {
        const ang = Math.random() * 6.28, rad = 85 + Math.random() * 175;
        const nx = px + Math.cos(ang) * rad, nz = pz + Math.sin(ang) * rad;
        if ((this.world.getBiomeWeights(nx, nz).mountains > 0.28 || this.world.getTerrainInfo(nx, nz, false).height > 125) && (!this.world.isDryInland || this.world.isDryInland(nx, nz, 6.0, 5.0))) { g.gx = nx; g.gz = nz; }
        else { g.mesh.visible = false; continue; }
      }
      g.timer -= dt;
      if (dP < 38 && vehicle.speedKmh > 12) { g.state = "flee"; g.yaw = Math.atan2(g.gx - px, g.gz - pz); g.timer = 2.8; }
      else if (g.timer <= 0) { g.state = Math.random() < 0.5 ? "graze" : "wander"; g.yaw += (Math.random() - 0.5) * 2.4; g.timer = 2.5 + Math.random() * 4; }
      const spd = g.state === "flee" ? 9.5 : (g.state === "wander" ? 2.0 : 0);
      if (spd > 0) {
        const gnx = g.gx + Math.sin(g.yaw) * spd * dt, gnz = g.gz + Math.cos(g.yaw) * spd * dt; if (!this.world.isDryInland || this.world.isDryInland(gnx, gnz, 5.0, 4.0)) { g.gx = gnx; g.gz = gnz; } else { g.yaw += Math.PI * 0.75; }
        g.phase += dt * (g.state === "flee" ? 13 : 5);
        const sw = Math.sin(g.phase) * 0.65;
        const legs = g.mesh.userData.legs;
        legs[0].rotation.x = sw; legs[1].rotation.x = -sw; legs[2].rotation.x = -sw; legs[3].rotation.x = sw;
      }
      const gti = this.world.getTerrainInfo(g.gx, g.gz, false);
      g.gy = gti.height;
      this.world.toLocal(g.gx, g.gy, g.gz, g.mesh.position); g.mesh.rotation.y = g.yaw; g.mesh.visible = dP < 270 && gti.waterDepth < 0.15;
    }

    // 3. DESERT CAMELS
    const inDesert = playerBiomes.desert > 0.34;
    for (const c of this.camels) {
      if (c.deadTimer > 0) { c.deadTimer -= dt; if (c.deadTimer <= 0) { c.hp = 80; if (c.mesh) c.mesh.rotation.z = 0; } continue; }
      if (!inDesert) { c.mesh.visible = false; continue; }
      const dP = Math.hypot(c.gx - px, c.gz - pz);
      if (dP > 360 || this.world.getBiomeWeights(c.gx, c.gz).desert < 0.30) {
        const ang = Math.random() * 6.28, rad = 95 + Math.random() * 195;
        const nx = px + Math.cos(ang) * rad, nz = pz + Math.sin(ang) * rad;
        if (this.world.getBiomeWeights(nx, nz).desert > 0.32 && (!this.world.isDryInland || this.world.isDryInland(nx, nz, 6.0, 5.0))) { c.gx = nx; c.gz = nz; c.stunTimer = 0; c.mesh.rotation.z = 0; }
        else { c.mesh.visible = false; continue; }
      }
      if (c.stunTimer > 0) { c.stunTimer -= dt; c.mesh.rotation.z = Math.PI * 0.45; if (c.stunTimer <= 0) c.mesh.rotation.z = 0; }
      else {
        c.timer -= dt;
        if (dP < 42 && vehicle.speedKmh > 16) { c.state = "flee"; c.yaw = Math.atan2(c.gx - px, c.gz - pz); c.timer = 3.2; }
        else if (c.timer <= 0) { c.state = Math.random() < 0.45 ? "graze" : "wander"; c.yaw += (Math.random() - 0.5) * 1.8; c.timer = 3 + Math.random() * 6; }
        const spd = c.state === "flee" ? 8.8 : (c.state === "wander" ? 1.9 : 0);
        if (spd > 0) {
          const cnx = c.gx + Math.sin(c.yaw) * spd * dt, cnz = c.gz + Math.cos(c.yaw) * spd * dt; if (!this.world.isDryInland || this.world.isDryInland(cnx, cnz, 5.0, 4.0)) { c.gx = cnx; c.gz = cnz; } else { c.yaw += Math.PI * 0.75; }
          c.phase += dt * (c.state === "flee" ? 9 : 4);
          const sw = Math.sin(c.phase) * 0.52;
          const legs = c.mesh.userData.legs;
          legs[0].rotation.x = sw; legs[1].rotation.x = -sw; legs[2].rotation.x = -sw; legs[3].rotation.x = sw;
        }
        const camelHitRad = Math.max(2.8, Math.max(vehicle.spec.bodyWidth, vehicle.spec.bodyLen * 0.56) * 0.54 + 0.85);
      if (dP < camelHitRad && vehicle.speedKmh > 12 && Math.abs(c.gy - vehicle.pos.y) < 3.0) { c.stunTimer = 6.0; if (onDeerImpact) onDeerImpact("camel", vehicle.speedKmh, c.gx, c.gz); }
      }
      const cti = this.world.getTerrainInfo(c.gx, c.gz, false);
      c.gy = cti.height;
      this.world.toLocal(c.gx, c.gy, c.gz, c.mesh.position); c.mesh.rotation.y = c.yaw; c.mesh.visible = dP < 310 && cti.waterDepth < 0.15;
    }

    // 3B. v15.0.2 ISLAND-SPECIFIC WILDLIFE (Savanna Zebras & Giraffes, Tropical Macaws & Boars, Arctic Polar Bears, Site-140 Rad-Wolves!)
    const updateHerd = (list, activeFlag, biomeKey, fleeSpd, walkSpd) => {
      for (const a of list) {
        if (!activeFlag) { a.mesh.visible = false; continue; }
        const zc = KK.ZOLOTOY_CITY;
        const zLim = zc ? (zc.halfSpan + 95) : 0;
        const curInZCity = !!(zc && Math.abs(a.gx - zc.cx) < zLim && Math.abs(a.gz - zc.cz) < zLim);
        const dP = Math.hypot(a.gx - px, a.gz - pz);
        if (curInZCity || dP > 360 || (this.world.getBiomeWeights(a.gx, a.gz)[biomeKey] || 0) < 0.25) {
          const ang = Math.random() * 6.28, rad = 85 + Math.random() * 210;
          const nx = px + Math.cos(ang) * rad, nz = pz + Math.sin(ang) * rad;
          const inZCity = !!(zc && Math.abs(nx - zc.cx) < zLim && Math.abs(nz - zc.cz) < zLim);
          if (!inZCity && (this.world.getBiomeWeights(nx, nz)[biomeKey] || 0) > 0.28 && (!this.world.isDryInland || this.world.isDryInland(nx, nz, 5.5, 5.0))) {
            a.gx = nx; a.gz = nz; a.state = "wander";
          } else { a.mesh.visible = false; continue; }
        }
        a.timer -= dt;
        if (dP < 42 && vehicle.speedKmh > 14) { a.state = "flee"; a.yaw = Math.atan2(a.gx - px, a.gz - pz); a.timer = 3.2; }
        else if (a.timer <= 0) { a.state = Math.random() < 0.4 ? "graze" : "wander"; a.yaw += (Math.random() - 0.5) * 2.0; a.timer = 2.5 + Math.random() * 5; }
        const spd = a.state === "flee" ? fleeSpd : (a.state === "wander" ? walkSpd : 0);
        if (spd > 0) {
          const anx = a.gx + Math.sin(a.yaw) * spd * dt, anz = a.gz + Math.cos(a.yaw) * spd * dt; const stepInZCity = !!(zc && Math.abs(anx - zc.cx) < zLim && Math.abs(anz - zc.cz) < zLim); if (!stepInZCity && (!this.world.isDryInland || this.world.isDryInland(anx, anz, 5.0, 4.0))) { a.gx = anx; a.gz = anz; } else { a.yaw += Math.PI * 0.75; }
          a.phase += dt * (a.state === "flee" ? 12 : 5);
          const sw = Math.sin(a.phase) * 0.55;
          a.legs[0].rotation.x = sw; a.legs[1].rotation.x = -sw; a.legs[2].rotation.x = -sw; a.legs[3].rotation.x = sw;
        }
        const ti = this.world.getTerrainInfo(a.gx, a.gz, false);
        a.gy = ti.height; this.world.toLocal(a.gx, a.gy, a.gz, a.mesh.position);
        a.mesh.rotation.y = a.yaw; a.mesh.visible = dP < 310 && ti.waterDepth < 0.25;
      }
    };

    const inSav = (playerBiomes.savanna || 0) > 0.30;
    const inTrop = (playerBiomes.tropical || 0) > 0.30;
    const inArc = (playerBiomes.arctic || 0) > 0.30;
    const inRad = (playerBiomes.radioactive || 0) > 0.30;

    updateHerd(this.zebras,     inSav,  "savanna",     13.5, 2.8);
    updateHerd(this.giraffes,   inSav,  "savanna",      9.5, 2.2);
    updateHerd(this.boars,      inTrop, "tropical",    10.5, 2.4);
    updateHerd(this.polarBears, inArc,  "arctic",       9.0, 2.0);
    updateHerd(this.radWolves,  inRad,  "radioactive", 14.5, 3.4);

    for (const m of this.macaws) {
      if (!inTrop) { m.mesh.visible = false; continue; }
      const dP = Math.hypot(m.gx - px, m.gz - pz);
      if (dP > 320) {
        const ang = Math.random() * 6.28, rad = 40 + Math.random() * 140;
        m.gx = px + Math.cos(ang) * rad; m.gz = pz + Math.sin(ang) * rad;
      }
      m.yaw += dt * 0.45;
      m.gx += Math.sin(m.yaw) * 11.5 * dt;
      m.gz += Math.cos(m.yaw) * 11.5 * dt;
      m.phase += dt * 14.0;
      const fl = Math.sin(m.phase) * 0.62;
      m.wings[0].rotation.z = fl; m.wings[1].rotation.z = -fl;
      const gh = this.world.getTerrainInfo(m.gx, m.gz, false).height;
      m.gy = gh + m.altOff + Math.sin(m.phase * 0.12) * 2.2;
      this.world.toLocal(m.gx, m.gy, m.gz, m.mesh.position);
      m.mesh.rotation.y = m.yaw; m.mesh.visible = dP < 290;
    }

    // 4. GREAT KRASNAYA RIVER FISH SCHOOLS (5 Spread-Out Multi-Species Schools!)
    const rcP = this.world.getRiverChannel(px, pz);
    const nearRiver = rcP.seg && rcP.dist < 185;
    for (const f of this.fishes) {
      if (f._tierDisabled || !nearRiver) { f.mesh.visible = false; continue; }
      const dF = Math.hypot(f.gx - px, f.gz - pz);
      const rcCheck = this.world.getRiverChannel(f.gx, f.gz);
      if (dF > 175 || !rcCheck.seg || rcCheck.dist > rcCheck.seg.halfWidth * 1.15) {
        const seg = rcP.seg;
        const dx = seg.x1 - seg.x0, dz = seg.z1 - seg.z0, len = Math.hypot(dx, dz) || 1;
        const dirX = dx / len, dirZ = dz / len;
        const perpX = -dirZ, perpZ = dirX;
        // Spread the 5 schools cleanly upstream-to-downstream along the river + per-fish 3D spread!
        const schoolFrac = 0.10 + ((f.schoolId || 0) / 5) * 0.80;
        const schoolLatBias = (((f.schoolId || 0) % 3) - 1) * seg.halfWidth * 0.34;
        const longPos = schoolFrac * len + (f.offLong || 0);
        const clampedLong = Math.max(2, Math.min(len - 2, longPos));
        const latPos = Math.max(-seg.halfWidth * 0.78, Math.min(seg.halfWidth * 0.78, schoolLatBias + (f.offLat || 0) * seg.halfWidth * 0.85));
        f.gx = seg.x0 + dirX * clampedLong + perpX * latPos;
        f.gz = seg.z0 + dirZ * clampedLong + perpZ * latPos;
        // Alternate upstream/downstream cruising per school with natural spread
        f.yaw = Math.atan2(dirX, dirZ) + ((f.schoolId % 2 === 0) ? 0 : Math.PI) + (Math.random() - 0.5) * 0.35;
      }

      // Startle & dart away when player/vehicle approaches within 9m
      if (dF < 9.5) {
        f.fleeTimer = 1.6;
        const awayYaw = Math.atan2(f.gx - px, f.gz - pz);
        let diff = awayYaw - f.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        f.yaw += diff * Math.min(1, dt * 6.0);
      } else if (f.fleeTimer > 0) {
        f.fleeTimer = Math.max(0, f.fleeTimer - dt);
      }

      const fleeing = f.fleeTimer > 0;
      const swimSpd = (f.speed || 2.2) * (fleeing ? 2.35 : 1.0);
      const tailFreq = fleeing ? 18.0 : (6.8 + (f.speed || 2.2) * 1.4);
      f.phase += dt * tailFreq;
      f.jumpPhase += dt * (0.55 + (f.id % 5) * 0.08);

      const weave = Math.sin(f.phase * 0.22 + (f.schoolId || 0) * 1.3) * 0.28;
      const moveYaw = f.yaw + weave;
      f.gx += Math.sin(moveYaw) * swimSpd * dt;
      f.gz += Math.cos(moveYaw) * swimSpd * dt;

      const rcF = this.world.getRiverChannel(f.gx, f.gz);
      if (rcF.seg && rcF.dist < rcF.seg.halfWidth * 0.92) {
        // Gentle staggered single-fish surface leap (rare & natural)
        const cyc = f.jumpPhase % 14.5;
        const leaping = (cyc < 0.78 && !fleeing);
        const depth = (typeof f.depthOff === "number") ? f.depthOff : -0.40;
        const leapH = leaping ? (depth + Math.sin((cyc / 0.78) * Math.PI) * 1.12) : (depth + Math.sin(f.phase * 0.18) * 0.08);
        f.gy = rcF.waterY + leapH;
        this.world.toLocal(f.gx, f.gy, f.gz, f.mesh.position);
        f.mesh.rotation.y = moveYaw + Math.sin(f.phase) * 0.07;
        f.mesh.rotation.x = leaping ? -Math.cos((cyc / 0.78) * Math.PI) * 0.58 : (Math.cos(f.phase * 0.18) * 0.05);
        f.mesh.rotation.z = Math.sin(f.phase * 0.5) * 0.06;
        if (f.mesh.userData && f.mesh.userData.tailPiv) {
          f.mesh.userData.tailPiv.rotation.y = Math.sin(f.phase) * (fleeing ? 0.62 : 0.42);
        }
        f.mesh.visible = dF < 165;
      } else {
        // Steer smoothly back toward channel center instead of vanishing
        f.yaw += Math.PI * 0.78;
        f.gx += Math.sin(f.yaw) * 1.2;
        f.gz += Math.cos(f.yaw) * 1.2;
        f.mesh.visible = false;
      }
    }

    // 5. v15.4.1 MINECRAFT-STYLE OCEAN SEA LIFE (Strictly Ocean-Only — Cod, Salmon, Tropical, Puffer, Dolphins, Turtles, Mantas & Squid!)
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const pTerr = this.world.getTerrainInfo(px, pz, false);
    const nearOcean = (playerBiomes.ocean || 0) > 0.05 || pTerr.height < seaL + 8.0;
    if (this.seaCreatures) {
      for (let si = 0; si < this.seaCreatures.length; si++) {
        const sc = this.seaCreatures[si];
        if (!nearOcean) { sc.mesh.visible = false; continue; }
        // Regional ocean flavor (warm southern seas vs cool northern seas)
        if (sc.zone === "south" && pz < -5000) { sc.mesh.visible = false; continue; }
        if (sc.zone === "north" && pz >  5000) { sc.mesh.visible = false; continue; }

        const dS = Math.hypot(sc.gx - px, sc.gz - pz);
        if (dS > 240 || dS < 2 || this.world.getTerrainInfo(sc.gx, sc.gz, false).height > seaL - 1.2) {
          const ang = Math.random() * 6.28, rad = 28 + Math.random() * 145;
          const nx = px + Math.cos(ang) * rad, nz = pz + Math.sin(ang) * rad;
          if (this.world.getTerrainInfo(nx, nz, false).height < seaL - 1.8) {
            sc.gx = nx; sc.gz = nz; sc.yaw = Math.random() * 6.28;
          } else { sc.mesh.visible = false; continue; }
        }

        sc.phase += dt * (sc.kind === "dolphin" ? 5.5 : 4.2);
        sc.jumpPhase += dt * (sc.kind === "dolphin" ? 1.15 : 0.72);
        const nx = sc.gx + Math.sin(sc.yaw) * sc.speed * dt;
        const nz = sc.gz + Math.cos(sc.yaw) * sc.speed * dt;
        if (this.world.getTerrainInfo(nx, nz, false).height < seaL - 1.5) {
          sc.gx = nx; sc.gz = nz;
        } else {
          sc.yaw += Math.PI * 0.78;
        }
        sc.yaw += Math.sin(sc.phase * 0.25) * 0.35 * dt;

        let depthY = seaL - 0.55;
        let pitchX = 0;
        if (sc.kind === "dolphin") {
          const cyc = sc.jumpPhase % 4.6;
          if (cyc < 1.15) {
            const u = cyc / 1.15;
            depthY = seaL - 0.3 + Math.sin(u * Math.PI) * 2.6;
            pitchX = -Math.cos(u * Math.PI) * 0.72;
          } else {
            depthY = seaL - 0.45 + Math.sin(sc.phase) * 0.15;
          }
          if (sc.tail) sc.tail.rotation.x = Math.sin(sc.phase * 2.0) * 0.35;
        } else if (sc.kind === "puffer") {
          const scared = dS < 22;
          sc.puffAmt += ((scared ? 1.0 : 0.0) - sc.puffAmt) * Math.min(1, dt * 6);
          const s = 1.0 + sc.puffAmt * 1.15;
          sc.mesh.scale.set(s, s, s);
          if (sc.spikes) sc.spikes.visible = sc.puffAmt > 0.35;
          depthY = seaL - 0.45 + Math.sin(sc.phase) * 0.12;
        } else if (sc.kind === "turtle" || sc.kind === "manta") {
          depthY = seaL - (sc.kind === "manta" ? 0.85 : 0.35) + Math.sin(sc.phase * 0.6) * 0.12;
          const flap = Math.sin(sc.phase * 1.4) * (sc.kind === "manta" ? 0.32 : 0.45);
          if (sc.finL) sc.finL.rotation.z = flap;
          if (sc.finR) sc.finR.rotation.z = -flap;
        } else if (sc.kind === "squid") {
          depthY = seaL - 1.1 + Math.sin(sc.phase * 0.9) * 0.55;
          if (sc.tail) sc.tail.rotation.x = Math.sin(sc.phase * 1.6) * 0.28;
        } else {
          // Cod, Salmon & Tropical Fish (Occasional playful surface leaps!)
          const cyc = sc.jumpPhase % 7.5;
          if (cyc < 0.70) {
            const u = cyc / 0.70;
            depthY = seaL - 0.25 + Math.sin(u * Math.PI) * 0.95;
            pitchX = -Math.cos(u * Math.PI) * 0.55;
          } else {
            depthY = seaL - 0.42;
          }
          if (sc.tail) sc.tail.rotation.y = Math.sin(sc.phase * 3.0) * 0.42;
        }

        sc.gy = depthY;
        this.world.toLocal(sc.gx, sc.gy, sc.gz, sc.mesh.position);
        sc.mesh.rotation.set(pitchX, sc.yaw, 0, "YXZ");
        sc.mesh.visible = dS < 210;
      }
    }

    for (const c of this.looseCrates) {
      this.world.toLocal(c.gx, c.gy, c.gz, c.mesh.position);
      c.mesh.visible = Math.hypot(c.gx - px, c.gz - pz) < 250;
    }
  }

  updateWinchLine(vehicle, remotePlayersMap) {
    if (!vehicle.winch.active) { this.winchGroup.visible = false; return; }
    if (!this._wAnchorG) {
      this._wAnchorG = new THREE.Vector3();
      this._wLocalAtt = new THREE.Vector3();
      this._wStartG = new THREE.Vector3();
      this._wStartL = new THREE.Vector3();
      this._wEndL = new THREE.Vector3();
      this._wDir = new THREE.Vector3();
    }
    let anchorG = vehicle.winch.anchorPos;
    if (vehicle.winch.targetPeerId && remotePlayersMap) {
      const rp = remotePlayersMap.get(vehicle.winch.targetPeerId);
      if (rp) anchorG = this._wAnchorG.set(rp.gx, rp.gy + 0.8, rp.gz);
    }
    if (!anchorG) { this.winchGroup.visible = false; return; }
    this.winchGroup.visible = true;
    const localAtt = vehicle.winch.localAttach || this._wLocalAtt.set(0, 0.62, vehicle.spec.bodyLen * 0.5);
    const startG = this._wStartG.copy(localAtt).applyQuaternion(vehicle.quat).add(vehicle.pos);
    const startL = this.world.toLocal(startG.x, startG.y, startG.z, this._wStartL);
    const endL = this.world.toLocal(anchorG.x, anchorG.y, anchorG.z, this._wEndL);
    const dist = startL.distanceTo(endL);
    const sagAmp = Math.max(0.08, Math.min(2.4, (vehicle.winch.length - dist) * 0.18));

    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const sag = Math.sin(t * Math.PI) * sagAmp;
      this._winchPts[i].set(
        startL.x + (endL.x - startL.x) * t,
        startL.y + (endL.y - startL.y) * t - sag,
        startL.z + (endL.z - startL.z) * t
      );
    }
    const dir = this._wDir;
    for (let s = 0; s < 12; s++) {
      const a = this._winchPts[s], b = this._winchPts[s + 1];
      dir.subVectors(b, a);
      const len = Math.max(0.02, dir.length());
      const seg = this.winchSegs[s];
      seg.position.copy(a).addScaledVector(dir, 0.5);
      seg.scale.set(1, len + 0.04, 1);
      seg.quaternion.setFromUnitVectors(this._winchYAxis, dir.normalize());
    }
    this.winchHook.position.copy(endL);
    this.winchHook.lookAt(startL);
  }

  // v15.1.5 REMOTE PLAYERS' THICK 3D WINCH CABLES!
  setRemoteWinch(peerId, msg) {
    if (!peerId) return;
    if (!msg || !msg.active) {
      this.removeRemoteWinch(peerId);
      return;
    }
    let rw = this.remoteWinches.get(peerId);
    if (!rw) {
      const grp = new THREE.Group();
      const segs = [];
      for (let s = 0; s < 12; s++) {
        const seg = new THREE.Mesh(this._ropeGeo, this._ropeMat);
        seg.frustumCulled = false;
        grp.add(seg); segs.push(seg);
      }
      const hook = new THREE.Mesh(this._hookGeo, this._hookMat);
      hook.frustumCulled = false;
      grp.add(hook);
      this.scene.add(grp);
      rw = { group: grp, segs, hook, data: msg };
      this.remoteWinches.set(peerId, rw);
    } else {
      rw.data = msg;
    }
  }

  removeRemoteWinch(peerId) {
    const rw = this.remoteWinches.get(peerId);
    if (rw) {
      this.scene.remove(rw.group);
      this.remoteWinches.delete(peerId);
    }
  }

  updateRemoteWinches(localVehicle, localPeerId, remotePlayersMap) {
    if (!this.remoteWinches || this.remoteWinches.size === 0 || !remotePlayersMap) return;
    const dir    = this._rwDir    || (this._rwDir    = new THREE.Vector3());
    const endG   = this._rwEndG   || (this._rwEndG   = new THREE.Vector3());
    const startL = this._rwStartL || (this._rwStartL = new THREE.Vector3());
    const endL   = this._rwEndL   || (this._rwEndL   = new THREE.Vector3());
    for (const [pid, rw] of this.remoteWinches.entries()) {
      const owner = remotePlayersMap.get(pid);
      if (!owner || owner.onFoot || owner.plane || owner.boat) { this.removeRemoteWinch(pid); continue; }
      const d = rw.data;
      let hasEnd = false;
      if (d.targetPeerId) {
        if (d.targetPeerId === localPeerId && localVehicle) {
          endG.set(localVehicle.pos.x, localVehicle.pos.y + 0.85, localVehicle.pos.z);
          hasEnd = true;
        } else {
          const tp = remotePlayersMap.get(d.targetPeerId);
          if (tp && !tp.plane && !tp.boat) { endG.set(tp.gx, tp.gy + 0.85, tp.gz); hasEnd = true; }
        }
      } else if (d.anchorPos) {
        endG.set(d.anchorPos.x, d.anchorPos.y, d.anchorPos.z);
        hasEnd = true;
      }
      if (!hasEnd) { this.removeRemoteWinch(pid); continue; }
      this.world.toLocal(owner.gx, owner.gy + 0.85, owner.gz, startL);
      this.world.toLocal(endG.x, endG.y, endG.z, endL);
      const dist = startL.distanceTo(endL);
      if (dist > 165) { this.removeRemoteWinch(pid); continue; }
      rw.group.visible = true;
      const sagAmp = Math.max(0.08, Math.min(2.2, ((d.length || dist) - dist) * 0.18));
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const sag = Math.sin(t * Math.PI) * sagAmp;
        this._winchPts[i].set(
          startL.x + (endL.x - startL.x) * t,
          startL.y + (endL.y - startL.y) * t - sag,
          startL.z + (endL.z - startL.z) * t
        );
      }
      for (let s = 0; s < 12; s++) {
        const a = this._winchPts[s], b = this._winchPts[s + 1];
        dir.subVectors(b, a);
        const len = Math.max(0.02, dir.length());
        const seg = rw.segs[s];
        seg.position.copy(a).addScaledVector(dir, 0.5);
        seg.scale.set(1, len + 0.04, 1);
        seg.quaternion.setFromUnitVectors(this._winchYAxis, dir.normalize());
      }
      rw.hook.position.copy(endL);
      rw.hook.lookAt(startL);
    }
  }

  // ==========================================================================
  // REAL-MODEL REGIONAL NPC TRAFFIC (Collisions, Grudges, Steering, Racing & Zolotoy Lambo Police!)
  // ==========================================================================
  _ensureNpcTrafficPool() {
    if (this._npcTrafficInit || !KK.VehicleBuilder || !KK.VEHICLES) return;
    this._npcTrafficInit = true;
    const roster = [
      { vid: "uaz452",        col: "#5b7065", pers: "commuter", name: "Oblast Commuter",      baseSpd: 15.0, maxSpd: 29.0 }, // ~104 km/h
      { vid: "jimny",         col: "#c8a951", pers: "commuter", name: "Forest Ranger",        baseSpd: 16.0, maxSpd: 36.0 }, // ~130 km/h
      { vid: "hilux",         col: "#b83b3b", pers: "rager",    name: "Oblast Road-Rager",    baseSpd: 24.0, maxSpd: 42.0 }, // ~151 km/h
      { vid: "fortuner",      col: "#dfe6ed", pers: "commuter", name: "Suburb Cruiser",       baseSpd: 18.0, maxSpd: 43.0 }, // ~155 km/h
      { vid: "kamaz",         col: "#d97706", pers: "trucker",  name: "Heavy Freighter",      baseSpd: 12.5, maxSpd: 26.0 }, // ~94 km/h
      { vid: "wrx",           col: "#1d4ed8", pers: "racer",    name: "Rally Drifter",        baseSpd: 30.0, maxSpd: 58.0 }, // ~209 km/h
      { vid: "gtr_r35",       col: "#e2e8f0", pers: "racer",    name: "Street Racer GT-R",    baseSpd: 35.0, maxSpd: 68.0 }, // ~245 km/h
      { vid: "nsx_typer",     col: "#dc2626", pers: "racer",    name: "Street Racer NSX",     baseSpd: 34.0, maxSpd: 65.0 }, // ~234 km/h
      { vid: "maz537",        col: "#4d5e4a", pers: "trucker",  name: "Timber Hauler",        baseSpd: 12.0, maxSpd: 25.0 }, // ~90 km/h
      { vid: "toroferro_v12", col: "#f8fafc", pers: "police_savanna", name: "ZOLOTOY POLICE LAMBO", baseSpd: 30.0, maxSpd: 89.0, savannaOnly: true },
      { vid: "toroferro_v12", col: "#f8fafc", pers: "police_savanna", name: "ZOLOTOY INTERCEPTOR",  baseSpd: 32.0, maxSpd: 89.0, savannaOnly: true }
    ];
    for (let i = 0; i < roster.length; i++) {
      const def = roster[i];
      const useVid = KK.VEHICLES[def.vid] ? def.vid : "uaz452";
      const spec = KK.VEHICLES[useVid];
      const st = KK.createDefaultVehicleState(useVid);
      st.paintColor = def.col;
      const rig = KK.VehicleBuilder.buildVehicle(useVid, st, false, true);
      if (!rig || !rig.root) continue;
      rig.root.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });

      let matPolB = null, matPolR = null;
      if (def.pers === "police_savanna") {
        // Sleek Zolotoy/Dubai Lambo Police Emerald-Gold stripe + low-profile flashing aero lightbar!
        const parentT = rig.chassis || rig.root;
        const matPolGreen = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.3, metalness: 0.35 });
        const matBar = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4, metalness: 0.7 });
        matPolB = new THREE.MeshBasicMaterial({ color: 0x00b4ff });
        matPolR = new THREE.MeshBasicMaterial({ color: 0xff2233 });
        for (const sx of [-0.99, 0.99]) {
          const str = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 2.8), matPolGreen);
          str.position.set(sx, 0.56, 0.0); parentT.add(str);
        }
        const bar = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.06, 0.20), matBar);
        bar.position.set(0, 1.18, -0.10); parentT.add(bar);
        const bL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.10, 0.18), matPolB);
        bL.position.set(-0.32, 1.24, -0.10); parentT.add(bL);
        const bR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.10, 0.18), matPolR);
        bR.position.set(0.32, 1.24, -0.10); parentT.add(bR);
        const tag = KK.VehicleBuilder.createNameSprite("🚔 ZOLOTOY POLICE", "#34d399");
        tag.position.set(0, 2.15, 0); rig.root.add(tag);
      }

      // Compute exact tire-bottom offset so rubber kisses the asphalt (zero floating/jack-stand gap!)
      const wRad = spec ? (spec.wheelRadius || 0.42) : 0.42;
      let minTireBottom = 0;
      if (spec && Array.isArray(spec.wheels) && spec.wheels.length > 0) {
        minTireBottom = Infinity;
        for (let wi = 0; wi < spec.wheels.length; wi++) {
          const wy = typeof spec.wheels[wi].y === "number" ? spec.wheels[wi].y : wRad;
          if (wy - wRad < minTireBottom) minTireBottom = wy - wRad;
        }
      }
      const groundLiftY = Number.isFinite(minTireBottom) ? Math.max(-0.08, Math.min(0.28, -minTireBottom + 0.02)) : 0.04;
      const wheelCount = (spec && spec.wheels) ? spec.wheels.length : 4;

      if (rig.cockpitGrp) rig.cockpitGrp.visible = false;
      rig.root.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
      const mergeTgt = rig.chassis || rig.armorChassis;
      if (KK.mergeStaticGroup && mergeTgt) {
        const npcSkip = new Set();
        if (rig.cockpitGrp) npcSkip.add(rig.cockpitGrp);
        if (matPolB || matPolR) {
          mergeTgt.traverse((o) => {
            if (o.isMesh && (o.material === matPolB || o.material === matPolR)) npcSkip.add(o);
          });
        }
        KK.mergeStaticGroup(mergeTgt, npcSkip, { castShadow: false, receiveShadow: false });
      }
      if (KK.mergeStaticGroup && Array.isArray(rig.wheelAssemblies)) {
        for (let wi = 0; wi < rig.wheelAssemblies.length; wi++) {
          const wa = rig.wheelAssemblies[wi];
          if (wa && wa.spinGroup) KK.mergeStaticGroup(wa.spinGroup, null, { castShadow: false, receiveShadow: false });
        }
      }
      rig.root.visible = false;
      this.scene.add(rig.root);
      this.npcTraffic.push({
        rig, spec, vid: useVid, pers: def.pers, name: def.name,
        savannaOnly: !!def.savannaOnly,
        matPolB, matPolR,
        groundLiftY, wheelCount,
        wheelSpins: new Array(wheelCount).fill(0),
        wheelOffsets: new Array(wheelCount).fill(0),
        baseSpd: def.baseSpd, maxSpd: def.maxSpd || (def.baseSpd * 1.6), curSpd: def.baseSpd,
        seg: null, segT: 0.5, dir: 1,
        gx: 0, gy: 0, gz: 0, yaw: 0, yawVel: 0, pitch: 0, steerAngle: 0,
        knockVx: 0, knockVz: 0,
        active: false, isStranded: false, rescued: false,
        grudgeTimer: 0, reverseTimer: 0, racing: false, raceDist: 0,
        bumpCd: 0, honkCd: 0, hazardT: 0,
        hp: (def.pers === "trucker" || def.pers === "police_savanna") ? 160 : 100,
        maxHp: (def.pers === "trucker" || def.pers === "police_savanna") ? 160 : 100,
        burning: false, exploded: false,
        gunReaction: null, surrenderTimer: 0, panicTimer: 0, robbed: false,
        driver: null
      });
    }
  }

  _clearNpcCarDriver(c) {
    if (c && c.driver) {
      if (c.driver.mesh && this.scene) {
        this.scene.remove(c.driver.mesh);
        if (window.__GAME__ && window.__GAME__._disposeObject3D) {
          window.__GAME__._disposeObject3D(c.driver.mesh);
        }
      }
      c.driver = null;
    }
  }

  _spawnNpcCarDriver(c, game) {
    if (!c || c.driver || c.exploded) return;
    // Weapon roll: usually pistol (80%), rarely shotgun (10%), AK-74M (7%), or Mosin (3%)!
    const r = Math.random();
    let weaponId = "makarov", weaponName = "Makarov Pistol", dmg = 11, fireRate = 0.78, range = 44;
    if (c.pers === "police_savanna") {
      if (r < 0.65) { weaponId = "makarov"; weaponName = "Service Pistol"; dmg = 13; fireRate = 0.65; range = 52; }
      else { weaponId = "ak74"; weaponName = "Police AK-74M"; dmg = 15; fireRate = 0.34; range = 62; }
    } else if (r < 0.80) {
      weaponId = "makarov"; weaponName = "Makarov Pistol"; dmg = 10; fireRate = 0.82; range = 42;
    } else if (r < 0.90) {
      weaponId = "toz34"; weaponName = "TOZ-34 Shotgun"; dmg = 18; fireRate = 1.25; range = 30;
    } else if (r < 0.97) {
      weaponId = "ak74"; weaponName = "AK-74M"; dmg = 14; fireRate = 0.38; range = 56;
    } else {
      weaponId = "mosin"; weaponName = "Mosin-Nagant Rifle"; dmg = 26; fireRate = 1.45; range = 72;
    }

    // Spawn driver right next to the left-side car door
    const sideX = -Math.cos(c.yaw) * 2.15, sideZ = Math.sin(c.yaw) * 2.15;
    const dgx = c.gx + sideX, dgz = c.gz + sideZ;
    const dgy = this.world ? this.world.getTerrainInfo(dgx, dgz, false).height : c.gy;

    let mesh = null;
    if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
      const jacketCols = ["#2a3439", "#4a3b2c", "#1e3a5f", "#3f3f46", "#5c2b29"];
      const isCop = (c.pers === "police_savanna");
      const prof = isCop ? {
        skinColor: "#d6a784",
        shirtColor: "#0e2238",
        pantsColor: "#0c1522",
        hatStyle: "police_cap",
        hatColor: "#0b1a2e",
        isPoliceUniform: true,
        policeRegion: "zolotoy"
      } : {
        skinColor: "#d6a784",
        shirtColor: jacketCols[Math.floor(Math.random() * jacketCols.length)],
        pantsColor: "#1f2429",
        hatStyle: Math.random() < 0.4 ? "ushanka" : "none",
        hatColor: "#262b30"
      };
      if (isCop) {
        const zWeps = [
          { id: "asval",      name: "AS Val 9x39mm", dmg: 22, rate: 0.19, range: 115 },
          { id: "ss2_pindad", name: "SS2-V4 Carbine", dmg: 20, rate: 0.20, range: 120 },
          { id: "saiga12",    name: "Saiga-12 SWAT",  dmg: 28, rate: 0.42, range: 72 }
        ];
        const zw = zWeps[Math.floor(Math.random() * zWeps.length)];
        weaponId = zw.id; weaponName = zw.name; dmg = zw.dmg; fireRate = zw.rate; range = zw.range;
      }
      mesh = KK.VehicleBuilder.buildHumanAvatar("", null, prof, { hideTag: true, isNpc: true });
      if (mesh && mesh.userData && mesh.userData.setEquippedWeapon) {
        mesh.userData.setEquippedWeapon(weaponId);
      }
      if (mesh && this.scene) {
        this.scene.add(mesh);
        if (this.world) mesh.position.set(dgx - this.world.originX, dgy, dgz - this.world.originZ);
      }
    }

    const isZCop = (c.pers === "police_savanna");
    c.driver = {
      mesh, gx: dgx, gy: dgy, gz: dgz, yaw: c.yaw,
      hp: isZCop ? 280 : 75,
      maxHp: isZCop ? 280 : 75,
      hasArmor: isZCop,
      armorTier: isZCop ? (Math.random() < 0.35 ? "silver_exo" : "ceramic_iv") : null,
      dead: false, deadTimer: 0,
      weaponId, weaponName, dmg, fireRate, range,
      fireCd: isZCop ? (0.45 + Math.random() * 0.30) : (0.65 + Math.random() * 0.45),
      walkPhase: 0
    };
    if (game && game.ui) {
      game.ui.toast(`🔫 ${c.name} hopped out with a ${weaponName}! Take cover!`, true);
    }
  }

  _explodeNpcTrafficCar(c, game, sourceLabel = "Explosion") {
    if (!c || c.exploded) return;
    c.exploded = true;
    c.burning = true;
    c.hp = 0;
    c.wreckTimer = 20.0;
    c.curSpd = 0;
    c.racing = false;
    c.grudgeTimer = 0;
    c.knockVx = (Math.random() - 0.5) * 14;
    c.knockVz = (Math.random() - 0.5) * 14;
    c.spinVel = (Math.random() < 0.5 ? -1 : 1) * (3.2 + Math.random() * 2.8);

    if (game && game.audio) {
      if (game.audio.playGasStationExplosion) game.audio.playGasStationExplosion();
      else if (game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(1.0);
    }
    if (game && game.particles) {
      game.particles.emitCrashBurst(c.gx, c.gy + 1.2, c.gz, 2.2, "rock", game.weather ? game.weather.weather : "clear");
      for (let k = 0; k < 14; k++) {
        game.particles.emitRGB(
          c.gx + (Math.random() - 0.5) * 2.5, c.gy + 0.8 + Math.random() * 1.4, c.gz + (Math.random() - 0.5) * 2.5,
          (Math.random() - 0.5) * 9, 4 + Math.random() * 8, (Math.random() - 0.5) * 9,
          1.0, 0.35 + Math.random() * 0.35, 0.06, 1.4 + Math.random() * 1.2, 0.65, 1.3
        );
      }
    }
    if (c.driver && !c.driver.dead) {
      const dd = Math.hypot(c.driver.gx - c.gx, c.driver.gz - c.gz);
      if (dd < 8.0) {
        c.driver.hp = 0; c.driver.dead = true; c.driver.deadTimer = 10.0;
      }
    }
    // Splash damage to player if standing right next to exploding car
    if (game && game.onFoot && !game.playerDead && game.playerFoot) {
      const dp = Math.hypot(game.playerFoot.x - c.gx, game.playerFoot.z - c.gz);
      if (dp < 7.5 && game.damageLocalPlayer) {
        game.damageLocalPlayer(Math.round((1.0 - dp / 7.5) * 55), "Exploding Car", null, true);
      }
    }
    if (game) {
      game.cameraShake = Math.max(game.cameraShake || 0, 0.55);
      if (game.ui) game.ui.toast(`💥 ${c.name} EXPLODED!`, true);
      if (game.addWantedStars) game.addWantedStars(1, `Destroyed Vehicle (${sourceLabel})`);
    }
  }

  damageNpcTraffic(c, dmg, hx, hy, hz, game, sourceLabel = "Gunfire") {
    if (!c || !c.active || c.exploded) return { hit: false, exploded: false };
    c.hp = Math.max(0, (c.hp !== undefined ? c.hp : 100) - Math.max(1, dmg));
    if (game && game.particles) {
      game.particles.emitCrashBurst(hx || c.gx, (hy || c.gy) + 0.6, hz || c.gz, 0.45, "rock", game.weather ? game.weather.weather : "clear");
    }
    if (game && game.audio && game.audio.playArmorClang) {
      game.audio.playArmorClang(20, false);
    }
    // Trigger immediate panic or armed retaliation when shot!
    if (!c.gunReaction || c.gunReaction === "surrender") {
      if (c.pers === "police_savanna" || c.pers === "rager" || Math.random() < 0.36) {
        c.gunReaction = "combat";
        c.surrenderTimer = 0;
        this._spawnNpcCarDriver(c, game);
      } else {
        c.gunReaction = "flee";
        c.panicTimer = 15.0;
        c.surrenderTimer = 0;
        if (game && game.ui && c.honkCd <= 0) {
          c.honkCd = 8.0;
          game.ui.toast(`💨 ${c.name} panics under fire and floors it!`);
        }
      }
    }
    if (c.hp <= c.maxHp * 0.35 && !c.burning) {
      c.burning = true;
      if (game && game.ui) game.ui.toast(`🔥 ${c.name}'s engine caught fire! Stand back!`, true);
    }
    if (c.hp <= 0) {
      this._explodeNpcTrafficCar(c, game, sourceLabel);
      return { hit: true, exploded: true };
    }
    return { hit: true, exploded: false, hp: c.hp };
  }

  damageNpcCarDriver(c, dmg, hx, hy, hz, game) {
    if (!c || !c.driver || c.driver.dead) return { hit: false, killed: false };
    const dr = c.driver;
    dr.hp = Math.max(0, dr.hp - Math.max(1, dmg));
    if (game && game.particles) {
      game.particles.emitCrashBurst(hx || dr.gx, (hy || dr.gy) + 1.0, hz || dr.gz, 0.35, "rock", game.weather ? game.weather.weather : "clear");
    }
    if (dr.hp <= 0) {
      dr.dead = true;
      dr.deadTimer = 12.0;
      const loot = 650 + Math.floor(Math.random() * 1750);
      if (game) {
        game.money = (game.money || 0) + loot;
        if (game.audio && game.audio.playCash) game.audio.playCash();
        if (game.ui) game.ui.toast(`💀 Neutralized armed ${c.name} driver! Looted +$${loot.toLocaleString()}`);
        if (game.addWantedStars) game.addWantedStars(1, "Roadside Shootout");
      }
      return { hit: true, killed: true };
    }
    return { hit: true, killed: false, hp: dr.hp };
  }

  _pickNextConnectedRoadSeg(curSeg, endX, endZ, ux, uz) {
    if (!this.world || !this.world._roadGrid) return null;
    const cell = this.world._roadGridCell || 500;
    const ix = Math.floor(endX / cell), iz = Math.floor(endZ / cell);
    let best = null, bestScore = -999, bestDir = 1, bestStartT = 0;
    for (let dx = -1; dx <= 1; dx++) {
      const kx = (ix + dx + 32768) * 65536;
      for (let dz = -1; dz <= 1; dz++) {
        const list = this.world._roadGrid.get(kx + (iz + dz + 32768));
        if (!list) continue;
        for (let k = 0; k < list.length; k++) {
          const s = list[k];
          if (!s || s === curSeg) continue;
          const d0 = Math.hypot(s.x0 - endX, s.z0 - endZ);
          const d1 = Math.hypot(s.x1 - endX, s.z1 - endZ);
          const minD = Math.min(d0, d1);
          if (minD > 38) continue;
          const dir = d0 <= d1 ? 1 : -1;
          const sdx = (s.x1 - s.x0) * dir, sdz = (s.z1 - s.z0) * dir;
          const sl = Math.hypot(sdx, sdz);
          if (sl < 6) continue;
          const dot = (sdx / sl) * ux + (sdz / sl) * uz;
          if (dot < -0.55) continue; // Avoid sharp 180 U-turns when other turns exist
          // Prefer smooth continuation or natural 90-deg turns + slight randomness at intersections!
          const score = dot * 1.4 - minD * 0.04 + (Math.random() * 0.65);
          if (score > bestScore) {
            bestScore = score; best = s; bestDir = dir; bestStartT = dir > 0 ? 0.02 : 0.98;
          }
        }
      }
    }
    return best ? { seg: best, dir: bestDir, t: bestStartT } : null;
  }

  _updateNpcTraffic(dt, vehicle, px, pz, isNight) {
    if (!this.world || !this.world.roadSegments || this.world.roadSegments.length === 0) return;
    if (!this._npcTrafficInit) this._ensureNpcTrafficPool();
    if (this.npcTraffic.length === 0) return;
    if (this._npcInteractCd > 0) this._npcInteractCd = Math.max(0, this._npcInteractCd - dt);

    let nearTownDist = 99999;
    if (KK.TOWNS) {
      for (let ti = 0; ti < KK.TOWNS.length; ti++) {
        const d = Math.hypot(px - KK.TOWNS[ti].x, pz - KK.TOWNS[ti].z);
        if (d < nearTownDist) nearTownDist = d;
      }
    }
    const zc = KK.ZOLOTOY_CITY;
    const inSavanna = !!(zc && Math.hypot(px - zc.cx, pz - zc.cz) < 18500);
    const inSavannaCity = !!(zc && Math.hypot(px - zc.cx, pz - zc.cz) < 4200);
    const inTropika = (px > 34000 && pz > 34000);
    // Optimized traffic density (scales down cleanly on low-end presets!)
    const lowEnd = !!KK.LOW_END_LOD;
    const targetCount = inSavannaCity ? (lowEnd ? 4 : 8)
      : (inSavanna ? (nearTownDist < 1200 ? (lowEnd ? 2 : 4) : (lowEnd ? 1 : 2))
        : (inTropika ? (nearTownDist < 1200 ? 2 : 1)
          : (nearTownDist < 1200 ? 2 : 1)));

    const isNearRacetrack = (wx, wz) => {
      // Never spawn or allow NPC traffic / ambient police inside Outpost Vostok FOB or Bastion-140!
      if (Math.hypot(wx + 3400, wz + 65700) < 1600 || Math.hypot(wx - 2000, wz + 67500) < 2600) return true;
      if (this.world && this.world.getDistanceToAnyCircuit && this.world.getDistanceToAnyCircuit(wx, wz) < 420) return true;
      const zones = KK.SMOOTH_TARMAC_ZONES || [];
      for (let zi = 0; zi < zones.length; zi++) {
        const z = zones[zi];
        if (!z || !z.isGpCircuit) continue;
        const maxR = Math.max(z.rx || 1200, z.rz || 1200) + 450;
        if (Math.hypot(wx - z.cx, wz - z.cz) < maxR) return true;
      }
      return false;
    };

    const game = window.__GAME__;
    let closestAudDist = 999, closestAudSpd = 0, closestAudSport = false;
    if (this._strandedGlobalCd > 0) this._strandedGlobalCd = Math.max(0, this._strandedGlobalCd - dt);
    // MULTIPLAYER CLIENT SYNC: Smoothly interpolate Host's authoritative NPC traffic instead of diverging locally!
    if (game && game.network && game.network.mode === "wss_client") {
      const nowMsC = performance.now();
      for (let i = 0; i < this.npcTraffic.length; i++) {
        const c = this.npcTraffic[i];
        const nt = c._netTarget;
        if (!nt || (nowMsC - nt.rxMs) > 4000) {
          c.active = false; c.rig.root.visible = false;
          continue;
        }
        if (!c.active) {
          c.gx = nt.x; c.gy = nt.y; c.gz = nt.z; c.yaw = nt.yaw; c.pitch = nt.p;
          c.active = true;
        } else {
          const lf = Math.min(1, dt * 10.0);
          c.gx += (nt.x - c.gx) * lf;
          c.gy += (nt.y - c.gy) * lf;
          c.gz += (nt.z - c.gz) * lf;
          let dY = nt.yaw - c.yaw;
          while (dY > Math.PI) dY -= Math.PI * 2;
          while (dY < -Math.PI) dY += Math.PI * 2;
          c.yaw += dY * lf;
          c.pitch += (nt.p - c.pitch) * lf;
        }
        c.curSpd = nt.spd; c.steerAngle = nt.st; c.isStranded = !!nt.str; c.grudgeTimer = nt.grd ? 5 : 0; c.racing = !!nt.rce;
        c.rig.root.visible = true;
        c.rig.root.position.set(c.gx - this.world.originX, c.gy, c.gz - this.world.originZ);
        c.rig.root.rotation.set(c.pitch, c.yaw, 0, "YXZ");
        const spinD = (c.curSpd * dt) / Math.max(0.28, (c.spec && c.spec.wheelRadius) || 0.42);
        for (let wi = 0; wi < c.wheelSpins.length; wi++) c.wheelSpins[wi] += spinD;
        if (c.rig.updateVisuals) {
          c.rig.updateVisuals(dt, {
            wheelOffsets: c.wheelOffsets, wheelSpins: c.wheelSpins, steerAngle: c.steerAngle,
            headlights: isNight || c.racing || c.pers === "police_savanna",
            braking: c.isStranded || Math.abs(c.curSpd) < 0.8, hazards: c.isStranded,
            engineRunning: !c.isStranded, rpm: 900 + Math.abs(c.curSpd) * 110
          });
        }
        if (c.matPolB && c.matPolR) {
          const fl = (Math.floor(nowMsC / 170) % 2) === 0;
          c.matPolB.color.setHex(fl ? 0x00d4ff : 0x0b2540);
          c.matPolR.color.setHex(fl ? 0x3b0b12 : 0xff2244);
        }
      }
      return;
    }

    const playerHonk = !!(vehicle && vehicle.hornActive);
    const playerSpeed = vehicle ? (vehicle.speedKmh || 0) : 0;
    const nowMs = performance.now();
    const cryptidThreats = (game && game.getActiveCryptidThreats) ? game.getActiveCryptidThreats() : null;
    const npcAudioList = this._npcAudioList || (this._npcAudioList = []);
    npcAudioList.length = 0;

    const maxNpcActive = KK.LOW_END_LOD ? 4 : this.npcTraffic.length;
    for (let i = 0; i < this.npcTraffic.length; i++) {
      const c = this.npcTraffic[i];
      if (i >= maxNpcActive) {
        if (c.active || c.rig.root.visible) { c.active = false; c.rig.root.visible = false; }
        continue;
      }
      if (c.savannaOnly && !inSavanna) {
        this._clearNpcCarDriver(c);
        c.active = false; c.rig.root.visible = false; continue;
      }
      if (!c.savannaOnly && i >= targetCount) {
        this._clearNpcCarDriver(c);
        c.active = false; c.rig.root.visible = false; continue;
      }

      if (c.bumpCd > 0) c.bumpCd = Math.max(0, c.bumpCd - dt);
      if (c.honkCd > 0) c.honkCd = Math.max(0, c.honkCd - dt);
      if (c.grudgeTimer > 0) c.grudgeTimer = Math.max(0, c.grudgeTimer - dt);
      if (c.wantedCd > 0) c.wantedCd = Math.max(0, c.wantedCd - dt);
      if (c.wreckTimer > 0) c.wreckTimer = Math.max(0, c.wreckTimer - dt);
      if (c.surrenderTimer > 0) c.surrenderTimer = Math.max(0, c.surrenderTimer - dt);
      if (c.panicTimer > 0) c.panicTimer = Math.max(0, c.panicTimer - dt);

      // If player lost all Wanted Stars, patrol police immediately stand down and resume normal patrol!
      if (c.pers === "police_savanna" && c.grudgeTimer > 0 && !(game && game.wantedStars > 0) && c.wantedCd < 23.0) {
        c.grudgeTimer = 0;
        const rCalm = this.world._getNearestRoadInto(c.gx, c.gz, this.world._roadOut);
        if (rCalm && rCalm.seg) { c.seg = rCalm.seg; c.segT = 0.5; }
      }

      // Hard runtime guard: immediately clear any NPC traffic car that drifts near a racetrack!
      if (c.active && isNearRacetrack(c.gx, c.gz)) {
        this._clearNpcCarDriver(c);
        c.active = false; c.rig.root.visible = false; continue;
      }

      const dP = c.active ? Math.hypot(c.gx - px, c.gz - pz) : 99999;
      if (!c.active || (!c.seg && c.grudgeTimer <= 0 && !(c.wreckTimer > 0)) || (dP > 640 && !c.racing && c.grudgeTimer <= 0)) {
        // Spawn well away (300..520m) so fast traffic never pops up right in front of you!
        const ang = Math.random() * Math.PI * 2;
        const rad = 300 + Math.random() * 220;
        const sx = px + Math.cos(ang) * rad, sz = pz + Math.sin(ang) * rad;
        const r = this.world._getNearestRoadInto(sx, sz, this.world._roadOut);
        if (!r || !r.seg || r.dist > 160 || isNearRacetrack(r.cx, r.cz)) {
          c.active = false; c.rig.root.visible = false; continue;
        }
        const seg = r.seg;
        const sLen = Math.hypot(seg.x1 - seg.x0, seg.z1 - seg.z0);
        if (sLen < 12) { c.active = false; c.rig.root.visible = false; continue; }
        c.seg = seg;
        c.segT = 0.15 + Math.random() * 0.70;
        c.dir = Math.random() < 0.5 ? 1 : -1;
        // Much rarer roadside events (~3.5% chance + 180s global cooldown) so encounters feel special!
        const canStrand = (!inSavannaCity && !c.savannaOnly && i === 0 && !(this._strandedGlobalCd > 0) && Math.random() < 0.035);
        c.isStranded = canStrand;
        if (canStrand) this._strandedGlobalCd = 180.0;
        c.rescued = false;
        c.grudgeTimer = 0;
        c.racing = false;
        c.raceDist = 0;
        c.raceGoalX = null; c.raceGoalZ = null;
        c.knockVx = 0; c.knockVz = 0;
        c.spinVel = 0; c.wreckTimer = 0; c.exploded = false;
        c.hp = c.maxHp || 100; c.burning = false;
        c.gunReaction = null; c.surrenderTimer = 0; c.panicTimer = 0; c.robbed = false;
        this._clearNpcCarDriver(c);
        c.curSpd = c.isStranded ? 0 : c.baseSpd;
        const ddx = (seg.x1 - seg.x0) * c.dir, ddz = (seg.z1 - seg.z0) * c.dir;
        const sl0 = Math.hypot(ddx, ddz) || 1;
        const ux0 = ddx / sl0, uz0 = ddz / sl0;
        const rx0 = -uz0, rz0 = ux0;
        const lane0 = c.isStranded ? ((seg.width || 7.4) * 0.5 + 2.6) : Math.min(2.3, (seg.width || 7.4) * 0.25);
        const candGx = seg.x0 + (seg.x1 - seg.x0) * c.segT + rx0 * lane0;
        const candGz = seg.z0 + (seg.z1 - seg.z0) * c.segT + rz0 * lane0;
        const dToPlayer0 = Math.hypot(candGx - px, candGz - pz);
        const minSafeDist = (c.pers === "police_savanna") ? 280 : 175;
        let inFrontCone = false;
        if (vehicle && vehicle.vel) {
          const pSpd0 = Math.hypot(vehicle.vel.x || 0, vehicle.vel.z || 0);
          if (pSpd0 > 10 && dToPlayer0 < 420) {
            const dotFwd = ((candGx - px) * (vehicle.vel.x || 0) + (candGz - pz) * (vehicle.vel.z || 0)) / (Math.max(1, dToPlayer0) * pSpd0);
            if (dotFwd > 0.72) inFrontCone = true; // Never pop in right ahead of the player's nose!
          }
        }
        if (dToPlayer0 < minSafeDist || isNearRacetrack(candGx, candGz) || (c.pers === "police_savanna" && inFrontCone)) {
          c.active = false; c.rig.root.visible = false; continue;
        }
        c.yaw = Math.atan2(ux0, uz0) + (c.isStranded ? 0.10 : 0);
        c.yawVel = 0; c.pitch = 0;
        c.gx = candGx;
        c.gz = candGz;
        const ti0 = this.world.getTerrainInfo(c.gx, c.gz, false);
        c.gy = ti0.height + c.groundLiftY;
        c.active = true;
      }

      // Burning car fire/smoke + progressive HP drain -> explosion!
      if (c.burning) {
        if (game && game.particles && Math.random() < dt * 16) {
          game.particles.emitRGB(
            c.gx + (Math.random() - 0.5) * 1.4, c.gy + 1.0, c.gz + (Math.random() - 0.5) * 1.4,
            (Math.random() - 0.5) * 1.2, 2.4 + Math.random() * 2.2, (Math.random() - 0.5) * 1.2,
            c.exploded ? 0.12 : 1.0, c.exploded ? 0.12 : (0.35 + Math.random() * 0.35), c.exploded ? 0.12 : 0.05,
            c.exploded ? 1.1 : 0.75, 0.55, 1.15
          );
        }
        if (!c.exploded) {
          c.hp = Math.max(0, (c.hp || 0) - dt * 9.5);
          if (c.hp <= 0) this._explodeNpcTrafficCar(c, game, "Fire");
        }
      }

      // Cryptid Panic AI: NPC drivers floor it, flash headlights/hazards, and swerve away from active cryptids!
      if (c.cryptidPanicTimer > 0) c.cryptidPanicTimer = Math.max(0, c.cryptidPanicTimer - dt);
      if (cryptidThreats && cryptidThreats.length > 0 && !c.exploded && !c.isStranded) {
        for (let ti = 0; ti < cryptidThreats.length; ti++) {
          const th = cryptidThreats[ti];
          const dCr = Math.hypot(c.gx - th.x, c.gz - th.z);
          if (dCr < th.r) {
            c.cryptidPanicTimer = 9.0;
            c.panicTimer = Math.max(c.panicTimer || 0, 9.0);
            if (!c.gunReaction || c.gunReaction === "surrender") c.gunReaction = "flee";
            // If heading toward the cryptid, flip road direction or steer sharply away
            const toThreatX = th.x - c.gx, toThreatZ = th.z - c.gz;
            const fwdDot = Math.sin(c.yaw) * toThreatX + Math.cos(c.yaw) * toThreatZ;
            if (fwdDot > 0 && dCr < th.r * 0.72) {
              c.dir = -(c.dir || 1);
            }
            if (c.honkCd <= 0 && Math.hypot(c.gx - px, c.gz - pz) < 95 && this._npcInteractCd <= 0 && game && game.ui) {
              c.honkCd = 16.0;
              this._npcInteractCd = 10.0;
              game.ui.toast(`🚨 ${c.name} spotted ${th.kind.toUpperCase()} and is flooring it in panic!`);
            }
            break;
          }
        }
      }

      // Gun-Reaction AI: Pulling out a firearm near an NPC car makes them surrender (rob), panic-zoom, or hop out shooting!
      const playerArmedFoot = !!(game && game.onFoot && !game.playerDead && game.equippedWeaponId && game.playerFoot);
      const pFootX = playerArmedFoot ? game.playerFoot.x : px;
      const pFootZ = playerArmedFoot ? game.playerFoot.z : pz;
      const dFoot = Math.hypot(c.gx - pFootX, c.gz - pFootZ);
      const reactDist = (game && game.footAiming) ? 38.0 : 25.0;
      if (playerArmedFoot && !c.exploded && !c.gunReaction && dFoot < reactDist) {
        const roll = Math.random();
        if (c.pers === "police_savanna") {
          c.gunReaction = "combat";
          this._spawnNpcCarDriver(c, game);
          if (game.addWantedStars) game.addWantedStars(1, "Brandishing Weapon at Police");
        } else if (c.pers === "rager") {
          if (roll < 0.45) { c.gunReaction = "combat"; this._spawnNpcCarDriver(c, game); }
          else if (roll < 0.85) { c.gunReaction = "flee"; c.panicTimer = 15.0; }
          else { c.gunReaction = "surrender"; c.surrenderTimer = 16.0; }
        } else {
          if (roll < 0.40) { c.gunReaction = "flee"; c.panicTimer = 15.0; }
          else if (roll < 0.78) { c.gunReaction = "surrender"; c.surrenderTimer = 16.0; }
          else { c.gunReaction = "combat"; this._spawnNpcCarDriver(c, game); }
        }
        if (c.gunReaction === "flee" && game.ui) {
          game.ui.toast(`💨 ${c.name} saw your gun and ZOOMED away in panic!`);
        } else if (c.gunReaction === "surrender" && game.ui) {
          game.ui.toast(`🙌 ${c.name} slammed the brakes & put hands up! Walk up close to rob them!`);
        }
      }

      // Surrender robbery check (walk within 6.5m with gun out to rob cash, then they speed off!)
      if (c.gunReaction === "surrender" && !c.exploded) {
        if (c.surrenderTimer <= 0 && dFoot > 18) {
          c.gunReaction = null;
        } else if (playerArmedFoot && !c.robbed && dFoot < 6.8) {
          c.robbed = true;
          c.gunReaction = "flee";
          c.panicTimer = 16.0;
          const cash = (c.pers === "racer" ? 1800 : 850) + Math.floor(Math.random() * 1650);
          game.money = (game.money || 0) + cash;
          if (game.audio && game.audio.playCash) game.audio.playCash();
          if (game.ui) game.ui.toast(`💵 Robbed ${c.name} at gunpoint! +$${cash.toLocaleString()} — They're speeding off!`, true);
          if (game.addWantedStars) game.addWantedStars(1, "Armed Carjacking / Robbery");
        }
      }

      // Armed Driver Out-Of-Car Combat AI!
      if (c.driver) {
        const dr = c.driver;
        if (dr.dead) {
          dr.deadTimer -= dt;
          if (dr.mesh) {
            dr.mesh.rotation.x = Math.PI * 0.48;
            dr.mesh.position.set(dr.gx - this.world.originX, dr.gy + 0.18, dr.gz - this.world.originZ);
          }
          if (dr.deadTimer <= 0) this._clearNpcCarDriver(c);
        } else {
          const tgtX = (game && game.onFoot && game.playerFoot) ? game.playerFoot.x : px;
          const tgtZ = (game && game.onFoot && game.playerFoot) ? game.playerFoot.z : pz;
          const tgtY = (game && game.onFoot && game.playerFoot) ? (game.playerFoot.y + 1.15) : ((vehicle ? vehicle.pos.y : c.gy) + 1.1);
          const dToP = Math.hypot(tgtX - dr.gx, tgtZ - dr.gz);
          dr.yaw = Math.atan2(tgtX - dr.gx, tgtZ - dr.gz);
          // Strafe / hold ground if player is far
          let moving = false;
          if (dToP > 14 && dToP < dr.range + 15) {
            const mv = 3.2 * dt;
            dr.gx += Math.sin(dr.yaw) * mv;
            dr.gz += Math.cos(dr.yaw) * mv;
            if (this.world && this.world.resolveBuildingCollision) {
              const bDr = this.world.resolveBuildingCollision(dr.gx, dr.gz, dr.gy, 0.55, 1.8);
              if (bDr.hit) { dr.gx = bDr.x; dr.gz = bDr.z; }
            }
            dr.walkPhase += dt * 7.5;
            moving = true;
          }
          dr.gy = this.world.getTerrainInfo(dr.gx, dr.gz, false).height;
          if (dr.mesh) {
            dr.mesh.position.set(dr.gx - this.world.originX, dr.gy, dr.gz - this.world.originZ);
            dr.mesh.rotation.set(0, dr.yaw, 0);
            if (dr.mesh.userData && dr.mesh.userData.animate) {
              dr.mesh.userData.animate(dr.walkPhase, moving, false, false, false, dr.weaponId, {
                aiming: true,
                hasArmor: !!dr.hasArmor,
                armorTier: dr.armorTier || null
              });
            }
          }
          dr.fireCd -= dt;
          if (dr.fireCd <= 0 && dToP < dr.range && game && !game.playerDead) {
            dr.fireCd = dr.fireRate * (0.8 + Math.random() * 0.45);
            const spread = 0.08 + (dToP / dr.range) * 0.14;
            const sx = dr.gx, sy = dr.gy + 1.38, sz = dr.gz;
            const ex = tgtX + (Math.random() - 0.5) * dToP * spread;
            const ey = tgtY + (Math.random() - 0.5) * 0.9;
            const ez = tgtZ + (Math.random() - 0.5) * dToP * spread;
            if (game._spawnTracerBeam) game._spawnTracerBeam(sx, sy, sz, ex, ey, ez, 0xffaa44, 0.032);
            if (game.audio && game.audio.playRealisticGunshot) {
              game.audio.playRealisticGunshot(dr.weaponId === "makarov" ? 9 : (dr.weaponId === "toz34" ? 18.5 : 7.62), dToP, dr.weaponId || null);
            }
            const hitChance = Math.max(0.18, 0.58 - dToP * 0.007) * (game.onFoot ? 1.0 : 0.42);
            if (Math.random() < hitChance) {
              if (game.onFoot && game.damageLocalPlayer) {
                game.damageLocalPlayer(dr.dmg, `${c.name} (${dr.weaponName})`);
              } else if (vehicle && vehicle.vState && vehicle.vState.health) {
                vehicle.vState.health.body = Math.max(5, vehicle.vState.health.body - Math.round(dr.dmg * 0.28));
              }
            }
          }
          if (dToP > 130) this._clearNpcCarDriver(c);
        }
      }

      // Ambient road police immediately react and join active chases whenever player has Wanted Stars!
      const isPoliceCar = (c.pers === "police_savanna");
      if (isPoliceCar && game && (game.wantedStars || 0) > 0 && dP < 650 && !c.exploded && !c.isStranded && c.gunReaction !== "combat") {
        if (c.grudgeTimer < 5.0 && game.ui && dP < 240) {
          game.ui.toast(`🚨 ${c.name} spotted you and joined the pursuit!`);
        }
        c.grudgeTimer = Math.max(c.grudgeTimer || 0, 35.0);
      }

      let targetYaw = c.yaw;
      let desiredSpd = (c.isStranded || c.exploded || c.gunReaction === "surrender" || c.gunReaction === "combat")
        ? 0
        : (c.panicTimer > 0 ? (c.maxSpd * 1.18) : (c.racing ? Math.max(46, c.baseSpd * 1.48) : c.baseSpd));
      let braking = (c.gunReaction === "surrender" || c.gunReaction === "combat");

      const maxChaseDist = isPoliceCar ? 560 : 240;
      if (c.grudgeTimer > 0 && dP < maxChaseDist) {
        // ELITE PREDICTIVE INTERCEPT & PIT-MANEUVER AI with obstacle-avoidance whiskers!
        const pvx = vehicle ? (vehicle.vel.x || 0) : 0;
        const pvz = vehicle ? (vehicle.vel.z || 0) : 0;
        const pSpd = Math.hypot(pvx, pvz);
        const leadT = Math.min(isPoliceCar ? 1.35 : 0.85, Math.max(0, (dP - 5) / Math.max(22, (c.maxSpd || 40) * 0.95)));
        let aimX = px + pvx * leadT;
        let aimZ = pz + pvz * leadT;
        // Coordinated PIT-flank offset when closing in at high speed so Zolotoy Police clip rear quarters!
        if (isPoliceCar && dP < 36 && pSpd > 10) {
          const pnx = -pvz / pSpd, pnz = pvx / pSpd;
          const flankSide = ((c.id || 0) % 2 === 0) ? 1 : -1;
          aimX += pnx * flankSide * 2.4 - (pvx / pSpd) * 1.6;
          aimZ += pnz * flankSide * 2.4 - (pvz / pSpd) * 1.6;
        }
        targetYaw = Math.atan2(aimX - c.gx, aimZ - c.gz);

        // Building obstacle-avoidance whiskers so high-speed 320 km/h police steer cleanly around structures
        if (isPoliceCar && this.world && this.world.getBuildingCollision) {
          const probeD = Math.max(12, Math.min(34, c.curSpd * 0.45));
          const hitFwd = this.world.getBuildingCollision(c.gx + Math.sin(targetYaw) * probeD, c.gz + Math.cos(targetYaw) * probeD, c.gy + 1.0, 2.2);
          if (hitFwd) {
            const hitL = this.world.getBuildingCollision(c.gx + Math.sin(targetYaw + 0.55) * probeD, c.gz + Math.cos(targetYaw + 0.55) * probeD, c.gy + 1.0, 2.2);
            const hitR = this.world.getBuildingCollision(c.gx + Math.sin(targetYaw - 0.55) * probeD, c.gz + Math.cos(targetYaw - 0.55) * probeD, c.gy + 1.0, 2.2);
            targetYaw += (!hitL ? 0.65 : (!hitR ? -0.65 : 1.05));
          }
        }

        let errYaw = targetYaw - c.yaw;
        while (errYaw > Math.PI) errYaw -= Math.PI * 2;
        while (errYaw < -Math.PI) errYaw += Math.PI * 2;
        const absErr = Math.abs(errYaw);

        if (c.reverseTimer > 0) {
          c.reverseTimer = Math.max(0, c.reverseTimer - dt);
          desiredSpd = -10.5;
          targetYaw = c.yaw - Math.sign(errYaw || 1) * 0.9;
        } else if (dP < 9.5 && absErr > 1.35) {
          c.reverseTimer = 0.75;
          desiredSpd = -10.5;
        } else {
          const maxPursuitSpd = c.maxSpd || (c.baseSpd * 1.5);
          const alignFactor = isPoliceCar
            ? (absErr < 0.35 ? 1.0 : (absErr < 0.95 ? 0.74 : 0.40))
            : (absErr < 0.30 ? 1.0 : (absErr < 0.85 ? 0.56 : 0.26));
          desiredSpd = (c.bumpCd > 0.35) ? Math.min(14, maxPursuitSpd * 0.45) : (maxPursuitSpd * alignFactor);
          braking = alignFactor < 0.6;
        }
        c.curSpd += (desiredSpd - c.curSpd) * Math.min(1, dt * (braking ? 7.5 : (isPoliceCar ? 5.6 : 3.8)));
        if (c.grudgeTimer <= 0.12) {
          const rBack = this.world._getNearestRoadInto(c.gx, c.gz, this.world._roadOut);
          if (rBack && rBack.seg) { c.seg = rBack.seg; c.segT = 0.5; }
        }
      } else {
        if (c.grudgeTimer > 0 && dP >= maxChaseDist) {
          c.grudgeTimer = 0;
          if (game && game.ui) game.ui.toast(`💨 You shook off ${c.name}!`);
        }
        const seg = c.seg;
        const dx = seg.x1 - seg.x0, dz = seg.z1 - seg.z0;
        const sLen = Math.hypot(dx, dz) || 1;
        const ux = (dx / sLen) * c.dir, uz = (dz / sLen) * c.dir;
        const rx = -uz, rz = ux;

        // Tight per-car oriented hitbox spacing (fixes Jimny pileups & oncoming-lane phantom braking!)
        const cHW = ((c.spec && c.spec.bodyWidth) ? c.spec.bodyWidth : 1.8) * 0.48;
        const cHL = ((c.spec && c.spec.bodyLen) ? c.spec.bodyLen : 4.0) * 0.48;
        for (let j = 0; j < this.npcTraffic.length; j++) {
          if (j === i) continue;
          const o = this.npcTraffic[j];
          if (!o.active) continue;
          const ox = o.gx - c.gx, oz = o.gz - c.gz;
          const od = Math.hypot(ox, oz);
          if (od < 16 && od > 0.01) {
            const oHW = ((o.spec && o.spec.bodyWidth) ? o.spec.bodyWidth : 1.8) * 0.48;
            const oHL = ((o.spec && o.spec.bodyLen) ? o.spec.bodyLen : 4.0) * 0.48;
            const fwd = ox * ux + oz * uz;
            const lat = Math.abs(ox * rx + oz * rz);
            const sameDir = (Math.sin(o.yaw) * ux + Math.cos(o.yaw) * uz) > 0.35;
            const laneGap = cHW + oHW + 0.30;
            const followGap = cHL + oHL + 2.4;
            if (sameDir && fwd > 0.4 && lat < laneGap) {
              desiredSpd = Math.min(desiredSpd, Math.max(0, o.curSpd - 2.0));
              if (fwd < followGap) { desiredSpd = 0; braking = true; }
            }
            const minLat = cHW + oHW + 0.12;
            const minFwd = cHL + oHL + 0.20;
            if (lat < minLat && Math.abs(fwd) < minFwd) {
              // Tight OBB repulsion ONLY when bodies actually touch!
              const pen = Math.min(minLat - lat, minFwd - Math.abs(fwd));
              const rep = pen * 4.5;
              c.knockVx -= (ox / od) * rep * dt;
              c.knockVz -= (oz / od) * rep * dt;
            }
          }
        }

        // Player blocking ahead -> calm drivers yield, ragers honk!
        if (!c.isStranded && !c.racing && dP < 22) {
          const pHW = ((vehicle && vehicle.spec && vehicle.spec.bodyWidth) ? vehicle.spec.bodyWidth : 1.9) * 0.48;
          const toPx = px - c.gx, toPz = pz - c.gz;
          const fwdDot = toPx * ux + toPz * uz;
          if (fwdDot > 2 && fwdDot < 20 && Math.abs(toPx * rx + toPz * rz) < (cHW + pHW + 0.35)) {
            if (c.pers === "rager") {
              desiredSpd = Math.max(3, c.baseSpd * 0.35); braking = true;
              if (c.honkCd <= 0 && this._npcInteractCd <= 0 && game && game.ui) {
                c.honkCd = 7.0; this._npcInteractCd = 4.0;
                game.ui.toast(`🤬 ${c.name}: "BEEP BEEP! Get out of my lane, comrade!"`);
              }
            } else {
              desiredSpd = 0; braking = true;
            }
          }
        }

        c.curSpd += (desiredSpd - c.curSpd) * Math.min(1, dt * (braking ? 5.5 : 2.8));

        // Project car's actual smooth position onto current road segment to advance cleanly
        const projT = ((c.gx - seg.x0) * dx + (c.gz - seg.z0) * dz) / (sLen * sLen);
        c.segT = projT;
        if (c.racing && c.raceGoalX !== null && c.raceGoalZ !== null) {
          // Real head-to-head race finish line check!
          const dRacerGoal = Math.hypot(c.gx - c.raceGoalX, c.gz - c.raceGoalZ);
          const dPlayerGoal = Math.hypot(px - c.raceGoalX, pz - c.raceGoalZ);
          if (dPlayerGoal < 32) {
            c.racing = false; c.raceGoalX = null; c.raceGoalZ = null;
            if (game && game.ui) {
              game.money = (game.money || 0) + 4000;
              if (game.audio && game.audio.playCash) game.audio.playCash();
              game.ui.toast(`🏆 YOU BEAT ${c.name} TO THE FINISH LINE! +$4,000!`, true);
            }
          } else if (dRacerGoal < 30 || dP > 480) {
            c.racing = false; c.raceGoalX = null; c.raceGoalZ = null;
            if (game && game.ui) game.ui.toast(`🏁 ${c.name} crossed the finish line first! Better luck next race!`);
          }
        }

        // Switch to connected road segment smoothly when approaching the end (within 9m of endpoint!)
        const distToEnd = c.dir > 0 ? (1.0 - projT) * sLen : projT * sLen;
        if (!c.isStranded && distToEnd < 9.0) {
          const endX = c.dir > 0 ? seg.x1 : seg.x0;
          const endZ = c.dir > 0 ? seg.z1 : seg.z0;
          const next = this._pickNextConnectedRoadSeg(seg, endX, endZ, ux, uz);
          if (next) {
            c.seg = next.seg; c.dir = next.dir; c.segT = next.t;
          } else if (distToEnd < 2.0) {
            c.dir *= -1;
          }
        }

        // Tight Pure-Pursuit Lookahead + Lateral Lane-Centering (keeps cars strictly inside their painted lane!)
        const curSeg = c.seg;
        const ndx = curSeg.x1 - curSeg.x0, ndz = curSeg.z1 - curSeg.z0;
        const nLen = Math.hypot(ndx, ndz) || 1;
        const nux = (ndx / nLen) * c.dir, nuz = (ndz / nLen) * c.dir;
        const nrx = -nuz, nrz = nux;
        let nLane = c.isStranded ? ((curSeg.width || 7.4) * 0.5 + 2.6) : Math.min(2.3, (curSeg.width || 7.4) * 0.25);
        // Active Street Racer shifts into the overtaking (left) lane if player is right ahead!
        if (c.racing && dP < 28) {
          const toPx = px - c.gx, toPz = pz - c.gz;
          if (toPx * nux + toPz * nuz > 0) nLane = -Math.min(2.3, (curSeg.width || 7.4) * 0.25);
        }
        const lookM = Math.max(6.5, Math.min(12.5, Math.abs(c.curSpd) * 0.40));
        const curProj = Math.max(0, Math.min(1, ((c.gx - curSeg.x0) * ndx + (c.gz - curSeg.z0) * ndz) / (nLen * nLen)));
        const carrotT = Math.max(0, Math.min(1, curProj + (lookM / nLen) * c.dir));
        const carrotX = curSeg.x0 + ndx * carrotT + nrx * nLane;
        const carrotZ = curSeg.z0 + ndz * carrotT + nrz * nLane;
        // Check if near any settlement central fountain/monument roundabout
        let nearCenter = null, nearCenterDist = Infinity;
        if (this.world && this.world.townCenterColliders && this.world.townCenterColliders.length > 0) {
          const centers = this.world.townCenterColliders;
          for (let ci = 0; ci < centers.length; ci++) {
            const cc = centers[ci];
            const dC = Math.hypot(c.gx - cc.x, c.gz - cc.z);
            if (dC < 26.0 && dC < nearCenterDist) {
              nearCenter = cc;
              nearCenterDist = dC;
            }
          }
        }
        // Gentle lateral lane-keeping spring (paused inside town roundabouts so cars curve cleanly around the fountain!)
        if (!c.isStranded && !nearCenter) {
          const idealX = curSeg.x0 + ndx * curProj + nrx * nLane;
          const idealZ = curSeg.z0 + ndz * curProj + nrz * nLane;
          const latErr = (idealX - c.gx) * nrx + (idealZ - c.gz) * nrz;
          c.gx += nrx * latErr * Math.min(0.4, dt * 2.2);
          c.gz += nrz * latErr * Math.min(0.4, dt * 2.2);
        }
        targetYaw = c.isStranded ? (Math.atan2(nux, nuz) + 0.10) : Math.atan2(carrotX - c.gx, carrotZ - c.gz);

        // Proper right-hand-traffic roundabout guidance around settlement centerpieces!
        if (!c.isStranded && nearCenter) {
          const rbR = nearCenter.r + 5.6;
          const rx = c.gx - nearCenter.x, rz = c.gz - nearCenter.z;
          const dC = Math.max(0.01, nearCenterDist);
          const urx = rx / dC, urz = rz / dC;
          // Check if straight path toward carrot passes within rbR - 1.2m of the centerpiece
          const toCX = carrotX - c.gx, toCZ = carrotZ - c.gz;
          const toCLen = Math.hypot(toCX, toCZ) || 1;
          const uxT = toCX / toCLen, uzT = toCZ / toCLen;
          const projCenter = (-rx) * uxT + (-rz) * uzT;
          let blocked = (dC < rbR + 1.8);
          if (!blocked && projCenter > 0 && projCenter < toCLen + rbR) {
            const perp = Math.abs((-rx) * (-uzT) + (-rz) * uxT);
            if (perp < rbR - 0.8) blocked = true;
          }
          if (blocked) {
            // Counter-clockwise tangent (keeps fountain/monument on the driver's left!)
            const tanX = urz, tanZ = -urx;
            // Exit smoothly once our desired exit direction aligns with moving away from the center
            const exitDotOut = uxT * urx + uzT * urz;
            const exitDotTan = uxT * tanX + uzT * tanZ;
            if (!(dC >= rbR - 0.8 && exitDotOut > 0.35 && exitDotTan > -0.15)) {
              const radCorr = Math.max(-0.85, Math.min(1.1, (rbR - dC) * 0.24));
              const aimDX = tanX + urx * radCorr;
              const aimDZ = tanZ + urz * radCorr;
              targetYaw = Math.atan2(aimDX, aimDZ);
              // Civilized roundabout speed
              if (c.curSpd > 10.5) c.curSpd = Math.max(10.5, c.curSpd - 14.0 * dt);
            }
          }
        }
      }

      // Critically-damped smooth steering OR uncontrolled spin-out/slide when struck!
      const isWrecked = (c.wreckTimer > 0 || Math.abs(c.spinVel || 0) > 0.35);
      if (isWrecked) {
        // Loss-of-traction spin-out & momentum slide (NEVER freezes on impact!)
        c.yaw += (c.spinVel || 0) * dt;
        c.spinVel = (c.spinVel || 0) * Math.max(0, 1 - dt * 1.9);
        c.curSpd *= Math.max(0, 1 - dt * 2.4);
        if (Math.abs(c.knockVx) + Math.abs(c.knockVz) > 0.15) {
          c.gx += c.knockVx * dt;
          c.gz += c.knockVz * dt;
          const slideDamp = Math.max(0, 1 - dt * 1.65);
          c.knockVx *= slideDamp; c.knockVz *= slideDamp;
        }
        // Spinning/sliding wreck can knock into other NPC cars to trigger chain-reaction traffic jams!
        const slideSpd = Math.hypot(c.knockVx || 0, c.knockVz || 0);
        if (slideSpd > 3.5) {
          for (let j2 = 0; j2 < this.npcTraffic.length; j2++) {
            if (j2 === i) continue;
            const o2 = this.npcTraffic[j2];
            if (!o2 || !o2.active || o2.wreckTimer > 2) continue;
            const d2 = Math.hypot(o2.gx - c.gx, o2.gz - c.gz);
            if (d2 < 3.4 && d2 > 0.01) {
              o2.knockVx = (o2.gx - c.gx) / d2 * slideSpd * 0.65;
              o2.knockVz = (o2.gz - c.gz) / d2 * slideSpd * 0.65;
              o2.spinVel = (Math.random() < 0.5 ? 1 : -1) * Math.min(5.0, slideSpd * 0.25);
              o2.wreckTimer = 6.5;
              c.knockVx *= 0.45; c.knockVz *= 0.45;
              if (game && game.particles) game.particles.emitCrashBurst(o2.gx, o2.gy + 0.9, o2.gz, 0.75, "rock", game.weather ? game.weather.weather : "clear");
              if (game && game.audio && game.audio.playCrash) {
                const chainDist = Math.hypot(o2.gx - px, o2.gz - pz);
                if (chainDist < 85) {
                  game.audio.playCrash(Math.min(0.85, slideSpd / 20), "npc", {
                    isPolice: o2.pers === "police_savanna",
                    isHeavy: !!(o2.spec && o2.spec.massKg > 3500),
                    distAtten: Math.max(0.15, 1.0 - chainDist / 85)
                  });
                }
              }
            }
          }
        }
      } else {
        let dYaw = targetYaw - c.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        const maxRate = (c.grudgeTimer > 0) ? (Math.abs(c.curSpd) < 14 ? 4.4 : 2.9) : 3.4;
        const desiredYawVel = Math.max(-maxRate, Math.min(maxRate, dYaw * 3.8));
        c.yawVel += (desiredYawVel - c.yawVel) * Math.min(1, dt * 8.5);
        c.yaw += c.yawVel * dt;

        if (!c.isStranded) {
          c.gx += Math.sin(c.yaw) * c.curSpd * dt;
          c.gz += Math.cos(c.yaw) * c.curSpd * dt;
        }
        if (Math.abs(c.knockVx) + Math.abs(c.knockVz) > 0.05) {
          c.gx += c.knockVx * dt; c.gz += c.knockVz * dt;
          const damp = Math.max(0, 1 - dt * 4.2);
          c.knockVx *= damp; c.knockVz *= damp;
        }
      }

      const targetSteer = Math.max(-0.50, Math.min(0.50, c.yawVel * 0.24));
      c.steerAngle += (targetSteer - c.steerAngle) * Math.min(1, dt * 10);

      // Solid Building Wall Collision for NPC Traffic Cars (no driving or sliding through buildings!)
      if (this.world && this.world.resolveBuildingCollision) {
        const cRad = Math.max(1.5, ((c.spec && c.spec.bodyWidth) ? c.spec.bodyWidth : 1.9) * 0.65);
        const bCar = this.world.resolveBuildingCollision(c.gx, c.gz, Number.isFinite(c.gy) ? c.gy : 0, cRad, 2.8);
        if (bCar.hit) {
          c.gx = bCar.x; c.gz = bCar.z;
          const kInto = (c.knockVx || 0) * bCar.nx + (c.knockVz || 0) * bCar.nz;
          if (kInto < 0) { c.knockVx -= bCar.nx * kInto * 1.2; c.knockVz -= bCar.nz * kInto * 1.2; }
          const fwdInto = (Math.sin(c.yaw) * bCar.nx + Math.cos(c.yaw) * bCar.nz) * c.curSpd;
          if (fwdInto < 0) {
            c.curSpd *= 0.35;
            if (c.grudgeTimer > 0 && c.reverseTimer <= 0) c.reverseTimer = 0.75;
          }
        }
      }
      if (this.world && this.world.townCenterColliders && this.world.townCenterColliders.length > 0) {
        const centers = this.world.townCenterColliders;
        const cRad = Math.max(1.8, ((c.spec && c.spec.bodyWidth) ? c.spec.bodyWidth : 1.9) * 0.85);
        for (let ci = 0; ci < centers.length; ci++) {
          const cc = centers[ci];
          const dx = c.gx - cc.x, dz = c.gz - cc.z;
          const minD = cc.r + cRad;
          const d2 = dx * dx + dz * dz;
          if (d2 < minD * minD) {
            const d = Math.sqrt(d2) || 0.001;
            const nx = dx / d, nz = dz / d;
            c.gx = cc.x + nx * minD;
            c.gz = cc.z + nz * minD;
            // Align heading gently along counter-clockwise roundabout tangent
            c.yaw = Math.atan2(nz, -nx);
          }
        }
      }

      // Player-vs-NPC Tight Per-Car Oriented Hitbox Collision (works even when player car is parked/unoccupied #44!)
      const vehLoadedElsewhere = !!(game && ((game.planes && game.planes.spawnedPlanes && game.planes.spawnedPlanes.some((p) => p && p.loadedLocalVehicle)) || (game.boats && game.boats.activeBoat)));
      const dPNow = Math.hypot(c.gx - px, c.gz - pz);
      if (vehicle && !vehLoadedElsewhere && dPNow < 6.0 && dPNow > 0.01) {
        const cHW2 = ((c.spec && c.spec.bodyWidth) ? c.spec.bodyWidth : 1.8) * 0.48;
        const cHL2 = ((c.spec && c.spec.bodyLen) ? c.spec.bodyLen : 4.0) * 0.48;
        const pHW2 = ((vehicle.spec && vehicle.spec.bodyWidth) ? vehicle.spec.bodyWidth : 1.9) * 0.48;
        const pHL2 = ((vehicle.spec && vehicle.spec.bodyLen) ? vehicle.spec.bodyLen : 4.2) * 0.48;
        const cFx = Math.sin(c.yaw), cFz = Math.cos(c.yaw);
        const cRx = -cFz, cRz = cFx;
        const rdx = px - c.gx, rdz = pz - c.gz;
        const locFwd = Math.abs(rdx * cFx + rdz * cFz);
        const locLat = Math.abs(rdx * cRx + rdz * cRz);
        const maxFwd = cHL2 + pHL2 * 0.88;
        const maxLat = cHW2 + pHW2 * 0.92;
        if (locFwd < maxFwd && locLat < maxLat) {
          const nx = (px - c.gx) / dPNow, nz = (pz - c.gz) / dPNow;
          const overlap = Math.min(maxLat - locLat, maxFwd - locFwd);
          vehicle.pos.x += nx * overlap * 0.35;
          vehicle.pos.z += nz * overlap * 0.35;
          c.gx -= nx * overlap * 0.65;
          c.gz -= nz * overlap * 0.65;
          if (c.bumpCd <= 0) {
            c.bumpCd = 0.85;
            const relSpd = Math.max(5, Math.hypot(vehicle.vel.x - Math.sin(c.yaw) * c.curSpd, vehicle.vel.z - Math.cos(c.yaw) * c.curSpd));
            vehicle.vel.x += nx * Math.min(11, relSpd * 0.38);
            vehicle.vel.z += nz * Math.min(11, relSpd * 0.38);
            // Realistic momentum launch + traction-loss spin-out on hard hits!
            const massRatio = Math.max(0.55, Math.min(2.2, ((vehicle.spec && vehicle.spec.massKg) || 1600) / ((c.spec && c.spec.massKg) || 1500)));
            c.knockVx = -nx * Math.min(28, relSpd * 0.72 * massRatio);
            c.knockVz = -nz * Math.min(28, relSpd * 0.72 * massRatio);
            if (relSpd > 9.5) {
              const spinSign = ((rdx * cFx + rdz * cFz) * (rdx * cRx + rdz * cRz)) >= 0 ? 1 : -1;
              c.spinVel = spinSign * Math.min(8.5, (relSpd - 6) * 0.28 * massRatio);
              c.wreckTimer = Math.max(c.wreckTimer || 0, Math.min(11.0, 3.0 + relSpd * 0.22));
              if (game && game.particles) game.particles.emitCrashBurst(c.gx, c.gy + 1.0, c.gz, Math.min(1.6, relSpd / 16), "rock", game.weather ? game.weather.weather : "clear");
              // VERY RARE (~2.5%) hilarious catastrophic fireball explosion on extreme >97 km/h impacts!
              if (!c.exploded && relSpd > 27.0 && Math.random() < 0.025) {
                c.exploded = true;
                c.wreckTimer = 16.0;
                c.grudgeTimer = 0;
                if (game && game.particles) game.particles.emitCrashBurst(c.gx, c.gy + 1.4, c.gz, 3.4, "rock", game.weather ? game.weather.weather : "clear");
                if (game && game.audio && game.audio.playGasStationExplosion) game.audio.playGasStationExplosion();
                if (game && game.ui) game.ui.toast(`💥 ${c.name}'s fuel tank EXPLODED on impact! Road blocked!`, true);
              }
            }
            if (game && game.audio && game.audio.playCrash) {
              const isHeavyCrash = !!((c.spec && c.spec.massKg > 3500) || (vehicle.spec && vehicle.spec.massKg > 5500));
              game.audio.playCrash(Math.min(1.0, Math.max(0.28, relSpd / 20)), "npc", {
                isPolice: c.pers === "police_savanna",
                isHeavy: isHeavyCrash
              });
            }
            if (!game?.onFoot) {
              if (c.pers === "police_savanna") {
                const wasPatrolling = (c.grudgeTimer <= 0);
                c.grudgeTimer = 60.0;
                if (wasPatrolling && !(c.wantedCd > 0) && playerSpeed > 14) {
                  c.wantedCd = 25.0;
                  if (game && game.addWantedStars) game.addWantedStars(1, "Rammed Zolotoy Police Interceptor");
                  if (game && game.ui) game.ui.toast(`🚔 ${c.name} IS IN HOT PURSUIT & CALLING BACKUP!`, true);
                }
              } else if (!c.exploded && c.grudgeTimer <= 0 && !c.isStranded && relSpd > 7.5 && (c.pers === "rager" ? Math.random() < 0.42 : Math.random() < 0.16)) {
                c.grudgeTimer = 38.0;
                c.racing = false;
                if (game && game.ui) game.ui.toast(`🤬 ${c.name} IS FURIOUS! You scratched their paint — they're hunting you down!`, true);
              }
            }
          }
        }
      }

      const npcRefY = Number.isFinite(c.gy) ? (c.gy + 1.8) : Infinity;
      const ti = this.world.getTerrainInfo(c.gx, c.gz, true, npcRefY);
      if (!ti.onBridge && ti.waterDepth > 0.6) { c.active = false; c.rig.root.visible = false; continue; }
      const restSag = -((c.spec && c.spec.restLength) ? c.spec.restLength : 0.44) * 0.48;
      if (c.wheelOffsets) {
        for (let wi = 0; wi < c.wheelOffsets.length; wi++) c.wheelOffsets[wi] = restSag;
      }
      const targetY = ti.height + Math.max(0.22, (c.groundLiftY || 0.22) - restSag * 0.55);
      // Critically-damped suspension Y & hill slope pitch (includeRoad = true so bridges don't rock NPCs #22!)
      c.gy = Number.isFinite(c.gy) ? (c.gy + (targetY - c.gy) * Math.min(1, dt * 14.0)) : targetY;
      const sY = Math.sin(c.yaw), cY = Math.cos(c.yaw);
      let targetPitch = 0;
      if (dPNow < 220) {
        const tiF = this.world.getTerrainInfo(c.gx + sY * 1.8, c.gz + cY * 1.8, true, npcRefY);
        const tiR = this.world.getTerrainInfo(c.gx - sY * 1.8, c.gz - cY * 1.8, true, npcRefY);
        const hFront = (ti.onBridge && Math.abs(tiF.height - ti.height) > 1.8) ? ti.height : tiF.height;
        const hRear  = (ti.onBridge && Math.abs(tiR.height - ti.height) > 1.8) ? ti.height : tiR.height;
        targetPitch = Math.max(-0.26, Math.min(0.26, -Math.atan2(hFront - hRear, 3.6)));
      }
      c.pitch += (targetPitch - c.pitch) * Math.min(1, dt * 8.5);

      c.rig.root.visible = true;
      c.rig.root.position.set(c.gx - this.world.originX, c.gy, c.gz - this.world.originZ);
      c.rig.root.rotation.set(c.pitch, c.yaw, 0, "YXZ");

      // Spin all wheels + steer front wheels + toggle headlights/brakelights/hazards!
      const spinDelta = (c.curSpd * dt) / Math.max(0.28, (c.spec && c.spec.wheelRadius) || 0.42);
      for (let wi = 0; wi < c.wheelSpins.length; wi++) c.wheelSpins[wi] += spinDelta;
      if (c.rig.updateVisuals) {
        const crPanicFlash = (c.cryptidPanicTimer > 0) && ((Math.floor(nowMs / 160) % 2) === 0);
        c.rig.updateVisuals(dt, {
          wheelOffsets: c.wheelOffsets,
          wheelSpins: c.wheelSpins,
          rideHeight: 0.04,
          steerAngle: c.steerAngle,
          headlights: isNight || c.racing || c.pers === "police_savanna" || crPanicFlash,
          braking: braking || c.isStranded || c.exploded,
          hazards: c.isStranded || c.gunReaction === "surrender" || c.exploded || (c.cryptidPanicTimer > 0),
          engineRunning: !c.isStranded && !c.exploded,
          rpm: c.exploded ? 0 : (900 + c.curSpd * 110)
        });
      }
      if (c.matPolB && c.matPolR) {
        const fl = (Math.floor(nowMs / 170) % 2) === 0;
        c.matPolB.color.setHex(fl ? 0x00d4ff : 0x0b2540);
        c.matPolR.color.setHex(fl ? 0x3b0b12 : 0xff2244);
      }

      if (!c.isStranded && !c.exploded && dPNow < 88) {
        npcAudioList.push({
          dist: dPNow,
          spd: Math.abs(c.curSpd),
          vid: c.vid,
          engId: c.spec ? c.spec.stockEngineId : null,
          dx: c.gx - px,
          dz: c.gz - pz
        });
      }

      // Random Interactions (Rare & Special!): Stranded Rescue (+$2,000), Head-to-Head Street Race (+$4,000), & Horn Reactions!
      if (c.isStranded && !c.rescued && dPNow < 26 && game && game.ui) {
        if (dPNow < 15 && (playerSpeed < 12 || playerHonk)) {
          c.rescued = true; c.isStranded = false;
          game.money = (game.money || 0) + 2000;
          if (game.audio && game.audio.playCash) game.audio.playCash();
          game.ui.toast(`🤝 Helped stranded ${c.name} jump-start their rig! +$2,000 tip!`);
        } else if (c.honkCd <= 0 && this._npcInteractCd <= 0) {
          c.honkCd = 20.0; this._npcInteractCd = 10.0;
          game.ui.toast(`🆘 Stranded ${c.name} on the shoulder! Slow down nearby or Honk [H] to help (+$2,000)!`);
        }
      } else if (c.pers === "racer" && !c.racing && c.grudgeTimer <= 0 && dPNow < 30 && playerHonk && c.honkCd <= 0 && game && game.ui) {
        // Honk [H] near a Street Racer to launch a real 750m head-to-head race with GPS finish marker!
        c.racing = true; c.raceDist = 0; c.honkCd = 25.0;
        const gX = c.gx + Math.sin(c.yaw) * 750;
        const gZ = c.gz + Math.cos(c.yaw) * 750;
        const rFin = this.world._getNearestRoadInto(gX, gZ, this.world._roadOut);
        c.raceGoalX = (rFin && rFin.seg) ? rFin.cx : gX;
        c.raceGoalZ = (rFin && rFin.seg) ? rFin.cz : gZ;
        if (game.setWaypoint) game.setWaypoint(c.raceGoalX, c.raceGoalZ, `🏁 STREET RACE FINISH vs ${c.name}`);
        game.ui.toast(`🏁 STREET RACE vs ${c.name}! Beat them to the 750m GPS finish for +$4,000!`, true);
      } else if (playerHonk && dPNow < 32 && c.honkCd <= 0 && this._npcInteractCd <= 0 && game && game.ui) {
        c.honkCd = 22.0; this._npcInteractCd = 12.0;
        if (c.pers === "police_savanna") {
          game.ui.toast(`🚔 Zolotoy Police Interceptor flashes strobes: "Keep it under 140 km/h, citizen!"`);
        } else if (c.pers === "rager") {
          game.ui.toast(`😤 ${c.name}: "HONK! Learn to drive, lunatic!"`);
        } else if (c.pers === "trucker") {
          game.ui.toast(`🚛 ${c.name}: "*BWOOOONK!* Safe roads ahead, comrade!"`);
        } else {
          game.ui.toast(`👋 ${c.name} flashes headlights and waves back!`);
        }
      }
    }
    // Also include pursuing Militsiya / Police patrols in spatialized per-vehicle engine audio!
    if (game && game.militiaPatrols && game.militiaPatrols.length > 0) {
      for (let mi = 0; mi < game.militiaPatrols.length; mi++) {
        const p = game.militiaPatrols[mi];
        if (!p || p.dead) continue;
        const dm = Math.hypot(p.gx - px, p.gz - pz);
        if (dm < 88) {
          npcAudioList.push({
            dist: dm,
            spd: Math.abs(p.spd || 0),
            vid: p.tier || (p.spec ? p.spec.id : null),
            engId: p.spec ? p.spec.stockEngineId : null,
            dx: p.gx - px,
            dz: p.gz - pz
          });
        }
      }
    }
    if (npcAudioList.length > 1) {
      npcAudioList.sort((a, b) => a.dist - b.dist);
    }
    if (game && game.audio && game.audio.updateNpcTrafficAudio) {
      const listenerYaw = vehicle ? (vehicle.yaw || 0) : 0;
      game.audio.updateNpcTrafficAudio(npcAudioList, listenerYaw);
    }
  }

  exportNpcTrafficSync() {
    if (!this.npcTraffic || this.npcTraffic.length === 0) return [];
    const out = [];
    for (let i = 0; i < this.npcTraffic.length; i++) {
      const c = this.npcTraffic[i];
      if (!c.active) continue;
      out.push({
        i, x: +c.gx.toFixed(1), y: +c.gy.toFixed(2), z: +c.gz.toFixed(1),
        yaw: +c.yaw.toFixed(2), p: +c.pitch.toFixed(2),
        spd: +c.curSpd.toFixed(1), st: +c.steerAngle.toFixed(2),
        str: c.isStranded ? 1 : 0, grd: c.grudgeTimer > 0 ? 1 : 0, rce: c.racing ? 1 : 0
      });
    }
    return out;
  }

  applyNpcTrafficSync(cars) {
    if (!Array.isArray(cars)) return;
    if (!this._npcTrafficInit) this._ensureNpcTrafficPool();
    const nowMs = performance.now();
    for (let k = 0; k < cars.length; k++) {
      const d = cars[k];
      if (!d || typeof d.i !== "number") continue;
      const c = this.npcTraffic[d.i];
      if (!c) continue;
      c._netTarget = {
        x: d.x || 0, y: d.y || 0, z: d.z || 0,
        yaw: d.yaw || 0, p: d.p || 0,
        spd: d.spd || 0, st: d.st || 0,
        str: !!d.str, grd: !!d.grd, rce: !!d.rce,
        rxMs: nowMs
      };
    }
  }

  setThermalMode(isFlir) {
    if (this._thermalOn === isFlir) return;
    this._thermalOn = isFlir;
    const mats = [this.matDeerFur, this.matGoatWool, this.matCamelFur, this.matFish, this.matZebraW, this.matGiraffe, this.matPolar, this.matBoar, this.matMacawR, this.matRadWolf];
    for (const m of mats) {
      if (!m || !m.emissive) continue;
      if (isFlir) { m.emissive.setHex(0xffffff); m.emissiveIntensity = 1.45; }
      else { m.emissive.setHex(0x000000); m.emissiveIntensity = 0; }
    }
  }
};
