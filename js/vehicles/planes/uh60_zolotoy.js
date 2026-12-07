// ============================================================================
// js/vehicles/planes/uh60_zolotoy.js — UH-60Z "BLACKHAWK SOVEREIGN"
// Western Stealth Metropolitan Tactical Police Gunship (Zolotoy Task Force!)
// IRL Details: Sleek angular UH-60 fuselage in obsidian/emerald/gold livery,
// wide 4-pane cockpit, sliding side SWAT cabin doors, twin T700 turbine pods,
// 4-blade swept-tip main rotor, signature 20° CANTED 4-blade tail rotor,
// ESSS stub wings with dual minigun/Hellfire pods, FLIR/searchlight gimbal,
// flashing red/blue Zolotoy Police strobes & modern Western glass cockpit!
// ============================================================================
window.KK = window.KK || {};
KK.PLANE_BUILDERS = KK.PLANE_BUILDERS || {};

KK.PLANE_BUILDERS.uh60_zolotoy = function buildUh60ZolotoyMesh(pm, sp) {
  const root = new THREE.Group();
  const exteriorGroup = new THREE.Group();
  const internalGroup = new THREE.Group();
  internalGroup.visible = false;
  root.add(exteriorGroup);
  root.add(internalGroup);

  const matObsid  = new THREE.MeshStandardMaterial({ color: 0x151c24, roughness: 0.34, metalness: 0.44 });
  const matSlate  = new THREE.MeshStandardMaterial({ color: 0x26313e, roughness: 0.42, metalness: 0.48 });
  const matEmer   = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x064e3b, emissiveIntensity: 0.25, roughness: 0.30, metalness: 0.35 });
  const matGold   = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.72 });
  const matDark   = new THREE.MeshStandardMaterial({ color: 0x0e1217, roughness: 0.52, metalness: 0.65 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0xdbe6f2, roughness: 0.16, metalness: 0.90 });
  const matBlade  = new THREE.MeshStandardMaterial({ color: 0x1c2128, roughness: 0.42, metalness: 0.46 });
  const matTire   = new THREE.MeshLambertMaterial({ color: 0x111316 });
  const matGlass  = new THREE.MeshStandardMaterial({
    color: 0x1e6088, emissive: 0x041928, emissiveIntensity: 0.42,
    roughness: 0.06, metalness: 0.84, transparent: true, opacity: 0.52, side: THREE.DoubleSide
  });
  const matStrobeB = new THREE.MeshBasicMaterial({ color: 0x1ea8ff });
  const matStrobeR = new THREE.MeshBasicMaterial({ color: 0xff1e38 });
  const matRedL    = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL    = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL    = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const gearGroup = new THREE.Group();
  const navLightsGroup = new THREE.Group();
  exteriorGroup.add(gearGroup);
  exteriorGroup.add(navLightsGroup);

  const fY = 1.92;

  // 1. SLEEK ANGULAR UH-60 BLACKHAWK FUSELAGE + ZOLOTOY EMERALD/GOLD TASK FORCE LIVERY!
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.78, 6.8), matObsid);
  cabin.position.set(0, fY, 0.2);
  exteriorGroup.add(cabin);

  // Swept low-profile Blackhawk nose radar fairing
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.05, 2.75), matObsid);
  nose.position.set(0, fY - 0.32, 4.75);
  nose.rotation.x = 0.14;
  exteriorGroup.add(nose);
  const noseCap = new THREE.Mesh(new THREE.SphereGeometry(0.92, 12, 10), matDark);
  noseCap.scale.set(1.0, 0.56, 1.25);
  noseCap.position.set(0, fY - 0.46, 5.95);
  exteriorGroup.add(noseCap);

  // Wide angled 4-pane Western Blackhawk cockpit windshield
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.88, 1.55), matGlass);
  windshield.position.set(0, fY + 0.36, 4.15);
  windshield.rotation.x = -0.52;
  exteriorGroup.add(windshield);
  for (const mx of [-0.68, 0, 0.68]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 0.12), matObsid);
    post.position.set(mx, fY + 0.38, 4.75);
    post.rotation.x = -0.52;
    exteriorGroup.add(post);
  }

  // Zolotoy Metropolitan Task Force Emerald-Gold Tactical Stripes + Sliding SWAT Cabin Doors!
  for (const sx of [-1, 1]) {
    const emStripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 6.9), matEmer);
    emStripe.position.set(sx * 1.14, fY - 0.35, 0.2);
    exteriorGroup.add(emStripe);
    const gdStripe = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 6.6), matGold);
    gdStripe.position.set(sx * 1.15, fY - 0.16, 0.2);
    exteriorGroup.add(gdStripe);
    // Sliding side SWAT door window
    const doorWin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 1.85), matGlass);
    doorWin.position.set(sx * 1.14, fY + 0.22, 0.35);
    exteriorGroup.add(doorWin);
  }

  // Under-nose FLIR / Tactical Searchlight Gimbal + Flashing Police Strobes!
  const flirTurret = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), matDark);
  flirTurret.position.set(0, fY - 0.95, 5.15);
  exteriorGroup.add(flirTurret);
  const flirLens = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 10), matWhtL);
  flirLens.rotation.x = Math.PI * 0.5;
  flirLens.position.set(0, fY - 0.95, 5.44);
  exteriorGroup.add(flirLens);

  // Twin Flashing Zolotoy Task Force Police Lightbars (Blue Left / Red Right on nose cheeks!)
  const policeStrobeL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.16), matStrobeB);
  policeStrobeL.position.set(0.72, fY - 0.55, 5.75);
  exteriorGroup.add(policeStrobeL);
  const policeStrobeR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.16), matStrobeR);
  policeStrobeR.position.set(-0.72, fY - 0.55, 5.75);
  exteriorGroup.add(policeStrobeR);

  // Twin Dorsal GE T700 Turboshaft Nacelles + Swept HIRSS Exhaust Diffusers
  const doghouse = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.72, 4.2), matSlate);
  doghouse.position.set(0, fY + 1.18, 0.6);
  exteriorGroup.add(doghouse);
  for (const sx of [-0.72, 0.72]) {
    const intk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.65, 10), matDark);
    intk.rotation.x = Math.PI * 0.5;
    intk.position.set(sx, fY + 1.22, 2.75);
    exteriorGroup.add(intk);
    const exh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.95), matDark);
    exh.position.set(sx * 1.48, fY + 1.18, -0.75);
    exteriorGroup.add(exh);
  }

  // 2. ESSS STUB WINGS + TWIN ROTARY MINIGUN PODS + HELLFIRE RACKS!
  const wingMeshesL = [], wingMeshesR = [];
  for (const sx of [-1, 1]) {
    const wGrp = new THREE.Group();
    const esss = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.18, 1.15), matObsid);
    esss.position.set(sx * 2.05, fY + 0.18, 0.85);
    esss.rotation.z = -sx * 0.08;
    wGrp.add(esss);
    // Rotary cannon pod + 4x Hellfire missile rail
    const gunPod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.65, 10), matDark);
    gunPod.rotation.x = Math.PI * 0.5;
    gunPod.position.set(sx * 1.95, fY - 0.15, 1.05);
    wGrp.add(gunPod);
    const hfRack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 1.45), matSlate);
    hfRack.position.set(sx * 2.75, fY - 0.18, 0.95);
    wGrp.add(hfRack);
    const nl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), sx > 0 ? matRedL : matGrnL);
    nl.position.set(sx * 3.10, fY + 0.12, 0.95);
    navLightsGroup.add(nl);
    exteriorGroup.add(wGrp);
    (sx > 0 ? wingMeshesL : wingMeshesR).push(wGrp);
  }

  // 3. LONG LOW-SLUNG TAILBOOM + LOW STABILATOR + SIGNATURE 20° CANTED 4-BLADE TAIL ROTOR!
  const tailGrp = new THREE.Group();
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.24, 8.2, 10), matObsid);
  boom.rotation.x = Math.PI * 0.5;
  boom.position.set(0, fY + 0.18, -7.2);
  tailGrp.add(boom);

  const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.35, 1.45), matObsid);
  vFin.position.set(0, fY + 1.25, -11.4);
  vFin.rotation.x = -0.42;
  tailGrp.add(vFin);
  const finStripe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 1.38), matEmer);
  finStripe.position.set(0, fY + 1.65, -11.6);
  finStripe.rotation.x = -0.42;
  tailGrp.add(finStripe);

  // Iconic low-mounted wide Blackhawk stabilator
  const stab = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 0.92), matSlate);
  stab.position.set(0, fY + 0.12, -11.2);
  tailGrp.add(stab);

  // Signature UH-60 20° Canted 4-Blade Tail Rotor!
  const tailRotor = new THREE.Group();
  tailRotor.position.set(-0.34, fY + 2.08, -11.8);
  tailRotor.rotation.z = 0.35; // 20-degree cant!
  const trHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.20, 8), matChrome);
  trHub.rotation.z = Math.PI * 0.5; tailRotor.add(trHub);
  for (let b = 0; b < 4; b++) {
    const bGrp = new THREE.Group();
    bGrp.rotation.x = (b / 4) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.48, 0.18), matBlade);
    blade.position.y = 0.74; bGrp.add(blade);
    tailRotor.add(bGrp);
  }
  tailGrp.add(tailRotor);
  exteriorGroup.add(tailGrp);

  // 4. 4-BLADE SWEPT-TIP MAIN ROTOR
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.95, 10), matDark);
  mast.position.set(0, fY + 1.85, 0.55);
  exteriorGroup.add(mast);

  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, fY + 2.32, 0.55);
  const mrHub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.24, 10), matDark);
  mainRotor.add(mrHub);
  for (let b = 0; b < 4; b++) {
    const bGrp = new THREE.Group();
    bGrp.rotation.y = (b / 4) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 7.9), matBlade);
    blade.position.z = 4.15; bGrp.add(blade);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.065, 0.45), matEmer);
    tip.position.z = 7.95; tip.rotation.y = 0.22; bGrp.add(tip);
    mainRotor.add(bGrp);
  }
  exteriorGroup.add(mainRotor);

  // 5. ICONIC BLACKHAWK TAILWHEEL LANDING GEAR (Two heavy forward struts + aft tailwheel!)
  for (const sx of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.35, 8), matDark);
    strut.position.set(sx * 1.42, 0.95, 2.35);
    strut.rotation.z = sx * 0.28;
    gearGroup.add(strut);
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.28, 12), matTire);
    wh.rotation.z = Math.PI * 0.5;
    wh.position.set(sx * 1.65, 0.40, 2.35);
    gearGroup.add(wh);
  }
  const twStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 6), matDark);
  twStrut.position.set(0, 0.95, -10.8); gearGroup.add(twStrut);
  const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 10), matTire);
  tw.rotation.z = Math.PI * 0.5; tw.position.set(0, 0.50, -10.8); gearGroup.add(tw);

  const nlT = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), matWhtL);
  nlT.position.set(0, fY + 2.55, -11.9); navLightsGroup.add(nlT);

  // 6. MODERN WESTERN GLASS-COCKPIT ZOLOTOY TASK FORCE FLIGHT DECK!
  const cockpitEye = { x: -0.46, y: fY + 0.40, z: 3.25 };
  const ckGrp = new THREE.Group();
  const dashBox = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.46, 0.46), matDark);
  dashBox.position.set(0, fY - 0.04, 4.10); ckGrp.add(dashBox);
  const stickPivot = new THREE.Group();
  stickPivot.position.set(-0.46, fY - 0.28, 3.65);
  const cyc = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 6), matSlate);
  cyc.position.y = 0.18; stickPivot.add(cyc); ckGrp.add(stickPivot);

  const dashCv = document.createElement("canvas"); dashCv.width = 384; dashCv.height = 128;
  const dCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv); dashTex.generateMipmaps = false; dashTex.minFilter = THREE.LinearFilter;
  const dashPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.80, 0.38), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashPlane.position.set(0, fY - 0.01, 3.85); dashPlane.rotation.y = Math.PI; ckGrp.add(dashPlane);
  exteriorGroup.add(ckGrp);

  const cockpitRig = {
    isMilitary: true, stickPivot,
    customUpdate: (p, ctrlRoll, ctrlPitch) => {
      stickPivot.rotation.z = -(ctrlRoll || 0) * 0.35;
      stickPivot.rotation.x = (ctrlPitch || 0) * 0.28;
      // Flash Zolotoy police strobes!
      const ph = Math.floor(performance.now() / 140) % 2;
      matStrobeB.color.setHex(ph === 0 ? 0x1ea8ff : 0x061b36);
      matStrobeR.color.setHex(ph === 1 ? 0xff1e38 : 0x36060d);

      const ctx = dCtx;
      ctx.fillStyle = "#080e14"; ctx.fillRect(0, 0, 384, 128);
      ctx.strokeStyle = "#10b981"; ctx.lineWidth = 2; ctx.strokeRect(2, 2, 380, 124);
      const spd = Math.round(p.speedKmh || 0), alt = Math.round(Math.max(0, p.agl || 0));
      ctx.fillStyle = "#10b981"; ctx.font = "bold 11px monospace"; ctx.textAlign = "left";
      ctx.fillText("UH-60Z // ZOLOTOY TASK FORCE", 14, 22);
      ctx.fillStyle = "#00f0ff"; ctx.font = "bold 20px monospace";
      ctx.fillText(`IAS ${spd}  ALT ${alt}M`, 14, 52);
      ctx.fillStyle = "#ffd700"; ctx.font = "bold 12px monospace";
      ctx.fillText(`20MM:${p.ammoCannon || 0}  AGM:${p.ammoAGM || 0}  AAM:${p.ammoAAM || 0}`, 14, 80);
      ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 11px monospace";
      ctx.fillText(`T700 TRQ:${Math.round((p.throttle || 0) * 100)}%  FLR:${p.flares || 0}  STROBE:ON`, 14, 108);
      dashTex.needsUpdate = true;
    }
  };

  root.userData = {
    exteriorGroup, internalGroup, props: [], afterburners: [], vtolNozzles: [], vtolDoors: [],
    ailerons: [], elevators: [], rudders: [], airbrakes: [], gearLegs: [], fuelVisuals: [],
    xrayRotors: [], xrayLiftFans: [], xrayHotCores: [], gearGroup, navLightsGroup,
    pilotBodyMeshes: [], cockpitRig, cockpitEye, cockpitTier: 2, moduleXrayMats: {},
    wingMeshesL, wingMeshesR, tailMeshes: [tailGrp], damageVisuals: {},
    mainRotor, tailRotor, policeStrobeL, policeStrobeR,
    canopyGlassMat: matGlass, canopyBaseOpacity: matGlass.opacity
  };
  return root;
};
