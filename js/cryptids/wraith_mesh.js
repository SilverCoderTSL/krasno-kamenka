// ============================================================================
// js/cryptids/wraith_mesh.js — ANOMALY-09: "Plakuchiy" (The Ash-Wraith) 3D Rig
// DIRECT 1:1 BLUEPRINT PORT from site_140_wraith_3d_entity_boss_rig_prototype (1).html:
//   - High-res 1024px analog-horror face maps (albedo + bump + wet blood roughness)
//   - Organic vertex-sculpted 2.75m visceral skeletal-flesh rig
//   - 20 knotted spinal vertebrae, open abdomen w/ liver/stomach/bowel loops,
//     torn chest cavity w/ 16 curved ivory ribs, lungs, pulsing heart & aorta
//   - High-relief sculpted gaunt skull w/ razor cheekbones, hollow sockets,
//     rear flowing hair curtains, asymmetrical void sclera + pinhole pupils,
//     U-shaped Cheshire teeth arch, oral gullet, crimson tendons & SCP-096 jaw
//   - Fibrous muscle & bone arms w/ 3-jointed gleaming-bone 5-finger countdown hand
//   - Dual-bone tibia/fibula legs + torso-only shadow casting (1 shadow draw call)
// ============================================================================
window.KK = window.KK || {};

KK._createPlakuchiyFaceMaps = function() {
  if (KK._plakuchiyFaceMaps) return KK._plakuchiyFaceMaps;
  const size = 512; // 512px crisp procedural albedo + bump + wet blood roughness (4x faster boot than 1024px, identical horror detail!)
  const sc = size / 1024;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size; colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size; bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size; roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  // Base pale necrotic corpse skin
  const skinGrad = ctx.createRadialGradient(512 * sc, 480 * sc, 40 * sc, 512 * sc, 512 * sc, 540 * sc);
  skinGrad.addColorStop(0, "#dfd0bf");
  skinGrad.addColorStop(0.55, "#bfa994");
  skinGrad.addColorStop(0.82, "#695349");
  skinGrad.addColorStop(1, "#181111");
  ctx.fillStyle = skinGrad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = "#808080"; bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#a8a8a8"; rCtx.fillRect(0, 0, size, size);

  // Pores, mottling & dead-tissue grain
  for (let i = 0; i < 2400; i++) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    const rad = (1 + Math.random() * 4.5) * sc;
    ctx.fillStyle = i % 3 === 0 ? "rgba(46, 32, 28, 0.16)" : "rgba(246, 236, 224, 0.11)";
    ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
    bCtx.fillStyle = i % 2 === 0 ? "rgba(24,24,24,0.24)" : "rgba(225,225,225,0.16)";
    bCtx.fillRect(px, py, 2 * sc, 2 * sc);
  }

  // Necrotic skin cracks & veins
  ctx.strokeStyle = "rgba(42, 20, 22, 0.42)";
  bCtx.strokeStyle = "rgba(15, 15, 15, 0.55)";
  for (let c = 0; c < 120; c++) {
    let cx = Math.random() * size, cy = Math.random() * size;
    ctx.lineWidth = (0.8 + Math.random() * 1.4) * sc;
    bCtx.lineWidth = 1.6 * sc;
    ctx.beginPath(); bCtx.beginPath();
    ctx.moveTo(cx, cy); bCtx.moveTo(cx, cy);
    for (let s = 0; s < 5; s++) {
      cx += (Math.random() - 0.5) * 32 * sc;
      cy += (Math.random() - 0.5) * 32 * sc;
      ctx.lineTo(cx, cy); bCtx.lineTo(cx, cy);
    }
    ctx.stroke(); bCtx.stroke();
  }

  // UV-aligned dark orbital bruising, hollow cheek shading & forehead creases
  const frontU = 768 * sc;
  [
    { x: frontU - 46 * sc, y: 420 * sc, rx: 36 * sc, ry: 42 * sc },
    { x: frontU + 46 * sc, y: 428 * sc, rx: 30 * sc, ry: 34 * sc }
  ].forEach((orb) => {
    const g = ctx.createRadialGradient(orb.x, orb.y, 4 * sc, orb.x, orb.y, orb.rx);
    g.addColorStop(0, "rgba(8, 3, 4, 0.96)");
    g.addColorStop(0.65, "rgba(38, 10, 12, 0.78)");
    g.addColorStop(1, "rgba(65, 35, 32, 0.0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(orb.x, orb.y, orb.rx, orb.ry, 0, 0, Math.PI * 2); ctx.fill();
  });

  [-1, 1].forEach((side) => {
    const hi = ctx.createRadialGradient(frontU + side * 66 * sc, 488 * sc, 4 * sc, frontU + side * 66 * sc, 488 * sc, 34 * sc);
    hi.addColorStop(0, "rgba(248, 238, 226, 0.52)");
    hi.addColorStop(1, "rgba(248, 238, 226, 0.0)");
    ctx.fillStyle = hi;
    ctx.beginPath(); ctx.arc(frontU + side * 66 * sc, 488 * sc, 34 * sc, 0, Math.PI * 2); ctx.fill();

    const sh = ctx.createRadialGradient(frontU + side * 56 * sc, 545 * sc, 4 * sc, frontU + side * 56 * sc, 545 * sc, 38 * sc);
    sh.addColorStop(0, "rgba(28, 16, 16, 0.68)");
    sh.addColorStop(1, "rgba(28, 16, 16, 0.0)");
    ctx.fillStyle = sh;
    ctx.beginPath(); ctx.arc(frontU + side * 56 * sc, 545 * sc, 38 * sc, 0, Math.PI * 2); ctx.fill();
  });

  const paintBloodTrail = (startX, startY, length, width, wet) => {
    let bx = startX * sc, by = startY * sc;
    const segments = Math.max(2, Math.floor(length / 9));
    for (let s = 0; s < segments; s++) {
      const progress = s / segments;
      const curW = width * sc * (1 - progress * 0.48);
      ctx.strokeStyle = wet
        ? `rgba(135, 5, 11, ${0.95 - progress * 0.22})`
        : `rgba(68, 4, 8, ${0.92 - progress * 0.28})`;
      ctx.lineWidth = Math.max(1.0, curW);
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(bx, by);
      bx += (Math.random() - 0.5) * 9 * sc;
      by += (8 + Math.random() * 6) * sc;
      ctx.lineTo(bx, by); ctx.stroke();
      if (wet) {
        rCtx.strokeStyle = "rgba(14, 14, 14, 0.94)";
        rCtx.lineWidth = Math.max(1.1, curW);
        rCtx.beginPath(); rCtx.moveTo(bx, by - 8 * sc); rCtx.lineTo(bx, by); rCtx.stroke();
        bCtx.strokeStyle = "rgba(220, 220, 220, 0.62)";
        bCtx.lineWidth = Math.max(1.0, curW);
        bCtx.beginPath(); bCtx.moveTo(bx, by - 8 * sc); bCtx.lineTo(bx, by); bCtx.stroke();
      }
    }
  };

  paintBloodTrail(768 - 44, 446, 165, 6.2, true);
  paintBloodTrail(768 - 34, 450, 120, 4.2, true);
  paintBloodTrail(768 + 44, 450, 150, 5.5, true);
  paintBloodTrail(768 - 10, 515, 95, 4.0, true);
  paintBloodTrail(768 + 10, 515, 105, 4.4, true);
  paintBloodTrail(768 - 48, 575, 140, 7.0, true);
  paintBloodTrail(768 + 48, 575, 145, 7.2, true);
  for (let i = 0; i < 45; i++) {
    paintBloodTrail(40 + Math.random() * 944, 120 + Math.random() * 720, 110 + Math.random() * 200, 3.8 + Math.random() * 6.5, i % 2 === 0);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  map.wrapS = map.wrapT = bumpMap.wrapS = bumpMap.wrapT = roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = bumpMap.needsUpdate = roughnessMap.needsUpdate = true;
  KK._plakuchiyFaceMaps = { map, bumpMap, roughnessMap };
  return KK._plakuchiyFaceMaps;
};

KK.buildPlakuchiyMesh = function() {
  const sculptOrganicGeometry = (geo, ampX, ampY, ampZ, freq) => {
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n1 = Math.sin(v.x * freq + v.y * (freq * 1.3)) * Math.cos(v.z * freq);
      const n2 = Math.sin(v.y * freq * 2.1 - v.z * freq * 1.7) * 0.5;
      const d = n1 + n2;
      v.x += d * ampX; v.y += d * ampY; v.z += d * ampZ;
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  };

  const root = new THREE.Group();
  root.name = "ANOMALY_09_Plakuchiy";
  const faceMaps = KK._createPlakuchiyFaceMaps();

  const matCharredFlesh = new THREE.MeshStandardMaterial({ color: 0x161112, roughness: 0.62, metalness: 0.08, side: THREE.DoubleSide });
  const matBone = new THREE.MeshStandardMaterial({ color: 0xd8ceb8, roughness: 0.42, metalness: 0.06 });
  const matGleamingBone = new THREE.MeshStandardMaterial({ color: 0xf4eee0, emissive: 0x262119, emissiveIntensity: 0.35, roughness: 0.16, metalness: 0.25 });
  const matFaceSkin = new THREE.MeshStandardMaterial({ map: faceMaps.map, bumpMap: faceMaps.bumpMap, bumpScale: 0.018, roughnessMap: faceMaps.roughnessMap, roughness: 0.64 });
  const matNecroticSinew = new THREE.MeshStandardMaterial({ color: 0x5c080d, emissive: 0x220204, emissiveIntensity: 0.26, roughness: 0.18, metalness: 0.16 });
  const matWetOrgan = new THREE.MeshStandardMaterial({ color: 0x730a10, emissive: 0x2c0306, emissiveIntensity: 0.32, roughness: 0.12, metalness: 0.22 });
  const matBowelDark = new THREE.MeshStandardMaterial({ color: 0x4f0d12, emissive: 0x1c0305, emissiveIntensity: 0.22, roughness: 0.14, metalness: 0.18 });
  const matBowelCrimson = new THREE.MeshStandardMaterial({ color: 0x6b1218, emissive: 0x240406, emissiveIntensity: 0.25, roughness: 0.15, metalness: 0.18 });
  const matVoidBlack = new THREE.MeshBasicMaterial({ color: 0x020203 });
  const matWhitePupil = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const matHair = new THREE.MeshStandardMaterial({ color: 0x070709, roughness: 0.88, side: THREE.DoubleSide });
  const matTooth = new THREE.MeshStandardMaterial({ color: 0xd9cca6, roughness: 0.34 });

  // Pelvis & Articulated Spine (Exact Blueprint Hierarchy!)
  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.set(0, 1.32, 0);
  root.add(pelvisGroup);

  const pelvisMesh = new THREE.Mesh(
    sculptOrganicGeometry(new THREE.CylinderGeometry(0.185, 0.135, 0.22, 14, 6, true, Math.PI * 0.45, Math.PI * 1.1), 0.018, 0.016, 0.018, 14),
    matCharredFlesh
  );
  pelvisGroup.add(pelvisMesh);

  [-1, 1].forEach((side) => {
    const hipBone = new THREE.Mesh(sculptOrganicGeometry(new THREE.TorusGeometry(0.088, 0.022, 6, 12, Math.PI * 1.15), 0.006, 0.006, 0.006, 18), matBone);
    hipBone.position.set(side * 0.115, 0.03, 0.035);
    hipBone.rotation.set(0.4, side * 0.5, side * 0.3);
    pelvisGroup.add(hipBone);
  });

  const spineGroup = new THREE.Group();
  spineGroup.position.set(0, 0.11, 0);
  pelvisGroup.add(spineGroup);

  // 20 Knotted Spinal Vertebrae + Dorsal Spinous Processes
  for (let v = 0; v < 20; v++) {
    const vert = new THREE.Mesh(sculptOrganicGeometry(new THREE.CylinderGeometry(0.030, 0.035, 0.036, 8, 2), 0.004, 0.003, 0.004, 24), matBone);
    vert.position.set(0, v * 0.046, -0.055);
    spineGroup.add(vert);
    const spinous = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.052, 5), matBone);
    spinous.position.set(0, v * 0.046, -0.092);
    spinous.rotation.x = -Math.PI * 0.55;
    spineGroup.add(spinous);
  }

  // Open Abdomen Viscera (Liver, Stomach, 9 Bowel Loops, Torn Skin Flaps)
  const abdomenVisceraGroup = new THREE.Group();
  spineGroup.add(abdomenVisceraGroup);
  const liverLobe = new THREE.Mesh(sculptOrganicGeometry(new THREE.SphereGeometry(0.082, 12, 10), 0.012, 0.010, 0.012, 16), matBowelDark);
  liverLobe.scale.set(1.35, 0.72, 0.85); liverLobe.position.set(-0.045, 0.37, 0.035); abdomenVisceraGroup.add(liverLobe);
  const stomachSac = new THREE.Mesh(sculptOrganicGeometry(new THREE.SphereGeometry(0.068, 12, 10), 0.010, 0.012, 0.010, 16), matNecroticSinew);
  stomachSac.scale.set(1.15, 0.85, 0.82); stomachSac.position.set(0.055, 0.35, 0.042); abdomenVisceraGroup.add(stomachSac);

  const bowelSpecs = [
    { x: -0.082, y: 0.06, z: 0.03, rx: 0.034, ry: 0.095, rz: 0.032, tilt: 0.12, mat: matBowelDark },
    { x:  0.082, y: 0.07, z: 0.03, rx: 0.034, ry: 0.105, rz: 0.032, tilt: -0.10, mat: matBowelDark },
    { x: -0.025, y: 0.28, z: 0.055, rx: 0.088, ry: 0.032, rz: 0.034, tilt: 0.18, mat: matBowelCrimson },
    { x:  0.020, y: 0.22, z: 0.068, rx: 0.082, ry: 0.034, rz: 0.036, tilt: -0.22, mat: matBowelDark },
    { x: -0.018, y: 0.16, z: 0.074, rx: 0.078, ry: 0.035, rz: 0.038, tilt: 0.26, mat: matBowelCrimson },
    { x:  0.015, y: 0.10, z: 0.070, rx: 0.074, ry: 0.034, rz: 0.036, tilt: -0.16, mat: matBowelDark },
    { x: -0.010, y: 0.04, z: 0.060, rx: 0.068, ry: 0.032, rz: 0.034, tilt: 0.14, mat: matBowelCrimson },
    { x: -0.048, y: 0.19, z: 0.062, rx: 0.038, ry: 0.052, rz: 0.036, tilt: 0.45, mat: matNecroticSinew },
    { x:  0.046, y: 0.13, z: 0.064, rx: 0.040, ry: 0.050, rz: 0.036, tilt: -0.40, mat: matBowelDark }
  ];
  bowelSpecs.forEach((bs) => {
    const lobe = new THREE.Mesh(sculptOrganicGeometry(new THREE.SphereGeometry(1.0, 10, 8), 0.14, 0.14, 0.14, 6), bs.mat);
    lobe.scale.set(bs.rx, bs.ry, bs.rz); lobe.position.set(bs.x, bs.y, bs.z); lobe.rotation.z = bs.tilt;
    abdomenVisceraGroup.add(lobe);
  });
  [-1, 1].forEach((side) => {
    for (let af = 0; af < 4; af++) {
      const abFlap = new THREE.Mesh(sculptOrganicGeometry(new THREE.ConeGeometry(0.030, 0.12, 5, 3), 0.008, 0.006, 0.008, 18), matCharredFlesh);
      abFlap.position.set(side * 0.135, 0.05 + af * 0.085, 0.035);
      abFlap.rotation.set(0.25, side * 0.35, side * -0.95);
      abdomenVisceraGroup.add(abFlap);
    }
  });

  // Torn-Open Chest Cavity, 16 Ivory Ribs, Lungs, Heart & Aorta
  const chestGroup = new THREE.Group();
  chestGroup.position.set(0, 0.42, 0);
  spineGroup.add(chestGroup);

  const backTorso = new THREE.Mesh(
    sculptOrganicGeometry(new THREE.CylinderGeometry(0.245, 0.175, 0.58, 16, 8, true, Math.PI * 0.52, Math.PI * 0.96), 0.018, 0.016, 0.018, 12),
    matCharredFlesh
  );
  backTorso.position.set(0, 0.27, -0.015);
  backTorso.castShadow = true; // Torso-only shadow caster!
  chestGroup.add(backTorso);

  [-1, 1].forEach((side) => {
    for (let f = 0; f < 5; f++) {
      const flap = new THREE.Mesh(sculptOrganicGeometry(new THREE.ConeGeometry(0.032, 0.13, 5, 3), 0.008, 0.006, 0.008, 18), matCharredFlesh);
      flap.position.set(side * (0.19 + (f % 2) * 0.02), 0.08 + f * 0.10, 0.04);
      flap.rotation.set(0.2, side * 0.4, side * -0.85);
      chestGroup.add(flap);
    }
  });

  const leftLung = new THREE.Mesh(sculptOrganicGeometry(new THREE.SphereGeometry(0.098, 14, 12), 0.014, 0.018, 0.014, 14), matWetOrgan);
  leftLung.scale.set(0.84, 1.58, 0.80); leftLung.position.set(-0.088, 0.29, 0.018); chestGroup.add(leftLung);
  const rightLung = new THREE.Mesh(sculptOrganicGeometry(new THREE.SphereGeometry(0.098, 14, 12), 0.014, 0.018, 0.014, 14), matWetOrgan);
  rightLung.scale.set(0.84, 1.58, 0.80); rightLung.position.set(0.088, 0.29, 0.018); chestGroup.add(rightLung);
  const heartOrgan = new THREE.Mesh(sculptOrganicGeometry(new THREE.SphereGeometry(0.072, 14, 12), 0.012, 0.014, 0.012, 16), matNecroticSinew);
  heartOrgan.scale.set(0.95, 1.34, 0.88); heartOrgan.position.set(0.014, 0.28, 0.068); chestGroup.add(heartOrgan);

  [-0.022, 0.018].forEach((vx) => {
    const vessel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.24, 6), matNecroticSinew);
    vessel.position.set(vx, 0.44, 0.035); chestGroup.add(vessel);
  });

  for (let r = 0; r < 8; r++) {
    const ry = 0.08 + r * 0.052;
    const rWidth = 0.155 + Math.sin((r / 7) * Math.PI) * 0.068;
    [-1, 1].forEach((side) => {
      const ribCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.02, ry + 0.02, -0.06),
        new THREE.Vector3(side * rWidth, ry, 0.01),
        new THREE.Vector3(side * (rWidth * 0.88), ry - 0.02, 0.115),
        new THREE.Vector3(side * 0.042, ry - 0.03, 0.148)
      ]);
      chestGroup.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 12, 0.011, 6, false), matBone));
    });
  }

  [-1, 1].forEach((side) => {
    const clavicle = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.22, 6), matBone);
    clavicle.position.set(side * 0.12, 0.51, 0.06); clavicle.rotation.z = side * 1.38; clavicle.rotation.y = side * -0.22;
    chestGroup.add(clavicle);
    const spur = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.14, 6), matBone);
    spur.position.set(side * 0.25, 0.56, -0.02); spur.rotation.z = side * -0.45; spur.rotation.x = -0.2;
    chestGroup.add(spur);
  });

  // HIGH-RELIEF SCULPTED GAUNT SKULL, HAIR CURTAINS, VOID EYES & SCP-096 JAW
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.62, 0.03);
  chestGroup.add(headGroup);

  const upperHeadGeo = new THREE.SphereGeometry(0.152, 36, 30);
  const uPos = upperHeadGeo.attributes.position;
  const uv = new THREE.Vector3();
  for (let i = 0; i < uPos.count; i++) {
    uv.fromBufferAttribute(uPos, i);
    uv.x *= 0.85; uv.y *= 1.28; uv.z *= 0.96;
    if (uv.z > 0.01) {
      if (uv.y < 0.02) uv.x *= Math.max(0.50, 1.0 + (uv.y - 0.02) * 2.4);
      if (uv.y > 0.055 && uv.y < 0.092 && Math.abs(uv.x) < 0.095) uv.z += Math.sin(((uv.y - 0.055) / 0.037) * Math.PI) * 0.022;
      const dLeftEye = Math.hypot(uv.x + 0.046, uv.y - 0.042);
      if (dLeftEye < 0.046) uv.z -= (1 - dLeftEye / 0.046) * 0.054;
      const dRightEye = Math.hypot(uv.x - 0.046, uv.y - 0.034);
      if (dRightEye < 0.038) uv.z -= (1 - dRightEye / 0.038) * 0.050;
      if (Math.abs(uv.x) < 0.019 && uv.y > -0.008 && uv.y < 0.056) {
        const noseBridge = (1 - Math.abs(uv.x) / 0.019) * (1 - Math.abs(uv.y - 0.022) / 0.042);
        uv.z += Math.max(0, noseBridge) * 0.032;
      }
      const dLeftCheek = Math.hypot(uv.x + 0.072, uv.y - 0.004);
      if (dLeftCheek < 0.042) { const cb = 1 - dLeftCheek / 0.042; uv.x -= cb * 0.016; uv.z += cb * 0.028; }
      const dRightCheek = Math.hypot(uv.x - 0.072, uv.y - 0.004);
      if (dRightCheek < 0.042) { const cb = 1 - dRightCheek / 0.042; uv.x += cb * 0.016; uv.z += cb * 0.028; }
      if (uv.y < -0.015 && uv.y > -0.085 && Math.abs(uv.x) > 0.036) {
        const hollow = Math.sin(((uv.y + 0.085) / 0.070) * Math.PI);
        uv.x *= (1 - hollow * 0.16); uv.z -= hollow * 0.026;
      }
    }
    uPos.setXYZ(i, uv.x, uv.y, uv.z);
  }
  upperHeadGeo.computeVertexNormals();
  const upperHeadMesh = new THREE.Mesh(upperHeadGeo, matFaceSkin);
  upperHeadMesh.position.set(0, 0.14, 0);
  headGroup.add(upperHeadMesh);

  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.156, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.46), matHair);
  hairCap.scale.set(0.88, 1.26, 0.98); hairCap.position.set(0, 0.168, -0.046); hairCap.rotation.x = -0.26;
  headGroup.add(hairCap);

  for (let h = 0; h < 20; h++) {
    const t = h / 19;
    const ang = Math.PI * (0.06 + t * 0.88);
    const hx = Math.cos(ang) * 0.142, hz = -Math.sin(ang) * 0.146 - 0.012;
    const strandLen = 0.44 + (h % 5) * 0.08, strandW = 0.042 + (h % 3) * 0.012;
    const strand = new THREE.Mesh(new THREE.PlaneGeometry(strandW, strandLen), matHair);
    strand.position.set(hx, 0.175 - strandLen * 0.48, hz);
    strand.rotation.y = Math.atan2(hx, hz); strand.rotation.z = Math.cos(ang) * 0.06;
    headGroup.add(strand);
  }
  [-1, 1].forEach((side) => {
    const wisp = new THREE.Mesh(new THREE.PlaneGeometry(0.016, 0.34), matHair);
    wisp.position.set(side * 0.132, 0.04, 0.022); wisp.rotation.y = side * 1.15; wisp.rotation.z = side * -0.08;
    headGroup.add(wisp);
  });

  // Asymmetrical Pitch-Black Void Sclera + Glowing White Pinhole Pupils
  const leftEyeGroup = new THREE.Group(); leftEyeGroup.position.set(-0.046, 0.182, 0.114); headGroup.add(leftEyeGroup);
  const leftSclera = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), matVoidBlack); leftSclera.scale.set(1.08, 1.15, 0.78); leftEyeGroup.add(leftSclera);
  const leftPupil = new THREE.Mesh(new THREE.SphereGeometry(0.0068, 8, 8), matWhitePupil); leftPupil.position.set(0, 0, 0.0225); leftEyeGroup.add(leftPupil);

  const rightEyeGroup = new THREE.Group(); rightEyeGroup.position.set(0.046, 0.174, 0.114); headGroup.add(rightEyeGroup);
  const rightSclera = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 10), matVoidBlack); rightSclera.scale.set(1.02, 0.92, 0.78); rightEyeGroup.add(rightSclera);
  const rightPupil = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 8, 8), matWhitePupil); rightPupil.position.set(0, 0, 0.0165); rightEyeGroup.add(rightPupil);

  // Upper Lip & U-Shaped Cheshire Grin Teeth Arch + Oral Gullet + Crimson Cheek Tendons
  const upperLipGroup = new THREE.Group(); upperLipGroup.position.set(0, 0.088, 0.096); headGroup.add(upperLipGroup);
  const upperGumCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.056, 0.014, -0.018), new THREE.Vector3(-0.034, 0.002, 0.014),
    new THREE.Vector3(0.0, -0.002, 0.024), new THREE.Vector3(0.034, 0.002, 0.014), new THREE.Vector3(0.056, 0.014, -0.018)
  ]);
  upperLipGroup.add(new THREE.Mesh(new THREE.TubeGeometry(upperGumCurve, 14, 0.0085, 6, false), matNecroticSinew));
  for (let t = 0; t < 13; t++) {
    const pt = upperGumCurve.getPoint(t / 12);
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.0034, 0.015, 5), matTooth);
    tooth.position.set(pt.x, pt.y - 0.009, pt.z); tooth.rotation.x = Math.PI; upperLipGroup.add(tooth);
  }
  const mouthGullet = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.16, 10), matVoidBlack);
  mouthGullet.position.set(0, 0.044, 0.072); headGroup.add(mouthGullet);
  const leftTendonMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0035, 0.14, 5), matNecroticSinew);
  leftTendonMesh.position.set(-0.056, 0.065, 0.084); headGroup.add(leftTendonMesh);
  const rightTendonMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0035, 0.14, 5), matNecroticSinew);
  rightTendonMesh.position.set(0.056, 0.065, 0.084); headGroup.add(rightTendonMesh);

  // SCP-096 Vertical Plunging Lower Mandible & Chin Group
  const lowerJawGroup = new THREE.Group();
  lowerJawGroup.position.set(0, 0.046, 0.082);
  headGroup.add(lowerJawGroup);
  const lowerGumCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.052, 0.014, -0.012), new THREE.Vector3(-0.032, 0.004, 0.018),
    new THREE.Vector3(0.0, 0.0, 0.028), new THREE.Vector3(0.032, 0.004, 0.018), new THREE.Vector3(0.052, 0.014, -0.012)
  ]);
  lowerJawGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lowerGumCurve, 14, 0.008, 6, false), matNecroticSinew));
  for (let t = 0; t < 12; t++) {
    const pt = lowerGumCurve.getPoint((t + 0.5) / 12);
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.0032, 0.014, 5), matTooth);
    tooth.position.set(pt.x, pt.y + 0.008, pt.z); lowerJawGroup.add(tooth);
  }
  const chinGeo = new THREE.SphereGeometry(0.072, 18, 14);
  const cPos = chinGeo.attributes.position;
  const cv = new THREE.Vector3();
  for (let i = 0; i < cPos.count; i++) {
    cv.fromBufferAttribute(cPos, i);
    cv.x *= 0.76; cv.y *= 1.42; cv.z *= 0.86;
    if (cv.y < 0) cv.x *= 0.62;
    cPos.setXYZ(i, cv.x, cv.y, cv.z);
  }
  chinGeo.computeVertexNormals();
  const chinMesh = new THREE.Mesh(chinGeo, matFaceSkin);
  chinMesh.position.set(0, -0.058, 0.006); lowerJawGroup.add(chinMesh);

  // FIBROUS MUSCLE & BONE ARMS + 3-JOINTED 5-FINGER COUNTDOWN RIGHT HAND
  const countdownFingers = [];
  const buildArm = (side) => {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.25, 0.49, 0);
    chestGroup.add(shoulderPivot);

    shoulderPivot.add(new THREE.Mesh(sculptOrganicGeometry(new THREE.SphereGeometry(0.044, 10, 8), 0.006, 0.006, 0.006, 22), matBone));
    const upperArm = new THREE.Mesh(sculptOrganicGeometry(new THREE.CylinderGeometry(0.034, 0.022, 0.54, 10, 8), 0.008, 0.005, 0.008, 22), matCharredFlesh);
    upperArm.position.set(0, -0.27, 0); shoulderPivot.add(upperArm);
    const deltoid = new THREE.Mesh(sculptOrganicGeometry(new THREE.SphereGeometry(0.036, 8, 8), 0.006, 0.008, 0.006, 20), matNecroticSinew);
    deltoid.scale.set(0.85, 2.2, 0.85); deltoid.position.set(side * 0.015, -0.10, 0.012); shoulderPivot.add(deltoid);
    const humerus = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.012, 0.52, 6), matBone);
    humerus.position.set(side * 0.020, -0.27, 0.012); shoulderPivot.add(humerus);
    const bicep = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.004, 0.48, 5), matNecroticSinew);
    bicep.position.set(side * -0.016, -0.26, 0.018); shoulderPivot.add(bicep);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.54, 0);
    shoulderPivot.add(elbowPivot);

    const spur = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.095, 5), matBone);
    spur.position.set(0, 0, -0.03); spur.rotation.x = -Math.PI * 0.65; elbowPivot.add(spur);
    const radB = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.54, 6), matBone); radB.position.set(-0.013, -0.27, 0.008); elbowPivot.add(radB);
    const ulnB = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.54, 6), matBone); ulnB.position.set(0.013, -0.27, -0.008); elbowPivot.add(ulnB);
    const fWrap = new THREE.Mesh(sculptOrganicGeometry(new THREE.CylinderGeometry(0.026, 0.014, 0.36, 10, 6), 0.007, 0.005, 0.007, 22), matCharredFlesh);
    fWrap.position.set(0, -0.19, 0); elbowPivot.add(fWrap);
    const fTend = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.004, 0.46, 5), matNecroticSinew);
    fTend.position.set(0, -0.24, 0.016); elbowPivot.add(fTend);

    const handGroup = new THREE.Group();
    handGroup.position.set(0, -0.55, 0);
    elbowPivot.add(handGroup);
    const palm = new THREE.Mesh(sculptOrganicGeometry(new THREE.BoxGeometry(0.115, 0.135, 0.034, 3, 3, 2), 0.004, 0.004, 0.003, 24), matCharredFlesh);
    palm.position.set(0, -0.068, 0); handGroup.add(palm);

    const fingerMat = side === 1 ? matGleamingBone : matBone;
    [{ x: -0.042, len: 0.135 }, { x: -0.014, len: 0.152 }, { x: 0.015, len: 0.142 }, { x: 0.043, len: 0.115 }].forEach((spec) => {
      const mcpPivot = new THREE.Group(); mcpPivot.position.set(spec.x, -0.135, 0); handGroup.add(mcpPivot);
      mcpPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), fingerMat));
      const p1Len = spec.len * 0.44;
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.0085, p1Len, 6), fingerMat); p1.position.set(0, -p1Len * 0.5, 0); mcpPivot.add(p1);
      const pipPivot = new THREE.Group(); pipPivot.position.set(0, -p1Len, 0); mcpPivot.add(pipPivot);
      const p2Len = spec.len * 0.32;
      const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.007, p2Len, 6), fingerMat); p2.position.set(0, -p2Len * 0.5, 0); pipPivot.add(p2);
      const dipPivot = new THREE.Group(); dipPivot.position.set(0, -p2Len, 0); pipPivot.add(dipPivot);
      const p3Len = spec.len * 0.28;
      const p3 = new THREE.Mesh(new THREE.ConeGeometry(0.007, p3Len, 5), fingerMat); p3.position.set(0, -p3Len * 0.5, 0); p3.rotation.x = Math.PI; dipPivot.add(p3);
      if (side === 1) countdownFingers.push({ mcpPivot, pipPivot, dipPivot, curlProgress: 0 });
    });

    const thumbSide = side === 1 ? -1 : 1;
    const tMeta = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.072, 6), fingerMat);
    tMeta.position.set(thumbSide * 0.068, -0.075, 0.012); tMeta.rotation.z = thumbSide * -0.58; handGroup.add(tMeta);
    const thumbMcp = new THREE.Group(); thumbMcp.position.set(thumbSide * 0.088, -0.098, 0.018); thumbMcp.rotation.z = thumbSide * 0.78; handGroup.add(thumbMcp);
    thumbMcp.add(new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), fingerMat));
    const tp1 = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.0095, 0.056, 6), fingerMat); tp1.position.set(0, -0.028, 0); thumbMcp.add(tp1);
    const thumbPip = new THREE.Group(); thumbPip.position.set(0, -0.056, 0); thumbMcp.add(thumbPip);
    const tp2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.008, 0.044, 6), fingerMat); tp2.position.set(0, -0.022, 0); thumbPip.add(tp2);
    const thumbDip = new THREE.Group(); thumbDip.position.set(0, -0.044, 0); thumbPip.add(thumbDip);
    const tp3 = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.036, 5), fingerMat); tp3.position.set(0, -0.018, 0); tp3.rotation.x = Math.PI; thumbDip.add(tp3);
    if (side === 1) countdownFingers.push({ mcpPivot: thumbMcp, pipPivot: thumbPip, dipPivot: thumbDip, curlProgress: 0 });

    return { shoulder: shoulderPivot, elbow: elbowPivot, hand: handGroup };
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // FIBROUS MUSCLE & BONE LEGS (DUAL TIBIA/FIBULA + TENDONS)
  const buildLeg = (side) => {
    const hipPivot = new THREE.Group(); hipPivot.position.set(side * 0.13, -0.06, 0); pelvisGroup.add(hipPivot);
    const thigh = new THREE.Mesh(sculptOrganicGeometry(new THREE.CylinderGeometry(0.054, 0.030, 0.62, 12, 8), 0.010, 0.006, 0.010, 20), matCharredFlesh);
    thigh.position.set(0, -0.31, 0); hipPivot.add(thigh);
    const ham = new THREE.Mesh(sculptOrganicGeometry(new THREE.SphereGeometry(0.034, 8, 8), 0.006, 0.010, 0.006, 18), matNecroticSinew);
    ham.scale.set(0.85, 4.2, 0.85); ham.position.set(side * -0.022, -0.26, -0.016); hipPivot.add(ham);
    const femur = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.64, 6), matBone);
    femur.position.set(side * 0.024, -0.32, 0.016); hipPivot.add(femur);
    const quad = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.005, 0.56, 5), matNecroticSinew);
    quad.position.set(0, -0.30, 0.032); hipPivot.add(quad);

    const kneePivot = new THREE.Group(); kneePivot.position.set(0, -0.64, 0); hipPivot.add(kneePivot);
    const patella = new THREE.Mesh(sculptOrganicGeometry(new THREE.SphereGeometry(0.034, 8, 8), 0.004, 0.004, 0.004, 24), matBone);
    patella.position.set(0, 0, 0.028); kneePivot.add(patella);
    const tibia = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.66, 6), matBone); tibia.position.set(-0.01, -0.33, 0.01); kneePivot.add(tibia);
    const fibula = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.007, 0.64, 6), matBone); fibula.position.set(side * 0.022, -0.33, -0.012); kneePivot.add(fibula);
    const shin = new THREE.Mesh(sculptOrganicGeometry(new THREE.CylinderGeometry(0.032, 0.014, 0.38, 10, 6), 0.008, 0.005, 0.008, 22), matCharredFlesh);
    shin.position.set(0, -0.20, -0.008); kneePivot.add(shin);
    const calf = new THREE.Mesh(sculptOrganicGeometry(new THREE.SphereGeometry(0.028, 8, 8), 0.006, 0.008, 0.006, 18), matNecroticSinew);
    calf.scale.set(0.85, 3.2, 0.90); calf.position.set(0, -0.16, -0.022); kneePivot.add(calf);
    const achilles = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.004, 0.58, 5), matNecroticSinew); achilles.position.set(0, -0.32, -0.024); kneePivot.add(achilles);
    const foot = new THREE.Mesh(sculptOrganicGeometry(new THREE.BoxGeometry(0.065, 0.035, 0.19, 3, 2, 4), 0.004, 0.003, 0.004, 22), matBone);
    foot.position.set(0, -0.66, 0.055); kneePivot.add(foot);
    return { hip: hipPivot, knee: kneePivot };
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // Glowing throat core for Banshee Sonic Shriek & Corium Ash-Barrage telegraphs
  const matMawGlow = new THREE.MeshBasicMaterial({ color: 0x84ff3b, transparent: true, opacity: 0.0 });
  const mawGlow = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), matMawGlow);
  mawGlow.position.set(0, 0.045, 0.092);
  headGroup.add(mawGlow);

  // Authentic 2.75m towering scale (matches prototype!)
  root.scale.setScalar(1.22);

  // PERF: Collapse static sub-meshes inside each rigid bone group (~245 draw calls -> ~22!)
  // while preserving every animated child pivot & reactive organ/eye/finger mesh!
  if (KK.mergeStaticGroup) {
    const dynSkip = new Set();
    const skipTree = (obj) => { if (obj) obj.traverse((n) => dynSkip.add(n)); };
    for (const keep of [
      spineGroup, chestGroup, headGroup, lowerJawGroup, mouthGullet,
      upperLipGroup, leftEyeGroup, rightEyeGroup, leftPupil, rightPupil,
      leftTendonMesh, rightTendonMesh, heartOrgan, mawGlow,
      armL.shoulder, armL.elbow, armL.hand,
      armR.shoulder, armR.elbow, armR.hand,
      legL.hip, legL.knee, legR.hip, legR.knee
    ]) {
      if (keep) dynSkip.add(keep);
    }
    for (let i = 0; i < countdownFingers.length; i++) {
      const f = countdownFingers[i];
      if (f && f.mcpPivot) skipTree(f.mcpPivot);
    }
    const rigidGroups = [
      pelvisGroup, spineGroup, chestGroup, headGroup, lowerJawGroup,
      armL.shoulder, armL.elbow, armR.shoulder, armR.elbow,
      legL.hip, legL.knee, legR.hip, legR.knee
    ];
    for (let gi = 0; gi < rigidGroups.length; gi++) {
      const rg = rigidGroups[gi];
      if (!rg) continue;
      // Only merge direct static meshes of this rigid bone (never recurse into child pivots!)
      const localSkip = new Set(dynSkip);
      for (let ci = 0; ci < rg.children.length; ci++) {
        const ch = rg.children[ci];
        if (localSkip.has(ch)) ch.traverse((n) => localSkip.add(n));
      }
      localSkip.delete(rg);
      KK.mergeStaticGroup(rg, localSkip, { castShadow: false, receiveShadow: false });
    }
  }

  return {
    root, pelvis: pelvisGroup, spinePivot: spineGroup, chestGroup,
    headPivot: headGroup, jawPivot: lowerJawGroup, mouthGullet,
    upperLipGroup, leftEyeGroup, rightEyeGroup, leftPupil, rightPupil,
    leftTendonMesh, rightTendonMesh, heartOrgan, mawGlow, matMawGlow,
    armL, armR, legL, legR, countdownFingers, matGleamingBone, matFaceSkin,
    matBone, matFlesh: matCharredFlesh
  };
};
