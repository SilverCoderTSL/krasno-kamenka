// ============================================================================
// js/vehicles/planes/mi24.js — MIL Mi-24P "HIND-F" SOVIET ASSAULT GUNSHIP
// IRL Details: Tandem stepped double-bubble armored cockpit, anhedral stub
// weapon wings with 4x UB-32 rocket pods + 9M114 Shturm ATGM racks, fixed
// starboard twin-barrel 30mm GSh-30-2K autocannon, chin FLIR/targeting domes,
// twin dorsal turbine intakes + IR exhaust suppressors, 5-blade main rotor,
// tail rotor, retractable tricycle gear & Soviet armored gunship cockpit!
// ============================================================================
window.KK = window.KK || {};
KK.PLANE_BUILDERS = KK.PLANE_BUILDERS || {};

KK.PLANE_BUILDERS.mi24 = function buildMi24Mesh(pm, sp) {
  const root = new THREE.Group();
  const exteriorGroup = new THREE.Group();
  const internalGroup = new THREE.Group();
  internalGroup.visible = false;
  root.add(exteriorGroup);
  root.add(internalGroup);

  const matCamoA  = new THREE.MeshStandardMaterial({ color: 0x46543f, roughness: 0.56, metalness: 0.24 });
  const matCamoB  = new THREE.MeshStandardMaterial({ color: 0x2d3828, roughness: 0.60, metalness: 0.26 });
  const matBelly  = new THREE.MeshStandardMaterial({ color: 0x6c8ca0, roughness: 0.46, metalness: 0.24 }); // Classic Soviet pale-blue belly!
  const matDark   = new THREE.MeshStandardMaterial({ color: 0x181c20, roughness: 0.54, metalness: 0.66 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0xd6e0ec, roughness: 0.20, metalness: 0.88 });
  const matBlade  = new THREE.MeshStandardMaterial({ color: 0x252c32, roughness: 0.45, metalness: 0.42 });
  const matStar   = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const matTipYel = new THREE.MeshBasicMaterial({ color: 0xffd700 });
  const matTire   = new THREE.MeshLambertMaterial({ color: 0x131518 });
  const matGlass  = new THREE.MeshStandardMaterial({
    color: 0x22688f, emissive: 0x051a2a, emissiveIntensity: 0.38,
    roughness: 0.07, metalness: 0.82, transparent: true, opacity: 0.54, side: THREE.DoubleSide
  });
  const matRedL = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const gearGroup = new THREE.Group();
  const navLightsGroup = new THREE.Group();
  exteriorGroup.add(gearGroup);
  exteriorGroup.add(navLightsGroup);

  const fY = 2.05;

  // 1. ARMORED FLYING-TANK FUSELAGE + TANDEM DOUBLE-BUBBLE COCKPIT!
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.95, 2.05, 7.8), matCamoA);
  hull.position.set(0, fY, -0.4);
  exteriorGroup.add(hull);
  const belly = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.42, 7.9), matBelly);
  belly.position.set(0, fY - 0.92, -0.4);
  exteriorGroup.add(belly);

  // Narrow tapered gunship nose
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.38, 3.8), matCamoA);
  nose.position.set(0, fY - 0.18, 5.1);
  exteriorGroup.add(nose);
  const noseTip = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.45, 8), matCamoB);
  noseTip.rotation.x = Math.PI * 0.5;
  noseTip.position.set(0, fY - 0.25, 7.65);
  exteriorGroup.add(noseTip);

  // Iconic Stepped Tandem Double-Bubble Armored Canopies (Gunner Front + Pilot Elevated Behind!)
  const gunnerBubble = new THREE.Mesh(new THREE.SphereGeometry(0.78, 12, 10), matGlass);
  gunnerBubble.scale.set(0.88, 0.82, 1.65);
  gunnerBubble.position.set(0, fY + 0.55, 5.45);
  exteriorGroup.add(gunnerBubble);

  const pilotBubble = new THREE.Mesh(new THREE.SphereGeometry(0.86, 12, 10), matGlass);
  pilotBubble.scale.set(0.92, 0.88, 1.72);
  pilotBubble.position.set(0, fY + 1.05, 3.35);
  exteriorGroup.add(pilotBubble);

  // Chin Raduga-Sh FLIR & Electro-Optical Targeting Domes
  for (const fx of [-0.36, 0.36]) {
    const pod = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), matDark);
    pod.position.set(fx, fY - 0.86, 6.25);
    exteriorGroup.add(pod);
  }

  // Signature Mi-24P Starboard Fixed Twin-Barrel 30mm GSh-30-2K Autocannon!
  const gunBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 1.45), matDark);
  gunBox.position.set(-0.92, fY - 0.35, 5.05);
  exteriorGroup.add(gunBox);
  for (const gy of [-0.08, 0.08]) {
    const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 2.35, 8), matChrome);
    brl.rotation.x = Math.PI * 0.5;
    brl.position.set(-0.92, fY - 0.35 + gy, 6.65);
    exteriorGroup.add(brl);
  }

  // Twin Dorsal TV3-117 Turbine Intakes + Boxy EVU IR Exhaust Suppressors
  const doghouse = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.92, 4.6), matCamoB);
  doghouse.position.set(0, fY + 1.45, 0.2);
  exteriorGroup.add(doghouse);
  for (const sx of [-0.46, 0.46]) {
    const intk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.72, 10), matDark);
    intk.rotation.x = Math.PI * 0.5;
    intk.position.set(sx, fY + 1.48, 2.65);
    exteriorGroup.add(intk);
    const irSup = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.95), matDark);
    irSup.position.set(sx * 2.15, fY + 1.38, -0.5);
    exteriorGroup.add(irSup);
  }

  // 2. ICONIC ANHEDRAL STUB WEAPON WINGS + 4x UB-32 ROCKET PODS + 9M114 SHTURM ATGM RACKS!
  const wingMeshesL = [], wingMeshesR = [];
  for (const sx of [-1, 1]) {
    const wGrp = new THREE.Group();
    const wing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 1.65), matCamoA);
    wing.position.set(sx * 2.45, fY + 0.25, 0.45);
    wing.rotation.z = -sx * 0.24; // Signature sharp Hind anhedral droop!
    wGrp.add(wing);

    // 2x UB-32 57mm Rocket Pods under each wing
    for (const px of [1.85, 2.95]) {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.75, 10), matCamoB);
      pod.rotation.x = Math.PI * 0.5;
      pod.position.set(sx * px, fY - 0.18 - (px - 1.85) * 0.22, 0.55);
      wGrp.add(pod);
      const podNose = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.42, 10), matDark);
      podNose.rotation.x = Math.PI * 0.5;
      podNose.position.set(sx * px, fY - 0.18 - (px - 1.85) * 0.22, 1.60);
      wGrp.add(podNose);
    }
    // Wingtip twin 9M114 Shturm ATGM launch tubes!
    for (const ty of [-0.14, 0.14]) {
      const atgm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.85, 8), matCamoB);
      atgm.rotation.x = Math.PI * 0.5;
      atgm.position.set(sx * 4.05, fY - 0.12 + ty, 0.55);
      wGrp.add(atgm);
    }
    const nl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), sx > 0 ? matRedL : matGrnL);
    nl.position.set(sx * 4.18, fY - 0.10, 0.65);
    navLightsGroup.add(nl);

    exteriorGroup.add(wGrp);
    (sx > 0 ? wingMeshesL : wingMeshesR).push(wGrp);
  }

  // 3. TAPERED TAILBOOM + SWEPT FIN + RED SOVIET STAR + 3-BLADE TAIL ROTOR
  const tailGrp = new THREE.Group();
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.28, 8.6, 12), matCamoA);
  boom.rotation.x = Math.PI * 0.5;
  boom.position.set(0, fY + 0.38, -8.2);
  tailGrp.add(boom);
  const hStab = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.12, 0.85), matCamoB);
  hStab.position.set(0, fY + 0.38, -10.5);
  tailGrp.add(hStab);
  const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.55, 1.55), matCamoA);
  vFin.position.set(0, fY + 1.58, -12.6);
  vFin.rotation.x = -0.40;
  tailGrp.add(vFin);
  const star = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.62, 0.62), matStar);
  star.position.set(0, fY + 1.62, -12.6);
  tailGrp.add(star);

  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.30, fY + 2.48, -13.05);
  const trHub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.22, 8), matChrome);
  trHub.rotation.z = Math.PI * 0.5; tailRotor.add(trHub);
  for (let b = 0; b < 3; b++) {
    const bGrp = new THREE.Group();
    bGrp.rotation.x = (b / 3) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.68, 0.20), matBlade);
    blade.position.y = 0.84; bGrp.add(blade);
    tailRotor.add(bGrp);
  }
  tailGrp.add(tailRotor);
  exteriorGroup.add(tailGrp);

  // 4. 5-BLADE MAIN ROTOR
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.26, 1.15, 10), matDark);
  mast.position.set(0, fY + 2.25, 0.25);
  exteriorGroup.add(mast);

  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, fY + 2.82, 0.25);
  const mrHub = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.42, 0.30, 12), matDark);
  mainRotor.add(mrHub);
  for (let b = 0; b < 5; b++) {
    const bGrp = new THREE.Group();
    bGrp.rotation.y = (b / 5) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.065, 8.6), matBlade);
    blade.position.z = 4.5; bGrp.add(blade);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.07, 0.48), matTipYel);
    tip.position.z = 8.55; bGrp.add(tip);
    mainRotor.add(bGrp);
  }
  exteriorGroup.add(mainRotor);

  // 5. RETRACTABLE TRICYCLE GEAR
  const addLeg = (gx, gz, dual) => {
    const lg = new THREE.Group();
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 1.3, 8), matChrome);
    st.position.set(gx, 0.92, gz); lg.add(st);
    for (const ox of (dual ? [-0.18, 0.18] : [0])) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.26, 10), matTire);
      w.rotation.z = Math.PI * 0.5; w.position.set(gx + ox, 0.38, gz); lg.add(w);
    }
    gearGroup.add(lg);
  };
  addLeg(0, 4.45, true);
  addLeg(-1.35, -0.35, false);
  addLeg( 1.35, -0.35, false);

  const nlT = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), matWhtL);
  nlT.position.set(0, fY + 2.80, -13.15); navLightsGroup.add(nlT);

  // 6. ARMORED SOVIET Mi-24P GUNSHIP COCKPIT + LIVE HUD/WEAPONS PANEL!
  const cockpitEye = { x: 0, y: fY + 1.12, z: 3.10 };
  const ckGrp = new THREE.Group();
  const matTurq = new THREE.MeshLambertMaterial({ color: 0x295c5e });
  const dashBox = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 0.44), matTurq);
  dashBox.position.set(0, fY + 0.68, 3.92); ckGrp.add(dashBox);
  const stickPivot = new THREE.Group();
  stickPivot.position.set(0, fY + 0.45, 3.58);
  const cyc = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.38, 6), matDark);
  cyc.position.y = 0.19; stickPivot.add(cyc); ckGrp.add(stickPivot);

  const dashCv = document.createElement("canvas"); dashCv.width = 384; dashCv.height = 128;
  const dCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv); dashTex.generateMipmaps = false; dashTex.minFilter = THREE.LinearFilter;
  const dashPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.36), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashPlane.position.set(0, fY + 0.72, 3.68); dashPlane.rotation.y = Math.PI; ckGrp.add(dashPlane);
  exteriorGroup.add(ckGrp);

  const cockpitRig = {
    isMilitary: true, stickPivot,
    customUpdate: (p, ctrlRoll, ctrlPitch) => {
      stickPivot.rotation.z = -(ctrlRoll || 0) * 0.35;
      stickPivot.rotation.x = (ctrlPitch || 0) * 0.28;
      const ctx = dCtx;
      ctx.fillStyle = "#182a2c"; ctx.fillRect(0, 0, 384, 128);
      ctx.fillStyle = "#080f10"; ctx.fillRect(6, 6, 372, 116);
      const spd = Math.round(p.speedKmh || 0), alt = Math.round(Math.max(0, p.agl || 0));
      ctx.fillStyle = "#ff4d4d"; ctx.font = "bold 11px monospace"; ctx.textAlign = "left";
      ctx.fillText("Mi-24P HIND-F // GSh-30-2K", 16, 22);
      ctx.fillStyle = "#39ff88"; ctx.font = "bold 19px monospace";
      ctx.fillText(`IAS ${spd}  ALT ${alt}M`, 16, 52);
      ctx.fillStyle = "#ffd166"; ctx.font = "bold 13px monospace";
      ctx.fillText(`30MM:${p.ammoCannon || 0}  ATGM:${p.ammoAGM || 0}  AAM:${p.ammoAAM || 0}`, 16, 82);
      ctx.fillStyle = "#9ef0e8"; ctx.font = "bold 12px monospace";
      ctx.fillText(`COLL:${Math.round((p.throttle || 0) * 100)}%  FLR:${p.flares || 0}  GR:${p.gearDown ? "DN" : "UP"}`, 16, 108);
      dashTex.needsUpdate = true;
    }
  };

  root.userData = {
    exteriorGroup, internalGroup, props: [], afterburners: [], vtolNozzles: [], vtolDoors: [],
    ailerons: [], elevators: [], rudders: [], airbrakes: [], gearLegs: [], fuelVisuals: [],
    xrayRotors: [], xrayLiftFans: [], xrayHotCores: [], gearGroup, navLightsGroup,
    pilotBodyMeshes: [], cockpitRig, cockpitEye, cockpitTier: 2, moduleXrayMats: {},
    wingMeshesL, wingMeshesR, tailMeshes: [tailGrp], damageVisuals: {},
    mainRotor, tailRotor,
    canopyGlassMat: matGlass, canopyBaseOpacity: matGlass.opacity
  };
  return root;
};
