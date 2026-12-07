// ============================================================================
// js/vehicles/planes/mi8.js — MIL Mi-8MT "HIP" SOVIET UTILITY HELICOPTER
// IRL Details: Rounded glazed panoramic nose cockpit, twin dorsal TV3-117
// turbine intakes & circular exhausts, 5-blade main rotor with swashplate hub,
// long tailboom with 3-blade tail rotor & horizontal stabilizer, external side
// belly fuel tanks, clamshell rear doors, tricycle gear, Soviet turquoise dash!
// ============================================================================
window.KK = window.KK || {};
KK.PLANE_BUILDERS = KK.PLANE_BUILDERS || {};

KK.PLANE_BUILDERS.mi8 = function buildMi8Mesh(pm, sp) {
  const root = new THREE.Group();
  const exteriorGroup = new THREE.Group();
  const internalGroup = new THREE.Group();
  internalGroup.visible = false;
  root.add(exteriorGroup);
  root.add(internalGroup);

  const matBody   = new THREE.MeshStandardMaterial({ color: 0xd8e0e8, roughness: 0.34, metalness: 0.24 });
  const matBelly  = new THREE.MeshStandardMaterial({ color: 0x8f9ba8, roughness: 0.40, metalness: 0.34 });
  const matRed    = new THREE.MeshStandardMaterial({ color: 0xd9383a, roughness: 0.36, metalness: 0.26 });
  const matDark   = new THREE.MeshStandardMaterial({ color: 0x1a1f26, roughness: 0.54, metalness: 0.62 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0xd8e2ee, roughness: 0.18, metalness: 0.88 });
  const matBlade  = new THREE.MeshStandardMaterial({ color: 0x2a323a, roughness: 0.45, metalness: 0.45 });
  const matTipYel = new THREE.MeshBasicMaterial({ color: 0xffd700 });
  const matTire   = new THREE.MeshLambertMaterial({ color: 0x14161a });
  const matGlass  = new THREE.MeshStandardMaterial({
    color: 0x2b7cb3, emissive: 0x061e34, emissiveIntensity: 0.35,
    roughness: 0.08, metalness: 0.78, transparent: true, opacity: 0.50, side: THREE.DoubleSide
  });
  const matRedL = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const gearGroup = new THREE.Group();
  const navLightsGroup = new THREE.Group();
  exteriorGroup.add(gearGroup);
  exteriorGroup.add(navLightsGroup);

  const fY = 2.05;

  // 1. MAIN FUSELAGE CABIN + ROUNDED GLAZED NOSE + CLAMSHELL REAR DOORS
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.25, 7.6), matBody);
  cabin.position.set(0, fY, 0.4);
  exteriorGroup.add(cabin);

  // Rounded nose cone & panoramic Mi-8 multi-pane windshield
  const noseLower = new THREE.Mesh(new THREE.SphereGeometry(1.32, 14, 12), matBody);
  noseLower.scale.set(0.98, 0.84, 1.55);
  noseLower.position.set(0, fY - 0.12, 4.35);
  exteriorGroup.add(noseLower);

  const noseGlass = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.96, 1.65), matGlass);
  noseGlass.position.set(0, fY + 0.38, 4.55);
  noseGlass.rotation.x = -0.34;
  exteriorGroup.add(noseGlass);
  for (const mx of [-0.72, 0, 0.72]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.0, 0.12), matDark);
    post.position.set(mx, fY + 0.40, 5.25);
    post.rotation.x = -0.34;
    exteriorGroup.add(post);
  }

  // Iconic Soviet Aeroflot/Arctic Red Rescue Stripe & Round Porthole Cabin Windows
  for (const sx of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 7.5), matRed);
    stripe.position.set(sx * 1.29, fY - 0.25, 0.4);
    exteriorGroup.add(stripe);
    for (let wi = 0; wi < 5; wi++) {
      const win = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 10), matGlass);
      win.rotation.z = Math.PI * 0.5;
      win.position.set(sx * 1.29, fY + 0.28, 2.8 - wi * 1.25);
      exteriorGroup.add(win);
    }
    // Iconic External Cylindrical Belly Fuel Tanks along both lower flanks!
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 3.6, 12), matBelly);
    tank.rotation.x = Math.PI * 0.5;
    tank.position.set(sx * 1.48, fY - 0.82, 0.2);
    exteriorGroup.add(tank);
    const tankCapF = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), matRed);
    tankCapF.position.set(sx * 1.48, fY - 0.82, 2.0);
    exteriorGroup.add(tankCapF);
    const tankCapR = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), matBelly);
    tankCapR.position.set(sx * 1.48, fY - 0.82, -1.6);
    exteriorGroup.add(tankCapR);
  }

  // Clamshell Rear Cargo Doors under tailboom root
  const rearShell = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.72, 2.6, 12), matBody);
  rearShell.rotation.x = Math.PI * 0.5 + 0.22;
  rearShell.position.set(0, fY - 0.05, -4.35);
  exteriorGroup.add(rearShell);

  // 2. DORSAL TWIN TV3-117 TURBINE DOGHOUSE + ROUND INTAKES + SIDE EXHAUSTS!
  const doghouse = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.88, 4.8), matBelly);
  doghouse.position.set(0, fY + 1.52, 0.9);
  exteriorGroup.add(doghouse);
  for (const sx of [-0.46, 0.46]) {
    const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.85, 10), matDark);
    intake.rotation.x = Math.PI * 0.5;
    intake.position.set(sx, fY + 1.56, 3.45);
    exteriorGroup.add(intake);
    const intakeRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 6, 12), matChrome);
    intakeRim.position.set(sx, fY + 1.56, 3.86);
    exteriorGroup.add(intakeRim);
    // Angled side-swept turbine exhaust pipes
    const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.95, 10), matDark);
    exh.rotation.set(Math.PI * 0.5, 0, sx > 0 ? -0.55 : 0.55);
    exh.position.set(sx * 1.95, fY + 1.52, -0.2);
    exteriorGroup.add(exh);
  }

  // 3. LONG TAPERED TAILBOOM + HORIZONTAL STABILIZER + CANTED VERTICAL FIN + 3-BLADE TAIL ROTOR
  const tailGrp = new THREE.Group();
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.32, 9.6, 12), matBody);
  boom.rotation.x = Math.PI * 0.5;
  boom.position.set(0, fY + 0.55, -8.2);
  tailGrp.add(boom);

  const boomStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.75, 12), matRed);
  boomStripe.rotation.x = Math.PI * 0.5;
  boomStripe.position.set(0, fY + 0.55, -11.5);
  tailGrp.add(boomStripe);

  // Horizontal stabilizer fins
  const hStab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.85), matBody);
  hStab.position.set(0, fY + 0.55, -10.8);
  tailGrp.add(hStab);

  // Swept vertical tail pylon + tail skid
  const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.35, 1.35), matBody);
  vFin.position.set(0, fY + 1.65, -13.1);
  vFin.rotation.x = -0.36;
  tailGrp.add(vFin);

  const tailSkid = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.15, 6), matDark);
  tailSkid.position.set(0, fY - 0.15, -12.6);
  tailSkid.rotation.x = 0.45;
  tailGrp.add(tailSkid);

  // 3-Blade Spinning Tail Rotor (mounted on port side of tail fin!)
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.32, fY + 2.52, -13.45);
  const trHub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 8), matChrome);
  trHub.rotation.z = Math.PI * 0.5; tailRotor.add(trHub);
  for (let b = 0; b < 3; b++) {
    const ang = (b / 3) * Math.PI * 2;
    const bGrp = new THREE.Group();
    bGrp.rotation.x = ang;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.75, 0.22), matBlade);
    blade.position.y = 0.88; bGrp.add(blade);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.22), matRed);
    tip.position.y = 1.68; bGrp.add(tip);
    tailRotor.add(bGrp);
  }
  tailGrp.add(tailRotor);
  exteriorGroup.add(tailGrp);

  // 4. 5-BLADE MAIN ROTOR ASSEMBLY (Mast + Swashplate + 5 Long Airfoil Blades!)
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.25, 10), matDark);
  mast.position.set(0, fY + 2.35, 0.6);
  exteriorGroup.add(mast);

  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, fY + 2.95, 0.6);
  const mrHub = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.46, 0.34, 12), matChrome);
  mainRotor.add(mrHub);
  for (let b = 0; b < 5; b++) {
    const ang = (b / 5) * Math.PI * 2;
    const bGrp = new THREE.Group();
    bGrp.rotation.y = ang;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 9.8), matBlade);
    blade.position.z = 5.1; bGrp.add(blade);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.08, 0.55), matTipYel);
    tip.position.z = 9.75; bGrp.add(tip);
    mainRotor.add(bGrp);
  }
  exteriorGroup.add(mainRotor);

  // 5. TRICYCLE LANDING GEAR (Twin nose wheels + outrigger main wheels)
  const addWheelLeg = (gx, gz, isDual) => {
    const leg = new THREE.Group();
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 1.35, 8), matChrome);
    strut.position.set(gx, 0.95, gz);
    leg.add(strut);
    const offs = isDual ? [-0.22, 0.22] : [0];
    for (const ox of offs) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 12), matTire);
      wh.rotation.z = Math.PI * 0.5;
      wh.position.set(gx + ox, 0.42, gz);
      leg.add(wh);
    }
    gearGroup.add(leg);
  };
  addWheelLeg(0, 4.15, true);
  addWheelLeg(-1.95, -0.35, false);
  addWheelLeg( 1.95, -0.35, false);

  // Nav lights
  const nlL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), matRedL); nlL.position.set(1.55, fY + 0.65, 2.2); navLightsGroup.add(nlL);
  const nlR = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), matGrnL); nlR.position.set(-1.55, fY + 0.65, 2.2); navLightsGroup.add(nlR);
  const nlT = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), matWhtL); nlT.position.set(0, fY + 2.85, -13.6); navLightsGroup.add(nlT);

  // 6. REALISTIC SOVIET TURQUOISE Mi-8 HELICOPTER COCKPIT!
  const cockpitEye = { x: 0.48, y: fY + 0.42, z: 3.65 };
  const ckGrp = new THREE.Group();
  const matTurq = new THREE.MeshLambertMaterial({ color: 0x3b8b8c });
  const dashBox = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.52, 0.52), matTurq);
  dashBox.position.set(0, fY - 0.02, 4.52); ckGrp.add(dashBox);
  const stickPivot = new THREE.Group();
  stickPivot.position.set(0.48, fY - 0.28, 4.10);
  const cyc = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), matDark);
  cyc.position.y = 0.21; stickPivot.add(cyc); ckGrp.add(stickPivot);
  const throttleLever = new THREE.Group();
  throttleLever.position.set(0.85, fY - 0.25, 3.85);
  const coll = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 6), matDark);
  coll.rotation.x = 0.85; coll.position.set(0, 0.10, 0.14); throttleLever.add(coll); ckGrp.add(throttleLever);

  const dashCv = document.createElement("canvas"); dashCv.width = 384; dashCv.height = 128;
  const dCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv); dashTex.generateMipmaps = false; dashTex.minFilter = THREE.LinearFilter;
  const dashPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.96, 0.44), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashPlane.position.set(0, fY + 0.02, 4.24); dashPlane.rotation.y = Math.PI; ckGrp.add(dashPlane);
  exteriorGroup.add(ckGrp);

  const cockpitRig = {
    isMilitary: false, stickPivot, throttleLever,
    customUpdate: (p, ctrlRoll, ctrlPitch) => {
      stickPivot.rotation.z = -(ctrlRoll || 0) * 0.35;
      stickPivot.rotation.x = (ctrlPitch || 0) * 0.28;
      throttleLever.rotation.x = -0.25 + (p.throttle || 0) * 0.55;
      const ctx = dCtx;
      ctx.fillStyle = "#2b6b6c"; ctx.fillRect(0, 0, 384, 128);
      ctx.fillStyle = "#0a1012"; ctx.fillRect(8, 8, 368, 112);
      const spd = Math.round(p.speedKmh || 0), alt = Math.round(Math.max(0, p.agl || 0));
      const collPct = Math.round((p.throttle || 0) * 100);
      const fuelPct = Math.round(((p.fuel || 0) / Math.max(1, p.fuelCapacity || 3700)) * 100);
      ctx.fillStyle = "#9ef0e8"; ctx.font = "bold 11px monospace"; ctx.textAlign = "left";
      ctx.fillText("MIL Mi-8MT HIP // TV3-117", 18, 24);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 20px monospace";
      ctx.fillText(`IAS ${spd} KM/H`, 18, 54);
      ctx.fillText(`ALT ${alt} M`, 18, 82);
      ctx.fillStyle = "#2de08b"; ctx.font = "bold 13px monospace";
      ctx.fillText(`ROTOR 95%  COLL ${collPct}%  FUEL ${fuelPct}%`, 18, 108);
      // Artificial horizon right side
      const ax = 310, ay = 64, ar = 40;
      ctx.save(); ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.clip();
      ctx.translate(ax, ay); ctx.rotate(-(p.roll || 0));
      const po = Math.max(-28, Math.min(28, (p.pitch || 0) * 55));
      ctx.fillStyle = "#1d74a8"; ctx.fillRect(-50, -50 + po, 100, 50);
      ctx.fillStyle = "#7a4924"; ctx.fillRect(-50, po, 100, 50);
      ctx.restore();
      ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.strokeStyle = "#ffd700"; ctx.lineWidth = 2.5; ctx.stroke();
      dashTex.needsUpdate = true;
    }
  };

  root.userData = {
    exteriorGroup, internalGroup, props: [], afterburners: [], vtolNozzles: [], vtolDoors: [],
    ailerons: [], elevators: [], rudders: [], airbrakes: [], gearLegs: [], fuelVisuals: [],
    xrayRotors: [], xrayLiftFans: [], xrayHotCores: [], gearGroup, navLightsGroup,
    pilotBodyMeshes: [], cockpitRig, cockpitEye, cockpitTier: 2, moduleXrayMats: {},
    wingMeshesL: [], wingMeshesR: [], tailMeshes: [tailGrp], damageVisuals: {},
    mainRotor, tailRotor,
    canopyGlassMat: matGlass, canopyBaseOpacity: matGlass.opacity
  };
  return root;
};
