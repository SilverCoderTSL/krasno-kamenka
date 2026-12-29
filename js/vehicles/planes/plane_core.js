// ============================================================================
// js/vehicles/planes/plane_core.js — PlaneManager Core, Geometry Helpers, Spawning, Cargo Ramps, X-Ray & Visual Modes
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
    // Procedural feathered textures (zero hard rectangle/ring edges!)
    const makeWakeFoamTex = () => {
      const c = document.createElement("canvas");
      c.width = 256; c.height = 512;
      const g = c.getContext("2d");
      g.clearRect(0, 0, 256, 512);
      // Soft tapered turbulent foam ribbon fading to 0 on all 4 edges
      for (let i = 0; i < 65; i++) {
        const t = i / 65;
        const y = 36 + t * 440;
        const spread = 14 + t * 76;
        const x = 128 + (Math.sin(i * 1.9) * 0.45 + (Math.random() - 0.5) * 0.7) * spread;
        const radX = 12 + t * 34 + Math.random() * 14;
        const radY = 20 + t * 44 + Math.random() * 18;
        const edgeFade = Math.sin(t * Math.PI);
        const a = Math.max(0, edgeFade * (0.14 + Math.random() * 0.16));
        const grd = g.createRadialGradient(x, y, 1, x, y, Math.max(radX, radY));
        grd.addColorStop(0, `rgba(245,253,255,${a.toFixed(3)})`);
        grd.addColorStop(0.45, `rgba(205,244,255,${(a * 0.55).toFixed(3)})`);
        grd.addColorStop(1, "rgba(180,235,255,0)");
        g.fillStyle = grd;
        g.beginPath();
        g.ellipse(x, y, radX, radY, 0, 0, Math.PI * 2);
        g.fill();
      }
      // Fine frothy chevron streaks
      g.lineWidth = 2.2;
      for (let s = 0; s < 28; s++) {
        const t = s / 28;
        const y = 52 + t * 400;
        const w = 16 + t * 78;
        const a = Math.sin(t * Math.PI) * 0.24;
        g.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        g.beginPath();
        g.moveTo(128 - w, y + 18);
        g.quadraticCurveTo(128, y - 10, 128 + w, y + 18);
        g.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      return tex;
    };

    const makeSoftRippleTex = () => {
      const c = document.createElement("canvas");
      c.width = 256; c.height = 256;
      const g = c.getContext("2d");
      g.clearRect(0, 0, 256, 256);
      const grd = g.createRadialGradient(128, 128, 22, 128, 128, 124);
      grd.addColorStop(0.0, "rgba(255,255,255,0)");
      grd.addColorStop(0.38, "rgba(215,246,255,0.08)");
      grd.addColorStop(0.62, "rgba(245,253,255,0.52)");
      grd.addColorStop(0.76, "rgba(210,245,255,0.22)");
      grd.addColorStop(1.0, "rgba(180,235,255,0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, 256, 256);
      // Organic wispy spray arcs around the ring
      for (let i = 0; i < 36; i++) {
        const ang = (i / 36) * Math.PI * 2 + Math.random() * 0.2;
        const r = 74 + (Math.random() - 0.5) * 20;
        const px = 128 + Math.cos(ang) * r;
        const py = 128 + Math.sin(ang) * r;
        const pr = 10 + Math.random() * 14;
        const pg = g.createRadialGradient(px, py, 1, px, py, pr);
        pg.addColorStop(0, "rgba(255,255,255,0.34)");
        pg.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = pg;
        g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
      }
      return new THREE.CanvasTexture(c);
    };

    const makeVortexDustTex = () => {
      const c = document.createElement("canvas");
      c.width = 256; c.height = 256;
      const g = c.getContext("2d");
      g.clearRect(0, 0, 256, 256);
      // Swirling feathered downwash dust/snow clouds around a soft eye
      for (let i = 0; i < 42; i++) {
        const ang = (i / 42) * Math.PI * 2 + Math.random() * 0.25;
        const r = 46 + Math.random() * 54;
        const px = 128 + Math.cos(ang) * r;
        const py = 128 + Math.sin(ang) * r;
        const rx = 18 + Math.random() * 24;
        const ry = 10 + Math.random() * 14;
        const a = (0.16 + Math.random() * 0.22) * (1.0 - Math.max(0, (r - 68) / 56));
        const pg = g.createRadialGradient(px, py, 2, px, py, rx);
        pg.addColorStop(0, `rgba(255,255,255,${a.toFixed(3)})`);
        pg.addColorStop(0.55, `rgba(255,255,255,${(a * 0.42).toFixed(3)})`);
        pg.addColorStop(1, "rgba(255,255,255,0)");
        g.save();
        g.translate(px, py);
        g.rotate(ang + Math.PI * 0.35);
        g.scale(1, ry / rx);
        g.fillStyle = pg;
        g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      return new THREE.CanvasTexture(c);
    };

    const wakeTexL = makeWakeFoamTex();
    const wakeTexR = wakeTexL.clone(); wakeTexR.needsUpdate = true;
    const wakeTexC = wakeTexL.clone(); wakeTexC.needsUpdate = true;
    const rippleTex = makeSoftRippleTex();
    const dustTex = makeVortexDustTex();

    // 1. Water Surface Ground-Effect Wake (<100m over Ocean or Rivers)
    const grp = new THREE.Group();
    grp.visible = false;
    const mkRippleMat = (op) => new THREE.MeshBasicMaterial({
      color: 0xeafbff, map: rippleTex, transparent: true, opacity: op,
      side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const ringGeo = new THREE.PlaneGeometry(34, 34);
    const ring1 = new THREE.Mesh(ringGeo, mkRippleMat(0.48));
    ring1.rotation.x = -Math.PI * 0.5; ring1.position.y = 0.06; grp.add(ring1);
    const ring2 = new THREE.Mesh(ringGeo, mkRippleMat(0.42));
    ring2.rotation.x = -Math.PI * 0.5; ring2.position.y = 0.08; grp.add(ring2);
    const ring3 = new THREE.Mesh(ringGeo, mkRippleMat(0.36));
    ring3.rotation.x = -Math.PI * 0.5; ring3.position.y = 0.10; grp.add(ring3);

    const mkWakeMat = (tex, op, add = false) => new THREE.MeshBasicMaterial({
      color: 0xeafaff, map: tex, transparent: true, opacity: op,
      side: THREE.DoubleSide, depthWrite: false,
      blending: add ? THREE.AdditiveBlending : THREE.NormalBlending
    });
    const wakeL = new THREE.Mesh(new THREE.PlaneGeometry(14, 72), mkWakeMat(wakeTexL, 0.55));
    wakeL.rotation.x = -Math.PI * 0.5; wakeL.position.set(10.5, 0.05, -34); wakeL.rotation.z = 0.27; grp.add(wakeL);
    const wakeR = new THREE.Mesh(new THREE.PlaneGeometry(14, 72), mkWakeMat(wakeTexR, 0.55));
    wakeR.rotation.x = -Math.PI * 0.5; wakeR.position.set(-10.5, 0.05, -34); wakeR.rotation.z = -0.27; grp.add(wakeR);
    const wakeC = new THREE.Mesh(new THREE.PlaneGeometry(15, 56), mkWakeMat(wakeTexC, 0.48, true));
    wakeC.rotation.x = -Math.PI * 0.5; wakeC.position.set(0, 0.09, -22); grp.add(wakeC);
    this.scene.add(grp);
    this.waterWake = { grp, ring1, ring2, ring3, wakeL, wakeR, wakeC, wakeTexL, wakeTexR, wakeTexC, phase: 0 };

    // 2. Ground / Dirt / Sand / Snow Downwash Vortex (<55m over Land!)
    const dGrp = new THREE.Group();
    dGrp.visible = false;
    const mkDustMat = (op) => new THREE.MeshBasicMaterial({
      color: 0xc8aa7e, map: dustTex, transparent: true, opacity: op,
      side: THREE.DoubleSide, depthWrite: false
    });
    const dustGeo = new THREE.PlaneGeometry(38, 38);
    const dRing1 = new THREE.Mesh(dustGeo, mkDustMat(0.45));
    dRing1.rotation.x = -Math.PI * 0.5; dRing1.position.y = 0.08; dGrp.add(dRing1);
    const dRing2 = new THREE.Mesh(dustGeo, mkDustMat(0.40));
    dRing2.rotation.x = -Math.PI * 0.5; dRing2.position.y = 0.14; dGrp.add(dRing2);
    const dRing3 = new THREE.Mesh(dustGeo, mkDustMat(0.32));
    dRing3.rotation.x = -Math.PI * 0.5; dRing3.position.y = 0.20; dGrp.add(dRing3);
    const dTrailTex = wakeTexL.clone(); dTrailTex.needsUpdate = true;
    const dTrail = new THREE.Mesh(new THREE.PlaneGeometry(18, 52), new THREE.MeshBasicMaterial({
      color: 0xc8aa7e, map: dTrailTex, transparent: true, opacity: 0.35,
      side: THREE.DoubleSide, depthWrite: false
    }));
    dTrail.rotation.x = -Math.PI * 0.5; dTrail.position.set(0, 0.12, -22); dGrp.add(dTrail);
    this.scene.add(dGrp);
    this.groundDust = { grp: dGrp, ring1: dRing1, ring2: dRing2, ring3: dRing3, trail: dTrail, trailTex: dTrailTex, phase: 0, spin: 0 };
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

  findNearbyPlane(gx, gz, maxDist = 18, gy = null, maxDy = 4.0) {
    let best = null, bestD = maxDist;
    for (let i = 0; i < this.spawnedPlanes.length; i++) {
      const p = this.spawnedPlanes[i];
      if (!p || p.brokenUp || p.hp <= 0) continue;
      if (gy !== null && gy !== undefined && Math.abs((p.gy || 0) - gy) > maxDy) continue;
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
    if (planeId === "su34" || planeId === "falke140" || planeId === "f205e" || planeId === "k160_bomber" || planeId === "k95_bomber" || planeId === "a140_awacs") return "modern";
    return "standard";
  }

  // v21.2 PER-MODULE AIRCRAFT DAMAGE MODEL (Each aircraft has core modules + its own UNIQUE SPECIAL MODULE!)
  _createPlaneModules(planeId, sp) {
    const isTwin = (planeId !== "an2" && planeId !== "pelikan");
    const isQuad = (planeId === "il76" || planeId === "a140_awacs" || planeId === "k160_bomber" || planeId === "k95_bomber");
    const isSix  = (planeId === "an225" || planeId === "an225_mil");
    const mHp    = (planeId === "an225_mil") ? 1000 : 100; // Flying-tank 10x per-part durability for Red-Star Fortress!
    const mods = {
      wingL:    { hp: mHp, max: mHp, label: isSix ? "Left Inboard Wing" : "Left Wing" },
      wingR:    { hp: mHp, max: mHp, label: isSix ? "Right Inboard Wing" : "Right Wing" },
      fuelTank: { hp: mHp, max: mHp, label: "Fuel Tanks" },
      tail:     { hp: mHp, max: mHp, label: "Tail & Rudder" },
      pilot:    { hp: mHp, max: mHp, label: "Pilot" }
    };
    if (isSix) {
      // An-225 Mriya / KK-225V Fortress: 4-section modular wings (Inboard + Outboard per side) & 6 individual D-18T engines!
      mods.wingLOut = { hp: mHp, max: mHp, label: "Left Outboard Wing" };
      mods.wingROut = { hp: mHp, max: mHp, label: "Right Outboard Wing" };
      mods.engine1  = { hp: mHp, max: mHp, label: "Engine #1 (L-Outer)", isEngine: true, side:  1, arm: 1.00, wing: "wingLOut" };
      mods.engine2  = { hp: mHp, max: mHp, label: "Engine #2 (L-Mid)",   isEngine: true, side:  1, arm: 0.68, wing: "wingLOut" };
      mods.engine3  = { hp: mHp, max: mHp, label: "Engine #3 (L-Inner)", isEngine: true, side:  1, arm: 0.38, wing: "wingL" };
      mods.engine4  = { hp: mHp, max: mHp, label: "Engine #4 (R-Inner)", isEngine: true, side: -1, arm: 0.38, wing: "wingR" };
      mods.engine5  = { hp: mHp, max: mHp, label: "Engine #5 (R-Mid)",   isEngine: true, side: -1, arm: 0.68, wing: "wingROut" };
      mods.engine6  = { hp: mHp, max: mHp, label: "Engine #6 (R-Outer)", isEngine: true, side: -1, arm: 1.00, wing: "wingROut" };
    } else if (isQuad) {
      // Il-76MD Candid: 4 individual Soloviev D-30KP turbofan engines!
      mods.engine1  = { hp: mHp, max: mHp, label: "Engine #1 (L-Outer)", isEngine: true, side:  1, arm: 1.00, wing: "wingL" };
      mods.engine2  = { hp: mHp, max: mHp, label: "Engine #2 (L-Inner)", isEngine: true, side:  1, arm: 0.52, wing: "wingL" };
      mods.engine3  = { hp: mHp, max: mHp, label: "Engine #3 (R-Inner)", isEngine: true, side: -1, arm: 0.52, wing: "wingR" };
      mods.engine4  = { hp: mHp, max: mHp, label: "Engine #4 (R-Outer)", isEngine: true, side: -1, arm: 1.00, wing: "wingR" };
    } else {
      mods.engineL = { hp: mHp, max: mHp, label: isTwin ? "Left Engine" : "Radial Engine", isEngine: true, side: isTwin ? 1 : 0, arm: isTwin ? 0.6 : 0 };
      if (isTwin) mods.engineR = { hp: mHp, max: mHp, label: "Right Engine", isEngine: true, side: -1, arm: 0.6 };
    }
    if (sp && sp.military) mods.guns = { hp: mHp, max: mHp, label: "Weapons & Guns" };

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
      an225_mil:    { key: "fortressArmor",   label: "Composite Titanium Fortress Hull" },
      mi8:          { key: "vr14Gearbox",     label: "VR-14 Main Gearbox" },
      mi24:         { key: "titaniumTub",     label: "Armored Cockpit Tub" },
      uh60_zolotoy: { key: "flirPod",         label: "FLIR & Tactical Suite" },
      ka52_dev:     { key: "coaxGearbox",     label: "Coaxial Counter-Rotor Hub" }
    };
    const sd = specDefs[planeId] || { key: "avionics", label: "Avionics Core" };
    mods[sd.key] = { hp: mHp, max: mHp, label: sd.label, isSpecial: true };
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
      if (o.geometry && !(o.geometry.userData && o.geometry.userData.shared) && typeof o.geometry.dispose === "function") o.geometry.dispose();
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (let i = 0; i < mats.length; i++) {
          const m = mats[i];
          if (!m || (m.userData && m.userData.shared) || m === keepXray || m === keepThH || m === keepThW || (this._sharedVisualMats && this._sharedVisualMats.has(m))) continue;
          if (m.map && m.map !== keepTex && m.map !== keepDmg && typeof m.map.dispose === "function") m.map.dispose();
          if (typeof m.dispose === "function") m.dispose();
        }
      }
    });
  }

  spawnPlaneAtAirstrip(planeId, strip, ui, audio) {
    if (KK.PLANES && KK.PLANES.an225 && !KK.PLANES.an225_mil) {
      KK.PLANES.an225_mil = Object.assign({}, KK.PLANES.an225, {
        id: "an225_mil",
        name: "KK-225V Red-Star Fortress",
        military: true,
        maxHp: 12500,
        accel: 13.5,
        takeoffKmh: 165,
        maxKmh: 580,
        cannonCal: 30,
        cannonRpm: 650,
        cannonName: "30mm Fortress Twin-Turrets",
        ammoCannon: 3000,
        ammoAAM: 24,
        aamName: "R-73 AAM",
        ammoAGM: 48,
        agmName: "Kh-29T Heavy AGM",
        flaresMax: 48,
        fuelBurnPerSec: 1.15
      });
    }
    const sp = KK.PLANES && KK.PLANES[planeId];
    if (!sp || !strip) return null;

    const existingIdx = this.spawnedPlanes.findIndex((p) => p.id === planeId);
    if (existingIdx >= 0) {
      const old = this.spawnedPlanes[existingIdx];
      if (this.activePlane === old) this.activePlane = null;
      if (this._disposePlaneContrails) this._disposePlaneContrails(old);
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

    const udSpec = (mesh && mesh.userData && mesh.userData.fortressSpec && (planeId === "an225" || planeId === "an225_mil")) ? mesh.userData.fortressSpec : null;
    const maxHp = (udSpec && udSpec.maxHp) ? udSpec.maxHp : (sp.maxHp || (sp.military ? 140 : 80));
    const maxFuel = sp.fuelCapacity || 2400;
    const modInit = this._createPlaneModules(planeId, sp);
    const initTurrets = (mesh && mesh.userData && Array.isArray(mesh.userData.gunTurrets))
      ? mesh.userData.gunTurrets.map((tr) => ({
          id: tr.id,
          label: tr.label,
          hp: (udSpec && udSpec.turretHp && udSpec.turretHp[tr.id] !== undefined) ? udSpec.turretHp[tr.id] : (tr.hp || 300),
          maxHp: (udSpec && udSpec.turretHp && udSpec.turretHp[tr.id] !== undefined) ? udSpec.turretHp[tr.id] : (tr.maxHp || 300),
          dead: false,
          _failedApplied: false,
          yawPivot: tr.yawPivot,
          pitchPivot: tr.pitchPivot,
          muzzles: tr.muzzles,
          maxAz: tr.maxAz,
          minEl: tr.minEl,
          maxEl: tr.maxEl,
          baseYaw: tr.baseYaw
        }))
      : null;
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
      pilotGStamina: 1.0,
      aoaDeg: 0,
      buffetLevel: 0,
      overspeedSec: 0,
      engineTemp: 44,
      flapsStage: 0, // 0=RAISED, 1=COMBAT, 2=TAKEOFF, 3=LANDING
      fireLevel: 0,
      _velDir: null,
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
      turrets: initTurrets,
      fortressSpec: udSpec || null,
      ammoCannon: sp.ammoCannon || 0,
      ammoAAM: sp.ammoAAM || 0,
      ammoAGM: (udSpec && udSpec.ammoAGM !== undefined) ? Math.max(sp.ammoAGM || 0, udSpec.ammoAGM) : (sp.ammoAGM || 0),
      ammoBombs: sp.ammoBombs || 0,
      ammoRockets: sp.ammoRockets || 0,
      ammoSead: sp.ammoSead || 0,
      ammoOrdnance: (sp.ammoAAM || 0) + ((udSpec && udSpec.ammoAGM !== undefined) ? Math.max(sp.ammoAGM || 0, udSpec.ammoAGM) : (sp.ammoAGM || 0)),
      weaponMode: sp.isCarpetBomber ? "BOMB" : "CANNON",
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
    if (KK.PlaneHardpoints && KK.PlaneHardpoints.hasHardpoints(plane.id)) {
      KK.PlaneHardpoints.initPlaneLoadout(plane, typeof window !== "undefined" ? window.__GAME__ : null);
    }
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

  getVehicleTotalMassKg(vehicle) {
    if (!vehicle || !vehicle.spec) return 0;
    const baseKg = vehicle.spec.massKg || 2000;
    const cargoKg = (vehicle.cargoCount || 0) * 450;
    return baseKg + cargoKg;
  }

  toggleCargoRamp(plane, ui, audio) {
    if (!plane || !plane.spec || !plane.spec.cargoTransport) return false;
    if (plane.spec.slingTransport) {
      if (ui) ui.toast(`🪝 ${plane.spec.name} uses an underslung cargo hoist — press [V] to hook or release a vehicle (Max ${((plane.spec.slingMaxKg || 35000) / 1000).toFixed(0)}t)!`);
      return false;
    }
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
      if (!p || !p.spec || !p.spec.cargoTransport || p.spec.slingTransport || !p.onGround) continue;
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

  mountLocalVehicle(plane, vehicle, ui, audio, opts = null) {
    if (!plane || !plane.spec || !plane.spec.cargoTransport || !vehicle) return false;
    const isSling = !!plane.spec.slingTransport;
    const vName = (vehicle.spec && vehicle.spec.name) ? vehicle.spec.name : "Vehicle";

    if (isSling) {
      if (!plane.onGround && (plane.agl || 0) > 24) {
        if (ui) ui.toast(`⚠ Descend below 24m AGL to hook ${vName} onto the ${plane.spec.name} sling!`, true);
        return false;
      }
      if (!plane.onGround && (plane.speedKmh || 0) > 45) {
        if (ui) ui.toast("⚠ Slow to a hover (<45 km/h) before hooking the cargo sling!", true);
        return false;
      }
      const totalKg = this.getVehicleTotalMassKg(vehicle);
      const maxKg = plane.spec.slingMaxKg || 35000;
      if (totalKg > maxKg) {
        if (ui) ui.toast(
          `⚠ TOO HEAVY FOR ${plane.spec.name}! ${vName} weighs ${(totalKg / 1000).toFixed(1)}t (Max sling limit: ${(maxKg / 1000).toFixed(1)}t — use Il-76 or An-225 for heavy MBTs!)`,
          true
        );
        return false;
      }
      plane.slungMassKg = totalKg;
      plane.slingSwingX = 0;
      plane.slingSwingZ = 0;
      plane.slingSwingVx = 0;
      plane.slingSwingVz = 0;
    } else {
      if (!plane.onGround && (plane.agl || 0) > 8) {
        if (ui) ui.toast("⚠ Land the transport aircraft before loading a vehicle!", true);
        return false;
      }
    }

    // Unmount from any other plane first (only one vehicle per aircraft)
    for (const op of this.spawnedPlanes) {
      if (op && op !== plane) {
        op.loadedLocalVehicle = false;
        op.slungMassKg = 0;
      }
    }
    plane.loadedLocalVehicle = true;
    const keepRampOpen = !!(opts && opts.keepRampOpen);
    if (!isSling && !keepRampOpen) plane.rampOpen = false; // Seal cargo bay for takeoff when loaded from cockpit/hangar
    vehicle.vel.set(0, 0, 0);
    if (vehicle.angVel) vehicle.angVel.set(0, 0, 0);
    if (audio && audio.playWrench) audio.playWrench();
    const cargoNote = (vehicle.cargoCount && vehicle.cargoCount > 0) ? ` (+ ${vehicle.cargoCount} delivery crates secured!)` : "";
    if (ui) {
      if (isSling) {
        const massT = ((plane.slungMassKg || 0) / 1000).toFixed(1);
        const maxT = ((plane.spec.slingMaxKg || 35000) / 1000).toFixed(0);
        ui.toast(`🪝 ${vName} (${massT}t / ${maxT}t) HOOKED under ${plane.spec.name}${cargoNote}! Raise collective [W] to lift, press [V] to release!`);
      } else {
        ui.toast(keepRampOpen
          ? `🔒 ${vName} STRAPPED inside ${plane.spec.name} cargo hold${cargoNote}! [F] Exit car to board cockpit, or [I] Ignition ON to unstrap!`
          : `🚛 ${vName} strapped inside ${plane.spec.name} cargo hold${cargoNote}! Press [U] for ramp, [V] on runway to unload!`);
      }
    }
    return true;
  }

  unmountLocalVehicle(plane, vehicle, ui, audio) {
    if (!plane || !plane.loadedLocalVehicle || !vehicle) return false;
    const isSling = !!(plane.spec && plane.spec.slingTransport);
    const vName = (vehicle.spec && vehicle.spec.name) ? vehicle.spec.name : "Vehicle";

    if (isSling) {
      if (!plane.onGround && (plane.agl || 0) > 24) {
        if (ui) ui.toast("⚠ Descend below 24m AGL before releasing the slung vehicle!", true);
        return false;
      }
      if ((plane.speedKmh || 0) > 45) {
        if (ui) ui.toast("⚠ Slow below 45 km/h to safely set down the slung vehicle!", true);
        return false;
      }
      plane.loadedLocalVehicle = false;
      plane.slungMassKg = 0;
      const vehHalfH = ((vehicle.spec && vehicle.spec.bodyHeight) || 1.6) * 0.5 + ((vehicle.spec && vehicle.spec.wheelRadius) || 0.45);
      const dropX = vehicle.pos.x;
      const dropZ = vehicle.pos.z;
      const gh = this.world ? this.world.getTerrainInfo(dropX, dropZ, false).height : plane.gy;
      const dropY = Math.max(vehicle.pos.y, gh + vehHalfH * 0.92);
      vehicle.pos.set(dropX, dropY, dropZ);
      vehicle.vel.set((plane.vx || 0) * 0.45, Math.min(0, plane.vy || 0), (plane.vz || 0) * 0.45);
      if (vehicle.angVel) vehicle.angVel.set(0, 0, 0);
      if (vehicle.quat) {
        vehicle.quat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), plane.yaw || 0);
      }
      if (audio && audio.playWrench) audio.playWrench();
      if (ui) ui.toast(`🪝 ${vName} released from ${plane.spec.name} sling! Land & press [F] to drive it!`);
      return true;
    }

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
    plane.gearShorn = false;
    plane.gearStress = 0;
    plane.lowFuelWarned = false;
    if (Array.isArray(plane.turrets)) {
      for (let ti = 0; ti < plane.turrets.length; ti++) {
        const tr = plane.turrets[ti];
        tr.hp = tr.maxHp || 300;
        tr.dead = false;
        tr._failedApplied = false;
      }
    }
    const fSpec = plane.fortressSpec || (plane.mesh && plane.mesh.userData && plane.mesh.userData.fortressSpec);
    plane.ammoCannon = plane.spec.ammoCannon || 0;
    if (KK.PlaneHardpoints && KK.PlaneHardpoints.hasHardpoints(plane.id)) {
      KK.PlaneHardpoints.initPlaneLoadout(plane, typeof window !== "undefined" ? window.__GAME__ : null);
    } else {
      plane.ammoAAM = plane.spec.ammoAAM || 0;
      plane.ammoAGM = (fSpec && fSpec.ammoAGM !== undefined) ? Math.max(plane.spec.ammoAGM || 0, fSpec.ammoAGM) : (plane.spec.ammoAGM || 0);
      plane.ammoBombs = plane.spec.ammoBombs || 0;
      plane.ammoRockets = plane.spec.ammoRockets || 0;
      plane.ammoOrdnance = plane.ammoAAM + plane.ammoAGM;
    }
    plane.ammoSead = plane.spec.ammoSead || 0;
    plane.flares = plane.spec.flaresMax || 0;
    plane.fireLevel = 0;
    plane.engineTemp = 44;
    plane.pilotGStamina = 1.0;
    if (audio && audio.playWrench) audio.playWrench();
    if (ui) ui.toast(`🔧 ${plane.spec.name} ALL MODULES repaired (100%), refueled (${plane.fuelCapacity}L) & rearmed!`);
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
  // KEYBIND ACTIONS: [Q] FLAPS | [G] GEAR | [B] 5-FLARE SALVO | [L] LIGHTS | [;] ARMOR | [,] SMOKE | [V] VTOL
  // ==========================================================================
  cycleFlaps(plane, ui, audio) {
    if (!plane || (plane.spec && plane.spec.isHelicopter)) return;
    plane.flapsStage = ((plane.flapsStage || 0) + 1) % 4;
    const names = ["RAISED", "COMBAT (+18% Turn)", "TAKEOFF", "LANDING"];
    if (audio && audio.playLandingGear) audio.playLandingGear(plane.flapsStage > 0);
    if (ui) ui.toast(`🪽 Flaps [SPACE]: ${names[plane.flapsStage]}`);
  }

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
    if (plane.gearShorn) {
      plane.gearDown = false;
      return;
    }
    plane.gearDown = !plane.gearDown;
    if (audio && audio.playLandingGear) audio.playLandingGear(plane.gearDown);
    if (ui) ui.toast(plane.gearDown ? "🛬 Landing Gear [G]: EXTENDED" : "🛫 Landing Gear [G]: RETRACTED");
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
};
