// ============================================================================
// js/cryptids/cryptids_meshes.js — Procedural Cryptid Meshes & Textures (Yeti, Snowman, Sandwyrm, SirenHead, Dinosaurs, Moroz, Godzilla)
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.CryptidManager.prototype, {
  _makeShaggyFurTex(baseHex = "#3a2518", streakA = "rgba(18, 10, 6, 0.55)", streakB = "rgba(96, 68, 46, 0.36)") {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    let s = 31337;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < 420; i++) {
      ctx.strokeStyle = i % 2 === 0 ? streakA : streakB;
      ctx.lineWidth = 1.4 + rnd() * 2.4;
      const x = rnd() * 256, y = rnd() * 256;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (rnd() - 0.5) * 10, y + 12, x + (rnd() - 0.5) * 14, y + 26 + rnd() * 18);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  },

  _createYeti() {
    const grp = new THREE.Group();
    const furTex = this._makeShaggyFurTex("#3d2618", "rgba(16, 9, 5, 0.60)", "rgba(105, 74, 48, 0.35)");
    const fur   = new THREE.MeshStandardMaterial({ color: 0x4a3020, map: furTex, bumpMap: furTex, bumpScale: 0.25, roughness: 0.95 });
    const dark  = new THREE.MeshStandardMaterial({ color: 0x291a11, map: furTex, roughness: 0.96 });
    const skin  = new THREE.MeshStandardMaterial({ color: 0x261812, roughness: 0.88 });
    const eyeM  = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    const tooth = new THREE.MeshStandardMaterial({ color: 0xf2ead7, roughness: 0.45 });

    const bodyPivot = new THREE.Group(); bodyPivot.position.y = 1.65; grp.add(bodyPivot);
    // Hunched muscular gorilla-like torso & barrel chest
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), dark);
    pelvis.scale.set(1.05, 0.85, 0.92); bodyPivot.add(pelvis);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(1.22, 12, 10), fur);
    chest.scale.set(1.18, 1.15, 0.98); chest.position.set(0, 1.15, 0.22); chest.castShadow = true; bodyPivot.add(chest);
    const hump = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), fur);
    hump.scale.set(1.25, 0.82, 0.92); hump.position.set(0, 1.95, 0.08); bodyPivot.add(hump);

    // Sculpted ape skull, heavy brow ridge, glowing amber eyes & fanged jaw
    const headGrp = new THREE.Group(); headGrp.position.set(0, 2.38, 0.62); bodyPivot.add(headGrp);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.56, 10, 8), fur);
    skull.scale.set(0.95, 1.05, 1.08); headGrp.add(skull);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.22, 0.42), dark);
    brow.position.set(0, 0.22, 0.40); headGrp.add(brow);
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 8), skin);
    muzzle.scale.set(1.1, 0.85, 1.05); muzzle.position.set(0, -0.10, 0.46); headGrp.add(muzzle);
    for (const ex of [-0.20, 0.20]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), eyeM);
      eye.position.set(ex, 0.08, 0.54); headGrp.add(eye);
    }
    const jawPivot = new THREE.Group(); jawPivot.position.set(0, -0.22, 0.26); headGrp.add(jawPivot);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.20, 0.48), skin);
    jaw.position.set(0, -0.08, 0.24); jawPivot.add(jaw);
    for (const fx of [-0.18, 0.18]) {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.20, 4), tooth);
      fang.position.set(fx, 0.08, 0.40); jawPivot.add(fang);
    }

    // Articulated knuckle-dragging gorilla arms (shoulder -> elbow -> clawed hand)
    const makeArm = (side) => {
      const shoulder = new THREE.Group(); shoulder.position.set(side * 1.48, 1.78, 0.22); bodyPivot.add(shoulder);
      shoulder.add(new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 8), fur));
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 1.35, 8), fur);
      upper.position.y = -0.68; upper.castShadow = false; shoulder.add(upper);
      const elbow = new THREE.Group(); elbow.position.y = -1.35; shoulder.add(elbow);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.24, 1.42, 8), dark);
      fore.position.y = -0.71; fore.castShadow = false; elbow.add(fore);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), skin);
      hand.scale.set(1.1, 0.75, 1.25); hand.position.y = -1.50; elbow.add(hand);
      return { shoulder, elbow };
    };
    const makeLeg = (side) => {
      const hip = new THREE.Group(); hip.position.set(side * 0.62, -0.15, 0); bodyPivot.add(hip);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.90, 8), fur);
      thigh.position.y = -0.45; thigh.castShadow = false; hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -0.90; hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.78, 8), dark);
      shin.position.y = -0.39; shin.castShadow = false; knee.add(shin);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.88), skin);
      foot.position.set(0, -0.76, 0.20); knee.add(foot);
      return { hip, knee };
    };
    const armL = makeArm(-1), armR = makeArm(1);
    const legL = makeLeg(-1), legR = makeLeg(1);

    grp.scale.setScalar(1.22);
    this.scene.add(grp);
    return {
      kind: "yeti", gx: 2250, gy: 15, gz: 720, tx: 2250, ty: 15, tz: 720,
      yaw: 0, tyaw: 0, phase: 0, state: "prowl",
      patrolWaypoints: [[2250, 720], [5100, 1950], [7200, -900], [4400, -2100]],
      patrolIdx: 1, ragdollTimer: 0, rvx: 0, rvy: 0, rvz: 0, rSpinX: 0, rSpinZ: 0, rRotX: 0, rRotZ: 0,
      stageTimer: 0, fleeTimer: 0, attackCd: 0, throwCd: 0, counterAccum: 0, cueCd: 0, dormantCd: 0,
      mesh: grp, bodyPivot, jawPivot, armL, armR, legL, legR
    };
  },

  _createSnowman() {
    const grp = new THREE.Group();
    const furTex = this._makeShaggyFurTex("#dcebf5", "rgba(130, 175, 205, 0.45)", "rgba(255, 255, 255, 0.55)");
    const fur  = new THREE.MeshStandardMaterial({ color: 0xe6f3fb, map: furTex, bumpMap: furTex, bumpScale: 0.28, roughness: 0.86 });
    const ice  = new THREE.MeshStandardMaterial({ color: 0x7ad7f0, emissive: 0x1a5b7a, emissiveIntensity: 0.65, roughness: 0.22, metalness: 0.15 });
    const skin = new THREE.MeshStandardMaterial({ color: 0x8bb0c4, roughness: 0.78 });
    const eyeM = new THREE.MeshBasicMaterial({ color: 0x00f5ff });

    const bodyPivot = new THREE.Group(); bodyPivot.position.y = 1.85; grp.add(bodyPivot);
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(1.02, 10, 8), fur);
    pelvis.scale.set(1.05, 0.88, 0.92); bodyPivot.add(pelvis);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(1.36, 12, 10), fur);
    chest.scale.set(1.22, 1.18, 1.02); chest.position.set(0, 1.28, 0.18); chest.castShadow = true; bodyPivot.add(chest);
    // Jagged crystalline ice spires erupting from shoulders & spine!
    for (const [sx, sy, sz, h, rz] of [[-1.35, 2.35, -0.1, 1.8, 0.42], [1.35, 2.35, -0.1, 1.8, -0.42], [0, 2.55, -0.45, 1.6, 0], [-0.55, 2.15, -0.55, 1.25, 0.25], [0.55, 2.15, -0.55, 1.25, -0.25]]) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.32, h, 5), ice);
      sp.position.set(sx, sy, sz); sp.rotation.z = rz; sp.rotation.x = -0.28; bodyPivot.add(sp);
    }

    const headGrp = new THREE.Group(); headGrp.position.set(0, 2.65, 0.58); bodyPivot.add(headGrp);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), fur);
    skull.scale.set(0.95, 1.08, 1.05); headGrp.add(skull);
    for (const sx of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 5), ice);
      horn.position.set(sx * 0.44, 0.55, -0.05); horn.rotation.z = -sx * 0.42; headGrp.add(horn);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095, 6, 6), eyeM);
      eye.position.set(sx * 0.22, 0.10, 0.58); headGrp.add(eye);
    }
    const jawPivot = new THREE.Group(); jawPivot.position.set(0, -0.24, 0.28); headGrp.add(jawPivot);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.52), skin);
    jaw.position.set(0, -0.08, 0.24); jawPivot.add(jaw);

    const makeArm = (side) => {
      const shoulder = new THREE.Group(); shoulder.position.set(side * 1.62, 1.92, 0.18); bodyPivot.add(shoulder);
      shoulder.add(new THREE.Mesh(new THREE.SphereGeometry(0.50, 8, 8), fur));
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.30, 1.50, 8), fur);
      upper.position.y = -0.75; upper.castShadow = false; shoulder.add(upper);
      const elbow = new THREE.Group(); elbow.position.y = -1.50; shoulder.add(elbow);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 1.56, 8), fur);
      fore.position.y = -0.78; fore.castShadow = false; elbow.add(fore);
      for (let c = -1; c <= 1; c++) {
        const ic = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.52, 4), ice);
        ic.position.set(c * 0.14, -1.78, 0.14); ic.rotation.x = Math.PI * 0.82; elbow.add(ic);
      }
      return { shoulder, elbow };
    };
    const makeLeg = (side) => {
      const hip = new THREE.Group(); hip.position.set(side * 0.68, -0.15, 0); bodyPivot.add(hip);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 1.0, 8), fur);
      thigh.position.y = -0.50; thigh.castShadow = false; hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -1.0; hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.88, 8), fur);
      shin.position.y = -0.44; shin.castShadow = false; knee.add(shin);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.96), skin);
      foot.position.set(0, -0.86, 0.22); knee.add(foot);
      return { hip, knee };
    };
    const armL = makeArm(-1), armR = makeArm(1);
    const legL = makeLeg(-1), legR = makeLeg(1);

    grp.scale.setScalar(1.28);
    this.scene.add(grp);
    return {
      kind: "snowman", gx: -14800, gy: 240, gz: -16500, tx: -14800, ty: 240, tz: -16500,
      yaw: 0, tyaw: 0, phase: 0, state: "prowl",
      patrolWaypoints: [[-14800, -16500], [-19200, -21400], [-16400, -25800], [-11500, -19800]],
      patrolIdx: 1, ragdollTimer: 0, rvx: 0, rvy: 0, rvz: 0, rSpinX: 0, rSpinZ: 0, rRotX: 0, rRotZ: 0,
      stageTimer: 0, fleeTimer: 0, attackCd: 0, throwCd: 0, counterAccum: 0, cueCd: 0, dormantCd: 0,
      mesh: grp, bodyPivot, jawPivot, armL, armR, legL, legR
    };
  },

  _createSandworm() {
    const grp = new THREE.Group();
    const matChitinA = new THREE.MeshStandardMaterial({ color: 0x9c7244, roughness: 0.88, metalness: 0.08 });
    const matChitinB = new THREE.MeshStandardMaterial({ color: 0x614222, roughness: 0.94 });
    const matSpine   = new THREE.MeshStandardMaterial({ color: 0x3b2615, roughness: 0.82 });
    const matGullet  = new THREE.MeshStandardMaterial({ color: 0x6b100b, emissive: 0x260402, roughness: 0.72 });
    const matAbyss   = new THREE.MeshBasicMaterial({ color: 0x120101 });
    const matTooth   = new THREE.MeshStandardMaterial({ color: 0xf7ebd2, roughness: 0.35, metalness: 0.15 });
    const matWake    = new THREE.MeshStandardMaterial({ color: 0xc99c63, roughness: 0.96, transparent: true, opacity: 0.88 });

    // Segment meshes live directly in grp (world-aligned local offsets driven by spline trail!)
    const segments = [];
    for (let i = 0; i < 16; i++) {
      const sGrp = new THREE.Group();
      const r = Math.max(5.2, 18.5 - i * 0.85);
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.90, r * 1.03, 19.0, 14),
        i % 2 === 0 ? matChitinA : matChitinB
      );
      cyl.rotation.x = Math.PI / 2; sGrp.add(cyl);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, 1.45, 7, 14), matSpine);
      sGrp.add(collar);
      for (const ang of [-0.55, 0, 0.55]) {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(1.4, 5.2 - i * 0.18, 5), matSpine);
        sp.position.set(Math.sin(ang) * r, Math.cos(ang) * r + 1.4, 0);
        sp.rotation.z = -ang; sGrp.add(sp);
      }
      grp.add(sGrp); segments.push(sGrp);
    }

    const headSeg = segments[0];
    const throatOuter = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 10.5, 6.5, 14), matGullet);
    throatOuter.rotation.x = Math.PI / 2; throatOuter.position.z = 8.0; headSeg.add(throatOuter);
    const throatDeep = new THREE.Mesh(new THREE.CircleGeometry(10.4, 14), matAbyss);
    throatDeep.position.z = 9.4; headSeg.add(throatDeep);

    // Outer + inner concentric fang rings for terrifying gullet depth
    for (let t = 0; t < 16; t++) {
      const a = (t / 16) * Math.PI * 2;
      const fang = new THREE.Mesh(new THREE.ConeGeometry(1.15, 5.8, 5), matTooth);
      fang.position.set(Math.cos(a) * 11.4, Math.sin(a) * 11.4, 9.8);
      fang.rotation.z = a + Math.PI * 0.5; fang.rotation.x = Math.PI * 0.35;
      headSeg.add(fang);
    }
    for (let t = 0; t < 12; t++) {
      const a = (t / 12) * Math.PI * 2 + 0.15;
      const innerFang = new THREE.Mesh(new THREE.ConeGeometry(0.82, 4.2, 4), matTooth);
      innerFang.position.set(Math.cos(a) * 7.6, Math.sin(a) * 7.6, 8.6);
      innerFang.rotation.z = a + Math.PI * 0.5; innerFang.rotation.x = Math.PI * 0.42;
      headSeg.add(innerFang);
    }

    // 4 Tapered Organic Chitin Mandibles (multi-piece armored plates + curved inner tusks!)
    const jawFlaps = [];
    for (let j = 0; j < 4; j++) {
      const angle = (j / 4) * Math.PI * 2 + Math.PI * 0.25;
      const holder = new THREE.Group(); holder.rotation.z = angle; holder.position.z = 8.6;
      const hinge = new THREE.Group(); hinge.position.y = 14.5; holder.add(hinge);
      const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 6.2, 8.5, 6), matChitinB);
      basePlate.scale.set(1.15, 1.0, 0.36); basePlate.rotation.x = Math.PI * 0.5;
      basePlate.position.set(0, 0.6, 4.2); hinge.add(basePlate);
      const tipPlate = new THREE.Mesh(new THREE.ConeGeometry(3.9, 8.2, 6), matSpine);
      tipPlate.scale.set(1.1, 1.0, 0.34); tipPlate.rotation.x = Math.PI * 0.5;
      tipPlate.position.set(0, 0.1, 11.2); hinge.add(tipPlate);
      const innerFlesh = new THREE.Mesh(new THREE.ConeGeometry(3.0, 10.5, 6), matGullet);
      innerFlesh.scale.set(1.0, 1.0, 0.24); innerFlesh.rotation.x = Math.PI * 0.5;
      innerFlesh.position.set(0, -0.55, 6.2); hinge.add(innerFlesh);
      for (const [tx, tz, sz] of [[-3.4, 8.8, 5.6], [0, 12.2, 7.2], [3.4, 8.8, 5.6]]) {
        const tusk = new THREE.Mesh(new THREE.ConeGeometry(1.1, sz, 5), matTooth);
        tusk.rotation.x = -Math.PI * 0.62; tusk.position.set(tx, -1.5, tz); hinge.add(tusk);
      }
      headSeg.add(holder); jawFlaps.push(hinge);
    }

    // Visible Traveling Surface Sand-Crest Wake (shows where the wyrm cruises underground!)
    const wakeMesh = new THREE.Group();
    const moundMain = new THREE.Mesh(new THREE.SphereGeometry(14.5, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), matWake);
    moundMain.scale.set(1.0, 0.38, 1.45); wakeMesh.add(moundMain);
    const moundTrail = new THREE.Mesh(new THREE.SphereGeometry(11.0, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.5), matWake);
    moundTrail.scale.set(0.95, 0.28, 1.6); moundTrail.position.set(0, 0, -16.0); wakeMesh.add(moundTrail);
    wakeMesh.visible = false;
    this.scene.add(wakeMesh);

    this.scene.add(grp);
    const startX = 2350, startZ = 3450;
    const trail = [];
    for (let i = 0; i < 24; i++) trail.push({ x: startX, y: 12, z: startZ - i * 16.0, yaw: 0 });
    return {
      kind: "sandworm", gx: startX, gy: 15, gz: startZ, tx: startX, ty: 15, tz: startZ,
      yaw: 0, tyaw: 0, phase: 0, state: "patrol",
      patrolWaypoints: [
        [2350, 3450], [5200, 6200], [6400, 10600], [4900, 14800],
        [1800, 13400], [850, 8600], [1400, 5200]
      ],
      patrolIdx: 1, lastVibX: startX, lastVibZ: startZ, hasLastVib: false,
      stageTimer: 0, confusedTimer: 0, disengageTimer: 0, fleeTimer: 0,
      burrowTimer: 0, flinchTimer: 0, armorShock: 0, counterAccum: 0,
      eruptTimer: 0, cueCd: 0, attackCd: 0, dormantCd: 0,
      trail, mesh: grp, segments, jawFlaps, wakeMesh
    };
  },

  _makeMummifiedSkinTex() {
    if (this._mummifiedSkinTex) return this._mummifiedSkinTex;
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#261915";
    ctx.fillRect(0, 0, 256, 256);
    let s = 4421;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    // Vertical dried sinew / bark-like flesh striations
    for (let i = 0; i < 190; i++) {
      const x = rnd() * 256, y = rnd() * 256;
      const w = 1.2 + rnd() * 4.2, h = 18 + rnd() * 68;
      ctx.fillStyle = i % 3 === 0 ? "rgba(12, 6, 5, 0.65)" : (i % 3 === 1 ? "rgba(74, 42, 34, 0.38)" : "rgba(48, 32, 26, 0.45)");
      ctx.fillRect(x, y, w, h);
    }
    // Mottled mummified necrosis / bark fissures
    for (let i = 0; i < 65; i++) {
      ctx.strokeStyle = i % 2 === 0 ? "rgba(8, 4, 4, 0.72)" : "rgba(92, 58, 46, 0.22)";
      ctx.lineWidth = 0.9 + rnd() * 1.6;
      const x = rnd() * 256, y = rnd() * 256;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (rnd() - 0.5) * 18, y + 18, x + (rnd() - 0.5) * 24, y + 42);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 4);
    this._mummifiedSkinTex = tex;
    return tex;
  },

  _makeRustSirenTex() {
    if (this._rustSirenTex) return this._rustSirenTex;
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#3f3a35";
    ctx.fillRect(0, 0, 256, 256);
    let s = 8837;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    // Oxidized rust patches & rainwater grime streaks
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(94, 46, 24, 0.34)" : "rgba(24, 22, 20, 0.40)";
      ctx.beginPath();
      ctx.ellipse(rnd() * 256, rnd() * 256, 6 + rnd() * 24, 4 + rnd() * 18, rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = "rgba(110, 52, 22, 0.28)";
      ctx.fillRect(rnd() * 256, rnd() * 256, 1.5 + rnd() * 2.5, 16 + rnd() * 54);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    this._rustSirenTex = tex;
    return tex;
  },

  _createSirenHead() {
    const grp = new THREE.Group();
    const skinTex = this._makeMummifiedSkinTex();
    const rustTex = this._makeRustSirenTex();
    const matSkin  = new THREE.MeshStandardMaterial({ color: 0x452b23, map: skinTex, bumpMap: skinTex, bumpScale: 0.36, roughness: 0.92 });
    const matDark  = new THREE.MeshStandardMaterial({ color: 0x211310, map: skinTex, roughness: 0.95 });
    const matSinew = new THREE.MeshStandardMaterial({ color: 0x5c1916, map: skinTex, roughness: 0.52, metalness: 0.08 }); // Wet raw muscle/sinew!
    const matBone  = new THREE.MeshStandardMaterial({ color: 0x8c7b67, roughness: 0.78 });
    const matSiren = new THREE.MeshStandardMaterial({ color: 0x524941, map: rustTex, bumpMap: rustTex, bumpScale: 0.24, roughness: 0.68, metalness: 0.45 });
    const matWire  = new THREE.MeshStandardMaterial({ color: 0x100f0f, roughness: 0.88 });
    const matMaw   = new THREE.MeshBasicMaterial({ color: 0x050101 });
    const matTooth = new THREE.MeshStandardMaterial({ color: 0xc9bba4, roughness: 0.58 });
    const matTongue = new THREE.MeshStandardMaterial({ color: 0x6b1818, roughness: 0.45 });

    const bodyPivot = new THREE.Group(); bodyPivot.position.y = 8.4; grp.add(bodyPivot);
    // Meatier gnarled pelvis with exposed hip bones & stretched sinew
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.96, 11, 9), matSkin);
    pelvis.scale.set(1.18, 0.72, 0.78); bodyPivot.add(pelvis);
    const pelvisSinew = new THREE.Mesh(new THREE.SphereGeometry(0.74, 9, 8), matSinew);
    pelvisSinew.scale.set(1.05, 0.65, 0.86); pelvisSinew.position.set(0, 0.12, 0.14); bodyPivot.add(pelvisSinew);

    const torsoPivot = new THREE.Group(); torsoPivot.position.y = 0.44; bodyPivot.add(torsoPivot);
    // Gnarled mummified lumbar spine wrapped in raw red-brown muscle cords & jagged vertebrae
    const lowerSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 2.75, 9), matDark);
    lowerSpine.position.set(0, 1.32, -0.04); lowerSpine.rotation.x = 0.14; torsoPivot.add(lowerSpine);
    // Exposed abdominal sinew cords & sunken necrotic gut mass
    for (const sx of [-0.30, 0, 0.30]) {
      const gutCord = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 2.5, 7), matSinew);
      gutCord.position.set(sx, 1.38, 0.24 - Math.abs(sx) * 0.25);
      gutCord.rotation.x = 0.18; gutCord.rotation.z = -sx * 0.18;
      torsoPivot.add(gutCord);
    }
    for (let v = 0; v < 8; v++) {
      const vert = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.44, 5), matBone);
      vert.rotation.x = -Math.PI * 0.44;
      vert.position.set(0, 0.46 + v * 0.54, -0.44 - v * 0.03); torsoPivot.add(vert);
    }

    // Repulsive meatier hunched ribcage: raw muscle core + gnarled dorsal hump + thick protruding ribs + hanging flesh lumps!
    const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.48, 3.15, 10), matSinew);
    chestCore.position.set(0, 3.72, 0.14); chestCore.rotation.x = 0.22; chestCore.castShadow = true; torsoPivot.add(chestCore);
    const chestSkin = new THREE.Mesh(new THREE.SphereGeometry(1.12, 11, 9), matSkin);
    chestSkin.scale.set(1.18, 1.38, 0.88);
    chestSkin.position.set(0, 3.92, 0.08); chestSkin.castShadow = false; torsoPivot.add(chestSkin);
    // Hunched muscular back hump (gives iconic menacing top-heavy silhouette!)
    const backHump = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), matDark);
    backHump.scale.set(1.22, 1.05, 0.82);
    backHump.position.set(0, 4.62, -0.42); torsoPivot.add(backHump);
    // Protruding gnarled sternum & thick arched skeletal ribs bursting through mummified skin
    const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.35, 0.34), matBone);
    sternum.position.set(0, 3.85, 0.82); sternum.rotation.x = 0.20; torsoPivot.add(sternum);
    for (let r = 0; r < 6; r++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.78 + r * 0.068, 0.125, 7, 14), r % 2 === 0 ? matSkin : matBone);
      rib.rotation.x = Math.PI * 0.5 + 0.18; rib.scale.set(1.30, 0.78, 1.0);
      rib.position.set(0, 2.42 + r * 0.44, 0.14 + r * 0.05); torsoPivot.add(rib);
    }
    // Gross asymmetrical flesh blisters & necrotic tumors along torso
    for (const [lx, ly, lz, lr] of [[-0.65, 3.3, 0.62, 0.28], [0.72, 4.1, 0.48, 0.32], [-0.48, 2.6, 0.44, 0.24], [0.55, 4.8, -0.46, 0.34]]) {
      const lump = new THREE.Mesh(new THREE.SphereGeometry(lr, 7, 6), matSinew);
      lump.scale.set(1.2, 0.85, 0.75);
      lump.position.set(lx, ly, lz); torsoPivot.add(lump);
    }
    // Wrapped black tendril/wire bands biting into the flesh
    for (let tw = 0; tw < 3; tw++) {
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.055, 5, 14), matWire);
      wrap.rotation.x = Math.PI * 0.44 + (tw - 1) * 0.24; wrap.rotation.y = tw * 0.4;
      wrap.position.set(0, 2.9 + tw * 0.88, 0.14); torsoPivot.add(wrap);
    }
    // Thick knotted deltoid humps, clavicles & jutting shoulder blades
    for (const sx of [-1, 1]) {
      const clav = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.88, 7), matBone);
      clav.rotation.z = sx * 1.40; clav.rotation.y = sx * 0.18;
      clav.position.set(sx * 0.88, 5.20, 0.36); torsoPivot.add(clav);
      const trap = new THREE.Mesh(new THREE.SphereGeometry(0.62, 8, 7), matSinew);
      trap.scale.set(1.25, 0.85, 0.92); trap.position.set(sx * 0.92, 5.12, 0.02); torsoPivot.add(trap);
      const scap = new THREE.Mesh(new THREE.SphereGeometry(0.56, 7, 6), matDark);
      scap.scale.set(0.78, 1.42, 0.52); scap.position.set(sx * 0.72, 4.76, -0.44); torsoPivot.add(scap);
    }

    // CANONICAL SIREN HEAD: Dark rusted metal pole + TWO OPPOSITE-FACING ANTIQUE MEGAPHONES (teeth + tongue!)
    const headPivot = new THREE.Group(); headPivot.position.set(0, 5.42, 0.34); torsoPivot.add(headPivot);
    const neckFlesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.54, 1.55, 9), matSinew);
    neckFlesh.position.y = 0.70; headPivot.add(neckFlesh);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.32, 4.3, 9), matSiren);
    pole.position.y = 2.15; headPivot.add(pole);
    // Tightly coiled black wires spiraling up the pole
    for (let w = 0; w < 7; w++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.046, 5, 10), matWire);
      coil.rotation.x = Math.PI * 0.42 + (w % 2 === 0 ? 0.18 : -0.18);
      coil.position.y = 0.45 + w * 0.56; headPivot.add(coil);
    }
    for (const sx of [-1, 1]) {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.2, 5), matWire);
      cable.position.set(sx * 0.58, 1.25, -0.05); cable.rotation.z = -sx * 0.22;
      headPivot.add(cable);
    }

    const tongues = [];
    const buildSirenHorn = (sx, sy, rotY) => {
      const h = new THREE.Group(); h.position.set(sx, sy, 0.04); h.rotation.y = rotY;
      const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.92, 10), matSiren);
      canister.rotation.x = Math.PI / 2; canister.position.z = -0.15; h.add(canister);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.88, 9), matSiren);
      neck.rotation.x = Math.PI / 2; neck.position.z = 0.48; h.add(neck);
      const bell = new THREE.Mesh(new THREE.ConeGeometry(1.42, 2.75, 14, 1, true), matSiren);
      bell.rotation.x = -Math.PI / 2; bell.position.z = 1.72; h.add(bell);
      const mouth = new THREE.Mesh(new THREE.CircleGeometry(1.26, 14), matMaw);
      mouth.position.z = 2.82; h.add(mouth);
      for (let ti = 0; ti < 14; ti++) {
        const ta = (ti / 14) * Math.PI * 2;
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.38 + (ti % 3) * 0.11, 4), matTooth);
        tooth.position.set(Math.cos(ta) * 1.06, Math.sin(ta) * 1.06, 2.86);
        tooth.rotation.z = ta + Math.PI * 0.5;
        tooth.rotation.x = -0.25;
        h.add(tooth);
      }
      const tonguePiv = new THREE.Group();
      tonguePiv.position.set(0, -0.16, 2.68);
      const tMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.24, 1.55, 7), matTongue);
      tMesh.rotation.x = Math.PI * 0.5 + 0.22; tMesh.position.set(0, -0.18, 0.64);
      tonguePiv.add(tMesh);
      h.add(tonguePiv);
      tongues.push(tonguePiv);
      headPivot.add(h);
    };
    buildSirenHorn(-0.24, 3.48, -Math.PI * 0.44);
    buildSirenHorn( 0.24, 2.15,  Math.PI * 0.46);

    // MEATIER, GNARLED, SINEW-WRAPPED LONG ARMS (Still ground-scraping, zero twig look!)
    const buildJointedArm = (side) => {
      const shoulder = new THREE.Group(); shoulder.position.set(side * 1.66, 5.05, 0.28); torsoPivot.add(shoulder);
      const delt = new THREE.Mesh(new THREE.SphereGeometry(0.56, 9, 8), matSkin);
      delt.scale.set(0.95, 1.25, 0.95); shoulder.add(delt);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 5.4, 9), matSkin);
      upper.position.y = -2.7; upper.castShadow = false; shoulder.add(upper);
      // Exposed sinew bicep strip & grotesque muscle knots
      const bicep = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 7), matSinew);
      bicep.scale.set(0.82, 2.2, 0.85); bicep.position.set(side * 0.10, -1.9, 0.14); shoulder.add(bicep);
      const armWire = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.048, 5, 10), matWire);
      armWire.rotation.x = 1.25; armWire.position.y = -2.2; shoulder.add(armWire);

      const elbow = new THREE.Group(); elbow.position.y = -5.4; shoulder.add(elbow);
      const elbowKnob = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 7), matDark);
      elbowKnob.scale.set(1.05, 1.15, 1.10); elbow.add(elbowKnob);
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.22, 5.6, 9), matSkin);
      forearm.position.y = -2.8; forearm.castShadow = false; elbow.add(forearm);
      // Forearm flexor tendon cord & swollen wrist knot
      const flexCord = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 4.8, 6), matSinew);
      flexCord.position.set(0, -2.5, 0.20); elbow.add(flexCord);
      const wrist = new THREE.Mesh(new THREE.SphereGeometry(0.28, 7, 6), matDark);
      wrist.position.y = -5.45; elbow.add(wrist);

      // Elongated anatomical wrist-pivoted skeletal hand with opposable thumb & 4 articulated claws (#19)
      const handPivot = new THREE.Group();
      handPivot.position.set(0, -5.52, 0.04);
      handPivot.rotation.x = 0.14;
      elbow.add(handPivot);

      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.86, 0.20), matDark);
      palm.position.set(0, -0.44, 0);
      handPivot.add(palm);

      // Metacarpal knuckle ridge
      const knuckleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.50, 7), matSinew);
      knuckleBar.rotation.z = Math.PI * 0.5;
      knuckleBar.position.set(0, -0.86, 0.03);
      handPivot.add(knuckleBar);

      // Opposable thumb on inner edge
      const thumbBase = new THREE.Group();
      thumbBase.position.set(-side * 0.26, -0.34, 0.08);
      thumbBase.rotation.set(0.32, side * 0.45, -side * 0.58);
      const tProx = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.048, 0.62, 6), matSkin);
      tProx.position.y = -0.31; thumbBase.add(tProx);
      const tClaw = new THREE.Mesh(new THREE.ConeGeometry(0.046, 0.58, 5), matBone);
      tClaw.position.set(0, -0.84, 0.14); tClaw.rotation.x = Math.PI + 0.48; thumbBase.add(tClaw);
      handPivot.add(thumbBase);

      // 4 eerie elongated multi-jointed skeletal fingers with curved bone claws
      const fingerLens = [0.88, 1.08, 1.02, 0.78];
      for (let fi = 0; fi < 4; fi++) {
        const fx = (fi - 1.5) * 0.135;
        const fl = fingerLens[fi];
        const fGrp = new THREE.Group();
        fGrp.position.set(fx, -0.86, 0.03);
        fGrp.rotation.set(0.20 + fi * 0.04, 0, (fi - 1.5) * -0.06);
        const fProx = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, fl * 0.55, 6), matSkin);
        fProx.position.y = -fl * 0.275; fGrp.add(fProx);
        const fMid = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.034, fl * 0.45, 5), matDark);
        fMid.position.set(0, -fl * 0.72, 0.10); fMid.rotation.x = 0.34; fGrp.add(fMid);
        const fTip = new THREE.Mesh(new THREE.ConeGeometry(0.034, fl * 0.52, 5), matBone);
        fTip.position.set(0, -fl * 1.12, 0.28); fTip.rotation.x = Math.PI + 0.62; fGrp.add(fTip);
        handPivot.add(fGrp);
      }
      return { shoulder, elbow, handPivot };
    };

    // MEATIER, SINEWY, KNOBBY-KNEED LEGS!
    const buildJointedLeg = (side) => {
      const hip = new THREE.Group(); hip.position.set(side * 0.74, -0.20, 0); bodyPivot.add(hip);
      const hipBall = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), matSkin);
      hip.add(hipBall);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 4.2, 9), matSkin);
      thigh.position.y = -2.1; thigh.castShadow = false; hip.add(thigh);
      const quad = new THREE.Mesh(new THREE.SphereGeometry(0.44, 8, 7), matSinew);
      quad.scale.set(0.88, 2.05, 0.92); quad.position.set(side * 0.06, -1.6, 0.18); hip.add(quad);

      const knee = new THREE.Group(); knee.position.y = -4.2; hip.add(knee);
      const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.40, 8, 7), matDark);
      kneeCap.scale.set(1.05, 1.15, 1.15); knee.add(kneeCap);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 4.1, 9), matSkin);
      shin.position.y = -2.05; shin.castShadow = false; knee.add(shin);
      const calf = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 7), matSinew);
      calf.scale.set(0.82, 1.85, 0.92); calf.position.set(0, -1.35, -0.22); knee.add(calf);

      const ankle = new THREE.Group(); ankle.position.y = -4.1; knee.add(ankle);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.30, 1.65), matDark);
      foot.position.set(0, 0.08, 0.44); ankle.add(foot);
      for (const tx of [-0.22, 0, 0.22]) {
        const toeClaw = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.48, 5), matBone);
        toeClaw.rotation.x = Math.PI * 0.5;
        toeClaw.position.set(tx, 0.06, 1.38); ankle.add(toeClaw);
      }
      return { hip, knee, ankle };
    };

    const armL = buildJointedArm(-1), armR = buildJointedArm(1);
    const legL = buildJointedLeg(-1), legR = buildJointedLeg(1);

    // Towering ~18.5m giant silhouette (33% taller!) so it looms terrifyingly above the treeline!
    grp.scale.setScalar(1.04);
    this.scene.add(grp);
    const startX = 3650, startZ = -350;
    return {
      kind: "sirenhead", gx: startX, gy: 18, gz: startZ, tx: startX, ty: 18, tz: startZ,
      yaw: 0, tyaw: 0, phase: 0, state: "patrol",
      patrolWaypoints: [
        [3650, -350], [6400, -1800], [9200, 1200], [7400, 3600], [4200, 2400], [2900, 900]
      ],
      patrolIdx: 1, lastHeardX: startX, lastHeardZ: startZ, hasLastHeard: false,
      confusedTimer: 0, disengageTimer: 0, victoryTimer: 0, camoTimer: 0, camoCd: 0,
      headTwitchT: 0, headTwitchTarget: 0,
      stageTimer: 0, spawnCheckCd: 18, dormantCd: 0, fleeTimer: 0, attackCd: 0, sonicCd: 0, counterAccum: 0, cueCd: 0,
      mesh: grp, bodyPivot, torsoPivot, headPivot, armL, armR, legL, legR, tongues
    };
  },

  // v17.0.2 DETAILED NEUTRAL BRACHIOSAURUS (Sculpted Torso, 6-Segment Smooth Neck & 7-Segment Articulated Sweeping Tail!)
  _createBrachiosaurus(gx, gz, sc = 1.0) {
    const grp = new THREE.Group();
    const skinMat  = new THREE.MeshStandardMaterial({ color: 0x586b50, roughness: 0.86 });
    const darkMat  = new THREE.MeshStandardMaterial({ color: 0x3b4a35, roughness: 0.84 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0x8e967b, roughness: 0.92 });
    const eyeMat   = new THREE.MeshBasicMaterial({ color: 0xf4c430 });
    const clawMat  = new THREE.MeshStandardMaterial({ color: 0x2a2620, roughness: 0.75 });

    // Sculpted organic torso (chest, mid-ribcage, sloping pelvis & underbelly)
    const chest = new THREE.Mesh(new THREE.SphereGeometry(2.55, 12, 10), skinMat);
    chest.scale.set(0.95, 1.05, 1.35); chest.position.set(0, 8.2, 1.6); chest.castShadow = true; grp.add(chest);
    const midBody = new THREE.Mesh(new THREE.SphereGeometry(2.65, 12, 10), skinMat);
    midBody.scale.set(1.0, 1.0, 1.55); midBody.position.set(0, 7.6, -0.4); midBody.castShadow = true; grp.add(midBody);
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(2.15, 12, 10), skinMat);
    pelvis.scale.set(0.95, 0.92, 1.25); pelvis.position.set(0, 6.8, -2.9); pelvis.castShadow = false; grp.add(pelvis);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(2.2, 10, 8), bellyMat);
    belly.scale.set(0.92, 0.55, 1.85); belly.position.set(0, 5.7, -0.2); grp.add(belly);

    // Subtle dorsal ridge bumps along back
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.42 - i * 0.03, 8, 6), darkMat);
      sp.scale.set(1.1, 0.65, 1.4);
      sp.position.set(0, 10.2 - i * 0.45, 2.2 - i * 1.05);
      grp.add(sp);
    }

    // 6-Segment Smooth Tapered & Curved Neck -> Sculpted Domed-Crest Head!
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, 9.2, 3.3);
    const neckSegs = [];
    let nParent = neckPivot;
    const nRadii = [1.42, 1.22, 1.04, 0.88, 0.74, 0.62, 0.52];
    const nLen = 2.35;
    for (let i = 0; i < 6; i++) {
      const segPiv = new THREE.Group();
      if (i > 0) segPiv.position.set(0, nLen * 0.90, 0);
      segPiv.rotation.x = (i === 0) ? 0.44 : -0.055; // graceful upward S-curve
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(nRadii[i + 1], nRadii[i], nLen, 10), skinMat);
      cyl.position.y = nLen * 0.48; cyl.castShadow = false; segPiv.add(cyl);
      const joint = new THREE.Mesh(new THREE.SphereGeometry(nRadii[i + 1] * 1.01, 8, 8), skinMat);
      joint.position.y = nLen * 0.92; segPiv.add(joint);
      nParent.add(segPiv);
      neckSegs.push(segPiv);
      nParent = segPiv;
    }
    // Detailed Sauropod Head with Nasal Crest, Snout & Eyes
    const headGrp = new THREE.Group();
    headGrp.position.set(0, nLen * 0.95, 0.15);
    headGrp.rotation.x = -0.18;
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.76, 10, 8), skinMat);
    cranium.scale.set(0.92, 0.95, 1.25); headGrp.add(cranium);
    const crest = new THREE.Mesh(new THREE.SphereGeometry(0.56, 10, 8), darkMat);
    crest.scale.set(0.75, 1.15, 1.05); crest.position.set(0, 0.58, 0.25); headGrp.add(crest);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.54, 1.28), skinMat);
    snout.position.set(0, -0.12, 1.02); headGrp.add(snout);
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), eyeMat);
      eye.position.set(sx * 0.62, 0.16, 0.42); headGrp.add(eye);
    }
    nParent.add(headGrp);
    grp.add(neckPivot);

    // 7-Segment Smooth Articulated Sweeping Tail (Parented chain — zero broken seams!)
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 6.9, -4.4);
    const tailSegs = [];
    let tParent = tailPivot;
    const tRadii = [1.55, 1.28, 1.02, 0.78, 0.56, 0.38, 0.22, 0.08];
    const tLen = 2.35;
    for (let i = 0; i < 7; i++) {
      const segPiv = new THREE.Group();
      if (i > 0) segPiv.position.set(0, 0, -tLen * 0.90);
      segPiv.rotation.x = (i < 3) ? -0.10 : 0.05; // smooth natural droop then gentle lift
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(tRadii[i + 1], tRadii[i], tLen, 10), skinMat);
      cyl.rotation.x = -Math.PI / 2; cyl.position.z = -tLen * 0.48; cyl.castShadow = false; segPiv.add(cyl);
      const joint = new THREE.Mesh(new THREE.SphereGeometry(tRadii[i + 1] * 1.01, 8, 8), skinMat);
      joint.position.z = -tLen * 0.92; segPiv.add(joint);
      tParent.add(segPiv);
      tailSegs.push(segPiv);
      tParent = segPiv;
    }
    grp.add(tailPivot);

    // 4 Muscular Pillar Legs w/ Knees, Feet & Claws
    const legs = [];
    for (const [lx, lz, h] of [[-1.75, 2.3, 7.2], [1.75, 2.3, 7.2], [-1.65, -2.8, 6.2], [1.65, -2.8, 6.2]]) {
      const lp = new THREE.Group(); lp.position.set(lx, h, lz);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.72, h * 0.55, 10), skinMat);
      upper.position.y = -h * 0.27; upper.castShadow = false; lp.add(upper);
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.74, 8, 8), skinMat);
      knee.position.y = -h * 0.54; lp.add(knee);
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.70, 0.78, h * 0.46, 10), skinMat);
      lower.position.y = -h * 0.77; lower.castShadow = false; lp.add(lower);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.90, 0.45, 10), darkMat);
      foot.position.y = -h + 0.22; lp.add(foot);
      for (const cx of [-0.36, 0, 0.36]) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 6), clawMat);
        claw.rotation.x = Math.PI / 2; claw.position.set(cx, -h + 0.14, 0.82); lp.add(claw);
      }
      grp.add(lp); legs.push(lp);
    }

    grp.scale.set(sc, sc, sc);
    this.scene.add(grp);
    return {
      gx, gy: 38, gz, yaw: Math.random() * Math.PI * 2,
      homeX: gx, homeZ: gz, phase: Math.random() * 6.28,
      kickCd: 0, mesh: grp, neckPivot, neckSegs, tailPivot, tailSegs, legs, scale: sc
    };
  },

  // v17.0.2 DETAILED VOLCANIC T-REX (Sculpted Skull, Teeth, Osteoderms, Muscular Limbs & 5-Segment Sweeping Tail!)
  _createTRex() {
    const grp = new THREE.Group();
    const scaleMat  = new THREE.MeshStandardMaterial({ color: 0x354428, roughness: 0.84 });
    const darkMat   = new THREE.MeshStandardMaterial({ color: 0x222b1a, roughness: 0.86 });
    const bellyMat  = new THREE.MeshStandardMaterial({ color: 0x6b6043, roughness: 0.90 });
    const lavaMat   = new THREE.MeshStandardMaterial({ color: 0xa82e12, emissive: 0x4a1004, roughness: 0.65 });
    const eyeMat    = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    const toothMat  = new THREE.MeshBasicMaterial({ color: 0xf7f2e1 });
    const tongueMat = new THREE.MeshStandardMaterial({ color: 0x8a2430, roughness: 0.6 });
    const clawMat   = new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.65 });

    // Sculpted muscular theropod torso (ribcage + pelvis + underbelly)
    const chest = new THREE.Mesh(new THREE.SphereGeometry(1.58, 12, 10), scaleMat);
    chest.scale.set(0.92, 1.05, 1.55); chest.position.set(0, 5.15, 0.95); chest.rotation.x = -0.14; chest.castShadow = true; grp.add(chest);
    const hip = new THREE.Mesh(new THREE.SphereGeometry(1.62, 12, 10), scaleMat);
    hip.scale.set(0.98, 1.02, 1.35); hip.position.set(0, 4.75, -1.15); hip.castShadow = false; grp.add(hip);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(1.35, 10, 8), bellyMat);
    belly.scale.set(0.86, 0.62, 1.85); belly.position.set(0, 3.85, 0.1); grp.add(belly);

    // Volcanic dorsal osteoderm plates along spine
    for (let i = 0; i < 8; i++) {
      const plate = new THREE.Mesh(new THREE.ConeGeometry(0.32 - i * 0.02, 0.68 - i * 0.04, 5), lavaMat);
      plate.position.set(0, 6.45 - i * 0.14, 2.2 - i * 0.78);
      plate.rotation.x = -0.28;
      grp.add(plate);
    }

    // 5-Segment Smooth Articulated T-Rex Tail (Parented chain)
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 4.9, -2.5);
    const tailSegs = [];
    let tParent = tailPivot;
    const trRadii = [1.28, 1.02, 0.76, 0.52, 0.30, 0.10];
    const trLen = 1.95;
    for (let i = 0; i < 5; i++) {
      const segPiv = new THREE.Group();
      if (i > 0) segPiv.position.set(0, 0, -trLen * 0.90);
      segPiv.rotation.x = (i === 0) ? -0.06 : 0.03;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(trRadii[i + 1], trRadii[i], trLen, 9), scaleMat);
      cyl.rotation.x = -Math.PI / 2; cyl.position.z = -trLen * 0.48; cyl.castShadow = false; segPiv.add(cyl);
      const jnt = new THREE.Mesh(new THREE.SphereGeometry(trRadii[i + 1] * 1.01, 8, 8), scaleMat);
      jnt.position.z = -trLen * 0.92; segPiv.add(jnt);
      tParent.add(segPiv);
      tailSegs.push(segPiv);
      tParent = segPiv;
    }
    grp.add(tailPivot);

    // Thick Muscular Neck + Sculpted T-Rex Skull, Brow Ridges, Eyes & Hinged Tooth-Lined Jaw!
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.25, 2.6, 10), scaleMat);
    neck.position.set(0, 6.05, 3.05); neck.rotation.x = 0.52; neck.castShadow = false; grp.add(neck);

    const headGrp = new THREE.Group();
    headGrp.position.set(0, 6.95, 4.25);
    const skullBack = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.52, 1.65), scaleMat);
    skullBack.position.set(0, 0.15, 0.1); skullBack.castShadow = false; headGrp.add(skullBack);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.12, 2.25), scaleMat);
    snout.position.set(0, 0.05, 1.65); snout.castShadow = false; headGrp.add(snout);
    const noseTip = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.88, 0.65), darkMat);
    noseTip.position.set(0, 0.02, 2.85); headGrp.add(noseTip);
    for (const sx of [-1, 1]) {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.95), lavaMat);
      brow.position.set(sx * 0.82, 0.72, 0.68); headGrp.add(brow);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), eyeMat);
      eye.position.set(sx * 0.86, 0.42, 0.65); headGrp.add(eye);
      for (let ti = 0; ti < 5; ti++) {
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 5), toothMat);
        tooth.rotation.x = Math.PI;
        tooth.position.set(sx * 0.56, -0.58, 0.85 + ti * 0.44);
        headGrp.add(tooth);
      }
    }
    const jawPivot = new THREE.Group();
    jawPivot.position.set(0, -0.55, 0.25);
    const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.46, 2.75), bellyMat);
    lowerJaw.position.set(0, -0.18, 1.25); jawPivot.add(lowerJaw);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 1.85), tongueMat);
    tongue.position.set(0, 0.08, 1.15); jawPivot.add(tongue);
    for (const sx of [-1, 1]) {
      for (let ti = 0; ti < 4; ti++) {
        const lTooth = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.28, 5), toothMat);
        lTooth.position.set(sx * 0.50, 0.16, 0.85 + ti * 0.46);
        jawPivot.add(lTooth);
      }
    }
    headGrp.add(jawPivot);
    grp.add(headGrp);

    // Iconic Tiny 2-Clawed Forearms
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 1.15, 7), scaleMat);
      arm.position.set(sx * 1.15, 4.15, 2.55); arm.rotation.x = 0.68; grp.add(arm);
      for (const cx of [-0.08, 0.08]) {
        const cl = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 5), clawMat);
        cl.rotation.x = 1.2; cl.position.set(sx * 1.15 + cx, 3.62, 2.95); grp.add(cl);
      }
    }

    // Muscular Reverse-Jointed Hind Legs w/ 3-Toed Clawed Feet
    const makeLeg = (sx) => {
      const piv = new THREE.Group(); piv.position.set(sx, 4.4, -0.65);
      const thigh = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), scaleMat);
      thigh.scale.set(0.85, 1.35, 1.15); thigh.position.set(0, -1.0, 0.25); thigh.castShadow = false; piv.add(thigh);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 2.55, 8), scaleMat);
      shin.position.set(0, -2.75, -0.35); shin.rotation.x = -0.22; shin.castShadow = false; piv.add(shin);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 1.55), darkMat);
      foot.position.set(0, -4.18, 0.35); piv.add(foot);
      for (const tx of [-0.38, 0, 0.38]) {
        const toeClaw = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 5), clawMat);
        toeClaw.rotation.x = Math.PI / 2; toeClaw.position.set(tx, -4.22, 1.28); piv.add(toeClaw);
      }
      grp.add(piv); return piv;
    };
    const legL = makeLeg(-1.52), legR = makeLeg(1.52);
    grp.scale.set(1.75, 1.75, 1.75);
    this.scene.add(grp);
    return {
      kind: "trex", gx: -4350, gy: 38, gz: 1320, tx: -4350, ty: 38, tz: 1320,
      yaw: 0, tyaw: 0, phase: 0, state: "prowl",
      stageTimer: 0, fleeTimer: 0, attackCd: 0, counterAccum: 0, cueCd: 0, dormantCd: 0,
      mesh: grp, legL, legR, tailPivot, tailSegs, jawPivot
    };
  },

  _makeKaijuScaleTex() {
    if (this._kaijuScaleTex) return this._kaijuScaleTex;
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#161c21";
    ctx.fillRect(0, 0, 256, 256);
    let s = 7331;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    // Layered craggy reptilian osteoderm scales
    for (let row = 0; row < 16; row++) {
      const y = row * 16;
      const xOff = (row % 2) * 10;
      for (let col = -1; col < 14; col++) {
        const x = col * 20 + xOff + (rnd() - 0.5) * 3;
        const lum = 24 + Math.floor(rnd() * 20);
        ctx.fillStyle = `rgb(${lum}, ${lum + 6}, ${lum + 10})`;
        ctx.beginPath();
        ctx.ellipse(x, y, 9.5, 7.2, (rnd() - 0.5) * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(6, 9, 12, 0.85)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Subtle highlighted ridge crest on each scale
        ctx.fillStyle = `rgba(110, 138, 155, ${0.06 + rnd() * 0.08})`;
        ctx.beginPath();
        ctx.ellipse(x - 1.5, y - 2.0, 4.2, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    this._kaijuScaleTex = tex;
    return tex;
  },

  _buildJaggedDorsalGeo(scale = 1.0) {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.lineTo(-0.42 * scale, 0.22 * scale);
    sh.lineTo(-0.24 * scale, 0.44 * scale);
    sh.lineTo(-0.52 * scale, 0.72 * scale);
    sh.lineTo(-0.20 * scale, 0.88 * scale);
    sh.lineTo(0, 1.38 * scale);
    sh.lineTo(0.22 * scale, 0.86 * scale);
    sh.lineTo(0.50 * scale, 0.68 * scale);
    sh.lineTo(0.24 * scale, 0.42 * scale);
    sh.lineTo(0.40 * scale, 0.20 * scale);
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, {
      depth: 0.28 * scale,
      bevelEnabled: true,
      bevelThickness: 0.07 * scale,
      bevelSize: 0.06 * scale,
      bevelSegments: 1
    });
    geo.translate(0, 0, -0.14 * scale);
    geo.rotateY(Math.PI / 2); // Align fin blade along creature's spine (Z axis)
    return geo;
  },

  // ============================================================================
  // 7. MOROZ-WRAITH ("THE BOREHOLE STALKER" — Severnyy NW Arctic Horror!)
  // Translucent frost-pale skeletal predator with split jaw, icicle ribcage,
  // backwards-bent digitigrade legs, headlight-reactive ambush & cryo-stall!
  // ============================================================================
  _createMorozWraith() {
    const grp = new THREE.Group();
    const matSkin = new THREE.MeshStandardMaterial({ color: 0xbfe6f5, emissive: 0x0b2a3d, emissiveIntensity: 0.45, roughness: 0.28, metalness: 0.12, transparent: true, opacity: 0.88 });
    const matBone = new THREE.MeshStandardMaterial({ color: 0xd9f2ff, emissive: 0x164e63, emissiveIntensity: 0.35, roughness: 0.22, metalness: 0.25 });
    const matIce  = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.65, roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.82 });
    const matDark = new THREE.MeshStandardMaterial({ color: 0x0a131c, roughness: 0.92 });
    const matEye  = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
    const matMist = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });

    const bodyPivot = new THREE.Group();
    bodyPivot.position.y = 2.25;
    grp.add(bodyPivot);

    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.42), matSkin);
    bodyPivot.add(pelvis);

    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 0.22, 0);
    bodyPivot.add(torsoPivot);

    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.55, 7), matBone);
    spine.position.set(0, 0.78, -0.05); spine.castShadow = true;
    torsoPivot.add(spine);

    const chestCore = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.92, 0.36), matDark);
    chestCore.position.set(0, 0.98, 0.04);
    torsoPivot.add(chestCore);

    for (let r = 0; r < 5; r++) {
      const ry = 0.56 + r * 0.20;
      const rw = 0.44 + (r === 2 ? 0.14 : r === 3 ? 0.12 : 0.04);
      for (const s of [-1, 1]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.075, 0.38), matIce);
        rib.position.set(s * (rw * 0.46), ry, 0.12);
        rib.rotation.z = s * -0.22;
        rib.rotation.y = s * 0.28;
        torsoPivot.add(rib);
      }
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.58 + (r % 2) * 0.24, 5), matIce);
      spike.position.set(0, ry + 0.08, -0.28);
      spike.rotation.x = -0.75;
      torsoPivot.add(spike);
    }

    const collar = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.24, 0.44), matSkin);
    collar.position.set(0, 1.48, 0.06);
    torsoPivot.add(collar);

    const mistRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.65, 14), matMist);
    mistRing.rotation.x = -Math.PI * 0.5;
    mistRing.position.set(0, 0.6, 0);
    torsoPivot.add(mistRing);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.62, 0.22);
    torsoPivot.add(headPivot);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.48, 6), matSkin);
    neck.position.set(0, 0.20, 0.06); neck.rotation.x = 0.35;
    headPivot.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), matSkin);
    cranium.scale.set(0.88, 1.18, 1.08);
    cranium.position.set(0, 0.52, 0.18);
    headPivot.add(cranium);

    for (const s of [-1, 1]) {
      const sock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.12), matDark);
      sock.position.set(s * 0.14, 0.56, 0.46); headPivot.add(sock);
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.06), matEye);
      eye.position.set(s * 0.14, 0.56, 0.52); headPivot.add(eye);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.52, 5), matIce);
      horn.position.set(s * 0.22, 0.86, 0.08); horn.rotation.set(-0.35, 0, s * -0.28);
      headPivot.add(horn);
    }

    const maw = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.22), matDark);
    maw.position.set(0, 0.30, 0.36); headPivot.add(maw);

    const jawLow = new THREE.Group(); jawLow.position.set(0, 0.24, 0.32); headPivot.add(jawLow);
    const jLowM = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.36), matBone);
    jLowM.position.set(0, -0.06, 0.14); jawLow.add(jLowM);

    const jawL = new THREE.Group(); jawL.position.set(-0.15, 0.32, 0.34); headPivot.add(jawL);
    const jLM = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.24, 0.34), matIce);
    jLM.position.set(-0.04, -0.06, 0.14); jawL.add(jLM);

    const jawR = new THREE.Group(); jawR.position.set(0.15, 0.32, 0.34); headPivot.add(jawR);
    const jRM = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.24, 0.34), matIce);
    jRM.position.set(0.04, -0.06, 0.14); jawR.add(jRM);

    const makeArm = (side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.72, 1.44, 0.08);
      torsoPivot.add(shoulder);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 1.35, 6), matSkin);
      upper.position.y = -0.66; upper.castShadow = false; shoulder.add(upper);
      const elbow = new THREE.Group(); elbow.position.y = -1.32; shoulder.add(elbow);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 1.42, 6), matBone);
      fore.position.y = -0.70; fore.castShadow = false; elbow.add(fore);
      for (const ci of [-1, 0, 1]) {
        const cl = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.62, 4), matIce);
        cl.position.set(ci * 0.09, -1.58, 0.08);
        cl.rotation.x = 0.28;
        elbow.add(cl);
      }
      return { shoulder, elbow };
    };
    const armL = makeArm(-1);
    const armR = makeArm(1);

    const makeLeg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.34, -0.10, 0);
      bodyPivot.add(hip);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 1.18, 6), matSkin);
      thigh.position.y = -0.58; thigh.castShadow = false; hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -1.16; hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.07, 1.24, 6), matBone);
      shin.position.y = -0.60; shin.castShadow = false; knee.add(shin);
      const spur = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.42, 4), matIce);
      spur.position.set(0, -0.18, -0.16); spur.rotation.x = -0.9; knee.add(spur);
      return { hip, knee };
    };
    const legL = makeLeg(-1);
    const legR = makeLeg(1);

    const startX = -67800, startZ = -64600;
    const startY = this.world.getTerrainInfo(startX, startZ, false).height;
    grp.position.set(startX, startY, startZ);
    grp.visible = false;
    this.scene.add(grp);

    return {
      kind: "moroz", gx: startX, gy: startY, gz: startZ, tx: startX, ty: startY, tz: startZ,
      yaw: 0, tyaw: 0, phase: 0, state: "patrol",
      attackCd: 0, shriekCd: 0, whisperCd: 0, recoilTimer: 0, fleeTimer: 0,
      counterAccum: 0, inHeadlights: false, jawOpen: 0,
      patrolWaypoints: [
        [-67800, -64600],
        [-74400, -64200],
        [-65200, -67200],
        [-71800, -69200],
        [-72400, -73200],
        [-64600, -75600],
        [-60400, -71400],
        [-69200, -61200]
      ],
      patrolIdx: 1,
      mesh: grp, bodyPivot, torsoPivot, headPivot, jawLow, jawL, jawR, mistRing,
      armL, armR, legL, legR
    };
  },

  _createGodzilla() {
    const grp = new THREE.Group();
    const scaleTex = this._makeKaijuScaleTex();
    const matScales  = new THREE.MeshStandardMaterial({ color: 0x222a31, map: scaleTex, bumpMap: scaleTex, bumpScale: 0.35, roughness: 0.86, metalness: 0.16 });
    const matArmorPl = new THREE.MeshStandardMaterial({ color: 0x2c363f, map: scaleTex, bumpMap: scaleTex, bumpScale: 0.42, roughness: 0.80, metalness: 0.22 });
    const matBelly   = new THREE.MeshStandardMaterial({ color: 0x3a434a, roughness: 0.90 });
    const matTooth   = new THREE.MeshStandardMaterial({ color: 0xebe6d8, roughness: 0.42 });
    const matClaw    = new THREE.MeshStandardMaterial({ color: 0x181a1c, roughness: 0.55, metalness: 0.25 });
    const matThroat  = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.14 });
    const matEye     = new THREE.MeshBasicMaterial({ color: 0x8ef9ff });

    const bodyPivot = new THREE.Group(); bodyPivot.position.y = 14.8; grp.add(bodyPivot);

    // 1. SCULPTED ORGANIC KAIJU TORSO (Overlapping muscular haunches, tapered ribcage, broad hunched chest!)
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(7.2, 14, 12), matScales);
    pelvis.scale.set(1.06, 1.05, 1.18); pelvis.position.set(0, 2.2, -0.6); pelvis.castShadow = false; bodyPivot.add(pelvis);

    const midTorso = new THREE.Mesh(new THREE.SphereGeometry(6.6, 14, 12), matScales);
    midTorso.scale.set(0.96, 1.24, 1.04); midTorso.position.set(0, 8.8, 0.8); midTorso.rotation.x = 0.14; midTorso.castShadow = true; bodyPivot.add(midTorso);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(6.3, 14, 12), matArmorPl);
    chest.scale.set(1.12, 1.08, 1.02); chest.position.set(0, 15.2, 2.4); chest.rotation.x = 0.20; chest.castShadow = true; bodyPivot.add(chest);

    // Muscular sculpted traps / hunched shoulders (replaces raw dodecahedrons!)
    for (const sx of [-1, 1]) {
      const trap = new THREE.Mesh(new THREE.SphereGeometry(3.8, 10, 8), matArmorPl);
      trap.scale.set(1.05, 1.25, 1.15); trap.position.set(sx * 4.9, 17.6, 1.8); trap.castShadow = false; bodyPivot.add(trap);
    }

    // Segmented armored underbelly scutes curving smoothly down the chest
    for (let r = 0; r < 7; r++) {
      const frac = r / 6;
      const wP = 6.2 - Math.abs(frac - 0.35) * 2.2;
      const scute = new THREE.Mesh(new THREE.SphereGeometry(wP * 0.55, 10, 6), r % 2 === 0 ? matBelly : matArmorPl);
      scute.scale.set(1.25, 0.42, 0.58);
      scute.position.set(0, 2.4 + r * 2.35, 5.4 + Math.sin(frac * Math.PI) * 1.4 + frac * 1.2);
      scute.rotation.x = 0.18; bodyPivot.add(scute);
    }

    // 2. ARTICULATED 3-SEGMENT CURVED MUSCULAR NECK + SCULPTED REPTILIAN KAIJU SKULL!
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, 18.8, 3.2);
    bodyPivot.add(neckPivot);
    const neckSegs = [];
    let nParent = neckPivot;
    const nRadii = [4.4, 3.7, 3.1, 2.6];
    for (let i = 0; i < 3; i++) {
      const seg = new THREE.Group();
      if (i > 0) seg.position.set(0, 2.4, 0.65);
      seg.rotation.x = i === 0 ? 0.24 : -0.06;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(nRadii[i + 1], nRadii[i], 3.1, 12), matScales);
      cyl.position.y = 1.4; cyl.castShadow = false; seg.add(cyl);
      const jnt = new THREE.Mesh(new THREE.SphereGeometry(nRadii[i + 1] * 1.02, 10, 8), matScales);
      jnt.position.y = 2.6; seg.add(jnt);
      // Gills / neck ridges along sides
      for (const sx of [-1, 1]) {
        const gill = new THREE.Mesh(new THREE.SphereGeometry(0.9, 7, 6), matArmorPl);
        gill.scale.set(0.45, 0.85, 1.35); gill.position.set(sx * (nRadii[i + 1] * 0.95), 1.4, 0.2); seg.add(gill);
      }
      nParent.add(seg);
      neckSegs.push(seg);
      nParent = seg;
    }

    const headGrp = new THREE.Group(); headGrp.position.set(0, 2.5, 1.0);
    nParent.add(headGrp);

    // Sculpted organic reptilian skull (tapered cranium, angled brow crests, snout & nostrils — ZERO box soup!)
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(2.65, 12, 10), matScales);
    cranium.scale.set(0.95, 0.82, 1.25); cranium.position.set(0, 0.55, 0.8); cranium.castShadow = false; headGrp.add(cranium);
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 2.15, 4.4, 10), matArmorPl);
    snout.scale.set(1.05, 0.72, 1.0); snout.rotation.x = Math.PI / 2; snout.position.set(0, 0.22, 4.1); snout.castShadow = false; headGrp.add(snout);
    const noseTip = new THREE.Mesh(new THREE.SphereGeometry(1.38, 10, 8), matScales);
    noseTip.scale.set(1.02, 0.74, 0.95); noseTip.position.set(0, 0.26, 6.2); headGrp.add(noseTip);

    for (const sx of [-1, 1]) {
      const brow = new THREE.Mesh(new THREE.ConeGeometry(0.78, 2.9, 6), matArmorPl);
      brow.rotation.x = -Math.PI * 0.44; brow.rotation.z = sx * 0.30;
      brow.position.set(sx * 1.68, 1.55, 2.15); headGrp.add(brow);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(1.25, 8, 8), matScales);
      cheek.scale.set(0.62, 0.75, 1.35); cheek.position.set(sx * 1.92, 0.05, 1.5); headGrp.add(cheek);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 8), matEye);
      eye.scale.set(0.7, 0.55, 1.1); eye.position.set(sx * 1.62, 1.02, 2.75); headGrp.add(eye);
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.3, 6), matArmorPl);
      crest.position.set(sx * 1.55, 2.05, -0.75); crest.rotation.x = -0.82; headGrp.add(crest);
    }

    const throatGlow = new THREE.Mesh(new THREE.SphereGeometry(1.55, 10, 8), matThroat);
    throatGlow.position.set(0, -0.35, 2.4); headGrp.add(throatGlow);

    for (const sx of [-1, 1]) {
      for (let f = 0; f < 6; f++) {
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.85 - f * 0.05, 5), matTooth);
        fang.rotation.x = Math.PI;
        fang.position.set(sx * (1.28 - f * 0.09), -0.68, 2.3 + f * 0.76);
        headGrp.add(fang);
      }
    }

    const jawPivot = new THREE.Group(); jawPivot.position.set(0, -0.45, 0.8);
    const jawBone = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.85, 5.4, 9), matBelly);
    jawBone.scale.set(1.05, 0.52, 1.0); jawBone.rotation.x = Math.PI / 2;
    jawBone.position.set(0, -0.48, 2.9); jawPivot.add(jawBone);
    for (const sx of [-1, 1]) {
      for (let f = 0; f < 5; f++) {
        const lFang = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72 - f * 0.04, 5), matTooth);
        lFang.position.set(sx * (1.08 - f * 0.08), 0.14, 1.7 + f * 0.82);
        jawPivot.add(lFang);
      }
    }
    headGrp.add(jawPivot);

    // VISIBLE COLOSSAL ATOMIC GAMMA BEAM (Core Laser + Plasma Halo + Blazing Impact Sphere!)
    const beamGroup = new THREE.Group();
    beamGroup.position.set(0, -0.30, 5.6);
    beamGroup.visible = false;
    const beamCoreGeo = new THREE.CylinderGeometry(1.35, 0.85, 1.0, 12, 1, true);
    beamCoreGeo.translate(0, 0.5, 0);
    beamCoreGeo.rotateX(Math.PI / 2);
    const matBeamCore = new THREE.MeshBasicMaterial({ color: 0xe6ffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    beamGroup.add(new THREE.Mesh(beamCoreGeo, matBeamCore));

    const beamHaloGeo = new THREE.CylinderGeometry(3.8, 2.1, 1.0, 14, 1, true);
    beamHaloGeo.translate(0, 0.5, 0);
    beamHaloGeo.rotateX(Math.PI / 2);
    const matBeamHalo = new THREE.MeshBasicMaterial({ color: 0x00d9ff, transparent: true, opacity: 0.44, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const beamCore = beamGroup.children[0];
    const beamHalo = new THREE.Mesh(beamHaloGeo, matBeamHalo);
    beamGroup.add(beamHalo);
    headGrp.add(beamGroup);

    const beamImpact = new THREE.Mesh(
      new THREE.SphereGeometry(5.8, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0x4df5ff, transparent: true, opacity: 0.84, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    beamImpact.visible = false;
    this.scene.add(beamImpact);

    // Expanding Nuclear Pulse Shockwave Ring (Close-range radial ground wave!)
    const pulseRingMat = new THREE.MeshBasicMaterial({
      color: 0x38f2ff, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const pulseRing = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.22, 10, 28), pulseRingMat);
    pulseRing.rotation.x = Math.PI / 2;
    pulseRing.visible = false;
    this.scene.add(pulseRing);

    // Dynamic Cyan PointLight lighting up the snow mountains & player cockpit during Atomic Breath / Pulse!
    const dorsalLight = new THREE.PointLight(0x00e5ff, 0.0, 160, 1.6);
    dorsalLight.visible = false; // v32.1.2 PERF: Emissive fins glow natively; toggling a PointLight mid-flight causes a WebGL shader-recompile stall!
    dorsalLight.position.set(0, 14.0, -3.5);
    bodyPivot.add(dorsalLight);

    // 3. 7-SEGMENT SMOOTH ARTICULATED TAIL + LAYERED JAGGED MAPLE-LEAF DORSAL PLATES!
    const dorsalFins = [];
    const makeFinMat = () => new THREE.MeshStandardMaterial({ color: 0x35536b, emissive: 0x00ccff, emissiveIntensity: 0.28, roughness: 0.26 });
    const dorsalGeo = this._buildJaggedDorsalGeo(1.0);

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.5, -5.8);
    const tailSegs = [];
    let tParent = tailPivot;
    const tRadii = [5.4, 4.4, 3.5, 2.7, 2.0, 1.35, 0.78, 0.25];
    const tLen = 6.2;
    for (let i = 0; i < 7; i++) {
      const segPiv = new THREE.Group();
      if (i > 0) segPiv.position.set(0, 0, -tLen * 0.88);
      segPiv.rotation.x = (i < 3) ? -0.11 : 0.06;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(tRadii[i + 1], tRadii[i], tLen, 11), matScales);
      cyl.rotation.x = -Math.PI / 2; cyl.position.z = -tLen * 0.48; cyl.castShadow = false; segPiv.add(cyl);
      const jnt = new THREE.Mesh(new THREE.SphereGeometry(tRadii[i + 1] * 1.02, 9, 8), matScales);
      jnt.position.z = -tLen * 0.90; segPiv.add(jnt);
      // Jagged dorsal fin on each tail segment (added tail-tip-first later for sequential lighting!)
      if (i < 6) {
        const m = makeFinMat();
        const sc = 3.6 - i * 0.42;
        const fin = new THREE.Mesh(dorsalGeo, m);
        fin.scale.set(sc * 0.9, sc * 1.15, sc * 0.95);
        fin.position.set(0, tRadii[i] * 0.72, -tLen * 0.45);
        fin.rotation.x = -0.30;
        segPiv.add(fin);
        segPiv._finMat = m;
      }
      tParent.add(segPiv);
      tailSegs.push(segPiv);
      tParent = segPiv;
    }
    // Push tail dorsal fin materials in tail-tip -> base order for iconic sequential charge glow!
    for (let i = 5; i >= 0; i--) {
      if (tailSegs[i]._finMat) dorsalFins.push(tailSegs[i]._finMat);
    }
    bodyPivot.add(tailPivot);

    // 3-Row Jagged Dorsal Fin Crest along spine (base -> neck!)
    for (let i = 7; i >= 0; i--) {
      const m = makeFinMat();
      const arch = Math.sin(((i + 0.6) / 8.5) * Math.PI);
      const sz = 2.6 + arch * 4.8;
      const finGrp = new THREE.Group();
      finGrp.position.set(0, 19.6 - i * 2.35, -2.2 - i * 0.58);
      const mainBlade = new THREE.Mesh(dorsalGeo, m);
      mainBlade.scale.set(sz * 0.85, sz * 1.25, sz * 0.95);
      mainBlade.rotation.x = -0.62;
      finGrp.add(mainBlade);
      for (const sx of [-1, 1]) {
        const sideBlade = new THREE.Mesh(dorsalGeo, m);
        sideBlade.scale.set(sz * 0.52, sz * 0.76, sz * 0.62);
        sideBlade.position.set(sx * sz * 0.42, -0.5, 0.3);
        sideBlade.rotation.x = -0.56; sideBlade.rotation.z = -sx * 0.36;
        finGrp.add(sideBlade);
      }
      bodyPivot.add(finGrp);
      dorsalFins.push(m);
    }

    // 4. ARTICULATED MUSCULAR ARMS (Shoulder -> Elbow -> Clawed Forearm)
    const makeArm = (sx) => {
      const shoulder = new THREE.Group(); shoulder.position.set(sx * 5.8, 15.8, 2.6);
      const shCap = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8), matArmorPl);
      shoulder.add(shCap);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.45, 5.4, 9), matScales);
      upper.position.set(0, -2.5, 0.5); upper.rotation.x = -0.22; upper.castShadow = false; shoulder.add(upper);
      const elbow = new THREE.Group(); elbow.position.set(0, -5.0, 1.2); shoulder.add(elbow);
      elbow.add(new THREE.Mesh(new THREE.SphereGeometry(1.48, 8, 8), matArmorPl));
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.15, 4.8, 9), matArmorPl);
      fore.position.set(0, -2.2, 1.4); fore.rotation.x = -0.68; fore.castShadow = false; elbow.add(fore);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(1.25, 8, 6), matScales);
      hand.scale.set(1.1, 0.75, 1.2); hand.position.set(0, -4.1, 3.0); elbow.add(hand);
      for (let c = -1; c <= 1; c++) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.9, 6), matClaw);
        claw.position.set(c * 0.72, -4.5, 4.1); claw.rotation.x = Math.PI * 0.62; elbow.add(claw);
      }
      bodyPivot.add(shoulder);
      return { shoulder, elbow };
    };
    const armL = makeArm(-1), armR = makeArm(1);

    // 5. ARTICULATED TITAN LEGS (Hip -> Sculpted Haunch -> Knee -> Calf -> Clawed Foot)
    const makeLeg = (sx) => {
      const hip = new THREE.Group(); hip.position.set(sx * 4.8, 1.4, 0.2);
      const haunch = new THREE.Mesh(new THREE.SphereGeometry(4.3, 12, 10), matScales);
      haunch.scale.set(0.92, 1.32, 1.18); haunch.position.set(0, -3.4, 0.4); haunch.castShadow = false; hip.add(haunch);
      const knee = new THREE.Group(); knee.position.set(0, -8.2, 0.8); hip.add(knee);
      knee.add(new THREE.Mesh(new THREE.SphereGeometry(2.9, 10, 8), matArmorPl));
      const calf = new THREE.Mesh(new THREE.CylinderGeometry(2.95, 3.45, 7.6, 11), matArmorPl);
      calf.position.set(0, -3.6, -0.3); calf.castShadow = false; knee.add(calf);
      const ankle = new THREE.Group(); ankle.position.set(0, -7.2, 0.2); knee.add(ankle);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.0, 1.8, 10), matScales);
      foot.scale.set(1.05, 1.0, 1.35); foot.position.set(0, 0.1, 1.2); ankle.add(foot);
      for (let t = -1; t <= 1; t++) {
        const toe = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.8, 6), matClaw);
        toe.position.set(t * 1.85, -0.25, 4.9); toe.rotation.x = Math.PI * 0.46; ankle.add(toe);
      }
      bodyPivot.add(hip);
      return { hip, knee, ankle };
    };
    const legL = makeLeg(-1), legR = makeLeg(1);

    this.scene.add(grp);
    const startX = -12500, startZ = -22500;
    return {
      kind: "godzilla", gx: startX, gy: 240, gz: startZ, tx: startX, ty: 240, tz: startZ,
      yaw: 0.4, tyaw: 0.4, phase: 0, state: "patrol",
      patrolWaypoints: [
        [-12500, -22500], [-6800, -19200], [-1800, -21400],
        [-4500, -26800], [-11200, -28400], [-17400, -25200]
      ],
      patrolIdx: 1,
      stageTimer: 0, cueCd: 0, attackCd: 0, empCd: 0, stompCd: 0, flashTimer: 0,
      staggerTimer: 0, staggerImmuneTimer: 0, pulseTimer: 0, pulseCd: 0, pulseHitDone: false,
      adaptedToMil: false, adaptTimer: 0, beamTimer: 0, beamCd: 11.0,
      tailWhipTimer: 0, tailWindup: 0, tailHitDone: false, kickTimer: 0,
      combatFatigue: 0, restTimer: 0, stalkAfarTimer: 16.0,
      beamTargetX: startX, beamTargetY: 240, beamTargetZ: startZ + 100,
      mesh: grp, bodyPivot, neckPivot, neckSegs, headGrp, tailPivot, tailSegs, jawPivot,
      armL, armR, legL, legR, dorsalFins, matSpine: dorsalFins[dorsalFins.length - 1],
      matThroat, dorsalLight, beamGroup, beamCore, beamHalo, beamImpact, pulseRing, pulseRingMat
    };
  }
});
