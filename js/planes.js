// ============================================================================
// js/planes.js (v19.3 ONLINE) — Museum-Grade 7-Aircraft Aviation Engine!
//   • 7 Sculpted Aircraft: An-2, Pelikan, Sokol-700, Su-25SM, F-15E, Su-34 Fullback, Falke-140
//   • Full 6-DOF Quaternion Flight Physics (Infinite 360° Barrel Rolls & Loops!)
//   • High-G Turn Speed Bleed, Real Fuel Consumption, Airbrakes & Runway Wheel Brakes [SPACE]
//   • Spring-Damper Oleo Gear Suspension & Uneven Terrain Slope Alignment on Landing
//   • Destructive Fiery Crash Explosions Leaving You Stranded on Foot!
//   • Detailed Cockpit Interiors + [X] X-Ray Internal Modules (Engines, Fuel, Radar, Ammo)
//   • 5-Flare Cascading Countermeasure Salvos [B] w/ Thick Smoke Trails
//   • Real High-Intensity Landing Lights [L] w/ Volumetric Beams
//   • Low-Altitude Water Ground-Effect Wake (<100m) + Land Dust/Snow Vortex (<55m)
//   • AAM/AGM Guided Missiles, 3D-to-2D Tracking Radar [SHIFT], & Mecha Damage/Collisions!
// ============================================================================
window.KK = window.KK || {};

KK.PlaneManager = class PlaneManager {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.spawnedPlanes = [];
    this.activePlane = null;
    this.remotePlanes = new Map();
    this.activeFlares = [];
    this.activeMissiles = [];
    this.smokeColorId = "cyan";
    try {
      const sc = localStorage.getItem("kk_plane_smoke_color_v19");
      if (sc && (KK.SMOKE_COLORS || []).some((c) => c.id === sc)) this.smokeColorId = sc;
    } catch (_) {}

    // High-intensity pooled Landing SpotLight (always visible=true, intensity=0 when off to prevent shader-recompile freeze!)
    this.sharedLandingLight = new THREE.SpotLight(0xfff4d4, 0.0, 560, 0.54, 0.42, 0.62);
    this.sharedLandingLight.visible = true;
    this.sharedLandingTarget = new THREE.Object3D();
    this.sharedLandingLight.target = this.sharedLandingTarget;
    this.scene.add(this.sharedLandingLight);
    this.scene.add(this.sharedLandingTarget);

    // Pooled Low-Altitude Water Wake (<100m) & Ground Dust Vortex (<55m)
    this._initSurfaceEffects();

    // Tracking Radar & Lock State (Military Warplanes + ZSU-23-4 Shilka!)
    this.radarTargets = [];
    this.lockedTargetId = null;
    this.lockProgress = 0;
    this._lockBeepCd = 0;
    this._rwrBeepCd = 0;
    this._radarDomReady = false;
    this._radarContactEls = [];
    this._radarBoxEl = null;
    this._radarLeadEl = null;
    this._radarOffEl = null;
    this._radarWarnEl = null;

    // Zero-GC scratch objects
    this._tmpV1 = new THREE.Vector3();
    this._tmpV2 = new THREE.Vector3();
    this._tmpV3 = new THREE.Vector3();
    this._tmpFwd = new THREE.Vector3();
    this._tmpRight = new THREE.Vector3();
    this._tmpUp = new THREE.Vector3();
    this._tmpQ = new THREE.Quaternion();
    this._tmpQ2 = new THREE.Quaternion();
    this._tmpM = new THREE.Matrix4();
    this._tmpE = new THREE.Euler(0, 0, 0, "YXZ");
    this._remoteFlyoverScratch = [];
    this._stallBeepCd = 0;
    this._wakeSprayCd = 0;
    this._dustSprayCd = 0;
    this._brakeSmokeCd = 0;
  }

  _initSurfaceEffects() {
    // 1. Water Surface Ground-Effect Wake (<100m over Ocean or Rivers)
    const grp = new THREE.Group();
    grp.visible = false;
    const matRing = new THREE.MeshBasicMaterial({
      color: 0xe6faff, transparent: true, opacity: 0.45,
      side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const ring1 = new THREE.Mesh(new THREE.RingGeometry(4.5, 8.6, 32), matRing);
    ring1.rotation.x = -Math.PI * 0.5; grp.add(ring1);
    const ring2 = new THREE.Mesh(new THREE.RingGeometry(10.5, 15.5, 32), matRing.clone());
    ring2.rotation.x = -Math.PI * 0.5; grp.add(ring2);
    const matWake = new THREE.MeshBasicMaterial({
      color: 0xdff8ff, transparent: true, opacity: 0.38,
      side: THREE.DoubleSide, depthWrite: false
    });
    const wakeL = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 56), matWake);
    wakeL.rotation.x = -Math.PI * 0.5; wakeL.position.set(6.8, 0.05, -24); wakeL.rotation.z = 0.24; grp.add(wakeL);
    const wakeR = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 56), matWake.clone());
    wakeR.rotation.x = -Math.PI * 0.5; wakeR.position.set(-6.8, 0.05, -24); wakeR.rotation.z = -0.24; grp.add(wakeR);
    const wakeC = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 38), matWake.clone());
    wakeC.rotation.x = -Math.PI * 0.5; wakeC.position.set(0, 0.08, -14); grp.add(wakeC);
    this.scene.add(grp);
    this.waterWake = { grp, ring1, ring2, wakeL, wakeR, wakeC, phase: 0 };

    // 2. Ground / Dirt / Sand / Snow Downwash Ring (<55m over Land!)
    const dGrp = new THREE.Group();
    dGrp.visible = false;
    const matDust = new THREE.MeshBasicMaterial({
      color: 0xc2a478, transparent: true, opacity: 0.35,
      side: THREE.DoubleSide, depthWrite: false
    });
    const dRing1 = new THREE.Mesh(new THREE.RingGeometry(5.5, 12.0, 28), matDust);
    dRing1.rotation.x = -Math.PI * 0.5; dGrp.add(dRing1);
    const dRing2 = new THREE.Mesh(new THREE.RingGeometry(11.0, 18.5, 28), matDust.clone());
    dRing2.rotation.x = -Math.PI * 0.5; dGrp.add(dRing2);
    this.scene.add(dGrp);
    this.groundDust = { grp: dGrp, ring1: dRing1, ring2: dRing2, phase: 0 };
  }

  setSmokeColor(colorId) {
    const found = (KK.SMOKE_COLORS || []).find((c) => c.id === colorId);
    if (!found) return;
    this.smokeColorId = found.id;
    try { localStorage.setItem("kk_plane_smoke_color_v19", found.id); } catch (_) {}
    for (const p of this.spawnedPlanes) p.smokeColorId = found.id;
  }

  getSmokeRgb(colorId) {
    const found = (KK.SMOKE_COLORS || []).find((c) => c.id === (colorId || this.smokeColorId));
    return found ? found.rgb : [0.0, 0.94, 1.0];
  }

  findNearbyAirstrip(gx, gz, maxDist = 72) {
    if (!KK.AIRSTRIPS) return null;
    let best = null, bestD = maxDist;
    for (let i = 0; i < KK.AIRSTRIPS.length; i++) {
      const a = KK.AIRSTRIPS[i];
      const cY = Math.cos(a.yaw || 0), sY = Math.sin(a.yaw || 0);
      const sideOff = a.isInternational ? 58 : 34;
      const hx = a.x + cY * sideOff;
      const hz = a.z - sY * sideOff;
      const d = Math.hypot(gx - hx, gz - hz);
      if (d < bestD) { bestD = d; best = { strip: a, hx, hz, dist: d }; }
    }
    return best;
  }

  findNearbyPlane(gx, gz, maxDist = 18) {
    let best = null, bestD = maxDist;
    for (let i = 0; i < this.spawnedPlanes.length; i++) {
      const p = this.spawnedPlanes[i];
      const d = Math.hypot(p.gx - gx, p.gz - gz);
      if (d < bestD) { bestD = d; best = { plane: p, dist: d }; }
    }
    return best;
  }

  // Find nearest remote multiplayer passenger/multi-seat aircraft to board as a passenger!
  findNearbyRemotePlane(gx, gy, gz, maxDist = 26) {
    let best = null, bestD = maxDist;
    for (const [pid, entry] of this.remotePlanes.entries()) {
      const sp = KK.PLANES && KK.PLANES[entry.id];
      if (!sp || !(sp.passengerSeats > 0)) continue;
      const dH = Math.hypot(entry.gx - gx, entry.gz - gz);
      const dY = Math.abs((entry.gy || 0) - (gy || 0));
      if (dH < bestD && dY < 18) {
        bestD = dH;
        best = { peerId: pid, entry, spec: sp, dist: dH };
      }
    }
    return best;
  }

  _makePlaneTagSprite(text) {
    const cv = document.createElement("canvas");
    cv.width = 320; cv.height = 64;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "rgba(8, 16, 26, 0.78)";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(6, 8, 308, 48, 10) : ctx.rect(6, 8, 308, 48);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 22px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 160, 32);
    const tex = new THREE.CanvasTexture(cv);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const spr = new THREE.Sprite(mat);
    spr.scale.set(16, 3.2, 1);
    spr.position.set(0, 6.8, 0);
    return spr;
  }

  // ==========================================================================
  // MUSEUM-GRADE 3D AIRCRAFT BUILDER (ALL 7 AIRCRAFT!)
  //   • Nose = +Z, Tail = -Z, Port/Left Wing = +X, Starboard/Right Wing = -X
  //   • FIXED Tail Fin Sweep (Sweeps cleanly BACKWARD toward -Z!)
  //   • Detailed Cockpit Interiors (Dashboard, Glowing MFDs, Stick, Throttle, HUD, Seats)
  //   • Full Internal X-Ray Modules [X] (Engine Cores, Fuel Bladders, Radar Dish, Ammo Drum)
  //   • Articulated Spring-Damper Oleo Landing Gear + Animated Airbrakes + Volumetric Light Cones!
  // ==========================================================================
  _makeExtrudedWing(rootChord, tipChord, span, sweepBack, thickness, mat) {
    const sh = new THREE.Shape();
    sh.moveTo(0, rootChord * 0.5);
    sh.lineTo(span, tipChord * 0.5 - sweepBack);
    sh.lineTo(span, -tipChord * 0.5 - sweepBack);
    sh.lineTo(0, -rootChord * 0.5);
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, {
      depth: thickness, bevelEnabled: true,
      bevelThickness: thickness * 0.35, bevelSize: 0.08, bevelSegments: 2
    });
    geo.rotateX(Math.PI * 0.5);
    geo.translate(0, thickness * 0.5, 0);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  // FIXED 180° TAIL FIN ORIENTATION: Leading edge at +Z (front), swept smoothly BACKWARD toward -Z (rear)!
  _makeExtrudedTailFin(rootChord, tipChord, height, sweepBack, thickness, mat) {
    const sh = new THREE.Shape();
    // Shape X maps to +Z after rotateY(-PI/2): so +rootChord/2 is FRONT (+Z), -rootChord/2 is REAR (-Z)!
    const halfR = rootChord * 0.5;
    sh.moveTo(halfR, 0);                            // Front base leading edge
    sh.lineTo(-halfR, 0);                           // Rear base trailing edge
    sh.lineTo(halfR - sweepBack - tipChord, height);// Rear tip trailing edge
    sh.lineTo(halfR - sweepBack, height);           // Front tip leading edge (swept BACKWARD!)
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, {
      depth: thickness, bevelEnabled: true,
      bevelThickness: thickness * 0.28, bevelSize: 0.045, bevelSegments: 1
    });
    geo.translate(0, 0, -thickness * 0.5);
    geo.rotateY(-Math.PI * 0.5);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    return m;
  }

  _buildAircraftMesh(planeId) {
    const sp = (KK.PLANES && KK.PLANES[planeId]) || KK.PLANES.an2;
    const root = new THREE.Group();
    const exteriorGroup = new THREE.Group();
    const internalGroup = new THREE.Group();
    internalGroup.visible = false; // Lit up in full detail when X-Ray [X] is toggled!
    root.add(exteriorGroup);
    root.add(internalGroup);

    const matBody    = new THREE.MeshStandardMaterial({ color: sp.bodyColor, roughness: sp.military ? 0.42 : 0.26, metalness: sp.military ? 0.38 : 0.28 });
    const matBodyAlt = new THREE.MeshStandardMaterial({ color: new THREE.Color(sp.bodyColor).multiplyScalar(0.82), roughness: 0.46, metalness: 0.36 });
    const matAcc     = new THREE.MeshStandardMaterial({ color: sp.accentColor, roughness: 0.36, metalness: 0.42 });
    const matDark    = new THREE.MeshStandardMaterial({ color: 0x1a2028, roughness: 0.54, metalness: 0.65 });
    const matChrome  = new THREE.MeshStandardMaterial({ color: 0xdbe5f0, roughness: 0.16, metalness: 0.92 });
    const matTi      = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.34, metalness: 0.82 });
    const matGlass   = new THREE.MeshStandardMaterial({
      color: planeId === "falke140" ? 0xf59e0b : 0x38bdf8,
      emissive: planeId === "falke140" ? 0x451a03 : 0x07263d,
      emissiveIntensity: 0.38, roughness: 0.08, metalness: 0.82, transparent: true, opacity: 0.56
    });
    const matHud     = new THREE.MeshBasicMaterial({ color: 0x22ff88, transparent: true, opacity: 0.68, side: THREE.DoubleSide });
    const matMfd     = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
    const matMfdGrn  = new THREE.MeshBasicMaterial({ color: 0x2de08b });
    const matTire    = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.94 });
    const matRedL    = new THREE.MeshBasicMaterial({ color: 0xff2233 });
    const matGrnL    = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
    const matWhtL    = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const matGlowWin = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
    const matMisWht  = new THREE.MeshStandardMaterial({ color: 0xe8edf2, roughness: 0.35, metalness: 0.30 });
    const matMisGrey = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.45 });
    const matRoundel = new THREE.MeshBasicMaterial({ color: (planeId === "su25" || planeId === "su34") ? 0xdc2626 : (planeId === "falke140" ? 0x00e5ff : 0xfacc15) });
    const matBeam    = new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });

    const props = [];
    const afterburners = [];
    const vtolNozzles = [];
    const vtolDoors = [];
    const ailerons = [];
    const elevators = [];
    const rudders = [];
    const airbrakes = [];   // { mesh, axis, openAngle }
    const gearLegs = [];    // { lowerGrp, role: 'nose'|'left'|'right', baseY, travel }
    const fuelVisuals = []; // internal fuel bladder fill meshes
    const gearGroup = new THREE.Group();
    const navLightsGroup = new THREE.Group();
    navLightsGroup.visible = false;
    exteriorGroup.add(gearGroup);
    root.add(navLightsGroup);

    // Helper: Articulated Spring-Damper Oleo Gear Leg (Lower piston + tire physically compresses on landing!)
    const addOleoGear = (x, yTop, z, h, wheelR = 0.38, dualWheel = false, role = "nose") => {
      const gLeg = new THREE.Group();
      gLeg.position.set(x, yTop, z);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, h * 0.56, 8), matDark);
      upper.position.y = -h * 0.28; gLeg.add(upper);
      const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, h * 0.65, 6), matTi);
      brace.position.set(0, -h * 0.32, -0.28); brace.rotation.x = 0.42; gLeg.add(brace);
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.06, h * 0.54, 0.64), matBodyAlt);
      door.position.set(x >= 0 ? 0.18 : -0.18, -h * 0.26, 0); gLeg.add(door);

      // Animated spring-damper lower oleo piston + scissor torque link + dual/single tires!
      const lowerGrp = new THREE.Group();
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, h * 0.52, 8), matChrome);
      piston.position.y = -h * 0.72; lowerGrp.add(piston);
      const torque = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.22), matTi);
      torque.position.set(0, -h * 0.68, -0.14); lowerGrp.add(torque);
      const offs = dualWheel ? [-0.24, 0.24] : [0];
      for (const ox of offs) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(wheelR, wheelR, 0.26, 14), matTire);
        wh.rotation.z = Math.PI * 0.5; wh.position.set(ox, -h, 0); lowerGrp.add(wh);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(wheelR * 0.50, wheelR * 0.50, 0.29, 10), matChrome);
        hub.rotation.z = Math.PI * 0.5; hub.position.set(ox, -h, 0); lowerGrp.add(hub);
      }
      gLeg.add(lowerGrp);
      gearGroup.add(gLeg);
      gearLegs.push({ lowerGrp, role, travel: Math.min(0.45, h * 0.28) });
    };

    // Helper: Aviation-Standard Nav Lights + Anti-Collision Beacon + Volumetric Landing Beam Cones!
    const addNavLights = (wingHalf, wingY, wingZ, tailZ, tailY, noseZ, noseY = -0.35) => {
      const lRed = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), matRedL);
      lRed.position.set(wingHalf, wingY, wingZ); navLightsGroup.add(lRed);
      const lGrn = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), matGrnL);
      lGrn.position.set(-wingHalf, wingY, wingZ); navLightsGroup.add(lGrn);
      const lTail = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), matWhtL);
      lTail.position.set(0, tailY, tailZ); navLightsGroup.add(lTail);
      const lBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), matRedL);
      lBeacon.position.set(0, tailY * 0.45, 0); navLightsGroup.add(lBeacon);
      const lNose = new THREE.Mesh(new THREE.SphereGeometry(0.30, 8, 8), matWhtL);
      lNose.position.set(0, noseY, noseZ); navLightsGroup.add(lNose);
      // Visible 78m volumetric headlight cone extending forward when Lights [L] are ON!
      const beam = new THREE.Mesh(new THREE.ConeGeometry(8.5, 78, 12, 1, true), matBeam);
      beam.rotation.x = -Math.PI * 0.5 + 0.08;
      beam.position.set(0, noseY - 2.6, noseZ + 39);
      navLightsGroup.add(beam);
      navLightsGroup.userData.beacon = lBeacon;
    };

    // Helper: MUSEUM-GRADE DETAILED COCKPIT INTERIOR (Dashboard, Glowing MFDs, Stick, Throttle, HUD, Seats!)
    const addDetailedCockpit = (zSeat, ySeat, isMilitary = true, layout = "single") => {
      // layout: "single" | "tandem" | "side_by_side" (Su-34 Fullback!)
      const tub = new THREE.Mesh(new THREE.BoxGeometry(layout === "side_by_side" ? 1.85 : 1.05, 0.55, layout === "tandem" ? 3.8 : 2.15), matDark);
      tub.position.set(0, ySeat - 0.12, zSeat - (layout === "tandem" ? 0.65 : 0));
      root.add(tub);

      const positions = layout === "side_by_side"
        ? [{ x: 0.44, z: zSeat }, { x: -0.44, z: zSeat }]
        : (layout === "tandem" ? [{ x: 0, z: zSeat }, { x: 0, z: zSeat - 1.65 }] : [{ x: 0, z: zSeat }]);

      for (let i = 0; i < positions.length; i++) {
        const ps = positions[i];
        // Sculpted Ejection Seat + Headrest + Side Bolsters + Harness Straps
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.92, 0.34), matDark);
        seat.position.set(ps.x, ySeat + 0.22, ps.z - 0.20); root.add(seat);
        const headRest = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.26), matAcc);
        headRest.position.set(ps.x, ySeat + 0.72, ps.z - 0.18); root.add(headRest);
        // Pilot Torso + Flight Helmet + Tinted Visor + Oxygen Mask
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.30), isMilitary ? matBodyAlt : matAcc);
        torso.position.set(ps.x, ySeat + 0.12, ps.z + 0.02); root.add(torso);
        const helm = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), isMilitary ? matMisWht : matDark);
        helm.position.set(ps.x, ySeat + 0.52, ps.z + 0.04); root.add(helm);
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.13, 0.20), matDark);
        visor.position.set(ps.x, ySeat + 0.54, ps.z + 0.16); root.add(visor);
        // Center Control Stick & Left Throttle Quadrant!
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.42, 6), matChrome);
        stick.position.set(ps.x, ySeat + 0.18, ps.z + 0.42); stick.rotation.x = -0.18; root.add(stick);
        const thr = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.18, 0.24), matTi);
        thr.position.set(ps.x + 0.34, ySeat + 0.16, ps.z + 0.34); root.add(thr);
        // Glareshield Instrument Panel + Dual Glowing Multi-Function Displays (MFDs)!
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.38), matDark);
        dash.position.set(ps.x, ySeat + 0.28, ps.z + 0.76); root.add(dash);
        const mfd1 = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.18), matMfd);
        mfd1.position.set(ps.x + 0.17, ySeat + 0.31, ps.z + 0.56); mfd1.rotation.y = Math.PI; root.add(mfd1);
        const mfd2 = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.18), matMfdGrn);
        mfd2.position.set(ps.x - 0.17, ySeat + 0.31, ps.z + 0.56); mfd2.rotation.y = Math.PI; root.add(mfd2);
        if (isMilitary && i === 0) {
          const hud = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.30), matHud);
          hud.position.set(ps.x, ySeat + 0.56, ps.z + 0.78); hud.rotation.x = -0.30; root.add(hud);
        }
      }
    };

    // Helper: INTERNAL X-RAY ENGINEERING MODULES [X] (Engines, Fuel Tanks, Nose Radar, Ammo Drum, Hydraulics!)
    const addInternalXrayModules = (cfg) => {
      const mEng = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x7c2d12, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.7 });
      const mFuelOut = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.32, roughness: 0.2 });
      const mFuelIn  = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const mRadar   = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x713f12, emissiveIntensity: 0.5, metalness: 0.85, roughness: 0.25 });
      const mAmmo    = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.45, metalness: 0.6 });
      const mHyd     = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x14532d, emissiveIntensity: 0.45 });

      // 1. Engine Core(s) — Twin Turbofans OR Single Radial Engine Block
      const engXs = cfg.twinEng ? [-cfg.engX, cfg.engX] : [0];
      for (const ex of engXs) {
        const core = new THREE.Mesh(new THREE.CylinderGeometry(cfg.engR, cfg.engR * 0.88, cfg.engLen, 12), mEng);
        core.rotation.x = Math.PI * 0.5; core.position.set(ex, cfg.engY, cfg.engZ);
        internalGroup.add(core);
        const comp = new THREE.Mesh(new THREE.TorusGeometry(cfg.engR * 0.92, 0.08, 6, 12), matChrome);
        comp.position.set(ex, cfg.engY, cfg.engZ + cfg.engLen * 0.42);
        internalGroup.add(comp);
      }

      // 2. Center & Wing Fuel Bladders (Visually shrink as fuel burns!)
      const tankShell = new THREE.Mesh(new THREE.BoxGeometry(cfg.fuelW, cfg.fuelH, cfg.fuelL), mFuelOut);
      tankShell.position.set(0, cfg.fuelY, cfg.fuelZ);
      internalGroup.add(tankShell);
      const tankFill = new THREE.Mesh(new THREE.BoxGeometry(cfg.fuelW * 0.92, cfg.fuelH * 0.90, cfg.fuelL * 0.94), mFuelIn);
      tankFill.position.set(0, cfg.fuelY, cfg.fuelZ);
      internalGroup.add(tankFill);
      fuelVisuals.push(tankFill);

      // Wing Fuel Cells
      for (const s of [-1, 1]) {
        const wCell = new THREE.Mesh(new THREE.BoxGeometry(cfg.wingFuelSpan, 0.16, 1.05), mFuelIn);
        wCell.position.set(s * (cfg.wingFuelSpan * 0.65 + 1.0), cfg.wingY, cfg.fuelZ - 0.4);
        internalGroup.add(wCell);
        fuelVisuals.push(wCell);
      }

      // 3. Nose Radar Dish & Avionics Bay
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.18, 0.34, 14), mRadar);
      dish.rotation.x = Math.PI * 0.5; dish.position.set(0, cfg.engY, cfg.radarZ);
      internalGroup.add(dish);
      const avBox = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.42, 1.25), mHyd);
      avBox.position.set(0, cfg.engY - 0.12, cfg.radarZ - 1.3);
      internalGroup.add(avBox);

      // 4. Rotary Cannon Drum & Feed Chute (Military Aircraft Only!)
      if (sp.military) {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.35, 10), mAmmo);
        drum.rotation.x = Math.PI * 0.5; drum.position.set(-0.45, cfg.engY - 0.15, cfg.radarZ - 2.6);
        internalGroup.add(drum);
      }
    };

    const addPropeller = (x, y, z, bladeR = 1.65, blades = 4) => {
      const pGrp = new THREE.Group();
      pGrp.position.set(x, y, z);
      const hub = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.62, 12), matChrome);
      hub.rotation.x = Math.PI * 0.5; hub.position.z = 0.18; pGrp.add(hub);
      const matTip = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      for (let b = 0; b < blades; b++) {
        const ang = (b * Math.PI * 2) / blades;
        const bWrap = new THREE.Group();
        bWrap.rotation.z = ang;
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.20, bladeR, 0.045), matDark);
        bl.position.y = bladeR * 0.52; bl.rotation.y = 0.22; bWrap.add(bl);
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.22, 0.05), matTip);
        tip.position.y = bladeR * 0.96; tip.rotation.y = 0.22; bWrap.add(tip);
        pGrp.add(bWrap);
      }
      exteriorGroup.add(pGrp);
      props.push(pGrp);
    };

    const addJetNozzle = (x, y, z, r = 0.46, len = 3.4, burnColor = 0xff7b1a, innerColor = 0x93c5fd) => {
      const nGrp = new THREE.Group();
      nGrp.position.set(x, y, z);
      const outer = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 0.88, 1.05, 14), matTi);
      outer.rotation.x = Math.PI * 0.5; outer.userData.thermalHot = true; nGrp.add(outer);
      const petals = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.78, 0.52, 12), matDark);
      petals.rotation.x = Math.PI * 0.5; petals.position.z = -0.68; petals.userData.thermalHot = true; nGrp.add(petals);
      const glowRing = new THREE.Mesh(new THREE.RingGeometry(r * 0.25, r * 0.72, 12), new THREE.MeshBasicMaterial({ color: burnColor, side: THREE.DoubleSide }));
      glowRing.position.z = -0.82; glowRing.userData.thermalHot = true; nGrp.add(glowRing);
      const coneOut = new THREE.Mesh(
        new THREE.ConeGeometry(r * 0.82, len, 12),
        new THREE.MeshBasicMaterial({ color: burnColor, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      coneOut.rotation.x = -Math.PI * 0.5; coneOut.position.z = -0.95 - len * 0.48; nGrp.add(coneOut);
      const coneIn = new THREE.Mesh(
        new THREE.ConeGeometry(r * 0.42, len * 0.65, 10),
        new THREE.MeshBasicMaterial({ color: innerColor, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      coneIn.rotation.x = -Math.PI * 0.5; coneIn.position.z = -0.95 - len * 0.30; nGrp.add(coneIn);
      exteriorGroup.add(nGrp);
      afterburners.push(coneOut, coneIn);
      return nGrp;
    };

    // Helper: FLUSH SWEPT TRAILING-EDGE HINGED CONTROL SURFACE (Ailerons, Flaps, Elevators — ZERO Wing Clipping!)
    // Computes exact hinge line along wing's swept trailing edge from span fraction f0 to f1, hinging smoothly outward!
    const addWingTrailingSurface = (wX, wY, wZ, s, rootChord, tipChord, span, sweepBack, f0, f1, chord, thick, mat, dihedralZ = 0) => {
      const ptAt = (f) => ({
        x: wX + s * span * f,
        y: wY + Math.sin(dihedralZ) * (s * span * f),
        z: wZ + (-rootChord * 0.5) * (1 - f) + (-tipChord * 0.5 - sweepBack) * f
      });
      let p0 = ptAt(f0), p1 = ptAt(f1);
      if (p0.x > p1.x) { const t = p0; p0 = p1; p1 = t; }
      const dx = p1.x - p0.x, dy = p1.y - p0.y, dz = p1.z - p0.z;
      const len = Math.hypot(dx, dz);
      const alignGrp = new THREE.Group();
      alignGrp.position.set((p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5, (p0.z + p1.z) * 0.5);
      alignGrp.rotation.y = -Math.atan2(dz, dx);
      if (dihedralZ !== 0) alignGrp.rotation.z = dihedralZ;
      const hinge = new THREE.Group();
      const surf = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.25, len - 0.06), thick, chord), mat);
      surf.position.set(0, 0, -chord * 0.52); // Extends cleanly BACKWARD behind the swept trailing edge!
      hinge.add(surf);
      alignGrp.add(hinge);
      exteriorGroup.add(alignGrp);
      return hinge;
    };

    // Helper: FLUSH SWEPT/CANTED VERTICAL FIN TRAILING-EDGE RUDDER (ZERO Fin Clipping!)
    const addFinTrailingRudder = (fX, fY, fZ, rootChord, tipChord, height, sweepBack, chord, thick, mat, cantZ = 0) => {
      // Fin trailing edge runs from (y=0, z = fZ - rootChord*0.5) to (y=height, z = fZ + rootChord*0.5 - sweepBack - tipChord)
      const zBot = -rootChord * 0.5;
      const zTop = rootChord * 0.5 - sweepBack - tipChord;
      const fBase = new THREE.Group();
      fBase.position.set(fX, fY, fZ);
      fBase.rotation.z = cantZ;
      const midY = height * 0.46;
      const zAtMid = zBot + (zTop - zBot) * 0.46;
      const dzEdge = zTop - zBot;
      const tiltX = Math.atan2(dzEdge, height); // Exact backward sweep angle of fin trailing edge!
      const align = new THREE.Group();
      align.position.set(0, midY, zAtMid);
      align.rotation.x = tiltX;
      const hinge = new THREE.Group();
      const rLen = Math.hypot(height, dzEdge) * 0.78;
      const rMesh = new THREE.Mesh(new THREE.BoxGeometry(thick, rLen, chord), mat);
      rMesh.position.set(0, 0, -chord * 0.52); // Extends cleanly BACKWARD behind vertical fin!
      hinge.add(rMesh);
      align.add(hinge);
      fBase.add(align);
      exteriorGroup.add(fBase);
      return hinge;
    };

    const addUnderwingMissile = (x, y, z, kind = "aam") => {
      const mGrp = new THREE.Group();
      mGrp.position.set(x, y, z);
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 1.35), matDark);
      pylon.position.y = 0.22; mGrp.add(pylon);
      const isAgm = (kind === "agm");
      const r = isAgm ? 0.145 : 0.095;
      const l = isAgm ? 2.55 : 2.95;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 8), isAgm ? matMisGrey : matMisWht);
      body.rotation.x = Math.PI * 0.5; mGrp.add(body);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(r, isAgm ? 0.42 : 0.52, 8), isAgm ? matDark : matMisWht);
      nose.rotation.x = Math.PI * 0.5; nose.position.z = l * 0.5 + (isAgm ? 0.21 : 0.26); mGrp.add(nose);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.03, r * 1.03, 0.18, 8), new THREE.MeshBasicMaterial({ color: isAgm ? 0xf59e0b : 0x38bdf8 }));
      band.rotation.x = Math.PI * 0.5; band.position.z = l * 0.26; mGrp.add(band);
      for (let f = 0; f < 2; f++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(r * 4.2, 0.03, 0.42), matDark);
        fin.rotation.z = f * Math.PI * 0.5; fin.position.z = -l * 0.38; mGrp.add(fin);
      }
      exteriorGroup.add(mGrp);
    };

    // Helper: Animated Dorsal Speedbrake Panel (opens when holding [SPACE] in air!)
    const addDorsalAirbrake = (x, y, z, w, len) => {
      const piv = new THREE.Group();
      piv.position.set(x, y, z + len * 0.5);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(w, 0.10, len), matAcc);
      panel.position.z = -len * 0.5;
      piv.add(panel);
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, len * 0.45, 6), matChrome);
      strut.position.set(0, -0.22, -len * 0.55); strut.rotation.x = 0.65;
      piv.add(strut);
      exteriorGroup.add(piv);
      airbrakes.push({ mesh: piv, axis: "x", openAngle: 0.88 });
    };

    // ========================================================================
    // 1. ANTONOV AN-2 "KUKURUZNIK" BUSH BIPLANE
    // ========================================================================
    if (planeId === "an2") {
      const fuseMid = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.98, 5.4), matBody);
      fuseMid.position.set(0, 0.56, 1.2); fuseMid.castShadow = true; exteriorGroup.add(fuseMid);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.28, 5.45), matAcc);
      stripe.position.set(0, 0.42, 1.2); exteriorGroup.add(stripe);
      const tailBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.36, 5.8, 10), matBody);
      tailBoom.rotation.x = Math.PI * 0.5; tailBoom.position.set(0, 0.58, -4.35); tailBoom.castShadow = true; exteriorGroup.add(tailBoom);
      const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.98, 1.55, 14), matAcc);
      cowl.rotation.x = Math.PI * 0.5; cowl.position.set(0, 0.52, 4.65); cowl.userData.thermalHot = true; exteriorGroup.add(cowl);
      const cowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.12, 8, 16), matChrome);
      cowlRim.position.set(0, 0.52, 5.42); cowlRim.userData.thermalHot = true; exteriorGroup.add(cowlRim);
      for (let c = 0; c < 9; c++) {
        const a = (c / 9) * Math.PI * 2;
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.52, 6), matDark);
        cyl.position.set(Math.cos(a) * 0.46, 0.52 + Math.sin(a) * 0.46, 5.25); cyl.rotation.z = a - Math.PI * 0.5; cyl.userData.thermalHot = true; exteriorGroup.add(cyl);
      }
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.86, 2.05), matGlass);
      cab.position.set(0, 1.62, 2.65); exteriorGroup.add(cab);
      addDetailedCockpit(2.45, 1.22, false, "single");
      for (const side of [-1, 1]) {
        for (let w = 0; w < 4; w++) {
          const ph = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 10), matGlass);
          ph.rotation.z = Math.PI * 0.5; ph.position.set(side * 0.90, 0.85, 0.65 - w * 0.92); exteriorGroup.add(ph);
        }
      }
      for (const s of [-1, 1]) {
        const wUp = this._makeExtrudedWing(2.35, 1.95, 8.8, 0.35, 0.22, matBody);
        wUp.scale.x = s; wUp.position.set(0, 2.38, 1.75); exteriorGroup.add(wUp);
        const wTip = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.25, 1.95), matAcc);
        wTip.position.set(s * 8.4, 2.46, 1.42); exteriorGroup.add(wTip);
        const ail = addWingTrailingSurface(0, 2.48, 1.75, s, 2.35, 1.95, 8.8, 0.35, 0.52, 0.92, 0.48, 0.12, matAcc);
        ailerons.push({ mesh: ail, side: s });
        const flap = addWingTrailingSurface(0, -0.09, 1.28, s, 1.90, 1.65, 6.9, 0.25, 0.16, 0.62, 0.48, 0.12, matBodyAlt);
        airbrakes.push({ mesh: flap, axis: "x", openAngle: -0.72 });
        const wLo = this._makeExtrudedWing(1.90, 1.65, 6.9, 0.25, 0.18, matBodyAlt);
        wLo.scale.x = s; wLo.position.set(0, -0.18, 1.28); exteriorGroup.add(wLo);
        for (const sx of [2.4, 5.4]) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 2.58, 6), matDark);
          st.position.set(s * sx, 1.10, 1.52); exteriorGroup.add(st);
        }
        const wire1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 3.85, 4), matChrome);
        wire1.position.set(s * 3.9, 1.10, 1.52); wire1.rotation.z = s * 0.84; exteriorGroup.add(wire1);
        const wire2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 3.85, 4), matChrome);
        wire2.position.set(s * 3.9, 1.10, 1.52); wire2.rotation.z = -s * 0.84; exteriorGroup.add(wire2);
      }
      const vFin = this._makeExtrudedTailFin(2.35, 1.15, 2.95, 0.72, 0.20, matAcc);
      vFin.position.set(0, 0.72, -6.35); exteriorGroup.add(vFin);
      const rud = addFinTrailingRudder(0, 0.72, -6.35, 2.35, 1.15, 2.95, 0.72, 0.66, 0.15, matBody);
      rudders.push(rud);
      for (const s of [-1, 1]) {
        const hSt = this._makeExtrudedWing(1.45, 0.95, 2.85, 0.22, 0.14, matBody);
        hSt.scale.x = s; hSt.position.set(0, 0.95, -6.5); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(0, 1.02, -6.5, s, 1.45, 0.95, 2.85, 0.22, 0.10, 0.95, 0.44, 0.10, matAcc);
        elevators.push({ mesh: elev, isCanard: false });
      }
      addPropeller(0, 0.52, 5.58, 1.82, 4);
      addOleoGear( 1.78, -0.25, 2.15, 1.80, 0.48, false, "left");
      addOleoGear(-1.78, -0.25, 2.15, 1.80, 0.48, false, "right");
      addOleoGear( 0.0,  -0.05, -6.7, 0.92, 0.24, false, "nose");
      addNavLights(8.85, 2.48, 1.45, -7.85, 3.65, 5.45, 0.1);
      addInternalXrayModules({ twinEng: false, engX: 0, engR: 0.68, engLen: 1.5, engY: 0.52, engZ: 4.5, fuelW: 1.2, fuelH: 0.5, fuelL: 2.2, fuelY: 0.35, fuelZ: 0.8, wingFuelSpan: 3.0, wingY: 2.38, radarZ: 3.4 });

    // ========================================================================
    // 2. DHC-2 "PELIKAN" AMPHIBIOUS FLOATPLANE
    // ========================================================================
    } else if (planeId === "pelikan") {
      const fuse = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.66, 4.8), matBody);
      fuse.position.set(0, 0.88, 0.95); fuse.castShadow = true; exteriorGroup.add(fuse);
      const tailCone = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.28, 4.8, 10), matBody);
      tailCone.rotation.x = Math.PI * 0.5; tailCone.position.set(0, 0.92, -3.75); exteriorGroup.add(tailCone);
      const cheat = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.28, 4.85), matAcc);
      cheat.position.set(0, 0.64, 0.95); exteriorGroup.add(cheat);
      const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.80, 1.45, 14), matAcc);
      cowl.rotation.x = Math.PI * 0.5; cowl.position.set(0, 0.85, 4.05); cowl.userData.thermalHot = true; exteriorGroup.add(cowl);
      const cowlLip = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.09, 8, 14), matChrome);
      cowlLip.position.set(0, 0.85, 4.78); cowlLip.userData.thermalHot = true; exteriorGroup.add(cowlLip);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.78, 2.65), matGlass);
      cab.position.set(0, 1.42, 1.45); exteriorGroup.add(cab);
      addDetailedCockpit(1.65, 1.02, false, "single");
      for (const s of [-1, 1]) {
        const w = this._makeExtrudedWing(2.15, 1.72, 7.25, 0.18, 0.22, matBody);
        w.scale.x = s; w.position.set(0, 1.82, 1.25); exteriorGroup.add(w);
        const wTip = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.25, 1.72), matAcc);
        wTip.position.set(s * 6.95, 1.90, 1.08); exteriorGroup.add(wTip);
        const ail = addWingTrailingSurface(0, 1.93, 1.25, s, 2.15, 1.72, 7.25, 0.18, 0.54, 0.92, 0.42, 0.11, matAcc);
        ailerons.push({ mesh: ail, side: s });
        const flap = addWingTrailingSurface(0, 1.93, 1.25, s, 2.15, 1.72, 7.25, 0.18, 0.14, 0.52, 0.44, 0.11, matBodyAlt);
        airbrakes.push({ mesh: flap, axis: "x", openAngle: -0.72 });
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.35, 6), matDark);
        strut.position.set(s * 2.15, 1.05, 1.20); strut.rotation.z = s * 0.95; exteriorGroup.add(strut);
      }
      const vFin = this._makeExtrudedTailFin(1.95, 0.85, 2.55, 0.62, 0.18, matAcc);
      vFin.position.set(0, 1.05, -5.2); exteriorGroup.add(vFin);
      const rud = addFinTrailingRudder(0, 1.05, -5.2, 1.95, 0.85, 2.55, 0.62, 0.58, 0.13, matBody);
      rudders.push(rud);
      for (const s of [-1, 1]) {
        const hSt = this._makeExtrudedWing(1.25, 0.82, 2.45, 0.18, 0.12, matBody);
        hSt.scale.x = s; hSt.position.set(0, 1.25, -5.3); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(0, 1.31, -5.3, s, 1.25, 0.82, 2.45, 0.18, 0.10, 0.95, 0.38, 0.09, matAcc);
        elevators.push({ mesh: elev, isCanard: false });
      }
      for (const fx of [-1.58, 1.58]) {
        const flt = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.68, 6.6), matBody);
        flt.position.set(fx, -1.28, 0.65); flt.castShadow = true; exteriorGroup.add(flt);
        const deck = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.10, 6.6), matAcc);
        deck.position.set(fx, -0.92, 0.65); exteriorGroup.add(deck);
        const bow = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.48, 8), matAcc);
        bow.rotation.x = Math.PI * 0.5; bow.position.set(fx, -1.25, 4.65); exteriorGroup.add(bow);
        const stern = new THREE.Mesh(new THREE.ConeGeometry(0.40, 1.15, 6), matBodyAlt);
        stern.rotation.x = -Math.PI * 0.5; stern.position.set(fx, -1.25, -3.15); exteriorGroup.add(stern);
        const wRud = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.38), matDark);
        wRud.position.set(fx, -1.45, -3.65); exteriorGroup.add(wRud);
        for (const fz of [-0.85, 2.15]) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.95, 6), matDark);
          st.position.set(fx * 0.78, -0.28, fz); st.rotation.z = fx > 0 ? 0.26 : -0.26; exteriorGroup.add(st);
        }
        addOleoGear(fx, -1.48, 1.25, 0.60, 0.28, false, fx > 0 ? "left" : "right");
        addOleoGear(fx, -1.48, -1.55, 0.60, 0.22, false, "nose");
      }
      for (const fz of [-0.85, 2.15]) {
        const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.16, 6), matTi);
        cross.rotation.z = Math.PI * 0.5; cross.position.set(0, -0.95, fz); exteriorGroup.add(cross);
      }
      addPropeller(0, 0.85, 4.88, 1.56, 3);
      addNavLights(7.35, 1.92, 1.08, -6.38, 3.55, 4.78, 0.4);
      addInternalXrayModules({ twinEng: false, engX: 0, engR: 0.58, engLen: 1.4, engY: 0.85, engZ: 3.9, fuelW: 1.05, fuelH: 0.42, fuelL: 2.0, fuelY: 0.48, fuelZ: 0.5, wingFuelSpan: 2.6, wingY: 1.82, radarZ: 2.9 });

    // ========================================================================
    // 3. ZOLOTOY "SOKOL-700" EXECUTIVE BIZJET
    // ========================================================================
    } else if (planeId === "sokol700") {
      const fuse = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.18, 14.6, 18), matBody);
      fuse.rotation.x = Math.PI * 0.5; fuse.position.set(0, 0.48, 0.2); fuse.castShadow = true; exteriorGroup.add(fuse);
      const nose1 = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 1.16, 2.4, 16), matBody);
      nose1.rotation.x = Math.PI * 0.5; nose1.position.set(0, 0.44, 8.7); exteriorGroup.add(nose1);
      const nose2 = new THREE.Mesh(new THREE.ConeGeometry(0.74, 2.5, 16), matBodyAlt);
      nose2.rotation.x = Math.PI * 0.5; nose2.position.set(0, 0.36, 11.15); exteriorGroup.add(nose2);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(1.18, 4.8, 14), matBody);
      tail.rotation.x = -Math.PI * 0.5; tail.position.set(0, 0.58, -9.5); exteriorGroup.add(tail);
      const goldBand = new THREE.Mesh(new THREE.CylinderGeometry(1.20, 1.20, 14.4, 18, 1, true), matAcc);
      goldBand.rotation.x = Math.PI * 0.5; goldBand.scale.set(1.0, 1.0, 0.16);
      goldBand.position.set(0, 0.36, 0.2); exteriorGroup.add(goldBand);
      for (const s of [-1, 1]) {
        for (let w = 0; w < 6; w++) {
          const win = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.52), matGlowWin);
          win.position.set(s * 1.15, 0.72, 4.6 - w * 1.42); exteriorGroup.add(win);
        }
      }
      const cockpit = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 1.08, 1.85, 12, 1, false, -Math.PI * 0.38, Math.PI * 0.76), matGlass);
      cockpit.rotation.x = Math.PI * 0.36; cockpit.position.set(0, 1.04, 7.65); exteriorGroup.add(cockpit);
      addDetailedCockpit(7.05, 0.62, false, "single");
      for (const s of [-1, 1]) {
        const w = this._makeExtrudedWing(3.4, 1.25, 9.4, 2.95, 0.24, matBody);
        w.scale.x = s; w.position.set(s * 0.75, 0.02, 0.85); exteriorGroup.add(w);
        const wl = this._makeExtrudedTailFin(1.22, 0.52, 1.85, 0.65, 0.12, matAcc);
        wl.position.set(s * 10.1, 0.08, -2.05); wl.rotation.z = -s * 0.24; exteriorGroup.add(wl);
        const ail = addWingTrailingSurface(s * 0.75, 0.14, 0.85, s, 3.4, 1.25, 9.4, 2.95, 0.62, 0.94, 0.42, 0.10, matBodyAlt);
        ailerons.push({ mesh: ail, side: s });
        const spoiler = addWingTrailingSurface(s * 0.75, 0.14, 0.85, s, 3.4, 1.25, 9.4, 2.95, 0.16, 0.58, 0.50, 0.10, matAcc);
        airbrakes.push({ mesh: spoiler, axis: "x", openAngle: -0.68 });
        for (const fx of [3.2, 5.6]) {
          const fair = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.35, 8), matBodyAlt);
          fair.rotation.x = -Math.PI * 0.5; fair.position.set(s * fx, -0.14, -1.2 - fx * 0.22); exteriorGroup.add(fair);
        }
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 1.8), matBodyAlt);
        pylon.position.set(s * 1.25, 0.92, -5.2); exteriorGroup.add(pylon);
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.52, 3.6, 14), matBodyAlt);
        pod.rotation.x = Math.PI * 0.5; pod.position.set(s * 1.88, 0.96, -5.5); pod.userData.thermalHot = true; exteriorGroup.add(pod);
        const lip = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.075, 8, 16), matChrome);
        lip.position.set(s * 1.88, 0.96, -3.72); exteriorGroup.add(lip);
        addJetNozzle(s * 1.88, 0.96, -7.25, 0.42, 2.2, 0xffa94d, 0xffffff);
      }
      const vFin = this._makeExtrudedTailFin(3.15, 1.55, 3.95, 1.85, 0.24, matAcc);
      vFin.position.set(0, 0.95, -8.35); exteriorGroup.add(vFin);
      const rud = addFinTrailingRudder(0, 0.95, -8.35, 3.15, 1.55, 3.95, 1.85, 0.62, 0.16, matBody);
      rudders.push(rud);
      for (const s of [-1, 1]) {
        const hSt = this._makeExtrudedWing(1.55, 0.85, 3.45, 0.95, 0.16, matBody);
        hSt.scale.x = s; hSt.position.set(0, 4.78, -10.15); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(0, 4.86, -10.15, s, 1.55, 0.85, 3.45, 0.95, 0.10, 0.94, 0.40, 0.10, matAcc);
        elevators.push({ mesh: elev, isCanard: false });
      }
      addOleoGear( 0.0, -0.52,  7.4, 1.48, 0.32, true, "nose");
      addOleoGear( 2.5, -0.42, -0.5, 1.58, 0.42, true, "left");
      addOleoGear(-2.5, -0.42, -0.5, 1.58, 0.42, true, "right");
      addNavLights(10.15, 0.95, -2.1, -11.2, 4.95, 12.2, 0.2);
      addInternalXrayModules({ twinEng: true, engX: 1.88, engR: 0.44, engLen: 3.1, engY: 0.96, engZ: -5.5, fuelW: 1.5, fuelH: 0.55, fuelL: 4.8, fuelY: 0.15, fuelZ: 0.2, wingFuelSpan: 4.2, wingY: 0.06, radarZ: 10.6 });

    // ========================================================================
    // 4. IRL SU-25SM "GRACH" (FROGFOOT) CLOSE-AIR-SUPPORT JET
    // ========================================================================
    } else if (planeId === "su25") {
      const fuse = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.52, 11.4), matBody);
      fuse.position.set(0, 0.44, -0.2); fuse.castShadow = true; exteriorGroup.add(fuse);
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.52, 7.6), matBodyAlt);
      spine.position.set(0, 1.32, -1.6); exteriorGroup.add(spine);
      const nose1 = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.92, 2.6, 8), matBody);
      nose1.rotation.x = Math.PI * 0.5; nose1.position.set(0, 0.38, 6.75); exteriorGroup.add(nose1);
      const noseTip = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.55, 8), matDark);
      noseTip.rotation.x = Math.PI * 0.5; noseTip.position.set(0, 0.30, 8.82); exteriorGroup.add(noseTip);
      const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 1.4, 6), matChrome);
      pitot.rotation.x = Math.PI * 0.5; pitot.position.set(0.32, 0.28, 9.45); exteriorGroup.add(pitot);
      const gunPod = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 2.2), matDark);
      gunPod.position.set(-0.42, -0.36, 4.4); exteriorGroup.add(gunPod);
      for (const gx of [-0.50, -0.34]) {
        const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.35, 6), matTi);
        brl.rotation.x = Math.PI * 0.5; brl.position.set(gx, -0.40, 5.75); exteriorGroup.add(brl);
      }
      const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 2.8, 10, 1, false, 0, Math.PI), matGlass);
      canopy.rotation.z = Math.PI * 0.5; canopy.rotation.y = Math.PI * 0.5;
      canopy.position.set(0, 1.24, 3.65); exteriorGroup.add(canopy);
      addDetailedCockpit(3.55, 1.05, true, "single");
      for (const s of [-1, 1]) {
        const nac = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.26, 6.8), matAcc);
        nac.position.set(s * 1.26, 0.36, -1.5); nac.castShadow = true; nac.userData.thermalHot = true; exteriorGroup.add(nac);
        const intake = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.04, 0.35), matDark);
        intake.position.set(s * 1.26, 0.38, 1.85); exteriorGroup.add(intake);
        const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.12, 0.72), matTi);
        splitter.position.set(s * 0.84, 0.38, 1.98); exteriorGroup.add(splitter);
        addJetNozzle(s * 1.26, 0.36, -5.05, 0.44, 3.3, 0xff7b1c, 0xfef08a);
        const w = this._makeExtrudedWing(3.1, 1.35, 6.45, 1.55, 0.26, matBody);
        w.scale.x = s; w.position.set(s * 0.82, 0.96, 0.35); w.rotation.z = -s * 0.055; exteriorGroup.add(w);
        const abPod = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, 2.25, 8), matDark);
        abPod.rotation.x = Math.PI * 0.5; abPod.position.set(s * 7.25, 0.62, -1.15); exteriorGroup.add(abPod);
        // Signature Su-25 Split Wingtip Airbrakes (hinged cleanly at pod mid-chord!)
        const abTopPiv = new THREE.Group(); abTopPiv.position.set(s * 7.25, 0.72, -1.25);
        const abTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 1.05), matAcc); abTop.position.z = -0.52; abTopPiv.add(abTop);
        exteriorGroup.add(abTopPiv); airbrakes.push({ mesh: abTopPiv, axis: "x", openAngle: 0.72 });
        const abBotPiv = new THREE.Group(); abBotPiv.position.set(s * 7.25, 0.52, -1.25);
        const abBot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 1.05), matAcc); abBot.position.z = -0.52; abBotPiv.add(abBot);
        exteriorGroup.add(abBotPiv); airbrakes.push({ mesh: abBotPiv, axis: "x", openAngle: -0.72 });
        const rnd = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 10), matRoundel);
        rnd.position.set(s * 4.9, 1.02, -0.55); exteriorGroup.add(rnd);
        const ail = addWingTrailingSurface(s * 0.82, 1.08, 0.35, s, 3.1, 1.35, 6.45, 1.55, 0.58, 0.94, 0.42, 0.11, matAcc, -s * 0.055);
        ailerons.push({ mesh: ail, side: s });
        addUnderwingMissile(s * 2.55, 0.38, 0.05, "agm");
        const rPod = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.95, 10), matTi);
        rPod.rotation.x = Math.PI * 0.5; rPod.position.set(s * 3.95, 0.28, -0.25); exteriorGroup.add(rPod);
        addUnderwingMissile(s * 5.35, 0.24, -0.58, "aam");
      }
      const vFin = this._makeExtrudedTailFin(2.95, 1.35, 3.45, 1.45, 0.24, matAcc);
      vFin.position.set(0, 1.05, -5.2); exteriorGroup.add(vFin);
      const rud = addFinTrailingRudder(0, 1.05, -5.2, 2.95, 1.35, 3.45, 1.45, 0.60, 0.16, matBody);
      rudders.push(rud);
      for (const s of [-1, 1]) {
        const hSt = this._makeExtrudedWing(1.55, 0.85, 2.65, 0.65, 0.14, matBody);
        hSt.scale.x = s; hSt.position.set(0, 0.78, -5.6); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(0, 0.85, -5.6, s, 1.55, 0.85, 2.65, 0.65, 0.12, 0.94, 0.38, 0.09, matAcc);
        elevators.push({ mesh: elev, isCanard: false });
      }
      addOleoGear( 0.0, -0.28,  5.2, 1.66, 0.34, false, "nose");
      addOleoGear( 2.1, -0.22, -0.8, 1.74, 0.44, false, "left");
      addOleoGear(-2.1, -0.22, -0.8, 1.74, 0.44, false, "right");
      addNavLights(7.35, 0.64, -1.15, -7.45, 4.45, 9.5, 0.1);
      addInternalXrayModules({ twinEng: true, engX: 1.26, engR: 0.42, engLen: 4.6, engY: 0.36, engZ: -2.0, fuelW: 1.35, fuelH: 0.65, fuelL: 4.5, fuelY: 0.52, fuelZ: -0.6, wingFuelSpan: 3.1, wingY: 0.92, radarZ: 7.4 });

    // ========================================================================
    // 5. IRL F-15E "STRIKE EAGLE" TWIN-TAIL SUPERSONIC FIGHTER-BOMBER
    // ========================================================================
    } else if (planeId === "f15e") {
      const fuse = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.18, 13.6), matBody);
      fuse.position.set(0, 0.36, -0.6); fuse.castShadow = true; exteriorGroup.add(fuse);
      const spine = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.56, 8.8), matBodyAlt);
      spine.position.set(0, 1.06, -1.2); exteriorGroup.add(spine);
      const nose1 = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 1.05, 3.6, 12), matBody);
      nose1.rotation.x = Math.PI * 0.5; nose1.position.set(0, 0.40, 7.9); exteriorGroup.add(nose1);
      const radome = new THREE.Mesh(new THREE.ConeGeometry(0.68, 3.2, 12), matDark);
      radome.rotation.x = Math.PI * 0.5; radome.position.set(0, 0.38, 11.3); exteriorGroup.add(radome);
      const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 1.25, 6), matChrome);
      pitot.rotation.x = Math.PI * 0.5; pitot.position.set(0, 0.38, 13.4); exteriorGroup.add(pitot);
      const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.64, 4.4, 12, 1, false, 0, Math.PI), matGlass);
      canopy.rotation.z = Math.PI * 0.5; canopy.rotation.y = Math.PI * 0.5;
      canopy.position.set(0, 1.02, 4.45); exteriorGroup.add(canopy);
      addDetailedCockpit(5.25, 0.84, true, "tandem");
      addDorsalAirbrake(0, 1.38, 0.1, 1.15, 2.8);
      for (const s of [-1, 1]) {
        const intake = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.12, 5.2), matAcc);
        intake.position.set(s * 1.52, 0.36, 2.95); intake.castShadow = true; exteriorGroup.add(intake);
        const inLip = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.96, 0.32), matDark);
        inLip.position.set(s * 1.52, 0.36, 5.52); inLip.rotation.x = -0.22; exteriorGroup.add(inLip);
        const cft = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.88, 6.2), matBodyAlt);
        cft.position.set(s * 1.72, 0.14, -1.6); exteriorGroup.add(cft);
        const w = this._makeExtrudedWing(4.85, 1.42, 5.25, 2.75, 0.20, matBody);
        w.scale.x = s; w.position.set(s * 1.55, 0.54, 0.45); exteriorGroup.add(w);
        const ail = addWingTrailingSurface(s * 1.55, 0.64, 0.45, s, 4.85, 1.42, 5.25, 2.75, 0.50, 0.94, 0.46, 0.09, matAcc);
        ailerons.push({ mesh: ail, side: s });
        const vFin = this._makeExtrudedTailFin(2.85, 1.18, 3.65, 1.48, 0.18, matAcc);
        vFin.position.set(s * 1.38, 0.92, -5.85); exteriorGroup.add(vFin);
        const tailTip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.45, 6), matDark);
        tailTip.rotation.x = Math.PI * 0.5; tailTip.position.set(s * 1.38, 4.55, -7.15); exteriorGroup.add(tailTip);
        const rud = addFinTrailingRudder(s * 1.38, 0.92, -5.85, 2.85, 1.18, 3.65, 1.48, 0.54, 0.14, matBody);
        rudders.push(rud);
        const hFin = this._makeExtrudedWing(2.15, 0.85, 2.65, 1.05, 0.14, matBody);
        hFin.scale.x = s; hFin.position.set(s * 1.45, 0.36, -6.65); exteriorGroup.add(hFin);
        elevators.push({ mesh: hFin, isCanard: false });
        addUnderwingMissile(s * 3.65, 0.06, -0.55, "aam");
        addUnderwingMissile(s * 2.35, -0.24, -1.15, "agm");
        addJetNozzle(s * 0.78, 0.36, -7.65, 0.50, 4.4, 0xff7b1a, 0x7dd3fc);
      }
      addOleoGear( 0.0, -0.24,  6.2, 1.76, 0.34, false, "nose");
      addOleoGear( 2.1, -0.22, -1.2, 1.78, 0.44, false, "left");
      addOleoGear(-2.1, -0.22, -1.2, 1.78, 0.44, false, "right");
      addNavLights(6.85, 0.62, -2.15, -8.35, 4.65, 12.8, 0.1);
      addInternalXrayModules({ twinEng: true, engX: 0.78, engR: 0.48, engLen: 5.8, engY: 0.36, engZ: -3.6, fuelW: 2.1, fuelH: 0.55, fuelL: 5.5, fuelY: 0.42, fuelZ: 0.6, wingFuelSpan: 3.4, wingY: 0.54, radarZ: 10.6 });

    // ========================================================================
    // 6. BRAND-NEW IRL SUKHOI SU-34 "FULLBACK" (HELLDUCK) FIGHTER-BOMBER!
    //    Iconic wide flat duckbill ("Platypus") nose, side-by-side twin cockpit,
    //    forward canards, giant rear radar tail-sting boom & twin canted fins!
    // ========================================================================
    } else if (planeId === "su34") {
      // Wide Blended Lifting-Body Center Fuselage + Thick Dorsal Spine
      const fuse = new THREE.Mesh(new THREE.BoxGeometry(3.25, 1.12, 13.8), matBody);
      fuse.position.set(0, 0.42, -0.5); fuse.castShadow = true; exteriorGroup.add(fuse);
      const spine = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.76, 9.6), matBodyAlt);
      spine.position.set(0, 1.15, 0.8); exteriorGroup.add(spine);
      // Iconic Su-34 Wide Flat Chined Duckbill ("Platypus") Nose!
      const duckMid = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.82, 4.6), matBody);
      duckMid.position.set(0, 0.48, 8.4); exteriorGroup.add(duckMid);
      const duckBill = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 1.15, 3.8, 12), matBodyAlt);
      duckBill.rotation.x = Math.PI * 0.5; duckBill.scale.set(1.25, 1.0, 0.46);
      duckBill.position.set(0, 0.36, 12.2); exteriorGroup.add(duckBill);
      const noseCap = new THREE.Mesh(new THREE.SphereGeometry(0.54, 10, 8), matMisWht);
      noseCap.scale.set(1.15, 0.46, 1.65); noseCap.position.set(0, 0.36, 14.1); exteriorGroup.add(noseCap);
      // Wide Side-by-Side Twin-Seat Armored Canopy + Dual Side-by-Side Cockpit!
      const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.06, 3.5, 14, 1, false, 0, Math.PI), matGlass);
      canopy.rotation.z = Math.PI * 0.5; canopy.rotation.y = Math.PI * 0.5;
      canopy.scale.set(1.0, 0.76, 1.0); canopy.position.set(0, 1.18, 6.2); exteriorGroup.add(canopy);
      addDetailedCockpit(6.35, 0.92, true, "side_by_side");
      // Iconic Giant Central Rear Radar Tail-Sting Boom extending past the engines!
      const sting = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.30, 6.4, 12), matBodyAlt);
      sting.rotation.x = Math.PI * 0.5; sting.position.set(0, 0.58, -9.2); exteriorGroup.add(sting);
      const stingCap = new THREE.Mesh(new THREE.ConeGeometry(0.30, 1.2, 10), matMisWht);
      stingCap.rotation.x = -Math.PI * 0.5; stingCap.position.set(0, 0.58, -12.9); exteriorGroup.add(stingCap);
      addDorsalAirbrake(0, 1.56, 0.2, 1.35, 2.9);

      for (const s of [-1, 1]) {
        const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.64, 9.2, 12), matAcc);
        nac.rotation.x = Math.PI * 0.5; nac.position.set(s * 1.15, 0.14, -3.2); nac.userData.thermalHot = true; exteriorGroup.add(nac);
        const intake = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.88, 2.2), matDark);
        intake.position.set(s * 1.32, 0.08, 2.4); exteriorGroup.add(intake);
        addJetNozzle(s * 1.15, 0.16, -8.15, 0.54, 4.6, 0xff7b1a, 0x7dd3fc);
        const canard = this._makeExtrudedWing(1.55, 0.52, 2.35, 0.82, 0.12, matAcc);
        canard.scale.x = s; canard.position.set(s * 1.48, 0.68, 4.85); exteriorGroup.add(canard);
        elevators.push({ mesh: canard, isCanard: true });
        const w = this._makeExtrudedWing(5.2, 1.45, 5.85, 3.15, 0.22, matBody);
        w.scale.x = s; w.position.set(s * 1.55, 0.48, 0.95); exteriorGroup.add(w);
        const ecmPod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.6, 8), matDark);
        ecmPod.rotation.x = Math.PI * 0.5; ecmPod.position.set(s * 7.45, 0.52, -2.15); exteriorGroup.add(ecmPod);
        const rnd = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 10), matRoundel);
        rnd.position.set(s * 4.8, 0.64, -0.85); exteriorGroup.add(rnd);
        const ail = addWingTrailingSurface(s * 1.55, 0.59, 0.95, s, 5.2, 1.45, 5.85, 3.15, 0.52, 0.94, 0.48, 0.10, matAcc);
        ailerons.push({ mesh: ail, side: s });
        const vFin = this._makeExtrudedTailFin(3.15, 1.25, 3.85, 1.65, 0.20, matBody);
        vFin.position.set(s * 1.82, 0.72, -5.85); vFin.rotation.z = -s * 0.08; exteriorGroup.add(vFin);
        const rud = addFinTrailingRudder(s * 1.82, 0.72, -5.85, 3.15, 1.25, 3.85, 1.65, 0.58, 0.15, matAcc, -s * 0.08);
        rudders.push(rud);
        const hFin = this._makeExtrudedWing(2.35, 0.92, 2.95, 1.25, 0.14, matBody);
        hFin.scale.x = s; hFin.position.set(s * 1.75, 0.34, -6.95); exteriorGroup.add(hFin);
        elevators.push({ mesh: hFin, isCanard: false });
        // Heavy Fullback Ordnance: R-77 AAM (outer), Kh-59 AGM (mid), Heavy Centerline AGM!
        addUnderwingMissile(s * 5.2, -0.02, -1.25, "aam");
        addUnderwingMissile(s * 3.55, -0.06, -0.45, "agm");
        addUnderwingMissile(s * 2.15, -0.22, -0.15, "agm");
      }
      addOleoGear( 0.0, -0.24,  7.6, 1.92, 0.38, true, "nose");
      addOleoGear( 2.3, -0.22, -1.2, 1.96, 0.46, true, "left");
      addOleoGear(-2.3, -0.22, -1.2, 1.96, 0.46, true, "right");
      addNavLights(7.55, 0.56, -2.15, -12.9, 0.85, 14.4, 0.1);
      addInternalXrayModules({ twinEng: true, engX: 1.15, engR: 0.52, engLen: 6.4, engY: 0.16, engZ: -3.8, fuelW: 2.6, fuelH: 0.68, fuelL: 6.8, fuelY: 0.62, fuelZ: 0.6, wingFuelSpan: 3.8, wingY: 0.52, radarZ: 11.8 });

    // ========================================================================
    // 7. EINHEIT-SKY "FALKE-140" STEALTH VTOL FIGHTER (FIXED SYMMETRICAL NOSE!)
    // ========================================================================
    } else {
      const fuse = new THREE.Mesh(new THREE.BoxGeometry(2.50, 1.24, 12.6), matBody);
      fuse.position.set(0, 0.42, -0.3); fuse.castShadow = true; exteriorGroup.add(fuse);
      const chine = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.24, 10.6), matBodyAlt);
      chine.position.set(0, 0.44, 0.4); exteriorGroup.add(chine);
      // FIXED RAZOR-SHARP SYMMETRICAL STEALTH CHINED NOSE (ZERO WARPING!)
      const noseGeo = new THREE.ConeGeometry(1.08, 5.2, 4);
      noseGeo.rotateY(Math.PI * 0.25);      // Align 4 facets cleanly with X & Z BEFORE pitching forward
      noseGeo.scale(1.18, 1.0, 0.62);       // Flatten vertically (Z becomes Y after rotateX(+PI/2)!)
      noseGeo.rotateX(Math.PI * 0.5);       // Point tip cleanly forward along +Z!
      const nose = new THREE.Mesh(noseGeo, matBody);
      nose.position.set(0, 0.42, 8.6); nose.castShadow = true; exteriorGroup.add(nose);
      const noseTip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, 0.95, 6), matChrome);
      noseTip.rotation.x = Math.PI * 0.5; noseTip.position.set(0, 0.42, 11.5); exteriorGroup.add(noseTip);
      const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 3.65, 10, 1, false, 0, Math.PI), matGlass);
      canopy.rotation.z = Math.PI * 0.5; canopy.rotation.y = Math.PI * 0.5;
      canopy.position.set(0, 1.06, 4.15); exteriorGroup.add(canopy);
      addDetailedCockpit(4.15, 0.88, true, "single");
      const fanBay = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.25, 14), matDark);
      fanBay.position.set(0, 1.02, 1.05); exteriorGroup.add(fanBay);
      const fanDoor = new THREE.Group();
      fanDoor.position.set(0, 1.12, 2.05);
      const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.10, 2.05), matBodyAlt);
      doorMesh.position.z = -1.02; fanDoor.add(doorMesh);
      exteriorGroup.add(fanDoor); vtolDoors.push(fanDoor);
      addDorsalAirbrake(0, 1.14, -2.6, 1.25, 2.4);
      const matCyan = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
      for (const s of [-1, 1]) {
        const gStrip = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 10.8), matCyan);
        gStrip.position.set(s * 1.48, 0.72, -0.5); exteriorGroup.add(gStrip);
        const dsi = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.92, 3.8), matBodyAlt);
        dsi.position.set(s * 1.56, 0.36, 2.2); exteriorGroup.add(dsi);
        const w = this._makeExtrudedWing(5.2, 1.35, 5.45, 3.25, 0.20, matBody);
        w.scale.x = s; w.position.set(s * 1.45, 0.44, 0.35); exteriorGroup.add(w);
        const canard = this._makeExtrudedWing(1.35, 0.45, 2.05, 0.55, 0.12, matBodyAlt);
        canard.scale.x = s; canard.position.set(s * 1.25, 0.54, 4.95); exteriorGroup.add(canard);
        elevators.push({ mesh: canard, isCanard: true });
        const elv = addWingTrailingSurface(s * 1.45, 0.54, 0.35, s, 5.2, 1.35, 5.45, 3.25, 0.45, 0.94, 0.48, 0.09, matBodyAlt);
        ailerons.push({ mesh: elv, side: s });
        const vFin = this._makeExtrudedTailFin(2.65, 1.05, 3.15, 1.55, 0.16, matBody);
        vFin.position.set(s * 1.35, 0.85, -5.45); vFin.rotation.z = -s * 0.40; exteriorGroup.add(vFin);
        const rud = addFinTrailingRudder(s * 1.35, 0.85, -5.45, 2.65, 1.05, 3.15, 1.55, 0.52, 0.13, matAcc, -s * 0.40);
        rudders.push(rud);
        addUnderwingMissile(s * 3.85, 0.04, -1.15, "aam");
        addUnderwingMissile(s * 2.55, 0.02, -0.55, "agm");
        const nozPiv = new THREE.Group();
        nozPiv.position.set(s * 0.86, 0.34, -6.75);
        const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.44, 1.25, 10), matTi);
        noz.rotation.x = Math.PI * 0.5; noz.userData.thermalHot = true; nozPiv.add(noz);
        const coneOut = new THREE.Mesh(new THREE.ConeGeometry(0.48, 4.1, 10), new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
        coneOut.rotation.x = -Math.PI * 0.5; coneOut.position.set(0, 0, -2.25); nozPiv.add(coneOut);
        const coneIn = new THREE.Mesh(new THREE.ConeGeometry(0.24, 2.6, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
        coneIn.rotation.x = -Math.PI * 0.5; coneIn.position.set(0, 0, -1.55); nozPiv.add(coneIn);
        exteriorGroup.add(nozPiv); vtolNozzles.push(nozPiv); afterburners.push(coneOut, coneIn);
      }
      addOleoGear( 0.0, -0.24,  5.8, 1.68, 0.34, false, "nose");
      addOleoGear( 2.2, -0.22, -1.2, 1.70, 0.42, false, "left");
      addOleoGear(-2.2, -0.22, -1.2, 1.70, 0.42, false, "right");
      addNavLights(6.95, 0.52, -2.85, -7.55, 3.35, 11.4, 0.1);
      addInternalXrayModules({ twinEng: true, engX: 0.86, engR: 0.46, engLen: 5.4, engY: 0.36, engZ: -3.2, fuelW: 2.0, fuelH: 0.55, fuelL: 4.8, fuelY: 0.42, fuelZ: -0.4, wingFuelSpan: 3.4, wingY: 0.46, radarZ: 9.2 });
    }

    root.userData = {
      exteriorGroup, internalGroup, props, afterburners, vtolNozzles, vtolDoors,
      ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals, gearGroup, navLightsGroup
    };
    return root;
  }

  // ==========================================================================
  // SPAWN AIRCRAFT ON RUNWAY
  // ==========================================================================
  spawnPlaneAtAirstrip(planeId, strip, ui, audio) {
    const sp = KK.PLANES && KK.PLANES[planeId];
    if (!sp || !strip) return null;

    const existingIdx = this.spawnedPlanes.findIndex((p) => p.id === planeId);
    if (existingIdx >= 0) {
      const old = this.spawnedPlanes[existingIdx];
      if (this.activePlane === old) this.activePlane = null;
      this.scene.remove(old.mesh);
      this.spawnedPlanes.splice(existingIdx, 1);
    }

    const yaw = strip.yaw || 0;
    const sY = Math.sin(yaw), cY = Math.cos(yaw);
    const startOffset = -(strip.len * 0.36);
    const gx = strip.x + sY * startOffset;
    const gz = strip.z + cY * startOffset;
    const gy = this.world.getTerrainInfo(gx, gz, false).height + sp.gearHeight;

    const mesh = this._buildAircraftMesh(planeId);
    this.world.toLocal(gx, gy, gz, mesh.position);
    const initQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0, "YXZ"));
    mesh.quaternion.copy(initQuat);
    this.scene.add(mesh);

    const maxHp = sp.maxHp || (sp.military ? 140 : 80);
    const maxFuel = sp.fuelCapacity || 2400;
    const plane = {
      id: planeId,
      spec: sp,
      mesh,
      gx, gy, gz,
      vx: 0, vy: 0, vz: 0,
      quat: initQuat,
      yaw, pitch: 0, roll: 0, // Derived every frame for HUD & MP sync!
      angPitch: 0, angRoll: 0, angYaw: 0,
      speedMs: 0, speedKmh: 0, agl: 0,
      gLoad: 1.0,
      throttle: 0,
      fuel: maxFuel,
      fuelCapacity: maxFuel,
      lowFuelWarned: false,
      onGround: true,
      onWater: false,
      gearDown: true,
      gearAnim: 1.0,
      gearComp: { nose: 0.15, left: 0.15, right: 0.15 },
      suspPitch: 0, suspPitchVel: 0,
      suspRoll: 0, suspRollVel: 0,
      _lastCtrlRoll: 0, _lastCtrlPitch: 0, _lastCtrlYaw: 0,
      airbrakeAnim: 0,
      airbraking: false,
      groundBraking: false,
      lightsOn: false,
      smokeOn: false,
      smokeColorId: this.smokeColorId,
      vtolMode: false,
      armorViewOn: false,
      xrayOn: false,
      hp: maxHp,
      maxHp,
      ammoCannon: sp.ammoCannon || 0,
      ammoAAM: sp.ammoAAM || 0,
      ammoAGM: sp.ammoAGM || 0,
      ammoOrdnance: (sp.ammoAAM || 0) + (sp.ammoAGM || 0),
      missileMode: "AUTO",
      flares: sp.flaresMax || 0,
      flareSalvoLeft: 0,
      flareSalvoTimer: 0,
      cannonCd: 0,
      ordnanceCd: 0,
      flareCd: 0,
      smokeCd: 0,
      maxAltThisFlight: 0,
      wasAirborne: false
    };
    this.spawnedPlanes.push(plane);
    if (audio && audio.playWrench) audio.playWrench();
    if (ui) ui.toast(`✈ ${sp.name} rolled onto ${strip.name} runway! Walk up & press [F] or click BOARD!`);
    return plane;
  }

  rearmAndRepair(plane, ui, audio) {
    if (!plane) return;
    plane.hp = plane.maxHp || 120;
    plane.fuel = plane.fuelCapacity || 2400;
    plane.lowFuelWarned = false;
    plane.ammoCannon = plane.spec.ammoCannon || 0;
    plane.ammoAAM = plane.spec.ammoAAM || 0;
    plane.ammoAGM = plane.spec.ammoAGM || 0;
    plane.ammoOrdnance = plane.ammoAAM + plane.ammoAGM;
    plane.flares = plane.spec.flaresMax || 0;
    if (audio && audio.playWrench) audio.playWrench();
    if (ui) ui.toast(`🔧 ${plane.spec.name} repaired (100% HP), refueled (${plane.fuelCapacity}L) & rearmed!`);
  }

  cycleMissileMode(plane, ui, audio, forceMode = null) {
    if (!plane || !plane.spec.military) return;
    const modes = ["AUTO", "AAM", "AGM"];
    plane.missileMode = (forceMode && modes.includes(forceMode))
      ? forceMode
      : modes[(modes.indexOf(plane.missileMode || "AUTO") + 1) % modes.length];
    if (audio && audio.playThermalClick) audio.playThermalClick();
    if (ui) ui.toast(`🎯 Missile Mode: ${plane.missileMode} (AAM: ${plane.ammoAAM} • AGM: ${plane.ammoAGM})`);
  }

  // ==========================================================================
  // [X] AIRCRAFT X-RAY INTERNAL MODULE VIEWER (Engines, Fuel, Radar, Ammo!)
  // ==========================================================================
  setPlaneXray(plane, enabled) {
    if (!plane || !plane.mesh || !plane.mesh.userData) return;
    if (plane.xrayOn === enabled) return;
    plane.xrayOn = enabled;
    const ud = plane.mesh.userData;
    if (ud.internalGroup) ud.internalGroup.visible = enabled;
    if (ud.exteriorGroup) {
      ud.exteriorGroup.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        if (enabled) {
          if (!o.userData._xrayOrigMat) o.userData._xrayOrigMat = o.material;
          o.material = new THREE.MeshStandardMaterial({
            color: 0x38bdf8, transparent: true, opacity: 0.16, wireframe: false, depthWrite: false
          });
        } else if (o.userData._xrayOrigMat) {
          if (o.material !== o.userData._xrayOrigMat && o.material.dispose) o.material.dispose();
          o.material = o.userData._xrayOrigMat;
          delete o.userData._xrayOrigMat;
        }
      });
    }
  }

  // ==========================================================================
  // KEYBIND ACTIONS: [G] GEAR | [B] 5-FLARE SALVO | [L] LIGHTS | [;] ARMOR | [,] SMOKE | [V] VTOL
  // ==========================================================================
  toggleLandingGear(plane, ui, audio) {
    if (!plane) return;
    if (!plane.spec.retractableGear) {
      if (ui) ui.toast(`⚙ ${plane.spec.name} has fixed bush landing gear!`);
      return;
    }
    if (plane.onGround && plane.gearDown) {
      if (ui) ui.toast("⚠ Cannot retract landing gear while on the ground!", true);
      return;
    }
    plane.gearDown = !plane.gearDown;
    if (audio && audio.playLandingGear) audio.playLandingGear(plane.gearDown);
    if (ui) ui.toast(plane.gearDown ? "🛬 Landing Gear [G]: EXTENDED" : "🛫 Landing Gear [G]: RETRACTED");
  }

  // EPIC 5-FLARE CASCADING SALVO WITH THICK SMOKE TRAILS!
  deployFlares(plane, game) {
    if (!plane) return;
    if (!plane.spec.military || plane.spec.flaresMax <= 0) {
      if (game && game.ui) game.ui.toast("Civilian aircraft have no countermeasure flares — use [,] for Aerobatic Smoke!", true);
      return;
    }
    if (plane.flareCd > 0) return;
    if (plane.flares <= 0) {
      if (game && game.ui) game.ui.toast("Countermeasure flares empty! Rearm at any Airstrip Hangar.", true);
      return;
    }
    const count = Math.min(5, plane.flares);
    plane.flareSalvoLeft = count;
    plane.flareSalvoTimer = 0;
    plane.flareCd = 0.85;
    if (game && game.progression) game.progression.unlock("flare_show");
    if (game && game.ui) game.ui.toast(`🎇 5-FLARE SALVO [B] DEPLOYED! (${Math.max(0, plane.flares - count)} left)`);
  }

  _ejectSingleFlare(plane, sideSign, game) {
    plane.flares = Math.max(0, plane.flares - 1);
    if (game && game.audio && game.audio.playFlarePop) game.audio.playFlarePop();
    this._tmpFwd.set(0, 0, 1).applyQuaternion(plane.quat);
    this._tmpRight.set(1, 0, 0).applyQuaternion(plane.quat);
    this._tmpUp.set(0, 1, 0).applyQuaternion(plane.quat);

    const grp = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1.15, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffc44d, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    grp.add(core); grp.add(halo);

    const gx = plane.gx - this._tmpFwd.x * 4.5 + this._tmpRight.x * sideSign * 1.6 - this._tmpUp.x * 0.9;
    const gy = plane.gy - this._tmpFwd.y * 4.5 + this._tmpRight.y * sideSign * 1.6 - this._tmpUp.y * 0.9;
    const gz = plane.gz - this._tmpFwd.z * 4.5 + this._tmpRight.z * sideSign * 1.6 - this._tmpUp.z * 0.9;
    this.world.toLocal(gx, gy, gz, grp.position);
    this.scene.add(grp);

    const kickOut = 18 + Math.random() * 9;
    const kickDn  = 11 + Math.random() * 5;
    const vx = plane.vx * 0.52 + this._tmpRight.x * sideSign * kickOut - this._tmpUp.x * kickDn;
    const vy = plane.vy * 0.42 + this._tmpRight.y * sideSign * kickOut - this._tmpUp.y * kickDn;
    const vz = plane.vz * 0.52 + this._tmpRight.z * sideSign * kickOut - this._tmpUp.z * kickDn;
    this.activeFlares.push({ mesh: grp, gx, gy, gz, vx, vy, vz, life: 4.4, smokeCd: 0 });
    if (game && game.network && game.network.send) {
      game.network.send({ type: "plane_flare", x: +gx.toFixed(1), y: +gy.toFixed(1), z: +gz.toFixed(1), vx: +vx.toFixed(1), vy: +vy.toFixed(1), vz: +vz.toFixed(1) });
    }
  }

  spawnRemoteFlare(msg, game) {
    const grp = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1.15, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffc44d, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    grp.add(core); grp.add(halo);
    const gx = msg.x || 0, gy = msg.y || 20, gz = msg.z || 0;
    this.world.toLocal(gx, gy, gz, grp.position);
    this.scene.add(grp);
    this.activeFlares.push({ mesh: grp, gx, gy, gz, vx: msg.vx || 0, vy: msg.vy || -8, vz: msg.vz || 0, life: 4.4, smokeCd: 0 });
    if (game && game.audio && game.audio.playFlarePop) {
      const lp = this.activePlane ? this.activePlane : (game.vehicle ? { gx: game.vehicle.pos.x, gz: game.vehicle.pos.z } : null);
      if (lp && Math.hypot(gx - lp.gx, gz - lp.gz) < 900) game.audio.playFlarePop();
    }
  }

  spawnRemoteCrash(msg, game) {
    const cx = msg.x || 0, cy = msg.y || 0, cz = msg.z || 0;
    if (game && game.particles) {
      game.particles.emitCrashBurst(cx, cy + 1.5, cz, 7.5, "rock", game.weather ? game.weather.weather : "clear");
      for (let k = 0; k < 22; k++) {
        const ang = Math.random() * Math.PI * 2, spd = 8 + Math.random() * 32, isFire = k < 14;
        game.particles.emitRGB(cx, cy + 2, cz, Math.cos(ang) * spd, 8 + Math.random() * 24, Math.sin(ang) * spd, isFire ? 1.0 : 0.14, isFire ? 0.45 : 0.14, isFire ? 0.08 : 0.16, 4.0, isFire ? -5.0 : 1.8, 3.0);
      }
    }
    if (game && game.audio && game.audio.playArtilleryExplosion) {
      const lp = this.activePlane ? this.activePlane : (game.vehicle ? { gx: game.vehicle.pos.x, gz: game.vehicle.pos.z } : null);
      const d = lp ? Math.hypot(cx - lp.gx, cz - lp.gz) : 500;
      if (d < 2400) game.audio.playArtilleryExplosion(Math.max(0.2, 1.2 - d / 2400));
    }
    if (game && game.ui) game.ui.toast(`💥 ${msg.callsign || "A pilot"} crashed their aircraft in a fireball!`);
  }

  // ==========================================================================
  // FLIR WHITE-HOT THERMAL SIGNATURE FOR ALL PLANES & PATROL JETS [Z]
  // ==========================================================================
  _applyThermalToMesh(rootObj, enabled) {
    if (!rootObj) return;
    if (!this._matThermalHot) {
      this._matThermalHot = new THREE.MeshBasicMaterial({ color: 0xffffff });
      this._matThermalWarm = new THREE.MeshBasicMaterial({ color: 0xb8c8d8 });
    }
    rootObj.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      if (enabled) {
        if (!o.userData._thermalOrigMat) o.userData._thermalOrigMat = o.material;
        o.material = o.userData.thermalHot ? this._matThermalHot : this._matThermalWarm;
      } else if (o.userData._thermalOrigMat) {
        o.material = o.userData._thermalOrigMat;
        delete o.userData._thermalOrigMat;
      }
    });
  }

  setThermalMode(enabled) {
    this._thermalEnabled = !!enabled;
    for (let i = 0; i < this.spawnedPlanes.length; i++) this._applyThermalToMesh(this.spawnedPlanes[i].mesh, this._thermalEnabled);
    for (const entry of this.remotePlanes.values()) this._applyThermalToMesh(entry.mesh, this._thermalEnabled);
    if (this.world && this.world.reconJets) {
      for (let i = 0; i < this.world.reconJets.length; i++) {
        const j = this.world.reconJets[i];
        if (j && j.mesh) this._applyThermalToMesh(j.mesh, this._thermalEnabled);
      }
    }
  }

  toggleLights(plane, ui, audio) {
    if (!plane) return;
    plane.lightsOn = !plane.lightsOn;
    if (audio && audio.playThermalClick) audio.playThermalClick();
    if (ui) ui.toast(plane.lightsOn ? "💡 Aircraft High-Beam Landing & Nav Lights [L]: ON" : "💡 Aircraft Lights [L]: OFF");
  }

  toggleAerobaticSmoke(plane, game) {
    if (!plane) return;
    plane.smokeOn = !plane.smokeOn;
    plane.smokeColorId = this.smokeColorId;
    const cDef = (KK.SMOKE_COLORS || []).find((c) => c.id === plane.smokeColorId);
    if (plane.smokeOn && game && game.progression) game.progression.unlock("sky_artist");
    if (game && game.ui) {
      game.ui.toast(plane.smokeOn
        ? `🌈 Aerobatic Smoke [,]: ON (${cDef ? cDef.name : "Cyan"} — change color at Hangar!)`
        : "🌈 Aerobatic Smoke [,]: OFF");
    }
  }

  toggleVtol(plane, game) {
    if (!plane || !plane.spec.vtol) {
      if (game && game.ui) game.ui.toast("VTOL Hover Mode [V] is exclusive to the EINHEIT-Sky Falke-140!", true);
      return;
    }
    if (!plane.vtolMode && (plane.fuel || 0) <= 0) {
      if (game && game.ui) game.ui.toast("⚠ Cannot engage VTOL Hover — Fuel tank empty! Dead-stick glide required!", true);
      return;
    }
    plane.vtolMode = !plane.vtolMode;
    if (plane.vtolMode && game && game.progression) game.progression.unlock("vtol_ace");
    if (game && game.audio && game.audio.playLandingGear) game.audio.playLandingGear(plane.vtolMode);
    if (game && game.ui) game.ui.toast(plane.vtolMode ? "🛸 FALKE-140 VTOL HOVER [V]: ENGAGED" : "⚡ FALKE-140 JET CRUISE MODE");
  }

  toggleArmorViewer(plane, game) {
    if (!plane || !plane.mesh) return false;
    plane.armorViewOn = !plane.armorViewOn;
    const arm = plane.spec.armor || { front: 10, sideFront: 8, belly: 12, label: "Alloy Airframe" };
    const colFor = (mm) => (mm >= 26 ? 0xf97316 : (mm >= 16 ? 0xfacc15 : (mm >= 10 ? 0x38bdf8 : 0x22c55e)));
    const targetGrp = (plane.mesh.userData && plane.mesh.userData.exteriorGroup) || plane.mesh;
    targetGrp.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      if (plane.armorViewOn) {
        if (!o.userData._origPlaneMat) o.userData._origPlaneMat = o.material;
        const mm = o.position.y < 0 ? (arm.belly || 10) : (o.position.z > 2 ? (arm.front || 10) : (arm.sideFront || 8));
        o.material = new THREE.MeshStandardMaterial({ color: colFor(mm), roughness: 0.45, metalness: 0.25 });
      } else if (o.userData._origPlaneMat) {
        if (o.material !== o.userData._origPlaneMat && o.material.dispose) o.material.dispose();
        o.material = o.userData._origPlaneMat;
        delete o.userData._origPlaneMat;
      }
    });
    if (plane.armorViewOn && game && game.progression) game.progression.unlock("armor_inspector");
    if (game && game.ui) {
      game.ui.toast(plane.armorViewOn
        ? `🛡 AIRCRAFT ARMOR VIEWER [;]: ${arm.label} (Front ${arm.front}mm • Belly ${arm.belly}mm • Sides ${arm.sideFront}mm)`
        : "🛡 Aircraft Armor Viewer [;]: OFF");
    }
    return plane.armorViewOn;
  }

  // ==========================================================================
  // DESTRUCTIVE CRASH EXPLOSION -> MASSIVE FIREBALL + STRANDED ON FOOT!
  // ==========================================================================
  _crashPlane(plane, reason, game) {
    if (!plane) return;
    const cx = plane.gx, cy = plane.gy, cz = plane.gz;
    const name = plane.spec ? plane.spec.name : "Aircraft";

    // Massive Multi-Stage Fireball + Expanding Smoke Pillar + Scattered Flaming Debris!
    if (game && game.particles) {
      game.particles.emitCrashBurst(cx, cy + 1.5, cz, 7.5, "rock", game.weather ? game.weather.weather : "clear");
      for (let k = 0; k < 28; k++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 8 + Math.random() * 34;
        const isFire = k < 18;
        game.particles.emitRGB(
          cx + (Math.random() - 0.5) * 6, cy + 1.5 + Math.random() * 4, cz + (Math.random() - 0.5) * 6,
          Math.cos(ang) * spd, 8 + Math.random() * 26, Math.sin(ang) * spd,
          isFire ? 1.0 : 0.14, isFire ? (0.35 + Math.random() * 0.45) : 0.14, isFire ? 0.06 : 0.16,
          isFire ? (3.5 + Math.random() * 3.0) : (4.8 + Math.random() * 3.5),
          isFire ? -5.0 : 1.8, isFire ? 2.6 : 4.2
        );
      }
    }
    if (game && game.audio && game.audio.playArtilleryExplosion) {
      game.audio.playArtilleryExplosion(1.35);
    }
    if (game) game.cameraShake = Math.max(game.cameraShake || 0, 1.5);
    if (this.world && this.world.addCrater) this.world.addCrater(cx, cz, 8.5, 2.2);
    if (game && game.network && game.network.send) {
      game.network.send({ type: "plane_crash", x: +cx.toFixed(1), y: +cy.toFixed(1), z: +cz.toFixed(1), callsign: game.network.callsign || "PILOT" });
    }

    // Destroy the aircraft mesh & remove from world (must re-summon at an Airstrip Hangar!)
    this.scene.remove(plane.mesh);
    const idx = this.spawnedPlanes.indexOf(plane);
    if (idx >= 0) this.spawnedPlanes.splice(idx, 1);

    if (this.activePlane === plane) {
      this.activePlane = null;
      if (this.waterWake) this.waterWake.grp.visible = false;
      if (this.groundDust) this.groundDust.grp.visible = false;
      if (game) {
        game._planeCannonHeld = false;
        if (game.audio && game.audio.updatePlaneEngine) game.audio.updatePlaneEngine(null, 0, 0.016);
        const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
        const ex = cx + 12.0, ez = cz + 12.0;
        const gy = Math.max(seaL, this.world.getTerrainInfo(ex, ez, false).height);
        game.onFoot = true;
        game.playerFoot.x = ex;
        game.playerFoot.z = ez;
        game.playerFoot.y = gy;
        if (game.localAvatar) {
          game.localAvatar.visible = true;
          this.world.toLocal(ex, gy, ez, game.localAvatar.position);
        }
        if (game.ui) {
          game.ui.toast(`💥 ${name.toUpperCase()} CRASHED (${reason})! Massive fireball — you crawled out stranded in the wilderness!`, true);
        }
      }
    }
  }

  // ==========================================================================
  // TRACKING RADAR, [SHIFT] TARGET CYCLING & 3D-TO-2D HUD LOCK BOX + LEAD PIPPER
  // Includes Remote Planes, Oblast Patrol Jets, Ground Vehicles, Cryptids & SAVANNA MECHAS!
  // ==========================================================================
  _collectRadarTargets(game, originX, originY, originZ, maxRange, airOnly = false) {
    const out = this.radarTargets;
    out.length = 0;

    if (game && game.network && game.network.remotePlayers) {
      for (const [pid, rp] of game.network.remotePlayers.entries()) {
        if (rp.plane && rp.plane.id && KK.PLANES[rp.plane.id]) {
          const d = Math.hypot(rp.plane.x - originX, rp.plane.y - originY, rp.plane.z - originZ);
          if (d <= maxRange) {
            out.push({
              id: "rplane:" + pid, kind: "AIR", source: "remote_plane", peerId: pid,
              name: `${rp.callsign || "PILOT"} (${KK.PLANES[rp.plane.id].id.toUpperCase()})`,
              gx: rp.plane.x, gy: rp.plane.y, gz: rp.plane.z,
              vx: rp.plane.vx || 0, vy: rp.plane.vy || 0, vz: rp.plane.vz || 0,
              dist: d, hp: 100, maxHp: 100, ref: rp
            });
          }
        } else if (!airOnly && !rp.onFoot) {
          const d = Math.hypot((rp.gx || 0) - originX, (rp.gy || 0) - originY, (rp.gz || 0) - originZ);
          if (d <= maxRange) {
            const vSpec = KK.VEHICLES && KK.VEHICLES[rp.vehicleId];
            out.push({
              id: "rveh:" + pid, kind: "GND", source: "remote_veh", peerId: pid,
              name: `${rp.callsign || "DRIVER"} (${vSpec ? vSpec.name : (rp.vehicleId || "RIG")})`,
              gx: rp.gx || 0, gy: (rp.gy || 0) + 1.4, gz: rp.gz || 0,
              vx: rp.vx || 0, vy: 0, vz: rp.vz || 0,
              dist: d, hp: 100, maxHp: 100, ref: rp
            });
          }
        }
      }
    }

    if (this.world && this.world.reconJets) {
      for (let i = 0; i < this.world.reconJets.length; i++) {
        const j = this.world.reconJets[i];
        if (!j || j.dead || !j.mesh || !j.mesh.visible) continue;
        const d = Math.hypot(j.gx - originX, j.gy - originY, j.gz - originZ);
        if (d <= maxRange) {
          out.push({
            id: "patrol:" + (j.id || i), kind: "AIR", source: "patrol_jet",
            name: j.callsign || `PATROL-0${i + 1}`,
            gx: j.gx, gy: j.gy, gz: j.gz,
            vx: j.vx || 0, vy: j.vy || 0, vz: j.vz || 0,
            dist: d, hp: j.hp || 100, maxHp: j.maxHp || 100, ref: j
          });
        }
      }
    }

    if (game && game.cryptids && Array.isArray(game.cryptids.allList)) {
      for (let i = 0; i < game.cryptids.allList.length; i++) {
        const c = game.cryptids.allList[i];
        if (!c || c.state === "dormant" || c.state === "resting" || !c.mesh || !c.mesh.visible) continue;
        const isKaiju = (c.kind === "godzilla");
        // Godzilla's colossal nuclear thermal signature can be locked by BOTH AGM and AAM heat-seekers!
        if (airOnly && !isKaiju) continue;
        const cx = c.gx || 0;
        const cz = c.gz || 0;
        const cy = (c.gy !== undefined ? c.gy : this.world.getTerrainInfo(cx, cz, false).height) + (isKaiju ? 34.0 : (c.kind === "sandworm" ? 8.0 : 5.0));
        const d = Math.hypot(cx - originX, cy - originY, cz - originZ);
        const effRange = isKaiju ? Math.max(maxRange, 6500) : maxRange;
        if (d <= effRange) {
          out.push({
            id: "cryptid:" + (c.kind || i), kind: isKaiju ? "KAIJU" : "GND", source: "cryptid",
            name: isKaiju ? "KAIJU: GODZILLA" : (c.kind || "CRYPTID").toUpperCase(),
            gx: cx, gy: cy, gz: cz,
            vx: 0, vy: 0, vz: 0,
            dist: d, hp: 100, maxHp: 100, ref: c
          });
        }
      }
    }

    out.sort((a, b) => a.dist - b.dist);
    return out;
  }

  getLockedTarget() {
    if (!this.lockedTargetId) return null;
    for (let i = 0; i < this.radarTargets.length; i++) {
      if (this.radarTargets[i].id === this.lockedTargetId) return this.radarTargets[i];
    }
    return null;
  }

  cycleRadarTarget(game, airOnly = false) {
    const ap = this.activePlane;
    const ox = ap ? ap.gx : (game && game.vehicle ? game.vehicle.pos.x : 0);
    const oy = ap ? ap.gy : (game && game.vehicle ? game.vehicle.pos.y + 2.2 : 0);
    const oz = ap ? ap.gz : (game && game.vehicle ? game.vehicle.pos.z : 0);
    const list = this._collectRadarTargets(game, ox, oy, oz, airOnly ? 2800 : 4800, airOnly);
    if (list.length === 0) {
      this.lockedTargetId = null;
      this.lockProgress = 0;
      if (game && game.ui) game.ui.toast("📡 RADAR: No targets in range.", true);
      return null;
    }
    const curIdx = list.findIndex((t) => t.id === this.lockedTargetId);
    const next = list[(curIdx + 1) % list.length];
    this.lockedTargetId = next.id;
    this.lockProgress = 0.25;
    if (game && game.audio && game.audio.playRadarCycle) game.audio.playRadarCycle();
    if (game && game.ui) {
      game.ui.toast(`📡 RADAR TRACKING [${next.kind}]: ${next.name} (${(next.dist / 1000).toFixed(2)} km)`);
    }
    return next;
  }

  _ensureRadarDom() {
    if (this._radarDomReady) return true;
    const ov = document.getElementById("radar-hud-overlay");
    if (!ov) return false;
    this._radarOverlayEl = ov;
    this._radarBoxEl = document.getElementById("radar-lock-box");
    this._radarLeadEl = document.getElementById("radar-lead-pip");
    this._radarOffEl = document.getElementById("radar-offscreen-arrow");
    this._radarWarnEl = document.getElementById("radar-rwr-banner");
    this._radarContactEls = [];
    for (let i = 0; i < 12; i++) {
      const d = document.createElement("div");
      d.className = "radar-contact-diamond hidden";
      ov.appendChild(d);
      this._radarContactEls.push(d);
    }
    this._radarDomReady = true;
    return true;
  }

  hideRadarHUD() {
    if (!this._ensureRadarDom()) return;
    if (this._radarOverlayEl) this._radarOverlayEl.classList.add("hidden");
  }

  updateRadarHUD(camera, game, dt, mode = "plane") {
    if (!this._ensureRadarDom() || !camera) return;
    const ap = this.activePlane;
    const isShilka = (mode === "shilka");
    if (!isShilka && (!ap || !ap.spec.military)) {
      this._radarOverlayEl.classList.add("hidden");
      return;
    }
    this._radarOverlayEl.classList.remove("hidden");

    const ox = ap ? ap.gx : game.vehicle.pos.x;
    const oy = ap ? ap.gy : (game.vehicle.pos.y + 2.4);
    const oz = ap ? ap.gz : game.vehicle.pos.z;
    const maxR = isShilka ? 2800 : 4800;
    const list = this._collectRadarTargets(game, ox, oy, oz, maxR, isShilka);

    let locked = this.getLockedTarget();
    if (!locked && list.length > 0) {
      this.lockedTargetId = list[0].id;
      this.lockProgress = 0;
      locked = list[0];
    } else if (!locked) {
      this.lockedTargetId = null;
      this.lockProgress = 0;
    }

    const W = window.innerWidth, H = window.innerHeight;
    let cIdx = 0;
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      if (locked && t.id === locked.id) continue;
      if (cIdx >= this._radarContactEls.length) break;
      const el = this._radarContactEls[cIdx];
      this.world.toLocal(t.gx, t.gy, t.gz, this._tmpV1);
      this._tmpV1.project(camera);
      if (this._tmpV1.z < 1.0 && Math.abs(this._tmpV1.x) <= 0.98 && Math.abs(this._tmpV1.y) <= 0.98) {
        const sx = (this._tmpV1.x * 0.5 + 0.5) * W;
        const sy = (-this._tmpV1.y * 0.5 + 0.5) * H;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
        el.dataset.kind = t.kind;
        el.innerHTML = `<span>${t.kind === "AIR" ? "◇" : "▢"}</span><small>${(t.dist / 1000).toFixed(1)}k</small>`;
        el.classList.remove("hidden");
        cIdx++;
      }
    }
    for (let i = cIdx; i < this._radarContactEls.length; i++) this._radarContactEls[i].classList.add("hidden");

    if (this._lockBeepCd > 0) this._lockBeepCd -= dt;
    if (locked) {
      this.world.toLocal(locked.gx, locked.gy, locked.gz, this._tmpV1);
      this._tmpV1.project(camera);
      const inFront = (this._tmpV1.z < 1.0);
      const onScreen = inFront && Math.abs(this._tmpV1.x) <= 0.95 && Math.abs(this._tmpV1.y) <= 0.95;

      if (onScreen) {
        const prevL = this.lockProgress;
        this.lockProgress = Math.min(1.0, this.lockProgress + dt * 1.65);
        if (this.lockProgress >= 1.0 && prevL < 1.0 && game.audio && game.audio.playRadarLockTone) {
          game.audio.playRadarLockTone(true);
        } else if (this.lockProgress >= 1.0 && this._lockBeepCd <= 0 && game.audio && game.audio.playRadarLockTone) {
          this._lockBeepCd = 1.4;
          game.audio.playRadarLockTone(true);
        }
      } else {
        this.lockProgress = Math.max(0.25, this.lockProgress - dt * 0.6);
      }

      if (onScreen) {
        const sx = (this._tmpV1.x * 0.5 + 0.5) * W;
        const sy = (-this._tmpV1.y * 0.5 + 0.5) * H;
        const isLocked = this.lockProgress >= 0.98;
        this._radarBoxEl.classList.remove("hidden");
        this._radarBoxEl.classList.toggle("locked", isLocked);
        this._radarBoxEl.classList.toggle("air-tgt", locked.kind === "AIR");
        this._radarBoxEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
        const altM = Math.max(0, Math.round(locked.gy - (KK.SEA_LEVEL || -32)));
        const hpPct = Math.max(0, Math.round(((locked.hp || 100) / Math.max(1, locked.maxHp || 100)) * 100));
        const distTxt = locked.dist >= 1000 ? `${(locked.dist / 1000).toFixed(2)} km` : `${Math.round(locked.dist)} m`;
        const wpnTag = isShilka ? "RPK-2 AA LOCK" : (locked.kind === "AIR" ? "AAM READY" : "AGM READY");
        this._radarBoxEl.innerHTML = `
          <div class="rlb-top">[${locked.kind}] ${locked.name}</div>
          <div class="rlb-bot">${distTxt} • ALT ${altM}m • ${isLocked ? `● ${wpnTag}` : "LOCKING..."}</div>
          <div class="rlb-hp"><i style="width:${hpPct}%"></i></div>`;
        if (this._radarOffEl) this._radarOffEl.classList.add("hidden");

        if (this._radarLeadEl && locked.dist < 1650) {
          const projSpd = isShilka ? 980 : 920;
          const tof = locked.dist / projSpd;
          const lx = locked.gx + (locked.vx || 0) * tof;
          const ly = locked.gy + (locked.vy || 0) * tof;
          const lz = locked.gz + (locked.vz || 0) * tof;
          this.world.toLocal(lx, ly, lz, this._tmpV2);
          this._tmpV2.project(camera);
          if (this._tmpV2.z < 1.0 && Math.abs(this._tmpV2.x) <= 0.96 && Math.abs(this._tmpV2.y) <= 0.96) {
            const px = (this._tmpV2.x * 0.5 + 0.5) * W;
            const py = (-this._tmpV2.y * 0.5 + 0.5) * H;
            this._radarLeadEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
            this._radarLeadEl.classList.remove("hidden");
          } else {
            this._radarLeadEl.classList.add("hidden");
          }
        } else if (this._radarLeadEl) {
          this._radarLeadEl.classList.add("hidden");
        }
      } else {
        this._radarBoxEl.classList.add("hidden");
        if (this._radarLeadEl) this._radarLeadEl.classList.add("hidden");
        if (this._radarOffEl) {
          let nx = this._tmpV1.x, ny = -this._tmpV1.y;
          if (!inFront) { nx = -nx; ny = -ny; }
          const ang = Math.atan2(ny, nx);
          const rx = W * 0.5 + Math.cos(ang) * (W * 0.42);
          const ry = H * 0.5 + Math.sin(ang) * (H * 0.40);
          this._radarOffEl.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) rotate(${(ang * 180 / Math.PI + 90).toFixed(1)}deg)`;
          this._radarOffEl.classList.remove("hidden");
        }
      }
    } else {
      if (this._radarBoxEl) this._radarBoxEl.classList.add("hidden");
      if (this._radarLeadEl) this._radarLeadEl.classList.add("hidden");
      if (this._radarOffEl) this._radarOffEl.classList.add("hidden");
    }

    let incomingThreat = false;
    if (ap) {
      for (let i = 0; i < this.activeMissiles.length; i++) {
        const m = this.activeMissiles[i];
        if (!m.fromLocal && m.targetId === "__LOCAL_PLANE__") { incomingThreat = true; break; }
      }
    }
    if (this._radarWarnEl) {
      this._radarWarnEl.classList.toggle("hidden", !incomingThreat);
      if (incomingThreat) {
        if (this._rwrBeepCd > 0) this._rwrBeepCd -= dt;
        if (this._rwrBeepCd <= 0 && game.audio && game.audio.playRwrWarning) {
          game.audio.playRwrWarning();
          this._rwrBeepCd = 0.55;
        }
      }
    }
  }

  // ==========================================================================
  // AIR-TO-AIR & GROUND-TO-AIR HIT DETECTION
  // ==========================================================================
  checkAirTargetRayHit(ox, oy, oz, dx, dy, dz, maxDist, proxRadius, cal, dmg, game, isShilka = false) {
    let bestHit = null, bestT = maxDist;
    if (this.world && this.world.reconJets) {
      for (let i = 0; i < this.world.reconJets.length; i++) {
        const j = this.world.reconJets[i];
        if (!j || j.dead || !j.mesh || !j.mesh.visible) continue;
        const rx = j.gx - ox, ry = j.gy - oy, rz = j.gz - oz;
        const proj = rx * dx + ry * dy + rz * dz;
        if (proj < 5 || proj > bestT) continue;
        const cx = ox + dx * proj, cy = oy + dy * proj, cz = oz + dz * proj;
        const distSq = (j.gx - cx) ** 2 + (j.gy - cy) ** 2 + (j.gz - cz) ** 2;
        const hitR = 9.5 + proxRadius;
        if (distSq <= hitR * hitR) {
          bestT = proj;
          bestHit = { kind: "patrol", jet: j, t: proj, x: cx, y: cy, z: cz };
        }
      }
    }
    if (game && game.network && game.network.remotePlayers) {
      for (const [pid, rp] of game.network.remotePlayers.entries()) {
        if (!rp.plane || !rp.plane.id) continue;
        const rx = rp.plane.x - ox, ry = rp.plane.y - oy, rz = rp.plane.z - oz;
        const proj = rx * dx + ry * dy + rz * dz;
        if (proj < 5 || proj > bestT) continue;
        const cx = ox + dx * proj, cy = oy + dy * proj, cz = oz + dz * proj;
        const distSq = (rp.plane.x - cx) ** 2 + (rp.plane.y - cy) ** 2 + (rp.plane.z - cz) ** 2;
        const hitR = 8.5 + proxRadius;
        if (distSq <= hitR * hitR) {
          bestT = proj;
          bestHit = { kind: "remote_plane", rp, peerId: pid, t: proj, x: cx, y: cy, z: cz };
        }
      }
    }
    if (!bestHit) return null;

    if (game && game.particles) {
      game.particles.emitCrashBurst(bestHit.x, bestHit.y, bestHit.z, isShilka ? 1.85 : 2.2, "rock", game.weather ? game.weather.weather : "clear");
    }
    if (game && game.audio && game.audio.playFlakBurst) game.audio.playFlakBurst(isShilka ? 0.85 : 0.65);

    if (bestHit.kind === "patrol") {
      const j = bestHit.jet;
      j.hp -= dmg * (isShilka ? 1.75 : 1.0);
      if (game && game.showCombatHitmarker) {
        game.showCombatHitmarker(j.hp <= 0 ? "kill" : "pen", j.hp <= 0 ? `AIR KILL: ${j.callsign}` : `AIR HIT (${Math.max(0, Math.round(j.hp))} HP)`);
      }
      if (j.hp <= 0) this._destroyPatrolJet(j, game, isShilka ? "ZSU-23-4 SHILKA" : "AIR-TO-AIR");
    } else if (bestHit.kind === "remote_plane") {
      if (game && game.showCombatHitmarker) game.showCombatHitmarker("pen", `AIR HIT: ${bestHit.rp.callsign || "PILOT"}`);
    }
    return bestHit;
  }

  _destroyPatrolJet(j, game, weaponLabel = "MISSILE") {
    if (!j || j.dead) return;
    j.dead = true; j.hp = 0; j.respawnTimer = 35.0;
    if (j.mesh) j.mesh.visible = false;
    if (game && game.particles) {
      game.particles.emitCrashBurst(j.gx, j.gy, j.gz, 5.2, "rock", game.weather ? game.weather.weather : "clear");
    }
    if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.75);
    if (game) {
      game.money = (game.money || 0) + 4500;
      if (game.progression && game.progression.addXp) game.progression.addXp(250, `Shot down ${j.callsign}`);
      if (game.ui) game.ui.toast(`💥 SPLASH ONE! Destroyed ${j.callsign} (${weaponLabel})! +$4,500 & +250 XP!`);
    }
  }

  damageLocalPlane(dmg, sourceName, game) {
    const ap = this.activePlane;
    if (!ap) return;
    const arm = (ap.spec.armor && ap.spec.armor.front) || 10;
    const mitigated = Math.max(4, dmg * (1.0 - Math.min(0.42, arm / 95)));
    ap.hp = Math.max(0, (ap.hp !== undefined ? ap.hp : ap.maxHp) - mitigated);
    if (game) {
      game.cameraShake = Math.max(game.cameraShake || 0, 0.42);
      if (game.audio && game.audio.playFlakBurst) game.audio.playFlakBurst(0.9);
      if (game.ui) game.ui.toast(`⚠ AIRFRAME HIT by ${sourceName}! (${Math.round(ap.hp)}/${ap.maxHp} HP)`, true);
      if (ap.hp <= 0) this._crashPlane(ap, `SHOT DOWN BY ${sourceName}`, game);
    }
  }

  // ==========================================================================
  // MILITARY AIRCRAFT WEAPONS: LMB CANNON (HITS MECHAS TOO!) + RMB AAM / AGM!
  // ==========================================================================
  fireCannon(plane, game) {
    if (!plane || !plane.spec.military || !plane.spec.cannonCal) return;
    if (plane.cannonCd > 0) return;
    if (plane.ammoCannon <= 0) {
      plane.cannonCd = 0.4;
      if (game && game.ui) game.ui.toast("Cannon ammo depleted! Rearm at any Airstrip Hangar.", true);
      return;
    }
    plane.ammoCannon--;
    plane.cannonCd = 60 / Math.max(240, plane.spec.cannonRpm || 720);
    if (game && game.progression) game.progression.unlock("air_strike");

    this._tmpFwd.set(0, 0, 1).applyQuaternion(plane.quat).normalize();
    const ox = plane.gx + this._tmpFwd.x * 8.6;
    const oy = plane.gy + this._tmpFwd.y * 8.6 - 0.4;
    const oz = plane.gz + this._tmpFwd.z * 8.6;
    const spread = 0.011;
    const dx = this._tmpFwd.x + (Math.random() - 0.5) * spread;
    const dy = this._tmpFwd.y + (Math.random() - 0.5) * spread;
    const dz = this._tmpFwd.z + (Math.random() - 0.5) * spread;
    const dl = Math.hypot(dx, dy, dz) || 1;
    const rx = dx / dl, ry = dy / dl, rz = dz / dl;

    let bestT = 1550;
    const airHit = this.checkAirTargetRayHit(ox, oy, oz, rx, ry, rz, bestT, 5.5, plane.spec.cannonCal, plane.spec.cannonCal * 0.78, game, false);
    let hitRemote = null;
    if (airHit) {
      bestT = airHit.t;
      if (airHit.kind === "remote_plane") hitRemote = { rp: airHit.rp, lx: 0, ly: 0, lz: 0, part: "hull", nx: 0, ny: 1, nz: 0 };
    } else if (game && game._raycastRemotePlayersOBB) {
      const obb = game._raycastRemotePlayersOBB(ox, oy, oz, rx, ry, rz, bestT);
      if (obb) { bestT = obb.t; hitRemote = obb; }
    }
    // Check direct Savanna Mecha hit (Deals real Titan damage!)
    const mHit = (game && game.savannaMechas) ? game.savannaMechas.checkProjectileHit(ox, oy, oz, rx, ry, rz, bestT, plane.spec.cannonCal, game.particles, game.audio, game) : null;
    if (mHit) { bestT = mHit.t; hitRemote = null; }

    if (!airHit && !hitRemote && !mHit) {
      for (let s = 1; s <= 24; s++) {
        const tS = (s / 24) * bestT;
        const px = ox + rx * tS, py = oy + ry * tS, pz = oz + rz * tS;
        if (py <= this.world.getTerrainInfo(px, pz, false).height) { bestT = tS; break; }
      }
    }
    const hx = ox + rx * bestT, hy = oy + ry * bestT, hz = oz + rz * bestT;

    if (game) {
      if (game._spawnTracerBeam) game._spawnTracerBeam(ox, oy, oz, hx, hy, hz, 0xffc83d, 0.13);
      if (game.audio) {
        if (plane.spec.cannonCal >= 25 && game.audio.playShilka23mm) game.audio.playShilka23mm();
        else if (game.audio.playKPVTShot) game.audio.playKPVTShot(plane.spec.cannonCal);
      }
      if (!airHit && !mHit && game.cryptids && game.cryptids.applyBulletHit) {
        const cRes = game.cryptids.applyBulletHit(hx, hy, hz, game.audio, true, plane.spec.cannonCal);
        if (cRes && cRes.hit && game.showCombatHitmarker) {
          game.showCombatHitmarker(cRes.staggered ? "crit" : "pen", cRes.kind === "godzilla" ? (cRes.staggered ? "KAIJU STAGGERED!" : "GODZILLA HIT!") : "CRYPTID HIT!");
        }
      }
      if (!airHit && !mHit && game.townNpcs && game.townNpcs.applyExplosionBlast) {
        game.townNpcs.applyExplosionBlast(hx, hy, hz, plane.spec.cannonCal >= 25 ? 10.5 : 6.5, 0.85, game.audio, game.particles, game.ui, game, `${plane.spec.name} Cannon`);
      }
      if (!airHit && !mHit && game._damageMilitiaPatrolsAt) {
        game._damageMilitiaPatrolsAt(hx, hy, hz, 8.5, 55);
      }
      if (!airHit && !mHit && game.particles && bestT < 1500) {
        game.particles.emitCrashBurst(hx, hy + 0.5, hz, 0.95, "rock", game.weather ? game.weather.weather : "clear");
      }
      if (game.network && game.network.send) {
        const pkt = { type: "weapon_fire", x0: ox, y0: oy, z0: oz, x1: hx, y1: hy, z1: hz, cal: plane.spec.cannonCal };
        if (hitRemote && hitRemote.rp) {
          pkt.hp = hitRemote.rp.peerId;
          pkt.hlx = hitRemote.lx; pkt.hly = hitRemote.ly; pkt.hlz = hitRemote.lz;
          pkt.hpart = hitRemote.part; pkt.hnx = hitRemote.nx; pkt.hny = hitRemote.ny; pkt.hnz = hitRemote.nz;
        }
        game.network.send(pkt);
      }
    }
  }

  fireOrdnance(plane, game) {
    if (!plane || !plane.spec.military) return;
    if (plane.ordnanceCd > 0) return;

    const locked = this.getLockedTarget();
    let kind = "AGM";
    if (plane.missileMode === "AAM") kind = "AAM";
    else if (plane.missileMode === "AGM") kind = "AGM";
    else {
      if (locked && locked.kind === "AIR" && plane.ammoAAM > 0) kind = "AAM";
      else if (locked && locked.kind === "GND" && plane.ammoAGM > 0) kind = "AGM";
      else if (plane.ammoAGM > 0) kind = "AGM";
      else kind = "AAM";
    }

    if (kind === "AAM") {
      if (plane.ammoAAM <= 0) {
        plane.ordnanceCd = 0.4;
        if (game && game.ui) game.ui.toast(`${plane.spec.aamName || "AAM"} empty! Switch mode [1/2/3] or rearm at Hangar.`, true);
        return;
      }
      plane.ammoAAM--;
    } else {
      if (plane.ammoAGM <= 0) {
        plane.ordnanceCd = 0.4;
        if (game && game.ui) game.ui.toast(`${plane.spec.agmName || "AGM"} empty! Switch mode [1/2/3] or rearm at Hangar.`, true);
        return;
      }
      plane.ammoAGM--;
    }
    plane.ammoOrdnance = plane.ammoAAM + plane.ammoAGM;
    plane.ordnanceCd = 0.85;
    if (game && game.progression) game.progression.unlock("air_strike");

    this._tmpFwd.set(0, 0, 1).applyQuaternion(plane.quat).normalize();
    this._tmpRight.set(1, 0, 0).applyQuaternion(plane.quat).normalize();
    const side = (plane.ammoOrdnance % 2 === 0) ? 1 : -1;
    const ox = plane.gx + this._tmpRight.x * side * 3.4 + this._tmpFwd.x * 2.5;
    const oy = plane.gy - 0.85;
    const oz = plane.gz + this._tmpRight.z * side * 3.4 + this._tmpFwd.z * 2.5;
    const initSpd = Math.max(195, plane.speedMs + 95);
    const vx = this._tmpFwd.x * initSpd, vy = this._tmpFwd.y * initSpd, vz = this._tmpFwd.z * initSpd;

    const guideTarget = (locked && ((kind === "AAM" && locked.kind === "AIR") || (kind === "AGM" && locked.kind === "GND"))) ? locked : null;
    this._spawnGuidedMissile(ox, oy, oz, vx, vy, vz, kind, guideTarget, true, game);

    if (game && game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(kind === "AAM");
    if (game && game.ui) {
      const mLabel = kind === "AAM" ? (plane.spec.aamName || "AAM") : (plane.spec.agmName || "AGM");
      game.ui.toast(guideTarget
        ? `🚀 FOX-${kind === "AAM" ? "3" : "2"}! ${mLabel} tracking ${guideTarget.name}!`
        : `🚀 ${mLabel} launched (boresight — press [Shift] to lock radar target!)`);
    }
    if (game && game.network && game.network.send) {
      game.network.send({
        type: "rocket_fire", x: +ox.toFixed(1), y: +oy.toFixed(1), z: +oz.toFixed(1),
        vx: +vx.toFixed(1), vy: +vy.toFixed(1), vz: +vz.toFixed(1), kind,
        tgtPeer: (guideTarget && guideTarget.peerId) ? guideTarget.peerId : null
      });
    }
  }

  spawnRemoteMissile(msg, game) {
    const kind = msg.kind === "AAM" ? "AAM" : "AGM";
    const isTargetingMe = !!(msg.tgtPeer && game && game.network && msg.tgtPeer === game.network.peerId && this.activePlane);
    const tgtObj = isTargetingMe ? { id: "__LOCAL_PLANE__", source: "local_plane", ref: this.activePlane } : null;
    this._spawnGuidedMissile(msg.x || 0, msg.y || 20, msg.z || 0, msg.vx || 0, msg.vy || 0, msg.vz || 0, kind, tgtObj, false, game);
    if (game && game.audio && game.audio.playMissileLaunch) {
      const lp = this.activePlane ? this.activePlane : (game.vehicle ? { gx: game.vehicle.pos.x, gz: game.vehicle.pos.z } : null);
      if (lp && Math.hypot((msg.x || 0) - lp.gx, (msg.z || 0) - lp.gz) < 1200) game.audio.playMissileLaunch(kind === "AAM");
    }
  }

  _spawnGuidedMissile(x, y, z, vx, vy, vz, kind, targetObj, fromLocal, game) {
    const grp = new THREE.Group();
    const isAam = (kind === "AAM");
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(isAam ? 0.11 : 0.16, isAam ? 0.11 : 0.16, isAam ? 2.7 : 2.4, 8),
      new THREE.MeshBasicMaterial({ color: isAam ? 0xf8fafc : 0xffd166 })
    );
    body.rotation.x = Math.PI * 0.5; grp.add(body);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(isAam ? 0.24 : 0.32, 2.2, 6),
      new THREE.MeshBasicMaterial({ color: isAam ? 0x38bdf8 : 0xff6b1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending })
    );
    flame.rotation.x = -Math.PI * 0.5; flame.position.z = -2.3; grp.add(flame);
    this.world.toLocal(x, y, z, grp.position);
    this.scene.add(grp);

    this.activeMissiles.push({
      mesh: grp, kind,
      gx: x, gy: y, gz: z,
      ox: x, oy: y, oz: z,
      vx, vy, vz,
      maxSpd: isAam ? 475 : 375,
      turnRate: isAam ? 5.0 : 3.4,
      targetId: targetObj ? targetObj.id : null,
      targetRef: targetObj || null,
      fromLocal,
      life: isAam ? 11.5 : 13.0,
      smokeCd: 0,
      spoofedByFlare: false
    });
  }

  _updateGuidedMissiles(dt, game) {
    for (let i = this.activeMissiles.length - 1; i >= 0; i--) {
      const m = this.activeMissiles[i];
      m.life -= dt;
      const curSpd = Math.hypot(m.vx, m.vy, m.vz) || 1;
      const newSpd = Math.min(m.maxSpd, curSpd + 190 * dt);
      let dirX = m.vx / curSpd, dirY = m.vy / curSpd, dirZ = m.vz / curSpd;

      let tx = null, ty = null, tz = null, tgtValid = false;
      if (m.targetRef && !m.spoofedByFlare) {
        const ref = m.targetRef.ref;
        if (m.targetRef.source === "patrol_jet" && ref && !ref.dead) {
          tx = ref.gx; ty = ref.gy; tz = ref.gz; tgtValid = true;
        } else if (m.targetRef.source === "local_plane" && this.activePlane) {
          tx = this.activePlane.gx; ty = this.activePlane.gy; tz = this.activePlane.gz; tgtValid = true;
        } else if (m.targetRef.source === "remote_plane" && ref && ref.plane) {
          tx = ref.plane.x; ty = ref.plane.y; tz = ref.plane.z; tgtValid = true;
        } else if (m.targetRef.source === "remote_veh" && ref && !ref.onFoot) {
          tx = ref.gx; ty = (ref.gy || 0) + 1.5; tz = ref.gz; tgtValid = true;
        } else if (m.targetRef.source === "mecha" && ref && ref.root && ref.root.visible) {
          tx = ref.gx; ty = (ref._rootY || 0) + 36.0; tz = ref.gz; tgtValid = true;
        } else if (m.targetRef.source === "cryptid" && ref && !ref.dead && (ref.hp === undefined || ref.hp > 0)) {
          tx = ref.x !== undefined ? ref.x : (ref.gx || 0);
          tz = ref.z !== undefined ? ref.z : (ref.gz || 0);
          ty = (ref.y !== undefined ? ref.y : this.world.getTerrainInfo(tx, tz, false).height) + 4.5;
          tgtValid = true;
        }
      }

      if (m.kind === "AAM" && this.activeFlares.length > 0 && !m.spoofedByFlare && m.life < 10.8) {
        for (let f = 0; f < this.activeFlares.length; f++) {
          const fl = this.activeFlares[f];
          if (Math.hypot(fl.gx - m.gx, fl.gy - m.gy, fl.gz - m.gz) < 95) {
            m.spoofedByFlare = true;
            m.targetRef = null;
            tx = fl.gx; ty = fl.gy; tz = fl.gz; tgtValid = true;
            break;
          }
        }
      }

      if (tgtValid && tx !== null) {
        const toX = tx - m.gx, toY = ty - m.gy, toZ = tz - m.gz;
        const dist = Math.hypot(toX, toY, toZ) || 1;
        const steer = Math.min(1, m.turnRate * dt);
        dirX += (toX / dist - dirX) * steer;
        dirY += (toY / dist - dirY) * steer;
        dirZ += (toZ / dist - dirZ) * steer;
        const nl = Math.hypot(dirX, dirY, dirZ) || 1;
        dirX /= nl; dirY /= nl; dirZ /= nl;
      } else if (m.kind === "AGM") {
        dirY -= 0.045 * dt;
      }

      m.vx = dirX * newSpd; m.vy = dirY * newSpd; m.vz = dirZ * newSpd;
      m.gx += m.vx * dt; m.gy += m.vy * dt; m.gz += m.vz * dt;
      this.world.toLocal(m.gx, m.gy, m.gz, m.mesh.position);
      m.mesh.lookAt(m.mesh.position.x + m.vx, m.mesh.position.y + m.vy, m.mesh.position.z + m.vz);

      m.smokeCd -= dt;
      if (m.smokeCd <= 0 && game && game.particles) {
        m.smokeCd = 0.024;
        game.particles.emitRGB(m.gx, m.gy, m.gz, 0, 0.4, 0, 0.94, 0.96, 1.0, 1.35, 0.0, 1.8);
      }

      const gh = this.world.getTerrainInfo(m.gx, m.gz, false).height;
      let detonated = (m.gy <= gh + 0.4 || m.life <= 0);
      let directTarget = null;
      if (!detonated && tgtValid && tx !== null) {
        const prox = (m.targetRef && m.targetRef.source === "mecha") ? 20.0 : (m.kind === "AAM" ? 16.5 : 11.5);
        if (Math.hypot(tx - m.gx, ty - m.gy, tz - m.gz) < prox) {
          detonated = true;
          directTarget = m.targetRef;
        }
      }

      if (detonated) {
        const hitY = Math.max(gh + 0.5, m.gy);
        if (game && game.particles) {
          game.particles.emitCrashBurst(m.gx, hitY, m.gz, m.kind === "AGM" ? 4.8 : 3.6, "rock", game.weather ? game.weather.weather : "clear");
        }
        if (game && game.audio && game.audio.playArtilleryExplosion) {
          game.audio.playArtilleryExplosion(m.kind === "AGM" ? 0.85 : 0.65);
        }
        if (m.fromLocal && game) {
          if (directTarget && directTarget.source === "patrol_jet") {
            this._destroyPatrolJet(directTarget.ref, game, m.kind === "AAM" ? "AAM SEEKER" : "AGM");
          } else if (directTarget && (directTarget.source === "remote_plane" || directTarget.source === "remote_veh")) {
            if (game.showCombatHitmarker) game.showCombatHitmarker("kill", `${m.kind} DIRECT HIT!`);
            if (game.network && game.network.send) {
              game.network.send({
                type: "cannon_fire", shell: m.kind === "AGM" ? "he" : "ap", cal: m.kind === "AGM" ? 155 : 120,
                x0: m.ox, y0: m.oy, z0: m.oz, x1: m.gx, y1: hitY, z1: m.gz,
                hp: directTarget.peerId, hlx: 0, hly: 1.8, hlz: 0, hpart: "turret", hnx: 0, hny: 1, hnz: 0
              });
            }
          }
          if (game.cryptids && game.cryptids.applyCannonHit) {
            const cRes = game.cryptids.applyCannonHit(m.gx, hitY, m.gz, "he", game.audio, m.kind === "AGM" ? 155 : 120);
            if (cRes && cRes.hit) {
              if (game.showCombatHitmarker) game.showCombatHitmarker("crit", cRes.kind === "godzilla" ? (cRes.staggered ? "KAIJU STAGGERED!" : "GODZILLA DIRECT HIT!") : "CRYPTID HIT!");
              if (cRes.kind === "godzilla" && game.ui && cRes.staggered) {
                game.ui.toast("☢ AIRSTRIKE DIRECT HIT! Godzilla staggered by missile salvo!");
              }
            }
          }
          if (game._hitOceanCryptids) game._hitOceanCryptids(m.gx, hitY, m.gz, m.kind === "AGM" ? 72 : 45);
          if (m.kind === "AGM" && game.gasStations) game.gasStations.checkProjectileHit(m.gx, hitY, m.gz, 18.0, game, false);
          if (game.townNpcs && game.townNpcs.applyExplosionBlast) {
            game.townNpcs.applyExplosionBlast(m.gx, hitY, m.gz, m.kind === "AGM" ? 26.0 : 14.0, 1.45, game.audio, game.particles, game.ui, game, m.kind === "AGM" ? "Air-to-Ground Missile" : "Air-to-Air Missile");
          }
          if (game._damageMilitiaPatrolsAt) game._damageMilitiaPatrolsAt(m.gx, hitY, m.gz, m.kind === "AGM" ? 24.0 : 14.0, 140);
          if (m.kind === "AGM" && game._applyIncomingOrdnanceDamage) {
            game._applyIncomingOrdnanceDamage(m.gx, hitY, m.gz, "rocket122", 155, true, m.ox, m.oy, m.oz, null);
          }
        }
        this.scene.remove(m.mesh);
        this.activeMissiles.splice(i, 1);
      }
    }
  }

  // ==========================================================================
  // REVAMPED 6-DOF QUATERNION FLIGHT PHYSICS, SUSPENSION, FUEL, BRAKES & CRASHES!
  // ==========================================================================
  update(dt, input, game) {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const stepDt = Math.min(0.05, Math.max(0.001, dt));
    if (this._stallBeepCd > 0) this._stallBeepCd -= stepDt;
    if (this._wakeSprayCd > 0) this._wakeSprayCd -= stepDt;
    if (this._dustSprayCd > 0) this._dustSprayCd -= stepDt;
    if (this._brakeSmokeCd > 0) this._brakeSmokeCd -= stepDt;

    let wakeVisible = false;
    let dustVisible = false;

    for (let i = this.spawnedPlanes.length - 1; i >= 0; i--) {
      const p = this.spawnedPlanes[i];
      const sp = p.spec;
      const isActive = (this.activePlane === p);
      if (p.cannonCd > 0) p.cannonCd = Math.max(0, p.cannonCd - stepDt);
      if (p.ordnanceCd > 0) p.ordnanceCd = Math.max(0, p.ordnanceCd - stepDt);
      if (p.flareCd > 0) p.flareCd = Math.max(0, p.flareCd - stepDt);

      // Process Cascading 5-Flare Salvo!
      if (p.flareSalvoLeft > 0) {
        p.flareSalvoTimer -= stepDt;
        if (p.flareSalvoTimer <= 0) {
          const sideSign = (p.flareSalvoLeft % 2 === 0) ? -1 : 1;
          this._ejectSingleFlare(p, sideSign, game);
          p.flareSalvoLeft--;
          p.flareSalvoTimer = 0.075;
        }
      }

      let ctrlRoll = 0, ctrlPitch = 0, ctrlYaw = 0, braking = false;
      const prevSpeedMs = p.speedMs || 0;
      if (isActive && input) {
        ctrlRoll = input.roll || 0;
        ctrlPitch = input.pitch || 0;
        ctrlYaw = input.yaw || 0;
        braking = !!input.brake;
        p._lastCtrlRoll = ctrlRoll;
        p._lastCtrlPitch = ctrlPitch;
        p._lastCtrlYaw = ctrlYaw;

        // Fuel Check & Realistic Consumption (Afterburner burns 2.6x faster!)
        if (p.fuel <= 0) {
          p.fuel = 0;
          p.throttle = Math.max(0, p.throttle - 0.8 * stepDt);
          if (p.vtolMode) {
            p.vtolMode = false;
            if (game && game.ui) game.ui.toast("⚠ VTOL HOVER LOST — Fuel exhausted! Glide carefully!", true);
          }
        } else {
          const thrDelta = (input.thrUp ? 0.58 : 0) - (input.thrDown ? 0.68 : 0);
          const maxThr = sp.engineType === "afterburner" ? 1.15 : 1.0;
          p.throttle = Math.max(0, Math.min(maxThr, p.throttle + thrDelta * stepDt));
          const abMult = p.throttle > 1.0 ? 2.6 : 1.0;
          const burn = (sp.fuelBurnPerSec || 2.0) * (0.08 + p.throttle * 0.92) * abMult * stepDt;
          p.fuel = Math.max(0, p.fuel - burn);
          if (p.fuel <= p.fuelCapacity * 0.18 && !p.lowFuelWarned) {
            p.lowFuelWarned = true;
            if (game && game.ui) game.ui.toast(`⛽ LOW FUEL (<18%)! Land at any Airstrip Hangar or AZS Station to refuel!`, true);
          }
          if (p.fuel <= 0) {
            if (p.vtolMode) p.vtolMode = false;
            if (game && game.ui) game.ui.toast(`⚠ FUEL EXHAUSTED — ENGINE FLAMEOUT! Glide carefully to an emergency landing!`, true);
          }
        }

        // Auto-refuel if parked/taxiing slowly near an Airstrip Hangar OR AZS Gas Station!
        if (p.onGround && p.speedKmh < 12 && p.fuel < p.fuelCapacity * 0.99) {
          const nearStrip = this.findNearbyAirstrip(p.gx, p.gz, 95);
          const nearGas = game && game.gasStations && game.gasStations.getNearbyStation ? game.gasStations.getNearbyStation(p.gx, p.gz, 35) : null;
          if (nearStrip || nearGas) {
            p.fuel = Math.min(p.fuelCapacity, p.fuel + p.fuelCapacity * 0.25 * stepDt);
            p.lowFuelWarned = false;
          }
        }

        p.airbraking = !p.onGround && braking;
        p.groundBraking = p.onGround && braking;

        if (p.vtolMode && sp.vtol && p.fuel > 0) {
          // FALKE-140 VTOL HOVER PHYSICS (Strictly requires fuel > 0!)
          this._tmpE.setFromQuaternion(p.quat, "YXZ");
          let yv = this._tmpE.y;
          yv += ((ctrlYaw || -ctrlRoll * 0.75) * 1.25) * stepDt;
          const tRoll = ctrlRoll * 0.28;
          const tPitch = ctrlPitch * 0.22;
          this._tmpQ.setFromEuler(this._tmpE.set(tPitch, yv, tRoll, "YXZ"));
          p.quat.slerp(this._tmpQ, Math.min(1, stepDt * 6.0));
          const liftAcc = (p.throttle - 0.50) * 38.0;
          p.vy = (p.vy + liftAcc * stepDt) * Math.exp(-2.0 * stepDt);
          const fwdCmd = (ctrlPitch < 0 ? 1 : (ctrlPitch > 0 ? -1 : 0)) * 48;
          const sY = Math.sin(yv), cY = Math.cos(yv);
          const dragV = braking ? 3.8 : 1.4;
          p.vx += (sY * fwdCmd - p.vx * dragV) * stepDt;
          p.vz += (cY * fwdCmd - p.vz * dragV) * stepDt;
          p.gx += p.vx * stepDt; p.gy += p.vy * stepDt; p.gz += p.vz * stepDt;
          p.speedMs = Math.hypot(p.vx, p.vy, p.vz);
          p.speedKmh = p.speedMs * 3.6;
          p.gLoad = 1.0;
        } else {
          // TRUE 6-DOF QUATERNION AERODYNAMICS (INFINITE BARREL ROLLS, LOOPS, G-BLEED, AIRBRAKES!)
          const maxMs = (sp.maxKmh || 300) / 3.6;
          const stallMs = (sp.stallKmh || 70) / 3.6;
          const takeoffMs = (sp.takeoffKmh || 95) / 3.6;

          const ctrlAuth = p.onGround
            ? Math.min(1, p.speedMs / Math.max(8, takeoffMs * 0.55))
            : Math.max(0.28, Math.min(1.05, p.speedMs / takeoffMs));

          if (p.onGround) {
            // Ground Rollout: A/D steers nosewheel, ArrowDown rotates nose up for liftoff!
            const steer = ctrlYaw * (1.05 * Math.min(1, p.speedMs / 10 + 0.20)) * stepDt;
            this._tmpQ2.setFromAxisAngle(this._tmpUp.set(0, 1, 0), steer);
            p.quat.premultiply(this._tmpQ2).normalize();

            if (p.speedMs >= takeoffMs * 0.72 && ctrlPitch < 0) {
              const dp = ctrlPitch * sp.pitchRate * 0.62 * stepDt;
              this._tmpQ2.setFromAxisAngle(this._tmpRight.set(1, 0, 0), dp);
              p.quat.multiply(this._tmpQ2).normalize();
            }
            p.angRoll = 0; p.angPitch = 0; p.angYaw = 0; p.gLoad = 1.0;
          } else {
            // FULL 360° UNRESTRICTED FLIGHT ROTATIONS IN LOCAL AIRCRAFT FRAME!
            // Local +Z = Forward (Nose), Local +X = Port (Left Wing), Local +Y = Dorsal Up
            // ArrowLeft (ctrlRoll = -1) rolls LEFT wing (+X) DOWN -> negative Z rotation!
            const tRollRate  = ctrlRoll * (sp.rollRate || 2.2) * ctrlAuth;
            const tPitchRate = ctrlPitch * (sp.pitchRate || 1.5) * ctrlAuth;
            const tYawRate   = ctrlYaw * (sp.turnRate || 1.1) * 0.72 * ctrlAuth;

            p.angRoll  += (tRollRate  - p.angRoll)  * Math.min(1, stepDt * 7.5);
            p.angPitch += (tPitchRate - p.angPitch) * Math.min(1, stepDt * 7.0);
            p.angYaw   += (tYawRate   - p.angYaw)   * Math.min(1, stepDt * 6.0);

            // Apply smooth local pitch (around local +X), local roll (around local +Z), local yaw (around local +Y)!
            this._tmpQ2.setFromEuler(this._tmpE.set(p.angPitch * stepDt, p.angYaw * stepDt, p.angRoll * stepDt, "YXZ"));
            p.quat.multiply(this._tmpQ2).normalize();

            // Gentle wing-leveling stabilization ONLY while browsing a modal (Map/Options autopilot hold)
            if (input.autopilotHold) {
              this._tmpE.setFromQuaternion(p.quat, "YXZ");
              this._tmpE.z *= Math.exp(-2.4 * stepDt);
              this._tmpE.x *= Math.exp(-1.5 * stepDt);
              p.quat.setFromEuler(this._tmpE);
            }

            // FIXED COORDINATED BANK-TO-TURN AERODYNAMICS:
            // Refresh fwd & dorsal up FIRST!
            // Banking LEFT (ArrowLeft) tilts dorsal UP toward +X (Left), so (up.x * fwd.z - up.z * fwd.x) > 0.
            // Rotating world +Y by POSITIVE (+liftYawDelta) turns nose (+Z) toward +X (LEFT!!).
            this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat).normalize();
            this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat).normalize();
            const liftYawDelta = (this._tmpUp.x * this._tmpFwd.z - this._tmpUp.z * this._tmpFwd.x);
            this._tmpQ2.setFromAxisAngle(this._tmpV3.set(0, 1, 0), +liftYawDelta * (sp.turnRate || 1.1) * 0.95 * ctrlAuth * stepDt);
            p.quat.premultiply(this._tmpQ2).normalize();

            // Realistic G-Load Calculation for Turn Speed Bleed!
            const turnOmega = Math.abs(p.angPitch) + Math.abs(liftYawDelta) * 0.95;
            p.gLoad = Math.min(9.5, 1.0 + (turnOmega * p.speedMs) / 9.81 * 0.55);
          }

          this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat).normalize();
          this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat).normalize();

          // Thrust, Parasitic Drag, High-G Turn Speed Bleed, Gravity Climb/Dive & Airbrakes/Wheel Brakes!
          const gearDrag = p.gearDown ? 0.14 : 0.0;
          const airbrakeDrag = p.airbraking ? 26.5 : 0.0;
          const wheelBrakeDrag = p.groundBraking ? 30.0 : 0.0;
          const gBleedDrag = (!p.onGround && p.gLoad > 1.35) ? Math.pow(p.gLoad - 1.2, 1.55) * 4.4 : 0.0;
          const effMaxMs = maxMs * (1.0 - gearDrag);
          const thrustAcc = (p.fuel > 0 ? p.throttle * (sp.accel || 24) : 0);
          const aeroDrag = (p.speedMs / Math.max(1, effMaxMs)) * (sp.accel || 24) * (0.88 + gearDrag);
          const gravAcc = p.onGround ? 0 : (-this._tmpFwd.y * 19.5);
          const totalAcc = thrustAcc - aeroDrag - gBleedDrag - airbrakeDrag - wheelBrakeDrag + gravAcc;

          p.speedMs = Math.max(0, Math.min(maxMs * 1.12, p.speedMs + totalAcc * stepDt));
          if (p.groundBraking && p.speedMs < 1.2) p.speedMs = 0;
          p.speedKmh = p.speedMs * 3.6;

          if (p.airbraking && game && p.speedKmh > 140) {
            game.cameraShake = Math.max(game.cameraShake || 0, 0.08);
          }
          if (p.groundBraking && p.speedKmh > 25 && this._brakeSmokeCd <= 0 && game && game.particles) {
            this._brakeSmokeCd = 0.055;
            game.particles.emitRGB(p.gx, p.gy - sp.gearHeight + 0.3, p.gz, (Math.random() - 0.5) * 2, 1.8, (Math.random() - 0.5) * 2, 0.85, 0.85, 0.88, 1.3, 0.0, 1.2);
          }

          let sinkVy = 0;
          if (!p.onGround && p.speedMs < stallMs) {
            const stallDef = (stallMs - p.speedMs) / stallMs;
            sinkVy = -stallDef * 19.5;
            if (this._stallBeepCd <= 0 && game && game.audio && game.audio.playStallBeep) {
              game.audio.playStallBeep();
              this._stallBeepCd = 0.50;
            }
          }
          p.vx = this._tmpFwd.x * p.speedMs;
          p.vy = this._tmpFwd.y * p.speedMs + sinkVy;
          p.vz = this._tmpFwd.z * p.speedMs;

          if (p.onGround && (p.speedMs < takeoffMs * 0.92 || p.vy < 1.5)) p.vy = 0;
          p.gx += p.vx * stepDt;
          p.gy += p.vy * stepDt;
          p.gz += p.vz * stepDt;
        }
      } else if (!p.onGround) {
        // REALISTIC PILOTLESS AIRBORNE PHYSICS (Exiting mid-air NEVER freezes the plane in the sky!)
        // Engines gradually spool down, aircraft noses into a ballistic glide/dive until ground/water impact -> FIREBALL!
        p.throttle *= Math.exp(-0.22 * stepDt);
        p.vtolMode = false;
        p.airbraking = false;
        p.groundBraking = false;
        const maxMs = (sp.maxKmh || 300) / 3.6;
        // Slowly pitch nose downward under unpiloted gravity
        this._tmpQ2.setFromAxisAngle(this._tmpRight.set(1, 0, 0), 0.16 * stepDt);
        p.quat.multiply(this._tmpQ2).normalize();
        this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat).normalize();
        const gravAcc = -this._tmpFwd.y * 19.5;
        const dragAcc = (p.speedMs / Math.max(1, maxMs)) * (sp.accel || 22) * 0.72;
        p.speedMs = Math.max(24, Math.min(maxMs * 1.15, p.speedMs + (p.throttle * (sp.accel || 22) - dragAcc + gravAcc) * stepDt));
        p.speedKmh = p.speedMs * 3.6;
        p.vx = this._tmpFwd.x * p.speedMs;
        p.vy = this._tmpFwd.y * p.speedMs - 9.8 * stepDt * 2.2;
        p.vz = this._tmpFwd.z * p.speedMs;
        p.gx += p.vx * stepDt;
        p.gy += p.vy * stepDt;
        p.gz += p.vz * stepDt;
      } else {
        // Parked on runway: gently coast to a complete stop
        p.throttle *= Math.exp(-2.8 * stepDt);
        p.speedMs *= Math.exp(-1.8 * stepDt);
        if (p.speedMs < 0.35) p.speedMs = 0;
        p.speedKmh = p.speedMs * 3.6;
        this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat).normalize();
        p.vx = this._tmpFwd.x * p.speedMs;
        p.vy = 0;
        p.vz = this._tmpFwd.z * p.speedMs;
        p.gx += p.vx * stepDt;
        p.gz += p.vz * stepDt;
        p.airbraking = false; p.groundBraking = false;
      }

      // Extract Euler angles (yaw/pitch/roll) from Quaternion for HUD, Camera & Multiplayer sync
      this._tmpE.setFromQuaternion(p.quat, "YXZ");
      p.pitch = this._tmpE.x;
      p.yaw   = this._tmpE.y;
      p.roll  = this._tmpE.z;

      // 1. CHECK MECHA COLLISION (Crashing into a 68m EINHEIT Titan explodes plane & damages Mecha!)
      if (isActive && game && game.savannaMechas && game.savannaMechas.checkPlaneCollision) {
        const hitM = game.savannaMechas.checkPlaneCollision(p.gx, p.gy, p.gz, 6.5, game.particles, game.audio, game);
        if (hitM) {
          this._crashPlane(p, `COLLISION WITH ${hitM.name || "EINHEIT TITAN"}`, game);
          continue;
        }
      }

      // 2. GROUND, UNEVEN SLOPE ALIGNMENT, OLEO SUSPENSION & DESTRUCTIVE CRASH CHECK!
      const gInfo = this.world.getTerrainInfo(p.gx, p.gz, false);
      const nextGroundY = gInfo.height;
      const rc = this.world.getRiverChannel ? this.world.getRiverChannel(p.gx, p.gz) : null;
      const overRiver = !!(rc && rc.seg && rc.dist < rc.seg.halfWidth + 14);
      const overOcean = (nextGroundY < seaL - 0.25);
      const overWater = overOcean || overRiver;
      const waterSurfY = overRiver ? Math.max(seaL, rc.waterY) : seaL;
      const nextSurfY = sp.amphibious ? Math.max(nextGroundY, waterSurfY + 0.15) : nextGroundY;
      const floorY = nextSurfY + (p.gearDown ? sp.gearHeight : (sp.amphibious ? 1.85 : 1.05));
      p.agl = Math.max(0, p.gy - floorY);

      if (p.gy <= floorY + 0.12) {
        const impactVy = Math.abs(p.vy);
        this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat);
        const invertedHit = (this._tmpUp.y < 0.35);

        // REAL CRASH CONDITIONS (Both piloted AND pilotless abandoned planes crash in a fireball!)
        if (!p.onGround) {
          if (!isActive) {
            this._crashPlane(p, "PILOTLESS CRASH", game);
            continue;
          }
          if (overWater && !sp.amphibious) {
            this._crashPlane(p, "WATER IMPACT", game);
            continue;
          }
          if (invertedHit || impactVy > 15.5 || (!p.gearDown && !sp.amphibious && p.speedMs > 24 && impactVy > 5.5)) {
            this._crashPlane(p, invertedHit ? "INVERTED GROUND IMPACT" : (!p.gearDown ? "GEAR-UP BELLY CRASH" : "HARD IMPACT"), game);
            continue;
          }
        }

        // SAFE TOUCHDOWN -> 3-POINT UNEVEN TERRAIN SLOPE ALIGNMENT & SPRING-DAMPER OLEO COMPRESSION!
        if (!p.onGround && impactVy > 1.2) {
          const shock = Math.min(1.0, impactVy / 10.5);
          p.gearComp.nose = Math.min(1.0, p.gearComp.nose + shock * 0.85);
          p.gearComp.left = Math.min(1.0, p.gearComp.left + shock * 0.95);
          p.gearComp.right = Math.min(1.0, p.gearComp.right + shock * 0.95);
          if (game && game.audio && game.audio.playImpact) game.audio.playImpact(Math.min(0.65, impactVy * 0.06));
          if (game && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
            // Twin main-gear touchdown rubber smoke puffs!
            const sYt = Math.sin(p.yaw), cYt = Math.cos(p.yaw);
            const tSpan = Math.min(2.8, sp.wingspan * 0.16);
            const tdY = floorY - sp.gearHeight + 0.25;
            const puffs = overWater ? 2 : 3;
            for (let tp = 0; tp < puffs; tp++) {
              const side = (tp % 2 === 0) ? 1 : -1;
              game.particles.emitRGB(
                p.gx + cYt * tSpan * side, tdY, p.gz - sYt * tSpan * side,
                -sYt * (2 + Math.random() * 3), 1.4 + Math.random() * 1.4, -cYt * (2 + Math.random() * 3),
                overWater ? 0.80 : 0.90, overWater ? 0.92 : 0.90, overWater ? 1.0 : 0.92,
                1.25, -0.5, 1.8
              );
            }
          }
          if (isActive && game) {
            game.cameraShake = Math.max(game.cameraShake || 0, Math.min(0.42, shock * 0.38));
          }
          if (p.wasAirborne && p.maxAltThisFlight >= 55 && isActive && game && game.progression) {
            p.wasAirborne = false;
            if (overWater && sp.amphibious) game.progression.unlock("water_skimmer");
            else game.progression.unlock("butter_landing");
            p.maxAltThisFlight = 0;
          }
        }

        p.gy = floorY;
        p.onGround = true;
        p.onWater = overWater && sp.amphibious;
        if (p.vy < 0) p.vy = 0;

        // Sample terrain heights at Nose (+Z), Left Main (+X), and Right Main (-X) to tilt chassis onto uneven ground!
        const sY = Math.sin(p.yaw), cY = Math.cos(p.yaw);
        const fSpan = sp.length * 0.32, wSpan = Math.min(3.5, sp.wingspan * 0.22);
        const hNose = p.onWater ? waterSurfY : this.world.getTerrainInfo(p.gx + sY * fSpan, p.gz + cY * fSpan, false).height;
        const hTail = p.onWater ? waterSurfY : this.world.getTerrainInfo(p.gx - sY * fSpan, p.gz - cY * fSpan, false).height;
        const hLeft = p.onWater ? waterSurfY : this.world.getTerrainInfo(p.gx + cY * wSpan, p.gz - sY * wSpan, false).height;
        const hRght = p.onWater ? waterSurfY : this.world.getTerrainInfo(p.gx - cY * wSpan, p.gz + sY * wSpan, false).height;

        const slopePitch = -Math.atan2(hNose - hTail, fSpan * 2);
        const slopeRoll  =  Math.atan2(hLeft - hRght, wSpan * 2);

        // REAL PHYSICS-BASED GROUND SUSPENSION & WEIGHT TRANSFER (Like Cars — ZERO nose dip at 0 km/h!)
        const longDecel = (prevSpeedMs - p.speedMs) / stepDt; // Only >0 when ACTUALLY decelerating from motion!
        const brakeTorque = (p.speedMs > 0.6 && longDecel > 0.2) ? Math.min(0.065, longDecel * 0.0022) : 0;
        const accelSquat  = (p.speedMs > 0.6 && longDecel < -0.5) ? Math.max(-0.042, longDecel * 0.0014) : 0;
        const latRollBias = (p.speedMs > 2.0) ? Math.max(-0.06, Math.min(0.06, -ctrlYaw * Math.min(1, p.speedMs / 35) * 0.045)) : 0;

        // Smooth damped harmonic spring-damper for chassis pitch & roll suspension
        const targetSuspP = brakeTorque + accelSquat;
        const targetSuspR = latRollBias;
        p.suspPitchVel += ((targetSuspP - (p.suspPitch || 0)) * 34.0 - (p.suspPitchVel || 0) * 8.5) * stepDt;
        p.suspPitch = (p.suspPitch || 0) + p.suspPitchVel * stepDt;
        p.suspRollVel  += ((targetSuspR - (p.suspRoll  || 0)) * 32.0 - (p.suspRollVel  || 0) * 8.2) * stepDt;
        p.suspRoll  = (p.suspRoll  || 0) + p.suspRollVel  * stepDt;

        const wantPitch = (p.speedMs >= (sp.takeoffKmh || 95) / 3.6 * 0.72 && ctrlPitch < 0)
          ? Math.min(slopePitch, p.pitch)
          : (slopePitch + p.suspPitch);
        this._tmpQ.setFromEuler(this._tmpE.set(wantPitch, p.yaw, slopeRoll + p.suspRoll, "YXZ"));
        p.quat.slerp(this._tmpQ, Math.min(1, stepDt * 8.5));

        // Individual oleo suspension compression driven by real slope + weight transfer (ZERO fake jump at 0 km/h!)
        const diveLoad = Math.max(0, p.suspPitch * 7.5);
        const rollLoad = p.suspRoll * 5.0;
        const bumpL = Math.max(0, Math.min(1, 0.20 + (hLeft - nextGroundY) * 0.35 + Math.max(0, -rollLoad)));
        const bumpR = Math.max(0, Math.min(1, 0.20 + (hRght - nextGroundY) * 0.35 + Math.max(0,  rollLoad)));
        const bumpN = Math.max(0, Math.min(1, 0.20 + (hNose - nextGroundY) * 0.35 + diveLoad));
        p.gearComp.left  += (bumpL - p.gearComp.left)  * Math.min(1, stepDt * 12);
        p.gearComp.right += (bumpR - p.gearComp.right) * Math.min(1, stepDt * 12);
        p.gearComp.nose  += (bumpN - p.gearComp.nose)  * Math.min(1, stepDt * 12);
      } else {
        p.onGround = false;
        p.onWater = false;
        // Gear relaxes to full unloaded extension in flight
        p.gearComp.nose  += (0 - p.gearComp.nose)  * Math.min(1, stepDt * 8);
        p.gearComp.left  += (0 - p.gearComp.left)  * Math.min(1, stepDt * 8);
        p.gearComp.right += (0 - p.gearComp.right) * Math.min(1, stepDt * 8);
        if (p.agl > 10) p.wasAirborne = true;
        if (p.agl > p.maxAltThisFlight) p.maxAltThisFlight = p.agl;
      }

      // 3A. LOW-ALTITUDE WATER GROUND-EFFECT (<100m over sea or river!)
      if (isActive && overWater && !p.onGround) {
        const altAboveWater = p.gy - waterSurfY;
        if (altAboveWater > 0.5 && altAboveWater < 100.0 && (p.speedKmh > 55 || p.vtolMode)) {
          wakeVisible = true;
          const prox = Math.pow(1.0 - altAboveWater / 100.0, 1.28);
          const spdF = Math.min(1.15, (p.speedKmh / 280) + (p.vtolMode ? 0.85 : 0.15));
          const eff = Math.min(1.0, prox * spdF);
          const wk = this.waterWake;
          wk.phase = (wk.phase + stepDt * (1.8 + eff * 2.6)) % 1.0;
          this.world.toLocal(p.gx, waterSurfY + 0.18, p.gz, wk.grp.position);
          wk.grp.rotation.y = p.yaw; wk.grp.visible = true;
          const baseSc = 0.65 + (altAboveWater / 100.0) * 1.15 + eff * 0.65;
          const p1 = wk.phase, p2 = (wk.phase + 0.5) % 1.0;
          wk.ring1.scale.setScalar(baseSc * (0.55 + p1 * 1.55)); wk.ring1.material.opacity = (1.0 - p1) * eff * 0.68;
          wk.ring2.scale.setScalar(baseSc * (0.55 + p2 * 1.55)); wk.ring2.material.opacity = (1.0 - p2) * eff * 0.55;
          const vLen = 0.55 + eff * 1.35;
          wk.wakeL.scale.set(0.75 + eff * 0.75, vLen, 1); wk.wakeR.scale.set(0.75 + eff * 0.75, vLen, 1); wk.wakeC.scale.set(0.8 + eff * 0.8, vLen * 0.9, 1);
          wk.wakeL.material.opacity = eff * 0.52; wk.wakeR.material.opacity = eff * 0.52; wk.wakeC.material.opacity = eff * 0.48;

          if (this._wakeSprayCd <= 0 && game && game.particles) {
            this._wakeSprayCd = Math.max(0.018, 0.065 - eff * 0.045);
            const sY = Math.sin(p.yaw), cY = Math.cos(p.yaw), rX = cY, rZ = -sY;
            const spreadW = 4.5 + altAboveWater * 0.18;
            for (const side of [-1, 1]) {
              const px = p.gx - sY * (8 + Math.random() * 14) + rX * side * (spreadW * (0.45 + Math.random() * 0.55));
              const pz = p.gz - cY * (8 + Math.random() * 14) + rZ * side * (spreadW * (0.45 + Math.random() * 0.55));
              game.particles.emitRGB(px, waterSurfY + 0.5, pz, rX * (4 + eff * 12) * side - sY * 4, 3.5 + eff * 14.5 + Math.random() * 4.5, rZ * (4 + eff * 12) * side - cY * 4, 0.86, 0.96, 1.0, 1.8 + eff * 2.8, -5.5, 1.45 + eff * 1.1);
            }
          }
        }
      }

      // 3B. LOW-ALTITUDE GROUND / DIRT / SAND / SNOW DOWNWASH VORTEX (<55m over land!)
      if (isActive && !overWater && p.agl < 55.0 && (p.speedKmh > 65 || (p.vtolMode && p.throttle > 0.35))) {
        dustVisible = true;
        const proxD = Math.pow(1.0 - p.agl / 55.0, 1.35);
        const effD = Math.min(1.0, proxD * ((p.speedKmh / 240) + (p.vtolMode ? 0.95 : 0.20)));
        const gd = this.groundDust;
        gd.phase = (gd.phase + stepDt * (2.2 + effD * 2.4)) % 1.0;
        this.world.toLocal(p.gx, nextGroundY + 0.25, p.gz, gd.grp.position);
        gd.grp.visible = true;
        // Biome-matched dust color (Arctic Snow, Savanna Gold Sand, Taiga Dirt)
        const bio = (this.world.getBiomeName ? this.world.getBiomeName(p.gx, p.gz) : "").toLowerCase();
        const dRgb = bio.includes("arctic") || bio.includes("ice") || bio.includes("snow") ? [0.92, 0.96, 1.0]
          : (bio.includes("savanna") || bio.includes("zolotoy") || bio.includes("dune") ? [0.84, 0.72, 0.48] : [0.56, 0.45, 0.33]);
        gd.ring1.material.color.setRGB(dRgb[0], dRgb[1], dRgb[2]);
        gd.ring2.material.color.setRGB(dRgb[0], dRgb[1], dRgb[2]);
        const dp1 = gd.phase, dp2 = (gd.phase + 0.5) % 1.0;
        gd.ring1.scale.setScalar(0.6 + dp1 * 1.65); gd.ring1.material.opacity = (1.0 - dp1) * effD * 0.55;
        gd.ring2.scale.setScalar(0.6 + dp2 * 1.65); gd.ring2.material.opacity = (1.0 - dp2) * effD * 0.44;

        if (this._dustSprayCd <= 0 && game && game.particles) {
          this._dustSprayCd = Math.max(0.022, 0.07 - effD * 0.045);
          const sY = Math.sin(p.yaw), cY = Math.cos(p.yaw), rX = cY, rZ = -sY;
          for (const side of [-1, 1]) {
            const ang = Math.random() * Math.PI * 2;
            const px = p.gx - sY * (6 + Math.random() * 10) + rX * side * (4 + Math.random() * 8);
            const pz = p.gz - cY * (6 + Math.random() * 10) + rZ * side * (4 + Math.random() * 8);
            game.particles.emitRGB(px, nextGroundY + 0.6, pz, Math.cos(ang) * (5 + effD * 10), 2.5 + effD * 10.5, Math.sin(ang) * (5 + effD * 10), dRgb[0], dRgb[1], dRgb[2], 2.0 + effD * 2.6, -2.8, 1.6 + effD * 1.0);
          }
        }
      }

      // 4. ANIMATE 3D MESH (Quaternion, Control Surfaces, Airbrakes, Spring-Damper Gear, Fuel Bar, Lights!)
      this.world.toLocal(p.gx, p.gy, p.gz, p.mesh.position);
      p.mesh.quaternion.copy(p.quat);
      const ud = p.mesh.userData;
      if (ud) {
        if (ud.props) {
          const propSpd = (p.fuel > 0 ? (0.8 + p.throttle * 30.0) : 0.25) * stepDt;
          for (let k = 0; k < ud.props.length; k++) ud.props[k].rotation.z += propSpd;
        }
        if (ud.afterburners) {
          const abVis = p.fuel > 0 && p.throttle > 0.35;
          const abOp = Math.min(0.95, Math.max(0, (p.throttle - 0.30) * 1.05));
          const abSc = 0.65 + p.throttle * 0.98 + Math.sin(performance.now() * 0.05) * 0.12;
          for (let k = 0; k < ud.afterburners.length; k++) {
            const c = ud.afterburners[k]; c.visible = abVis; c.material.opacity = abOp; c.scale.set(1, abSc, 1);
          }
        }
        if (ud.ailerons) {
          for (let k = 0; k < ud.ailerons.length; k++) {
            const a = ud.ailerons[k];
            // ArrowLeft (ctrlRoll = -1) -> Left (+1) aileron trails UP (+), Right (-1) trails DOWN (-)!
            const tgt = -ctrlRoll * a.side * 0.44;
            a.mesh.rotation.x += (tgt - a.mesh.rotation.x) * Math.min(1, stepDt * 14);
          }
        }
        if (ud.elevators) {
          for (let k = 0; k < ud.elevators.length; k++) {
            const ev = ud.elevators[k];
            const meshEv = ev.mesh || ev;
            // FIXED ELEVATOR SIGN: ArrowDown (ctrlPitch = -1, pull nose UP) -> rear elevator trailing edge swings UP (+) !
            // Forward canards sit ahead of CG -> trailing edge swings DOWN (-) to lift nose UP!
            const tgt = ev.isCanard ? (ctrlPitch * 0.34) : (-ctrlPitch * 0.42);
            meshEv.rotation.x += (tgt - meshEv.rotation.x) * Math.min(1, stepDt * 14);
          }
        }
        if (ud.rudders) {
          for (let k = 0; k < ud.rudders.length; k++) {
            // FIXED RUDDER SIGN: A (ctrlYaw = +1, yaw nose LEFT +X) -> rudder trailing edge (-Z) swings LEFT (+X) via NEGATIVE rotY!
            const tgt = -ctrlYaw * 0.44;
            ud.rudders[k].rotation.y += (tgt - ud.rudders[k].rotation.y) * Math.min(1, stepDt * 14);
          }
        }
        // Animate Airbrake Panels [SPACE]
        const tgtAb = p.airbraking ? 1.0 : 0.0;
        p.airbrakeAnim += (tgtAb - p.airbrakeAnim) * Math.min(1, stepDt * 8.0);
        if (ud.airbrakes) {
          for (let k = 0; k < ud.airbrakes.length; k++) {
            const ab = ud.airbrakes[k];
            ab.mesh.rotation[ab.axis] = ab.openAngle * p.airbrakeAnim;
          }
        }
        // Animate Spring-Damper Oleo Landing Gear Legs + Gear Retraction [G]
        if (ud.gearLegs) {
          for (let k = 0; k < ud.gearLegs.length; k++) {
            const gl = ud.gearLegs[k];
            const comp = p.gearComp[gl.role] || 0;
            gl.lowerGrp.position.y = comp * gl.travel;
          }
        }
        if (ud.gearGroup && sp.retractableGear) {
          const targetG = p.gearDown ? 1.0 : 0.0;
          p.gearAnim += (targetG - p.gearAnim) * Math.min(1, stepDt * 4.5);
          ud.gearGroup.scale.y = Math.max(0.01, p.gearAnim);
          ud.gearGroup.visible = p.gearAnim > 0.04;
        }
        if (ud.vtolNozzles && ud.vtolNozzles.length > 0) {
          const tRot = p.vtolMode ? -Math.PI * 0.48 : 0;
          for (let k = 0; k < ud.vtolNozzles.length; k++) ud.vtolNozzles[k].rotation.x += (tRot - ud.vtolNozzles[k].rotation.x) * Math.min(1, stepDt * 5.0);
        }
        if (ud.vtolDoors && ud.vtolDoors.length > 0) {
          const dRot = p.vtolMode ? -0.92 : 0;
          for (let k = 0; k < ud.vtolDoors.length; k++) ud.vtolDoors[k].rotation.x += (dRot - ud.vtolDoors[k].rotation.x) * Math.min(1, stepDt * 5.0);
        }
        if (ud.fuelVisuals && p.xrayOn) {
          const fFrac = Math.max(0.04, p.fuel / Math.max(1, p.fuelCapacity));
          for (let k = 0; k < ud.fuelVisuals.length; k++) ud.fuelVisuals[k].scale.y = fFrac;
        }
        if (ud.navLightsGroup) {
          ud.navLightsGroup.visible = !!p.lightsOn;
          if (p.lightsOn && ud.navLightsGroup.userData.beacon) {
            ud.navLightsGroup.userData.beacon.visible = (Math.floor(performance.now() * 0.004) % 2 === 0);
          }
        }
      }

      if (p.hp < p.maxHp * 0.55 && game && game.particles && Math.random() < 0.35) {
        game.particles.emitRGB(p.gx, p.gy, p.gz, 0, 1.2, 0, 0.22, 0.22, 0.24, 1.8, 0.0, 2.0);
      }

      // High-G Wingtip Condensation Ribbons (when pulling tight high-speed maneuvers!)
      if (!p.onGround && p.speedKmh > 250 && (Math.abs(ctrlPitch) > 0.45 || Math.abs(ctrlRoll) > 0.65) &&
          game && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
        p._vortexCd = (p._vortexCd || 0) - stepDt;
        if (p._vortexCd <= 0) {
          p._vortexCd = 0.032;
          this._tmpRight.set(1, 0, 0).applyQuaternion(p.quat);
          this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat);
          const halfSpan = sp.wingspan * 0.47;
          const tailShift = -sp.length * 0.14;
          for (const side of [-1, 1]) {
            const wx = p.gx + this._tmpRight.x * halfSpan * side + this._tmpFwd.x * tailShift;
            const wy = p.gy + this._tmpRight.y * halfSpan * side + this._tmpFwd.y * tailShift;
            const wz = p.gz + this._tmpRight.z * halfSpan * side + this._tmpFwd.z * tailShift;
            game.particles.emitRGB(wx, wy, wz, 0, 0.25, 0, 0.94, 0.97, 1.0, 0.55, 0.0, 2.2);
          }
        }
      }

      if (p.smokeOn && game && game.particles) {
        p.smokeCd -= stepDt;
        if (p.smokeCd <= 0) {
          p.smokeCd = 0.024;
          const rgb = this.getSmokeRgb(p.smokeColorId);
          this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat);
          const sx = p.gx - this._tmpFwd.x * (sp.length * 0.52);
          const sy = p.gy - this._tmpFwd.y * (sp.length * 0.52);
          const sz = p.gz - this._tmpFwd.z * (sp.length * 0.52);
          game.particles.emitRGB(sx, sy, sz, (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.0, (Math.random() - 0.5) * 1.4, rgb[0], rgb[1], rgb[2], 2.2, 0.0, 2.8);
        }
      }
    }

    if (!wakeVisible && this.waterWake && this.waterWake.grp.visible) this.waterWake.grp.visible = false;
    if (!dustVisible && this.groundDust && this.groundDust.grp.visible) this.groundDust.grp.visible = false;

    // 5. High-Intensity Pooled Landing Light [L] (Illuminates Runways & Ground Ahead!)
    if (this.activePlane && this.activePlane.lightsOn) {
      const ap = this.activePlane;
      this._tmpFwd.set(0, 0, 1).applyQuaternion(ap.quat);
      this._tmpUp.set(0, 1, 0).applyQuaternion(ap.quat);
      this.world.toLocal(ap.gx + this._tmpFwd.x * 7.5 - this._tmpUp.x * 0.7, ap.gy + this._tmpFwd.y * 7.5 - this._tmpUp.y * 0.7, ap.gz + this._tmpFwd.z * 7.5 - this._tmpUp.z * 0.7, this.sharedLandingLight.position);
      this.sharedLandingTarget.position.set(
        this.sharedLandingLight.position.x + (this._tmpFwd.x - this._tmpUp.x * 0.18) * 140,
        this.sharedLandingLight.position.y + (this._tmpFwd.y - this._tmpUp.y * 0.18) * 140,
        this.sharedLandingLight.position.z + (this._tmpFwd.z - this._tmpUp.z * 0.18) * 140
      );
      this.sharedLandingLight.intensity = 10.5;
    } else if (this.sharedLandingLight.intensity > 0) {
      this.sharedLandingLight.intensity = 0;
    }

    // 6. Step Epic 5-Flare Salvos w/ Thick Curling Smoke Trails!
    for (let i = this.activeFlares.length - 1; i >= 0; i--) {
      const fl = this.activeFlares[i];
      fl.life -= stepDt;
      fl.vy -= 9.2 * stepDt;
      fl.vx *= Math.exp(-0.85 * stepDt);
      fl.vz *= Math.exp(-0.85 * stepDt);
      fl.gx += fl.vx * stepDt; fl.gy += fl.vy * stepDt; fl.gz += fl.vz * stepDt;
      this.world.toLocal(fl.gx, fl.gy, fl.gz, fl.mesh.position);
      const flick = 0.85 + Math.sin(performance.now() * 0.08 + i) * 0.25;
      fl.mesh.scale.setScalar(flick);
      fl.smokeCd -= stepDt;
      if (fl.smokeCd <= 0 && game && game.particles) {
        fl.smokeCd = 0.022;
        game.particles.emitRGB(fl.gx, fl.gy, fl.gz, (Math.random() - 0.5) * 1.5, 0.9, (Math.random() - 0.5) * 1.5, 1.0, 0.92, 0.72, 1.65, 0.0, 2.6);
      }
      if (fl.life <= 0) {
        this.scene.remove(fl.mesh);
        this.activeFlares.splice(i, 1);
      }
    }

    if (this.activeMissiles.length > 0) this._updateGuidedMissiles(stepDt, game);
  }

  // ==========================================================================
  // MULTIPLAYER REMOTE PLANE SYNC + THUNDEROUS FLYOVER FEED
  // ==========================================================================
  syncRemotePlanes(remotePlayersMap, dt, game) {
    const activeIds = new Set();
    const flyList = this._remoteFlyoverScratch;
    flyList.length = 0;

    if (remotePlayersMap) {
      for (const [pid, rp] of remotePlayersMap.entries()) {
        if (!rp.plane || !rp.plane.id || !KK.PLANES[rp.plane.id]) continue;
        activeIds.add(pid);
        let entry = this.remotePlanes.get(pid);
        if (!entry || entry.id !== rp.plane.id) {
          if (entry && entry.mesh) this.scene.remove(entry.mesh);
          const mesh = this._buildAircraftMesh(rp.plane.id);
          const spR = KK.PLANES[rp.plane.id];
          const tagSpr = this._makePlaneTagSprite(`✈ ${rp.callsign || "PILOT"} • ${spR ? spR.id.toUpperCase() : "JET"}`);
          mesh.add(tagSpr);
          this.scene.add(mesh);
          entry = {
            id: rp.plane.id,
            callsign: rp.callsign || "PILOT",
            engineType: spR.engineType,
            mesh,
            quat: new THREE.Quaternion(),
            gx: rp.plane.x, gy: rp.plane.y, gz: rp.plane.z,
            vx: rp.plane.vx || 0, vy: rp.plane.vy || 0, vz: rp.plane.vz || 0,
            abAnim: 0, smokeCd: 0
          };
          if (this._thermalEnabled) this._applyThermalToMesh(mesh, true);
          this.remotePlanes.set(pid, entry);
        }
        const lf = Math.min(1, dt * 12);
        entry.vx = rp.plane.vx || 0; entry.vy = rp.plane.vy || 0; entry.vz = rp.plane.vz || 0;
        entry.gx += entry.vx * dt * 0.65 + (rp.plane.x - entry.gx) * lf;
        entry.gy += entry.vy * dt * 0.65 + (rp.plane.y - entry.gy) * lf;
        entry.gz += entry.vz * dt * 0.65 + (rp.plane.z - entry.gz) * lf;
        this.world.toLocal(entry.gx, entry.gy, entry.gz, entry.mesh.position);
        if (rp.plane.qw !== undefined) {
          this._tmpQ.set(rp.plane.qx || 0, rp.plane.qy || 0, rp.plane.qz || 0, rp.plane.qw || 1).normalize();
          entry.quat.slerp(this._tmpQ, Math.min(1, dt * 14));
          entry.mesh.quaternion.copy(entry.quat);
        } else {
          entry.mesh.rotation.set(rp.plane.p || 0, rp.plane.yaw || 0, rp.plane.r || 0, "YXZ");
        }
        const ud = entry.mesh.userData;
        if (ud) {
          const rThr = rp.plane.thr !== undefined ? rp.plane.thr : 0.7;
          if (ud.props) for (const pr of ud.props) pr.rotation.z += dt * (2 + rThr * 28);
          if (ud.afterburners) {
            const abVis = rThr > 0.35;
            const abOp = Math.min(0.92, Math.max(0, (rThr - 0.30) * 1.05));
            for (const c of ud.afterburners) { c.visible = abVis; c.material.opacity = abOp; c.scale.set(1, 0.7 + rThr * 0.9, 1); }
          }
          if (ud.ailerons) {
            const rCr = rp.plane.cr || 0;
            for (const a of ud.ailerons) a.mesh.rotation.x += (-rCr * a.side * 0.42 - a.mesh.rotation.x) * Math.min(1, dt * 12);
          }
          if (ud.elevators) {
            const rCp = rp.plane.cp || 0;
            for (const ev of ud.elevators) {
              const mEv = ev.mesh || ev;
              mEv.rotation.x += ((ev.isCanard ? rCp * 0.34 : -rCp * 0.42) - mEv.rotation.x) * Math.min(1, dt * 12);
            }
          }
          if (ud.rudders) {
            const rCy = rp.plane.cy || 0;
            for (const rd of ud.rudders) rd.rotation.y += (-rCy * 0.42 - rd.rotation.y) * Math.min(1, dt * 12);
          }
          if (ud.airbrakes) {
            entry.abAnim += ((rp.plane.ab ? 1 : 0) - entry.abAnim) * Math.min(1, dt * 8);
            for (const ab of ud.airbrakes) ab.mesh.rotation[ab.axis] = ab.openAngle * entry.abAnim;
          }
          if (ud.vtolNozzles) {
            const tRot = rp.plane.vt ? -Math.PI * 0.48 : 0;
            for (const vn of ud.vtolNozzles) vn.rotation.x += (tRot - vn.rotation.x) * Math.min(1, dt * 5);
          }
          if (ud.vtolDoors) {
            const dRot = rp.plane.vt ? -0.92 : 0;
            for (const vd of ud.vtolDoors) vd.rotation.x += (dRot - vd.rotation.x) * Math.min(1, dt * 5);
          }
          if (ud.navLightsGroup) ud.navLightsGroup.visible = !!rp.plane.l;
          if (ud.gearGroup) ud.gearGroup.visible = !!rp.plane.g;
        }
        if (rp.plane.sm && game && game.particles) {
          entry.smokeCd -= dt;
          if (entry.smokeCd <= 0) {
            entry.smokeCd = 0.04;
            const rgb = this.getSmokeRgb(rp.plane.sc || "cyan");
            game.particles.emitRGB(entry.gx, entry.gy, entry.gz, 0, 0, 0, rgb[0], rgb[1], rgb[2], 2.0, 0.0, 2.4);
          }
        }
        flyList.push(entry);
      }
    }

    if (this.world && this.world.reconJets) {
      for (let i = 0; i < this.world.reconJets.length; i++) {
        const j = this.world.reconJets[i];
        if (!j || j.dead || !j.mesh || !j.mesh.visible) continue;
        flyList.push({
          gx: j.gx, gy: j.gy, gz: j.gz,
          vx: j.vx || 0, vy: j.vy || 0, vz: j.vz || 0,
          engineType: "afterburner"
        });
      }
    }

    for (const [pid, entry] of this.remotePlanes.entries()) {
      if (!activeIds.has(pid)) {
        if (entry.mesh) this.scene.remove(entry.mesh);
        this.remotePlanes.delete(pid);
      }
    }
    return flyList;
  }
};
