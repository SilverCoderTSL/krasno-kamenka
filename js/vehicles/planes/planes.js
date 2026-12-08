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
    this.lastPlane = null;
    this.remotePlanes = new Map();
    this.activeFlares = [];
    this.activeMissiles = [];
    this.activeDebris = [];
    this.activeFireballs = [];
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
    this._axisX = new THREE.Vector3(1, 0, 0);
    this._axisY = new THREE.Vector3(0, 1, 0);
    this._axisZ = new THREE.Vector3(0, 0, 1);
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

  findNearbyAirstrip(gx, gz, maxDist = 72, strictPadOnly = false) {
    if (!KK.AIRSTRIPS) return null;
    let best = null, bestD = maxDist;
    for (let i = 0; i < KK.AIRSTRIPS.length; i++) {
      const a = KK.AIRSTRIPS[i];
      const cY = Math.cos(a.yaw || 0), sY = Math.sin(a.yaw || 0);
      let hx, hz;
      if (a.isInternational && KK.ZOLOTOY_AIRPORT) {
        const za = KK.ZOLOTOY_AIRPORT;
        hx = za.cx + (a.isSecondaryRunway ? 290 : -290);
        hz = za.cz + (a.isSecondaryRunway ? 390 : 0);
      } else {
        const sideOff = a.isInternational ? 58 : 34;
        hx = a.x + cY * sideOff;
        hz = a.z - sY * sideOff;
      }
      const dx = gx - hx, dz = gz - hz;
      if (strictPadOnly) {
        // Exact oriented 17.2m x 17.2m glowing hangar square bounds (half-width 8.8m)
        const locX = dx * cY - dz * sY;
        const locZ = dx * sY + dz * cY;
        if (Math.abs(locX) <= 8.8 && Math.abs(locZ) <= 8.8) {
          const d = Math.hypot(dx, dz);
          if (d < bestD) { bestD = d; best = { strip: a, hx, hz, dist: d }; }
        }
        continue;
      }
      const d = Math.hypot(dx, dz);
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
    m.userData.isExtrudedWing = true;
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
    m.userData.isExtrudedTailFin = true;
    return m;
  }

  // v21.2 MUSEUM-GRADE MULTI-STATION LOFTED AERODYNAMIC FUSELAGE GENERATOR
  // Supports optional `cockpitCut = { zF, zR, yFloor, halfW }` to carve a real hollow recessed cockpit bay,
  // and optional `openEnds = { openFront, openRear }` for hollow cargo holds & open turbofan nacelles!
  _makeLoftedFuselage(stations, segs = 22, mat = null, cockpitCut = null, openEnds = null) {
    let stList = stations;
    if (cockpitCut && stations.length >= 2) {
      const sampleAtZ = (zTgt) => {
        for (let k = 0; k < stations.length - 1; k++) {
          const a = stations[k], b = stations[k + 1];
          if ((a[0] >= zTgt && b[0] <= zTgt) || (a[0] <= zTgt && b[0] >= zTgt)) {
            const dz = (b[0] - a[0]) || 1e-5;
            const t = Math.max(0, Math.min(1, (zTgt - a[0]) / dz));
            return [
              zTgt,
              a[1] + (b[1] - a[1]) * t,
              a[2] + (b[2] - a[2]) * t,
              a[3] + (b[3] - a[3]) * t,
              a[4] + (b[4] - a[4]) * t,
              (a[5] || 0) + ((b[5] || 0) - (a[5] || 0)) * t
            ];
          }
        }
        return null;
      };
      const extraZs = [cockpitCut.zF + 0.08, cockpitCut.zF, cockpitCut.zR, cockpitCut.zR - 0.08];
      const combined = stations.map((s) => s.slice());
      for (const ez of extraZs) {
        if (!combined.some((s) => Math.abs(s[0] - ez) < 0.03)) {
          const smp = sampleAtZ(ez);
          if (smp) combined.push(smp);
        }
      }
      combined.sort((a, b) => b[0] - a[0]); // Front (+Z) to Rear (-Z)
      stList = combined;
    }

    const nS = stList.length;
    const ringVerts = segs + 1;
    const positions = [];
    const indices = [];

    for (let si = 0; si < nS; si++) {
      const [z, yc, hw, ht, hb, chine = 0] = stList[si];
      const inCut = !!(cockpitCut && z <= cockpitCut.zF + 0.005 && z >= cockpitCut.zR - 0.005);
      for (let vi = 0; vi < ringVerts; vi++) {
        const ang = (vi / segs) * Math.PI * 2;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const hR = sa >= 0 ? ht : hb;
        const sgnC = ca >= 0 ? 1 : -1;
        const sgnS = sa >= 0 ? 1 : -1;
        const pExp = 1.0 - Math.min(0.45, chine * 0.42);
        let x = sgnC * Math.pow(Math.abs(ca), pExp) * hw;
        let y = yc + sgnS * Math.pow(Math.abs(sa), 1.0 + chine * 0.55) * hR;
        if (chine > 0.25 && Math.abs(sa) < 0.28) {
          x *= 1.0 + chine * 0.14 * (1.0 - Math.abs(sa) / 0.28);
        }
        // Recess upper fuselage deck cleanly down to cockpit floor inside [zR, zF] so pilot NEVER swims in metal!
        if (inCut && sa > 0.12 && Math.abs(x) < cockpitCut.halfW) {
          y = Math.min(y, cockpitCut.yFloor);
        }
        positions.push(x, y, z);
      }
    }

    for (let si = 0; si < nS - 1; si++) {
      const r0 = si * ringVerts;
      const r1 = (si + 1) * ringVerts;
      for (let vi = 0; vi < segs; vi++) {
        const a = r0 + vi, b = r0 + vi + 1;
        const c = r1 + vi, d = r1 + vi + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    const skipFront = !!(openEnds && openEnds.openFront);
    const skipRear  = !!(openEnds && openEnds.openRear);
    if (!skipFront) {
      const frontIdx = positions.length / 3;
      positions.push(0, stList[0][1], stList[0][0]);
      for (let vi = 0; vi < segs; vi++) indices.push(frontIdx, vi, vi + 1);
    }
    if (!skipRear) {
      const rearIdx = positions.length / 3;
      positions.push(0, stList[nS - 1][1], stList[nS - 1][0]);
      const lastR = (nS - 1) * ringVerts;
      for (let vi = 0; vi < segs; vi++) indices.push(rearIdx, lastR + vi + 1, lastR + vi);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // Shared helper: FLUSH SWEPT TRAILING-EDGE HINGED CONTROL SURFACE (Ailerons, Flaps, Elevators — ZERO misalignment!)
  _makeWingTrailingSurface(parent, wX, wY, wZ, s, rootChord, tipChord, span, sweepBack, f0, f1, chord, thick, mat, dihedralZ = 0) {
    const ptAt = (f) => ({
      x: wX + s * span * f,
      y: wY + Math.sin(dihedralZ) * (s * span * f),
      z: wZ + (-rootChord * 0.5) * (1 - f) + (-tipChord * 0.5 - sweepBack) * f
    });
    let p0 = ptAt(f0), p1 = ptAt(f1);
    if (p0.x > p1.x) { const t = p0; p0 = p1; p1 = t; }
    const dx = p1.x - p0.x, dz = p1.z - p0.z;
    const len = Math.hypot(dx, dz);
    const alignGrp = new THREE.Group();
    alignGrp.position.set((p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5, (p0.z + p1.z) * 0.5);
    alignGrp.rotation.y = -Math.atan2(dz, dx);
    if (dihedralZ !== 0) alignGrp.rotation.z = dihedralZ;
    const hinge = new THREE.Group();
    const surf = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.25, len - 0.08), thick, chord), mat);
    surf.position.set(0, 0, -chord * 0.52);
    hinge.add(surf);
    alignGrp.add(hinge);
    parent.add(alignGrp);
    return hinge;
  }

  // Shared helper: FLUSH SWEPT VERTICAL FIN TRAILING-EDGE RUDDER!
  _makeFinTrailingRudder(parent, fX, fY, fZ, rootChord, tipChord, height, sweepBack, chord, thick, mat, cantZ = 0) {
    const zBot = -rootChord * 0.5;
    const zTop = rootChord * 0.5 - sweepBack - tipChord;
    const fBase = new THREE.Group();
    fBase.position.set(fX, fY, fZ);
    fBase.rotation.z = cantZ;
    const midY = height * 0.46;
    const zAtMid = zBot + (zTop - zBot) * 0.46;
    const dzEdge = zTop - zBot;
    const tiltX = Math.atan2(dzEdge, height);
    const align = new THREE.Group();
    align.position.set(0, midY, zAtMid);
    align.rotation.x = tiltX;
    const hinge = new THREE.Group();
    const rLen = Math.hypot(height, dzEdge) * 0.78;
    const rMesh = new THREE.Mesh(new THREE.BoxGeometry(thick, rLen, chord), mat);
    rMesh.position.set(0, 0, -chord * 0.52);
    hinge.add(rMesh);
    align.add(hinge);
    fBase.add(align);
    parent.add(fBase);
    return hinge;
  }

  // v21.0 SCULPTED AERODYNAMIC TEARDROP BUBBLE CANOPY + METALLIC FRAME BOWS
  _makeSculptedCanopy(zFront, zRear, yBase, halfW, height, matGlass, matFrame, frameRibs = 2) {
    const grp = new THREE.Group();
    const nS = 10, segs = 14;
    const positions = [], indices = [];
    for (let si = 0; si <= nS; si++) {
      const t = si / nS;
      const z = zFront + (zRear - zFront) * t;
      const arch = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const wHere = Math.max(0.03, halfW * Math.sin(Math.pow(t, 0.78) * Math.PI));
      const hHere = Math.max(0.02, height * arch);
      for (let vi = 0; vi <= segs; vi++) {
        const a = (vi / segs) * Math.PI;
        positions.push(Math.cos(a) * wHere, yBase + Math.sin(a) * hHere, z);
      }
    }
    const stride = segs + 1;
    for (let si = 0; si < nS; si++) {
      for (let vi = 0; vi < segs; vi++) {
        const a = si * stride + vi, b = a + 1;
        const c = (si + 1) * stride + vi, d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    grp.add(new THREE.Mesh(geo, matGlass));

    if (matFrame && frameRibs > 0) {
      const ribTs = frameRibs === 1 ? [0.32] : (frameRibs === 2 ? [0.28, 0.62] : [0.24, 0.50, 0.74]);
      for (const rt of ribTs) {
        const rz = zFront + (zRear - zFront) * rt;
        const rw = halfW * Math.sin(Math.pow(rt, 0.78) * Math.PI);
        const rh = height * Math.sin(Math.pow(rt, 0.72) * Math.PI);
        const bow = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.042, 6, 16, Math.PI), matFrame);
        bow.scale.set(rw * 1.01, rh * 1.01, 1.0);
        bow.position.set(0, yBase, rz);
        grp.add(bow);
      }
    }
    return grp;
  }

  // v21.2 CUSTOM F-205 E "EDELKLINGE" TRANSPARENT SWORD TAIL INSIGNIA TEXTURE (Sits flush on canted V-tail!)
  _getEdelklingeTailTex() {
    if (this._edelTailTex) return this._edelTailTex;
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);
    ctx.save();
    ctx.translate(128, 120);
    ctx.rotate(-0.14);
    ctx.strokeStyle = "#ff6a22";
    ctx.fillStyle = "#d93b14";
    ctx.shadowColor = "#ff5a1f";
    ctx.shadowBlur = 12;
    ctx.lineWidth = 4;
    // Sleek Edelklinge blade
    ctx.beginPath();
    ctx.moveTo(0, -86); ctx.lineTo(14, -20); ctx.lineTo(6, 76); ctx.lineTo(-6, 76); ctx.lineTo(-14, -20);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Swept crossguard wings
    ctx.beginPath();
    ctx.moveTo(-46, -22); ctx.lineTo(0, -40); ctx.lineTo(46, -22); ctx.lineTo(30, -8); ctx.lineTo(0, -20); ctx.lineTo(-30, -8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Glowing fuller highlight
    ctx.strokeStyle = "#ffb066"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(0, 68); ctx.stroke();
    ctx.restore();
    // Clean stencil designation below blade
    ctx.fillStyle = "#ff7028";
    ctx.font = "bold 20px monospace";
    ctx.textAlign = "center";
    ctx.fillText("F-205E", 128, 224);
    this._edelTailTex = new THREE.CanvasTexture(cv);
    return this._edelTailTex;
  }

  // v21.2 PROCEDURAL EXTERIOR AIRFRAME DAMAGE DECAL TEXTURE (Shaded Metallic Dents, Scorch Marks, Bullet Punctures & Scratches!)
  _getDamageScorchTex() {
    if (this._dmgScorchTex) return this._dmgScorchTex;
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);

    // 1. Recessed buckled-metal dent shadow + directional metallic rim highlight (looks flush on skin!)
    const dentGrad = ctx.createRadialGradient(118, 122, 8, 128, 128, 84);
    dentGrad.addColorStop(0.0, "rgba(10, 12, 16, 0.72)");
    dentGrad.addColorStop(0.55, "rgba(28, 26, 24, 0.56)");
    dentGrad.addColorStop(0.80, "rgba(180, 192, 205, 0.24)");
    dentGrad.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
    ctx.fillStyle = dentGrad;
    ctx.beginPath(); ctx.ellipse(128, 128, 86, 68, -0.2, 0, Math.PI * 2); ctx.fill();

    // 2. Swept airflow soot/oil/burn streak trailing aft
    const soot = ctx.createRadialGradient(128, 128, 6, 128, 144, 108);
    soot.addColorStop(0.0, "rgba(8, 8, 10, 0.88)");
    soot.addColorStop(0.45, "rgba(24, 18, 14, 0.58)");
    soot.addColorStop(0.78, "rgba(38, 32, 28, 0.22)");
    soot.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
    ctx.fillStyle = soot;
    ctx.fillRect(0, 0, 256, 256);

    // 3. Crumpled panel crease lines & metallic gouge scratches
    ctx.strokeStyle = "rgba(205, 215, 226, 0.78)";
    for (let i = 0; i < 12; i++) {
      ctx.lineWidth = 1.0 + (i % 3) * 0.7;
      const sx = 68 + (i * 29) % 112;
      const sy = 64 + (i * 41) % 108;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + ((i % 2 === 0 ? 1 : -1) * 10), sy + 24 + (i % 4) * 10);
      ctx.stroke();
    }

    // 4. Shrapnel / flak puncture holes with peeled-back aluminum edges
    const holes = [[104, 110, 10], [146, 126, 12], [122, 146, 8], [154, 98, 7], [94, 138, 6]];
    for (const [hx, hy, hr] of holes) {
      ctx.fillStyle = "#c2ceda";
      ctx.beginPath(); ctx.arc(hx, hy, hr + 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#060709";
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill();
    }
    this._dmgScorchTex = new THREE.CanvasTexture(cv);
    return this._dmgScorchTex;
  }

  // v21.2 THREE DISTINCT AIRCRAFT COCKPIT TIERS:
  //   "primitive" (An-2, Pelikan) -> Vintage analog steam gauges, steel stick, brass throttle, damage blueprint
  //   "standard"  (Sokol-700, Su-25, F-15E) -> Classic aviation slate cockpit, LCD MFDs, collimated HUD
  //   "modern"    (Su-34, Falke-140, F-205E) -> Dark-carbon glass cockpit, neon switchbanks, AESA radar & holographic HUD
  _getPlaneCockpitTier(planeId) {
    if (planeId === "an2" || planeId === "pelikan") return "primitive";
    if (planeId === "su34" || planeId === "falke140" || planeId === "f205e") return "modern";
    return "standard";
  }

  // v21.2 PER-MODULE AIRCRAFT DAMAGE MODEL (Each aircraft has core modules + its own UNIQUE SPECIAL MODULE!)
  _createPlaneModules(planeId, sp) {
    const isTwin = (planeId !== "an2" && planeId !== "pelikan");
    const isQuad = (planeId === "il76");
    const isSix  = (planeId === "an225");
    const mods = {
      wingL:    { hp: 100, max: 100, label: isSix ? "Left Inboard Wing" : "Left Wing" },
      wingR:    { hp: 100, max: 100, label: isSix ? "Right Inboard Wing" : "Right Wing" },
      fuelTank: { hp: 100, max: 100, label: "Fuel Tanks" },
      tail:     { hp: 100, max: 100, label: "Tail & Rudder" },
      pilot:    { hp: 100, max: 100, label: "Pilot" }
    };
    if (isSix) {
      // An-225 Mriya: 4-section modular wings (Inboard + Outboard per side) & 6 individual D-18T engines!
      mods.wingLOut = { hp: 100, max: 100, label: "Left Outboard Wing" };
      mods.wingROut = { hp: 100, max: 100, label: "Right Outboard Wing" };
      mods.engine1  = { hp: 100, max: 100, label: "Engine #1 (L-Outer)", isEngine: true, side:  1, arm: 1.00, wing: "wingLOut" };
      mods.engine2  = { hp: 100, max: 100, label: "Engine #2 (L-Mid)",   isEngine: true, side:  1, arm: 0.68, wing: "wingLOut" };
      mods.engine3  = { hp: 100, max: 100, label: "Engine #3 (L-Inner)", isEngine: true, side:  1, arm: 0.38, wing: "wingL" };
      mods.engine4  = { hp: 100, max: 100, label: "Engine #4 (R-Inner)", isEngine: true, side: -1, arm: 0.38, wing: "wingR" };
      mods.engine5  = { hp: 100, max: 100, label: "Engine #5 (R-Mid)",   isEngine: true, side: -1, arm: 0.68, wing: "wingROut" };
      mods.engine6  = { hp: 100, max: 100, label: "Engine #6 (R-Outer)", isEngine: true, side: -1, arm: 1.00, wing: "wingROut" };
    } else if (isQuad) {
      // Il-76MD Candid: 4 individual Soloviev D-30KP turbofan engines!
      mods.engine1  = { hp: 100, max: 100, label: "Engine #1 (L-Outer)", isEngine: true, side:  1, arm: 1.00, wing: "wingL" };
      mods.engine2  = { hp: 100, max: 100, label: "Engine #2 (L-Inner)", isEngine: true, side:  1, arm: 0.52, wing: "wingL" };
      mods.engine3  = { hp: 100, max: 100, label: "Engine #3 (R-Inner)", isEngine: true, side: -1, arm: 0.52, wing: "wingR" };
      mods.engine4  = { hp: 100, max: 100, label: "Engine #4 (R-Outer)", isEngine: true, side: -1, arm: 1.00, wing: "wingR" };
    } else {
      mods.engineL = { hp: 100, max: 100, label: isTwin ? "Left Engine" : "Radial Engine", isEngine: true, side: isTwin ? 1 : 0, arm: isTwin ? 0.6 : 0 };
      if (isTwin) mods.engineR = { hp: 100, max: 100, label: "Right Engine", isEngine: true, side: -1, arm: 0.6 };
    }
    if (sp && sp.military) mods.guns = { hp: 100, max: 100, label: "Weapons & Guns" };

    // Unique Special Module per Aircraft!
    const specDefs = {
      an2:          { key: "oilCooler",       label: "Oil Cooler & Sprayer" },
      pelikan:      { key: "pontoons",        label: "Amphibious Pontoons" },
      sokol700:     { key: "avionics",        label: "Executive Avionics" },
      su25:         { key: "titaniumTub",     label: "Ti-6Al-4V Pilot Tub" },
      f15e:         { key: "cftRadar",        label: "CFT & APG-70 Radar" },
      su34:         { key: "ecmPod",          label: "Khibiny ECM Pods" },
      falke140:     { key: "liftFan",         label: "VTOL Lift-Fan Core" },
      f205e:        { key: "tvcCore",         label: "Plasma TVC Core" },
      il76:         { key: "cargoHydraulics", label: "Rear Ramp Hydraulics" },
      an225:        { key: "noseVisorHyd",    label: "Nose Visor Hydraulics" },
      mi8:          { key: "vr14Gearbox",     label: "VR-14 Main Gearbox" },
      mi24:         { key: "titaniumTub",     label: "Armored Cockpit Tub" },
      uh60_zolotoy: { key: "flirPod",         label: "FLIR & Tactical Suite" },
      ka52_dev:     { key: "coaxGearbox",     label: "Coaxial Counter-Rotor Hub" }
    };
    const sd = specDefs[planeId] || { key: "avionics", label: "Avionics Core" };
    mods[sd.key] = { hp: 100, max: 100, label: sd.label, isSpecial: true };
    return { mods, specialKey: sd.key, specialLabel: sd.label, isTwin: isTwin || isQuad || isSix };
  }

  _makeXrayMat(moduleXrayMats, key, hex, emHex = 0x111111, op = 1.0, isHot = false) {
    const mat = new THREE.MeshStandardMaterial({
      color: hex, emissive: emHex, emissiveIntensity: isHot ? 0.65 : 0.55,
      roughness: 0.34, metalness: 0.68,
      transparent: op < 1.0, opacity: op,
      depthWrite: op >= 0.99
    });
    mat.userData._baseColorHex = hex;
    mat.userData._baseEmissiveHex = emHex;
    if (isHot) mat.userData._isHotCore = true;
    if (moduleXrayMats && key) {
      if (!moduleXrayMats[key]) moduleXrayMats[key] = [];
      moduleXrayMats[key].push(mat);
    }
    return mat;
  }

  _buildAircraftMesh(planeId) {
    const sp = (KK.PLANES && KK.PLANES[planeId]) || KK.PLANES.an2;
    if (KK.PLANE_BUILDERS && typeof KK.PLANE_BUILDERS[planeId] === "function") {
      return KK.PLANE_BUILDERS[planeId](this, sp);
    }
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
      color: planeId === "f205e" ? 0xe85a14 : (planeId === "falke140" ? 0xf59e0b : 0x38bdf8),
      emissive: planeId === "f205e" ? 0x9a2c04 : (planeId === "falke140" ? 0x451a03 : 0x07263d),
      emissiveIntensity: planeId === "f205e" ? 0.72 : 0.38,
      roughness: 0.06, metalness: planeId === "f205e" ? 0.76 : 0.82,
      transparent: true, opacity: planeId === "f205e" ? 0.64 : 0.56, side: THREE.DoubleSide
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
    const fuelVisuals = []; // { mesh, baseY, fullH } bottom-anchored fuel fill meshes
    const xrayRotors = [];  // spinning compressor / radial driveshaft meshes inside X-Ray
    const xrayLiftFans = [];// spinning VTOL dorsal lift-fan rotors inside X-Ray
    const xrayHotCores = [];// { mesh, modKey } throttle-glowing combustion/exhaust cores inside X-Ray
    const xrayWingL = [];   // internal left-wing spars/fuel cells (hidden if left wing detaches!)
    const xrayWingR = [];   // internal right-wing spars/fuel cells (hidden if right wing detaches!)
    const xrayTail = [];    // internal tail fin spars (hidden if tail detaches!)
    const moduleXrayMats = {}; // modKey -> [Material, ...] for live HP coloring in [X] X-Ray view!
    const pilotBodyMeshes = [];
    const cockpitTier = this._getPlaneCockpitTier(planeId);
    let cockpitRig = null;
    let cockpitEye = { x: 0, y: 1.52, z: 3.6 };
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
      navLightsGroup.userData.beacon = lBeacon;
      navLightsGroup.userData.wingLightL = lRed;
      navLightsGroup.userData.wingLightR = lGrn;
    };

    // Helper: v21.2 3-TIER AIRCRAFT COCKPIT INTERIOR ("primitive" | "standard" | "modern")
    //   • Primitive (An-2, Pelikan): Vintage olive-steel dash, analog round steam gauges, brass throttle, steel stick, damage blueprint!
    //   • Standard  (Sokol-700, Su-25, F-15E): Slate-grey aviation panel, classic LCD MFDs, collimated HUD (mil), damage diagram!
    //   • Modern    (Su-34, Falke-140, F-205E): Dark-carbon glass cockpit, neon switchbanks, AESA radar, framed holographic HUD, wireframe damage MFD!
    const addDetailedCockpit = (zSeat, ySeat, isMilitary = true, layout = "single") => {
      const tier = cockpitTier;
      const isPrimitive = (tier === "primitive");
      const isModern = (tier === "modern");
      const isStealth = (planeId === "f205e" || planeId === "falke140");
      const accentHex = isPrimitive ? 0xf59e0b : (planeId === "f205e" ? 0xff7b24 : (planeId === "falke140" ? 0x00f0ff : 0x22ff88));
      const matMfdC = new THREE.MeshBasicMaterial({ color: isPrimitive ? 0xf59e0b : (planeId === "f205e" ? 0xff7b24 : 0x00f0ff) });
      const matMfdG = new THREE.MeshBasicMaterial({ color: isPrimitive ? 0xd97706 : 0x22ff88 });
      const matSeat = new THREE.MeshLambertMaterial({ color: isPrimitive ? 0x3b352c : (isModern ? 0x131820 : 0x1e2530) });
      const matPanel = new THREE.MeshLambertMaterial({ color: isPrimitive ? 0x455046 : (isModern ? 0x181f29 : 0x2a3340) });
      const matCush = new THREE.MeshLambertMaterial({ color: isPrimitive ? 0x5c3e26 : 0x2b3440 });
      const matBrass = new THREE.MeshStandardMaterial({ color: 0xc99a3a, roughness: 0.35, metalness: 0.78 });
      const matYel  = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const matRedB = new THREE.MeshBasicMaterial({ color: 0xff2b44 });
      const matAmbB = new THREE.MeshBasicMaterial({ color: 0xffb703 });
      const matPilot = new THREE.MeshLambertMaterial({ color: isMilitary ? 0x263529 : (isPrimitive ? 0x4a3b2c : 0x2a4562) });
      const positions = layout === "side"
        ? [{ x: 0.44, z: zSeat }, { x: -0.44, z: zSeat }]
        : (layout === "tandem" ? [{ x: 0, z: zSeat }, { x: 0, z: zSeat - 1.52 }] : [{ x: 0, z: zSeat }]);

      // Exact unobstructed pilot eye inside the canopy bubble!
      cockpitEye = { x: positions[0].x, y: ySeat + 0.58, z: positions[0].z + 0.06 };

      const tubW = layout === "side" ? 1.68 : 1.04;
      const tubL = layout === "tandem" ? 3.25 : 1.85;
      const tubZ = layout === "tandem" ? zSeat - 0.50 : zSeat + 0.30;
      const tubFloor = new THREE.Mesh(new THREE.BoxGeometry(tubW, 0.08, tubL), matSeat);
      tubFloor.position.set(0, ySeat - 0.34, tubZ); root.add(tubFloor);
      // Dark cockpit inner sidewalls & rear bulkhead so exterior metal NEVER peeks through!
      for (const sx of [-1, 1]) {
        const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, tubL), matSeat);
        sideWall.position.set(sx * (tubW * 0.50), ySeat - 0.02, tubZ); root.add(sideWall);
        const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.32, tubL * 0.88), matPanel);
        consoleBox.position.set(sx * (tubW * 0.43), ySeat - 0.14, tubZ + 0.04); root.add(consoleBox);
        // Side-console switchbanks tailored to cockpit tier!
        if (!isPrimitive) {
          const bankStrip = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.012, tubL * 0.78), isModern ? (sx > 0 ? matMfdG : matMfdC) : matMfdG);
          bankStrip.position.set(sx * (tubW * 0.35), ySeat + 0.026, tubZ + 0.04); root.add(bankStrip);
        }
        for (let swi = 0; swi < 4; swi++) {
          const swZ = tubZ - tubL * 0.28 + swi * (tubL * 0.19);
          const swPlate = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.016, 0.23), matSeat);
          swPlate.position.set(sx * (tubW * 0.43), ySeat + 0.028, swZ); root.add(swPlate);
          if (!isPrimitive) {
            const swLed = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.026), swi === 1 ? matAmbB : (swi === 3 ? matMfdC : matMfdG));
            swLed.position.set(sx * (tubW * 0.43), ySeat + 0.036, swZ + 0.065); root.add(swLed);
          }
          for (let ti = -1; ti <= 1; ti++) {
            const tog = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.030, 5), isPrimitive ? matBrass : matChrome);
            tog.position.set(sx * (tubW * 0.43) + ti * 0.036, ySeat + 0.045, swZ - 0.015);
            tog.rotation.x = (swi + ti) % 2 === 0 ? 0.3 : -0.3;
            root.add(tog);
            if (isModern) {
              const btn = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.014, 0.022), (swi + ti) % 2 === 0 ? matMfdG : matMfdC);
              btn.position.set(sx * (tubW * 0.43) + ti * 0.036, ySeat + 0.037, swZ - 0.07);
              root.add(btn);
            }
          }
          const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.022, 7), isPrimitive ? matBrass : matTi);
          knob.position.set(sx * (tubW * 0.47), ySeat + 0.042, swZ + 0.02);
          root.add(knob);
        }
        // Canopy sill rail
        const sill = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, tubL * 0.96), isPrimitive ? matPanel : matDark);
        sill.position.set(sx * (tubW * 0.48), ySeat + 0.29, tubZ + 0.02); root.add(sill);
      }
      const rearBulk = new THREE.Mesh(new THREE.BoxGeometry(tubW, 0.72, 0.08), matSeat);
      rearBulk.position.set(0, ySeat + 0.02, tubZ - tubL * 0.49); root.add(rearBulk);

      // Build 3 crisp CanvasTextures for primary pilot's panels + Framed Holographic HUD Combiner (Standard Mil / Modern)!
      const makeMfdCanvas = (w, h) => {
        const cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        const ctx = cv.getContext("2d");
        const tex = new THREE.CanvasTexture(cv);
        tex.minFilter = THREE.LinearFilter;
        return { cv, ctx, tex };
      };
      const radMfd = makeMfdCanvas(192, 192); // Primitive: Analog Dials | Standard: Nav/Tac Radar | Modern: AESA Tactical Radar
      const attMfd = makeMfdCanvas(192, 176); // Primitive: Mechanical Gyro | Standard/Modern: PFD + 3D Horizon Bar
      const sysMfd = makeMfdCanvas(208, 192); // ALL Tiers: Live Top-Down Aircraft Module Damage Diagram + Engine/Fuel/Stores!

      // Crisp holographic HUD glass texture (Military Standard + All Modern aircraft)
      const hasHud = isModern || (tier === "standard" && isMilitary);
      const hudC = hasHud ? makeMfdCanvas(224, 176) : null;
      if (hudC) {
        const hCtx = hudC.ctx;
        const hudCol = planeId === "f205e" ? "#ff9238" : (planeId === "falke140" ? "#00f0ff" : "#39ff88");
        hCtx.clearRect(0, 0, 224, 176);
        hCtx.strokeStyle = hudCol; hCtx.fillStyle = hudCol; hCtx.lineWidth = 2.2;
        hCtx.beginPath();
        hCtx.moveTo(26, 88); hCtx.lineTo(86, 88); hCtx.moveTo(138, 88); hCtx.lineTo(198, 88);
        hCtx.moveTo(64, 56); hCtx.lineTo(94, 56); hCtx.moveTo(130, 56); hCtx.lineTo(160, 56);
        hCtx.moveTo(64, 120); hCtx.lineTo(94, 120); hCtx.moveTo(130, 120); hCtx.lineTo(160, 120);
        hCtx.stroke();
        hCtx.beginPath(); hCtx.arc(112, 88, 13, 0, Math.PI * 2); hCtx.stroke();
        hCtx.beginPath(); hCtx.moveTo(112, 66); hCtx.lineTo(112, 75); hCtx.moveTo(112, 101); hCtx.lineTo(112, 110); hCtx.stroke();
        hCtx.beginPath(); hCtx.moveTo(46, 26); hCtx.lineTo(178, 26); hCtx.stroke();
        for (let hx = 56; hx <= 168; hx += 28) { hCtx.beginPath(); hCtx.moveTo(hx, 20); hCtx.lineTo(hx, 26); hCtx.stroke(); }
        hCtx.font = "bold 12px monospace";
        hCtx.fillText("IAS", 10, 44); hCtx.fillText("ALT", 184, 44);
        hCtx.fillText(isMilitary ? "ARM" : "NAV", 98, 16);
        hudC.tex.needsUpdate = true;
      }

      let stickPivot = null, throttlePivot = null, rudderL = null, rudderR = null, horizonBarPivot = null;
      let throttleBaseZ = 0, abDetentMat = null;
      let warnMasterMat = null, warnStallMat = null, warnFuelMat = null, warnGearMat = null, warnRwrMat = null;

      for (let i = 0; i < positions.length; i++) {
        const ps = positions[i];
        const isPrimary = (i === 0);
        const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.11, 0.48), matCush);
        seatBase.position.set(ps.x, ySeat - 0.24, ps.z); root.add(seatBase);
        const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.70, 0.11), matCush);
        seatBack.position.set(ps.x, ySeat + 0.12, ps.z - 0.22); seatBack.rotation.x = -0.14; root.add(seatBack);
        const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.16), matSeat);
        headBox.position.set(ps.x, ySeat + 0.56, ps.z - 0.24); root.add(headBox);
        if (isMilitary) {
          for (const rx of [-0.18, 0.18]) {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.90, 0.045), matTi);
            rail.position.set(ps.x + rx, ySeat + 0.22, ps.z - 0.29); rail.rotation.x = -0.14; root.add(rail);
          }
          const pullLoop = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.013, 6, 10), matYel);
          pullLoop.position.set(ps.x, ySeat - 0.16, ps.z + 0.24); root.add(pullLoop);
        }

        // Exterior Pilot Avatar (hidden in 1st-person cockpit view & when plane is unoccupied!)
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.22), matPilot);
        torso.position.set(ps.x, ySeat + 0.08, ps.z + 0.02); root.add(torso);
        const helm = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), planeId === "f205e" ? matDark : (isMilitary ? matMisWht : (isPrimitive ? matCush : matDark)));
        helm.position.set(ps.x, ySeat + 0.46, ps.z + 0.03); root.add(helm);
        const visor = new THREE.Mesh(new THREE.SphereGeometry(0.175, 10, 8, -Math.PI * 0.35, Math.PI * 0.70, Math.PI * 0.28, Math.PI * 0.36), planeId === "f205e" ? matMfdC : matDark);
        visor.position.set(ps.x, ySeat + 0.47, ps.z + 0.05); root.add(visor);
        pilotBodyMeshes.push(torso, helm, visor);

        // 1. ANIMATED CONTROL STICK (Primitive steel yoke/stick | Standard center HOTAS | Modern sidestick/HOTAS!)
        const stkX = isStealth ? (ps.x - 0.34) : ps.x;
        const stkY = isStealth ? (ySeat + 0.02) : (ySeat - 0.22);
        const stkZ = ps.z + 0.42;
        const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.07, 8), isPrimitive ? matCush : matDark);
        boot.position.set(stkX, stkY + 0.02, stkZ); root.add(boot);
        const sPiv = new THREE.Group();
        sPiv.position.set(stkX, stkY + 0.03, stkZ);
        const sLen = isStealth ? 0.24 : 0.40;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, sLen, 6), isPrimitive ? matTi : matChrome);
        shaft.position.set(0, sLen * 0.5, 0); sPiv.add(shaft);
        if (isPrimitive) {
          // Classic twin-horn bush prop control yoke / ribbed rubber grip!
          const yokeBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.032, 0.032), matDark);
          yokeBar.position.set(0, sLen + 0.01, 0); sPiv.add(yokeBar);
          for (const hs of [-0.11, 0.11]) {
            const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.12, 7), matCush);
            horn.position.set(hs, sLen + 0.05, -0.01); sPiv.add(horn);
          }
        } else {
          const grip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.13, 0.062), matDark);
          grip.position.set(0, sLen + 0.04, -0.01); grip.rotation.x = 0.16; sPiv.add(grip);
          const pickle = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.016, 6), matRedB);
          pickle.rotation.x = Math.PI * 0.5; pickle.position.set(0.012, sLen + 0.09, -0.04); sPiv.add(pickle);
          const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.018, 6), matTi);
          hat.position.set(-0.01, sLen + 0.11, -0.01); sPiv.add(hat);
        }
        root.add(sPiv);
        if (isPrimary) stickPivot = sPiv;

        // 2. ANIMATED LEFT-CONSOLE ENGINE THROTTLE LEVER (Brass knob on primitive | Sliding AB detent on jets!)
        const thrX = ps.x + 0.36;
        const thrY = ySeat + 0.03;
        const thrZ = ps.z + 0.38;
        const thrBase = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.36), isPrimitive ? matPanel : matDark);
        thrBase.position.set(thrX, thrY, thrZ); root.add(thrBase);
        const thrSlot = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.012, 0.30), matSeat);
        thrSlot.position.set(thrX, thrY + 0.038, thrZ); root.add(thrSlot);
        const abDetMat = isPrimary ? new THREE.MeshBasicMaterial({ color: isPrimitive ? 0x553311 : 0x551111 }) : matRedB;
        if (!isPrimitive) {
          const abStrip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.075), abDetMat);
          abStrip.position.set(thrX - 0.046, thrY + 0.039, thrZ + 0.11); root.add(abStrip);
          const detentGate = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.022, 0.014), matChrome);
          detentGate.position.set(thrX - 0.02, thrY + 0.044, thrZ + 0.072); root.add(detentGate);
          const milStrip = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.010, 0.17), matMfdG);
          milStrip.position.set(thrX - 0.046, thrY + 0.038, thrZ - 0.025); root.add(milStrip);
        }
        const tPiv = new THREE.Group();
        tPiv.position.set(thrX, thrY + 0.03, thrZ);
        const tArm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.15, 0.024), isPrimitive ? matBrass : matChrome);
        tArm.position.set(0, 0.075, 0); tPiv.add(tArm);
        if (isPrimitive) {
          // Vintage round black throttle ball + red mixture knob beside it!
          const tBall = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), matDark);
          tBall.position.set(0, 0.16, 0); tPiv.add(tBall);
          const mixArm = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.12, 0.014), matTi);
          mixArm.position.set(-0.038, 0.06, -0.02); tPiv.add(mixArm);
          const mixKnob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), matRedB);
          mixKnob.position.set(-0.038, 0.13, -0.02); tPiv.add(mixKnob);
        } else {
          const tGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.12, 8), matDark);
          tGrip.rotation.z = Math.PI * 0.5; tGrip.position.set(0, 0.155, 0); tPiv.add(tGrip);
          const tCap = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.018, 0.022), matAmbB);
          tCap.position.set(-0.036, 0.175, -0.01); tPiv.add(tCap);
        }
        root.add(tPiv);
        if (isPrimary) { throttlePivot = tPiv; throttleBaseZ = thrZ; abDetentMat = abDetMat; }

        // 3. ARTICULATED RUDDER PEDALS IN FOOTWELL
        if (isPrimary) {
          const buildPedal = (px) => {
            const pGrp = new THREE.Group();
            pGrp.position.set(px, ySeat - 0.21, ps.z + 0.72);
            const pad = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 0.024), matTi);
            pad.rotation.x = -0.35; pGrp.add(pad);
            const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), matChrome);
            bar.position.set(0, 0.10, 0.04); bar.rotation.x = 0.28; pGrp.add(bar);
            const stirrup = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.045), matDark);
            stirrup.position.set(0, -0.06, -0.02); pGrp.add(stirrup);
            root.add(pGrp);
            return pGrp;
          };
          rudderL = buildPedal(ps.x + 0.16);
          rudderR = buildPedal(ps.x - 0.16);
        }

        // 4. MAIN INSTRUMENT DASHBOARD, GLARESHIELD, COMPASS & 3 LIVE PANELS
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.35, 0.34), matPanel);
        dash.position.set(ps.x, ySeat + 0.21, ps.z + 0.74); root.add(dash);
        const glare = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.055, 0.42), isPrimitive ? matCush : matDark);
        glare.position.set(ps.x, ySeat + 0.40, ps.z + 0.72); root.add(glare);

        const comp = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.05, 8), isPrimitive ? matBrass : matDark);
        comp.position.set(ps.x + 0.30, ySeat + 0.44, ps.z + 0.62); root.add(comp);

        const mfdSpecs = isPrimary
          ? [
              { mx:  0.26, w: 0.21, h: 0.19, mat: new THREE.MeshBasicMaterial({ map: radMfd.tex }) }, // Left (+X): Steam Gauges / Nav-Tac Radar / AESA Radar
              { mx:  0.00, w: 0.23, h: 0.21, mat: new THREE.MeshBasicMaterial({ map: attMfd.tex }) }, // Center (0): Gyro / PFD + 3D Horizon Bar!
              { mx: -0.26, w: 0.22, h: 0.20, mat: new THREE.MeshBasicMaterial({ map: sysMfd.tex }) }  // Right (-X): Live Aircraft Module Damage Diagram + Stores!
            ]
          : [
              { mx:  0.22, w: 0.18, h: 0.16, mat: matMfdG },
              { mx:  0.00, w: 0.20, h: 0.18, mat: matMfdC },
              { mx: -0.22, w: 0.18, h: 0.16, mat: matMfdC }
            ];
        for (const ms of mfdSpecs) {
          const bezel = new THREE.Mesh(new THREE.BoxGeometry(ms.w + 0.028, ms.h + 0.028, 0.024), isPrimitive ? matSeat : matDark);
          bezel.position.set(ps.x + ms.mx, ySeat + 0.23, ps.z + 0.568); root.add(bezel);
          const scr = new THREE.Mesh(new THREE.PlaneGeometry(ms.w, ms.h), ms.mat);
          scr.position.set(ps.x + ms.mx, ySeat + 0.23, ps.z + 0.554); scr.rotation.y = Math.PI; root.add(scr);
        }

        // LIVE 3D TILTING ARTIFICIAL HORIZON BAR mounted directly on the Center PFD / Gyro!
        if (isPrimary) {
          const hPiv = new THREE.Group();
          hPiv.position.set(ps.x, ySeat + 0.235, ps.z + 0.545);
          const hBarMat = new THREE.MeshBasicMaterial({ color: isPrimitive ? 0xffd166 : 0x38ff9c });
          const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.007, 0.006), hBarMat);
          hPiv.add(hBar);
          for (const sideH of [-1, 1]) {
            const tick = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.020, 0.006), hBarMat);
            tick.position.set(sideH * 0.072, -0.008, 0); hPiv.add(tick);
          }
          const hDot = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.008), isPrimitive ? matRedB : matYel);
          hPiv.add(hDot);
          root.add(hPiv);
          horizonBarPivot = hPiv;
        }

        // Flashing Master Caution / Stall Warning LED + Fuel / Gear / RWR Annunciators!
        if (isPrimary) {
          warnMasterMat = new THREE.MeshBasicMaterial({ color: 0x332005 });
          warnStallMat  = new THREE.MeshBasicMaterial({ color: 0x331111 });
          warnFuelMat   = new THREE.MeshBasicMaterial({ color: 0x332200 });
          warnGearMat   = new THREE.MeshBasicMaterial({ color: 0x22ff88 });
          warnRwrMat    = new THREE.MeshBasicMaterial({ color: 0x331111 });
          if (isPrimitive) {
            // Round incandescent warning bulbs on vintage brow!
            const mcBulb = new THREE.Mesh(new THREE.SphereGeometry(0.020, 8, 6), warnMasterMat);
            mcBulb.position.set(ps.x + 0.16, ySeat + 0.43, ps.z + 0.56); root.add(mcBulb);
            const stBulb = new THREE.Mesh(new THREE.SphereGeometry(0.020, 8, 6), warnStallMat);
            stBulb.position.set(ps.x - 0.16, ySeat + 0.43, ps.z + 0.56); root.add(stBulb);
            // Vintage center windshield mullion post!
            const mullion = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.55, 6), matPanel);
            mullion.position.set(ps.x, ySeat + 0.65, ps.z + 0.72); mullion.rotation.x = -0.35; root.add(mullion);
          } else {
            const mcBox = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.028, 0.020), warnMasterMat);
            mcBox.position.set(ps.x + 0.21, ySeat + 0.412, ps.z + 0.535); root.add(mcBox);
            const stBox = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.028, 0.020), warnStallMat);
            stBox.position.set(ps.x - 0.21, ySeat + 0.412, ps.z + 0.535); root.add(stBox);
            const leds = [
              { x:  0.14, m: warnStallMat },
              { x:  0.045, m: warnFuelMat },
              { x: -0.045, m: warnGearMat },
              { x: -0.14, m: warnRwrMat }
            ];
            for (const ld of leds) {
              const box = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.020, 0.015), ld.m);
              box.position.set(ps.x + ld.x, ySeat + 0.372, ps.z + 0.552);
              root.add(box);
            }
          }
        }

        // 5. FRAMED HOLOGRAPHIC HUD GLASS (Standard Military + All Modern Jets — omitted on Primitive Props!)
        if (isPrimary && hasHud && hudC) {
          const hudGrp = new THREE.Group();
          hudGrp.position.set(ps.x, ySeat + 0.555, ps.z + 0.675);
          hudGrp.rotation.x = -0.22;
          const hudGlassMat = new THREE.MeshBasicMaterial({
            map: hudC.tex, transparent: true, opacity: isModern ? 0.92 : 0.78,
            side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
          });
          const hud = new THREE.Mesh(new THREE.PlaneGeometry(isModern ? 0.38 : 0.32, isModern ? 0.27 : 0.23), hudGlassMat);
          hud.rotation.y = Math.PI;
          hudGrp.add(hud);
          const hudTint = new THREE.Mesh(new THREE.PlaneGeometry(isModern ? 0.38 : 0.32, isModern ? 0.27 : 0.23), new THREE.MeshBasicMaterial({
            color: planeId === "f205e" ? 0xff7b24 : (planeId === "falke140" ? 0x00f0ff : 0x22ff88),
            transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false
          }));
          hudGrp.add(hudTint);
          const hwHud = isModern ? 0.195 : 0.165;
          const hhHud = isModern ? 0.140 : 0.120;
          for (const hx of [-hwHud, hwHud]) {
            const hPost = new THREE.Mesh(new THREE.BoxGeometry(0.018, hhHud * 2 + 0.014, 0.018), matTi);
            hPost.position.set(hx, 0, 0); hudGrp.add(hPost);
          }
          const hTop = new THREE.Mesh(new THREE.BoxGeometry(hwHud * 2 + 0.018, 0.016, 0.018), matTi);
          hTop.position.set(0, hhHud, 0); hudGrp.add(hTop);
          const hBot = new THREE.Mesh(new THREE.BoxGeometry(hwHud * 2 + 0.018, 0.020, 0.026), matDark);
          hBot.position.set(0, -hhHud, 0); hudGrp.add(hBot);
          root.add(hudGrp);

          const projBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.14), matDark);
          projBase.position.set(ps.x, ySeat + 0.435, ps.z + 0.69); root.add(projBase);
          const projLens = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.012, 10), planeId === "f205e" ? matAmbB : matMfdG);
          projLens.position.set(ps.x, ySeat + 0.458, ps.z + 0.68); root.add(projLens);
        }

        if (isPrimary) {
          const grab = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.022), isPrimitive ? matPanel : matTi);
          grab.position.set(ps.x, ySeat + 0.78, ps.z + 0.52); root.add(grab);
        }
      }

      cockpitRig = {
        tier, stickPivot, throttlePivot, throttleBaseZ, abDetentMat,
        rudderL, rudderR, horizonBarPivot, horizonBaseY: ySeat + 0.235,
        radMfd, attMfd, sysMfd,
        warnMasterMat, warnStallMat, warnFuelMat, warnGearMat, warnRwrMat,
        accentHex, isMilitary, _mfdAccum: 0
      };
    };

    // Helper: v21.2 MUSEUM-GRADE INTERNAL X-RAY CUTAWAY [X] + LIVE PER-MODULE HEALTH COLORING!
    //   • Structural skeleton (keel spine, tapered bulkheads, swept wing spars, tail spars)
    //   • True-to-airframe propulsion (9-cyl radial + shaft, multi-stage cutaway turbofan/AB, VTOL lift-fan + clutch)
    //   • Swept, bottom-anchored trapezoidal wing & center fuel bladders (zero leading-edge clipping!)
    //   • Airframe-accurate nose sensors (AESA / Parabolic / Klen-PS Laser / Firewall Avionics)
    //   • Complete rotary/twin-barrel cannons + feed chutes + flare cassettes + hydraulic runs
    //   • Every module registered into moduleXrayMats for live HP coloring + unique bespoke special modules!
    const gunMuzzles = [];
    const addInternalXrayModules = (cfg) => {
      const regModMat = (key, hex, emHex = 0x111111, op = 1.0, metal = 0.65, rough = 0.35, isHot = false) => {
        const mat = new THREE.MeshStandardMaterial({
          color: hex, emissive: emHex, emissiveIntensity: 0.55,
          roughness: rough, metalness: metal,
          transparent: op < 1.0, opacity: op,
          depthWrite: op >= 0.99
        });
        mat.userData._baseColorHex = hex;
        mat.userData._baseEmissiveHex = emHex;
        if (isHot) mat.userData._isHotCore = true;
        if (!moduleXrayMats[key]) moduleXrayMats[key] = [];
        moduleXrayMats[key].push(mat);
        return mat;
      };

      const mFrame   = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.40, roughness: 0.35, metalness: 0.78 });
      const mIntake  = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.24, transparent: true, opacity: 0.32, roughness: 0.25, depthWrite: false });
      const mFuelOut = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.25, transparent: true, opacity: 0.20, roughness: 0.20, depthWrite: false });
      const mFlare   = new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0x9a3412, emissiveIntensity: 0.52, roughness: 0.35 });

      const mCompL   = regModMat("engineL",  0xcbd5e1, 0x334155, 1.0, 0.88, 0.22, false);
      const mEngHotL = regModMat("engineL",  0xf97316, 0xc2410c, 1.0, 0.72, 0.32, true);
      const mAfterbL = regModMat("engineL",  0xd97706, 0x7c2d12, 1.0, 0.76, 0.38, false);

      const mCompR   = cfg.twinEng ? regModMat("engineR", 0xcbd5e1, 0x334155, 1.0, 0.88, 0.22, false) : mCompL;
      const mEngHotR = cfg.twinEng ? regModMat("engineR", 0xf97316, 0xc2410c, 1.0, 0.72, 0.32, true)  : mEngHotL;
      const mAfterbR = cfg.twinEng ? regModMat("engineR", 0xd97706, 0x7c2d12, 1.0, 0.76, 0.38, false) : mAfterbL;

      const mFuel    = regModMat("fuelTank", 0x38bdf8, 0x0c4a6e, 0.88, 0.25, 0.20, false);
      const mWingL   = regModMat("wingL",    0x22c55e, 0x14532d, 1.0, 0.72, 0.35, false);
      const mWingR   = regModMat("wingR",    0x22c55e, 0x14532d, 1.0, 0.72, 0.35, false);
      const mTail    = regModMat("tail",     0x22d3ee, 0x155e75, 1.0, 0.70, 0.35, false);
      const mPilot   = regModMat("pilot",    0xfacc15, 0x713f12, 1.0, 0.45, 0.42, false);
      const mGuns    = sp.military ? regModMat("guns", 0xef4444, 0x7f1d1d, 1.0, 0.68, 0.32, false) : null;
      const mGunBrl  = sp.military ? regModMat("guns", 0xf87171, 0x991b1b, 1.0, 0.82, 0.26, false) : null;
      const mSensor  = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.24 });
      const mAvion   = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x14532d, emissiveIntensity: 0.48, metalness: 0.55, roughness: 0.35 });

      // 1. STRUCTURAL SKELETON: Keel Spine, Tapered Bulkheads, Swept Wing Spars & Tail Fin Spars
      const keelLen = Math.max(2.5, (cfg.noseZ - cfg.tailZ) * 0.82);
      const keelMidZ = (cfg.noseZ + cfg.tailZ) * 0.5;
      const keel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, keelLen), mFrame);
      keel.position.set(0, cfg.keelY !== undefined ? cfg.keelY : (cfg.fuelY - 0.34), keelMidZ);
      internalGroup.add(keel);

      const bulkZs = cfg.bulkheads || [cfg.fuelZ + cfg.fuelL * 0.45, cfg.fuelZ, cfg.fuelZ - cfg.fuelL * 0.45, cfg.tailZ + 1.8];
      const bW = cfg.bulkW || (cfg.fuelW * 0.52);
      const bH = cfg.bulkH || 0.68;
      const bY = cfg.bulkY !== undefined ? cfg.bulkY : cfg.fuelY;
      for (let bi = 0; bi < bulkZs.length; bi++) {
        const taper = bi === bulkZs.length - 1 ? 0.58 : 1.0;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.045, 6, 18), mFrame);
        ring.scale.set(bW * taper, bH * taper, 1.0);
        ring.position.set(0, bY, bulkZs[bi]);
        internalGroup.add(ring);
      }

      // Swept Main & Rear Wing Spars (Left +X -> wingL, Right -X -> wingR, hidden cleanly if wing shears off!)
      if (cfg.wing) {
        const wg = cfg.wing;
        for (const [s, wm, arr] of [[1, mWingL, xrayWingL], [-1, mWingR, xrayWingR]]) {
          for (const chordFrac of [0.18, -0.22]) {
            const x0 = s * (wg.x0 || 0.4);
            const x1 = s * (wg.x0 + wg.span * 0.90);
            const z0 = wg.z + wg.rootChord * chordFrac;
            const z1 = wg.z - wg.sweep * 0.90 + wg.tipChord * chordFrac;
            const y0 = wg.y;
            const y1 = wg.y + Math.sin(wg.dihedral || 0) * (wg.span * 0.90) * s;
            const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
            const sLen = Math.hypot(dx, dy, dz);
            const spar = new THREE.Mesh(new THREE.BoxGeometry(sLen, 0.09, 0.14), wm);
            spar.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
            spar.rotation.y = -Math.atan2(dz, dx);
            internalGroup.add(spar);
            arr.push(spar);
          }
        }
      }

      // Vertical Tail Fin Spar(s) + Tail Hydraulic Control Runs (bound to `tail` module!)
      if (cfg.tailFin) {
        const tf = cfg.tailFin;
        const fXs = tf.twin ? [-tf.x, tf.x] : [0];
        for (const fx of fXs) {
          const sSign = fx >= 0 ? 1 : -1;
          const sparGrp = new THREE.Group();
          sparGrp.position.set(fx, tf.y, tf.z);
          if (tf.cant) sparGrp.rotation.z = -sSign * tf.cant;
          const tSpar = new THREE.Mesh(new THREE.BoxGeometry(0.09, tf.h * 0.88, 0.14), mTail);
          const tilt = Math.atan2(-(tf.sweep || 0.8) * 0.72, tf.h);
          tSpar.position.set(0, tf.h * 0.44, -(tf.sweep || 0.8) * 0.30);
          tSpar.rotation.x = tilt;
          sparGrp.add(tSpar);
          internalGroup.add(sparGrp);
          xrayTail.push(sparGrp);
        }
      }
      const hydLen = Math.max(2.0, (cfg.fuelZ - cfg.tailZ) * 0.85);
      for (const sx of [-0.20, 0.20]) {
        const line = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, hydLen, 6), mTail);
        line.rotation.x = Math.PI * 0.5;
        line.position.set(sx, cfg.fuelY + 0.26, cfg.tailZ + hydLen * 0.5 + 0.6);
        internalGroup.add(line);
      }

      // 2. TRUE-TO-AIRFRAME PROPULSION (9-Cyl Radial vs. Multi-Stage Cutaway Turbofan/Afterburner!)
      const engType = cfg.engType || (cfg.twinEng ? "afterburner" : "radial");
      if (engType === "radial") {
        const ex = 0, ey = cfg.engY, ez = cfg.engZ, er = cfg.engR;
        const crank = new THREE.Mesh(new THREE.CylinderGeometry(er * 0.44, er * 0.48, cfg.engLen * 0.55, 14), mCompL);
        crank.rotation.x = Math.PI * 0.5; crank.position.set(ex, ey, ez);
        internalGroup.add(crank);
        const exhaustRing = new THREE.Mesh(new THREE.TorusGeometry(er * 0.78, 0.085, 8, 18), mEngHotL);
        exhaustRing.position.set(ex, ey, ez - cfg.engLen * 0.28);
        internalGroup.add(exhaustRing);
        xrayHotCores.push({ mesh: exhaustRing, modKey: "engineL" });
        for (let c = 0; c < 9; c++) {
          const a = (c / 9) * Math.PI * 2;
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(er * 0.18, er * 0.15, er * 0.72, 8), mEngHotL);
          cyl.position.set(ex + Math.cos(a) * er * 0.62, ey + Math.sin(a) * er * 0.62, ez + 0.06);
          cyl.rotation.z = a - Math.PI * 0.5;
          internalGroup.add(cyl);
          const head = new THREE.Mesh(new THREE.CylinderGeometry(er * 0.21, er * 0.21, 0.10, 8), mCompL);
          head.position.set(ex + Math.cos(a) * er * 0.94, ey + Math.sin(a) * er * 0.94, ez + 0.06);
          head.rotation.z = a - Math.PI * 0.5;
          internalGroup.add(head);
        }
        // Spinning Propeller Reduction Gearbox & Driveshaft
        const shaftGrp = new THREE.Group();
        shaftGrp.position.set(ex, ey, ez + cfg.engLen * 0.45);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, cfg.engLen * 0.62, 10), mCompL);
        shaft.rotation.x = Math.PI * 0.5; shaftGrp.add(shaft);
        const gearRing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 10), mSensor);
        gearRing.rotation.x = Math.PI * 0.5; gearRing.position.z = -0.18; shaftGrp.add(gearRing);
        internalGroup.add(shaftGrp);
        xrayRotors.push(shaftGrp);
      } else {
        const hasAB = (engType === "afterburner" || engType === "vtol");
        const engDefs = cfg.twinEng
          ? [[cfg.engX, mCompL, mEngHotL, mAfterbL, "engineL"], [-cfg.engX, mCompR, mEngHotR, mAfterbR, "engineR"]]
          : [[0, mCompL, mEngHotL, mAfterbL, "engineL"]];
        for (const [ex, mC, mH, mA, mKey] of engDefs) {
          const r = cfg.engR, L = cfg.engLen, ey = cfg.engY, ez = cfg.engZ;
          const zFront = ez + L * 0.5;
          // Intake duct sleeve
          const ductLen = L * 0.26;
          const duct = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.04, r * 0.96, ductLen, 14, 1, true), mIntake);
          duct.rotation.x = Math.PI * 0.5; duct.position.set(ex, ey, zFront + ductLen * 0.42);
          internalGroup.add(duct);
          // Spinning Front Fan Rotor (blisk + spinner!)
          const fanGrp = new THREE.Group();
          fanGrp.position.set(ex, ey, zFront - L * 0.06);
          const spinner = new THREE.Mesh(new THREE.ConeGeometry(r * 0.26, 0.36, 10), mC);
          spinner.rotation.x = Math.PI * 0.5; spinner.position.z = 0.18; fanGrp.add(spinner);
          for (let b = 0; b < 8; b++) {
            const bl = new THREE.Mesh(new THREE.BoxGeometry(0.08, r * 1.82, 0.04), mC);
            bl.rotation.z = (b / 8) * Math.PI;
            fanGrp.add(bl);
          }
          internalGroup.add(fanGrp);
          xrayRotors.push(fanGrp);
          // Axial Compressor Section
          const compLen = L * 0.32;
          const compCore = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.90, r * 0.74, compLen, 12), mC);
          compCore.rotation.x = Math.PI * 0.5; compCore.position.set(ex, ey, zFront - L * 0.24);
          internalGroup.add(compCore);
          for (let ri = 0; ri < 3; ri++) {
            const cRing = new THREE.Mesh(new THREE.TorusGeometry(r * (0.92 - ri * 0.06), 0.04, 6, 14), mFrame);
            cRing.position.set(ex, ey, zFront - L * (0.12 + ri * 0.11));
            internalGroup.add(cRing);
          }
          // Glowing Combustion Chamber + HP Turbine (intensifies with throttle!)
          const combLen = L * 0.24;
          const comb = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.84, r * 0.82, combLen, 12), mH);
          comb.rotation.x = Math.PI * 0.5; comb.position.set(ex, ey, zFront - L * 0.52);
          internalGroup.add(comb);
          xrayHotCores.push({ mesh: comb, modKey: mKey });
          // Afterburner Liner & Flameholder Ring (or Exhaust Mixer)
          const tailLen = L * (hasAB ? 0.36 : 0.26);
          const abTube = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.82, r * 0.76, tailLen, 12), hasAB ? mA : mC);
          abTube.rotation.x = Math.PI * 0.5; abTube.position.set(ex, ey, zFront - L * 0.82);
          internalGroup.add(abTube);
          if (hasAB) {
            const fHolder = new THREE.Mesh(new THREE.TorusGeometry(r * 0.56, 0.055, 6, 12), mH);
            fHolder.position.set(ex, ey, zFront - L * 0.68);
            internalGroup.add(fHolder);
            xrayHotCores.push({ mesh: fHolder, modKey: mKey });
          }
        }
      }

      // 3. CENTER & SWEPT TRAPEZOIDAL WING FUEL BLADDERS (Bottom-Anchored — Drain Top-Down!)
      const tankShell = new THREE.Mesh(new THREE.BoxGeometry(cfg.fuelW, cfg.fuelH, cfg.fuelL), mFuelOut);
      tankShell.position.set(0, cfg.fuelY, cfg.fuelZ);
      internalGroup.add(tankShell);
      const cFillH = cfg.fuelH * 0.90;
      const tankFill = new THREE.Mesh(new THREE.BoxGeometry(cfg.fuelW * 0.92, cFillH, cfg.fuelL * 0.94), mFuel);
      tankFill.position.set(0, cfg.fuelY, cfg.fuelZ);
      internalGroup.add(tankFill);
      fuelVisuals.push({ mesh: tankFill, baseY: cfg.fuelY, fullH: cFillH });

      if (cfg.wing && cfg.wingFuelSpan > 0.4) {
        const wg = cfg.wing;
        const fSpan = Math.min(cfg.wingFuelSpan, wg.span * 0.72);
        const fFrac0 = 0.08, fFrac1 = Math.min(0.80, fFrac0 + fSpan / wg.span);
        const xIn = wg.x0 + wg.span * fFrac0;
        const xOut = wg.x0 + wg.span * fFrac1;
        const cIn = (wg.rootChord * (1 - fFrac0) + wg.tipChord * fFrac0) * 0.42;
        const cOut = (wg.rootChord * (1 - fFrac1) + wg.tipChord * fFrac1) * 0.40;
        const zIn = wg.z - wg.sweep * fFrac0;
        const zOut = wg.z - wg.sweep * fFrac1;
        const cellH = 0.14;
        const sh = new THREE.Shape();
        sh.moveTo(xIn, zIn + cIn * 0.45);
        sh.lineTo(xOut, zOut + cOut * 0.45);
        sh.lineTo(xOut, zOut - cOut * 0.55);
        sh.lineTo(xIn, zIn - cIn * 0.55);
        sh.closePath();
        const wGeo = new THREE.ExtrudeGeometry(sh, { depth: cellH, bevelEnabled: false });
        wGeo.rotateX(Math.PI * 0.5);
        wGeo.translate(0, cellH * 0.5, 0);
        const wShellGeo = new THREE.ExtrudeGeometry(sh, { depth: cellH * 1.18, bevelEnabled: false });
        wShellGeo.rotateX(Math.PI * 0.5);
        wShellGeo.translate(0, cellH * 0.59, 0);
        for (const [s, arr] of [[1, xrayWingL], [-1, xrayWingR]]) {
          const wShell = new THREE.Mesh(wShellGeo, mFuelOut);
          wShell.scale.x = s;
          wShell.position.set(0, wg.y, 0);
          if (wg.dihedral) wShell.rotation.z = s * wg.dihedral;
          internalGroup.add(wShell);
          arr.push(wShell);
          const wCell = new THREE.Mesh(wGeo, mFuel);
          wCell.scale.x = s;
          wCell.position.set(0, wg.y, 0);
          if (wg.dihedral) wCell.rotation.z = s * wg.dihedral;
          internalGroup.add(wCell);
          arr.push(wCell);
          fuelVisuals.push({ mesh: wCell, baseY: wg.y, fullH: cellH });
        }
      }

      // 4. PILOT SEAT CORE (bound to `pilot` module!)
      const pCore = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.42), mPilot);
      pCore.position.set(cockpitEye.x, cockpitEye.y - 0.34, cockpitEye.z - 0.05);
      internalGroup.add(pCore);

      // 5. AIRFRAME-ACCURATE NOSE SENSORS & AVIONICS (No phantom radar on bush planes!)
      const sType = cfg.sensorType || "none";
      const sY = cfg.radarY !== undefined ? cfg.radarY : cfg.engY;
      if (sType === "aesa") {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 8), mSensor);
        plate.rotation.x = Math.PI * 0.5 - 0.34;
        plate.position.set(0, sY, cfg.radarZ);
        internalGroup.add(plate);
        const trBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.38, 0.52), mAvion);
        trBox.position.set(0, sY - 0.04, cfg.radarZ - 0.48);
        internalGroup.add(trBox);
      } else if (sType === "weather") {
        const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.14, 0.24, 14), mSensor);
        dish.rotation.x = Math.PI * 0.5; dish.position.set(0, sY, cfg.radarZ);
        internalGroup.add(dish);
      } else if (sType === "laser") {
        // Su-25SM Klen-PS Nose Laser Rangefinder / Target Designator
        const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.72, 12), mSensor);
        emitter.rotation.x = Math.PI * 0.5 + 0.16;
        emitter.position.set(0, sY, cfg.radarZ);
        internalGroup.add(emitter);
        const avBox = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.36, 1.05), mAvion);
        avBox.position.set(0, sY + 0.06, cfg.radarZ - 1.15);
        internalGroup.add(avBox);
      } else if (sType === "none") {
        // Bush Planes (An-2 / Pelikan): Firewall Battery & Radio Avionics Rack
        const radRack = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.40, 0.74), mAvion);
        radRack.position.set(0, sY - 0.12, cfg.radarZ);
        internalGroup.add(radRack);
      }

      // 6. MILITARY WEAPONS: AMMO DRUM + FEED CHUTE + BREECH + BARREL CLUSTER + FLARE CASSETTES!
      if (sp.military && mGuns && cfg.cannon) {
        const cn = cfg.cannon;
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.15, 12), mGuns);
        drum.rotation.x = Math.PI * 0.5;
        drum.position.set(cn.x, cn.y, cn.z - 1.05);
        internalGroup.add(drum);
        const chute = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.72), mGuns);
        chute.position.set(cn.x, cn.y, cn.z - 0.25);
        internalGroup.add(chute);
        const breech = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.78), mGunBrl);
        breech.position.set(cn.x, cn.y, cn.z + 0.35);
        internalGroup.add(breech);
        if (cn.twin) {
          const bLen = cn.len || 1.7;
          for (const bx of [-0.07, 0.07]) {
            const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, bLen, 8), mGunBrl);
            brl.rotation.x = Math.PI * 0.5;
            brl.position.set(cn.x + bx, cn.y, cn.z + 0.74 + bLen * 0.5);
            internalGroup.add(brl);
            gunMuzzles.push({ x: cn.x + bx, y: cn.y, z: cn.z + 0.74 + bLen });
          }
        } else {
          const bLen = cn.len || 1.8;
          for (let bi = 0; bi < 6; bi++) {
            const ba = (bi / 6) * Math.PI * 2;
            const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, bLen, 6), mGunBrl);
            brl.rotation.x = Math.PI * 0.5;
            brl.position.set(cn.x + Math.cos(ba) * 0.065, cn.y + Math.sin(ba) * 0.065, cn.z + 0.74 + bLen * 0.5);
            internalGroup.add(brl);
          }
          gunMuzzles.push({ x: cn.x, y: cn.y, z: cn.z + 0.74 + bLen });
        }
        // Countermeasure Flare/Chaff Dispensers near tail
        for (const sx of [-1, 1]) {
          const flPod = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.65), mFlare);
          flPod.position.set(sx * (cfg.engX ? cfg.engX * 0.65 : 0.45), cfg.fuelY + 0.24, cfg.tailZ + 2.2);
          internalGroup.add(flPod);
        }
      }

      // 7. UNIQUE BESPOKE 3D SPECIAL MODULE FOR EACH AIRCRAFT (All wired into moduleXrayMats!)
      if (planeId === "an2") {
        // Radial Oil Cooler & Underslung Crop-Duster Tank
        const mSpec = regModMat("oilCooler", 0xd97706, 0x78350f);
        const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.38, 1.15), mSpec);
        cooler.position.set(0, -0.36, 3.3); internalGroup.add(cooler);
      } else if (planeId === "pelikan") {
        // Twin Amphibious Float Buoyancy Bulkheads
        const mSpec = regModMat("pontoons", 0x06b6d4, 0x164e63);
        for (const fx of [-1.58, 1.58]) {
          const flCore = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 5.4), mSpec);
          flCore.position.set(fx, -1.24, 0.75); internalGroup.add(flCore);
        }
      } else if (planeId === "sokol700") {
        // Executive Fly-By-Wire Avionics & Cabin Pressurization Rack
        const mSpec = regModMat("avionics", 0xf59e0b, 0x78350f);
        const rack = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 2.2), mSpec);
        rack.position.set(0, 0.45, 9.2); internalGroup.add(rack);
      } else if (planeId === "su25") {
        // Famous Armored Ti-6Al-4V Titanium Pilot Bathtub (Open-top cradle!)
        const mSpec = regModMat("titaniumTub", 0xa855f7, 0x581c87, 0.72, 0.82, 0.30);
        const tubFloor = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.12, 2.05), mSpec);
        tubFloor.position.set(0, 0.38, 3.65); internalGroup.add(tubFloor);
        for (const sx of [-1, 1]) {
          const tubWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 2.05), mSpec);
          tubWall.position.set(sx * 0.51, 0.66, 3.65); internalGroup.add(tubWall);
        }
        const tubBack = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.64, 0.10), mSpec);
        tubBack.position.set(0, 0.70, 2.62); internalGroup.add(tubBack);
      } else if (planeId === "f15e") {
        // Twin Conformal Fuel Tanks (CFT) + Gimballed APG-70 Parabolic Radar Dish
        const mSpec = regModMat("cftRadar", 0xeab308, 0x713f12, 1.0, 0.85, 0.25);
        const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.20, 0.34, 16), mSpec);
        dish.rotation.x = Math.PI * 0.5; dish.position.set(0, sY, cfg.radarZ); internalGroup.add(dish);
        const feed = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.34, 8), mFrame);
        feed.rotation.x = Math.PI * 0.5; feed.position.set(0, sY, cfg.radarZ + 0.18); internalGroup.add(feed);
        for (const s of [-1, 1]) {
          const cft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 4.8), mSpec);
          cft.position.set(s * 1.48, 0.42, -0.5); internalGroup.add(cft);
        }
      } else if (planeId === "su34") {
        // Twin Wingtip Khibiny ECM Jamming Cores + Duckbill Radar Array + Side-by-Side Titanium Cockpit Cradle
        const mSpec = regModMat("ecmPod", 0xc084fc, 0x6b21a8, 1.0, 0.78, 0.28);
        const noseRdr = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.32, 1.35), mSpec);
        noseRdr.position.set(0, sY + 0.06, cfg.radarZ); internalGroup.add(noseRdr);
        for (const [s, arr] of [[1, xrayWingL], [-1, xrayWingR]]) {
          const podCore = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.6, 8), mSpec);
          podCore.rotation.x = Math.PI * 0.5; podCore.position.set(s * 7.45, 0.52, -2.55);
          internalGroup.add(podCore);
          arr.push(podCore);
        }
        const mTub34 = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x475569, emissiveIntensity: 0.42, metalness: 0.82, roughness: 0.30, transparent: true, opacity: 0.55, depthWrite: false });
        const tFloor = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.10, 2.25), mTub34);
        tFloor.position.set(0, 0.44, 6.45); internalGroup.add(tFloor);
      } else if (planeId === "falke140") {
        // Spinning Dorsal VTOL Lift-Fan Turbine + Clutch + Drive Shaft (bound to `liftFan`!)
        const mSpec = regModMat("liftFan", 0x00f0ff, 0x0e7490, 1.0, 0.80, 0.26);
        const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.88, 0.58, 18, 1, true), mIntake);
        housing.position.set(0, 0.64, 1.05); internalGroup.add(housing);
        const rimTop = new THREE.Mesh(new THREE.TorusGeometry(0.90, 0.06, 8, 18), mSpec);
        rimTop.rotation.x = Math.PI * 0.5; rimTop.position.set(0, 0.90, 1.05); internalGroup.add(rimTop);
        const liftRotor = new THREE.Group();
        liftRotor.position.set(0, 0.64, 1.05);
        const lHub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.36, 12), mSpec);
        liftRotor.add(lHub);
        for (let b = 0; b < 6; b++) {
          const bl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 1.66), mSpec);
          bl.rotation.y = (b / 6) * Math.PI;
          liftRotor.add(bl);
        }
        internalGroup.add(liftRotor);
        xrayLiftFans.push(liftRotor);
        const shaftDrive = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 10), mSpec);
        shaftDrive.rotation.x = Math.PI * 0.5; shaftDrive.position.set(0, 0.44, -0.65); internalGroup.add(shaftDrive);
        const clutch = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.42, 12), mSensor);
        clutch.rotation.x = Math.PI * 0.5; clutch.position.set(0, 0.44, -2.05); internalGroup.add(clutch);
      } else if (planeId === "f205e") {
        // Spinning Dorsal VTOL Lift-Fan + Glowing Plasma-Stealth Reactor & TVC Spine (bound to `tvcCore`!)
        const mSpec = regModMat("tvcCore", 0xff5a14, 0x9a2c04, 1.0, 0.78, 0.28);
        const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.80, 0.54, 18, 1, true), mIntake);
        housing.position.set(0, 0.84, 1.55); internalGroup.add(housing);
        const liftRotor = new THREE.Group();
        liftRotor.position.set(0, 0.84, 1.55);
        const lHub = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.34, 12), mSpec);
        liftRotor.add(lHub);
        for (let b = 0; b < 6; b++) {
          const bl = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 1.52), mSpec);
          bl.rotation.y = (b / 6) * Math.PI;
          liftRotor.add(bl);
        }
        internalGroup.add(liftRotor);
        xrayLiftFans.push(liftRotor);
        const reactor = new THREE.Mesh(new THREE.OctahedronGeometry(0.76, 1), mSpec);
        reactor.position.set(0, 0.68, -0.35); internalGroup.add(reactor);
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 7.6), mSpec);
        spine.position.set(0, 0.84, -2.8); internalGroup.add(spine);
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
      coneOut.rotation.x = -Math.PI * 0.5; coneOut.position.z = -0.95 - len * 0.48; coneOut.userData.isAfterburner = true; nGrp.add(coneOut);
      const coneIn = new THREE.Mesh(
        new THREE.ConeGeometry(r * 0.42, len * 0.65, 10),
        new THREE.MeshBasicMaterial({ color: innerColor, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      coneIn.rotation.x = -Math.PI * 0.5; coneIn.position.z = -0.95 - len * 0.30; coneIn.userData.isAfterburner = true; nGrp.add(coneIn);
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
    // 1. ANTONOV AN-2 "KUKURUZNIK" STOL BUSH BIPLANE (Sculpted Lofted Fuselage + Taildragger Gear!)
    if (planeId === "an2") {
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 5.45, 0.52, 0.78, 0.78, 0.78, 0.0 ],
        [ 4.20, 0.52, 0.96, 0.96, 0.96, 0.0 ],
        [ 3.10, 0.58, 0.94, 1.05, 0.92, 0.05],
        [ 1.50, 0.62, 0.92, 1.12, 0.92, 0.08],
        [-0.80, 0.60, 0.88, 1.04, 0.86, 0.05],
        [-3.40, 0.58, 0.64, 0.76, 0.62, 0.0 ],
        [-6.40, 0.62, 0.36, 0.48, 0.36, 0.0 ],
        [-7.55, 0.66, 0.14, 0.26, 0.16, 0.0 ]
      ], 20, matBody, { zF: 3.55, zR: 1.55, yFloor: 0.78, halfW: 0.78 }));
      const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.96, 1.35, 18), matAcc);
      cowl.rotation.x = Math.PI * 0.5; cowl.position.set(0, 0.52, 4.78); cowl.userData.thermalHot = true; exteriorGroup.add(cowl);
      const cowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.11, 8, 18), matChrome);
      cowlRim.position.set(0, 0.52, 5.46); cowlRim.userData.thermalHot = true; exteriorGroup.add(cowlRim);
      for (let c = 0; c < 9; c++) {
        const a = (c / 9) * Math.PI * 2;
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.52, 6), matDark);
        cyl.position.set(Math.cos(a) * 0.46, 0.52 + Math.sin(a) * 0.46, 5.26); cyl.rotation.z = a - Math.PI * 0.5; cyl.userData.thermalHot = true; exteriorGroup.add(cyl);
      }
      exteriorGroup.add(this._makeSculptedCanopy(3.85, 1.35, 1.48, 0.84, 0.68, matGlass, matAcc, 3));
      addDetailedCockpit(2.45, 1.18, false, "single");
      for (const side of [-1, 1]) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 5.6), matAcc);
        stripe.position.set(side * 0.92, 0.46, 0.8); exteriorGroup.add(stripe);
        for (let w = 0; w < 4; w++) {
          const ph = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.08, 12), matGlass);
          ph.rotation.z = Math.PI * 0.5; ph.position.set(side * 0.90, 0.86, 0.70 - w * 0.92); exteriorGroup.add(ph);
        }
      }
      for (const s of [-1, 1]) {
        const wUp = this._makeExtrudedWing(2.35, 1.95, 8.8, 0.35, 0.22, matBody);
        wUp.scale.x = s; wUp.position.set(0, 2.38, 1.75); exteriorGroup.add(wUp);
        const wTip = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), matAcc);
        wTip.scale.set(0.55, 0.13, 1.0); wTip.position.set(s * 8.75, 2.48, 1.40); exteriorGroup.add(wTip);
        const ail = addWingTrailingSurface(0, 2.48, 1.75, s, 2.35, 1.95, 8.8, 0.35, 0.52, 0.92, 0.48, 0.12, matAcc);
        ailerons.push({ mesh: ail, side: s });
        const flap = addWingTrailingSurface(0, -0.09, 1.28, s, 1.90, 1.65, 6.9, 0.25, 0.16, 0.62, 0.48, 0.12, matBodyAlt);
        airbrakes.push({ mesh: flap, axis: "x", openAngle: -0.72 });
        const wLo = this._makeExtrudedWing(1.90, 1.65, 6.9, 0.25, 0.18, matBodyAlt);
        wLo.scale.x = s; wLo.position.set(0, -0.18, 1.28); exteriorGroup.add(wLo);
        for (const sx of [2.4, 5.4]) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.58, 8), matDark);
          st.position.set(s * sx, 1.10, 1.52); exteriorGroup.add(st);
        }
        const wire1 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 3.85, 4), matChrome);
        wire1.position.set(s * 3.9, 1.10, 1.52); wire1.rotation.z = s * 0.84; exteriorGroup.add(wire1);
        const wire2 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 3.85, 4), matChrome);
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
      addPropeller(0, 0.52, 5.60, 1.82, 4);
      addOleoGear( 1.78, -0.25,  2.15, 1.80, 0.48, false, "left");
      addOleoGear(-1.78, -0.25,  2.15, 1.80, 0.48, false, "right");
      addOleoGear( 0.0,   0.18, -6.70, 0.78, 0.24, false, "nose");
      addNavLights(8.85, 2.48, 1.45, -7.85, 3.65, 5.45, 0.1);
      addInternalXrayModules({ engType: "radial", twinEng: false, engX: 0, engR: 0.68, engLen: 1.45, engY: 0.52, engZ: 4.65, fuelW: 1.15, fuelH: 0.46, fuelL: 2.2, fuelY: 0.28, fuelZ: 0.8, wingFuelSpan: 3.4, wing: { x0: 0.4, y: 2.48, z: 1.75, rootChord: 2.35, tipChord: 1.95, span: 8.8, sweep: 0.35 }, tailFin: { twin: false, x: 0, y: 0.72, z: -6.35, h: 2.95, sweep: 0.72 }, sensorType: "none", radarZ: 3.35, radarY: 0.52, noseZ: 4.6, tailZ: -7.1, bulkW: 0.78, bulkH: 0.82, bulkY: 0.58 });

    // 2. DHC-2 "PELIKAN" AMPHIBIOUS FLOATPLANE
    } else if (planeId === "pelikan") {
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 4.78, 0.84, 0.66, 0.66, 0.66, 0.0 ],
        [ 3.55, 0.86, 0.80, 0.82, 0.78, 0.0 ],
        [ 2.40, 0.92, 0.82, 0.94, 0.84, 0.08],
        [ 0.60, 0.92, 0.82, 0.94, 0.84, 0.08],
        [-1.35, 0.92, 0.72, 0.84, 0.74, 0.04],
        [-3.65, 0.96, 0.46, 0.56, 0.46, 0.0 ],
        [-5.95, 1.04, 0.18, 0.34, 0.22, 0.0 ]
      ], 20, matBody, { zF: 2.65, zR: 0.45, yFloor: 0.72, halfW: 0.72 }));
      const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.80, 1.32, 18), matAcc);
      cowl.rotation.x = Math.PI * 0.5; cowl.position.set(0, 0.85, 4.15); cowl.userData.thermalHot = true; exteriorGroup.add(cowl);
      const cowlLip = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.085, 8, 16), matChrome);
      cowlLip.position.set(0, 0.85, 4.80); cowlLip.userData.thermalHot = true; exteriorGroup.add(cowlLip);
      exteriorGroup.add(this._makeSculptedCanopy(2.85, 0.15, 1.48, 0.76, 0.66, matGlass, matAcc, 2));
      addDetailedCockpit(1.65, 1.12, false, "single");
      for (const s of [-1, 1]) {
        const w = this._makeExtrudedWing(2.15, 1.72, 7.25, 0.18, 0.22, matBody);
        w.scale.x = s; w.position.set(0, 1.82, 1.25); exteriorGroup.add(w);
        const wTip = new THREE.Mesh(new THREE.SphereGeometry(0.86, 10, 8), matAcc);
        wTip.scale.set(0.45, 0.14, 1.0); wTip.position.set(s * 7.20, 1.92, 1.08); exteriorGroup.add(wTip);
        const ail = addWingTrailingSurface(0, 1.93, 1.25, s, 2.15, 1.72, 7.25, 0.18, 0.54, 0.92, 0.42, 0.11, matAcc);
        ailerons.push({ mesh: ail, side: s });
        const flap = addWingTrailingSurface(0, 1.93, 1.25, s, 2.15, 1.72, 7.25, 0.18, 0.14, 0.52, 0.44, 0.11, matBodyAlt);
        airbrakes.push({ mesh: flap, axis: "x", openAngle: -0.72 });
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.35, 8), matDark);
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
        const flt = this._makeLoftedFuselage([
          [ 5.25, -1.18, 0.05, 0.08, 0.06, 0.4 ],
          [ 3.85, -1.24, 0.44, 0.32, 0.38, 0.35],
          [ 0.85, -1.26, 0.46, 0.34, 0.42, 0.35],
          [-2.35, -1.24, 0.38, 0.28, 0.32, 0.35],
          [-3.75, -1.20, 0.06, 0.10, 0.08, 0.35]
        ], 14, matBody);
        flt.position.x = fx; exteriorGroup.add(flt);
        const deck = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 6.2), matAcc);
        deck.position.set(fx, -0.92, 0.75); exteriorGroup.add(deck);
        const wRud = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.38), matDark);
        wRud.position.set(fx, -1.42, -3.72); exteriorGroup.add(wRud);
        for (const fz of [-0.85, 2.15]) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.95, 8), matDark);
          st.position.set(fx * 0.78, -0.28, fz); st.rotation.z = fx > 0 ? 0.26 : -0.26; exteriorGroup.add(st);
        }
        addOleoGear(fx, -1.48,  1.25, 0.60, 0.28, false, fx > 0 ? "left" : "right");
        addOleoGear(fx, -1.48, -1.55, 0.60, 0.22, false, "nose");
      }
      for (const fz of [-0.85, 2.15]) {
        const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.16, 6), matTi);
        cross.rotation.z = Math.PI * 0.5; cross.position.set(0, -0.95, fz); exteriorGroup.add(cross);
      }
      addPropeller(0, 0.85, 4.90, 1.56, 3);
      addNavLights(7.35, 1.92, 1.08, -6.38, 3.55, 4.78, 0.4);
      addInternalXrayModules({ engType: "radial", twinEng: false, engX: 0, engR: 0.56, engLen: 1.35, engY: 0.85, engZ: 4.02, fuelW: 1.02, fuelH: 0.38, fuelL: 2.0, fuelY: 0.46, fuelZ: 0.55, wingFuelSpan: 2.8, wing: { x0: 0.35, y: 1.92, z: 1.25, rootChord: 2.15, tipChord: 1.72, span: 7.25, sweep: 0.18 }, tailFin: { twin: false, x: 0, y: 1.05, z: -5.2, h: 2.55, sweep: 0.62 }, sensorType: "none", radarZ: 2.9, radarY: 0.85, noseZ: 4.1, tailZ: -5.6, bulkW: 0.68, bulkH: 0.72, bulkY: 0.90 });

    // 3. ZOLOTOY "SOKOL-700" EXECUTIVE BIZJET (FIXED NOSE BELOW FRONT WINDOWS!)
    } else if (planeId === "sokol700") {
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 12.10, 0.14, 0.05, 0.06, 0.06, 0.0],
        [ 10.75, 0.18, 0.56, 0.44, 0.46, 0.0],
        [  9.25, 0.26, 0.90, 0.60, 0.66, 0.0],
        [  7.90, 0.48, 1.12, 0.86, 0.90, 0.0],
        [  6.40, 0.52, 1.18, 1.14, 1.06, 0.0],
        [  0.50, 0.52, 1.18, 1.14, 1.06, 0.0],
        [ -5.80, 0.52, 1.14, 1.08, 1.00, 0.0],
        [ -8.60, 0.66, 0.72, 0.72, 0.60, 0.0],
        [-11.30, 0.82, 0.14, 0.22, 0.14, 0.0]
      ], 24, matBody, { zF: 9.05, zR: 6.35, yFloor: 0.36, halfW: 0.96 }));
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 3.60, -0.30, 0.35, 0.22, 0.25, 0.1],
        [ 0.40, -0.34, 1.25, 0.38, 0.36, 0.1],
        [-3.20, -0.28, 0.42, 0.22, 0.25, 0.1]
      ], 14, matBodyAlt));
      exteriorGroup.add(this._makeSculptedCanopy(9.30, 6.25, 1.05, 1.04, 0.72, matGlass, matAcc, 2));
      addDetailedCockpit(7.25, 0.82, false, "side");
      for (const s of [-1, 1]) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 13.8), matAcc);
        stripe.position.set(s * 1.17, 0.44, -0.2); exteriorGroup.add(stripe);
        for (let wi = 0; wi < 6; wi++) {
          const win = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 12), matGlowWin);
          win.rotation.z = Math.PI * 0.5; win.scale.set(1.0, 1.0, 1.45);
          win.position.set(s * 1.17, 0.76, 4.8 - wi * 1.45); exteriorGroup.add(win);
        }
        const w = this._makeExtrudedWing(3.4, 1.25, 9.4, 2.95, 0.24, matBody);
        w.scale.x = s; w.position.set(s * 0.75, 0.02, 0.85); exteriorGroup.add(w);
        const wl = this._makeExtrudedTailFin(1.22, 0.52, 1.85, 0.65, 0.12, matAcc);
        wl.position.set(s * 10.1, 0.08, -2.05); wl.rotation.z = -s * 0.24; exteriorGroup.add(wl);
        const ail = addWingTrailingSurface(s * 0.75, 0.14, 0.85, s, 3.4, 1.25, 9.4, 2.95, 0.62, 0.94, 0.42, 0.10, matBodyAlt);
        ailerons.push({ mesh: ail, side: s });
        const spoiler = addWingTrailingSurface(s * 0.75, 0.14, 0.85, s, 3.4, 1.25, 9.4, 2.95, 0.16, 0.58, 0.50, 0.10, matAcc);
        airbrakes.push({ mesh: spoiler, axis: "x", openAngle: -0.68 });
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 1.8), matBodyAlt);
        pylon.position.set(s * 1.25, 0.92, -5.2); exteriorGroup.add(pylon);
        const pod = this._makeLoftedFuselage([
          [-3.45, 0.96, 0.54, 0.54, 0.54, 0.0],
          [-5.20, 0.96, 0.62, 0.62, 0.62, 0.0],
          [-7.25, 0.96, 0.46, 0.46, 0.46, 0.0]
        ], 16, matBodyAlt);
        pod.position.x = s * 1.88; pod.userData.thermalHot = true; exteriorGroup.add(pod);
        const lip = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.07, 8, 18), matChrome);
        lip.position.set(s * 1.88, 0.96, -3.48); exteriorGroup.add(lip);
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
      addNavLights(10.15, 0.95, -2.1, -11.2, 4.95, 12.15, 0.14);
      addInternalXrayModules({ engType: "turbofan", twinEng: true, engX: 1.88, engR: 0.44, engLen: 3.2, engY: 0.96, engZ: -5.35, fuelW: 1.48, fuelH: 0.48, fuelL: 4.6, fuelY: 0.08, fuelZ: 0.3, wingFuelSpan: 4.8, wing: { x0: 0.75, y: 0.14, z: 0.85, rootChord: 3.4, tipChord: 1.25, span: 9.4, sweep: 2.95 }, tailFin: { twin: false, x: 0, y: 0.95, z: -8.35, h: 3.95, sweep: 1.85 }, sensorType: "weather", radarZ: 10.6, radarY: 0.22, noseZ: 10.5, tailZ: -10.4, bulkW: 1.02, bulkH: 0.94, bulkY: 0.52 });

    // 4. IRL SU-25SM "GRACH" (FROGFOOT)
    } else if (planeId === "su25") {
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 8.65, 0.18, 0.06, 0.08, 0.06, 0.35],
        [ 6.90, 0.28, 0.54, 0.42, 0.46, 0.30],
        [ 5.05, 0.42, 0.84, 0.66, 0.68, 0.25],
        [ 2.50, 0.48, 0.92, 0.88, 0.74, 0.20],
        [-1.80, 0.48, 0.90, 0.86, 0.72, 0.18],
        [-5.40, 0.52, 0.72, 0.70, 0.56, 0.15],
        [-7.65, 0.58, 0.32, 0.42, 0.28, 0.15]
      ], 22, matBody, { zF: 5.05, zR: 2.25, yFloor: 0.42, halfW: 0.62 }));
      const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 1.15, 6), matChrome);
      pitot.rotation.x = Math.PI * 0.5; pitot.position.set(0, 0.18, 9.20); exteriorGroup.add(pitot);
      exteriorGroup.add(this._makeSculptedCanopy(5.25, 2.05, 0.96, 0.66, 0.62, matGlass, matAcc, 2));
      addDetailedCockpit(3.65, 0.82, true, "single");
      addDorsalAirbrake(0, 1.18, -3.4, 0.95, 1.85);
      for (const s of [-1, 1]) {
        const nac = this._makeLoftedFuselage([
          [ 2.15, 0.32, 0.44, 0.46, 0.44, 0.2],
          [-0.80, 0.34, 0.52, 0.54, 0.50, 0.15],
          [-4.95, 0.38, 0.44, 0.46, 0.44, 0.1]
        ], 16, matBodyAlt);
        nac.position.x = s * 1.12; nac.userData.thermalHot = true; exteriorGroup.add(nac);
        addJetNozzle(s * 1.12, 0.38, -5.05, 0.40, 2.8, 0xff8c1a, 0xfff3b0);
        const w = this._makeExtrudedWing(3.25, 1.15, 6.25, 1.75, 0.22, matBody);
        w.scale.x = s; w.position.set(s * 0.92, 0.86, 0.55); w.rotation.z = -s * 0.045; exteriorGroup.add(w);
        const podTip = this._makeLoftedFuselage([
          [ 0.1, 0, 0.16, 0.18, 0.18, 0.1],
          [-1.2, 0, 0.20, 0.22, 0.22, 0.1],
          [-2.3, 0, 0.08, 0.10, 0.10, 0.1]
        ], 10, matAcc);
        podTip.position.set(s * 7.18, 0.58, -1.15); exteriorGroup.add(podTip);
        const ail = addWingTrailingSurface(s * 0.92, 0.96, 0.55, s, 3.25, 1.15, 6.25, 1.75, 0.58, 0.92, 0.42, 0.10, matAcc, -s * 0.045);
        ailerons.push({ mesh: ail, side: s });
        addUnderwingMissile(s * 2.75, 0.30, 0.10, "agm");
        addUnderwingMissile(s * 4.45, 0.18, -0.55, "agm");
        addUnderwingMissile(s * 5.85, 0.10, -1.05, "aam");
        const hSt = this._makeExtrudedWing(1.65, 0.78, 2.65, 0.85, 0.14, matBody);
        hSt.scale.x = s; hSt.position.set(0, 0.65, -6.25); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(0, 0.72, -6.25, s, 1.65, 0.78, 2.65, 0.85, 0.10, 0.92, 0.36, 0.09, matAcc);
        elevators.push({ mesh: elev, isCanard: false });
      }
      const vFin = this._makeExtrudedTailFin(2.85, 1.15, 3.35, 1.45, 0.20, matAcc);
      vFin.position.set(0, 0.88, -6.15); exteriorGroup.add(vFin);
      const rud = addFinTrailingRudder(0, 0.88, -6.15, 2.85, 1.15, 3.35, 1.45, 0.56, 0.14, matBody);
      rudders.push(rud);
      addOleoGear( 0.0, -0.22,  5.25, 1.65, 0.32, false, "nose");
      addOleoGear( 2.1, -0.20, -0.65, 1.68, 0.42, false, "left");
      addOleoGear(-2.1, -0.20, -0.65, 1.68, 0.42, false, "right");
      addNavLights(7.25, 0.62, -1.65, -7.85, 4.15, 8.65, 0.18);
      addInternalXrayModules({ engType: "turbofan", twinEng: true, engX: 1.12, engR: 0.38, engLen: 4.8, engY: 0.34, engZ: -1.55, fuelW: 1.32, fuelH: 0.52, fuelL: 3.9, fuelY: 0.46, fuelZ: 0.25, wingFuelSpan: 3.2, wing: { x0: 0.92, y: 0.94, z: 0.55, rootChord: 3.25, tipChord: 1.15, span: 6.25, sweep: 1.75, dihedral: -0.045 }, tailFin: { twin: false, x: 0, y: 0.88, z: -6.15, h: 3.35, sweep: 1.45 }, sensorType: "laser", radarZ: 7.35, radarY: 0.24, cannon: { x: 0.26, y: -0.04, z: 4.85, len: 1.65, twin: true }, noseZ: 7.4, tailZ: -7.1, bulkW: 0.78, bulkH: 0.70, bulkY: 0.48 });

    // 5. IRL F-15E "STRIKE EAGLE"
    } else if (planeId === "f15e") {
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 10.95, 0.30, 0.04, 0.05, 0.05, 0.25],
        [  8.40, 0.36, 0.68, 0.52, 0.50, 0.25],
        [  6.10, 0.46, 0.96, 0.68, 0.62, 0.35],
        [  3.20, 0.46, 1.68, 0.78, 0.66, 0.55],
        [ -1.60, 0.46, 1.72, 0.76, 0.64, 0.55],
        [ -6.80, 0.44, 1.48, 0.62, 0.54, 0.50],
        [ -7.70, 0.42, 1.24, 0.52, 0.46, 0.45]
      ], 24, matBody, { zF: 6.85, zR: 2.85, yFloor: 0.44, halfW: 0.66 }));
      const noseSpike = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.95, 6), matChrome);
      noseSpike.rotation.x = Math.PI * 0.5; noseSpike.position.set(0, 0.30, 11.42); exteriorGroup.add(noseSpike);
      exteriorGroup.add(this._makeSculptedCanopy(7.15, 2.55, 0.96, 0.68, 0.74, matGlass, matAcc, 2));
      addDetailedCockpit(5.35, 0.84, true, "tandem");
      addDorsalAirbrake(0, 1.22, -1.6, 1.12, 2.45);
      for (const s of [-1, 1]) {
        const intake = this._makeLoftedFuselage([
          [ 4.45, 0.34, 0.52, 0.46, 0.44, 0.85],
          [ 1.20, 0.38, 0.58, 0.50, 0.46, 0.70],
          [-6.80, 0.38, 0.52, 0.48, 0.46, 0.35]
        ], 16, matBodyAlt);
        intake.position.x = s * 1.18; exteriorGroup.add(intake);
        const w = this._makeExtrudedWing(4.65, 1.35, 5.25, 2.55, 0.18, matBody);
        w.scale.x = s; w.position.set(s * 1.55, 0.54, 0.25); exteriorGroup.add(w);
        const ail = addWingTrailingSurface(s * 1.55, 0.63, 0.25, s, 4.65, 1.35, 5.25, 2.55, 0.48, 0.92, 0.46, 0.09, matAcc);
        ailerons.push({ mesh: ail, side: s });
        const vFin = this._makeExtrudedTailFin(2.55, 0.98, 3.25, 1.25, 0.16, matBody);
        vFin.position.set(s * 1.48, 0.88, -6.35); exteriorGroup.add(vFin);
        const rud = addFinTrailingRudder(s * 1.48, 0.88, -6.35, 2.55, 0.98, 3.25, 1.25, 0.54, 0.12, matAcc);
        rudders.push(rud);
        const hSt = this._makeExtrudedWing(2.15, 0.85, 2.75, 1.15, 0.13, matBodyAlt);
        hSt.scale.x = s; hSt.position.set(s * 1.48, 0.44, -6.45); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(s * 1.48, 0.50, -6.45, s, 2.15, 0.85, 2.75, 1.15, 0.12, 0.92, 0.42, 0.08, matAcc);
        elevators.push({ mesh: elev, isCanard: false });
        addUnderwingMissile(s * 4.45, 0.18, -1.05, "aam");
        addUnderwingMissile(s * 3.15, 0.16, -0.45, "agm");
        addJetNozzle(s * 0.88, 0.40, -7.65, 0.48, 3.9, 0xff7b1a, 0x93c5fd);
      }
      addOleoGear( 0.0, -0.22,  6.45, 1.72, 0.34, false, "nose");
      addOleoGear( 2.2, -0.20, -1.10, 1.74, 0.42, false, "left");
      addOleoGear(-2.2, -0.20, -1.10, 1.74, 0.42, false, "right");
      addNavLights(6.85, 0.58, -2.35, -7.95, 4.15, 11.0, 0.25);
      addInternalXrayModules({ engType: "afterburner", twinEng: true, engX: 0.88, engR: 0.44, engLen: 6.1, engY: 0.40, engZ: -3.55, fuelW: 1.95, fuelH: 0.48, fuelL: 5.2, fuelY: 0.46, fuelZ: 0.25, wingFuelSpan: 3.4, wing: { x0: 1.55, y: 0.62, z: 0.25, rootChord: 4.65, tipChord: 1.35, span: 5.25, sweep: 2.55 }, tailFin: { twin: true, x: 1.48, y: 0.88, z: -6.35, h: 3.25, sweep: 1.25 }, sensorType: "cft_custom", radarZ: 9.2, radarY: 0.34, cannon: { x: -1.18, y: 0.46, z: 2.35, len: 1.85, twin: false }, noseZ: 9.4, tailZ: -7.3, bulkW: 1.42, bulkH: 0.62, bulkY: 0.46 });

    // 6. IRL SU-34 "FULLBACK"
    } else if (planeId === "su34") {
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 12.25, 0.38, 0.08, 0.05, 0.05, 0.95],
        [ 10.45, 0.40, 0.96, 0.34, 0.28, 0.92],
        [  8.40, 0.48, 1.28, 0.64, 0.52, 0.82],
        [  5.80, 0.56, 1.48, 0.98, 0.66, 0.65],
        [  2.40, 0.54, 1.88, 0.92, 0.72, 0.55],
        [ -2.20, 0.50, 1.92, 0.82, 0.70, 0.50],
        [ -6.80, 0.46, 1.56, 0.64, 0.56, 0.45],
        [ -8.20, 0.48, 0.54, 0.46, 0.42, 0.25],
        [-11.85, 0.52, 0.36, 0.34, 0.34, 0.15],
        [-12.60, 0.52, 0.10, 0.12, 0.12, 0.10]
      ], 26, matBody, { zF: 7.95, zR: 4.55, yFloor: 0.48, halfW: 0.96 }));
      exteriorGroup.add(this._makeSculptedCanopy(8.25, 4.15, 1.18, 1.02, 0.72, matGlass, matAcc, 2));
      addDetailedCockpit(6.45, 0.94, true, "side");
      addDorsalAirbrake(0, 1.38, 0.6, 1.28, 2.35);
      for (const s of [-1, 1]) {
        const nac = this._makeLoftedFuselage([
          [ 2.90, -0.04, 0.50, 0.42, 0.42, 0.70],
          [-1.50,  0.04, 0.58, 0.52, 0.48, 0.40],
          [-7.80,  0.22, 0.52, 0.50, 0.48, 0.15]
        ], 16, matBodyAlt);
        nac.position.x = s * 1.24; nac.userData.thermalHot = true; exteriorGroup.add(nac);
        const canard = this._makeExtrudedWing(1.45, 0.48, 2.15, 0.65, 0.12, matBodyAlt);
        canard.scale.x = s; canard.position.set(s * 1.48, 0.58, 4.85); exteriorGroup.add(canard);
        elevators.push({ mesh: canard, isCanard: true });
        const w = this._makeExtrudedWing(4.95, 1.32, 5.75, 2.95, 0.20, matBody);
        w.scale.x = s; w.position.set(s * 1.72, 0.52, 0.55); exteriorGroup.add(w);
        const ecmPod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.85, 8), matAcc);
        ecmPod.rotation.x = Math.PI * 0.5; ecmPod.position.set(s * 7.45, 0.52, -2.55); exteriorGroup.add(ecmPod);
        const ail = addWingTrailingSurface(s * 1.72, 0.62, 0.55, s, 4.95, 1.32, 5.75, 2.95, 0.48, 0.92, 0.46, 0.09, matAcc);
        ailerons.push({ mesh: ail, side: s });
        const vFin = this._makeExtrudedTailFin(2.85, 1.05, 3.45, 1.45, 0.18, matBody);
        vFin.position.set(s * 1.65, 0.85, -6.75); exteriorGroup.add(vFin);
        const rud = addFinTrailingRudder(s * 1.65, 0.85, -6.75, 2.85, 1.05, 3.45, 1.45, 0.54, 0.13, matAcc);
        rudders.push(rud);
        const hSt = this._makeExtrudedWing(2.25, 0.88, 2.95, 1.25, 0.14, matBodyAlt);
        hSt.scale.x = s; hSt.position.set(s * 1.65, 0.42, -6.95); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(s * 1.65, 0.48, -6.95, s, 2.25, 0.88, 2.95, 1.25, 0.10, 0.92, 0.42, 0.09, matAcc);
        elevators.push({ mesh: elev, isCanard: false });
        addUnderwingMissile(s * 5.25, 0.14, -1.45, "aam");
        addUnderwingMissile(s * 3.75, 0.12, -0.75, "agm");
        addUnderwingMissile(s * 2.55, 0.10, -0.15, "agm");
        addJetNozzle(s * 1.24, 0.22, -8.15, 0.52, 4.2, 0xff7b1a, 0x93c5fd);
      }
      addOleoGear( 0.0, -0.26,  7.45, 1.82, 0.36, true, "nose");
      addOleoGear( 2.4, -0.24, -1.25, 1.84, 0.44, true, "left");
      addOleoGear(-2.4, -0.24, -1.25, 1.84, 0.44, true, "right");
      addNavLights(7.45, 0.56, -2.55, -12.6, 0.65, 12.25, 0.38);
      addInternalXrayModules({ engType: "afterburner", twinEng: true, engX: 1.24, engR: 0.46, engLen: 6.6, engY: 0.16, engZ: -3.5, fuelW: 2.15, fuelH: 0.56, fuelL: 6.0, fuelY: 0.54, fuelZ: 0.2, wingFuelSpan: 3.8, wing: { x0: 1.72, y: 0.60, z: 0.55, rootChord: 4.95, tipChord: 1.32, span: 5.75, sweep: 2.95 }, tailFin: { twin: true, x: 1.65, y: 0.85, z: -6.75, h: 3.45, sweep: 1.45 }, sensorType: "su34_custom", radarZ: 10.6, radarY: 0.42, cannon: { x: -1.16, y: 0.46, z: 4.45, len: 1.75, twin: false }, noseZ: 10.8, tailZ: -11.4, bulkW: 1.58, bulkH: 0.68, bulkY: 0.52 });

    // 7. EINHEIT-SKY "FALKE-140" STEALTH VTOL STRIKE FIGHTER
    } else if (planeId === "falke140") {
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 11.20, 0.38, 0.04, 0.04, 0.04, 0.95],
        [  8.60, 0.42, 0.78, 0.44, 0.36, 0.90],
        [  5.80, 0.48, 1.28, 0.64, 0.52, 0.85],
        [  2.40, 0.46, 1.72, 0.74, 0.58, 0.82],
        [ -2.20, 0.44, 1.76, 0.70, 0.56, 0.80],
        [ -6.65, 0.40, 1.46, 0.54, 0.46, 0.78]
      ], 24, matBody, { zF: 6.05, zR: 2.65, yFloor: 0.46, halfW: 0.62 }));
      const noseTip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.045, 0.90, 6), matChrome);
      noseTip.rotation.x = Math.PI * 0.5; noseTip.position.set(0, 0.38, 11.65); exteriorGroup.add(noseTip);
      exteriorGroup.add(this._makeSculptedCanopy(6.35, 2.35, 0.98, 0.64, 0.64, matGlass, matAcc, 2));
      addDetailedCockpit(4.25, 0.88, true, "single");
      const fanBay = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.25, 16), matDark);
      fanBay.position.set(0, 1.06, 1.05); exteriorGroup.add(fanBay);
      const fanDoor = new THREE.Group();
      fanDoor.position.set(0, 1.16, 2.05);
      const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.10, 2.05), matBodyAlt);
      doorMesh.position.z = -1.02; fanDoor.add(doorMesh);
      exteriorGroup.add(fanDoor); vtolDoors.push(fanDoor);
      addDorsalAirbrake(0, 1.16, -2.6, 1.25, 2.4);
      const matCyan = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
      for (const s of [-1, 1]) {
        const gStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 10.6), matCyan);
        gStrip.position.set(s * 1.56, 0.62, -0.5); exteriorGroup.add(gStrip);
        const dsi = this._makeLoftedFuselage([
          [ 4.10, 0.36, 0.42, 0.44, 0.38, 0.90],
          [ 1.40, 0.38, 0.48, 0.48, 0.42, 0.85],
          [-2.20, 0.38, 0.38, 0.42, 0.36, 0.80]
        ], 14, matBodyAlt);
        dsi.position.x = s * 1.58; exteriorGroup.add(dsi);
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
        const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.44, 1.25, 12), matTi);
        noz.rotation.x = Math.PI * 0.5; noz.userData.thermalHot = true; nozPiv.add(noz);
        const coneOut = new THREE.Mesh(new THREE.ConeGeometry(0.48, 4.1, 10), new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
        coneOut.rotation.x = -Math.PI * 0.5; coneOut.position.set(0, 0, -2.25); coneOut.userData.isAfterburner = true; nozPiv.add(coneOut);
        const coneIn = new THREE.Mesh(new THREE.ConeGeometry(0.24, 2.6, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
        coneIn.rotation.x = -Math.PI * 0.5; coneIn.position.set(0, 0, -1.55); coneIn.userData.isAfterburner = true; nozPiv.add(coneIn);
        exteriorGroup.add(nozPiv); vtolNozzles.push(nozPiv); afterburners.push(coneOut, coneIn);
      }
      addOleoGear( 0.0, -0.24,  5.8, 1.68, 0.34, false, "nose");
      addOleoGear( 2.2, -0.22, -1.2, 1.70, 0.42, false, "left");
      addOleoGear(-2.2, -0.22, -1.2, 1.70, 0.42, false, "right");
      addNavLights(6.95, 0.52, -2.85, -7.55, 3.35, 11.4, 0.1);
      addInternalXrayModules({ engType: "vtol", twinEng: true, engX: 0.86, engR: 0.44, engLen: 5.6, engY: 0.36, engZ: -3.15, fuelW: 1.92, fuelH: 0.48, fuelL: 4.4, fuelY: 0.38, fuelZ: -0.8, wingFuelSpan: 3.5, wing: { x0: 1.45, y: 0.52, z: 0.35, rootChord: 5.2, tipChord: 1.35, span: 5.45, sweep: 3.25 }, tailFin: { twin: true, x: 1.35, y: 0.85, z: -5.45, h: 3.15, sweep: 1.55, cant: 0.40 }, sensorType: "aesa", radarZ: 9.2, radarY: 0.40, cannon: { x: -0.82, y: 0.24, z: 3.35, len: 1.75, twin: false }, noseZ: 9.6, tailZ: -6.4, bulkW: 1.46, bulkH: 0.56, bulkY: 0.45 });

    // 8. DEV-EXCLUSIVE: MEHRZWECKBOMBER F-205 E "EDELKLINGE"
    } else if (planeId === "f205e") {
      const matStealth   = new THREE.MeshStandardMaterial({ color: 0x191d24, roughness: 0.56, metalness: 0.42 });
      const matStealthDk = new THREE.MeshStandardMaterial({ color: 0x101318, roughness: 0.62, metalness: 0.52 });
      const matOrangeRim = new THREE.MeshBasicMaterial({ color: 0xff621a });
      const matTailTex   = new THREE.MeshStandardMaterial({
        map: this._getEdelklingeTailTex(), transparent: true, alphaTest: 0.05,
        roughness: 0.44, metalness: 0.35, polygonOffset: true, polygonOffsetFactor: -2
      });

      exteriorGroup.add(this._makeLoftedFuselage([
        [ 13.40, 0.24, 0.03, 0.03, 0.03, 1.00],
        [ 11.10, 0.30, 0.68, 0.34, 0.28, 0.96],
        [  8.60, 0.40, 1.24, 0.56, 0.44, 0.94],
        [  5.40, 0.48, 2.05, 0.74, 0.56, 0.90],
        [  1.20, 0.48, 2.48, 0.84, 0.60, 0.88],
        [ -3.80, 0.46, 2.38, 0.82, 0.56, 0.86],
        [ -8.20, 0.42, 1.98, 0.66, 0.46, 0.82],
        [ -9.40, 0.40, 1.56, 0.48, 0.38, 0.80]
      ], 26, matStealth, { zF: 8.15, zR: 4.25, yFloor: 0.46, halfW: 0.68 }));

      exteriorGroup.add(this._makeSculptedCanopy(8.45, 3.85, 0.92, 0.72, 0.78, matGlass, matOrangeRim, 2));
      addDetailedCockpit(6.25, 0.88, true, "single");

      exteriorGroup.add(this._makeLoftedFuselage([
        [ 4.10, 1.18, 0.34, 0.36, 0.16, 0.95],
        [-0.80, 1.30, 0.42, 0.48, 0.18, 0.98],
        [-6.60, 1.14, 0.32, 0.36, 0.16, 0.95],
        [-9.20, 0.82, 0.14, 0.16, 0.12, 0.90]
      ], 14, matStealthDk));
      addDorsalAirbrake(0, 1.58, -1.8, 1.15, 2.45);

      const fanDoor = new THREE.Group();
      fanDoor.position.set(0, 1.32, 2.55);
      const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 1.95), matStealthDk);
      doorMesh.position.z = -0.98; fanDoor.add(doorMesh);
      exteriorGroup.add(fanDoor); vtolDoors.push(fanDoor);

      for (const s of [-1, 1]) {
        const intake = this._makeLoftedFuselage([
          [ 5.65, 0.34, 0.56, 0.46, 0.44, 0.95],
          [ 2.60, 0.46, 0.64, 0.54, 0.46, 0.90],
          [-2.00, 0.52, 0.62, 0.56, 0.44, 0.85]
        ], 16, matStealthDk);
        intake.position.x = s * 1.56; exteriorGroup.add(intake);
        const intakeLip = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.78, 0.12), matDark);
        intakeLip.position.set(s * 1.56, 0.34, 5.66); intakeLip.rotation.y = s * 0.28; exteriorGroup.add(intakeLip);

        const hump = this._makeLoftedFuselage([
          [ 2.80, 0.98, 0.56, 0.44, 0.25, 0.55],
          [-1.80, 1.06, 0.74, 0.62, 0.30, 0.45],
          [-6.80, 0.96, 0.72, 0.58, 0.32, 0.40],
          [-9.35, 0.68, 0.58, 0.52, 0.42, 0.30]
        ], 18, matStealth);
        hump.position.x = s * 1.18; hump.userData.thermalHot = true; exteriorGroup.add(hump);

        const w = this._makeExtrudedWing(5.65, 1.38, 6.25, 3.35, 0.20, matStealth);
        w.scale.x = s; w.position.set(s * 1.95, 0.46, 0.85); exteriorGroup.add(w);
        const ail = addWingTrailingSurface(s * 1.95, 0.56, 0.85, s, 5.65, 1.38, 6.25, 3.35, 0.44, 0.92, 0.52, 0.09, matStealthDk);
        ailerons.push({ mesh: ail, side: s });

        const tipPod = this._makeLoftedFuselage([
          [-0.85, 0.48, 0.04, 0.05, 0.05, 0.95],
          [-2.35, 0.48, 0.22, 0.20, 0.16, 0.95],
          [-4.20, 0.48, 0.18, 0.16, 0.14, 0.95],
          [-5.15, 0.48, 0.04, 0.04, 0.04, 0.95]
        ], 12, matStealthDk);
        tipPod.position.x = s * 8.22; exteriorGroup.add(tipPod);
        const tipBlade = this._makeExtrudedTailFin(1.85, 0.45, 0.75, 0.85, 0.06, matStealthDk);
        tipBlade.position.set(s * 8.22, 0.56, -2.95); tipBlade.rotation.z = -s * 0.52; exteriorGroup.add(tipBlade);

        for (const [px, pz, scaleP] of [[3.35, 0.25, 1.05], [5.05, -0.55, 0.92]]) {
          const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 1.55), matStealthDk);
          pylon.position.set(s * px, 0.22, pz); exteriorGroup.add(pylon);
          const strikePod = this._makeLoftedFuselage([
            [pz + 2.45 * scaleP, -0.18, 0.03, 0.03, 0.03, 0.7],
            [pz + 0.95 * scaleP, -0.18, 0.34 * scaleP, 0.34 * scaleP, 0.34 * scaleP, 0.4],
            [pz - 1.55 * scaleP, -0.18, 0.32 * scaleP, 0.32 * scaleP, 0.32 * scaleP, 0.4],
            [pz - 2.65 * scaleP, -0.18, 0.06, 0.06, 0.06, 0.7]
          ], 14, matStealthDk);
          strikePod.position.x = s * px; exteriorGroup.add(strikePod);
        }

        const vFin = this._makeExtrudedTailFin(3.15, 1.15, 4.15, 1.95, 0.16, matStealth);
        vFin.position.set(s * 1.92, 0.92, -6.35); vFin.rotation.z = -s * 0.36; exteriorGroup.add(vFin);
        // v21.2 Parent Edelklinge sword insignia directly onto both faces of vFin so it sits 100% flush with the canted V-tail!
        const decOut = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 2.05), matTailTex);
        decOut.position.set(s * 0.132, 1.85, -0.46);
        decOut.rotation.y = s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        vFin.add(decOut);
        const decIn = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 2.05), matTailTex);
        decIn.position.set(-s * 0.132, 1.85, -0.46);
        decIn.rotation.y = s > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        vFin.add(decIn);
        const rud = addFinTrailingRudder(s * 1.92, 0.92, -6.35, 3.15, 1.15, 4.15, 1.95, 0.55, 0.13, matStealthDk, -s * 0.36);
        rudders.push(rud);

        const hSt = this._makeExtrudedWing(2.45, 0.92, 3.35, 1.45, 0.14, matStealth);
        hSt.scale.x = s; hSt.position.set(s * 1.85, 0.44, -7.25); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(s * 1.85, 0.50, -7.25, s, 2.45, 0.92, 3.35, 1.45, 0.12, 0.92, 0.44, 0.08, matStealthDk);
        elevators.push({ mesh: elev, isCanard: false });

        const nozPiv = new THREE.Group();
        nozPiv.position.set(s * 1.18, 0.68, -9.45);
        const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.52, 1.55, 14), matTi);
        noz.rotation.x = Math.PI * 0.5; noz.userData.thermalHot = true; nozPiv.add(noz);
        const petalRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.08, 8, 16), matOrangeRim);
        petalRing.position.z = -0.68; nozPiv.add(petalRing);
        const coneOut = new THREE.Mesh(new THREE.ConeGeometry(0.58, 5.4, 12), new THREE.MeshBasicMaterial({ color: 0xff5a14, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
        coneOut.rotation.x = -Math.PI * 0.5; coneOut.position.set(0, 0, -2.95); coneOut.userData.isAfterburner = true; nozPiv.add(coneOut);
        const coneIn = new THREE.Mesh(new THREE.ConeGeometry(0.28, 3.4, 10), new THREE.MeshBasicMaterial({ color: 0xffe082, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
        coneIn.rotation.x = -Math.PI * 0.5; coneIn.position.set(0, 0, -2.05); coneIn.userData.isAfterburner = true; nozPiv.add(coneIn);
        exteriorGroup.add(nozPiv); vtolNozzles.push(nozPiv); afterburners.push(coneOut, coneIn);
      }

      addOleoGear( 0.0, -0.22,  7.45, 1.72, 0.36, true, "nose");
      addOleoGear( 2.6, -0.20, -1.55, 1.74, 0.44, true, "left");
      addOleoGear(-2.6, -0.20, -1.55, 1.74, 0.44, true, "right");
      addNavLights(8.25, 0.50, -3.15, -9.65, 4.95, 13.4, 0.24);
      addInternalXrayModules({ engType: "vtol", twinEng: true, engX: 1.18, engR: 0.54, engLen: 7.4, engY: 0.68, engZ: -4.2, fuelW: 2.45, fuelH: 0.54, fuelL: 5.8, fuelY: 0.44, fuelZ: -0.2, wingFuelSpan: 4.2, wing: { x0: 1.95, y: 0.54, z: 0.85, rootChord: 5.65, tipChord: 1.38, span: 6.25, sweep: 3.35 }, tailFin: { twin: true, x: 1.92, y: 0.92, z: -6.35, h: 4.15, sweep: 1.95, cant: 0.36 }, sensorType: "aesa", radarZ: 11.2, radarY: 0.30, cannon: { x: -0.96, y: 0.26, z: 4.55, len: 1.95, twin: false }, noseZ: 11.6, tailZ: -8.9, bulkW: 1.95, bulkH: 0.64, bulkY: 0.48 });
    }

    // v21.2 COLLECT ALL WING-MOUNTED PARTS (wings, ailerons, pylons, missiles, pods, fuel tanks, struts, floats, wingtip nav lights!)
    // AND TAIL FIN/RUDDER PARTS so losing a wing or tail leaves ZERO floating stores/tips/lights!
    const wingMeshesL = [...xrayWingL], wingMeshesR = [...xrayWingR], tailMeshes = [...xrayTail];
    const seenWing = new Set();
    let wingRootX = 1.65, wingAvgY = 0.4, wingAvgZ = 0.2;
    let wingCount = 0;
    exteriorGroup.updateMatrixWorld(true);
    const tmpBox = new THREE.Box3();
    const tmpCtr = new THREE.Vector3();
    const excludeSet = new Set([gearGroup, ...vtolNozzles, ...vtolDoors]);

    // Pass 1: Explicit main wings & ailerons
    exteriorGroup.traverse((o) => {
      if (o.isMesh && o.userData && o.userData.isExtrudedWing && o.position.z > -4.0 && o.position.z < 4.0) {
        if (o.scale.x > 0) { wingMeshesL.push(o); seenWing.add(o); }
        else if (o.scale.x < 0) { wingMeshesR.push(o); seenWing.add(o); }
        wingRootX = Math.min(wingRootX, Math.max(0.85, Math.abs(o.position.x)));
        wingAvgY = (wingAvgY * wingCount + o.position.y) / (wingCount + 1);
        wingAvgZ = (wingAvgZ * wingCount + o.position.z) / (wingCount + 1);
        wingCount++;
      }
      if (o.isMesh && o.userData && o.userData.isExtrudedTailFin && o.position.z < -3.5) {
        tailMeshes.push(o);
      }
    });
    for (let k = 0; k < ailerons.length; k++) {
      if (ailerons[k].side > 0) { wingMeshesL.push(ailerons[k].mesh); seenWing.add(ailerons[k].mesh); }
      else if (ailerons[k].side < 0) { wingMeshesR.push(ailerons[k].mesh); seenWing.add(ailerons[k].mesh); }
    }
    for (let k = 0; k < rudders.length; k++) tailMeshes.push(rudders[k]);
    if (navLightsGroup.userData.wingLightL) wingMeshesL.push(navLightsGroup.userData.wingLightL);
    if (navLightsGroup.userData.wingLightR) wingMeshesR.push(navLightsGroup.userData.wingLightR);

    // Pass 2: Catch EVERY pylon, missile, strike pod, wingtip pod/blade, drop fuel tank, roundel, biplane strut, & float mounted on either wing!
    const attachMinX = Math.max(1.88, wingRootX + 0.35);
    for (let ci = 0; ci < exteriorGroup.children.length; ci++) {
      const ch = exteriorGroup.children[ci];
      if (!ch || seenWing.has(ch) || excludeSet.has(ch) || tailMeshes.includes(ch)) continue;
      if (ch.userData && ch.userData.thermalHot) continue; // Keep fuselage engine nacelles/humps attached!
      tmpBox.setFromObject(ch);
      if (tmpBox.isEmpty()) continue;
      tmpBox.getCenter(tmpCtr);
      // Must be strictly out on the left or right wing (not fuselage, not rear tail/stabilizer!)
      if (tmpCtr.z > -5.4 && tmpCtr.z < 4.5 && Math.abs(tmpCtr.x) >= attachMinX) {
        if (tmpCtr.x > 0) { wingMeshesL.push(ch); seenWing.add(ch); }
        else { wingMeshesR.push(ch); seenWing.add(ch); }
      }
    }

    // v21.2 EXTERIOR VISIBLE DAMAGE DECALS (Scorch marks, bullet scars, dented metal plates & jagged torn wing/tail stubs!)
    const dmgScorchMat = new THREE.MeshStandardMaterial({
      map: this._getDamageScorchTex(), transparent: true, alphaTest: 0.04,
      roughness: 0.92, metalness: 0.25, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false
    });
    const matCharJagged = new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.92, metalness: 0.45 });
    const matTornSpar   = new THREE.MeshStandardMaterial({ color: 0x7a8590, roughness: 0.55, metalness: 0.80 });
    const buildJaggedStub = (sideSign) => {
      const g = new THREE.Group();
      g.position.set(sideSign * (wingRootX + 0.25), wingAvgY, wingAvgZ);
      // Twisted blackened wing-root rib + snapped main spar + jagged torn skin shards
      const rootCap = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.26, 2.35), matCharJagged);
      g.add(rootCap);
      const spar1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.10, 0.16), matTornSpar);
      spar1.position.set(sideSign * 0.42, 0.02, 0.35); spar1.rotation.set(0.18, sideSign * 0.22, -sideSign * 0.28);
      g.add(spar1);
      const spar2 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.08, 0.14), matTornSpar);
      spar2.position.set(sideSign * 0.32, -0.05, -0.45); spar2.rotation.set(-0.24, -sideSign * 0.16, sideSign * 0.22);
      g.add(spar2);
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 4), matCharJagged);
      shard.rotation.z = -sideSign * Math.PI * 0.46; shard.position.set(sideSign * 0.38, 0.06, -0.05);
      g.add(shard);
      const burn = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.1), dmgScorchMat);
      burn.rotation.x = -Math.PI * 0.5; burn.position.set(-sideSign * 0.15, 0.22, 0);
      g.add(burn);
      g.visible = false;
      exteriorGroup.add(g);
      return g;
    };
    const buildFlushDecal = (x, y, z, w, h, rx, ry, rz) => {
      const g = new THREE.Group();
      const dec = new THREE.Mesh(new THREE.PlaneGeometry(w, h), dmgScorchMat);
      dec.rotation.set(rx, ry, rz);
      g.add(dec);
      g.position.set(x, y, z);
      g.visible = false;
      exteriorGroup.add(g);
      return g;
    };

    // v21.2 GEOMETRY-FITTED WING DAMAGE DECALS: Sample actual wing mesh vertices at 32%-58% span so decals sit
    // dead-center INSIDE the swept/delta/straight wing skin — NEVER hanging off leading or trailing edges!
    const buildWingFittedDecal = (wingMesh, sideSign) => {
      const g = new THREE.Group();
      if (wingMesh && wingMesh.geometry && wingMesh.geometry.attributes && wingMesh.geometry.attributes.position) {
        wingMesh.updateMatrixWorld(true);
        const pa = wingMesh.geometry.attributes.position;
        const vTmp = new THREE.Vector3();
        let minAbsX = Infinity, maxAbsX = -Infinity;
        for (let vi = 0; vi < pa.count; vi++) {
          vTmp.fromBufferAttribute(pa, vi).applyMatrix4(wingMesh.matrix);
          const ax = Math.abs(vTmp.x);
          if (ax < minAbsX) minAbsX = ax;
          if (ax > maxAbsX) maxAbsX = ax;
        }
        const spanW = Math.max(1.0, maxAbsX - minAbsX);
        const bandLo = minAbsX + spanW * 0.24;
        const bandHi = minAbsX + spanW * 0.56;
        let zMin = Infinity, zMax = -Infinity, yMax = -Infinity, yMin = Infinity, xSum = 0, xCnt = 0;
        for (let vi = 0; vi < pa.count; vi++) {
          vTmp.fromBufferAttribute(pa, vi).applyMatrix4(wingMesh.matrix);
          const ax = Math.abs(vTmp.x);
          if (ax >= bandLo && ax <= bandHi) {
            if (vTmp.z < zMin) zMin = vTmp.z;
            if (vTmp.z > zMax) zMax = vTmp.z;
            if (vTmp.y > yMax) yMax = vTmp.y;
            if (vTmp.y < yMin) yMin = vTmp.y;
            xSum += vTmp.x; xCnt++;
          }
        }
        if (xCnt > 0 && isFinite(zMin) && isFinite(zMax)) {
          const cxW = xSum / xCnt;
          const czW = (zMin + zMax) * 0.5;
          const chord = Math.max(0.6, zMax - zMin);
          const dw = Math.min(spanW * 0.30, chord * 0.72);
          const dh = Math.min(chord * 0.56, 2.2);
          const topDec = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), dmgScorchMat);
          topDec.rotation.x = -Math.PI * 0.5;
          topDec.position.set(cxW, yMax + 0.025, czW);
          g.add(topDec);
          const botDec = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), dmgScorchMat);
          botDec.rotation.x = Math.PI * 0.5;
          botDec.position.set(cxW, yMin - 0.025, czW);
          g.add(botDec);
        }
      }
      g.visible = false;
      exteriorGroup.add(g);
      return g;
    };

    // Sample actual central fuselage surface height along Z so fuselage/engine/tail scorch marks sit 100% flush!
    const mainFuseMesh = exteriorGroup.children.find((ch) => ch && ch.isMesh && ch.geometry && ch.geometry.attributes && ch.geometry.attributes.position && !ch.userData.isExtrudedWing);
    const sampleFuseSurface = (zTarget, halfBand = 1.6) => {
      let yTop = wingAvgY + 0.55, xMax = 0.85;
      if (mainFuseMesh) {
        mainFuseMesh.updateMatrixWorld(true);
        const pa = mainFuseMesh.geometry.attributes.position;
        const vTmp = new THREE.Vector3();
        let bestY = -Infinity, bestX = 0;
        for (let vi = 0; vi < pa.count; vi++) {
          vTmp.fromBufferAttribute(pa, vi).applyMatrix4(mainFuseMesh.matrix);
          if (Math.abs(vTmp.z - zTarget) <= halfBand) {
            if (Math.abs(vTmp.x) < 0.75 && vTmp.y > bestY) bestY = vTmp.y;
            if (Math.abs(vTmp.x) > bestX) bestX = Math.abs(vTmp.x);
          }
        }
        if (isFinite(bestY)) yTop = bestY + 0.03;
        if (bestX > 0.25) xMax = bestX;
      }
      return { yTop, xMax };
    };

    const halfLn = Math.max(4.5, (sp.length || 14) * 0.5);
    const isSingleProp = (planeId === "an2" || planeId === "pelikan");
    const fMid  = sampleFuseSurface(0.0, 1.8);
    const fEng  = sampleFuseSurface(isSingleProp ? halfLn * 0.42 : -halfLn * 0.34, 1.8);
    const fTail = sampleFuseSurface(-halfLn * 0.62, 1.6);
    const engOffX = isSingleProp ? 0.0 : Math.min(0.85, fEng.xMax * 0.45);
    const damageVisuals = {
      wingLStub: buildJaggedStub(1),
      wingRStub: buildJaggedStub(-1),
      wingLDmg:  buildWingFittedDecal(wingMeshesL[0], 1),
      wingRDmg:  buildWingFittedDecal(wingMeshesR[0], -1),
      engLDmg:   buildFlushDecal( engOffX, fEng.yTop, isSingleProp ? halfLn * 0.42 : -halfLn * 0.34, Math.min(1.25, fEng.xMax * 0.85), 1.65, -Math.PI * 0.5, 0, 0),
      engRDmg:   buildFlushDecal(-engOffX, fEng.yTop, -halfLn * 0.34, Math.min(1.25, fEng.xMax * 0.85), 1.65, -Math.PI * 0.5, 0, 0),
      fuseDmg:   buildFlushDecal(0.0, fMid.yTop, 0.0, Math.min(1.35, fMid.xMax * 0.90), 1.85, -Math.PI * 0.5, 0, 0.10),
      tailDmg:   buildFlushDecal(0.0, fTail.yTop, -halfLn * 0.62, Math.min(1.05, fTail.xMax * 0.85), 1.55, -Math.PI * 0.5, 0, 0)
    };

    root.userData = {
      exteriorGroup, internalGroup, props, afterburners, vtolNozzles, vtolDoors,
      ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals,
      xrayRotors, xrayLiftFans, xrayHotCores, gearGroup, navLightsGroup,
      pilotBodyMeshes, cockpitRig, cockpitEye, cockpitTier, moduleXrayMats,
      wingMeshesL, wingMeshesR, tailMeshes, damageVisuals,
      canopyGlassMat: matGlass,
      canopyBaseOpacity: matGlass.opacity,
      gunMuzzles
    };
    return root;
  }

  // v21.2 LIVE 3-TIER 3D COCKPIT INSTRUMENTS, HOTAS ANIMATION, MODULE DAMAGE DIAGRAM & X-RAY HEALTH SYNC!
  _updateCockpitInstruments(p, ud, stepDt, isCockpitView, isOccupied, ctrlRoll, ctrlPitch, ctrlYaw, game) {
    // 1. Hide pilot's own head/torso in 1st-person cockpit view AND whenever plane is parked/unoccupied!
    if (ud.pilotBodyMeshes) {
      const showPilot = !!(isOccupied && !isCockpitView);
      for (let k = 0; k < ud.pilotBodyMeshes.length; k++) {
        if (ud.pilotBodyMeshes[k].visible !== showPilot) ud.pilotBodyMeshes[k].visible = showPilot;
      }
    }
    // 2. Soften canopy glass opacity cleanly from inside cockpit view so sky & clouds stay crystal-clear!
    if (ud.canopyGlassMat) {
      const wantOp = isCockpitView ? 0.14 : (ud.canopyBaseOpacity || 0.56);
      if (Math.abs(ud.canopyGlassMat.opacity - wantOp) > 0.01) {
        ud.canopyGlassMat.opacity = wantOp;
      }
    }

    // 2B. Visually detach Left/Right Wings (including pylons/pods/tanks/lights) & Tail Fins/Rudders + toggle exterior scorch/dent decals!
    const mods = p.modules || null;
    if (mods) {
      const showL = !mods.wingL || mods.wingL.hp > 0;
      const showR = !mods.wingR || mods.wingR.hp > 0;
      const showLOut = showL && (!mods.wingLOut || mods.wingLOut.hp > 0);
      const showROut = showR && (!mods.wingROut || mods.wingROut.hp > 0);
      const showT = !mods.tail  || mods.tail.hp  > 0;
      if (ud.wingMeshesL) {
        for (let k = 0; k < ud.wingMeshesL.length; k++) {
          if (ud.wingMeshesL[k].visible !== showL) ud.wingMeshesL[k].visible = showL;
        }
      }
      if (ud.wingMeshesR) {
        for (let k = 0; k < ud.wingMeshesR.length; k++) {
          if (ud.wingMeshesR[k].visible !== showR) ud.wingMeshesR[k].visible = showR;
        }
      }
      if (ud.wingOutMeshesL) {
        for (let k = 0; k < ud.wingOutMeshesL.length; k++) {
          if (ud.wingOutMeshesL[k].visible !== showLOut) ud.wingOutMeshesL[k].visible = showLOut;
        }
      }
      if (ud.wingOutMeshesR) {
        for (let k = 0; k < ud.wingOutMeshesR.length; k++) {
          if (ud.wingOutMeshesR[k].visible !== showROut) ud.wingOutMeshesR[k].visible = showROut;
        }
      }
      if (ud.tailMeshes) {
        for (let k = 0; k < ud.tailMeshes.length; k++) {
          if (ud.tailMeshes[k].visible !== showT) ud.tailMeshes[k].visible = showT;
        }
      }
      if (ud.damageVisuals) {
        const dv = ud.damageVisuals;
        if (dv.wingLStub) dv.wingLStub.visible = !showL;
        if (dv.wingRStub) dv.wingRStub.visible = !showR;
        if (dv.wingLDmg)  dv.wingLDmg.visible  = showL && !!(mods.wingL && mods.wingL.hp < 72);
        if (dv.wingRDmg)  dv.wingRDmg.visible  = showR && !!(mods.wingR && mods.wingR.hp < 72);
        if (dv.engLDmg)   dv.engLDmg.visible   = !!(mods.engineL && mods.engineL.hp < 72);
        if (dv.engRDmg)   dv.engRDmg.visible   = !!(mods.engineR && mods.engineR.hp < 72);
        if (dv.fuseDmg)   dv.fuseDmg.visible   = !!((mods.fuelTank && mods.fuelTank.hp < 72) || (mods.pilot && mods.pilot.hp < 72));
        if (dv.tailDmg)   dv.tailDmg.visible   = !!(mods.tail && mods.tail.hp < 72);
      }
      // 2C. Live [X] X-Ray Internal Module Health Coloring (Healthy -> Yellow -> Pulsing Red -> Charred Black)
      if (p.xrayOn && ud.moduleXrayMats) {
        const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.014);
        for (const mKey in ud.moduleXrayMats) {
          const mats = ud.moduleXrayMats[mKey];
          const mod = mods[mKey];
          if (!mod || !mats) continue;
          const frac = Math.max(0, Math.min(1, mod.hp / Math.max(1, mod.max || 100)));
          for (let k = 0; k < mats.length; k++) {
            const mt = mats[k];
            if (frac <= 0) {
              mt.color.setHex(0x262626);
              mt.emissive.setHex(0x140606);
              mt.emissiveIntensity = 0.25;
            } else if (frac < 0.35) {
              mt.color.setHex(0xef4444);
              mt.emissive.setHex(0xb91c1c);
              mt.emissiveIntensity = 0.45 + pulse * 0.65;
            } else if (frac < 0.72) {
              mt.color.setHex(0xfacc15);
              mt.emissive.setHex(0x854d0e);
              mt.emissiveIntensity = 0.55;
            } else {
              mt.color.setHex(mt.userData._baseColorHex !== undefined ? mt.userData._baseColorHex : 0x22c55e);
              mt.emissive.setHex(mt.userData._baseEmissiveHex !== undefined ? mt.userData._baseEmissiveHex : 0x111111);
              if (!mt.userData._isHotCore) mt.emissiveIntensity = 0.55;
            }
          }
        }
      }
    }

    const cr = ud.cockpitRig;
    if (!cr) return;
    const tier = cr.tier || "standard";

    // 3. Animate HOTAS Joystick / Yoke (Pitch + Roll), Sliding Engine Throttle + Afterburner Detent, Rudder Pedals & 3D Horizon Bar!
    if (cr.stickPivot) {
      const tgtP = (ctrlPitch || 0) * 0.34;
      const tgtR = (ctrlRoll || 0) * 0.36;
      cr.stickPivot.rotation.x += (tgtP - cr.stickPivot.rotation.x) * Math.min(1, stepDt * 16);
      cr.stickPivot.rotation.z += (tgtR - cr.stickPivot.rotation.z) * Math.min(1, stepDt * 16);
    }
    const thrVal = Math.max(0, Math.min(1, p.throttle || 0));
    const inAfterburner = (thrVal > 0.85 && p.fuel > 0 && p.spec && p.spec.engineType === "afterburner");
    if (cr.throttlePivot) {
      const tgtSlideZ = (cr.throttleBaseZ || 0) - 0.115 + thrVal * 0.235;
      const tgtThrRot = -0.22 + thrVal * 0.52 + (inAfterburner ? 0.08 : 0);
      cr.throttlePivot.position.z += (tgtSlideZ - cr.throttlePivot.position.z) * Math.min(1, stepDt * 14);
      cr.throttlePivot.rotation.x += (tgtThrRot - cr.throttlePivot.rotation.x) * Math.min(1, stepDt * 14);
    }
    if (cr.abDetentMat) {
      cr.abDetentMat.color.setHex(inAfterburner ? 0xff4518 : 0x5c1914);
    }
    if (cr.rudderL && cr.rudderR) {
      const ped = (ctrlYaw || 0) * 0.06;
      cr.rudderL.position.z = (cr._baseRudderZ !== undefined ? cr._baseRudderZ : (cr._baseRudderZ = cr.rudderL.position.z)) + ped;
      cr.rudderR.position.z = cr._baseRudderZ - ped;
    }
    if (cr.horizonBarPivot) {
      const tgtRoll3d = -(p.roll || 0);
      const tgtPitchY = (cr.horizonBaseY || 0) + Math.max(-0.048, Math.min(0.048, (p.pitch || 0) * 0.065));
      cr.horizonBarPivot.rotation.z += (tgtRoll3d - cr.horizonBarPivot.rotation.z) * Math.min(1, stepDt * 16);
      cr.horizonBarPivot.position.y += (tgtPitchY - cr.horizonBarPivot.position.y) * Math.min(1, stepDt * 16);
    }

    // 4. Flashing Master Caution / Stall Warning LED + Fuel / Gear / RWR Annunciators
    const isStall = !p.onGround && !p.vtolMode && (p.speedKmh || 0) < ((p.spec && p.spec.stallKmh) || 70);
    const fuelFrac = (p.fuel !== undefined ? p.fuel : 100) / Math.max(1, p.fuelCapacity || 100);
    const hpFrac = (p.hp !== undefined ? p.hp : 100) / Math.max(1, p.maxHp || 100);
    let anyModCrit = false;
    if (mods) {
      for (const mk in mods) { if (mods[mk].hp < 50) { anyModCrit = true; break; } }
    }
    const blink = (Math.floor(performance.now() * 0.006) % 2) === 0;
    const masterCaution = isStall || fuelFrac < 0.22 || hpFrac < 0.55 || anyModCrit || (this.lockedTargetId && cr.isMilitary);
    if (cr.warnMasterMat) cr.warnMasterMat.color.setHex((masterCaution && blink) ? (isStall || anyModCrit ? 0xff2b44 : 0xffb703) : 0x332005);
    if (cr.warnStallMat)  cr.warnStallMat.color.setHex((isStall && blink) ? 0xff2b44 : 0x2a1014);
    if (cr.warnFuelMat)   cr.warnFuelMat.color.setHex(((fuelFrac < 0.22 || (mods && mods.fuelTank && mods.fuelTank.hp < 65)) && blink) ? 0xffb703 : 0x2a200c);
    if (cr.warnGearMat)   cr.warnGearMat.color.setHex(p.gearDown ? 0x22ff88 : 0x162b22);
    if (cr.warnRwrMat)    cr.warnRwrMat.color.setHex((this.lockedTargetId && cr.isMilitary) ? 0x00f0ff : 0x12222b);

    // 5. Render 3 Tier-Specific Cockpit Displays at ~10 Hz in Cockpit View!
    cr._mfdAccum = (cr._mfdAccum || 0) + stepDt;
    const forceFirstDraw = !cr._mfdDrawnOnce;
    if (!forceFirstDraw && (!isCockpitView || cr._mfdAccum < 0.10)) return;
    cr._mfdAccum = 0;
    cr._mfdDrawnOnce = true;
    if (typeof cr.customUpdate === "function") {
      cr.customUpdate(p, ctrlRoll, ctrlPitch);
      return;
    }

    const accentStr = tier === "primitive" ? "#f5c156" : ((p.id === "f205e") ? "#ff8c2b" : ((p.id === "falke140") ? "#00f0ff" : "#39ff88"));
    const avionicsGlitch = !!(mods && mods.avionics && mods.avionics.hp < 35 && Math.random() < 0.22);
    const hdgDeg = Math.round(((Math.atan2(Math.sin(p.yaw || 0), -Math.cos(p.yaw || 0)) * 180 / Math.PI) + 360) % 360);

    // Helper: draw vintage round steam gauge for Primitive tier
    const drawAnalogGauge = (ctx, gx, gy, gr, label, valTxt, needleAng, redFrac = 0.85) => {
      ctx.fillStyle = "#121512";
      ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#8a7a52"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
      for (let t = 0; t < 12; t++) {
        const a = -Math.PI * 0.75 + (t / 11) * (Math.PI * 1.5);
        ctx.strokeStyle = (t / 11 >= redFrac) ? "#ef4444" : "#d6ccb0";
        ctx.lineWidth = (t % 3 === 0) ? 2.0 : 1.0;
        ctx.beginPath();
        ctx.moveTo(gx + Math.cos(a) * (gr - 7), gy + Math.sin(a) * (gr - 7));
        ctx.lineTo(gx + Math.cos(a) * (gr - 2), gy + Math.sin(a) * (gr - 2));
        ctx.stroke();
      }
      ctx.fillStyle = "#c8bfa2"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
      ctx.fillText(label, gx, gy - gr * 0.32);
      ctx.fillStyle = "#f5d37a"; ctx.font = "bold 10px monospace";
      ctx.fillText(valTxt, gx, gy + gr * 0.56);
      ctx.strokeStyle = "#ff5b3b"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(needleAng) * (gr - 8), gy + Math.sin(needleAng) * (gr - 8)); ctx.stroke();
      ctx.fillStyle = "#d6ccb0"; ctx.beginPath(); ctx.arc(gx, gy, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.textAlign = "left";
    };

    // 5A. LEFT DISPLAY — PRIMITIVE ANALOG STEAM GAUGES | STANDARD NAV/TAC RADAR | MODERN AESA RADAR!
    if (cr.radMfd) {
      const { ctx, cv, tex } = cr.radMfd;
      const W = cv.width, H = cv.height;
      if (tier === "primitive") {
        // 3 Vintage Mechanical Round Gauges (Airspeed, Altimeter, Magnetic Compass!)
        ctx.fillStyle = "#1d221b";
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "#4d5444"; ctx.lineWidth = 3;
        ctx.strokeRect(3, 3, W - 6, H - 6);
        const maxSpd = (p.spec && p.spec.maxKmh) || 260;
        const spdFrac = Math.min(1.05, (p.speedKmh || 0) / Math.max(100, maxSpd));
        drawAnalogGauge(ctx, W * 0.27, H * 0.30, 42, "KM/H", `${Math.round(p.speedKmh || 0)}`, -Math.PI * 0.75 + spdFrac * Math.PI * 1.5, 0.88);
        const altFrac = ((p.agl || 0) % 1000) / 1000;
        drawAnalogGauge(ctx, W * 0.73, H * 0.30, 42, "ALT m", `${Math.round(p.agl || 0)}`, -Math.PI * 0.5 + altFrac * Math.PI * 2, 1.1);
        // Bottom Magnetic Compass
        const compAng = ((hdgDeg - 90) * Math.PI) / 180;
        drawAnalogGauge(ctx, W * 0.50, H * 0.75, 40, "COMP", `${String(hdgDeg).padStart(3, "0")}°`, compAng, 1.1);
      } else {
        // Standard Classic Radar OR Modern AESA Tactical Radar!
        const cx = W * 0.5, cy = H * 0.54, R = W * 0.40;
        ctx.fillStyle = tier === "modern" ? "#030c14" : "#04130b";
        ctx.fillRect(0, 0, W, H);
        if (avionicsGlitch) {
          ctx.fillStyle = "#ef4444"; ctx.font = "bold 14px monospace";
          ctx.fillText("AVIONICS FAULT", 32, H * 0.5);
        } else {
          ctx.strokeStyle = tier === "modern" ? "rgba(0, 240, 255, 0.28)" : "rgba(57, 255, 136, 0.28)";
          ctx.lineWidth = 1.2;
          for (const f of [0.35, 0.70, 1.0]) { ctx.beginPath(); ctx.arc(cx, cy, R * f, 0, Math.PI * 2); ctx.stroke(); }
          ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();
          if (tier === "modern") {
            // AESA 120-degree forward scan cone & azimuth ticks
            ctx.strokeStyle = "rgba(0, 240, 255, 0.22)";
            ctx.beginPath();
            ctx.moveTo(cx, cy); ctx.lineTo(cx - R * 0.86, cy - R * 0.5);
            ctx.moveTo(cx, cy); ctx.lineTo(cx + R * 0.86, cy - R * 0.5);
            ctx.stroke();
          }

          const sw = (performance.now() * (tier === "modern" ? 0.0055 : 0.0040)) % (Math.PI * 2);
          ctx.fillStyle = tier === "modern" ? "rgba(0, 240, 255, 0.16)" : "rgba(57, 255, 136, 0.18)";
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, sw - 0.55, sw); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = accentStr; ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(sw) * R, cy + Math.sin(sw) * R); ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.moveTo(cx, cy - 6); ctx.lineTo(cx - 4.5, cy + 4.5); ctx.lineTo(cx + 4.5, cy + 4.5); ctx.closePath(); ctx.fill();

          const rdrModHp = (mods && mods.cftRadar) ? mods.cftRadar.hp : 100;
          const rdrScale = rdrModHp <= 0 ? 0.25 : (rdrModHp < 40 ? 0.50 : 1.0);
          const rangeM = ((p.spec && p.spec.radarRange) ? p.spec.radarRange : 3600) * rdrScale;
          const headAng = p.yaw || 0;
          const targets = (this.radarTargets && this.radarTargets.length > 0) ? this.radarTargets : [];
          for (let ti = 0; ti < targets.length; ti++) {
            const t = targets[ti];
            const dx = t.gx - p.gx, dz = t.gz - p.gz;
            const dist = Math.hypot(dx, dz);
            if (dist > rangeM) continue;
            const rel = headAng - Math.atan2(dx, dz);
            const rr = (dist / rangeM) * R;
            const bx = cx + Math.sin(rel) * rr;
            const by = cy - Math.cos(rel) * rr;
            ctx.fillStyle = t.kind === "AIR" ? "#38bdf8" : (t.kind === "KAIJU" ? "#ff3b5c" : "#ffd166");
            ctx.fillRect(bx - 3.5, by - 3.5, 7, 7);
            if (this.lockedTargetId === t.id) {
              ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 1.8;
              ctx.strokeRect(bx - 7, by - 7, 14, 14);
            }
          }
          ctx.fillStyle = rdrScale < 1 ? "#facc15" : accentStr;
          ctx.font = "bold 12px monospace";
          const rdrHdr = tier === "modern" ? `AESA ${(rangeM / 1000).toFixed(1)}K` : (cr.isMilitary ? `RADAR ${(rangeM / 1000).toFixed(1)}K` : "NAV SCOPE");
          ctx.fillText(rdrScale < 1 ? `${rdrHdr} [DEG]` : rdrHdr, 8, 16);
          ctx.fillText(`TGT:${targets.length}`, W - 52, 16);
        }
      }
      tex.needsUpdate = true;
    }

    // 5B. CENTER DISPLAY — PRIMITIVE MECHANICAL GYRO | STANDARD/MODERN PFD w/ 3D HORIZON BAR!
    if (cr.attMfd) {
      const { ctx, cv, tex } = cr.attMfd;
      const W = cv.width, H = cv.height, cx = W * 0.5, cy = H * 0.50;
      ctx.save();
      ctx.fillStyle = tier === "primitive" ? "#1c2019" : "#08121c";
      ctx.fillRect(0, 0, W, H);
      if (tier === "primitive") {
        ctx.beginPath(); ctx.arc(cx, cy - 2, 64, 0, Math.PI * 2); ctx.clip();
      } else {
        ctx.beginPath(); ctx.rect(14, 20, W - 28, H - 44); ctx.clip();
      }
      ctx.translate(cx, cy);
      ctx.rotate(-(p.roll || 0));
      const pOff = Math.max(-48, Math.min(48, (p.pitch || 0) * 64));
      ctx.fillStyle = tier === "primitive" ? "#2e5d7a" : "#1d6fa5"; ctx.fillRect(-140, -140 + pOff, 280, 140);
      ctx.fillStyle = tier === "primitive" ? "#4a331d" : "#6e4726"; ctx.fillRect(-140, pOff, 280, 140);
      ctx.strokeStyle = tier === "primitive" ? "#f5d37a" : "#ffffff"; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(-120, pOff); ctx.lineTo(120, pOff); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 1.3;
      for (const dp of [-24, 24]) {
        ctx.beginPath(); ctx.moveTo(-26, pOff + dp); ctx.lineTo(26, pOff + dp); ctx.stroke();
      }
      ctx.restore();

      if (tier === "primitive") {
        ctx.strokeStyle = "#8a7a52"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(cx, cy - 2, 64, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#f5d37a"; ctx.font = "bold 11px monospace";
        ctx.fillText(`THR ${Math.round(thrVal * 100)}%`, 10, 15);
        ctx.fillText(`FUEL ${Math.round(fuelFrac * 100)}%`, W - 68, 15);
        ctx.fillStyle = isStall ? "#ff3b5c" : "#e2d8ba";
        ctx.fillText(isStall ? "!! STALL !!" : `GYRO  ${(p.gLoad || 1).toFixed(1)}G  ${p.gearDown ? "GR:DN" : "GR:UP"}`, 16, H - 7);
      } else {
        ctx.fillStyle = "#061018"; ctx.fillRect(0, 0, W, 20); ctx.fillRect(0, H - 24, W, 24);
        ctx.fillStyle = accentStr; ctx.font = "bold 12px monospace";
        ctx.fillText(`IAS ${Math.round(p.speedKmh || 0)}`, 8, 14);
        ctx.fillText(`ALT ${Math.round(p.agl || 0)}m`, W - 78, 14);
        ctx.fillStyle = isStall ? "#ff3b5c" : "#e6f4ff";
        ctx.fillText(isStall ? "!! STALL WARNING !!" : `HDG ${String(hdgDeg).padStart(3, "0")}°  ${(p.gLoad || 1).toFixed(1)}G`, 18, H - 7);
      }
      tex.needsUpdate = true;
    }

    // 5C. RIGHT DISPLAY — LIVE TOP-DOWN AIRCRAFT MODULE DAMAGE DIAGRAM + THR/FUEL/STORES!
    if (cr.sysMfd) {
      const { ctx, cv, tex } = cr.sysMfd;
      const W = cv.width, H = cv.height;
      ctx.fillStyle = tier === "primitive" ? "#191e17" : (tier === "modern" ? "#040c14" : "#061117");
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = tier === "primitive" ? "rgba(214, 180, 90, 0.55)" : "rgba(0, 240, 255, 0.40)";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(4, 4, W - 8, H - 8);

      const modCol = (k) => {
        if (!mods || !mods[k]) return "#22ff88";
        const h = mods[k].hp;
        if (h <= 0) return "#3a3a3f";
        if (h < 35) return blink ? "#ff2b44" : "#b91c1c";
        if (h < 72) return "#facc15";
        return tier === "primitive" ? "#84cc16" : "#22ff88";
      };
      const modPct = (k) => (mods && mods[k]) ? Math.round(mods[k].hp) : 100;

      // Top Header Bar: Airframe Integrity + Throttle + Fuel
      const thrPct = Math.round(thrVal * 100);
      const fPct = Math.round(fuelFrac * 100);
      ctx.fillStyle = accentStr; ctx.font = "bold 11px monospace";
      ctx.fillText(`DMG SYS ${Math.round(hpFrac * 100)}%`, 9, 16);
      ctx.fillStyle = fPct < 20 ? "#ff3b5c" : "#38bdf8";
      ctx.fillText(`FL:${fPct}%`, W - 58, 16);

      // Center Top-Down Aircraft Silhouette Diagram (Nose UP, Left Wing on Screen Left, Right Wing on Screen Right!)
      const dx = W * 0.50, dy = H * 0.50;
      const isDelta = (p.id === "falke140" || p.id === "f205e");
      const isBiplane = (p.id === "an2");

      // 1. Left Wing (Screen Left) & Right Wing (Screen Right)
      const drawWingShape = (sideSign, mKey) => {
        const hpW = modPct(mKey);
        ctx.fillStyle = modCol(mKey);
        ctx.strokeStyle = hpW <= 0 ? "#ef4444" : "#0b141a";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        if (isDelta) {
          ctx.moveTo(dx + sideSign * 10, dy - 18);
          ctx.lineTo(dx + sideSign * 62, dy + 16);
          ctx.lineTo(dx + sideSign * 56, dy + 24);
          ctx.lineTo(dx + sideSign * 10, dy + 14);
        } else if (isBiplane) {
          ctx.rect(sideSign < 0 ? dx - 68 : dx + 10, dy - 14, 58, 20);
        } else {
          ctx.moveTo(dx + sideSign * 10, dy - 10);
          ctx.lineTo(dx + sideSign * 64, dy + 6);
          ctx.lineTo(dx + sideSign * 60, dy + 17);
          ctx.lineTo(dx + sideSign * 10, dy + 10);
        }
        ctx.closePath();
        if (hpW > 0) ctx.fill();
        ctx.stroke();
        if (hpW <= 0) {
          // Red X for sheared wing!
          const wx = dx + sideSign * 36;
          ctx.strokeStyle = "#ff2b44"; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(wx - 7, dy - 5); ctx.lineTo(wx + 7, dy + 9); ctx.moveTo(wx + 7, dy - 5); ctx.lineTo(wx - 7, dy + 9); ctx.stroke();
        }
      };
      drawWingShape(-1, "wingL");
      drawWingShape(1, "wingR");

      // 2. Tail & Horizontal Stabilizers
      ctx.fillStyle = modCol("tail");
      ctx.beginPath();
      ctx.moveTo(dx - 26, dy + 35); ctx.lineTo(dx + 26, dy + 35);
      ctx.lineTo(dx + 22, dy + 44); ctx.lineTo(dx - 22, dy + 44);
      ctx.closePath(); ctx.fill();

      // 3. Central Fuselage Shell (Outline)
      ctx.fillStyle = "#16242f";
      ctx.strokeStyle = accentStr; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(dx, dy - 52);
      ctx.lineTo(dx + 12, dy - 26);
      ctx.lineTo(dx + 12, dy + 34);
      ctx.lineTo(dx + 5, dy + 46);
      ctx.lineTo(dx - 5, dy + 46);
      ctx.lineTo(dx - 12, dy + 34);
      ctx.lineTo(dx - 12, dy - 26);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // 4. Nose Weapons / Guns Module (Military)
      if (mods && mods.guns) {
        ctx.fillStyle = modCol("guns");
        ctx.fillRect(dx - 5, dy - 44, 10, 12);
      }

      // 5. Pilot Cockpit Module
      ctx.fillStyle = modCol("pilot");
      ctx.beginPath(); ctx.ellipse(dx, dy - 22, 6, 9, 0, 0, Math.PI * 2); ctx.fill();

      // 6. Central Fuel Tank Module
      ctx.fillStyle = modCol("fuelTank");
      ctx.fillRect(dx - 8, dy - 8, 16, 17);

      // 7. Engine(s) Module (Single Nose/Mid OR Twin Nacelles)
      if (p.isTwinEng || (mods && mods.engineR)) {
        ctx.fillStyle = modCol("engineL"); ctx.fillRect(dx - 11, dy + 13, 8, 18);
        ctx.fillStyle = modCol("engineR"); ctx.fillRect(dx + 3,  dy + 13, 8, 18);
      } else {
        ctx.fillStyle = modCol("engineL"); ctx.fillRect(dx - 7, dy - 46, 14, 12);
      }

      // 8. Unique Special Module Diamond Marker!
      const spKey = p.specialModKey;
      if (spKey && mods && mods[spKey]) {
        ctx.fillStyle = modCol(spKey);
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(dx, dy - 2); ctx.lineTo(dx + 6, dy + 4); ctx.lineTo(dx, dy + 10); ctx.lineTo(dx - 6, dy + 4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }

      // Compact Callout Labels around Silhouette
      ctx.font = "bold 9px monospace";
      ctx.fillStyle = modCol("wingL"); ctx.fillText(`LW:${modPct("wingL")}`, 8, dy - 16);
      ctx.fillStyle = modCol("wingR"); ctx.fillText(`RW:${modPct("wingR")}`, W - 46, dy - 16);
      ctx.fillStyle = modCol("engineL"); ctx.fillText(`E1:${modPct("engineL")}`, 8, dy + 32);
      if (mods && mods.engineR) {
        ctx.fillStyle = modCol("engineR"); ctx.fillText(`E2:${modPct("engineR")}`, W - 46, dy + 32);
      } else {
        ctx.fillStyle = modCol("tail"); ctx.fillText(`TL:${modPct("tail")}`, W - 46, dy + 32);
      }

      // Bottom Status Strip: Special Module + Throttle/Stores
      ctx.fillStyle = "#0a151f"; ctx.fillRect(6, H - 40, W - 12, 34);
      if (spKey && mods && mods[spKey]) {
        ctx.fillStyle = modCol(spKey); ctx.font = "bold 10px monospace";
        const spShort = (p.specialModLabel || spKey).slice(0, 14).toUpperCase();
        ctx.fillText(`◆ ${spShort} ${modPct(spKey)}%`, 9, H - 27);
      }
      ctx.fillStyle = inAfterburner ? "#ff5a18" : "#cde6ff"; ctx.font = "bold 10px monospace";
      if (cr.isMilitary) {
        ctx.fillText(`THR:${thrPct}% G:${p.ammoCannon || 0} M:${(p.ammoAAM || 0) + (p.ammoAGM || 0)}`, 9, H - 12);
      } else {
        ctx.fillText(`THR:${thrPct}%  GR:${p.gearDown ? "DN" : "UP"} ${p.vtolMode ? "VTOL" : "FLT"}`, 9, H - 12);
      }
      tex.needsUpdate = true;
    }
  }

  // ==========================================================================
  // SPAWN AIRCRAFT ON RUNWAY
  // ==========================================================================
  // v21.1 SHARED POOLED GPU GEOMETRIES & MATERIALS (Zero VRAM leaks on flares, missiles & debris!)
  _getSharedProjectileAssets() {
    if (this._projAssets) return this._projAssets;
    this._projAssets = {
      flareCoreGeo: new THREE.SphereGeometry(0.42, 8, 8),
      flareHaloGeo: new THREE.SphereGeometry(1.15, 8, 8),
      flareCoreMat: new THREE.MeshBasicMaterial({ color: 0xffffff }),
      flareHaloMat: new THREE.MeshBasicMaterial({ color: 0xffc44d, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
      aamBodyGeo:   new THREE.CylinderGeometry(0.11, 0.11, 2.7, 8),
      agmBodyGeo:   new THREE.CylinderGeometry(0.16, 0.16, 2.4, 8),
      aamBodyMat:   new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
      agmBodyMat:   new THREE.MeshBasicMaterial({ color: 0xffd166 }),
      aamFlameGeo:  new THREE.ConeGeometry(0.24, 2.2, 6),
      agmFlameGeo:  new THREE.ConeGeometry(0.32, 2.2, 6),
      aamFlameMat:  new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending }),
      agmFlameMat:  new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending }),
      debrisGeos: [
        new THREE.BoxGeometry(5.2, 0.24, 2.2),
        new THREE.BoxGeometry(4.8, 0.24, 2.0),
        new THREE.CylinderGeometry(0.55, 0.48, 3.2, 10),
        new THREE.BoxGeometry(0.18, 2.8, 2.1),
        new THREE.ConeGeometry(0.78, 3.1, 8),
        new THREE.BoxGeometry(1.8, 1.1, 2.8),
        new THREE.BoxGeometry(1.4, 0.9, 2.2),
        new THREE.BoxGeometry(1.6, 0.14, 1.3),
        new THREE.BoxGeometry(1.1, 0.16, 1.0),
        new THREE.CylinderGeometry(0.42, 0.42, 0.28, 10)
      ],
      debrisMatChar: new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.90, metalness: 0.30 }),
      debrisMatEng:  new THREE.MeshStandardMaterial({ color: 0x3b424c, emissive: 0x8a2804, emissiveIntensity: 0.65, roughness: 0.45, metalness: 0.78 }),
      debrisMatBody: new THREE.MeshStandardMaterial({ color: 0x525d6a, roughness: 0.72, metalness: 0.35 }),
      debrisMatAcc:  new THREE.MeshStandardMaterial({ color: 0x2a323c, roughness: 0.68, metalness: 0.40 })
    };
    return this._projAssets;
  }

  _disposePlaneMesh(rootObj) {
    if (!rootObj) return;
    const keepTex = this._edelTailTex || null;
    const keepDmg = this._dmgScorchTex || null;
    const keepXray = this._sharedXrayMat || null;
    const keepThH = this._matThermalHot || null;
    const keepThW = this._matThermalWarm || null;
    rootObj.traverse((o) => {
      if (o.geometry && typeof o.geometry.dispose === "function") o.geometry.dispose();
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (let i = 0; i < mats.length; i++) {
          const m = mats[i];
          if (!m || m === keepXray || m === keepThH || m === keepThW || (this._sharedVisualMats && this._sharedVisualMats.has(m))) continue;
          if (m.map && m.map !== keepTex && m.map !== keepDmg && typeof m.map.dispose === "function") m.map.dispose();
          if (typeof m.dispose === "function") m.dispose();
        }
      }
    });
  }

  spawnPlaneAtAirstrip(planeId, strip, ui, audio) {
    const sp = KK.PLANES && KK.PLANES[planeId];
    if (!sp || !strip) return null;

    const existingIdx = this.spawnedPlanes.findIndex((p) => p.id === planeId);
    if (existingIdx >= 0) {
      const old = this.spawnedPlanes[existingIdx];
      if (this.activePlane === old) this.activePlane = null;
      this.scene.remove(old.mesh);
      this._disposePlaneMesh(old.mesh);
      this.spawnedPlanes.splice(existingIdx, 1);
    }

    const yaw = strip.yaw || 0;
    const sY = Math.sin(yaw), cY = Math.cos(yaw);
    const startOffset = -(strip.len * 0.36);
    const gx = strip.x + sY * startOffset;
    const gz = strip.z + cY * startOffset;
    const initTdOff = sp.isTaildragger ? -0.34 : 0;
    const initPitch = sp.isTaildragger ? (sp.groundPitchRad !== undefined ? sp.groundPitchRad : -0.184) : 0;
    const gy = this.world.getTerrainInfo(gx, gz, false).height + sp.gearHeight + initTdOff;

    const mesh = this._buildAircraftMesh(planeId);
    this.world.toLocal(gx, gy, gz, mesh.position);
    const initQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(initPitch, yaw, 0, "YXZ"));
    mesh.quaternion.copy(initQuat);
    this.scene.add(mesh);

    const maxHp = sp.maxHp || (sp.military ? 140 : 80);
    const maxFuel = sp.fuelCapacity || 2400;
    const modInit = this._createPlaneModules(planeId, sp);
    const plane = {
      id: planeId,
      spec: sp,
      mesh,
      gx, gy, gz,
      vx: 0, vy: 0, vz: 0,
      quat: initQuat,
      yaw, pitch: initPitch, roll: 0, // Derived every frame for HUD & MP sync!
      spawnGrace: 1.5,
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
      modules: modInit.mods,
      specialModKey: modInit.specialKey,
      specialModLabel: modInit.specialLabel,
      isTwinEng: modInit.isTwin,
      ammoCannon: sp.ammoCannon || 0,
      ammoAAM: sp.ammoAAM || 0,
      ammoAGM: sp.ammoAGM || 0,
      ammoOrdnance: (sp.ammoAAM || 0) + (sp.ammoAGM || 0),
      weaponMode: "CANNON",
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
    this.lastPlane = plane;
    if (audio && audio.playWrench) audio.playWrench();
    if (ui) ui.toast(`✈ ${sp.name} rolled onto ${strip.name} runway! Walk up & press [F] or click BOARD!`);
    return plane;
  }

  // v21.2 Return active OR latest parked/unoccupied spawned plane so multiplayer peers ALWAYS see your aircraft!
  getSyncPlane() {
    if (this.activePlane) return { plane: this.activePlane, occupied: true };
    if (this.lastPlane && this.spawnedPlanes.includes(this.lastPlane)) return { plane: this.lastPlane, occupied: false };
    if (this.spawnedPlanes.length > 0) return { plane: this.spawnedPlanes[this.spawnedPlanes.length - 1], occupied: false };
    return null;
  }

  // v29.6 HEAVY TRANSPORT AIRCRAFT VEHICLE AIRLIFT SYSTEM (Il-76MD & An-225 Mriya!)
  findLocalMountedPlane() {
    for (let i = 0; i < this.spawnedPlanes.length; i++) {
      const p = this.spawnedPlanes[i];
      if (p && !p.crashed && p.loadedLocalVehicle) return p;
    }
    return null;
  }

  toggleCargoRamp(plane, ui, audio) {
    if (!plane || !plane.spec || !plane.spec.cargoTransport) return false;
    if (!plane.onGround && (plane.agl || 0) > 6 && (plane.speedKmh || 0) > 120) {
      if (ui) ui.toast("⚠ Slow down & land before opening the cargo ramp / nose visor!", true);
      return false;
    }
    plane.rampOpen = !plane.rampOpen;
    if (audio && audio.playWrench) audio.playWrench();
    const label = plane.spec.rampType === "nose" ? "Nose Visor & Cargo Ramp" : "Rear Clamshell Cargo Ramp";
    if (ui) ui.toast(`✈ ${plane.spec.name}: ${label} ${plane.rampOpen ? "OPENING" : "CLOSING"}!`);
    return true;
  }

  // v29.8 PHYSICAL DRIVE-ON CARGO AIRCRAFT RAMPS & HOLLOW HOLD DECKS (An-225 & Il-76MD!)
  getDriveableSurfaceAt(gx, gz, baseGroundY, refY = Infinity) {
    if (!this.spawnedPlanes || this.spawnedPlanes.length === 0) return null;
    let bestH = -Infinity;
    let hitPlane = null;
    for (let i = 0; i < this.spawnedPlanes.length; i++) {
      const p = this.spawnedPlanes[i];
      if (!p || !p.spec || !p.spec.cargoTransport || !p.onGround) continue;
      const dx = gx - p.gx, dz = gz - p.gz;
      if (dx * dx + dz * dz > 58 * 58) continue;
      const yaw = p.yaw || 0;
      const cY = Math.cos(yaw), sY = Math.sin(yaw);
      // Transform world offset into plane-local (lx right/left, lz nose/tail)
      const lx = dx * cY - dz * sY;
      const lz = dx * sY + dz * cY;
      const deckY = p.gy + (p.spec.cargoDeckY !== undefined ? p.spec.cargoDeckY : -1.0);
      const rampReady = (p.rampProgress || 0) > 0.35;
      let surfY = null;

      if (p.id === "an225") {
        // 1:1 IRL An-225 43.35m x 6.4m Cargo Hold Floor + Deploying Front Nose Ramp!
        if (Math.abs(lx) <= 3.18 && lz >= -16.85 && lz <= 26.35) {
          surfY = deckY;
        } else if (rampReady && Math.abs(lx) <= 3.15 && lz > 26.35 && lz <= 36.4) {
          const t = Math.max(0, Math.min(1, (lz - 26.35) / 10.05));
          surfY = deckY * (1 - t) + baseGroundY * t;
        }
      } else if (p.id === "il76") {
        // Il-76MD Cargo Hold Floor + Deploying Rear Clamshell Ramp!
        if (Math.abs(lx) <= 1.85 && lz >= -8.85 && lz <= 8.20) {
          surfY = deckY;
        } else if (rampReady && Math.abs(lx) <= 1.82 && lz < -8.85 && lz >= -14.60) {
          const t = Math.max(0, Math.min(1, (-8.85 - lz) / 5.75));
          surfY = deckY * (1 - t) + baseGroundY * t;
        }
      }

      if (surfY !== null && refY >= (surfY - 2.8) && surfY > bestH) {
        bestH = surfY;
        hitPlane = p;
      }
    }
    return hitPlane ? { height: bestH, plane: hitPlane } : null;
  }

  mountLocalVehicle(plane, vehicle, ui, audio) {
    if (!plane || !plane.spec || !plane.spec.cargoTransport || !vehicle) return false;
    if (!plane.onGround && (plane.agl || 0) > 8) {
      if (ui) ui.toast("⚠ Land the transport aircraft before loading a vehicle!", true);
      return false;
    }
    // Unmount from any other plane first
    for (const op of this.spawnedPlanes) {
      if (op && op !== plane) op.loadedLocalVehicle = false;
    }
    plane.loadedLocalVehicle = true;
    plane.rampOpen = false; // Seal cargo bay for takeoff!
    vehicle.vel.set(0, 0, 0);
    if (vehicle.angVel) vehicle.angVel.set(0, 0, 0);
    if (audio && audio.playWrench) audio.playWrench();
    const vName = (vehicle.spec && vehicle.spec.name) ? vehicle.spec.name : "Vehicle";
    const cargoNote = (vehicle.cargoCount && vehicle.cargoCount > 0) ? ` (+ ${vehicle.cargoCount} delivery crates secured!)` : "";
    if (ui) ui.toast(`🚛 ${vName} strapped inside ${plane.spec.name} cargo hold${cargoNote}! Press [U] for ramp, [V] on runway to unload!`);
    return true;
  }

  unmountLocalVehicle(plane, vehicle, ui, audio) {
    if (!plane || !plane.loadedLocalVehicle || !vehicle) return false;
    if (!plane.onGround && (plane.agl || 0) > 8) {
      if (ui) ui.toast("⚠ Land on a runway or flat ground before unloading your vehicle!", true);
      return false;
    }
    if ((plane.speedKmh || 0) > 35) {
      if (ui) ui.toast("⚠ Brake below 35 km/h to safely roll your vehicle down the ramp!", true);
      return false;
    }
    plane.loadedLocalVehicle = false;
    plane.rampOpen = true;
    const isNose = (plane.spec && plane.spec.rampType === "nose");
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(plane.quat);
    const outDir = isNose ? 1 : -1;
    const rollDist = (plane.spec.length * 0.5) + 5.8;
    const dropX = plane.gx + fwd.x * outDir * rollDist;
    const dropZ = plane.gz + fwd.z * outDir * rollDist;
    const gh = this.world ? this.world.getTerrainInfo(dropX, dropZ, false).height : plane.gy;
    vehicle.pos.set(dropX, gh + 1.15, dropZ);
    vehicle.vel.set(fwd.x * outDir * 3.5, 0, fwd.z * outDir * 3.5);
    if (vehicle.angVel) vehicle.angVel.set(0, 0, 0);
    if (vehicle.quat) {
      const exitYaw = Math.atan2(fwd.x * outDir, fwd.z * outDir);
      vehicle.quat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), exitYaw);
    }
    if (audio && audio.playWrench) audio.playWrench();
    const vName = (vehicle.spec && vehicle.spec.name) ? vehicle.spec.name : "Vehicle";
    if (ui) ui.toast(`🚛 ${vName} rolled down the ${plane.spec.name} ramp! Ready to drive!`);
    return true;
  }

  rearmAndRepair(plane, ui, audio) {
    if (!plane) return;
    let wasDamaged = (plane.hp < (plane.maxHp || 120) * 0.96);
    plane.hp = plane.maxHp || 120;
    if (plane.modules) {
      for (const mk in plane.modules) {
        if (plane.modules[mk].hp < 95) wasDamaged = true;
        plane.modules[mk].hp = plane.modules[mk].max || 100;
      }
    }
    if (wasDamaged && typeof window !== "undefined" && window.__GAME__ && window.__GAME__.progression) {
      window.__GAME__.progression.unlock("plane_repaired");
    }
    const ud = plane.mesh && plane.mesh.userData;
    if (ud) {
      if (ud.wingMeshesL) for (let k = 0; k < ud.wingMeshesL.length; k++) ud.wingMeshesL[k].visible = true;
      if (ud.wingMeshesR) for (let k = 0; k < ud.wingMeshesR.length; k++) ud.wingMeshesR[k].visible = true;
      if (ud.tailMeshes)  for (let k = 0; k < ud.tailMeshes.length; k++)  ud.tailMeshes[k].visible  = true;
      if (ud.damageVisuals) {
        for (const dk in ud.damageVisuals) if (ud.damageVisuals[dk]) ud.damageVisuals[dk].visible = false;
      }
    }
    plane.fuel = plane.fuelCapacity || 2400;
    plane.lowFuelWarned = false;
    plane.ammoCannon = plane.spec.ammoCannon || 0;
    plane.ammoAAM = plane.spec.ammoAAM || 0;
    plane.ammoAGM = plane.spec.ammoAGM || 0;
    plane.ammoOrdnance = plane.ammoAAM + plane.ammoAGM;
    plane.flares = plane.spec.flaresMax || 0;
    if (audio && audio.playWrench) audio.playWrench();
    if (ui) ui.toast(`🔧 ${plane.spec.name} ALL MODULES repaired (100%), refueled (${plane.fuelCapacity}L) & rearmed!`);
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

  // v21.0 MOUSE-WHEEL / KEY WEAPON CYCLER (GUNS <-> AAM <-> AGM) + UNIFIED FIRE!
  cycleWeaponMode(plane, dir = 1, ui = null, audio = null, forceMode = null) {
    if (!plane || !plane.spec.military) return;
    const modes = ["CANNON", "AAM", "AGM"];
    if (forceMode && modes.includes(forceMode)) {
      plane.weaponMode = forceMode;
    } else {
      const curIdx = Math.max(0, modes.indexOf(plane.weaponMode || "CANNON"));
      plane.weaponMode = modes[(curIdx + (dir >= 0 ? 1 : -1) + modes.length) % modes.length];
    }
    if (plane.weaponMode === "AAM" || plane.weaponMode === "AGM") {
      plane.missileMode = plane.weaponMode;
    }
    if (audio && audio.playThermalClick) audio.playThermalClick();
    if (ui) {
      const lbl = plane.weaponMode === "CANNON"
        ? `🔫 GUNS: ${plane.spec.cannonName || "Autocannon"} (${plane.ammoCannon} rds)`
        : (plane.weaponMode === "AAM"
          ? `🚀 AAM: ${plane.spec.aamName || "AAM"} (${plane.ammoAAM || 0} left)`
          : `🎯 AGM: ${plane.spec.agmName || "AGM"} (${plane.ammoAGM || 0} left)`);
      ui.toast(`SELECTED WEAPON → ${lbl}`);
    }
  }

  fireSelectedWeapon(plane, game) {
    if (!plane || !plane.spec.military) return;
    const wm = plane.weaponMode || "CANNON";
    if (wm === "CANNON") {
      this.fireCannon(plane, game);
    } else {
      plane.missileMode = wm;
      this.fireOrdnance(plane, game);
    }
  }

  // ==========================================================================
  // UNIFIED VISUAL MODE MANAGER: [X] X-RAY | [;] ARMOR VIEWER | [Z] THERMAL
  // Zero material leaks, zero mode collisions, afterburner flames preserved!
  // ==========================================================================
  _ensureVisualModeMats() {
    if (this._sharedVisualMats) return;
    this._sharedXrayMat = new THREE.MeshStandardMaterial({
      color: 0x0e2a40, emissive: 0x0b4f7a, emissiveIntensity: 0.36,
      roughness: 0.22, metalness: 0.32,
      transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide
    });
    this._matThermalHot = this._matThermalHot || new THREE.MeshBasicMaterial({ color: 0xffffff });
    this._matThermalWarm = this._matThermalWarm || new THREE.MeshBasicMaterial({ color: 0xb8c8d8 });
    this._armorMats = {
      0xf97316: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45, metalness: 0.25 }),
      0xfacc15: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45, metalness: 0.25 }),
      0x38bdf8: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45, metalness: 0.25 }),
      0x22c55e: new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45, metalness: 0.25 })
    };
    this._sharedVisualMats = new Set([
      this._sharedXrayMat, this._matThermalHot, this._matThermalWarm,
      ...Object.values(this._armorMats)
    ]);
  }

  _applyPlaneVisualMode(plane) {
    if (!plane || !plane.mesh || !plane.mesh.userData) return;
    this._ensureVisualModeMats();
    const ud = plane.mesh.userData;
    const mode = this._thermalEnabled ? "thermal" : (plane.xrayOn ? "xray" : (plane.armorViewOn ? "armor" : "normal"));
    if (ud.internalGroup) ud.internalGroup.visible = (mode === "xray");

    const arm = (plane.spec && plane.spec.armor) || { front: 10, sideFront: 8, belly: 12 };
    const armorMatFor = (mm) => this._armorMats[mm >= 26 ? 0xf97316 : (mm >= 16 ? 0xfacc15 : (mm >= 10 ? 0x38bdf8 : 0x22c55e))];

    if (ud.exteriorGroup) {
      ud.exteriorGroup.traverse((o) => {
        if (!o.isMesh || !o.material || o.userData.isAfterburner) return;
        if (!o.userData._baseMat) o.userData._baseMat = o.material;
        if (mode === "thermal") {
          o.material = o.userData.thermalHot ? this._matThermalHot : this._matThermalWarm;
        } else if (mode === "xray") {
          o.material = this._sharedXrayMat;
        } else if (mode === "armor") {
          const mm = o.position.y < 0 ? (arm.belly || 10) : (o.position.z > 2 ? (arm.front || 10) : (arm.sideFront || 8));
          o.material = armorMatFor(mm);
        } else {
          o.material = o.userData._baseMat;
        }
      });
    }
  }

  setPlaneXray(plane, enabled) {
    if (!plane || !plane.mesh || !plane.mesh.userData) return;
    const next = !!enabled;
    if (plane.xrayOn === next) return;
    plane.xrayOn = next;
    if (next && plane.armorViewOn) plane.armorViewOn = false;
    this._applyPlaneVisualMode(plane);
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
    const count = Math.min(10, plane.flares);
    plane.flareSalvoLeft = count;
    plane.flareSalvoTimer = 0;
    plane.flareCd = 1.05;
    if (game && game.progression) game.progression.unlock("flare_show");
    if (game && game.ui) game.ui.toast(`🎇 ${count}-FLARE SALVO [B] DEPLOYED! (${Math.max(0, plane.flares - count)} left)`);
  }

  _ejectSingleFlare(plane, sideSign, game) {
    plane.flares = Math.max(0, plane.flares - 1);
    if (game && game.audio && game.audio.playFlarePop) game.audio.playFlarePop();
    this._tmpFwd.set(0, 0, 1).applyQuaternion(plane.quat);
    this._tmpRight.set(1, 0, 0).applyQuaternion(plane.quat);
    this._tmpUp.set(0, 1, 0).applyQuaternion(plane.quat);

    const pa = this._getSharedProjectileAssets();
    const grp = new THREE.Group();
    const core = new THREE.Mesh(pa.flareCoreGeo, pa.flareCoreMat);
    const halo = new THREE.Mesh(pa.flareHaloGeo, pa.flareHaloMat);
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
    const pa = this._getSharedProjectileAssets();
    const grp = new THREE.Group();
    const core = new THREE.Mesh(pa.flareCoreGeo, pa.flareCoreMat);
    const halo = new THREE.Mesh(pa.flareHaloGeo, pa.flareHaloMat);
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
    this._spawnPlaneExplosionDebris(cx, cy, cz, 0, 0, 0, "#47515c", "#262d36", game);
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
    this._ensureVisualModeMats();
    rootObj.traverse((o) => {
      if (!o.isMesh || !o.material || o.userData.isAfterburner) return;
      if (enabled) {
        if (!o.userData._baseMat) o.userData._baseMat = o.material;
        o.material = o.userData.thermalHot ? this._matThermalHot : this._matThermalWarm;
      } else if (o.userData._baseMat) {
        o.material = o.userData._baseMat;
      }
    });
  }

  setThermalMode(enabled) {
    this._thermalEnabled = !!enabled;
    for (let i = 0; i < this.spawnedPlanes.length; i++) this._applyPlaneVisualMode(this.spawnedPlanes[i]);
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
    if (plane.armorViewOn && plane.xrayOn) plane.xrayOn = false;
    const arm = plane.spec.armor || { front: 10, sideFront: 8, belly: 12, label: "Alloy Airframe" };
    this._applyPlaneVisualMode(plane);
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
  // v21.0 HUGE MULTI-LAYER FIREBALL + PHYSICAL 3D FLYING WING, ENGINE, TAIL & FUSELAGE DEBRIS!
  _spawnPlaneExplosionDebris(cx, cy, cz, baseVx = 0, baseVy = 0, baseVz = 0, bodyHex = "#47515c", accHex = "#262d36", game = null) {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    const fbGrp = new THREE.Group();
    const coreM = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff8d6, transparent: true, opacity: 0.96, depthWrite: false })
    );
    const midM = new THREE.Mesh(
      new THREE.SphereGeometry(4.4, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xff6a00, transparent: true, opacity: 0.84, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    const outM = new THREE.Mesh(
      new THREE.SphereGeometry(6.2, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xd62828, transparent: true, opacity: 0.52, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    const ringM = new THREE.Mesh(
      new THREE.RingGeometry(2.2, 4.6, 28),
      new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.78, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    ringM.rotation.x = -Math.PI * 0.5;
    fbGrp.add(coreM, midM, outM, ringM);
    this.world.toLocal(cx, cy + 1.2, cz, fbGrp.position);
    this.scene.add(fbGrp);
    this.activeFireballs.push({ grp: fbGrp, coreM, midM, outM, ringM, gx: cx, gy: cy + 1.2, gz: cz, age: 0, maxAge: 2.1 });

    const pa = this._getSharedProjectileAssets();
    const dg = pa.debrisGeos;
    const matBodyD = pa.debrisMatBody, matAccD = pa.debrisMatAcc, matChar = pa.debrisMatChar, matEngD = pa.debrisMatEng;
    const pieceDefs = [
      { geo: dg[0], mat: matBodyD, speed: 34, up: 22, flaming: true },
      { geo: dg[1], mat: matBodyD, speed: 32, up: 25, flaming: true },
      { geo: dg[2], mat: matEngD,  speed: 40, up: 28, flaming: true },
      { geo: dg[2], mat: matEngD,  speed: 38, up: 24, flaming: true },
      { geo: dg[3], mat: matAccD,  speed: 30, up: 27, flaming: true },
      { geo: dg[4], mat: matBodyD, speed: 36, up: 19, flaming: true },
      { geo: dg[5], mat: matChar,  speed: 24, up: 20, flaming: true },
      { geo: dg[6], mat: matChar,  speed: 28, up: 23, flaming: false },
      { geo: dg[7], mat: matAccD,  speed: 42, up: 30, flaming: false },
      { geo: dg[7], mat: matBodyD, speed: 39, up: 26, flaming: false },
      { geo: dg[8], mat: matChar,  speed: 45, up: 32, flaming: true },
      { geo: dg[9], mat: matChar,  speed: 31, up: 18, flaming: false }
    ];

    for (let i = 0; i < pieceDefs.length; i++) {
      const pd = pieceDefs[i];
      const m = new THREE.Mesh(pd.geo, pd.mat);
      const ang = (i / pieceDefs.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const spd = pd.speed * (0.75 + Math.random() * 0.55);
      const gx = cx + Math.cos(ang) * 2.2;
      const gy = Math.max(seaL + 0.8, cy + 1.5 + Math.random() * 2.0);
      const gz = cz + Math.sin(ang) * 2.2;
      this.world.toLocal(gx, gy, gz, m.position);
      this.scene.add(m);
      this.activeDebris.push({
        mesh: m, gx, gy, gz,
        vx: baseVx * 0.28 + Math.cos(ang) * spd,
        vy: Math.max(10, baseVy * 0.2 + pd.up * (0.75 + Math.random() * 0.55)),
        vz: baseVz * 0.28 + Math.sin(ang) * spd,
        rx: (Math.random() - 0.5) * 11,
        ry: (Math.random() - 0.5) * 11,
        rz: (Math.random() - 0.5) * 11,
        flaming: pd.flaming,
        trailCd: 0,
        life: 6.5 + Math.random() * 3.0
      });
    }

    if (game && game.particles) {
      game.particles.emitCrashBurst(cx, cy + 1.8, cz, 9.5, "rock", game.weather ? game.weather.weather : "clear");
      for (let k = 0; k < 44; k++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 6 + Math.random() * 44;
        const isFire = k < 26;
        game.particles.emitRGB(
          cx + (Math.random() - 0.5) * 7, cy + 1.8 + Math.random() * 5, cz + (Math.random() - 0.5) * 7,
          Math.cos(ang) * spd, 10 + Math.random() * 34, Math.sin(ang) * spd,
          isFire ? 1.0 : 0.12, isFire ? (0.30 + Math.random() * 0.50) : 0.12, isFire ? 0.05 : 0.14,
          isFire ? (4.0 + Math.random() * 3.5) : (5.5 + Math.random() * 4.0),
          isFire ? -5.5 : 2.2, isFire ? 3.0 : 4.8
        );
      }
    }
  }

  _crashPlane(plane, reason, game) {
    if (!plane) return;
    const cx = plane.gx, cy = plane.gy, cz = plane.gz;
    const name = plane.spec ? plane.spec.name : "Aircraft";

    this._spawnPlaneExplosionDebris(
      cx, cy, cz, plane.vx || 0, plane.vy || 0, plane.vz || 0,
      (plane.spec && plane.spec.bodyColor) || "#47515c",
      (plane.spec && plane.spec.accentColor) || "#262d36",
      game
    );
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
    this._disposePlaneMesh(plane.mesh);
    const idx = this.spawnedPlanes.indexOf(plane);
    if (idx >= 0) this.spawnedPlanes.splice(idx, 1);
    if (this.lastPlane === plane) {
      this.lastPlane = this.spawnedPlanes.length > 0 ? this.spawnedPlanes[this.spawnedPlanes.length - 1] : null;
    }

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
  isBearingInBlindspot(relDeg, blindspots) {
    if (!blindspots || !blindspots.length) return false;
    const d = ((relDeg % 360) + 360) % 360;
    for (let i = 0; i < blindspots.length; i++) {
      const a = blindspots[i][0], b = blindspots[i][1];
      if (a <= b) { if (d >= a && d <= b) return true; }
      else { if (d >= a || d <= b) return true; }
    }
    return false;
  }

  _collectRadarTargets(game, originX, originY, originZ, maxRange, airOnly = false, headRad = null, blindspots = null) {
    const out = this.radarTargets;
    out.length = 0;

    const passSector = (tx, tz) => {
      if (headRad === null || !blindspots || !blindspots.length) return true;
      const worldAng = Math.atan2(tx - originX, tz - originZ);
      const relDeg = (((headRad - worldAng) * 180 / Math.PI) % 360 + 360) % 360;
      return !this.isBearingInBlindspot(relDeg, blindspots);
    };

    if (game && game.network && game.network.remotePlayers) {
      for (const [pid, rp] of game.network.remotePlayers.entries()) {
        if (rp.plane && rp.plane.id && KK.PLANES[rp.plane.id]) {
          const d = Math.hypot(rp.plane.x - originX, rp.plane.y - originY, rp.plane.z - originZ);
          if (d <= maxRange && passSector(rp.plane.x, rp.plane.z)) {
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
          if (d <= maxRange && passSector(rp.gx || 0, rp.gz || 0)) {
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
        if (d <= maxRange && passSector(j.gx, j.gz)) {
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
        if (!c || c.state === "dormant" || !c.mesh || !c.mesh.visible) continue;
        const isKaiju = (c.kind === "godzilla");
        if (!isKaiju && c.state === "resting") continue;
        if (airOnly && !isKaiju) continue;
        const cx = c.gx || 0;
        const cz = c.gz || 0;
        const cy = (c.gy !== undefined ? c.gy : this.world.getTerrainInfo(cx, cz, false).height) + (isKaiju ? 34.0 : (c.kind === "sandworm" ? 8.0 : 5.0));
        const d = Math.hypot(cx - originX, cy - originY, cz - originZ);
        const effRange = isKaiju ? Math.max(maxRange, 7200) : maxRange;
        if (d <= effRange && passSector(cx, cz)) {
          out.push({
            id: "cryptid:" + (c.kind || i), kind: isKaiju ? "KAIJU" : "GND", source: "cryptid",
            name: isKaiju ? "KAIJU: TETSUJIRA" : (c.kind || "CRYPTID").toUpperCase(),
            gx: cx, gy: cy, gz: cz,
            vx: 0, vy: 0, vz: 0,
            dist: d, hp: c.hp || 100, maxHp: c.maxHp || 100, ref: c
          });
        }
      }
    }

    if (!airOnly && game && game.oceanCryptids) {
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const seaList = [
        { key: "yamato", obj: game.oceanCryptids.yamato, lbl: "IJN YAMATO", yOff: 16 },
        { key: "megalodon", obj: game.oceanCryptids.megalodon, lbl: "MEGALODON", yOff: 3 },
        { key: "kraken", obj: game.oceanCryptids.kraken, lbl: "THE BLOOP", yOff: 6 }
      ];
      for (const s of seaList) {
        if (!s.obj || s.obj.state === "dormant" || !s.obj.mesh || !s.obj.mesh.visible) continue;
        const d = Math.hypot(s.obj.gx - originX, (seaL + s.yOff) - originY, s.obj.gz - originZ);
        if (d <= maxRange && passSector(s.obj.gx, s.obj.gz)) {
          out.push({
            id: "sea:" + s.key, kind: "KAIJU", source: "ocean_cryptid",
            name: s.lbl, gx: s.obj.gx, gy: seaL + s.yOff, gz: s.obj.gz,
            vx: 0, vy: 0, vz: 0, dist: d, hp: s.obj.hp || 150, maxHp: 150, ref: s.obj
          });
        }
      }
    }

    if (!airOnly && game && game.savannaMechas && Array.isArray(game.savannaMechas.mechas)) {
      for (const m of game.savannaMechas.mechas) {
        if (!m || !m.isPatrol || !m.root || !m.root.visible) continue;
        const my = (m._rootY !== undefined ? m._rootY : 0) + 34.0;
        const d = Math.hypot(m.gx - originX, my - originY, m.gz - originZ);
        if (d <= maxRange && passSector(m.gx, m.gz)) {
          out.push({
            id: "mecha:" + m.id, kind: "GND", source: "mecha",
            name: "MECHA " + (m.id || "EINHEIT").toUpperCase(),
            gx: m.gx, gy: my, gz: m.gz, vx: 0, vy: 0, vz: 0, dist: d, hp: 100, maxHp: 100, ref: m
          });
        }
      }
    }
    if (!airOnly && game && Array.isArray(game.militiaPatrols)) {
      for (let i = 0; i < game.militiaPatrols.length; i++) {
        const p = game.militiaPatrols[i];
        if (!p || p.dead) continue;
        const d = Math.hypot(p.gx - originX, (p.gy || 0) - originY, p.gz - originZ);
        if (d <= Math.min(maxRange, 3600) && passSector(p.gx, p.gz)) {
          out.push({
            id: "pol:" + (p.id || i), kind: "GND", source: "police",
            name: p.isTank ? "MILITSIYA TANK" : (p.isHeavy ? "OMON BTR" : "MILITSIYA PATROL"),
            gx: p.gx, gy: (p.gy || 0) + 1.5, gz: p.gz, vx: p.vx || 0, vy: 0, vz: p.vz || 0,
            dist: d, hp: p.hp || 100, maxHp: p.maxHp || 100, ref: p
          });
        }
      }
    }

    // v21.2 Bastion-140 Rogue AI Fortress Installations (15) & Patrol Drones (4) — Individually Targetable!
    if (game && game.aiFortress && game.aiFortress.appendRadarTargets) {
      game.aiFortress.appendRadarTargets(out, originX, originY, originZ, maxRange, airOnly, passSector);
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
    const cftRdrHp = (ap && ap.modules && ap.modules.cftRadar) ? ap.modules.cftRadar.hp : 100;
    const rdrRangeScale = cftRdrHp <= 0 ? 0.25 : (cftRdrHp < 40 ? 0.50 : 1.0);
    const maxR = isShilka ? 2800 : (((ap && ap.spec && ap.spec.radarRange) || 4800) * rdrRangeScale);
    let headRad = null, blindspots = null;
    if (!isShilka && ap && ap.quat) {
      this._tmpFwd.set(0, 0, 1).applyQuaternion(ap.quat);
      headRad = Math.atan2(this._tmpFwd.x, this._tmpFwd.z);
      blindspots = (ap.spec && ap.spec.radarBlindspots) || null;
    }
    // Throttle full entity radar sweep + sort to 10 Hz (6x less CPU!) while projecting 3D lock boxes smoothly at 60 FPS!
    this._radarScanAccum = (this._radarScanAccum || 0) + dt;
    if (this._radarScanAccum >= 0.10 || this._lastRadarMode !== mode || !this.radarTargets.length) {
      this._radarScanAccum = 0;
      this._lastRadarMode = mode;
      this._collectRadarTargets(game, ox, oy, oz, maxR, isShilka, headRad, blindspots);
    }
    const list = this.radarTargets;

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
        const cSig = `${t.kind}|${(t.dist / 1000).toFixed(1)}`;
        if (el._lastSig !== cSig) {
          el._lastSig = cSig;
          el.dataset.kind = t.kind;
          el.innerHTML = `<span>${t.kind === "AIR" ? "◇" : "▢"}</span><small>${(t.dist / 1000).toFixed(1)}k</small>`;
        }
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
        const lbSig = `${locked.id}|${distTxt}|${altM}|${isLocked ? 1 : 0}|${hpPct}|${wpnTag}`;
        if (this._lastLockBoxSig !== lbSig) {
          this._lastLockBoxSig = lbSig;
          this._radarBoxEl.innerHTML = `
            <div class="rlb-top">[${locked.kind}] ${locked.name}</div>
            <div class="rlb-bot">${distTxt} • ALT ${altM}m • ${isLocked ? `● ${wpnTag}` : "LOCKING..."}</div>
            <div class="rlb-hp"><i style="width:${hpPct}%"></i></div>`;
        }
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
    this._spawnPlaneExplosionDebris(j.gx, j.gy, j.gz, j.vx || 0, j.vy || 0, j.vz || 0, "#47515c", "#1e293b", game);
        if (game && game.particles) {
      game.particles.emitCrashBurst(j.gx, j.gy, j.gz, 5.2, "rock", game.weather ? game.weather.weather : "clear");
    }
    if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.75);
    if (game) {
      game.money = (game.money || 0) + 4500;
      if (game.progression) {
        if (game.progression.addXp) game.progression.addXp(250, `Shot down ${j.callsign}`);
        game.progression.unlock("splash_patrol");
      }
      if (game.ui) game.ui.toast(`💥 SPLASH ONE! Destroyed ${j.callsign} (${weaponLabel})! +$4,500 & +250 XP!`);
    }
  }

  recomputePlaneIntegrity(plane) {
    if (!plane || !plane.modules) return 1.0;
    let sum = 0, cnt = 0;
    for (const mk in plane.modules) {
      const m = plane.modules[mk];
      sum += Math.max(0, Math.min(1, m.hp / Math.max(1, m.max || 100)));
      cnt++;
    }
    const frac = cnt > 0 ? (sum / cnt) : 1.0;
    plane.hp = Math.round(frac * (plane.maxHp || 120));
    return frac;
  }

  _spawnDetachedWingDebris(plane, sideSign, game) {
    if (!plane) return;
    const pa = this._getSharedProjectileAssets();
    const isTail = (sideSign === 0);
    const m = new THREE.Mesh(isTail ? pa.debrisGeos[3] : pa.debrisGeos[0], pa.debrisMatBody);
    this._tmpRight.set(1, 0, 0).applyQuaternion(plane.quat);
    this._tmpFwd.set(0, 0, 1).applyQuaternion(plane.quat);
    const gx = plane.gx + (isTail ? -this._tmpFwd.x * 6.2 : this._tmpRight.x * sideSign * 4.5);
    const gy = plane.gy + (isTail ? -this._tmpFwd.y * 6.2 + 1.4 : this._tmpRight.y * sideSign * 4.5);
    const gz = plane.gz + (isTail ? -this._tmpFwd.z * 6.2 : this._tmpRight.z * sideSign * 4.5);
    this.world.toLocal(gx, gy, gz, m.position);
    m.quaternion.copy(plane.quat);
    this.scene.add(m);
    this.activeDebris.push({
      mesh: m, gx, gy, gz,
      vx: (plane.vx || 0) * 0.55 + (isTail ? -this._tmpFwd.x * 8 : this._tmpRight.x * sideSign * 14),
      vy: (plane.vy || 0) * 0.55 + 7.5,
      vz: (plane.vz || 0) * 0.55 + (isTail ? -this._tmpFwd.z * 8 : this._tmpRight.z * sideSign * 14),
      rx: 4.5, ry: 3.2 * (sideSign || 1), rz: 6.5 * (sideSign || 1),
      flaming: true, trailCd: 0, life: 7.5
    });
    if (game && game.particles) {
      game.particles.emitCrashBurst(gx, gy, gz, 2.8, "rock", game.weather ? game.weather.weather : "clear");
    }
  }

  damageLocalPlane(dmg, sourceName, game, targetModKey = null) {
    const ap = this.activePlane;
    if (!ap) return;
    if (!ap.modules) {
      const initM = this._createPlaneModules(ap.id, ap.spec);
      ap.modules = initM.mods;
      ap.specialModKey = initM.specialKey;
      ap.specialModLabel = initM.specialLabel;
      ap.isTwinEng = initM.isTwin;
    }

    const mods = ap.modules;
    const arm = (ap.spec.armor && ap.spec.armor.front) || 10;
    const modDmg = Math.max(10, dmg * (1.22 - Math.min(0.45, arm / 95)));

    // Pick hit module (explicit target OR weighted random hit across intact modules!)
    let hitKey = (targetModKey && mods[targetModKey]) ? targetModKey : null;
    if (!hitKey) {
      const weights = {
        wingL: 16, wingR: 16, wingLOut: 18, wingROut: 18,
        engineL: 16, engineR: 16,
        engine1: 11, engine2: 11, engine3: 11, engine4: 11, engine5: 11, engine6: 11,
        fuelTank: 14, tail: 13, guns: 10, pilot: 5
      };
      if (ap.specialModKey) weights[ap.specialModKey] = 14;
      const pool = [];
      let totalW = 0;
      for (const mk in mods) {
        if (mods[mk].hp <= 0) continue;
        const w = weights[mk] || 10;
        pool.push({ k: mk, w });
        totalW += w;
      }
      if (pool.length === 0) {
        this._crashPlane(ap, `AIRFRAME DESTROYED BY ${sourceName}`, game);
        return;
      }
      let r = Math.random() * totalW;
      hitKey = pool[0].k;
      for (let i = 0; i < pool.length; i++) {
        r -= pool[i].w;
        if (r <= 0) { hitKey = pool[i].k; break; }
      }
    }

    // Special Module: Su-25 / Mi-24 Ti-6Al-4V Armored Pilot Tub absorbs 80% of Pilot hits!
    let extraNote = "";
    if (hitKey === "pilot" && mods.titaniumTub && mods.titaniumTub.hp > 0) {
      const absorbed = modDmg * 0.80;
      mods.titaniumTub.hp = Math.max(0, mods.titaniumTub.hp - absorbed);
      mods.pilot.hp = Math.max(0, mods.pilot.hp - modDmg * 0.20);
      extraNote = ` (🛡 Armored Tub absorbed 80%! Tub: ${Math.round(mods.titaniumTub.hp)}%)`;
    } else {
      const prevHp = mods[hitKey].hp;
      mods[hitKey].hp = Math.max(0, prevHp - modDmg);
      // Outboard or Inboard Wing sheared off visually + cascade to attached outer engines!
      if ((hitKey === "wingLOut" || hitKey === "wingROut") && prevHp > 0 && mods[hitKey].hp <= 0) {
        this._spawnDetachedWingDebris(ap, hitKey === "wingLOut" ? 1 : -1, game);
        for (const ek in mods) { if (mods[ek].wing === hitKey) mods[ek].hp = 0; }
        extraNote = " — OUTER WING SECTION TORN OFF! Inboard wing intact — counter-roll & fly home!";
      } else if ((hitKey === "wingL" || hitKey === "wingR") && prevHp > 0 && mods[hitKey].hp <= 0) {
        this._spawnDetachedWingDebris(ap, hitKey === "wingL" ? 1 : -1, game);
        const outKey = hitKey === "wingL" ? "wingLOut" : "wingROut";
        if (mods[outKey]) mods[outKey].hp = 0;
        for (const ek in mods) { if (mods[ek].wing === hitKey || mods[ek].wing === outKey) mods[ek].hp = 0; }
        extraNote = " — WING TORN OFF! Counter-roll & keep speed up to limp home!";
      } else if (hitKey === "tail" && prevHp > 0 && mods.tail.hp <= 0) {
        this._spawnDetachedWingDebris(ap, 0, game);
        extraNote = " — RUDDER & TAIL FIN SHEARED OFF! Severely degraded yaw/pitch!";
      } else if (hitKey === "fuelTank" && mods[hitKey].hp < 65) {
        extraNote = " — ⛽ FUEL TANK PUNCTURED & LEAKING!";
      } else if (mods[hitKey].isEngine && mods[hitKey].hp <= 0) {
        let aliveEng = 0, totalEng = 0;
        for (const ek in mods) { if (mods[ek].isEngine) { totalEng++; if (mods[ek].hp > 0) aliveEng++; } }
        extraNote = aliveEng > 0
          ? ` — 🔥 ENGINE DEAD! ${aliveEng}/${totalEng} engines online — fly home!`
          : " — 🔥 ALL ENGINES DEAD! Dead-stick glide!";
      } else if (hitKey === "guns" && mods[hitKey].hp <= 0) {
        extraNote = " — 🚫 WEAPONS OFFLINE!";
      }
    }

    const avgIntegrity = this.recomputePlaneIntegrity(ap);
    const modObj = mods[hitKey];
    if (game) {
      game.cameraShake = Math.max(game.cameraShake || 0, modObj.hp <= 0 ? 0.72 : 0.42);
      if (game.audio && game.audio.playFlakBurst) game.audio.playFlakBurst(0.92);
      if (game.progression) game.progression.unlock("plane_hit_first");
      if (game.ui) {
        game.ui.toast(`⚠ ${modObj.label.toUpperCase()} HIT by ${sourceName}! (${Math.round(modObj.hp)}%)${extraNote}`, true);
      }
      // Realistic catastrophic failure triggers (instead of arbitrary flat HP = 0!)
      if (mods.pilot && mods.pilot.hp <= 0) {
        this._crashPlane(ap, `PILOT KNOCKED OUT BY ${sourceName}`, game);
      } else if (mods.wingL && mods.wingR && mods.wingL.hp <= 0 && mods.wingR.hp <= 0) {
        this._crashPlane(ap, `BOTH WINGS SHEARED OFF BY ${sourceName}`, game);
      } else if (avgIntegrity < 0.12) {
        this._crashPlane(ap, `CATASTROPHIC AIRFRAME BREAKUP (${sourceName})`, game);
      }
    }
  }

  // ==========================================================================
  // MILITARY AIRCRAFT WEAPONS: LMB CANNON (HITS MECHAS TOO!) + RMB AAM / AGM!
  // ==========================================================================
  fireCannon(plane, game) {
    if (!plane || !plane.spec.military || !plane.spec.cannonCal) return;
    if (plane.cannonCd > 0) return;
    if (plane.modules && plane.modules.guns) {
      if (plane.modules.guns.hp <= 0) {
        plane.cannonCd = 0.55;
        if (game && game.ui) game.ui.toast("🚫 WEAPONS / GUNS DESTROYED! Repair at an Airstrip Hangar!", true);
        return;
      }
      if (plane.modules.guns.hp < 35 && Math.random() < 0.32) {
        plane.cannonCd = 0.25;
        if (game && game.ui) game.ui.toast("⚠ CANNON JAMMED (Weapons damaged!)", true);
        return;
      }
    }
    if (plane.ammoCannon <= 0) {
      plane.cannonCd = 0.4;
      if (game && game.ui) game.ui.toast("Cannon ammo depleted! Rearm at any Airstrip Hangar.", true);
      return;
    }
    plane.ammoCannon--;
    plane.cannonCd = 60 / Math.max(240, plane.spec.cannonRpm || 720);
    if (game && game.progression) game.progression.unlock("air_strike");

    this._tmpFwd.set(0, 0, 1).applyQuaternion(plane.quat).normalize();
    let ox, oy, oz;
    const ud = plane.mesh && plane.mesh.userData;
    if (ud && ud.gunMuzzles && ud.gunMuzzles.length > 0) {
      plane._gunMuzzleIdx = ((plane._gunMuzzleIdx || 0) + 1) % ud.gunMuzzles.length;
      const mz = ud.gunMuzzles[plane._gunMuzzleIdx];
      if (plane.mesh) {
        plane.mesh.updateMatrixWorld(true);
        plane.mesh.localToWorld(this._tmpV1.set(mz.x, mz.y, mz.z));
        ox = this._tmpV1.x + (this.world.originX || 0);
        oy = this._tmpV1.y;
        oz = this._tmpV1.z + (this.world.originZ || 0);
      } else {
        this._tmpV1.set(mz.x, mz.y, mz.z).applyQuaternion(plane.quat);
        ox = plane.gx + this._tmpV1.x;
        oy = plane.gy + this._tmpV1.y;
        oz = plane.gz + this._tmpV1.z;
      }
    } else {
      ox = plane.gx + this._tmpFwd.x * 8.6;
      oy = plane.gy + this._tmpFwd.y * 8.6 - 0.4;
      oz = plane.gz + this._tmpFwd.z * 8.6;
    }
    const spread = 0.011;
    let aimX = this._tmpFwd.x, aimY = this._tmpFwd.y, aimZ = this._tmpFwd.z;
    // Mouse / Camera-Crosshair Gimbal Aiming for Armed Gunship Helicopters (Mi-24P, UH-60Z, Ka-52M)!
    if (plane.spec.isHelicopter && game && game.camera) {
      this._tmpV2.set(0, 0, -1).applyQuaternion(game.camera.quaternion).normalize();
      this._tmpQ.copy(plane.quat).invert();
      this._tmpV3.copy(this._tmpV2).applyQuaternion(this._tmpQ).normalize();
      // Clamp to realistic chin/cheek gunship turret cone: ±55° azimuth, -52°..+20° elevation
      let az = Math.atan2(this._tmpV3.x, Math.max(0.05, this._tmpV3.z));
      let el = Math.asin(Math.max(-1, Math.min(1, this._tmpV3.y)));
      az = Math.max(-0.96, Math.min(0.96, az));
      el = Math.max(-0.90, Math.min(0.35, el));
      const cEl = Math.cos(el);
      this._tmpV3.set(Math.sin(az) * cEl, Math.sin(el), Math.cos(az) * cEl).applyQuaternion(plane.quat).normalize();
      aimX = this._tmpV3.x; aimY = this._tmpV3.y; aimZ = this._tmpV3.z;
    }
    const dx = aimX + (Math.random() - 0.5) * spread;
    const dy = aimY + (Math.random() - 0.5) * spread;
    const dz = aimZ + (Math.random() - 0.5) * spread;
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
    // Check direct Bastion-140 Fortress Installation / Patrol Drone hit!
    const fHit = (game && game.aiFortress) ? game.aiFortress.checkProjectileHit(ox, oy, oz, rx, ry, rz, bestT, plane.spec.cannonCal * 1.45, plane.spec.cannonCal, game) : null;
    if (fHit) { bestT = fHit.t; hitRemote = null; }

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
      if (game.particles) {
        game.particles.emitRGB(ox, oy, oz, (plane.vx || 0) + rx * 14, (plane.vy || 0) + ry * 14, (plane.vz || 0) + rz * 14, 1.0, 0.85, 0.35, 0.14, 0.0, 0.95);
      }
      if (game.audio) {
        if (game.audio.playPlaneCannon) {
          game.audio.playPlaneCannon(plane.spec.cannonCal, game.planeCamMode === 1, 0, 1.0);
        } else if (plane.spec.cannonCal >= 25 && game.audio.playShilka23mm) game.audio.playShilka23mm();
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
    if (plane.modules && plane.modules.guns && plane.modules.guns.hp <= 0) {
      plane.ordnanceCd = 0.65;
      if (game && game.ui) game.ui.toast("🚫 WEAPONS PYLONS DESTROYED! Repair at an Airstrip Hangar!", true);
      return;
    }

    const locked = this.getLockedTarget();
    let kind = "AGM";
    if (plane.missileMode === "AAM") kind = "AAM";
    else if (plane.missileMode === "AGM") kind = "AGM";
    else {
      if (locked && locked.kind === "AIR" && plane.ammoAAM > 0) kind = "AAM";
      else if (locked && (locked.kind === "GND" || locked.kind === "KAIJU") && plane.ammoAGM > 0) kind = "AGM";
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

    const guideTarget = (locked && (locked.kind === "KAIJU" || (kind === "AAM" && locked.kind === "AIR") || (kind === "AGM" && locked.kind === "GND"))) ? locked : null;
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
    const pa = this._getSharedProjectileAssets();
    const grp = new THREE.Group();
    const isAam = (kind === "AAM");
    const body = new THREE.Mesh(isAam ? pa.aamBodyGeo : pa.agmBodyGeo, isAam ? pa.aamBodyMat : pa.agmBodyMat);
    body.rotation.x = Math.PI * 0.5; grp.add(body);
    const flame = new THREE.Mesh(isAam ? pa.aamFlameGeo : pa.agmFlameGeo, isAam ? pa.aamFlameMat : pa.agmFlameMat);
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
          const yAimOff = (ref.kind === "godzilla") ? 32.0 : (ref.kind === "sandworm" ? 8.0 : 4.5);
          ty = (ref.gy !== undefined ? ref.gy : (ref.y !== undefined ? ref.y : this.world.getTerrainInfo(tx, tz, false).height)) + yAimOff;
          tgtValid = true;
        } else if (m.targetRef.source === "ocean_cryptid" && ref && ref.state !== "dormant" && ref.mesh && ref.mesh.visible) {
          const seaL0 = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
          tx = ref.gx || 0;
          tz = ref.gz || 0;
          ty = seaL0 + (m.targetRef.id === "sea:yamato" ? 16.0 : 5.0);
          tgtValid = true;
        } else if (m.targetRef.source === "police" && ref && !ref.dead) {
          tx = ref.gx || 0;
          tz = ref.gz || 0;
          ty = (ref.gy !== undefined ? ref.gy : this.world.getTerrainInfo(tx, tz, false).height) + 1.5;
          tgtValid = true;
        } else if ((m.targetRef.source === "fortress_inst" || m.targetRef.source === "fortress_drone") && ref && !ref.dead) {
          tx = ref.gx || 0;
          ty = (ref.gy || 0) + (m.targetRef.source === "fortress_inst" ? 3.0 : 0);
          tz = ref.gz || 0;
          tgtValid = true;
        }
      }

      if (m.kind === "AAM" && this.activeFlares.length > 0 && !m.spoofedByFlare && m.life < 10.8) {
        const ecmMod = (this.activePlane && this.activePlane.modules && this.activePlane.modules.ecmPod) ? this.activePlane.modules.ecmPod : null;
        const flareSpoofR = (ecmMod && ecmMod.hp < 40) ? 45 : (ecmMod && ecmMod.hp > 70 ? 125 : 95);
        for (let f = 0; f < this.activeFlares.length; f++) {
          const fl = this.activeFlares[f];
          if (Math.hypot(fl.gx - m.gx, fl.gy - m.gy, fl.gz - m.gz) < flareSpoofR) {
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
        const prox = (m.targetRef && (m.targetRef.kind === "KAIJU" || m.targetRef.source === "ocean_cryptid")) ? 32.0 : ((m.targetRef && m.targetRef.source === "mecha") ? 22.0 : (m.kind === "AAM" ? 16.5 : 12.5));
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
          } else if (directTarget && directTarget.source === "mecha" && game.savannaMechas && game.savannaMechas.checkProjectileHit) {
            game.savannaMechas.checkProjectileHit(m.gx - dirX * 14, hitY - dirY * 14, m.gz - dirZ * 14, dirX, dirY, dirZ, 75, 152, game.particles, game.audio, game);
            if (game.showCombatHitmarker) game.showCombatHitmarker("crit", "ATGM HIT MECHA!");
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
                game.ui.toast("☢ AIRSTRIKE DIRECT HIT! Tetsujira staggered by missile salvo!");
              }
            }
          }
          if (game._hitOceanCryptids) game._hitOceanCryptids(m.gx, hitY, m.gz, m.kind === "AGM" ? 72 : 45);
          if (m.kind === "AGM" && game.gasStations) game.gasStations.checkProjectileHit(m.gx, hitY, m.gz, 18.0, game, false);
          if (game.townNpcs && game.townNpcs.applyExplosionBlast) {
            game.townNpcs.applyExplosionBlast(m.gx, hitY, m.gz, m.kind === "AGM" ? 26.0 : 14.0, 1.45, game.audio, game.particles, game.ui, game, m.kind === "AGM" ? "Air-to-Ground Missile" : "Air-to-Air Missile");
          }
          if (game._damageMilitiaPatrolsAt) game._damageMilitiaPatrolsAt(m.gx, hitY, m.gz, m.kind === "AGM" ? 24.0 : 14.0, 140);
          if (game.aiFortress && game.aiFortress.applyExplosionAt) {
            game.aiFortress.applyExplosionAt(m.gx, hitY, m.gz, m.kind === "AGM" ? 26.0 : 18.0, m.kind === "AGM" ? 265 : 145, game);
          }
          if (m.kind === "AGM" && game._applyIncomingOrdnanceDamage) {
            game._applyIncomingOrdnanceDamage(m.gx, hitY, m.gz, "rocket122", 155, true, m.ox, m.oy, m.oz, null);
          }
        } else if (!m.fromLocal && game && directTarget && directTarget.source === "local_plane" && this.activePlane) {
          this.damageLocalPlane(m._fortressSam ? 32 : 54, m._fortressSam ? "BASTION-140 SAM MISSILE" : "INCOMING AAM", game);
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
      if (p.spawnGrace > 0) p.spawnGrace = Math.max(0, p.spawnGrace - stepDt);

      // Process Cascading 5-Flare Salvo!
      if (p.flareSalvoLeft > 0) {
        p.flareSalvoTimer -= stepDt;
        if (p.flareSalvoTimer <= 0) {
          const sideSign = (p.flareSalvoLeft % 2 === 0) ? -1 : 1;
          this._ejectSingleFlare(p, sideSign, game);
          p.flareSalvoLeft--;
          p.flareSalvoTimer = 0.052;
        }
      }

      let ctrlRoll = 0, ctrlPitch = 0, ctrlYaw = 0, braking = false;
      const prevGx = p.gx, prevGy = p.gy, prevGz = p.gz;
      const prevSpeedMs = p.speedMs || 0;
      const mods = p.modules || null;
      // Split-wing modularity (An-225 has Inboard 62% + Outboard 38% per side; standard planes use single wingL/wingR)
      const wLInF = (mods && mods.wingL) ? (mods.wingL.hp / 100) : 1.0;
      const wRInF = (mods && mods.wingR) ? (mods.wingR.hp / 100) : 1.0;
      const wLFrac = (mods && mods.wingLOut) ? (wLInF > 0 ? (0.62 * wLInF + 0.38 * (mods.wingLOut.hp / 100)) : 0) : wLInF;
      const wRFrac = (mods && mods.wingROut) ? (wRInF > 0 ? (0.62 * wRInF + 0.38 * (mods.wingROut.hp / 100)) : 0) : wRInF;
      const wingLiftFrac = (wLFrac + wRFrac) * 0.5;

      // Generalized N-engine thrust & lever-arm-weighted asymmetric yaw torque (1, 2, 4, or 6 individual engines!)
      let avgEngFrac = 1.0;
      let engAsymTorque = 0.0;
      let engLFrac = 1.0;
      let engRFrac = 1.0;
      if (mods) {
        let engSum = 0, engCnt = 0, asymSum = 0;
        for (const ek in mods) {
          const em = mods[ek];
          if (em && em.isEngine) {
            const ef = Math.max(0, em.hp / 100);
            engSum += ef;
            engCnt++;
            asymSum += ef * (em.side || 0) * (em.arm || 0.6);
            if ((em.side || 0) >= 0) engLFrac = Math.min(engLFrac, ef);
            if ((em.side || 0) <= 0) engRFrac = Math.min(engRFrac, ef);
          }
        }
        if (engCnt > 0) {
          avgEngFrac = engSum / engCnt;
          engAsymTorque = asymSum / Math.max(1, engCnt * 0.5);
        }
      }
      const tailFrac = (mods && mods.tail) ? (mods.tail.hp / 100) : 1.0;
      const fuelTankFrac = (mods && mods.fuelTank) ? (mods.fuelTank.hp / 100) : 1.0;
      const liftFanFrac = (mods && mods.liftFan) ? (mods.liftFan.hp / 100) : 1.0;
      const oilCoolerFrac = (mods && mods.oilCooler) ? (mods.oilCooler.hp / 100) : 1.0;
      const tvcFrac = (mods && mods.tvcCore) ? (mods.tvcCore.hp / 100) : 1.0;
      const pontoonFrac = (mods && mods.pontoons) ? (mods.pontoons.hp / 100) : 1.0;
      const avionicsFrac = (mods && mods.avionics) ? (mods.avionics.hp / 100) : 1.0;
      const cftFrac = (mods && mods.cftRadar) ? (mods.cftRadar.hp / 100) : 1.0;

      if (p.vtolMode && sp.vtol && mods && mods.liftFan && liftFanFrac <= 0) {
        p.vtolMode = false;
        if (isActive && game && game.ui) game.ui.toast("⚠ VTOL LIFT-FAN DESTROYED! Hover offline — fly conventionally!", true);
      }
      const vtolLifting = !!(isActive && p.vtolMode && sp.vtol && p.fuel > 0 && p.throttle > 0.50 && liftFanFrac > 0.20 && avgEngFrac > 0.10);

      if (isActive && input) {
        ctrlRoll = input.roll || 0;
        ctrlPitch = input.pitch || 0;
        ctrlYaw = input.yaw || 0;
        braking = !!input.brake;
        p._lastCtrlRoll = ctrlRoll;
        p._lastCtrlPitch = ctrlPitch;
        p._lastCtrlYaw = ctrlYaw;

        // Fuel Check, Realistic Consumption + Punctured Fuel Tank / CFT Leak!
        if (p.fuel <= 0) {
          p.fuel = 0;
          p.throttle = Math.max(0, p.throttle - 0.8 * stepDt);
          if (p.vtolMode) {
            p.vtolMode = false;
            if (game && game.ui) game.ui.toast("⚠ VTOL HOVER LOST — Fuel exhausted! Glide carefully!", true);
          }
        } else {
          const thrDelta = (input.thrUp ? 0.58 : 0) - (input.thrDown ? 0.68 : 0);
          let maxThr = sp.engineType === "afterburner" ? 1.15 : 1.0;
          // Special Module: An-2 Oil Cooler overheating limits radial throttle!
          if (mods && mods.oilCooler && oilCoolerFrac < 0.50) maxThr = Math.min(maxThr, 0.58 + oilCoolerFrac * 0.45);
          p.throttle = Math.max(0, Math.min(maxThr, p.throttle + thrDelta * stepDt));
          const abMult = p.throttle > 1.0 ? 2.6 : 1.0;
          let burn = (sp.fuelBurnPerSec || 2.0) * (0.08 + p.throttle * 0.92) * abMult * stepDt;
          // Punctured fuel tank OR damaged F-15E CFT actively leaks fuel!
          if (fuelTankFrac < 0.65) burn += (sp.fuelBurnPerSec || 2.0) * (1.0 - fuelTankFrac / 0.65) * 4.2 * stepDt;
          if (mods && mods.cftRadar && cftFrac < 0.45) burn += (sp.fuelBurnPerSec || 2.0) * 1.4 * stepDt;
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

        if (sp.isHelicopter) {
          // v29.9 REWORKED HELICOPTER FLIGHT DYNAMICS (True 3D Rotor-Disk Thrust Vector + SAS + ETL + Ground Effect!)
          // Default plane controls:
          //   W / S        = Collective Up / Down (0.50 = hover neutral)
          //   ArrowUp/Down = Cyclic Nose Down (accelerate forward) / Nose Up (flare, brake, reverse)
          //   ArrowL / R   = Cyclic Bank Left / Right (strafe at low speed, coordinated turn at cruise)
          //   A / D        = Tail Rotor Yaw Left / Right
          //   Space        = Auto-Hover Stabilizer & Airbrake
          const hasPwr = (p.fuel > 0);
          const heliPwr = hasPwr ? Math.max(0.22, 0.35 + 0.65 * avgEngFrac) : 0.0;
          const tailAuthH = 0.35 + 0.65 * tailFrac;

          if (p.heliPitch === undefined) {
            this._tmpE.setFromQuaternion(p.quat, "YXZ");
            p.heliPitch = this._tmpE.x || 0;
            p.heliRoll  = this._tmpE.z || 0;
            p.heliYaw   = this._tmpE.y || 0;
          }

          const hSpdNow = Math.hypot(p.vx, p.vz);
          const maxMsH = (sp.maxKmh || 280) / 3.6;

          if (p.onGround) {
            // Stay planted cleanly on landing gear while spooling up collective!
            p.heliPitch += (0 - p.heliPitch) * Math.min(1, stepDt * 7.0);
            p.heliRoll  += (0 - p.heliRoll)  * Math.min(1, stepDt * 7.0);
            p.heliYaw   += (ctrlYaw * 0.65 * tailAuthH) * stepDt;
            p.vx *= Math.exp(-6.5 * stepDt);
            p.vz *= Math.exp(-6.5 * stepDt);
            if (hasPwr && p.throttle > 0.51) {
              p.onGround = false;
              p.vy = Math.max(p.vy, (p.throttle - 0.48) * 14.0 * heliPwr);
            }
          } else {
            // 1. CYCLIC PITCH & ROLL with Smooth Stability Augmentation (SAS)
            const maxPitch = braking ? 0.06 : 0.44; // ~25° nose down/up
            const maxBank  = braking ? 0.06 : 0.60; // ~34° bank
            const tgtPitch = braking ? 0 : (ctrlPitch * maxPitch);
            const tgtRoll  = braking ? 0 : (ctrlRoll  * maxBank);
            const respP = braking ? 7.0 : (Math.abs(ctrlPitch) > 0.05 ? 4.8 : 2.6);
            const respR = braking ? 7.0 : (Math.abs(ctrlRoll)  > 0.05 ? 5.2 : 2.8);
            p.heliPitch += (tgtPitch - p.heliPitch) * Math.min(1, stepDt * respP);
            p.heliRoll  += (tgtRoll  - p.heliRoll)  * Math.min(1, stepDt * respR);

            // 2. TAIL ROTOR YAW + COORDINATED BANK TURN AT CRUISE SPEED
            const cruiseBlend = Math.min(1.0, hSpdNow / 24.0);
            const bankTurnYaw = -Math.sin(p.heliRoll) * (sp.turnRate || 1.55) * 0.95 * cruiseBlend;
            const pedalYaw    = ctrlYaw * (sp.turnRate || 1.55) * (1.28 - 0.35 * cruiseBlend) * tailAuthH;
            p.heliYaw += (pedalYaw + bankTurnYaw) * stepDt;

            this._tmpQ.setFromEuler(this._tmpE.set(p.heliPitch, p.heliYaw, p.heliRoll, "YXZ"));
            p.quat.slerp(this._tmpQ, Math.min(1, stepDt * 12.0));

            // 3. TRUE 3D ROTOR-DISK THRUST VECTOR ALONG LOCAL +Y MAST!
            // ArrowUp (ctrlPitch > 0) pitches nose DOWN -> local +Y tilts FORWARD (+Z) -> smooth forward flight!
            // ArrowDown (ctrlPitch < 0) pitches nose UP -> local +Y tilts BACKWARD (-Z) -> flare/brake/reverse!
            this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat).normalize();
            const gAcc = 19.6;
            const aglNow = Math.max(0, p.agl || 0);
            const groundEffect = aglNow < 9.0 ? (1.0 + (1.0 - aglNow / 9.0) * 0.14) : 1.0;
            const etlBoost = 1.0 + Math.min(0.20, (hSpdNow / 26.0) * 0.20); // Effective Translational Lift!

            if (hasPwr) {
              // Auto-hover collective stabilization when holding Spacebar
              if (braking) {
                p.throttle += (0.50 - p.throttle) * Math.min(1, stepDt * 3.8);
              }
              const tiltCos = Math.max(0.72, this._tmpUp.y);
              // Collective mapping: 0.50 = hover neutral (1.0g), 1.0 = ~1.88g strong climb, 0.0 = ~0.22g controlled descent
              const collScale = (p.throttle >= 0.50)
                ? (1.0 + (p.throttle - 0.50) * 1.76)
                : (0.22 + (p.throttle / 0.50) * 0.78);
              const totalLiftAcc = (gAcc / tiltCos) * collScale * heliPwr * groundEffect * etlBoost;

              // Vertical acceleration + gentle hover deadband damping near 50% collective
              let ay = totalLiftAcc * this._tmpUp.y - gAcc;
              const inHoverBand = Math.abs(p.throttle - 0.50) < 0.055;
              const vDamp = braking ? 4.2 : (inHoverBand ? 2.8 : 0.95);
              p.vy = (p.vy + ay * stepDt) * Math.exp(-vDamp * stepDt);

              // Horizontal rotor-disk thrust vector!
              const horizBoost = 1.55 + ((sp.accel || 30) - 24) * 0.025;
              const ax = braking ? 0 : (this._tmpUp.x * totalLiftAcc * horizBoost);
              const az = braking ? 0 : (this._tmpUp.z * totalLiftAcc * horizBoost);
              const dragLin = braking ? 3.9 : 0.34;
              const dragQuad = braking ? 0.02 : (0.0085 * (hSpdNow / Math.max(10, maxMsH)));
              const dragTotal = dragLin + dragQuad * hSpdNow;
              p.vx += (ax - p.vx * dragTotal) * stepDt;
              p.vz += (az - p.vz * dragTotal) * stepDt;
            } else {
              // Fuel-out Autorotation: survivable cushioned descent instead of brick nose-dive!
              p.vy = Math.max(-9.5, p.vy - 6.8 * stepDt);
              p.vx *= Math.exp(-0.55 * stepDt);
              p.vz *= Math.exp(-0.55 * stepDt);
            }

            const newHSpd = Math.hypot(p.vx, p.vz);
            if (newHSpd > maxMsH) {
              const sc = maxMsH / newHSpd;
              p.vx *= sc; p.vz *= sc;
            }
          }

          p.gx += p.vx * stepDt; p.gy += p.vy * stepDt; p.gz += p.vz * stepDt;
          p.speedMs = Math.hypot(p.vx, p.vy, p.vz);
          p.speedKmh = p.speedMs * 3.6;
          p.gLoad = 1.0 + Math.min(1.8, Math.abs(p.heliRoll) * 1.45 + Math.max(0, p.vy) * 0.04);
          p.pitch = p.heliPitch; p.roll = p.heliRoll; p.yaw = p.heliYaw;
        } else if (p.vtolMode && sp.vtol && p.fuel > 0) {
          // FALKE-140 VTOL HOVER PHYSICS (Fixed runway liftoff + Lift-Fan & Engine Health Scaling!)
          this._tmpE.setFromQuaternion(p.quat, "YXZ");
          let yv = this._tmpE.y;
          yv += ((ctrlYaw || -ctrlRoll * 0.75) * 1.25 * (0.35 + 0.65 * tailFrac)) * stepDt;
          const tRoll = ctrlRoll * 0.28 + (wLFrac - wRFrac) * 0.18;
          const tPitch = ctrlPitch * 0.22;
          this._tmpQ.setFromEuler(this._tmpE.set(tPitch, yv, tRoll, "YXZ"));
          p.quat.slerp(this._tmpQ, Math.min(1, stepDt * 6.0));
          const vtolPwr = Math.max(0.12, liftFanFrac * (0.35 + 0.65 * avgEngFrac));
          const liftAcc = (p.throttle - 0.46) * 48.0 * vtolPwr;
          if (p.onGround && vtolLifting) {
            // Immediate clean breakaway from runway surface when throttling past 50% in VTOL Hover!
            p.onGround = false;
            p.vy = Math.max(p.vy, (p.throttle - 0.45) * 14.0 * vtolPwr);
          } else {
            p.vy = (p.vy + liftAcc * stepDt) * Math.exp(-1.85 * stepDt);
          }
          const fwdCmd = (ctrlPitch < 0 ? 1 : (ctrlPitch > 0 ? -1 : 0)) * 52 * vtolPwr;
          const sY = Math.sin(yv), cY = Math.cos(yv);
          const dragV = braking ? 3.8 : 1.4;
          p.vx += (sY * fwdCmd - p.vx * dragV) * stepDt;
          p.vz += (cY * fwdCmd - p.vz * dragV) * stepDt;
          p.gx += p.vx * stepDt; p.gy += p.vy * stepDt; p.gz += p.vz * stepDt;
          p.speedMs = Math.hypot(p.vx, p.vy, p.vz);
          p.speedKmh = p.speedMs * 3.6;
          p.gLoad = 1.0;
        } else {
          // TRUE 6-DOF QUATERNION AERODYNAMICS + PER-MODULE DAMAGE PHYSICS (Wings, Engines, Tail, Special Modules!)
          const tvcSpeedMult = (mods && mods.tvcCore && tvcFrac < 0.45) ? (0.80 + tvcFrac * 0.44) : 1.0;
          const tvcAgilMult  = (mods && mods.tvcCore && tvcFrac < 0.45) ? (0.68 + tvcFrac * 0.70) : 1.0;
          const maxMs = ((sp.maxKmh || 300) / 3.6) * tvcSpeedMult;
          const baseStallMs = (sp.stallKmh || 70) / 3.6;
          // Losing wing lift raises effective stall speed — keep speed high to limp home on one wing!
          const stallMs = baseStallMs / Math.max(0.46, Math.sqrt(Math.max(0.18, wingLiftFrac)));
          const takeoffMs = (sp.takeoffKmh || 95) / 3.6;

          const ctrlAuth = p.onGround
            ? Math.min(1, p.speedMs / Math.max(8, takeoffMs * 0.55))
            : Math.max(0.28, Math.min(1.05, p.speedMs / takeoffMs));
          const tailAuth = 0.24 + 0.76 * tailFrac;

          if (p.onGround) {
            // Ground Rollout: A/D steers nosewheel, ArrowDown rotates nose up for liftoff!
            const steer = ctrlYaw * (1.05 * Math.min(1, p.speedMs / 10 + 0.20)) * stepDt;
            this._tmpQ2.setFromAxisAngle(this._tmpUp.set(0, 1, 0), steer);
            p.quat.premultiply(this._tmpQ2).normalize();

            if (p.speedMs >= takeoffMs * 0.72 && ctrlPitch < 0) {
              const dp = ctrlPitch * sp.pitchRate * 0.62 * tailAuth * stepDt;
              this._tmpQ2.setFromAxisAngle(this._tmpRight.set(1, 0, 0), dp);
              p.quat.multiply(this._tmpQ2).normalize();
            }
            p.angRoll = 0; p.angPitch = 0; p.angYaw = 0; p.gLoad = 1.0;
          } else {
            // FULL 360° UNRESTRICTED FLIGHT ROTATIONS IN LOCAL AIRCRAFT FRAME!
            // Asymmetric wing damage creates real roll torque toward the damaged/missing wing:
            //   wingL lost (wLFrac=0, wRFrac=1) -> wingDiff = -1 -> rolls LEFT wing DOWN (negative Z).
            //   High-speed lifting-body jets can counter-roll and limp home; slow props / stalling jets spiral!
            const wingDiff = wLFrac - wRFrac;
            const wingRollTorque = wingDiff * (sp.military ? 1.32 : 1.72) * (0.65 + 0.35 * Math.min(1.2, stallMs / Math.max(12, p.speedMs)));
            // Multi-engine asymmetric engine-out yaw pull (weighted by wing lever arm for 2/4/6-engine aircraft!)
            const engYawPull = p.isTwinEng ? engAsymTorque * 0.34 * Math.max(0.15, p.throttle) : 0;
            // Tail/Avionics flutter when badly damaged
            const tailFlutter = (tailFrac < 0.45 ? Math.sin(performance.now() * 0.014) * (0.45 - tailFrac) * 0.55 : 0)
              + ((mods && mods.avionics && avionicsFrac < 0.40) ? Math.sin(performance.now() * 0.009) * 0.14 : 0);

            const rollCtrlScale = (0.35 + 0.65 * wingLiftFrac) * tvcAgilMult;
            const tRollRate  = ctrlRoll * (sp.rollRate || 2.2) * ctrlAuth * rollCtrlScale + wingRollTorque;
            const tPitchRate = ctrlPitch * (sp.pitchRate || 1.5) * ctrlAuth * tailAuth * tvcAgilMult + tailFlutter;
            const tYawRate   = ctrlYaw * (sp.turnRate || 1.1) * 0.72 * ctrlAuth * tailAuth + engYawPull;

            p.angRoll  += (tRollRate  - p.angRoll)  * Math.min(1, stepDt * 7.5);
            p.angPitch += (tPitchRate - p.angPitch) * Math.min(1, stepDt * 7.0);
            p.angYaw   += (tYawRate   - p.angYaw)   * Math.min(1, stepDt * 6.0);

            this._tmpQ2.setFromEuler(this._tmpE.set(p.angPitch * stepDt, p.angYaw * stepDt, p.angRoll * stepDt, "YXZ"));
            p.quat.multiply(this._tmpQ2).normalize();

            if (input.autopilotHold) {
              this._tmpE.setFromQuaternion(p.quat, "YXZ");
              this._tmpE.z *= Math.exp(-2.4 * stepDt);
              this._tmpE.x *= Math.exp(-1.5 * stepDt);
              p.quat.setFromEuler(this._tmpE);
            }

            this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat).normalize();
            this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat).normalize();
            const liftYawDelta = (this._tmpUp.x * this._tmpFwd.z - this._tmpUp.z * this._tmpFwd.x);
            this._tmpQ2.setFromAxisAngle(this._tmpV3.set(0, 1, 0), +liftYawDelta * (sp.turnRate || 1.1) * 0.95 * ctrlAuth * Math.max(0.35, wingLiftFrac) * stepDt);
            p.quat.premultiply(this._tmpQ2).normalize();

            const turnOmega = Math.abs(p.angPitch) + Math.abs(liftYawDelta) * 0.95;
            p.gLoad = Math.min(9.5, 1.0 + (turnOmega * p.speedMs) / 9.81 * 0.55);
          }

          this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat).normalize();
          this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat).normalize();

          // Thrust (scaled by Engine Module HP!), Drag (increased by missing wing / damaged pontoons), Gravity & Brakes!
          const gearDrag = p.gearDown ? 0.14 : 0.0;
          const dmgDrag = (1.0 - wingLiftFrac) * 0.22 + ((p.onWater && mods && mods.pontoons && pontoonFrac < 0.45) ? 0.55 : 0);
          const airbrakeDrag = p.airbraking ? 26.5 : 0.0;
          const wheelBrakeDrag = p.groundBraking ? 30.0 : 0.0;
          const gBleedDrag = (!p.onGround && p.gLoad > 1.35) ? Math.pow(p.gLoad - 1.2, 1.55) * 4.4 : 0.0;
          const effMaxMs = maxMs * Math.max(0.35, 1.0 - gearDrag - dmgDrag);
          const thrustAcc = (p.fuel > 0 ? p.throttle * (sp.accel || 24) * avgEngFrac : 0);
          const aeroDrag = (p.speedMs / Math.max(1, effMaxMs)) * (sp.accel || 24) * (0.88 + gearDrag + dmgDrag);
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
          // Reduced wing lift causes steady sink if airspeed isn't high enough to compensate!
          if (!p.onGround && wingLiftFrac < 0.85) {
            const liftSpdBoost = Math.min(1.0, p.speedMs / Math.max(15, stallMs * 1.35));
            sinkVy -= (1.0 - wingLiftFrac) * (1.0 - liftSpdBoost * 0.72) * 14.5;
          }
          if (!p.onGround && !p.vtolMode && p.speedMs < stallMs) {
            const axX = this._axisX || (this._axisX = new THREE.Vector3(1, 0, 0));
            const axZ = this._axisZ || (this._axisZ = new THREE.Vector3(0, 0, 1));
            const stallDef = Math.min(1.0, (stallMs - p.speedMs) / Math.max(1, stallMs));
            sinkVy -= stallDef * 21.0;
            if (this._tmpFwd.y > -0.62) {
              this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat);
              const invSign = this._tmpUp.y >= -0.05 ? 1 : -1;
              const noseDropRate = (0.38 + stallDef * 1.15) * stepDt * invSign;
              this._tmpQ.setFromAxisAngle(axX, noseDropRate);
              p.quat.multiply(this._tmpQ);
            }
            const buffetRoll = Math.sin(performance.now() * 0.011 + p.gx * 0.05) * stallDef * 0.55 * stepDt;
            this._tmpQ.setFromAxisAngle(axZ, buffetRoll);
            p.quat.multiply(this._tmpQ).normalize();
            this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat).normalize();
            if (this._stallBeepCd <= 0 && game && game.audio && game.audio.playStallBeep) {
              game.audio.playStallBeep();
              this._stallBeepCd = 0.45;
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

      // 1. SWEPT MECHA & SOLID BUILDING COLLISIONS (Substepped to prevent Mach 2.4 tunneling; includes pilotless airborne planes!)
      const checkCol = (isActive || !p.onGround) && (p.spawnGrace || 0) <= 0 && !p.crashed;
      if (checkCol) {
        const moveDist = Math.hypot(p.gx - prevGx, p.gy - prevGy, p.gz - prevGz);
        const colSteps = Math.max(1, Math.min(6, Math.ceil(moveDist / 6.0)));
        const hasMecha = !!(game && game.savannaMechas && game.savannaMechas.checkPlaneCollision);
        const hasBldg = !!(this.world && this.world.getNearbyBuildingColliders);
        const pRad = Math.max(3.8, (sp.wingspan || 11.0) * 0.32);
        const bCols = hasBldg
          ? this.world.getNearbyBuildingColliders((prevGx + p.gx) * 0.5, (prevGz + p.gz) * 0.5, pRad + moveDist * 0.5 + 4.0)
          : null;
        let crashedCol = false;
        for (let cs = 1; cs <= colSteps; cs++) {
          const t = cs / colSteps;
          const sx = prevGx + (p.gx - prevGx) * t;
          const sy = prevGy + (p.gy - prevGy) * t;
          const sz = prevGz + (p.gz - prevGz) * t;
          if (hasMecha) {
            const hitM = game.savannaMechas.checkPlaneCollision(sx, sy, sz, 6.5, game.particles, game.audio, game);
            if (hitM) {
              p.gx = sx; p.gy = sy; p.gz = sz;
              this._crashPlane(p, `COLLISION WITH ${hitM.name || "EINHEIT TITAN"}`, game);
              crashedCol = true;
              break;
            }
          }
          if (bCols && bCols.length > 0) {
            let hitB = null;
            for (let bi = 0; bi < bCols.length; bi++) {
              const b = bCols[bi];
              if (sy - 1.6 > b.yMax || sy + 2.2 < b.yMin) continue;
              if (sx + pRad < b.minX || sx - pRad > b.maxX) continue;
              if (sz + pRad < b.minZ || sz - pRad > b.maxZ) continue;
              hitB = b;
              break;
            }
            if (hitB) {
              p.gx = sx; p.gy = sy; p.gz = sz;
              this._crashPlane(p, `COLLISION WITH ${(hitB.label || "BUILDING").toUpperCase()}`, game);
              crashedCol = true;
              break;
            }
          }
        }
        if (crashedCol) continue;
      }

      // 2. GROUND, WATER SURFACE, UNEVEN SLOPE ALIGNMENT, OLEO SUSPENSION & DESTRUCTIVE CRASH CHECK!
      const gInfo = this.world.getTerrainInfo(p.gx, p.gz, false);
      const nextGroundY = gInfo.height;
      const rc = this.world.getRiverChannel ? this.world.getRiverChannel(p.gx, p.gz) : null;
      const overRiver = !!(rc && rc.seg && rc.dist < rc.seg.halfWidth + 1.5 && nextGroundY < rc.waterY + 0.25);
      const overRiverFx = !!(rc && rc.seg && rc.dist < rc.seg.halfWidth + 14);
      const overOcean = (nextGroundY < seaL - 0.25);
      const overWater = overOcean || overRiver;
      const overWaterFx = overOcean || overRiverFx;
      const waterSurfY = (overRiver || overRiverFx) ? Math.max(seaL, rc.waterY) : seaL;
      // Always clamp surface height to water level over ocean/rivers so non-amphibious planes cannot fly underwater!
      const nextSurfY = overWater ? Math.max(nextGroundY, waterSurfY + (sp.amphibious ? 0.15 : 0.0)) : nextGroundY;
      // v21.0.4 Exact 3-point taildragger height offset (-0.34m at rest -> +0.09m as tail lifts on takeoff roll!)
      let tdHOff = 0;
      if (sp.isTaildragger && p.gearDown) {
        const toMsTd = (sp.takeoffKmh || 76) / 3.6;
        const tailLiftTd = Math.max(0, Math.min(1, (p.speedMs - toMsTd * 0.42) / (toMsTd * 0.44)));
        tdHOff = -0.34 * (1.0 - tailLiftTd) + 0.09 * tailLiftTd;
      }
      const floorY = nextSurfY + (p.gearDown ? (sp.gearHeight + tdHOff) : (sp.amphibious ? 1.85 : 1.05));
      p.agl = Math.max(0, p.gy - floorY);

      const groundSnapTol = p.onGround ? 0.55 : 0.14;
      if (p.gy <= floorY + groundSnapTol && !vtolLifting && p.vy <= 0.35) {
        const impactVy = Math.abs(p.vy);
        this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat);
        const invertedHit = (this._tmpUp.y < 0.35);

        // REAL CRASH CONDITIONS (Respect 1.5s spawnGrace so freshly spawned planes never explode on runway!)
        if (!p.onGround && !(p.spawnGrace > 0)) {
          if (!isActive) {
            this._crashPlane(p, "PILOTLESS CRASH", game);
            continue;
          }
          if (overWater && (!sp.amphibious || (mods && mods.pontoons && pontoonFrac < 0.30))) {
            this._crashPlane(p, sp.amphibious ? "PONTOONS DESTROYED — WATER FLOODING" : "WATER IMPACT", game);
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
            if (mods && ((mods.wingL && mods.wingL.hp <= 0) || (mods.wingR && mods.wingR.hp <= 0) || (mods.engineL && mods.engineL.hp <= 0) || (mods.engineR && mods.engineR.hp <= 0))) {
              game.progression.unlock("wing_miracle");
            }
            if ((p.fuel / Math.max(1, p.fuelCapacity)) < 0.15 || (mods && mods.fuelTank && mods.fuelTank.hp < 65)) {
              game.progression.unlock("fuel_leaker");
            }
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

        let gearBiasPitch = 0;
        if (sp.isTaildragger && !p.onWater) {
          const toMs = (sp.takeoffKmh || 76) / 3.6;
          const tailLiftFrac = Math.max(0, Math.min(1, (p.speedMs - toMs * 0.42) / (toMs * 0.44)));
          gearBiasPitch = (sp.groundPitchRad !== undefined ? sp.groundPitchRad : -0.184) * (1.0 - tailLiftFrac);
        }
        const wantPitch = (p.speedMs >= (sp.takeoffKmh || 95) / 3.6 * 0.72 && ctrlPitch < 0)
          ? Math.min(slopePitch + gearBiasPitch, p.pitch)
          : (slopePitch + gearBiasPitch + p.suspPitch);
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
        if (altAboveWater > 0.5 && altAboveWater < 100.0 && (p.speedKmh > 55 || p.vtolMode || sp.isHelicopter)) {
          wakeVisible = true;
          const prox = Math.pow(1.0 - altAboveWater / 100.0, 1.28);
          const spdF = Math.min(1.15, (p.speedKmh / 280) + ((p.vtolMode || sp.isHelicopter) ? 0.85 : 0.15));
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
          const baseSpd = (p.fuel > 0 ? (0.8 + p.throttle * 30.0) : 0.25) * stepDt;
          for (let k = 0; k < ud.props.length; k++) {
            const pr = ud.props[k];
            const ek = pr.userData && pr.userData.engineKey;
            const eMod = (ek && mods && mods[ek]) ? mods[ek] : null;
            const eMult = eMod ? (eMod.hp > 0 ? (0.25 + 0.75 * (eMod.hp / 100)) : 0.04) : (avgEngFrac > 0.02 ? 1.0 : 0.05);
            pr.rotation.z += baseSpd * eMult;
          }
        }
        if (ud.mainRotor) {
          const rSpd = (p.fuel > 0 && avgEngFrac > 0.02 ? (8.5 + p.throttle * 26.0 * (0.35 + 0.65 * avgEngFrac)) : 0.45) * stepDt;
          ud.mainRotor.rotation.y += rSpd;
          if (ud.mainRotorUpper) ud.mainRotorUpper.rotation.y -= rSpd;
        }
        if (ud.tailRotor) {
          const trSpd = (p.fuel > 0 && avgEngFrac > 0.02 && tailFrac > 0.05 ? (18.0 + p.throttle * 38.0 * tailFrac) : 0.4) * stepDt;
          ud.tailRotor.rotation.x += trSpd;
        }
        if (ud.afterburners) {
          const abVisBase = p.fuel > 0 && p.throttle > 0.35;
          const abOp = Math.min(0.95, Math.max(0, (p.throttle - 0.30) * 1.05));
          const abSc = 0.65 + p.throttle * 0.98 + Math.sin(performance.now() * 0.05) * 0.12;
          for (let k = 0; k < ud.afterburners.length; k++) {
            const c = ud.afterburners[k];
            const ek = c.userData && c.userData.engineKey;
            const eAlive = !(ek && mods && mods[ek] && mods[ek].hp <= 0);
            c.visible = abVisBase && eAlive;
            c.material.opacity = abOp;
            c.scale.set(1, abSc, 1);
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
        if (p.xrayOn) {
          // Bottom-anchored fuel drain (drops cleanly toward floor of center & swept wing bladders!)
          if (ud.fuelVisuals) {
            const fFrac = Math.max(0.02, p.fuel / Math.max(1, p.fuelCapacity));
            for (let k = 0; k < ud.fuelVisuals.length; k++) {
              const fv = ud.fuelVisuals[k];
              fv.mesh.scale.y = fFrac;
              fv.mesh.position.y = fv.baseY - fv.fullH * 0.5 * (1.0 - fFrac);
            }
          }
          // Spinning turbine fan blades / radial prop driveshaft
          if (ud.xrayRotors) {
            const rSpd = (p.fuel > 0 && avgEngFrac > 0.05 ? (2.5 + p.throttle * 26.0 * avgEngFrac) : 0.2) * stepDt;
            for (let k = 0; k < ud.xrayRotors.length; k++) ud.xrayRotors[k].rotation.z += rSpd;
          }
          // Spinning VTOL dorsal lift-fan when hover mode is engaged
          if (ud.xrayLiftFans && ud.xrayLiftFans.length > 0) {
            const lfSpd = (p.vtolMode && p.fuel > 0 && liftFanFrac > 0.1 ? (10.0 + p.throttle * 24.0) : 0.4) * stepDt;
            for (let k = 0; k < ud.xrayLiftFans.length; k++) ud.xrayLiftFans[k].rotation.y += lfSpd;
          }
          // Throttle-driven combustion / exhaust heat glow (only on healthy/intact engines)
          if (ud.xrayHotCores && ud.xrayHotCores.length > 0) {
            const heatI = p.fuel > 0 ? (0.35 + p.throttle * 1.15) : 0.12;
            for (let k = 0; k < ud.xrayHotCores.length; k++) {
              const hc = ud.xrayHotCores[k];
              const mHp = (mods && mods[hc.modKey]) ? mods[hc.modKey].hp : 100;
              if (mHp >= 72 && hc.mesh && hc.mesh.material) hc.mesh.material.emissiveIntensity = heatI;
            }
          }
        }
        if (ud.navLightsGroup) {
          ud.navLightsGroup.visible = !!p.lightsOn;
          if (p.lightsOn && ud.navLightsGroup.userData.beacon) {
            ud.navLightsGroup.userData.beacon.visible = (Math.floor(performance.now() * 0.004) % 2 === 0);
          }
        }
        const inLocalCockpit = !!(isActive && game && game.planeCamMode === 1);
        this._updateCockpitInstruments(p, ud, stepDt, inLocalCockpit, isActive, ctrlRoll, ctrlPitch, ctrlYaw, game);
      }

      // Live Module Damage Visual FX: Engine Smoke/Fire, Fuel-Leak Mist Trail, Oil-Cooler Smoke!
      if (game && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
        if ((engLFrac < 0.65 || engRFrac < 0.65 || oilCoolerFrac < 0.50) && Math.random() < 0.42) {
          const isFire = (engLFrac < 0.25 || engRFrac < 0.25);
          this._tmpRight.set(1, 0, 0).applyQuaternion(p.quat);
          const sideX = p.isTwinEng ? ((engLFrac <= engRFrac) ? 1.5 : -1.5) : 0;
          const sx = p.gx + this._tmpRight.x * sideX;
          const sy = p.gy + this._tmpRight.y * sideX;
          const sz = p.gz + this._tmpRight.z * sideX;
          game.particles.emitRGB(sx, sy, sz, 0, 1.3, 0, isFire ? 1.0 : 0.20, isFire ? 0.42 : 0.20, isFire ? 0.08 : 0.22, isFire ? 2.1 : 1.9, 0.0, 2.2);
        }
        if (fuelTankFrac < 0.65 && p.fuel > 0 && Math.random() < 0.38) {
          game.particles.emitRGB(p.gx, p.gy - 0.5, p.gz, (Math.random() - 0.5) * 1.2, -0.4, (Math.random() - 0.5) * 1.2, 0.90, 0.95, 1.0, 1.35, -0.2, 1.9);
        }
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
            // Never emit wingtip condensation trails from a wing that has been torn off!
            if (side === 1 && wLFrac <= 0) continue;
            if (side === -1 && wRFrac <= 0) continue;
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

      // v29.6 Cargo Transport Ramp / An-225 Hinged Nose Visor Animation & Carried Vehicle 6-DOF Sync!
      if (sp.cargoTransport) {
        const tgtRamp = p.rampOpen ? 1 : 0;
        p.rampProgress = (p.rampProgress || 0) + (tgtRamp - (p.rampProgress || 0)) * Math.min(1, stepDt * 2.8);
        if (ud) {
          if (ud.noseVisorPivot) {
            // An-225 Mriya iconic upward-opening nose visor (swings up 68 degrees!)
            ud.noseVisorPivot.rotation.x = -p.rampProgress * 1.18;
          }
          if (ud.cargoRampPivot) {
            if (sp.rampType === "nose") {
              ud.cargoRampPivot.visible = p.rampProgress > 0.20;
              ud.cargoRampPivot.rotation.x = Math.max(0, (p.rampProgress - 0.20) / 0.80) * 0.44;
            } else {
              // Il-76MD rear clamshell ramp folds UP flush (+0.36 rad) when closed, swings DOWN (-0.56 rad) onto runway when open!
              ud.cargoRampPivot.rotation.x = 0.36 - p.rampProgress * 0.92;
            }
          }
        }
        if (p.loadedLocalVehicle && game && game.vehicle) {
          const bayOff = this._tmpV1.set(0, (sp.cargoDeckY || 1.55) + 0.42, sp.cargoBayZ || 0).applyQuaternion(p.quat);
          game.vehicle.pos.set(p.gx + bayOff.x, p.gy + bayOff.y, p.gz + bayOff.z);
          game.vehicle.vel.set(p.vx || 0, p.vy || 0, p.vz || 0);
          if (game.vehicle.angVel) game.vehicle.angVel.set(0, 0, 0);
          if (game.vehicle.quat) game.vehicle.quat.copy(p.quat);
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
    // v21.0 ANIMATE EXPANDING PLANE FIREBALLS & PHYSICAL 3D TUMBLING CRASH DEBRIS!
    for (let i = this.activeFireballs.length - 1; i >= 0; i--) {
      const fb = this.activeFireballs[i];
      fb.age += stepDt;
      const frac = fb.age / fb.maxAge;
      if (frac >= 1.0) {
        this.scene.remove(fb.grp);
        fb.grp.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        this.activeFireballs.splice(i, 1);
        continue;
      }
      this.world.toLocal(fb.gx, fb.gy + frac * 14.0, fb.gz, fb.grp.position);
      const grow = 1.0 + Math.pow(frac, 0.45) * 4.8;
      fb.coreM.scale.setScalar(grow * 0.72);
      fb.midM.scale.setScalar(grow * 1.05);
      fb.outM.scale.setScalar(grow * 1.38);
      fb.ringM.scale.setScalar(1.0 + Math.pow(frac, 0.55) * 14.5);
      fb.coreM.material.opacity = Math.max(0, 1.0 - frac * 1.9);
      fb.midM.material.opacity  = Math.max(0, 0.85 * (1.0 - frac * 1.25));
      fb.outM.material.opacity  = Math.max(0, 0.55 * (1.0 - frac));
      fb.ringM.material.opacity = Math.max(0, 0.80 * (1.0 - frac * 1.35));
    }
    for (let i = this.activeDebris.length - 1; i >= 0; i--) {
      const d = this.activeDebris[i];
      d.life -= stepDt;
      if (d.life <= 0) {
        this.scene.remove(d.mesh);
        this.activeDebris.splice(i, 1);
        continue;
      }
      d.vy -= 24.5 * stepDt;
      d.gx += d.vx * stepDt; d.gy += d.vy * stepDt; d.gz += d.vz * stepDt;
      const gH = Math.max(seaL, this.world.getTerrainInfo(d.gx, d.gz, false).height);
      if (d.gy < gH + 0.35) {
        d.gy = gH + 0.35;
        d.vy = -d.vy * 0.36;
        d.vx *= 0.68; d.vz *= 0.68;
        d.rx *= 0.62; d.ry *= 0.62; d.rz *= 0.62;
      }
      d.mesh.rotation.x += d.rx * stepDt;
      d.mesh.rotation.y += d.ry * stepDt;
      d.mesh.rotation.z += d.rz * stepDt;
      this.world.toLocal(d.gx, d.gy, d.gz, d.mesh.position);
      d.trailCd -= stepDt;
      if (d.trailCd <= 0 && game && game.particles) {
        d.trailCd = d.flaming ? 0.045 : 0.085;
        if (d.flaming && d.life > 2.0) {
          game.particles.emitRGB(d.gx, d.gy, d.gz, (Math.random() - 0.5) * 2.5, 4.5, (Math.random() - 0.5) * 2.5, 1.0, 0.45, 0.08, 1.6, 0.4, 0.65);
        }
        game.particles.emitRGB(d.gx, d.gy + 0.3, d.gz, (Math.random() - 0.5) * 2.0, 3.2, (Math.random() - 0.5) * 2.0, 0.16, 0.16, 0.18, 2.2, 1.0, 1.4);
      }
    }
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
        if (Math.hypot((rp.plane.x || 0) - entry.gx, (rp.plane.z || 0) - entry.gz) > 280) {
          entry.gx = rp.plane.x || 0; entry.gy = rp.plane.y || 0; entry.gz = rp.plane.z || 0;
        } else {
          entry.gx += entry.vx * dt * 0.65 + (rp.plane.x - entry.gx) * lf;
          entry.gy += entry.vy * dt * 0.65 + (rp.plane.y - entry.gy) * lf;
          entry.gz += entry.vz * dt * 0.65 + (rp.plane.z - entry.gz) * lf;
        }
        this.world.toLocal(entry.gx, entry.gy, entry.gz, entry.mesh.position);
        if (rp.plane.qw !== undefined) {
          this._tmpQ.set(rp.plane.qx || 0, rp.plane.qy || 0, rp.plane.qz || 0, rp.plane.qw || 1).normalize();
          entry.quat.slerp(this._tmpQ, Math.min(1, dt * 14));
          entry.mesh.quaternion.copy(entry.quat);
        } else {
          entry.mesh.rotation.set(rp.plane.p || 0, rp.plane.yaw || 0, rp.plane.r || 0, "YXZ");
        }
        const ud = entry.mesh.userData;
        const isRemOcc = (rp.plane.occ !== 0);
        const remSpd = Math.hypot(entry.vx || 0, entry.vy || 0, entry.vz || 0);
        if (ud) {
          const rThr = rp.plane.thr !== undefined ? rp.plane.thr : (isRemOcc ? 0.7 : 0);
          if (ud.pilotBodyMeshes) {
            for (let pk = 0; pk < ud.pilotBodyMeshes.length; pk++) {
              if (ud.pilotBodyMeshes[pk].visible !== isRemOcc) ud.pilotBodyMeshes[pk].visible = isRemOcc;
            }
          }
          if (ud.props) {
            const pSpin = (isRemOcc || rThr > 0.05 || remSpd > 6) ? dt * (2 + rThr * 28) : 0;
            if (pSpin > 0) for (const pr of ud.props) pr.rotation.z += pSpin;
          }
          if (ud.afterburners) {
            const abVis = (isRemOcc || rThr > 0.35) && rThr > 0.35;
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
          // Sync visible missing wing / tail battle damage on remote multiplayer aircraft!
          const rShowL = (rp.plane.wl !== 0);
          const rShowR = (rp.plane.wr !== 0);
          const rShowT = (rp.plane.wt !== 0);
          if (ud.wingMeshesL) for (let k = 0; k < ud.wingMeshesL.length; k++) ud.wingMeshesL[k].visible = rShowL;
          if (ud.wingMeshesR) for (let k = 0; k < ud.wingMeshesR.length; k++) ud.wingMeshesR[k].visible = rShowR;
          if (ud.tailMeshes)  for (let k = 0; k < ud.tailMeshes.length; k++)  ud.tailMeshes[k].visible  = rShowT;
          if (ud.damageVisuals) {
            if (ud.damageVisuals.wingLStub) ud.damageVisuals.wingLStub.visible = !rShowL;
            if (ud.damageVisuals.wingRStub) ud.damageVisuals.wingRStub.visible = !rShowR;
          }
        }
        if (rp.plane.sm && game && game.particles) {
          entry.smokeCd -= dt;
          if (entry.smokeCd <= 0) {
            entry.smokeCd = 0.04;
            const rgb = this.getSmokeRgb(rp.plane.sc || "cyan");
            game.particles.emitRGB(entry.gx, entry.gy, entry.gz, 0, 0, 0, rgb[0], rgb[1], rgb[2], 2.0, 0.0, 2.4);
          }
        }
        // Only feed loud flyover engine audio when occupied OR moving / throttle up!
        if (isRemOcc || (rp.plane.thr || 0) > 0.10 || remSpd > 10) {
          flyList.push(entry);
        }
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

    // Also include any unmanned/gliding local planes in flyList so bystanders hear their own plane screaming past!
    for (let i = 0; i < this.spawnedPlanes.length; i++) {
      const lp = this.spawnedPlanes[i];
      if (!lp || lp === this.activePlane) continue;
      if ((lp.speedMs || 0) > 8 || (lp.throttle || 0) > 0.12) {
        flyList.push({
          gx: lp.gx, gy: lp.gy, gz: lp.gz,
          vx: lp.vx || 0, vy: lp.vy || 0, vz: lp.vz || 0,
          engineType: (lp.spec && lp.spec.engineType) || "jet"
        });
      }
    }

    for (const [pid, entry] of this.remotePlanes.entries()) {
      if (!activeIds.has(pid)) {
        if (entry.mesh) {
          this.scene.remove(entry.mesh);
          this._disposePlaneMesh(entry.mesh);
        }
        this.remotePlanes.delete(pid);
      }
    }
    return flyList;
  }
};
