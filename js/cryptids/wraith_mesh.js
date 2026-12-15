// ============================================================================
// js/cryptids/wraith_mesh.js — ANOMALY-09: "Plakuchiy" (The Ash-Wraith) 3D Rig
// Faithful game-optimized port of the Site-140 Wraith prototype rig:
// Analog-horror weeping/Cheshire face canvas, emaciated gaunt silhouette,
// articulated jaw, 5 individually animated gleaming-bone countdown fingers,
// and torso-only shadow casting (1 shadow draw call!).
// ============================================================================
window.KK = window.KK || {};

KK._createPlakuchiyFaceTexture = function() {
  if (KK._plakuchiyFaceTex) return KK._plakuchiyFaceTex;
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext("2d");

  // Ash-bleached cadaver pallor base
  ctx.fillStyle = "#c8ccc2";
  ctx.fillRect(0, 0, 256, 256);

  // Subtle mottled grime & charcoal ash smudges
  for (let i = 0; i < 180; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const r = 6 + (i % 14);
    ctx.fillStyle = i % 3 === 0 ? "rgba(28,32,30,0.09)" : "rgba(75,68,62,0.07)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hollow sunken eye sockets (analog horror pitch-black voids with tiny pale pinpricks)
  const drawEye = (ex, ey) => {
    const g = ctx.createRadialGradient(ex, ey, 4, ex, ey, 28);
    g.addColorStop(0, "#040405");
    g.addColorStop(0.55, "#111013");
    g.addColorStop(1, "rgba(18,16,18,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 24, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    // Unblinking pinprick pupil
    ctx.fillStyle = "#eef5eb";
    ctx.beginPath();
    ctx.arc(ex, ey, 2.3, 0, Math.PI * 2);
    ctx.fill();
    // Dark crimson-black weeping tear streaks down the cheeks
    ctx.strokeStyle = "rgba(45, 6, 8, 0.78)";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(ex - 4, ey + 16);
    ctx.quadraticCurveTo(ex - 7, ey + 55, ex - 2, ey + 108);
    ctx.stroke();
    ctx.strokeStyle = "rgba(16, 4, 5, 0.62)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ex + 5, ey + 18);
    ctx.quadraticCurveTo(ex + 9, ey + 48, ex + 4, ey + 86);
    ctx.stroke();
  };
  drawEye(88, 102);
  drawEye(168, 102);

  // Gaunt nasal cavity shadow
  ctx.fillStyle = "rgba(20,18,20,0.65)";
  ctx.beginPath();
  ctx.ellipse(128, 134, 6, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wide stretched Cheshire scar mouth line + pale jagged teeth
  ctx.strokeStyle = "#180406";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(46, 158);
  ctx.quadraticCurveTo(128, 212, 210, 158);
  ctx.stroke();

  ctx.fillStyle = "#e6e2d3";
  for (let t = 0; t < 11; t++) {
    const u = t / 10;
    const tx = 58 + u * 140;
    const ty = 166 + Math.sin(u * Math.PI) * 20;
    ctx.fillRect(tx - 3, ty - 5, 5, 11);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.needsUpdate = true;
  KK._plakuchiyFaceTex = tex;
  return tex;
};

KK.buildPlakuchiyMesh = function() {
  const root = new THREE.Group();
  root.name = "ANOMALY_09_Plakuchiy";

  const faceTex = KK._createPlakuchiyFaceTexture();
  const matSkin = new THREE.MeshStandardMaterial({ color: 0xadb2a8, roughness: 0.78, metalness: 0.06 });
  const matDarkSkin = new THREE.MeshStandardMaterial({ color: 0x5c605a, roughness: 0.88, metalness: 0.08 });
  const matShroud = new THREE.MeshLambertMaterial({ color: 0x1c1e1d, side: THREE.DoubleSide });
  const matFace = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.65, metalness: 0.05 });
  const matMaw = new THREE.MeshBasicMaterial({ color: 0x1a0305 });
  const matBone = new THREE.MeshStandardMaterial({ color: 0xd8d3c4, roughness: 0.42, metalness: 0.14 });
  const matGleamingBone = new THREE.MeshStandardMaterial({
    color: 0xf6f3e8, emissive: 0xffe4b5, emissiveIntensity: 0.55, roughness: 0.22, metalness: 0.18
  });

  // 3.5m tall gaunt towering horror rig
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 1.55, 0);
  root.add(pelvis);

  const spinePivot = new THREE.Group();
  pelvis.add(spinePivot);

  // Emaciated elongated ribcage & torso (ONLY shadow caster on entire boss!)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 1.12, 9), matSkin);
  torso.position.set(0, 0.58, 0);
  torso.scale.set(1.18, 1.0, 0.72);
  torso.castShadow = true;
  spinePivot.add(torso);

  // Protruding rib ridges & tattered dark ash shroud
  for (let r = 0; r < 4; r++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.21 - r * 0.012, 0.022, 5, 10, Math.PI * 1.4), matDarkSkin);
    rib.position.set(0, 0.42 + r * 0.16, 0.02);
    rib.rotation.set(Math.PI / 2, 0, -Math.PI * 0.2);
    spinePivot.add(rib);
  }
  const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.42, 1.25, 8, 1, true), matShroud);
  shroud.position.set(0, 0.12, -0.02);
  spinePivot.add(shroud);

  // Neck & Head with Analog-Horror Face + Unhinging Jaw Pivot!
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.22, 0.06);
  spinePivot.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.24, 7), matSkin);
  neck.position.set(0, -0.05, 0);
  headPivot.add(neck);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), matFace);
  cranium.scale.set(0.86, 1.18, 0.94);
  cranium.position.set(0, 0.18, 0.02);
  cranium.rotation.y = -Math.PI / 2; // Align canvas face forward (+Z)
  headPivot.add(cranium);

  // Unhinging Lower Jaw + Glowing-Dark Open Maw Weakspot!
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, 0.06, 0.08);
  headPivot.add(jawPivot);
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.20), matSkin);
  jaw.position.set(0, -0.08, 0.08);
  jawPivot.add(jaw);
  const mawCore = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), matMaw);
  mawCore.position.set(0, 0.02, 0.10);
  mawCore.scale.set(0.95, 1.25, 0.85);
  jawPivot.add(mawCore);

  // Articulated Long Arms + 5 Individually Curled Gleaming-Bone Countdown Fingers on Right Hand!
  const rightFingers = [];
  const buildArm = (side) => {
    // side: -1 = Left, +1 = Right (Countdown Hand!)
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.34, 1.06, 0.02);
    spinePivot.add(shoulder);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.052, 0.78, 7), matSkin);
    upper.position.set(0, -0.38, 0);
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.76, 0);
    shoulder.add(elbow);

    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.038, 0.84, 7), matSkin);
    fore.position.set(0, -0.42, 0);
    elbow.add(fore);

    const hand = new THREE.Group();
    hand.position.set(0, -0.84, 0);
    elbow.add(hand);

    const fMat = side === 1 ? matGleamingBone : matBone;
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.045), fMat);
    palm.position.set(0, -0.07, 0);
    hand.add(palm);

    // 5 elongated skeletal fingers (right hand fingers curl shut 5 -> 4 -> 3 -> 2 -> 1 -> 0!)
    const fOffsets = [
      { x: -0.052, y: -0.10, len: 0.15, rz: 0.45 },  // Thumb
      { x: -0.038, y: -0.14, len: 0.23, rz: 0.12 },  // Index
      { x: -0.010, y: -0.14, len: 0.26, rz: 0.02 },  // Middle
      { x:  0.018, y: -0.14, len: 0.24, rz: -0.08 }, // Ring
      { x:  0.044, y: -0.13, len: 0.19, rz: -0.18 }  // Pinky
    ];
    for (let fi = 0; fi < fOffsets.length; fi++) {
      const fo = fOffsets[fi];
      const fPiv = new THREE.Group();
      fPiv.position.set(fo.x * side, fo.y, 0.01);
      fPiv.rotation.z = fo.rz * side;
      const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.008, fo.len, 6), fMat);
      seg1.position.set(0, -fo.len * 0.5, 0);
      fPiv.add(seg1);
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.06, 5), fMat);
      claw.position.set(0, -fo.len - 0.03, 0);
      claw.rotation.x = Math.PI;
      fPiv.add(claw);
      hand.add(fPiv);
      if (side === 1) rightFingers.push(fPiv);
    }

    return { shoulder, elbow, hand };
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // Articulated Gaunt Stalking Legs
  const buildLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.16, 0, 0);
    pelvis.add(hip);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.062, 0.80, 7), matDarkSkin);
    thigh.position.set(0, -0.40, 0);
    hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.set(0, -0.80, 0);
    hip.add(knee);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.042, 0.78, 7), matSkin);
    shin.position.set(0, -0.39, 0);
    knee.add(shin);
    return { hip, knee };
  };
  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // Scale slightly towering (1.28x => ~3.6m tall — terrifying beside a car or inside a service bay!)
  root.scale.setScalar(1.28);

  return {
    root, pelvis, spinePivot, headPivot, jawPivot, mawCore,
    armL, armR, legL, legR, rightFingers, matGleamingBone
  };
};
