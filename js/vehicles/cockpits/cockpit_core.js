// ============================================================================
// js/vehicles/cockpits/cockpit_core.js — Modular Cockpit Core, Hollow Cabins,
// Generic Archetype Gauges, Driver/Passenger Avatars, Wipers & Per-Car Hooks!
// ============================================================================
window.KK = window.KK || {};

KK.CockpitBuilder = {
  // Exact per-car cockpit geometry & archetype metadata!
  // Coordinate system: +Z = forward, +Y = up, +X = driver's LEFT, -X = driver's RIGHT
  CONFIGS: {},
  CUSTOM_COCKPITS: {},

  // Decentralization API: each car file registers its own cockpit config
  registerConfig(vehicleId, cfg) {
    if (vehicleId && cfg) this.CONFIGS[vehicleId] = cfg;
  },

  // Per-car custom cockpit module registration (gauges, dash details, wheel, seats, full override)
  registerCustomCockpit(ids, def) {
    if (!ids || !def) return;
    const list = Array.isArray(ids) ? ids : [ids];
    for (const id of list) {
      if (id) this.CUSTOM_COCKPITS[id] = def;
    }
  },

  // v18.3 PER-VEHICLE MULTI-SEAT PASSENGER LAYOUT (Supports 1–12+ visual passenger avatars, e.g. Toyota Coaster!)
  getPassengerSeats(vehicleId) {
    const cfg = this.getConfig(vehicleId);
    const zC = cfg.seatZ, yF = cfg.yFloor, w = cfg.cabW;
    const drvX = (cfg.special === "t72_periscope") ? 0 : ((cfg.rhd ? -1 : 1) * (w * 0.25));
    const pasX = -drvX;
    const seats = [];

    if (vehicleId === "toyota_coaster") {
      // 12-seat bus layout: front shotgun + 5 double-aisle rows down the bus cabin!
      seats.push({ x: pasX, y: yF + 0.09, z: zC - 0.06 });
      for (let r = 0; r < 5; r++) {
        const rz = zC - 1.10 - r * 0.92;
        seats.push({ x: -w * 0.29, y: yF + 0.09, z: rz });
        seats.push({ x:  w * 0.29, y: yF + 0.09, z: rz });
      }
      seats.push({ x: 0, y: yF + 0.09, z: zC - 5.65 });
      return seats;
    }
    if (vehicleId === "uaz452" || vehicleId === "delica") {
      // 6-seat van layout: front shotgun + 2 middle + 3 rear bench
      seats.push({ x: pasX, y: yF + 0.09, z: zC - 0.06 });
      seats.push({ x: -w * 0.27, y: yF + 0.09, z: zC - 1.05 });
      seats.push({ x:  w * 0.27, y: yF + 0.09, z: zC - 1.05 });
      seats.push({ x: -w * 0.30, y: yF + 0.09, z: zC - 2.02 });
      seats.push({ x:  0,        y: yF + 0.09, z: zC - 2.02 });
      seats.push({ x:  w * 0.30, y: yF + 0.09, z: zC - 2.02 });
      return seats;
    }
    if (vehicleId === "btr80" || vehicleId === "komodo_std" || vehicleId === "komodo_recon" || vehicleId === "komodo_turret" || vehicleId === "humvee" || vehicleId === "mega_cruiser") {
      // 5-seat armored troop / tactical layout
      seats.push({ x: pasX, y: yF + 0.09, z: zC - 0.06 });
      seats.push({ x: -w * 0.28, y: yF + 0.09, z: zC - 0.96 });
      seats.push({ x:  w * 0.28, y: yF + 0.09, z: zC - 0.96 });
      seats.push({ x: -w * 0.28, y: yF + 0.09, z: zC - 1.80 });
      seats.push({ x:  w * 0.28, y: yF + 0.09, z: zC - 1.80 });
      return seats;
    }
    if (cfg.special === "t72_periscope") {
      // Tank commander/loader crew spots
      seats.push({ x: 0.45, y: yF + 0.48, z: zC - 0.95 });
      seats.push({ x: -0.45, y: yF + 0.48, z: zC - 0.95 });
      return seats;
    }
    if (vehicleId === "nsx_typer" || vehicleId === "gr_gt" || vehicleId === "adder_vx" || vehicleId === "porsche_dakar" || vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12" || vehicleId === "kamaz" || vehicleId === "maz537" || vehicleId === "bm21" || vehicleId === "lambo_tractor") {
      // Classic 2-seat cab (1 passenger seat)
      seats.push({ x: pasX, y: yF + 0.09, z: zC - 0.06 });
      return seats;
    }
    // Standard 4-seat cars & SUVs (shotgun + rear left + rear right)
    seats.push({ x: pasX, y: yF + 0.09, z: zC - 0.06 });
    seats.push({ x: -w * 0.26, y: yF + 0.09, z: zC - 0.88 });
    seats.push({ x:  w * 0.26, y: yF + 0.09, z: zC - 0.88 });
    return seats;
  },

  getConfig(vehicleId) {
    return this.CONFIGS[vehicleId] || this.CONFIGS.uaz452;
  },

  _clipPolygonX(pts, boundX, keepGreater) {
    const out = [];
    const n = pts.length;
    if (n < 3) return out;
    const isIn = (p) => keepGreater ? (p.x >= boundX - 1e-4) : (p.x <= boundX + 1e-4);
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const aIn = isIn(a), bIn = isIn(b);
      if (aIn && bIn) {
        out.push({ x: b.x, y: b.y });
      } else if (aIn && !bIn) {
        const t = (boundX - a.x) / (Math.abs(b.x - a.x) < 1e-6 ? 1e-6 : (b.x - a.x));
        out.push({ x: boundX, y: a.y + (b.y - a.y) * t });
      } else if (!aIn && bIn) {
        const t = (boundX - a.x) / (Math.abs(b.x - a.x) < 1e-6 ? 1e-6 : (b.x - a.x));
        out.push({ x: boundX, y: a.y + (b.y - a.y) * t });
        out.push({ x: b.x, y: b.y });
      }
    }
    return out;
  },

  _extrudePts(pts, width, mat, bevelSize, bevelThick, offsetX = 0) {
    if (!pts || pts.length < 3) return null;
    const clean = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const prev = clean.length ? clean[clean.length - 1] : null;
      if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > 0.004) clean.push(p);
    }
    if (clean.length >= 2 && Math.hypot(clean[0].x - clean[clean.length - 1].x, clean[0].y - clean[clean.length - 1].y) <= 0.004) {
      clean.pop();
    }
    if (clean.length < 3) return null;
    let area2 = 0;
    for (let i = 0; i < clean.length; i++) {
      const a = clean[i], b = clean[(i + 1) % clean.length];
      area2 += a.x * b.y - b.x * a.y;
    }
    if (Math.abs(area2) * 0.5 < 0.004) return null;

    const sh = new THREE.Shape();
    sh.moveTo(clean[0].x, clean[0].y);
    for (let i = 1; i < clean.length; i++) sh.lineTo(clean[i].x, clean[i].y);
    sh.closePath();
    const innerDepth = Math.max(0.03, width - bevelThick * 2);
    const geo = new THREE.ExtrudeGeometry(sh, {
      depth: innerDepth, bevelEnabled: bevelThick > 0.005, bevelThickness: bevelThick,
      bevelSize: Math.min(bevelSize, 0.04), bevelSegments: 2, curveSegments: 8
    });
    geo.translate(0, 0, -innerDepth * 0.5);
    geo.rotateY(-Math.PI / 2);
    if (offsetX !== 0) geo.translate(offsetX, 0, 0);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  },

  _clipPolygonBelowY(pts, maxY) {
    const out = [];
    const n = pts.length;
    if (n < 3) return out;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const aIn = a.y <= maxY + 1e-4;
      const bIn = b.y <= maxY + 1e-4;
      if (aIn && bIn) {
        out.push({ x: b.x, y: b.y });
      } else if (aIn && !bIn) {
        const t = (maxY - a.y) / Math.max(1e-6, b.y - a.y);
        out.push({ x: a.x + (b.x - a.x) * t, y: maxY });
      } else if (!aIn && bIn) {
        const t = (maxY - a.y) / Math.min(-1e-6, b.y - a.y);
        out.push({ x: a.x + (b.x - a.x) * t, y: maxY });
        out.push({ x: b.x, y: b.y });
      }
    }
    return out;
  },

  _makePillar(ax, ay, az, bx, by, bz, radius, mat) {
    const a = new THREE.Vector3(ax, ay, az);
    const b = new THREE.Vector3(bx, by, bz);
    const dir = b.clone().sub(a);
    const len = dir.length();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(radius * 2, len, radius * 2), mat);
    mesh.position.copy(a).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    return mesh;
  },

  // TRUE SEE-THROUGH HOLLOW GREENHOUSE BUILDER!
  buildHollowExtrudedBody(shape, width, matPaint, bevelSize, bevelThick, cfg, matPillarOverride = null) {
    const group = new THREE.Group();
    const beltY = cfg.beltY;
    const rawPts = shape.getPoints(12);

    const lowerPts = this._clipPolygonBelowY(rawPts, beltY);
    if (lowerPts.length >= 3) {
      // TRUE HOLLOW LOWER CABIN TUB! Carves out [zCabRear .. zCabFront] so gauges, dash, wheel & seats sit in open air!
      const zCabFront = cfg.seatZ + 0.72;
      let zMinLower = cfg.seatZ - 0.65;
      for (let i = 0; i < lowerPts.length; i++) if (lowerPts[i].x < zMinLower) zMinLower = lowerPts[i].x;
      const isLongCab = (cfg.seatZ - zMinLower) > 1.85;
      const zCabRear  = isLongCab ? (zMinLower + 0.36) : (cfg.seatZ - 0.65);
      const frontPts = this._clipPolygonX(lowerPts, zCabFront, true);
      const rearPts  = this._clipPolygonX(lowerPts, zCabRear, false);
      const midPts   = this._clipPolygonX(this._clipPolygonX(lowerPts, zCabRear, true), zCabFront, false);

      // v15.6.1 TRUE HOLLOW ENGINE BAY! Carves out front bay between left/right fenders & front nose!
      let zNoseMax = zCabFront;
      for (let i = 0; i < frontPts.length; i++) if (frontPts[i].x > zNoseMax) zNoseMax = frontPts[i].x;
      if (frontPts.length >= 3 && (zNoseMax - zCabFront) > 0.72) {
        const zNoseCut = zNoseMax - 0.24;
        const nosePts = this._clipPolygonX(frontPts, zNoseCut, true);
        const bayPts  = this._clipPolygonX(frontPts, zNoseCut, false);
        const mNose = this._extrudePts(nosePts, width, matPaint, bevelSize * 0.7, bevelThick * 0.7, 0);
        if (mNose) group.add(mNose);
        if (bayPts.length >= 3) {
          const fenderThick = Math.min(0.28, width * 0.16);
          const fOff = Math.max(0.25, width * 0.5 - fenderThick * 0.5);
          const fL = this._extrudePts(bayPts, fenderThick, matPaint, 0.02, 0.02, -fOff);
          const fR = this._extrudePts(bayPts, fenderThick, matPaint, 0.02, 0.02,  fOff);
          if (fL) group.add(fL);
          if (fR) group.add(fR);
          const bayFloorPts = this._clipPolygonBelowY(bayPts, cfg.yFloor + 0.06);
          if (!this._matBayDark) this._matBayDark = new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.92, metalness: 0.2 });
          const mBayFloor = this._extrudePts(bayFloorPts, width - fenderThick * 1.6, this._matBayDark, 0.01, 0.01, 0);
          if (mBayFloor) group.add(mBayFloor);
        }
      } else {
        const mFront = this._extrudePts(frontPts, width, matPaint, bevelSize, bevelThick, 0);
        if (mFront) group.add(mFront);
      }
      const mRear = this._extrudePts(rearPts, width, matPaint, bevelSize, bevelThick, 0);
      if (mRear) group.add(mRear);
      if (midPts.length >= 3) {
        const doorThick = 0.13;
        const sideOffset = Math.max(0.25, width * 0.5 - doorThick * 0.5);
        const mL = this._extrudePts(midPts, doorThick, matPaint, 0.015, 0.01, -sideOffset);
        const mR = this._extrudePts(midPts, doorThick, matPaint, 0.015, 0.01,  sideOffset);
        if (mL) group.add(mL);
        if (mR) group.add(mR);
        const floorPts = this._clipPolygonBelowY(midPts, cfg.yFloor + 0.02);
        const mFloor = this._extrudePts(floorPts, Math.max(0.60, width - 0.58), matPaint, 0.01, 0.01, 0);
        if (mFloor) group.add(mFloor);
      }
    }

    const upperPts = rawPts.filter((p) => p.y > beltY + 0.03);
    if (upperPts.length >= 2) {
      let roofY = beltY + 0.55;
      for (const p of upperPts) if (p.y > roofY) roofY = p.y;

      const beltBand = rawPts.filter((p) => Math.abs(p.y - beltY) < 0.22);
      const roofTol  = (cfg.special === "nsx_typer") ? 0.05 : 0.16;
      const roofBand = upperPts.filter((p) => p.y >= roofY - roofTol);

      const crossingsZ = [];
      for (let i = 0; i < rawPts.length; i++) {
        const a = rawPts[i], b = rawPts[(i + 1) % rawPts.length];
        if ((a.y <= beltY && b.y > beltY) || (a.y > beltY && b.y <= beltY)) {
          const t = (beltY - a.y) / (b.y - a.y);
          crossingsZ.push(a.x + (b.x - a.x) * t);
        }
      }
      const zFrontBot = crossingsZ.length >= 2 ? Math.max(...crossingsZ) : (beltBand.length ? Math.max(...beltBand.map((p) => p.x)) : 0.85);
      const zRearBot  = (cfg.special === "nsx_typer") ? -1.76 : (crossingsZ.length >= 2 ? Math.min(...crossingsZ) : (beltBand.length ? Math.min(...beltBand.map((p) => p.x)) : -1.2));
      const zFrontTop = (cfg.special === "nsx_typer") ? 0.16 : (roofBand.length ? Math.max(...roofBand.map((p) => p.x)) : (zFrontBot - 0.35));
      const zRearTop  = (cfg.special === "nsx_typer") ? -0.46 : (roofBand.length ? Math.min(...roofBand.map((p) => p.x)) : (zRearBot + 0.25));

      const roofLen = Math.max(0.65, zFrontTop - zRearTop + 0.08);
      const roofZ   = (zFrontTop + zRearTop) * 0.5;
      const roofW   = width - 0.12;
      const halfW   = roofW * 0.47;
      const pMat    = matPillarOverride || matPaint;

      const roofCap = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.09, roofLen), pMat);
      roofCap.position.set(0, roofY - 0.03, roofZ);
      roofCap.castShadow = true; roofCap.receiveShadow = true;
      group.add(roofCap);

      for (const sx of [-1, 1]) {
        group.add(this._makePillar(sx * halfW, beltY - 0.04, zFrontBot, sx * halfW, roofY - 0.04, zFrontTop, 0.046, pMat));
        group.add(this._makePillar(sx * halfW, beltY - 0.04, zRearBot,  sx * halfW, roofY - 0.04, zRearTop,  0.058, pMat));
        if (roofLen > 1.25) {
          const bZ = roofZ + 0.06;
          group.add(this._makePillar(sx * halfW, beltY - 0.04, bZ, sx * halfW, roofY - 0.04, bZ, 0.044, pMat));
        }
      }
      if (cfg.splitWind) {
        group.add(this._makePillar(0, beltY - 0.04, zFrontBot, 0, roofY - 0.04, zFrontTop, 0.032, pMat));
      }
      const fHeader = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.07, 0.09), pMat);
      fHeader.position.set(0, roofY - 0.04, zFrontTop);
      group.add(fHeader);

      // v15.6 FORM-FITTING TRAPEZOIDAL SIDE WINDOWS, WINDSHIELD & REAR GLASS!
      const matFormGlass = new THREE.MeshBasicMaterial({ color: 0x4c7c9c, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
      const glassMeshes = [];
      const makeQuad = (p0, p1, p2, p3) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute([
          p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2],
          p0[0], p0[1], p0[2], p2[0], p2[1], p2[2], p3[0], p3[1], p3[2]
        ], 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute([
          0, 0, 1, 0, 1, 1,
          0, 0, 1, 1, 0, 1
        ], 2));
        g.computeVertexNormals();
        const qm = new THREE.Mesh(g, matFormGlass);
        qm.castShadow = false;
        qm.receiveShadow = false;
        qm.userData._isFormGlass = true;
        glassMeshes.push(qm);
        return qm;
      };
      const yB = beltY - 0.01, yT = roofY - 0.05;
      const hwG = halfW - 0.015;
      for (const sx of [-1, 1]) {
        const xS = sx * hwG;
        group.add(makeQuad(
          [xS, yB, zFrontBot - 0.03], [xS, yB, zRearBot + 0.03],
          [xS, yT, zRearTop + 0.03],  [xS, yT, zFrontTop - 0.03]
        ));
      }
      group.add(makeQuad(
        [-hwG, yB, zFrontBot], [hwG, yB, zFrontBot],
        [ hwG, yT, zFrontTop], [-hwG, yT, zFrontTop]
      ));
      group.add(makeQuad(
        [-hwG, yB, zRearBot], [hwG, yB, zRearBot],
        [ hwG, yT, zRearTop], [-hwG, yT, zRearTop]
      ));
      group.userData._matFormGlass = matFormGlass;
      group.userData._glassMeshes = glassMeshes;
    }
    return group;
  },

  _createGaugeCanvas(arch, style) {
    const stKey = style || arch || "overland_util";
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 192;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;

    const palette = {
      supercar:       { bg: "#090a0e", face: "#0e1017", rim: "#e63946", text: "#ffd166", tick: "#cbd5e1", needle: "#ff2a44", accent: "#ffd166", centralTach: true },
      jdm_sports:     { bg: "#0b0f17", face: "#070a10", rim: "#d92638", text: "#00f0ff", tick: "#e2e8f0", needle: "#ff3355", accent: "#ffbe0b" },
      luxury:         { bg: "#1b120c", face: "#130d09", rim: "#d4af37", text: "#f6e7cb", tick: "#e7d3ad", needle: "#f4f1ea", accent: "#e9c46a" },
      overland_util:  { bg: "#111518", face: "#090c0f", rim: "#c9962a", text: "#ffd166", tick: "#d9e2ec", needle: "#ff7b1c", accent: "#2de08b" },
      budget_econ:    { bg: "#181c20", face: "#111519", rim: "#7c8896", text: "#b7e4c7", tick: "#d0d7de", needle: "#ff6b35", accent: "#95d5b2" },
      ancient_soviet: { bg: "#121c16", face: "#0b130e", rim: "#63846a", text: "#8ee69c", tick: "#a3d9a5", needle: "#f1faee", accent: "#ffb703" },
      minibus:        { bg: "#13171b", face: "#0c1014", rim: "#8d99ae", text: "#edf2f4", tick: "#cbd5e1", needle: "#ff8811", accent: "#00d4ff" },
      military_apc:   { bg: "#0e140e", face: "#080c08", rim: "#6b7d4c", text: "#b5e48c", tick: "#95b870", needle: "#ff4d4d", accent: "#ffd166" }
    }[stKey] || { bg: "#111518", face: "#090c0f", rim: "#888", text: "#fff", tick: "#ddd", needle: "#f33", accent: "#ff0" };

    const drawDial = (cx, cy, r, frac, maxVal, steps, valText, label, redlineStart = 0.82) => {
      const clamped = Math.max(0, Math.min(1, frac));
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = palette.face; ctx.fill();
      ctx.strokeStyle = palette.rim; ctx.lineWidth = 4; ctx.stroke();

      const startA = Math.PI * 0.78, endA = Math.PI * 2.22;
      const spanA = endA - startA;

      if (redlineStart < 1.0) {
        ctx.beginPath();
        ctx.arc(cx, cy, r - 9, startA + spanA * redlineStart, endA);
        ctx.strokeStyle = "#e61938"; ctx.lineWidth = 6; ctx.stroke();
      }

      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const a = startA + spanA * f;
        const cosA = Math.cos(a), sinA = Math.sin(a);
        ctx.beginPath();
        ctx.moveTo(cx + cosA * (r - 14), cy + sinA * (r - 14));
        ctx.lineTo(cx + cosA * (r - 4), cy + sinA * (r - 4));
        ctx.strokeStyle = (f >= redlineStart) ? "#ff3b5c" : palette.tick;
        ctx.lineWidth = 2.6; ctx.stroke();

        const numVal = Math.round((maxVal * f));
        ctx.fillStyle = (f >= redlineStart) ? "#ff5a72" : palette.tick;
        ctx.font = `bold ${r > 66 ? 13 : 11}px monospace`;
        ctx.fillText(String(numVal), cx + cosA * (r - 24), cy + sinA * (r - 24));
      }

      ctx.beginPath();
      ctx.arc(cx, cy, r - 5, startA, startA + spanA * clamped);
      ctx.strokeStyle = clamped > redlineStart ? "#ff2a4a" : palette.text;
      ctx.lineWidth = 3.5; ctx.stroke();

      const ang = startA + spanA * clamped;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ang) * 10, cy - Math.sin(ang) * 10);
      ctx.lineTo(cx + Math.cos(ang) * (r - 12), cy + Math.sin(ang) * (r - 12));
      ctx.strokeStyle = palette.needle; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#22262e"; ctx.fill();
      ctx.strokeStyle = palette.rim; ctx.lineWidth = 2; ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = `bold ${r > 66 ? 26 : 22}px monospace`;
      ctx.fillText(valText, cx, cy + r * 0.34);
      ctx.fillStyle = palette.text;
      ctx.font = "bold 11px monospace";
      ctx.fillText(label, cx, cy + r * 0.62);
      ctx.textBaseline = "alphabetic";
    };

    const draw = (st) => {
      ctx.fillStyle = palette.bg; ctx.fillRect(0, 0, 512, 192);
      ctx.strokeStyle = palette.rim; ctx.lineWidth = 3; ctx.strokeRect(3, 3, 506, 186);

      if (st.empGlitch > 0) {
        const isRad = (st.empKind === "radiation");
        drawDial(104, 98, 74, Math.random(), 9, 9, (Math.random() * 9.9).toFixed(1), isRad ? "RAD ERR" : "STATIC");
        drawDial(408, 98, 74, Math.random(), 240, 6, String(Math.floor(Math.random() * 999)), "ERR", 1.1);
        ctx.fillStyle = isRad ? "#00e5ff" : "#ff3b5c";
        ctx.font = "bold 36px monospace"; ctx.textAlign = "center";
        ctx.fillText(Math.random() < 0.5 ? "ERR" : (isRad ? "RAD!" : "###"), 256, 84);
        for (let k = 0; k < 8; k++) {
          ctx.fillStyle = isRad ? "rgba(0,229,255,0.28)" : "rgba(255,60,90,0.24)";
          ctx.fillRect(0, Math.random() * 192, 512, 3 + Math.random() * 6);
        }
        tex.needsUpdate = true;
        return;
      }

      const redline = st.redlineRpm || 6500;
      const rpm = st.rpm || 800;
      const rpmNorm = Math.max(0, Math.min(1, rpm / redline));
      const spdKmh = Math.round(st.speedKmh || 0);
      const maxSpdDial = (stKey === "supercar" || stKey === "jdm_sports") ? 320 : (stKey === "ancient_soviet" ? 140 : 220);
      const gTxt = st.gear === -1 ? "R" : (st.gear === 0 ? "N" : String(st.gear || 1));

      if (palette.centralTach) {
        const leds = 10;
        for (let i = 0; i < leds; i++) {
          const lit = rpmNorm > (0.52 + i * 0.045);
          ctx.fillStyle = !lit ? "#1f242c" : (i >= 7 ? "#ff1738" : (i >= 4 ? "#ffbe0b" : "#2de08b"));
          ctx.fillRect(166 + i * 18, 9, 14, 7);
        }
        drawDial(256, 108, 78, rpmNorm, Math.ceil(redline / 1000), Math.min(10, Math.ceil(redline / 1000)), gTxt, "GEAR / x1000", 0.84);

        ctx.textAlign = "center";
        ctx.fillStyle = "#ffffff"; ctx.font = "bold 52px monospace";
        ctx.fillText(String(spdKmh), 86, 106);
        ctx.fillStyle = palette.text; ctx.font = "bold 14px monospace";
        ctx.fillText("KM/H", 86, 130);
        ctx.fillStyle = "#94a3b8"; ctx.font = "bold 13px monospace";
        ctx.fillText(`${(st.boostPsi || 0).toFixed(1)} PSI`, 86, 158);

        if (typeof st.timeOfDay === "number") {
          const hrs = Math.floor(((st.timeOfDay % 24) + 24) % 24);
          const mins = Math.floor((((st.timeOfDay % 1) + 1) % 1) * 60);
          ctx.fillStyle = palette.accent; ctx.font = "bold 18px monospace";
          ctx.fillText(String(hrs).padStart(2, "0") + ":" + String(mins).padStart(2, "0"), 426, 52);
        }
        ctx.fillStyle = palette.text; ctx.font = "bold 16px monospace";
        ctx.fillText(`${Math.round(st.coolantTemp || 85)}°C`, 426, 92);
        const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
        ctx.fillStyle = "#1d2630"; ctx.fillRect(376, 114, 100, 12);
        ctx.fillStyle = fuelF < 0.2 ? "#ff2a4a" : "#2de08b"; ctx.fillRect(376, 114, 100 * fuelF, 12);
        ctx.fillStyle = "#cbd5e1"; ctx.font = "bold 11px monospace";
        ctx.fillText("FUEL", 426, 142);
      } else if (stKey === "jdm_sports") {
        const leds = 12;
        for (let i = 0; i < leds; i++) {
          const lit = rpmNorm > (0.48 + i * 0.042);
          ctx.fillStyle = !lit ? "#18202c" : (i >= 9 ? "#ff1744" : (i >= 6 ? "#ffbe0b" : "#00f0ff"));
          ctx.fillRect(112 + i * 24, 8, 19, 7);
        }
        drawDial(122, 110, 76, rpmNorm, Math.ceil(redline / 1000), Math.min(10, Math.ceil(redline / 1000)), (rpm / 1000).toFixed(1), "x1000 RPM", 0.84);

        ctx.fillStyle = "rgba(217, 38, 56, 0.16)";
        ctx.fillRect(216, 38, 80, 78);
        ctx.strokeStyle = "#d92638"; ctx.lineWidth = 2;
        ctx.strokeRect(216, 38, 80, 78);
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffbe0b"; ctx.font = "bold 54px monospace";
        ctx.fillText(gTxt, 256, 95);
        ctx.fillStyle = "#00f0ff"; ctx.font = "bold 11px monospace";
        ctx.fillText(st.driveMode || "SPORT", 256, 111);

        const boostNorm = Math.max(0, Math.min(1, ((st.boostPsi || 0) + 5) / 30));
        ctx.fillStyle = "#141c26"; ctx.fillRect(208, 128, 96, 12);
        ctx.fillStyle = boostNorm > 0.72 ? "#ff2a4a" : "#00f0ff";
        ctx.fillRect(208, 128, 96 * boostNorm, 12);
        ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 11px monospace";
        ctx.fillText(`BOOST ${(st.boostPsi || 0).toFixed(1)} PSI`, 256, 155);

        ctx.fillStyle = "#ffffff"; ctx.font = "bold 56px monospace";
        ctx.fillText(String(spdKmh), 404, 96);
        ctx.fillStyle = "#00f0ff"; ctx.font = "bold 14px monospace";
        ctx.fillText("KM/H", 404, 118);

        const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
        ctx.fillStyle = "#18222e"; ctx.fillRect(344, 132, 120, 10);
        ctx.fillStyle = fuelF < 0.2 ? "#ff2a4a" : "#2de08b"; ctx.fillRect(344, 132, 120 * fuelF, 10);
        ctx.fillStyle = "#94a3b8"; ctx.font = "bold 11px monospace";
        ctx.fillText(`${Math.round(st.coolantTemp || 85)}°C  •  FUEL ${Math.round(fuelF * 100)}%`, 404, 158);
      } else {
        drawDial(104, 100, 76, rpmNorm, Math.ceil(redline / 1000), Math.min(9, Math.ceil(redline / 1000)), (rpm / 1000).toFixed(1), "x1000 RPM", 0.82);
        drawDial(408, 100, 76, Math.min(1, spdKmh / maxSpdDial), maxSpdDial, 6, String(spdKmh), "KM/H", 1.1);

        ctx.textAlign = "center";
        if (typeof st.timeOfDay === "number") {
          const hrs = Math.floor(((st.timeOfDay % 24) + 24) % 24);
          const mins = Math.floor((((st.timeOfDay % 1) + 1) % 1) * 60);
          ctx.fillStyle = palette.accent; ctx.font = "bold 16px monospace";
          ctx.fillText(String(hrs).padStart(2, "0") + ":" + String(mins).padStart(2, "0"), 256, 30);
        }
        ctx.fillStyle = palette.accent; ctx.font = "bold 46px monospace";
        ctx.fillText(gTxt, 256, 86);
        ctx.fillStyle = palette.text; ctx.font = "bold 14px monospace";
        ctx.fillText(`${(st.boostPsi || 0).toFixed(0)} PSI | ${Math.round(st.coolantTemp || 85)}°C`, 256, 112);

        const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
        ctx.fillStyle = "#1d2630"; ctx.fillRect(198, 126, 116, 11);
        ctx.fillStyle = fuelF < 0.2 ? "#ff2a4a" : "#2de08b"; ctx.fillRect(198, 126, 116 * fuelF, 11);

        ctx.font = "bold 13px monospace";
        const dmTxt = st.driveMode || "4H";
        ctx.fillStyle = dmTxt === "4L" ? "#ffbe0b" : ((dmTxt === "4H" || dmTxt === "AWD" || dmTxt === "TRK") ? "#00e5ff" : "#7a8a99");
        ctx.fillText(dmTxt, 214, 162);
        ctx.fillStyle = (st.frontLock || st.rearLock) ? "#ff595e" : "#3a4552"; ctx.fillText("LCK", 256, 162);
        ctx.fillStyle = st.wipersOn ? "#00e5ff" : "#3a4552"; ctx.fillText("WPR", 298, 162);
      }
      if (st.hasBlown) {
        ctx.fillStyle = "#ff2a4a"; ctx.font = "bold 15px monospace"; ctx.textAlign = "center";
        ctx.fillText("FLAT TIRE!", 256, 182);
      }
      tex.needsUpdate = true;
    };
    draw({});
    return { tex, draw };
  },

  _getCrackedGlassTex() {
    if (this._crackedGlassTex) return this._crackedGlassTex;
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "rgba(76, 124, 156, 0.36)";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(248, 253, 255, 0.96)";
    ctx.lineWidth = 2.5;
    for (const [cx, cy] of [[86, 108], [174, 146]]) {
      for (let r = 0; r < 9; r++) {
        const a = (r / 9) * Math.PI * 2 + 0.2;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44);
        ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.stroke();
    }
    this._crackedGlassTex = new THREE.CanvasTexture(cv);
    return this._crackedGlassTex;
  },

  buildCockpit(chassis, vehicleId, spec, isLocal, hasRearBench = false) {
    const cfg = this.getConfig(vehicleId);
    const custom = this.CUSTOM_COCKPITS[vehicleId] || (cfg && cfg.special && this.CUSTOM_COCKPITS[cfg.special]) || null;

    // Full cockpit override (e.g., armored tank periscope bay)
    if (custom && typeof custom.buildFull === "function") {
      return custom.buildFull.call(this, chassis, spec, isLocal, vehicleId, cfg);
    }
    if (cfg.special === "t72_periscope" && this._buildTankDriverCockpit) {
      return this._buildTankDriverCockpit(chassis, spec, isLocal, vehicleId);
    }

    const arch = cfg.arch, zC = cfg.seatZ, yF = cfg.yFloor, w = cfg.cabW;
    const drvX = (cfg.special === "t72_periscope") ? 0 : ((cfg.rhd ? -1 : 1) * (w * 0.25));
    const pasX = -drvX;

    const cockpitGrp = new THREE.Group();
    chassis.add(cockpitGrp);

    const style = cfg.style || arch;
    const dashCol = style === "ancient_soviet" ? 0x3b4840 : (style === "budget_econ" ? 0x5c636b : (style === "luxury" ? 0x2a1d15 : (style === "supercar" ? 0x14161b : (style === "military_apc" ? 0x2b3026 : 0x1b1e24))));
    const trimCol = style === "luxury" ? 0x7c441e : (style === "supercar" ? 0x22262e : (style === "ancient_soviet" ? 0x4c5c50 : (style === "jdm_sports" ? 0x252a33 : 0x2c3036)));
    const seatCol = style === "luxury" ? 0xd4be98 : (style === "supercar" ? 0x18191e : (style === "jdm_sports" ? 0x1e2128 : (style === "ancient_soviet" ? 0x4a3525 : (style === "budget_econ" ? 0x3e444c : 0x2a2e33))));
    const accentCol = style === "supercar" ? 0xffb703 : (style === "luxury" ? 0xd4af37 : (style === "jdm_sports" ? 0xd91e26 : (cfg.special === "tractor" ? 0xff7b1c : 0x38b000)));
    const wheelRimCol = style === "luxury" ? 0x5e3418 : (style === "ancient_soviet" ? 0x231d19 : 0x15171a);
    const spokeCol = style === "luxury" ? 0xd4c39a : (style === "supercar" ? 0x333842 : (style === "jdm_sports" ? 0x9aa4ae : 0x3b4046));

    const matDash = new THREE.MeshLambertMaterial({ color: dashCol });
    const matTrim = new THREE.MeshLambertMaterial({ color: trimCol });
    const matSeat = new THREE.MeshLambertMaterial({ color: seatCol });
    const matAccent = new THREE.MeshLambertMaterial({ color: accentCol });
    const matWheelRim = new THREE.MeshLambertMaterial({ color: wheelRimCol });
    const matSpoke = new THREE.MeshLambertMaterial({ color: spokeCol });

    const floorLen = (vehicleId === "bm21") ? 1.18 : 1.55;
    const floorMat = (custom && custom.floorColor !== undefined)
      ? new THREE.MeshLambertMaterial({ color: custom.floorColor })
      : matDash;
    const floorPan = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.08, floorLen), floorMat);
    floorPan.position.set(0, yF - 0.02, zC - 0.05); cockpitGrp.add(floorPan);

    const dashZ = zC + 0.52 - (cfg.dashBack || 0), dashY = cfg.beltY - 0.05 - (cfg.dashDrop || 0);
    const tunnelW = (arch === "military") ? 0.56 : 0.26;
    const tunnelH = (arch === "military") ? 0.44 : 0.24;
    let gaugeSys = null;
    let shifterPivot = null;
    let customOnUpdate = null;

    const cCtx = {
      vehicleId, spec, isLocal, cfg, arch, style, zC, yF, w, drvX, pasX,
      dashZ, dashY, tunnelW, tunnelH, cockpitGrp,
      matDash, matTrim, matSeat, matAccent, matWheelRim, matSpoke
    };

    if (custom && typeof custom.buildInterior === "function") {
      const res = custom.buildInterior.call(this, cCtx) || {};
      gaugeSys = res.gaugeSys || null;
      shifterPivot = res.shifterPivot || null;
      customOnUpdate = res.onUpdate || null;
    } else {
      const dashMain = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, (cfg.dashDrop ? 0.20 : 0.28), (cfg.dashDrop ? 0.30 : 0.42)), matDash);
      dashMain.position.set(0, dashY, dashZ); cockpitGrp.add(dashMain);
      const trimStrip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.06, 0.44), matTrim);
      trimStrip.position.set(0, dashY + 0.02, dashZ - 0.01); cockpitGrp.add(trimStrip);
      const binnacle = new THREE.Mesh(new THREE.BoxGeometry(0.52, (cfg.dashDrop ? 0.17 : 0.22), (cfg.dashDrop ? 0.16 : 0.20)), matDash);
      binnacle.position.set(drvX, dashY + 0.155, dashZ - 0.04); cockpitGrp.add(binnacle);

      if (isLocal) {
        gaugeSys = (custom && typeof custom.createGauge === "function")
          ? custom.createGauge.call(this, vehicleId, cfg)
          : this._createGaugeCanvas(arch, style);
        const gPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.172), new THREE.MeshBasicMaterial({ map: gaugeSys.tex }));
        gPlane.position.set(drvX, dashY + 0.16, dashZ - 0.148);
        gPlane.rotation.y = Math.PI; gPlane.rotation.x = 0.12;
        cockpitGrp.add(gPlane);
      }

      const tunnel = new THREE.Mesh(new THREE.BoxGeometry(tunnelW, tunnelH, 1.05), matDash);
      tunnel.position.set(0, yF + tunnelH * 0.5, zC + 0.12); cockpitGrp.add(tunnel);
      shifterPivot = new THREE.Group();
      shifterPivot.position.set(0, yF + tunnelH, zC + 0.22);
      const shifterStick = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.28, 6), matSpoke);
      shifterStick.position.set(0, 0.14, 0); shifterPivot.add(shifterStick);
      const shiftKnob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), matAccent);
      shiftKnob.position.set(0, 0.28, 0); shifterPivot.add(shiftKnob);
      cockpitGrp.add(shifterPivot);

      // Shared JDM contrast stitching & shift bar
      if (arch === "jdm") {
        const matCarbDash = new THREE.MeshLambertMaterial({ color: 0x161920 });
        const matStitch   = new THREE.MeshBasicMaterial({ color: (custom && custom.stitchColor) ? custom.stitchColor : 0xff2238 });
        const matCyanScr  = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
        const matAmbScr   = new THREE.MeshBasicMaterial({ color: 0xffb703 });
        const matRedBtn   = new THREE.MeshBasicMaterial({ color: 0xff1e38 });
        cCtx.matCarbDash = matCarbDash;
        cCtx.matStitch = matStitch;
        cCtx.matCyanScr = matCyanScr;
        cCtx.matAmbScr = matAmbScr;
        cCtx.matRedBtn = matRedBtn;

        const stitch = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.012, 0.014), matStitch);
        stitch.position.set(0, dashY + 0.095, dashZ - 0.145); cockpitGrp.add(stitch);
        const sLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.012, 0.016), matRedBtn);
        sLed.position.set(drvX, dashY + 0.245, dashZ - 0.13); cockpitGrp.add(sLed);
      } else if (arch === "overland") {
        const grab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.06), matSpoke);
        grab.position.set(pasX, dashY + 0.06, dashZ - 0.22); cockpitGrp.add(grab);
        for (let s = 0; s < 3; s++) {
          const sw = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 0.03), new THREE.MeshBasicMaterial({ color: s === 0 ? 0xffb703 : 0x2de08b }));
          sw.position.set(-0.07 + s * 0.07, dashY + 0.06, dashZ - 0.215); cockpitGrp.add(sw);
        }
      } else if (arch === "soviet") {
        for (let s = 0; s < 4; s++) {
          const sw = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.06, 6), matSpoke);
          sw.rotation.x = Math.PI / 2; sw.position.set(-0.14 + s * 0.09, dashY + 0.04, dashZ - 0.22); cockpitGrp.add(sw);
        }
      } else if (arch === "military") {
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 4; c++) {
            const led = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.025), new THREE.MeshBasicMaterial({ color: r === 0 ? 0x52b788 : 0xe63946 }));
            led.position.set(-0.12 + c * 0.08, dashY + 0.06 - r * 0.07, dashZ - 0.215); cockpitGrp.add(led);
          }
        }
      }

      // Per-car bespoke dash/console/cabin details hook
      if (custom && typeof custom.buildDashDetails === "function") {
        const detRes = custom.buildDashDetails.call(this, cCtx);
        if (detRes && typeof detRes.onUpdate === "function") customOnUpdate = detRes.onUpdate;
      }

      // Shared style-specific cabin details (Luxury wood/clock, Minibus mirror)
      if (style === "luxury") {
        const woodVeneer = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.075, 0.04), matTrim);
        woodVeneer.position.set(0, dashY + 0.03, dashZ - 0.20); cockpitGrp.add(woodVeneer);
        const clockRing = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.025, 14), matAccent);
        clockRing.rotation.x = Math.PI / 2; clockRing.position.set(0, dashY + 0.06, dashZ - 0.215); cockpitGrp.add(clockRing);
        const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.028, 12), new THREE.MeshBasicMaterial({ color: 0xf7efe0 }));
        clockFace.rotation.y = Math.PI; clockFace.position.set(0, dashY + 0.06, dashZ - 0.23); cockpitGrp.add(clockFace);
      } else if (style === "minibus") {
        const busMirror = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.03), matDash);
        busMirror.position.set(0, cfg.roofY - 0.16, cfg.windZ - 0.14); cockpitGrp.add(busMirror);
      }
    }

    // ROTATING 3D STEERING WHEEL
    let steerPivot;
    if (custom && typeof custom.buildWheel === "function") {
      steerPivot = custom.buildWheel.call(this, cCtx);
    } else {
      const steerRadius = (style === "ancient_soviet" || style === "minibus") ? 0.175 : ((style === "supercar" || style === "jdm_sports") ? 0.148 : 0.160);
      const steerColumn = new THREE.Group();
      steerColumn.position.set(drvX, dashY - 0.035, dashZ - 0.285);
      steerColumn.rotation.x = (style === "ancient_soviet" || style === "minibus") ? 0.42 : 0.26;
      cockpitGrp.add(steerColumn);
      steerPivot = new THREE.Group();
      steerColumn.add(steerPivot);
      const rimTube = style === "ancient_soviet" ? 0.015 : 0.019;
      steerPivot.add(new THREE.Mesh(new THREE.TorusGeometry(steerRadius, rimTube, 8, 22), matWheelRim));
      const hubRad = style === "ancient_soviet" ? 0.038 : 0.044;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(hubRad, hubRad, 0.038, 12), matDash);
      hub.rotation.x = Math.PI / 2; steerPivot.add(hub);
      const spokeAngles = (style === "ancient_soviet" || style === "minibus") ? [1.57, -1.57] : [0, 1.57, -1.57];
      for (const a of spokeAngles) {
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.024, steerRadius * 0.88, 0.018), matSpoke);
        spk.position.set(Math.sin(a) * steerRadius * 0.44, -Math.cos(a) * steerRadius * 0.44, -0.003);
        spk.rotation.z = a; steerPivot.add(spk);
      }
      if (style === "jdm_sports" || style === "supercar") {
        const topMark = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 0.042), matAccent);
        topMark.position.set(0, steerRadius, 0); steerPivot.add(topMark);
      }
    }

    // SEATS
    if (custom && typeof custom.buildSeats === "function") {
      custom.buildSeats.call(this, cCtx);
    } else {
      for (const sx of [drvX, pasX]) {
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.12, 0.46), matSeat);
        cushion.position.set(sx, yF + 0.14, zC); cockpitGrp.add(cushion);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.11), matSeat);
        back.position.set(sx, yF + 0.44, zC - 0.19); back.rotation.x = -0.15; cockpitGrp.add(back);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.09), matSeat);
        head.position.set(sx, yF + 0.77, zC - 0.23); cockpitGrp.add(head);
        if (arch === "jdm") {
          for (const bx of [-0.21, 0.21]) {
            const bol = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.18), matAccent);
            bol.position.set(sx + bx, yF + 0.40, zC - 0.14); cockpitGrp.add(bol);
          }
        }
      }
    }
    if (hasRearBench) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(w * 0.80, 0.14, 0.44), matSeat);
      bench.position.set(0, yF + 0.14, zC - 0.74); cockpitGrp.add(bench);
      const bBack = new THREE.Mesh(new THREE.BoxGeometry(w * 0.80, 0.52, 0.12), matSeat);
      bBack.position.set(0, yF + 0.42, zC - 0.92); cockpitGrp.add(bBack);
    }

    // SEATED 3D DRIVER (Auto-scaled to exact cabin headroom so heads NEVER poke through any car roof!)
    const roofCeilingY = cfg.roofY - 0.095;
    const drvSeatBaseY = yF + ((custom && custom.driverSeatOffset !== undefined) ? custom.driverSeatOffset : Math.min(0.22, Math.max(0.12, (roofCeilingY - yF) * 0.22)));
    const drvHeadroom  = Math.max(0.36, roofCeilingY - drvSeatBaseY - 0.03);
    const drvScaleY    = Math.min(1.0, drvHeadroom / 0.79);
    const drvScaleXZ   = Math.max(0.76, Math.min(1.0, drvScaleY * 1.08));
    const driverGroup = new THREE.Group();
    driverGroup.position.set(drvX, drvSeatBaseY, zC - 0.04);
    driverGroup.scale.set(drvScaleXZ, drvScaleY, drvScaleXZ);
    if (drvScaleY < 0.85) driverGroup.rotation.x = -0.15;
    const prof = (isLocal && window.__GAME__ && window.__GAME__.characterProfile) ? window.__GAME__.characterProfile : null;
    const matJacket = new THREE.MeshStandardMaterial({ color: (prof && prof.shirtColor) ? prof.shirtColor : (isLocal ? 0x26547c : 0x8f3926), roughness: 0.78 });
    const matDrvPants = new THREE.MeshStandardMaterial({ color: (prof && prof.pantsColor) ? prof.pantsColor : 0x1e293b, roughness: 0.86 });
    const matHead   = new THREE.MeshStandardMaterial({ color: (prof && prof.skinColor) ? prof.skinColor : 0xe2b490, roughness: 0.72 });
    const matCap    = new THREE.MeshStandardMaterial({ color: (prof && (prof.hatColor || prof.hairColor)) ? (prof.hatColor || prof.hairColor) : 0x1d232a, roughness: 0.75 });
    const matShades = new THREE.MeshStandardMaterial({ color: 0x0b1018, roughness: 0.14, metalness: 0.75 });
    const dTorso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.22), matJacket); dTorso.position.y = 0.24; driverGroup.add(dTorso);
    const dCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.055, 8), matJacket); dCollar.position.set(0, 0.49, 0.01); driverGroup.add(dCollar);
    const dNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.08, 8), matHead); dNeck.position.set(0, 0.53, 0.015); driverGroup.add(dNeck);
    const dHead = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.23, 0.21), matHead); dHead.position.set(0, 0.65, 0.02); driverGroup.add(dHead);
    const dShades = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.052, 0.04), matShades); dShades.position.set(0, 0.67, 0.125); driverGroup.add(dShades);
    const dCap = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.085, 0.24), matCap); dCap.position.set(0, 0.77, 0.02); driverGroup.add(dCap);
    const dBrim = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.022, 0.10), matCap); dBrim.position.set(0, 0.74, 0.16); driverGroup.add(dBrim);
    for (const sx of [-0.11, 0.11]) {
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.125, 0.34), matDrvPants);
      thigh.position.set(sx, 0.06, 0.18); driverGroup.add(thigh);
      const calf = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.12), matDrvPants);
      calf.position.set(sx, -0.08, 0.33); driverGroup.add(calf);
    }
    const drvArmL = new THREE.Group(); drvArmL.position.set( 0.19, 0.38, 0.05); driverGroup.add(drvArmL);
    const drvArmR = new THREE.Group(); drvArmR.position.set(-0.19, 0.38, 0.05); driverGroup.add(drvArmR);
    for (const ag of [drvArmL, drvArmR]) {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.068, 7, 6), matJacket); ag.add(sh);
      const slv = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.095, 0.38), matJacket);
      slv.position.set(0, -0.02, 0.19); slv.rotation.x = -0.14; ag.add(slv);
      const hnd = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.072, 0.095), matHead);
      hnd.position.set(0, -0.04, 0.40); ag.add(hnd);
    }
    cockpitGrp.add(driverGroup);

    // v18.3 MULTI-SEAT SOLID SEATED PASSENGER AVATARS
    const seatDefs = this.getPassengerSeats(vehicleId);
    const jacketPalette = [0xd97706, 0x2563eb, 0x16a34a, 0xdc2626, 0x9333ea, 0x0891b2, 0xea580c, 0x4f46e5, 0x059669, 0xbe123c, 0xca8a04, 0x0284c7];
    const matPasPants = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const passengerGroups = [];
    for (let si = 0; si < seatDefs.length; si++) {
      const sd = seatDefs[si];
      const pg = new THREE.Group();
      const pasHeadroom = Math.max(0.36, roofCeilingY - sd.y - 0.03);
      const pasScaleY   = Math.min(1.0, pasHeadroom / 0.76);
      const pasScaleXZ  = Math.max(0.76, Math.min(1.0, pasScaleY * 1.08));
      pg.position.set(sd.x, sd.y, sd.z);
      pg.scale.set(pasScaleXZ, pasScaleY, pasScaleXZ);
      if (pasScaleY < 0.85) pg.rotation.x = -0.14;
      const matPasJkt = new THREE.MeshLambertMaterial({ color: jacketPalette[si % jacketPalette.length] });
      const pTorso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.22), matPasJkt); pTorso.position.y = 0.23; pg.add(pTorso);
      const pHead  = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.22), matHead); pHead.position.set(0, 0.59, 0.02); pg.add(pHead);
      const pCap   = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.09, 0.25), matCap); pCap.position.set(0, 0.71, 0.04); pg.add(pCap);
      for (const sx of [-0.11, 0.11]) {
        const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.34), matPasPants);
        thigh.position.set(sx, 0.06, 0.18); pg.add(thigh);
        const calf = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.30, 0.13), matPasPants);
        calf.position.set(sx, -0.09, 0.32); pg.add(calf);
        const pArm = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.32), matPasJkt);
        pArm.position.set(sx * 1.85, 0.26, 0.14); pArm.rotation.x = 0.28; pg.add(pArm);
      }
      pg.visible = false;
      cockpitGrp.add(pg);
      passengerGroups.push(pg);
    }

    // 3D ANIMATED WINDSHIELD WIPERS
    const wiperGroup = new THREE.Group();
    wiperGroup.position.set(0, cfg.beltY + 0.015, cfg.windZ + 0.16);
    wiperGroup.rotation.x = cfg.windTilt;
    chassis.add(wiperGroup);
    const matWiper = new THREE.MeshLambertMaterial({ color: 0x14171a });
    const wiperSpan = Math.min(0.42, w * 0.25);
    const makeWiper = (px) => {
      const piv = new THREE.Group(); piv.position.set(px, 0, 0.02);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.022, wiperSpan, 0.018), matWiper);
      blade.position.y = wiperSpan * 0.5; piv.add(blade); wiperGroup.add(piv); return piv;
    };
    const wiperL = makeWiper(0.03), wiperR = makeWiper(-w * 0.28);

    // Find per-vehicle form-fitting glass material & meshes attached to chassis hollow body
    let localFormGlassMat = null;
    let localFormGlassMeshes = [];
    chassis.traverse((o) => {
      if (o && o.userData && o.userData._matFormGlass) {
        localFormGlassMat = o.userData._matFormGlass;
        if (Array.isArray(o.userData._glassMeshes)) localFormGlassMeshes = localFormGlassMeshes.concat(o.userData._glassMeshes);
      }
    });

    cockpitGrp.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    wiperGroup.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    const eyeY = (custom && typeof custom.eyeY === "function") ? custom.eyeY(cfg) : Math.min(cfg.roofY - 0.175, cfg.beltY + 0.24);
    const eyeLocal = new THREE.Vector3(drvX, eyeY, zC - 0.11);
    const gaugeInterval = (custom && custom.gaugeInterval) ? custom.gaugeInterval : 0.08;

    return {
      cfg, cockpitGrp, steerPivot, driverGroup, wiperL, wiperR, gaugeSys, eyeLocal,
      wiperPhase: 0, gaugeAccum: 0,
      update(dt, state) {
        const stAng = state.steerAngle || 0;
        steerPivot.rotation.z = -stAng * 3.6;
        driverGroup.visible = !state.inCockpitCam && !state.isEmpty;
        if (driverGroup.visible) {
          drvArmL.rotation.x =  stAng * 0.55;
          drvArmR.rotation.x = -stAng * 0.55;
        }
        if (shifterPivot && typeof state.gear === "number") {
          const g = state.gear;
          const targetPitch = g === 0 ? 0.0 : ((g === -1 || g % 2 === 1) ? 0.24 : -0.22);
          const targetRoll  = g === 0 ? 0.0 : (g === -1 ? -0.22 : (g <= 2 ? 0.18 : (g <= 4 ? 0.0 : -0.16)));
          const sAlpha = Math.min(1, dt * 16);
          shifterPivot.rotation.x += (targetPitch - shifterPivot.rotation.x) * sAlpha;
          shifterPivot.rotation.z += (targetRoll  - shifterPivot.rotation.z) * sAlpha;
        }
        const pCount = (typeof state.passengerCount === "number") ? state.passengerCount : (state.hasPassenger ? 1 : 0);
        for (let pi = 0; pi < passengerGroups.length; pi++) {
          passengerGroups[pi].visible = (pi < pCount);
        }
        if (localFormGlassMat && typeof state.glassHp === "number") {
          const wantCrack = state.glassHp < 55;
          const wMud = Math.max(0, Math.min(1, state.windshieldMud || 0));
          const hideCleanGlass = !!state.inCockpitCam && !wantCrack && wMud < 0.03;
          for (let gi = 0; gi < localFormGlassMeshes.length; gi++) {
            localFormGlassMeshes[gi].visible = !hideCleanGlass;
          }
          if (!hideCleanGlass) {
            if (wantCrack && !localFormGlassMat.map) { localFormGlassMat.map = KK.CockpitBuilder._getCrackedGlassTex(); localFormGlassMat.needsUpdate = true; }
            else if (!wantCrack && localFormGlassMat.map) { localFormGlassMat.map = null; localFormGlassMat.needsUpdate = true; }
            localFormGlassMat.color.setRGB(0.30 + wMud * 0.14, 0.49 - wMud * 0.17, 0.61 - wMud * 0.41);
            localFormGlassMat.opacity = (wantCrack ? 0.52 : 0.28) + wMud * 0.28;
          }
        }
        if (state.wipersOn) this.wiperPhase += dt * 4.2;
        else this.wiperPhase += (0 - (this.wiperPhase % (Math.PI * 2))) * Math.min(1, dt * 6);
        const sweep = state.wipersOn ? (Math.sin(this.wiperPhase) * 0.82 - 0.58) : -1.42;
        wiperL.rotation.z = sweep; wiperR.rotation.z = sweep;
        if (customOnUpdate) customOnUpdate(dt, state);
        if (gaugeSys && state.inCockpitCam) {
          this.gaugeAccum += dt;
          if (this.gaugeAccum >= gaugeInterval) {
            this.gaugeAccum = 0;
            const gSig = `${Math.round(state.speedKmh || 0)}_${Math.round((state.rpm || 0) / 50)}_${state.gear || 0}_${Math.floor((state.timeOfDay || 0) * 60)}_${state.empGlitch > 0 ? 1 : 0}`;
            if (gSig !== this._lastGaugeSig || state.empGlitch > 0) {
              this._lastGaugeSig = gSig;
              gaugeSys.draw(state);
            }
          }
        }
      }
    };
  }
};
