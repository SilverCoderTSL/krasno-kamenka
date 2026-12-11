// ============================================================================
// js/cockpit.js (v13.7) — Modular 5-Archetype Interiors, See-Through Hollow
// Cabins, Live Canvas Gauges, Rotating Steering Wheel, Driver Avatar & Wipers!
// ============================================================================
window.KK = window.KK || {};

KK.CockpitBuilder = {
  // Exact per-car cockpit geometry & archetype metadata!
  // Coordinate system: +Z = forward, +Y = up, +X = driver's LEFT, -X = driver's RIGHT
  CONFIGS: {
    // --- JDM SPORT / RALLY & EXOTIC SUPERCAR ARCHETYPE ---
    gtr_r35:       { arch: "jdm",      style: "jdm_sports",     rhd: true,  beltY: 0.87, roofY: 1.32, seatZ: -0.06, yFloor: 0.44, cabW: 1.54, windZ: 0.56, windY: 1.09, windTilt: -0.94, dashDrop: 0.085, dashBack: 0.06, special: "r35_mfd" },
    nsx_typer:     { arch: "jdm",      style: "nsx_typer",      rhd: true,  beltY: 0.730, roofY: 1.11, seatZ: -0.02, yFloor: 0.34, cabW: 1.50, windZ: 0.62, windY: 0.91, windTilt: -0.98, special: "nsx_typer" },
    gr_gt:         { arch: "jdm",      style: "jdm_sports",     rhd: true,  beltY: 0.785, roofY: 1.13, seatZ: -0.26, yFloor: 0.34, cabW: 1.54, windZ: 0.44, windY: 0.95, windTilt: -1.00, dashDrop: 0.145, dashBack: 0.08, special: "r35_mfd" },
    adder_vx:      { arch: "jdm",      style: "supercar",       rhd: false, beltY: 0.800, roofY: 1.18, seatZ: -0.32, yFloor: 0.34, cabW: 1.48, windZ: 0.30, windY: 1.00, windTilt: -1.02, dashDrop: 0.125, dashBack: 0.08, special: "r35_mfd" },
    toroferro_v10: { arch: "jdm",      style: "supercar",       rhd: false, beltY: 0.73, roofY: 1.07, seatZ: -0.14, yFloor: 0.30, cabW: 1.44, windZ: 0.62, windY: 0.90, windTilt: -1.08, dashDrop: 0.085, dashBack: 0.06, special: "r35_mfd" },
    toroferro_v12: { arch: "jdm",      style: "supercar",       rhd: false, beltY: 0.72, roofY: 1.03, seatZ: -0.10, yFloor: 0.28, cabW: 1.50, windZ: 0.68, windY: 0.87, windTilt: -1.10, dashDrop: 0.085, dashBack: 0.06, special: "r35_mfd" },
    wrx:           { arch: "jdm",      style: "jdm_sports",     rhd: true,  beltY: 0.86, roofY: 1.38, seatZ: -0.04, yFloor: 0.44, cabW: 1.44, windZ: 0.58, windY: 1.12, windTilt: -0.82, dashDrop: 0.075, dashBack: 0.06 },
    evo:           { arch: "jdm",      style: "jdm_sports",     rhd: true,  beltY: 0.86, roofY: 1.38, seatZ: -0.02, yFloor: 0.44, cabW: 1.46, windZ: 0.60, windY: 1.12, windTilt: -0.82, dashDrop: 0.075, dashBack: 0.06 },

    // --- OVERLAND & TRAIL 4x4 ARCHETYPE ---
    hilux:         { arch: "overland", style: "overland_util",  rhd: true,  beltY: 1.01, roofY: 1.64, seatZ:  0.22, yFloor: 0.56, cabW: 1.56, windZ: 0.90, windY: 1.33, windTilt: -0.66, dashDrop: 0.065, dashBack: 0.05 },
    fortuner:      { arch: "overland", style: "overland_util",  rhd: true,  beltY: 1.01, roofY: 1.62, seatZ:  0.08, yFloor: 0.56, cabW: 1.54, windZ: 0.74, windY: 1.32, windTilt: -0.68, dashDrop: 0.065, dashBack: 0.05 },
    lc100:         { arch: "overland", style: "overland_util",  rhd: true,  beltY: 1.04, roofY: 1.66, seatZ:  0.12, yFloor: 0.56, cabW: 1.62, windZ: 0.82, windY: 1.35, windTilt: -0.60, dashDrop: 0.065, dashBack: 0.05 },
    patrol_y61:    { arch: "overland", style: "overland_util",  rhd: true,  beltY: 1.03, roofY: 1.62, seatZ:  0.14, yFloor: 0.56, cabW: 1.56, windZ: 0.84, windY: 1.33, windTilt: -0.58, dashDrop: 0.065, dashBack: 0.05 },
    rangerover:    { arch: "overland", style: "luxury",         rhd: true,  beltY: 1.03, roofY: 1.66, seatZ:  0.08, yFloor: 0.56, cabW: 1.64, windZ: 0.82, windY: 1.35, windTilt: -0.66, dashDrop: 0.065, dashBack: 0.05, special: "wood_trim" },
    jimny:         { arch: "overland", style: "budget_econ",    rhd: true,  beltY: 1.00, roofY: 1.58, seatZ: -0.12, yFloor: 0.56, cabW: 1.30, windZ: 0.62, windY: 1.30, windTilt: -0.34, dashDrop: 0.060, dashBack: 0.04 },
    jeep_wrangler: { arch: "overland", style: "overland_util",  rhd: false, beltY: 1.04, roofY: 1.62, seatZ:  0.06, yFloor: 0.56, cabW: 1.46, windZ: 0.74, windY: 1.34, windTilt: -0.34, dashDrop: 0.060, dashBack: 0.05, special: "rollbar" },

    // --- SOVIET METAL & HEAVY TRUCK ARCHETYPE (LHD: driver on +X!) ---
    uaz452:        { arch: "soviet",   style: "ancient_soviet", rhd: false, beltY: 1.16, roofY: 1.94, seatZ:  1.16, yFloor: 0.72, cabW: 1.62, windZ: 2.02, windY: 1.54, windTilt: -0.16, dashDrop: 0.055, dashBack: 0.04, splitWind: true },
    delica:        { arch: "overland", style: "overland_util",  rhd: true,  beltY: 1.07, roofY: 1.84, seatZ:  0.54, yFloor: 0.56, cabW: 1.48, windZ: 1.18, windY: 1.45, windTilt: -0.68, dashDrop: 0.060, dashBack: 0.05 },
    kamaz:         { arch: "soviet",   style: "ancient_soviet", rhd: false, beltY: 1.56, roofY: 2.48, seatZ:  2.25, yFloor: 1.32, cabW: 2.18, windZ: 3.35, windY: 1.96, windTilt: -0.14, splitWind: true },
    maz537:        { arch: "soviet",   style: "ancient_soviet", rhd: false, beltY: 1.90, roofY: 2.78, seatZ:  3.18, yFloor: 1.56, cabW: 2.48, windZ: 4.38, windY: 2.30, windTilt: -0.05, splitWind: true },

    // --- WIDEBODY MILITARY & ARMOR ARCHETYPE ---
    humvee:        { arch: "military", style: "military_apc",   rhd: false, beltY: 1.14, roofY: 1.74, seatZ:  0.10, yFloor: 0.78, cabW: 1.88, windZ: 0.72, windY: 1.46, windTilt: -0.30, splitWind: true },
    mega_cruiser:  { arch: "military", style: "military_apc",   rhd: true,  beltY: 1.14, roofY: 1.76, seatZ:  0.18, yFloor: 0.66, cabW: 1.82, windZ: 0.90, windY: 1.44, windTilt: -0.24, dashDrop: 0.055, dashBack: 0.04, splitWind: false },
    btr80:         { arch: "military", style: "military_apc",   rhd: false, beltY: 1.48, roofY: 2.02, seatZ:  1.75, yFloor: 1.10, cabW: 1.92, windZ: 2.58, windY: 1.84, windTilt: -0.45, special: "btr_visor" },
    t72:           { arch: "military", style: "military_apc",   rhd: false, beltY: 1.54, roofY: 1.98, seatZ:  1.95, yFloor: 0.96, cabW: 1.76, windZ: 2.48, windY: 1.70, windTilt: -0.25, special: "t72_periscope" },
    bm21:          { arch: "soviet",   style: "ancient_soviet", rhd: false, beltY: 1.90, roofY: 2.52, seatZ:  1.50, yFloor: 1.32, cabW: 1.88, windZ: 2.02, windY: 2.22, windTilt: -0.18, dashDrop: 0.04, dashBack: 0.12 },
    shilka:        { arch: "military", style: "military_apc",   rhd: false, beltY: 1.44, roofY: 1.88, seatZ:  1.80, yFloor: 0.92, cabW: 1.74, windZ: 2.32, windY: 1.62, windTilt: -0.25, special: "t72_periscope" },
    porsche_dakar: { arch: "jdm",      style: "supercar",       rhd: false, beltY: 0.80, roofY: 1.21, seatZ: -0.12, yFloor: 0.36, cabW: 1.48, windZ: 0.56, windY: 1.00, windTilt: -0.94, dashDrop: 0.050, dashBack: 0.06, special: "r35_mfd" },
    toyota_coaster:{ arch: "overland", style: "minibus",        rhd: true,  beltY: 1.32, roofY: 2.38, seatZ:  2.52, yFloor: 0.82, cabW: 1.84, windZ: 3.30, windY: 1.82, windTilt: -0.22, dashDrop: 0.06, dashBack: 0.05 },
    pzkpfw_140a4:  { arch: "military", style: "military_apc",   rhd: false, beltY: 1.72, roofY: 2.22, seatZ: -1.60, yFloor: 1.05, cabW: 1.96, windZ: 1.95, windY: 1.92, windTilt: -0.22, special: "t72_periscope" },

    // --- SPECIALS ARCHETYPE ---
    lambo_tractor: { arch: "special",  style: "ancient_soviet", rhd: false, beltY: 1.68, roofY: 3.12, seatZ: -0.95, yFloor: 1.56, cabW: 1.80, windZ: -0.05, windY: 2.38, windTilt: -0.08, special: "tractor" },
    dacia_sandero: { arch: "special",  style: "budget_econ",    rhd: true,  beltY: 0.89, roofY: 1.38, seatZ: -0.02, yFloor: 0.44, cabW: 1.44, windZ: 0.66, windY: 1.13, windTilt: -0.78, dashDrop: 0.065, dashBack: 0.05, special: "sandero" },
    komodo_std:    { arch: "military", style: "military_apc",   rhd: true,  beltY: 1.38, roofY: 2.08, seatZ:  0.35, yFloor: 0.96, cabW: 1.92, windZ: 1.15, windY: 1.66, windTilt: -0.45 },
    komodo_recon:  { arch: "military", style: "military_apc",   rhd: true,  beltY: 1.40, roofY: 2.12, seatZ:  0.32, yFloor: 0.98, cabW: 1.94, windZ: 1.10, windY: 1.68, windTilt: -0.45 },
    komodo_turret: { arch: "military", style: "military_apc",   rhd: true,  beltY: 1.38, roofY: 2.08, seatZ:  0.35, yFloor: 0.96, cabW: 1.92, windZ: 1.15, windY: 1.66, windTilt: -0.45 },
    harimau:       { arch: "military", style: "military_apc",   rhd: false, beltY: 1.48, roofY: 1.94, seatZ:  2.10, yFloor: 0.96, cabW: 1.72, windZ: 2.85, windY: 1.62, windTilt: -0.22, special: "t72_periscope" }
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
    // Deduplicate near-identical consecutive vertices & reject near-zero-area slivers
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
      // Per-vehicle glass material (fixes multiplayer shared-material shader-recompile stall & allows 1st-person overdraw culling!)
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

      // Redline arc band
      if (redlineStart < 1.0) {
        ctx.beginPath();
        ctx.arc(cx, cy, r - 9, startA + spanA * redlineStart, endA);
        ctx.strokeStyle = "#e61938"; ctx.lineWidth = 6; ctx.stroke();
      }

      // Tick marks & crisp numeric scale around the upper perimeter (never hidden!)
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

      // Progress glow arc
      ctx.beginPath();
      ctx.arc(cx, cy, r - 5, startA, startA + spanA * clamped);
      ctx.strokeStyle = clamped > redlineStart ? "#ff2a4a" : palette.text;
      ctx.lineWidth = 3.5; ctx.stroke();

      // Needle with counterweight hub
      const ang = startA + spanA * clamped;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ang) * 10, cy - Math.sin(ang) * 10);
      ctx.lineTo(cx + Math.cos(ang) * (r - 12), cy + Math.sin(ang) * (r - 12));
      ctx.strokeStyle = palette.needle; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#22262e"; ctx.fill();
      ctx.strokeStyle = palette.rim; ctx.lineWidth = 2; ctx.stroke();

      // Big digital readout centered in the upper-mid clear zone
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
        // SUPERCAR LAYOUT: Huge central tach + top shift LEDs + left/right digital telemetry wings
        const leds = 10;
        for (let i = 0; i < leds; i++) {
          const lit = rpmNorm > (0.52 + i * 0.045);
          ctx.fillStyle = !lit ? "#1f242c" : (i >= 7 ? "#ff1738" : (i >= 4 ? "#ffbe0b" : "#2de08b"));
          ctx.fillRect(166 + i * 18, 9, 14, 7);
        }
        drawDial(256, 108, 78, rpmNorm, Math.ceil(redline / 1000), Math.min(10, Math.ceil(redline / 1000)), gTxt, "GEAR / x1000", 0.84);

        // Left wing: Giant crisp digital speedometer
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffffff"; ctx.font = "bold 52px monospace";
        ctx.fillText(String(spdKmh), 86, 106);
        ctx.fillStyle = palette.text; ctx.font = "bold 14px monospace";
        ctx.fillText("KM/H", 86, 130);
        ctx.fillStyle = "#94a3b8"; ctx.font = "bold 13px monospace";
        ctx.fillText(`${(st.boostPsi || 0).toFixed(1)} PSI`, 86, 158);

        // Right wing: Temps, Fuel & Clock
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
        // SPORTS CAR LAYOUT: Sequential LED shift bar + sweeping sport tach + oversized digital speedo & gear + live boost bar
        const leds = 12;
        for (let i = 0; i < leds; i++) {
          const lit = rpmNorm > (0.48 + i * 0.042);
          ctx.fillStyle = !lit ? "#18202c" : (i >= 9 ? "#ff1744" : (i >= 6 ? "#ffbe0b" : "#00f0ff"));
          ctx.fillRect(112 + i * 24, 8, 19, 7);
        }
        // Left: Large high-contrast sport tachometer
        drawDial(122, 110, 76, rpmNorm, Math.ceil(redline / 1000), Math.min(10, Math.ceil(redline / 1000)), (rpm / 1000).toFixed(1), "x1000 RPM", 0.84);

        // Center: Oversized glowing gear box + SPORT/TRACK mode pill
        ctx.fillStyle = "rgba(217, 38, 56, 0.16)";
        ctx.fillRect(216, 38, 80, 78);
        ctx.strokeStyle = "#d92638"; ctx.lineWidth = 2;
        ctx.strokeRect(216, 38, 80, 78);
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffbe0b"; ctx.font = "bold 54px monospace";
        ctx.fillText(gTxt, 256, 95);
        ctx.fillStyle = "#00f0ff"; ctx.font = "bold 11px monospace";
        ctx.fillText(st.driveMode || "SPORT", 256, 111);

        // Center bottom: Live turbo boost bar
        const boostNorm = Math.max(0, Math.min(1, ((st.boostPsi || 0) + 5) / 30));
        ctx.fillStyle = "#141c26"; ctx.fillRect(208, 128, 96, 12);
        ctx.fillStyle = boostNorm > 0.72 ? "#ff2a4a" : "#00f0ff";
        ctx.fillRect(208, 128, 96 * boostNorm, 12);
        ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 11px monospace";
        ctx.fillText(`BOOST ${(st.boostPsi || 0).toFixed(1)} PSI`, 256, 155);

        // Right: Giant digital speedometer + temp/fuel telemetry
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
        // CLASSIC / LUXURY / SOVIET TWIN-DIAL LAYOUT with wide unobstructed center MFD
        drawDial(104, 100, 76, rpmNorm, Math.ceil(redline / 1000), Math.min(9, Math.ceil(redline / 1000)), (rpm / 1000).toFixed(1), "x1000 RPM", 0.82);
        drawDial(408, 100, 76, Math.min(1, spdKmh / maxSpdDial), maxSpdDial, 6, String(spdKmh), "KM/H", 1.1);

        // Center panel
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

  // EXCLUSIVE 1990 HOKURA AXL-R TYPE-R (NA1) 9,000 RPM VTEC ANALOG CLUSTER!
  _createNsxGaugeCanvas() {
    const cv = document.createElement("canvas");
    cv.width = 384; cv.height = 128;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;

    const drawBigDial = (cx, cy, r, frac, maxLabel, valText, unitText, isTach) => {
      // Carbon bezel & deep black face
      ctx.beginPath(); ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
      ctx.fillStyle = "#16181c"; ctx.fill();
      ctx.strokeStyle = "#b51f29"; ctx.lineWidth = 2.0; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
      ctx.fillStyle = "#060709"; ctx.fill();

      const startA = Math.PI * 0.78;
      const endA = Math.PI * 2.22;
      const span = endA - startA;

      // VTEC & Redline zone arcs on tach
      if (isTach) {
        const vtecA = startA + span * (5800 / 9000);
        const redA  = startA + span * (8000 / 9000);
        ctx.beginPath(); ctx.arc(cx, cy, r - 5, vtecA, redA);
        ctx.strokeStyle = "rgba(255, 130, 30, 0.72)"; ctx.lineWidth = 4.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, r - 5, redA, endA);
        ctx.strokeStyle = "#ff1f33"; ctx.lineWidth = 5.5; ctx.stroke();
      }

      // Major ticks around dial (1990 crisp amber-white backlit ticks)
      const ticks = isTach ? 9 : 10;
      for (let i = 0; i <= ticks; i++) {
        const tf = i / ticks;
        const a = startA + span * tf;
        const isRed = isTach && i >= 8;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - 9), cy + Math.sin(a) * (r - 9));
        ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
        ctx.strokeStyle = isRed ? "#ff2438" : "#ffcf9e";
        ctx.lineWidth = i % 2 === 0 ? 2.0 : 1.2;
        ctx.stroke();
      }

      // Active orange-red sweep needle
      const cFrac = Math.max(0, Math.min(1, frac));
      const ang = startA + span * cFrac;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ang) * 8, cy - Math.sin(ang) * 8);
      ctx.lineTo(cx + Math.cos(ang) * (r - 6), cy + Math.sin(ang) * (r - 6));
      ctx.strokeStyle = "#ff2b2b";
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Center needle cap
      ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#c81d25"; ctx.fill();
      ctx.strokeStyle = "#222"; ctx.lineWidth = 1; ctx.stroke();

      // Numeric readout & label
      ctx.fillStyle = "#fff2e2"; ctx.font = "bold 13px monospace"; ctx.textAlign = "center";
      ctx.fillText(valText, cx, cy + 20);
      ctx.fillStyle = isTach ? "#ff5a4f" : "#ffb770"; ctx.font = "bold 8px monospace";
      ctx.fillText(unitText, cx, cy + 31);
    };

    const drawMiniDial = (cx, cy, r, frac, label, col) => {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#07080b"; ctx.fill();
      ctx.strokeStyle = "#484d56"; ctx.lineWidth = 1.5; ctx.stroke();
      const startA = Math.PI * 0.85, endA = Math.PI * 2.15;
      const a = startA + (endA - startA) * Math.max(0, Math.min(1, frac));
      ctx.beginPath(); ctx.arc(cx, cy, r - 3, startA, a);
      ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4));
      ctx.strokeStyle = "#ff3b30"; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = "#d9c8b4"; ctx.font = "bold 7.5px monospace"; ctx.textAlign = "center";
      ctx.fillText(label, cx, cy + 12);
    };

    const draw = (st) => {
      // Carbon-weave cluster backing
      ctx.fillStyle = "#0b0c0f"; ctx.fillRect(0, 0, 384, 128);
      ctx.strokeStyle = "#9b1720"; ctx.lineWidth = 2.5; ctx.strokeRect(2, 2, 380, 124);

      if (st.empGlitch > 0) {
        const isRad = (st.empKind === "radiation");
        drawBigDial(132, 68, 46, Math.random(), 9, "ERR", "x1000 RPM", true);
        drawBigDial(252, 68, 46, Math.random(), 300, "???", "KM/H", false);
        ctx.fillStyle = isRad ? "#00e5ff" : "#ff2a4a";
        ctx.font = "bold 14px monospace"; ctx.textAlign = "center";
        ctx.fillText("AXL-R ECU FAULT", 192, 20);
        tex.needsUpdate = true;
        return;
      }

      const rpm = st.rpm || 950;
      const rpmFrac = Math.min(1, rpm / 9000);
      const spdKmh = Math.round(st.speedKmh || 0);
      const spdFrac = Math.min(1, spdKmh / 300);
      const vtecOn = rpm >= 5800;
      const redlineFlash = rpm >= 8050;

      // Top Center VTEC + Type-R Status Banner
      ctx.fillStyle = vtecOn ? (redlineFlash ? "#ff1728" : "#d91e26") : "#1b1416";
      ctx.fillRect(146, 7, 92, 17);
      ctx.strokeStyle = vtecOn ? "#ffbe0b" : "#442226";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(146, 7, 92, 17);
      ctx.fillStyle = vtecOn ? "#ffffff" : "#5c3438";
      ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText(redlineFlash ? "SHIFT NOW!" : (vtecOn ? "HIGH-CAM!" : "HOKURA AXL-R"), 192, 19);

      // Left Mini-Dials: Coolant Temp & Oil Pressure
      const tempFrac = Math.max(0.1, Math.min(1, ((st.coolantTemp || 86) - 40) / 90));
      const oilFrac = Math.max(0.2, Math.min(0.95, 0.25 + rpmFrac * 0.65));
      drawMiniDial(40, 42, 22, tempFrac, "TEMP", tempFrac > 0.8 ? "#ff2a4a" : "#ff9f43");
      drawMiniDial(40, 92, 22, oilFrac,  "OIL",  "#ffd166");

      // Large Center-Left 9,000 RPM Tachometer & Center-Right 300 KM/H Speedometer
      drawBigDial(132, 74, 46, rpmFrac, 9, (rpm / 1000).toFixed(1), "x1000 RPM", true);
      drawBigDial(252, 74, 46, spdFrac, 300, String(spdKmh), "KM/H", false);

      // Center Gear Pill between big dials
      const gTxt = st.gear === -1 ? "R" : (st.gear === 0 ? "N" : String(st.gear || 1));
      ctx.fillStyle = "#161214"; ctx.fillRect(181, 56, 22, 26);
      ctx.strokeStyle = "#d91e26"; ctx.lineWidth = 1.2; ctx.strokeRect(181, 56, 22, 26);
      ctx.fillStyle = "#ffbe0b"; ctx.font = "bold 18px monospace"; ctx.textAlign = "center";
      ctx.fillText(gTxt, 192, 75);

      // Right Mini-Dials: Fuel & Battery Volts
      const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
      drawMiniDial(344, 42, 22, fuelF, "FUEL", fuelF < 0.2 ? "#ff2a4a" : "#2de08b");
      drawMiniDial(344, 92, 22, 0.72,  "VOLT", "#4cc9f0");

      // Bottom-center digital clock
      if (typeof st.timeOfDay === "number") {
        const hrs = Math.floor(((st.timeOfDay % 24) + 24) % 24);
        const mins = Math.floor((((st.timeOfDay % 1) + 1) % 1) * 60);
        ctx.fillStyle = "#ff9f43"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
        ctx.fillText(`${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}`, 192, 118);
      }

      tex.needsUpdate = true;
    };
    draw({ rpm: 950, speedKmh: 0, gear: 1, coolantTemp: 86, fuelFrac: 1 });
    return { tex, draw };
  },

  // EXCLUSIVE NISSAN GT-R R35 NISMO CLUSTER (340 KM/H Speedo + Red-Faced NISMO Tach + Center Boost/AWD LCD!)
  _createGtrGaugeCanvas() {
    const cv = document.createElement("canvas");
    cv.width = 384; cv.height = 128;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;

    const drawGtrDial = (cx, cy, r, frac, ticks, valText, unitText, isNismoTach) => {
      ctx.beginPath(); ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
      ctx.fillStyle = "#1b1e24"; ctx.fill();
      ctx.strokeStyle = isNismoTach ? "#d91e26" : "#6c7684"; ctx.lineWidth = 2.2; ctx.stroke();

      ctx.beginPath(); ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
      ctx.fillStyle = isNismoTach ? "#6e0f17" : "#0b0d12"; ctx.fill();

      const startA = Math.PI * 0.78, endA = Math.PI * 2.22, span = endA - startA;
      if (isNismoTach) {
        const redA = startA + span * (7000 / 9000);
        ctx.beginPath(); ctx.arc(cx, cy, r - 4, redA, endA);
        ctx.strokeStyle = "#ff2a38"; ctx.lineWidth = 5; ctx.stroke();
      }
      for (let i = 0; i <= ticks; i++) {
        const a = startA + span * (i / ticks);
        const major = (i % 2 === 0);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - (major ? 10 : 6)), cy + Math.sin(a) * (r - (major ? 10 : 6)));
        ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
        ctx.strokeStyle = (isNismoTach && i >= ticks - 2) ? "#ffbe0b" : "#f4f7fb";
        ctx.lineWidth = major ? 2.0 : 1.1;
        ctx.stroke();
      }
      const ang = startA + span * Math.max(0, Math.min(1, frac));
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ang) * 7, cy - Math.sin(ang) * 7);
      ctx.lineTo(cx + Math.cos(ang) * (r - 6), cy + Math.sin(ang) * (r - 6));
      ctx.strokeStyle = isNismoTach ? "#ffffff" : "#ff3b30"; ctx.lineWidth = 2.8; ctx.stroke();

      ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#181a1f"; ctx.fill();
      ctx.strokeStyle = "#d91e26"; ctx.lineWidth = 1.4; ctx.stroke();

      ctx.fillStyle = "#ffffff"; ctx.font = "bold 13px monospace"; ctx.textAlign = "center";
      ctx.fillText(valText, cx, cy + 22);
      ctx.fillStyle = isNismoTach ? "#ffd6d8" : "#9aa6b8"; ctx.font = "bold 7.5px monospace";
      ctx.fillText(unitText, cx, cy + 32);
    };

    const draw = (st) => {
      ctx.fillStyle = "#080a0e"; ctx.fillRect(0, 0, 384, 128);
      ctx.strokeStyle = "#c81d25"; ctx.lineWidth = 2; ctx.strokeRect(2, 2, 380, 124);

      if (st.empGlitch > 0) {
        drawGtrDial(84, 72, 48, Math.random(), 10, "ERR", "KM/H", false);
        drawGtrDial(300, 72, 48, Math.random(), 9, "ERR", "NISMO RPM", true);
        ctx.fillStyle = "#ff2a4a"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
        ctx.fillText("ATTESA FAULT", 192, 68);
        tex.needsUpdate = true; return;
      }

      const rpm = st.rpm || 900;
      const rpmFrac = Math.min(1, rpm / 9000);
      const spdKmh = Math.round(st.speedKmh || 0);
      const spdFrac = Math.min(1, spdKmh / 340);
      const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
      const tempF = Math.max(0.1, Math.min(1, ((st.coolantTemp || 88) - 40) / 90));
      const boostBar = Math.max(0, (rpmFrac - 0.25) * 2.1);

      // Top 7-LED Shift Bar
      for (let i = 0; i < 7; i++) {
        const lit = rpmFrac >= 0.56 + i * 0.055;
        ctx.fillStyle = lit ? (i >= 5 ? "#ff1f33" : (i >= 3 ? "#ffbe0b" : "#2de08b")) : "#1b2028";
        ctx.fillRect(138 + i * 16, 6, 12, 6);
      }

      // Left 340 KM/H Speedo & Right Red-Faced NISMO Tachometer
      drawGtrDial(78, 72, 49, spdFrac, 10, String(spdKmh), "KM/H", false);
      drawGtrDial(306, 72, 49, rpmFrac, 9, (rpm / 1000).toFixed(1), "NISMO x1000", true);

      // Center Polyphony Digital MFD Strip
      ctx.fillStyle = "#0e1420"; ctx.fillRect(140, 17, 104, 102);
      ctx.strokeStyle = "#2b4263"; ctx.lineWidth = 1.4; ctx.strokeRect(140, 17, 104, 102);
      ctx.fillStyle = "#ff2e3b"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
      ctx.fillText("GT-R // R-MODE", 192, 28);

      const gTxt = st.gear === -1 ? "R" : (st.gear === 0 ? "N" : String(st.gear || 1));
      ctx.fillStyle = rpm >= 7400 ? "#ff2a38" : "#ffbe0b";
      ctx.font = "bold 30px monospace";
      ctx.fillText(gTxt, 192, 58);

      // Live Twin-Turbo Boost Bar
      ctx.fillStyle = "#8ecae6"; ctx.font = "bold 8px monospace"; ctx.textAlign = "left";
      ctx.fillText(`BST +${boostBar.toFixed(1)}B`, 146, 73);
      ctx.fillStyle = "#182436"; ctx.fillRect(146, 76, 92, 7);
      ctx.fillStyle = boostBar > 1.2 ? "#ff4d4d" : "#00e5ff";
      ctx.fillRect(146, 76, Math.round(92 * Math.min(1, boostBar / 1.6)), 7);

      // ATTESA AWD Split + Fuel/Temp micro-bars
      ctx.fillStyle = "#a3b5cc"; ctx.font = "bold 7.5px monospace";
      ctx.fillText("FUEL", 146, 95); ctx.fillText("TEMP", 196, 95);
      ctx.fillStyle = "#1a222d"; ctx.fillRect(146, 98, 42, 6); ctx.fillRect(196, 98, 42, 6);
      ctx.fillStyle = fuelF < 0.2 ? "#ff2a4a" : "#2de08b"; ctx.fillRect(146, 98, Math.round(42 * fuelF), 6);
      ctx.fillStyle = tempF > 0.8 ? "#ff2a4a" : "#ff9f43"; ctx.fillRect(196, 98, Math.round(42 * tempF), 6);

      ctx.fillStyle = "#5a7290"; ctx.font = "bold 7px monospace"; ctx.textAlign = "center";
      ctx.fillText("ATTESA E-TS PRO", 192, 114);
      tex.needsUpdate = true;
    };
    draw({ rpm: 900, speedKmh: 0, gear: 1, coolantTemp: 88, fuelFrac: 1 });
    return { tex, draw };
  },

  // EXCLUSIVE TOROFERRO V10/V12 ITALIAN FIGHTER-JET HEXAGONAL TFT CLUSTER!
  _createToroferroGaugeCanvas(isV12 = false) {
    const cv = document.createElement("canvas");
    cv.width = 384; cv.height = 128;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    const maxRpm = isV12 ? 9500 : 9000;
    const accent = isV12 ? "#ff2a38" : "#ffbe0b";

    const drawHex = (cx, cy, r, fill, stroke, lw = 2) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    };

    const draw = (st) => {
      ctx.fillStyle = "#06070a"; ctx.fillRect(0, 0, 384, 128);
      // Angular Italian stealth border
      ctx.strokeStyle = accent; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, 3); ctx.lineTo(370, 3); ctx.lineTo(381, 14);
      ctx.lineTo(381, 114); ctx.lineTo(370, 125); ctx.lineTo(14, 125);
      ctx.lineTo(3, 114); ctx.lineTo(3, 14); ctx.closePath(); ctx.stroke();

      if (st.empGlitch > 0) {
        drawHex(192, 68, 46, "#14080a", "#ff2a4a", 2.5);
        ctx.fillStyle = "#ff2a4a"; ctx.font = "bold 14px monospace"; ctx.textAlign = "center";
        ctx.fillText("CORSA SYS ERR", 192, 72);
        tex.needsUpdate = true; return;
      }

      const rpm = st.rpm || 1050;
      const rpmFrac = Math.min(1, rpm / maxRpm);
      const spdKmh = Math.round(st.speedKmh || 0);
      const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
      const tempF = Math.max(0.1, Math.min(1, ((st.coolantTemp || 90) - 40) / 90));
      const gTxt = st.gear === -1 ? "R" : (st.gear === 0 ? "N" : String(st.gear || 1));

      // Top CORSA Mode Banner + Fighter-Jet Shift Bars
      ctx.fillStyle = accent; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
      ctx.fillText(isV12 ? "CORSA // TOROFERRO SVJ V12" : "CORSA // TOROFERRO V10", 192, 14);

      // Sweeping 24-segment digital tach arc around central hexagon
      const segs = 24;
      const startA = Math.PI * 0.80, endA = Math.PI * 2.20;
      for (let i = 0; i < segs; i++) {
        const sf = i / (segs - 1);
        const a0 = startA + (endA - startA) * (i / segs);
        const a1 = a0 + (endA - startA) * (0.76 / segs);
        const lit = rpmFrac >= sf;
        ctx.beginPath(); ctx.arc(192, 72, 50, a0, a1);
        ctx.strokeStyle = lit
          ? (sf > 0.84 ? "#ff1f33" : (sf > 0.65 ? "#ff7b00" : (sf > 0.40 ? "#ffbe0b" : "#2de08b")))
          : "#1b2029";
        ctx.lineWidth = 7.5; ctx.stroke();
      }

      // Central Hexagonal Core: Giant Gear + Digital Speed
      drawHex(192, 72, 40, "#0d1016", rpmFrac > 0.86 ? "#ff1f33" : accent, 2.0);
      ctx.fillStyle = rpmFrac > 0.86 ? "#ff2a38" : accent;
      ctx.font = "bold 30px monospace"; ctx.textAlign = "center";
      ctx.fillText(gTxt, 192, 68);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 17px monospace";
      ctx.fillText(String(spdKmh), 192, 91);
      ctx.fillStyle = "#8a94a6"; ctx.font = "bold 7.5px monospace";
      ctx.fillText("KM/H", 192, 102);

      // Left Hex Telemetry Wing: Slanted FUEL & H2O Bars
      ctx.fillStyle = "#b8c2d0"; ctx.font = "bold 8px monospace"; ctx.textAlign = "left";
      ctx.fillText("FUEL", 18, 38);
      ctx.fillStyle = "#171c24"; ctx.fillRect(18, 42, 92, 9);
      ctx.fillStyle = fuelF < 0.2 ? "#ff2a4a" : "#2de08b"; ctx.fillRect(18, 42, Math.round(92 * fuelF), 9);

      ctx.fillStyle = "#b8c2d0"; ctx.fillText("H2O TEMP", 18, 70);
      ctx.fillStyle = "#171c24"; ctx.fillRect(18, 74, 92, 9);
      ctx.fillStyle = tempF > 0.8 ? "#ff2a4a" : "#ffbe0b"; ctx.fillRect(18, 74, Math.round(92 * tempF), 9);

      ctx.fillStyle = accent; ctx.font = "bold 8px monospace";
      ctx.fillText("LDVI: ACTIVE", 18, 108);

      // Right Hex Telemetry Wing: RPM Digital + Power Output + Clock
      ctx.fillStyle = "#b8c2d0"; ctx.font = "bold 8px monospace"; ctx.textAlign = "right";
      ctx.fillText("ENGINE RPM", 366, 38);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 16px monospace";
      ctx.fillText(String(Math.round(rpm)), 366, 56);

      ctx.fillStyle = "#b8c2d0"; ctx.font = "bold 8px monospace";
      ctx.fillText("AEROALA", 366, 76);
      ctx.fillStyle = "#171c24"; ctx.fillRect(274, 80, 92, 9);
      ctx.fillStyle = accent; ctx.fillRect(274, 80, Math.round(92 * Math.min(1, spdKmh / 320)), 9);

      ctx.fillStyle = "#8a94a6"; ctx.font = "bold 8px monospace";
      ctx.fillText(isV12 ? "770 CV" : "640 CV", 366, 108);

      tex.needsUpdate = true;
    };
    draw({ rpm: 1050, speedKmh: 0, gear: 1, coolantTemp: 90, fuelFrac: 1 });
    return { tex, draw };
  },

  // EXCLUSIVE GG-T / GR GT3 FULL MOTORSPORT MoTeC GAZOO RACING TELEMETRY DASH!
  _createGrGtGaugeCanvas() {
    const cv = document.createElement("canvas");
    cv.width = 384; cv.height = 128;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;

    const draw = (st) => {
      ctx.fillStyle = "#07090d"; ctx.fillRect(0, 0, 384, 128);
      ctx.strokeStyle = "#2b323d"; ctx.lineWidth = 2; ctx.strokeRect(2, 2, 380, 124);

      if (st.empGlitch > 0) {
        ctx.fillStyle = "#ff1e32"; ctx.font = "bold 16px monospace"; ctx.textAlign = "center";
        ctx.fillText("MOTEC CAN-BUS FAULT", 192, 68);
        tex.needsUpdate = true; return;
      }

      const rpm = st.rpm || 1100;
      const rpmFrac = Math.min(1, rpm / 9000);
      const spdKmh = Math.round(st.speedKmh || 0);
      const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
      const tempC = Math.round(st.coolantTemp || 92);
      const gTxt = st.gear === -1 ? "R" : (st.gear === 0 ? "N" : String(st.gear || 1));

      // Top 12-LED Progressive GT3 Shift Bar (4 green -> 4 amber -> 4 red/cyan!)
      for (let i = 0; i < 12; i++) {
        const lit = rpmFrac >= 0.48 + i * 0.042;
        const col = i >= 8 ? (rpm >= 8200 ? "#00f0ff" : "#ff1f33") : (i >= 4 ? "#ffbe0b" : "#2de08b");
        ctx.fillStyle = lit ? col : "#181d26";
        ctx.fillRect(14 + i * 30, 6, 24, 9);
      }

      // Full-Width MoTeC Sweeping Horizontal RPM Ribbon
      ctx.fillStyle = "#141922"; ctx.fillRect(12, 20, 360, 18);
      const bars = 36;
      for (let i = 0; i < bars; i++) {
        const bf = i / bars;
        if (rpmFrac >= bf) {
          ctx.fillStyle = bf > 0.82 ? "#ff1f33" : (bf > 0.64 ? "#ff9f1c" : "#00e5ff");
          ctx.fillRect(14 + i * 10, 22, 8, 14);
        }
      }

      // Massive Center GT3 Boxed Gear Indicator
      ctx.fillStyle = rpm >= 8100 ? "#e6192e" : "#11161f";
      ctx.fillRect(156, 44, 72, 62);
      ctx.strokeStyle = "#e6192e"; ctx.lineWidth = 2.4; ctx.strokeRect(156, 44, 72, 62);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 46px monospace"; ctx.textAlign = "center";
      ctx.fillText(gTxt, 192, 90);

      // Left Motorsport Telemetry Column: Speed + Fuel + Electronics
      ctx.fillStyle = "#7a899e"; ctx.font = "bold 8px monospace"; ctx.textAlign = "left";
      ctx.fillText("SPEED KM/H", 14, 54);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 28px monospace";
      ctx.fillText(String(spdKmh).padStart(3, " "), 14, 80);
      ctx.fillStyle = "#2de08b"; ctx.font = "bold 8.5px monospace";
      ctx.fillText(`FUEL ${Math.round(fuelF * 100)}%`, 14, 96);
      ctx.fillStyle = "#ffbe0b"; ctx.fillText("TC:2  ABS:1", 14, 108);

      // Right Motorsport Telemetry Column: Exact RPM + Temps + Map
      ctx.fillStyle = "#7a899e"; ctx.font = "bold 8px monospace"; ctx.textAlign = "right";
      ctx.fillText("ENGINE RPM", 370, 54);
      ctx.fillStyle = "#00e5ff"; ctx.font = "bold 22px monospace";
      ctx.fillText(String(Math.round(rpm)), 370, 76);
      ctx.fillStyle = tempC > 108 ? "#ff2a4a" : "#ff9f43"; ctx.font = "bold 8.5px monospace";
      ctx.fillText(`H2O ${tempC}C  OIL ${tempC + 8}C`, 370, 96);
      ctx.fillStyle = "#ff2a38"; ctx.fillText("MAP: GT3 RACE", 370, 108);

      // Bottom Gazoo Racing Livery Strip
      ctx.fillStyle = "#e6192e"; ctx.fillRect(12, 114, 86, 8);
      ctx.fillStyle = "#f2f4f7"; ctx.fillRect(98, 114, 34, 8);
      ctx.fillStyle = "#181c22"; ctx.fillRect(132, 114, 240, 8);
      ctx.fillStyle = "#cbd5e1"; ctx.font = "bold 7.5px monospace"; ctx.textAlign = "right";
      ctx.fillText("GG-T // GAZOO RACING TELEMETRY", 368, 121);

      tex.needsUpdate = true;
    };
    draw({ rpm: 1100, speedKmh: 0, gear: 1, coolantTemp: 92, fuelFrac: 1 });
    return { tex, draw };
  },


  // EXCLUSIVE 2015 DAGGER ADDER VX-1 GTS (8.4L V10) CENTRAL-TACH CLUSTER!
  _createAdderVxGaugeCanvas() {
    const cv = document.createElement("canvas");
    cv.width = 384; cv.height = 128;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;

    const draw = (st) => {
      ctx.fillStyle = "#08090c"; ctx.fillRect(0, 0, 384, 128);
      ctx.strokeStyle = "#d61422"; ctx.lineWidth = 2.2; ctx.strokeRect(2, 2, 380, 124);

      if (st.empGlitch > 0) {
        ctx.fillStyle = "#ff1e32"; ctx.font = "bold 15px monospace"; ctx.textAlign = "center";
        ctx.fillText("VX-1 V10 ECU FAULT", 192, 68);
        tex.needsUpdate = true; return;
      }

      const rpm = st.rpm || 850;
      const maxRpm = 7000;
      const rpmFrac = Math.min(1, rpm / maxRpm);
      const spdKmh = Math.round(st.speedKmh || 0);
      const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
      const tempC = Math.round(st.coolantTemp || 90);
      const gTxt = st.gear === -1 ? "R" : (st.gear === 0 ? "N" : String(st.gear || 1));
      const redlineHit = rpm >= 6200;

      // Central 7,000 RPM V10 Tachometer Ring
      const cx = 192, cy = 70, r = 50;
      const startA = Math.PI * 0.78, endA = Math.PI * 2.22, span = endA - startA;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = redlineHit ? "#2a080c" : "#0e1016"; ctx.fill();
      ctx.strokeStyle = redlineHit ? "#ff1f33" : "#4a5260"; ctx.lineWidth = 2.5; ctx.stroke();

      // Redline band (6,200 - 7,000 RPM)
      ctx.beginPath(); ctx.arc(cx, cy, r - 5, startA + span * (6200 / maxRpm), endA);
      ctx.strokeStyle = "#ff1f33"; ctx.lineWidth = 6; ctx.stroke();

      // Active RPM sweep
      ctx.beginPath(); ctx.arc(cx, cy, r - 5, startA, startA + span * rpmFrac);
      ctx.strokeStyle = redlineHit ? "#ffbe0b" : "#d61422"; ctx.lineWidth = 5; ctx.stroke();

      // Numeric ticks 0..7
      ctx.font = "bold 9px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (let i = 0; i <= 7; i++) {
        const a = startA + span * (i / 7);
        ctx.fillStyle = i >= 6 ? "#ff3b4a" : "#e2e8f0";
        ctx.fillText(String(i), cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14));
      }
      ctx.textBaseline = "alphabetic";

      // Center Gear + Glowing Fang Shift Indicator
      ctx.fillStyle = redlineHit ? "#ff1f33" : "#ffffff";
      ctx.font = "bold 30px monospace";
      ctx.fillText(gTxt, cx, cy + 8);
      ctx.fillStyle = redlineHit ? "#ffbe0b" : "#94a3b8";
      ctx.font = "bold 8px monospace";
      ctx.fillText(redlineHit ? "SHIFT // FANG" : "8.4L V10", cx, cy + 23);

      // Left Wing: Giant Digital Speedo + Track Mode
      ctx.textAlign = "left";
      ctx.fillStyle = "#7a869a"; ctx.font = "bold 8px monospace";
      ctx.fillText("SPEED KM/H", 16, 30);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 36px monospace";
      ctx.fillText(String(spdKmh), 16, 66);
      ctx.fillStyle = "#d61422"; ctx.font = "bold 9px monospace";
      ctx.fillText("ADDER VX-1 GTS", 16, 88);
      ctx.fillStyle = "#ffbe0b"; ctx.font = "bold 8px monospace";
      ctx.fillText("SPEC: LOCO", 16, 108);

      // Right Wing: Temps, Oil & Fuel Bar
      ctx.textAlign = "right";
      ctx.fillStyle = "#7a869a"; ctx.font = "bold 8px monospace";
      ctx.fillText("V10 TELEMETRY", 368, 30);
      ctx.fillStyle = "#ff9f43"; ctx.font = "bold 11px monospace";
      ctx.fillText(`H2O ${tempC}C`, 368, 50);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(`OIL ${tempC + 10}C`, 368, 68);
      ctx.fillStyle = "#1a202c"; ctx.fillRect(272, 82, 96, 10);
      ctx.fillStyle = fuelF < 0.2 ? "#ff2a4a" : "#2de08b";
      ctx.fillRect(272, 82, Math.round(96 * fuelF), 10);
      ctx.fillStyle = "#94a3b8"; ctx.font = "bold 8px monospace";
      ctx.fillText(`FUEL ${Math.round(fuelF * 100)}%`, 368, 108);

      tex.needsUpdate = true;
    };
    draw({ rpm: 850, speedKmh: 0, gear: 1, coolantTemp: 90, fuelFrac: 1 });
    return { tex, draw };
  },

  _createTankGaugeCanvas(vehicleId = "t72") {
    const cv = document.createElement("canvas");
    cv.width = 320; cv.height = 128;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;

    const drawDial = (cx, cy, r, frac, valTxt, subTxt, col = "#63ff85") => {
      ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25);
      ctx.strokeStyle = "#1c2b22"; ctx.lineWidth = 5; ctx.stroke();
      const ang = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.75, ang);
      ctx.strokeStyle = col; ctx.lineWidth = 4.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * (r - 6), cy + Math.sin(ang) * (r - 6));
      ctx.strokeStyle = "#ffbe0b"; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = "#e8f8ec"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
      ctx.fillText(valTxt, cx, cy + 5);
      ctx.fillStyle = "#7da88b"; ctx.font = "8.5px monospace";
      ctx.fillText(subTxt, cx, cy + 16);
    };

    const draw = (st) => {
      ctx.fillStyle = "#09110d"; ctx.fillRect(0, 0, 320, 128);
      ctx.strokeStyle = "#355240"; ctx.lineWidth = 2.5; ctx.strokeRect(2, 2, 316, 124);

      if (st.empGlitch > 0) {
        const isRad = (st.empKind === "radiation");
        drawDial(54, 48, 34, Math.random(), "ERR", "RPM", isRad ? "#00e5ff" : "#ff3b5c");
        drawDial(266, 48, 34, Math.random(), "???", "KM/H", isRad ? "#00e5ff" : "#ff3b5c");
        ctx.fillStyle = isRad ? "#00e5ff" : "#ff3b5c";
        ctx.font = "bold 16px monospace"; ctx.textAlign = "center";
        ctx.fillText(isRad ? "RAD-EMP SCRAMBLE" : "SONIC INTERFERENCE", 160, 56);
        tex.needsUpdate = true;
        return;
      }

      const rpmNorm = Math.max(0, Math.min(1, (st.rpm || 600) / (st.redlineRpm || 2250)));
      const spdKmh = Math.round(st.speedKmh || 0);
      const is140 = !!st.isSchreckensfurst || vehicleId === "pzkpfw_140a4";
      const isHarimau = vehicleId === "harimau";
      const engLbl = is140 ? "MDV-16 RPM" : (isHarimau ? "CAT C13 RPM" : "V-84 RPM");
      drawDial(54, 48, 34, rpmNorm, String(Math.round(st.rpm || 600)), engLbl, "#63ff85");
      drawDial(266, 48, 34, Math.min(1, spdKmh / 85), String(spdKmh), "KM/H", "#ffd166");

      const gTxt = st.gear === -1 ? "R" : (st.gear === 0 ? "N" : String(st.gear || 1));
      ctx.fillStyle = "#ffd166"; ctx.font = "bold 20px monospace"; ctx.textAlign = "center";
      ctx.fillText(`GEAR ${gTxt}`, 160, 26);

      let gunTxt = "125mm: 3OF26 HE-FRAG";
      let gunCol = "#ffd166";
      if (is140) {
        const psh = st.p140ShellType || "ap140";
        gunTxt = psh === "ap140" ? "140mm: PzFz-140 AP" : (psh === "hesh140" ? "140mm: HESH-140" : (psh === "therm140" ? "140mm: THERMO-140" : "140mm: RLG-140K"));
        gunCol = psh === "ap140" ? "#00f5ff" : (psh === "therm140" ? "#ff7b1c" : "#ffd166");
      } else if (isHarimau) {
        gunTxt = st.t72ShellType === "ap" ? "105mm: M1060 APFSDS" : "105mm: M393 HE-FRAG";
        gunCol = st.t72ShellType === "ap" ? "#00f5ff" : "#ffd166";
      } else {
        const shLbl = st.t72ShellType === "therm" ? "3BK-THERM" : (st.t72ShellType === "ap" ? "3BM42 APFSDS" : "3OF26 HE-FRAG");
        gunTxt = `125mm: ${shLbl}`;
        gunCol = st.t72ShellType === "therm" ? "#ff7b1c" : (st.t72ShellType === "ap" ? "#00f5ff" : "#ffd166");
      }
      ctx.fillStyle = gunCol;
      ctx.font = "bold 11px monospace";
      ctx.fillText(gunTxt, 160, 44);

      const rRem = st.t72ReloadTimer || 0;
      const rTot = st.t72ReloadTotal || 6.5;
      const rFrac = rRem > 0 ? Math.max(0, Math.min(1, 1.0 - rRem / rTot)) : 1.0;
      ctx.fillStyle = "#16241b"; ctx.fillRect(102, 51, 116, 12);
      ctx.fillStyle = rRem > 0 ? "#ffb703" : "#2de08b";
      ctx.fillRect(102, 51, Math.round(116 * rFrac), 12);
      ctx.fillStyle = "#08100b"; ctx.font = "bold 9px monospace";
      ctx.fillText(rRem > 0 ? `AUTOLOADER ${rRem.toFixed(1)}s` : "BREECH READY", 160, 60);

      ctx.fillStyle = "#9ec4a8"; ctx.font = "bold 9.5px monospace";
      const secTxt = is140 ? `40mm: ${st.p140AutoAmmo || 0}` : (isHarimau ? `7.62mm: ${st.t72CoaxAmmo || 0}` : `14.5mm: ${st.t72CoaxAmmo || 0}`);
      ctx.fillText(`${secTxt}  |  ${Math.round(st.coolantTemp || 84)}°C`, 160, 78);

      const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
      ctx.fillStyle = "#16241b"; ctx.fillRect(24, 94, 120, 8);
      ctx.fillStyle = fuelF < 0.2 ? "#ff3b5c" : "#4cc9f0"; ctx.fillRect(24, 94, Math.round(120 * fuelF), 8);
      ctx.fillStyle = "#9ec4a8"; ctx.font = "bold 8.5px monospace"; ctx.textAlign = "left";
      ctx.fillText(`DIESEL ${Math.round(fuelF * 100)}%`, 24, 114);

      ctx.textAlign = "right";
      const depth = st.waterDepth || 0;
      if (depth > 0.35) {
        ctx.fillStyle = st.hasT72Snorkel ? "#00e5ff" : "#ff3b5c";
        ctx.fillText(st.hasT72Snorkel ? `OPVT WADING ${depth.toFixed(1)}m` : `FLOOD RISK ${depth.toFixed(1)}m!`, 296, 114);
      } else {
        const thTxt = is140 ? ["DAY OPTIC", "TRI-BAND FLIR", "CRIMSON RED NVD"][st.thermalMode || 0] : ["DAY OPTIC", "FLIR THERMAL", "1PN51 NVG"][st.thermalMode || 0];
        ctx.fillStyle = st.thermalMode > 0 ? "#63ff85" : "#8fb399";
        ctx.fillText(thTxt, 296, 114);
      }

      tex.needsUpdate = true;
    };
    draw({ rpm: 600, speedKmh: 0, gear: 1, coolantTemp: 82, fuelFrac: 1, t72ShellType: "he", t72ReloadTimer: 0, t72CoaxAmmo: 300 });
    return { tex, draw };
  },

  _buildTankDriverCockpit(chassis, spec, isLocal, vehicleId = "t72") {
    const cfg = this.getConfig(vehicleId || "t72");
    const bay = new THREE.Group();
    bay.visible = false;
    chassis.add(bay);

    // Lightweight MeshLambertMaterial + MeshBasicMaterial prism glass: keeps 1st-person tank POV locked at 60 FPS!
    const matSeaGreen = new THREE.MeshLambertMaterial({ color: 0x263930 });
    const matDarkSteel = new THREE.MeshLambertMaterial({ color: 0x171d1a });
    const matPad = new THREE.MeshLambertMaterial({ color: 0x1d1a18 });
    const matBrass = new THREE.MeshLambertMaterial({ color: 0x8f7540 });
    const matPrismGlass = new THREE.MeshBasicMaterial({ color: 0x9ad8b8, transparent: true, opacity: 0.10, depthWrite: false, side: THREE.BackSide });
    const matGlowGrn = new THREE.MeshBasicMaterial({ color: 0x45ff7a });
    const matGlowAmb = new THREE.MeshBasicMaterial({ color: 0xffb703 });

    const cx = 0, cy = 1.66, cz = 1.96;

    // 1. Armored Sea-Green Driver Compartment (Zero hull clipping — sits cleanly above sloped glacis!)
    const roofPlate = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.10, 1.38), matSeaGreen);
    roofPlate.position.set(cx, cy + 0.36, cz - 0.12); bay.add(roofPlate);
    const hatchRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 16), matDarkSteel);
    hatchRing.rotation.x = Math.PI / 2; hatchRing.position.set(cx, cy + 0.30, cz - 0.18); bay.add(hatchRing);

    for (const sx of [-1, 1]) {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.88, 1.44), matSeaGreen);
      sideWall.position.set(sx * 0.74, cy - 0.06, cz - 0.12); bay.add(sideWall);
      for (const rz of [-0.35, 0.05, 0.35]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.76, 0.06), matDarkSteel);
        rib.position.set(sx * 0.68, cy - 0.06, cz + rz); bay.add(rib);
      }
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.15, 6), matBrass);
      pipe.rotation.x = Math.PI / 2; pipe.position.set(sx * 0.66, cy + 0.18, cz - 0.05); bay.add(pipe);
    }

    const rearBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.90, 0.10), matSeaGreen);
    rearBulkhead.position.set(cx, cy - 0.06, cz - 0.82); bay.add(rearBulkhead);
    const lowerConsole = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.42, 0.56), matDarkSteel);
    lowerConsole.position.set(cx, cy - 0.34, cz + 0.38); bay.add(lowerConsole);

    // 2. THREE BEVELED TNPO-168 ARMORED PERISCOPE VISION SLITS (Wide Center + Left/Right Prisms)
    const browPad = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.14, 0.18), matPad);
    browPad.position.set(cx, cy + 0.27, cz + 0.48); bay.add(browPad);
    const sillBar = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.10, 0.20), matDarkSteel);
    sillBar.position.set(cx, cy - 0.06, cz + 0.50); bay.add(sillBar);

    for (const sx of [-1, 1]) {
      const div = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.30, 0.14), matDarkSteel);
      div.position.set(sx * 0.34, cy + 0.10, cz + 0.50); bay.add(div);
      const outerDiv = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.16), matDarkSteel);
      outerDiv.position.set(sx * 0.68, cy + 0.10, cz + 0.42); bay.add(outerDiv);
      const sGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.24), matPrismGlass);
      sGlass.position.set(sx * 0.51, cy + 0.10, cz + 0.48);
      sGlass.rotation.y = sx * -0.22; bay.add(sGlass);
    }
    const cGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.24), matPrismGlass);
    cGlass.position.set(cx, cy + 0.10, cz + 0.52); bay.add(cGlass);

    // 3. LIVE ARMORED SOVIET TANK TELEMETRY BINNACLE
    let gaugeSys = null;
    if (isLocal) {
      gaugeSys = this._createTankGaugeCanvas(vehicleId);
      const binnacleBox = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.23, 0.12), matDarkSteel);
      binnacleBox.position.set(cx, cy - 0.20, cz + 0.36); binnacleBox.rotation.x = -0.32; bay.add(binnacleBox);
      const gPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.19), new THREE.MeshBasicMaterial({ map: gaugeSys.tex }));
      gPlane.position.set(cx, cy - 0.195, cz + 0.292);
      gPlane.rotation.y = Math.PI; gPlane.rotation.x = 0.32;
      bay.add(gPlane);
    }

    for (let i = 0; i < 4; i++) {
      const lLed = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.02), i % 2 === 0 ? matGlowGrn : matGlowAmb);
      lLed.position.set(-0.42, cy - 0.15 - i * 0.045, cz + 0.34); bay.add(lLed);
      const rLed = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.02), i < 2 ? matGlowGrn : matGlowAmb);
      rLed.position.set( 0.42, cy - 0.15 - i * 0.045, cz + 0.34); bay.add(rLed);
    }

    // 4. DUAL T-72B MECHANICAL STEERING TILLER LEVERS
    const makeTiller = (tx) => {
      const piv = new THREE.Group();
      piv.position.set(tx, cy - 0.48, cz + 0.22);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.42, 8), matDarkSteel);
      rod.position.y = 0.21; piv.add(rod);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.026, 0.13, 8), matPad);
      grip.position.y = 0.43; piv.add(grip);
      bay.add(piv);
      return piv;
    };
    const leverL = makeTiller(-0.28);
    const leverR = makeTiller( 0.28);

    // v15.3.6: Removed dynamic cockpit PointLight to keep 1st-person locked at 60 FPS!

    // Disable shadow maps on tank cockpit bay so 1st-person stays locked at 60 FPS!
    bay.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    const eyeLocal = new THREE.Vector3(cx, cy + 0.10, cz - 0.04);

    return {
      cfg, cockpitGrp: bay, eyeLocal, gaugeSys, gaugeAccum: 0, _lastTankSig: "",
      update(dt, state) {
        const show = !!state.inCockpitCam;
        bay.visible = show;
        if (show) {
          const st = state.steerAngle || 0;
          leverL.rotation.x = -0.18 - Math.max(0,  st) * 0.85;
          leverR.rotation.x = -0.18 - Math.max(0, -st) * 0.85;
          if (gaugeSys) {
            this.gaugeAccum += dt;
            if (this.gaugeAccum >= 0.45) {
              this.gaugeAccum = 0;
              const tSig = `${Math.round(state.speedKmh || 0)}_${Math.round((state.rpm || 0) / 50)}_${state.gear || 0}_${state.t72ShellType || ""}_${state.p140ShellType || ""}_${Math.ceil((state.t72ReloadTimer || 0) * 5)}_${state.thermalMode || 0}_${state.empGlitch > 0 ? 1 : 0}`;
              if (tSig !== this._lastTankSig || state.empGlitch > 0) {
                this._lastTankSig = tSig;
                gaugeSys.draw(state);
              }
            }
          }
        }
      }
    };
  },

  _getCrackedGlassTex() {
    if (this._crackedGlassTex) return this._crackedGlassTex;
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "rgba(76, 124, 156, 0.36)";
    ctx.fillRect(0, 0, 256, 256);
    // Spiderweb bullet/impact cracks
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
    if (cfg.special === "t72_periscope") {
      return this._buildTankDriverCockpit(chassis, spec, isLocal, vehicleId);
    }
    const arch = cfg.arch, zC = cfg.seatZ, yF = cfg.yFloor, w = cfg.cabW;
    const drvX = (cfg.special === "t72_periscope") ? 0 : ((cfg.rhd ? -1 : 1) * (w * 0.25));
    const pasX = -drvX;

    const cockpitGrp = new THREE.Group();
    chassis.add(cockpitGrp);

    const style = cfg.style || arch;
    // Diverse per-style materials (luxury mahogany/cream, supercar carbon/red, ancient Soviet steel/Bakelite, budget plastic, military olive)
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
    const floorPan = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.08, floorLen),
      cfg.special === "nsx_typer" ? new THREE.MeshLambertMaterial({ color: 0x8e141b }) : matDash
    );
    floorPan.position.set(0, yF - 0.02, zC - 0.05); cockpitGrp.add(floorPan);

    const dashZ = zC + 0.52 - (cfg.dashBack || 0), dashY = cfg.beltY - 0.05 - (cfg.dashDrop || 0);
    const isNsxR = (cfg.special === "nsx_typer");
    let gaugeSys = null;
    let shifterPivot = null;
    let nsxShiftLedMat = null;

    if (isNsxR) {
      // =====================================================================
      // EXCLUSIVE 1990 HOKURA AXL-R TYPE-R (NA1) FIGHTER-JET COCKPIT INTERIOR
      // (Unique bespoke interior shared by no other vehicle!)
      // =====================================================================
      const matSuede     = new THREE.MeshLambertMaterial({ color: 0x131519 });
      const matCarbonIn  = new THREE.MeshLambertMaterial({ color: 0x1e2128 });
      const matTitanium  = new THREE.MeshLambertMaterial({ color: 0xaab2bc });
      const matDarkTi    = new THREE.MeshLambertMaterial({ color: 0x5c636d });
      const matRedAlcan  = new THREE.MeshLambertMaterial({ color: 0xb81822 });
      const matKevlar    = new THREE.MeshLambertMaterial({ color: 0x8a6d28 });
      const matAmberLcd  = new THREE.MeshBasicMaterial({ color: 0xff8c24 });
      const matRedGlow   = new THREE.MeshBasicMaterial({ color: 0xff2233 });
      nsxShiftLedMat     = new THREE.MeshBasicMaterial({ color: 0x2a1416 });

      // 1. Sleek NA1 Suede Dashboard with Raised Driver Gauge Binnacle (clearly visible above steering wheel!)
      const nDashY = dashY - 0.068;
      const nDashZ = dashZ - 0.04;
      const dashBase = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.13, 0.22), matSuede);
      dashBase.position.set(0, nDashY, nDashZ + 0.08); cockpitGrp.add(dashBase);
      const dashCowl = new THREE.Mesh(new THREE.BoxGeometry(w * 0.90, 0.026, 0.20), matCarbonIn);
      dashCowl.position.set(0, nDashY + 0.068, nDashZ + 0.07); cockpitGrp.add(dashCowl);
      const redStitch = new THREE.Mesh(new THREE.BoxGeometry(w * 0.90, 0.012, 0.016), matRedAlcan);
      redStitch.position.set(0, nDashY + 0.056, nDashZ - 0.032); cockpitGrp.add(redStitch);

      // Raised driver gauge binnacle + top LED VTEC shift bar (clear sightline right above steering hub!)
      const nsxBinnacle = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.140, 0.14), matSuede);
      nsxBinnacle.position.set(drvX, nDashY + 0.118, nDashZ + 0.01); cockpitGrp.add(nsxBinnacle);
      const nsxHoodLip = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.016, 0.06), matCarbonIn);
      nsxHoodLip.position.set(drvX, nDashY + 0.190, nDashZ - 0.045); cockpitGrp.add(nsxHoodLip);
      const shiftBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.016), nsxShiftLedMat);
      shiftBar.position.set(drvX, nDashY + 0.202, nDashZ - 0.068); cockpitGrp.add(shiftBar);

      if (isLocal) {
        gaugeSys = this._createNsxGaugeCanvas();
        const gPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.455, 0.128), new THREE.MeshBasicMaterial({ map: gaugeSys.tex }));
        gPlane.position.set(drvX, nDashY + 0.120, nDashZ - 0.064);
        gPlane.rotation.y = Math.PI; gPlane.rotation.x = 0.08;
        cockpitGrp.add(gPlane);
      }

      // 2. Wrap-Around Fighter-Jet Sweeping Center Console & Tunnel
      const tunnel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 1.06), matSuede);
      tunnel.position.set(0, yF + 0.10, zC + 0.08); cockpitGrp.add(tunnel);
      const consoleTrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.022, 0.74), matCarbonIn);
      consoleTrim.position.set(0, yF + 0.205, zC + 0.06); cockpitGrp.add(consoleTrim);

      // Top-Mounted Retro-Tech Telemetry Pod (inspired by classic JDM dash pods — GPU-light single canvas!)
      const podBezel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.145, 0.042), matTitanium);
      podBezel.position.set(0, nDashY + 0.142, nDashZ + 0.055);
      podBezel.rotation.x = 0.10; cockpitGrp.add(podBezel);
      const podCv = document.createElement("canvas");
      podCv.width = 256; podCv.height = 144;
      const pctx = podCv.getContext("2d");
      pctx.fillStyle = "#0b1016"; pctx.fillRect(0, 0, 256, 144);
      pctx.strokeStyle = "#d91822"; pctx.lineWidth = 4; pctx.strokeRect(4, 4, 248, 136);
      pctx.fillStyle = "#d91822"; pctx.fillRect(10, 10, 236, 24);
      pctx.fillStyle = "#ffffff"; pctx.font = "bold 14px monospace"; pctx.textAlign = "center";
      pctx.fillText("HOKURA // AXL-R DEV", 128, 27);
      pctx.fillStyle = "#4cc9f0"; pctx.font = "bold 12px monospace"; pctx.textAlign = "left";
      pctx.fillText("CHASSIS: NA-DEV-001", 16, 56);
      pctx.fillText("ENGINE : 3.0L V6 HI-CAM", 16, 76);
      pctx.fillStyle = "#ffbe0b";
      pctx.fillText("AERO   : STREET-R SPEC", 16, 96);
      pctx.fillStyle = "#2de08b";
      pctx.fillText("TELEMETRY: ONLINE", 16, 122);
      const podScr = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.118), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(podCv) }));
      podScr.position.set(0, 0, -0.023);
      podScr.rotation.y = Math.PI;
      podBezel.add(podScr);

      // Detailed Sweeping Center Waterfall (1 single high-res Canvas texture = zero extra draw calls!)
      const waterfall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, 0.055), matDarkTi);
      waterfall.position.set(0, yF + 0.28, dashZ - 0.05);
      waterfall.rotation.x = 0.42; cockpitGrp.add(waterfall);

      const wfCv = document.createElement("canvas");
      wfCv.width = 256; wfCv.height = 256;
      const wctx = wfCv.getContext("2d");
      wctx.fillStyle = "#171a20"; wctx.fillRect(0, 0, 256, 256);
      wctx.strokeStyle = "#404854"; wctx.lineWidth = 4; wctx.strokeRect(4, 4, 248, 248);
      // Dual top air vents
      for (let vy = 16; vy <= 56; vy += 10) {
        wctx.fillStyle = "#0a0c10"; wctx.fillRect(18, vy, 220, 6);
      }
      // Amber digital climate control bar
      wctx.fillStyle = "#0d1015"; wctx.fillRect(18, 76, 220, 36);
      wctx.fillStyle = "#ff8c24"; wctx.font = "bold 16px monospace"; wctx.textAlign = "center";
      wctx.fillText("AUTO  21.5C  A/C", 128, 99);
      // Retro double-DIN audio unit
      wctx.fillStyle = "#090b0f"; wctx.fillRect(18, 124, 220, 68);
      wctx.strokeStyle = "#6a7482"; wctx.lineWidth = 2; wctx.strokeRect(18, 124, 220, 68);
      wctx.fillStyle = "#d91822"; wctx.fillRect(28, 134, 44, 14);
      wctx.fillStyle = "#ffffff"; wctx.font = "bold 10px monospace"; wctx.fillText("AXL-R", 50, 145);
      wctx.fillStyle = "#ffbe0b"; wctx.font = "bold 13px monospace"; wctx.fillText("TRACK // FM 90.1", 148, 146);
      // Lower rotary knobs + hazard button
      for (let k = 0; k < 3; k++) {
        wctx.beginPath(); wctx.arc(54 + k * 74, 222, 16, 0, Math.PI * 2);
        wctx.fillStyle = "#2b303a"; wctx.fill();
        wctx.strokeStyle = "#aeb8c4"; wctx.lineWidth = 3; wctx.stroke();
      }
      const wfFace = new THREE.Mesh(new THREE.PlaneGeometry(0.255, 0.275), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(wfCv) }));
      wfFace.position.set(0, 0, -0.030);
      wfFace.rotation.y = Math.PI;
      waterfall.add(wfFace);

      // Driver-Side Mechanical Handbrake Lever nestled along center tunnel
      const hbHandle = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.042, 0.24), matSuede);
      hbHandle.position.set(drvX * 0.28, yF + 0.235, zC + 0.02);
      hbHandle.rotation.x = -0.22; cockpitGrp.add(hbHandle);
      const hbBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.024, 8), matTitanium);
      hbBtn.rotation.x = Math.PI / 2 - 0.22; hbBtn.position.set(drvX * 0.28, yF + 0.262, zC + 0.135); cockpitGrp.add(hbBtn);

      // Serialized Brushed-Titanium Chassis Plaque ("HOKURA AXL-R // DEV-001") on console behind shifter
      const plCv = document.createElement("canvas");
      plCv.width = 256; plCv.height = 96;
      const plCtx = plCv.getContext("2d");
      plCtx.fillStyle = "#c4ccd4"; plCtx.fillRect(0, 0, 256, 96);
      plCtx.strokeStyle = "#181c22"; plCtx.lineWidth = 6; plCtx.strokeRect(4, 4, 248, 88);
      plCtx.fillStyle = "#c81822"; plCtx.fillRect(12, 12, 232, 26);
      plCtx.fillStyle = "#ffffff"; plCtx.font = "900 18px monospace"; plCtx.textAlign = "center";
      plCtx.fillText("HOKURA // AXL-R", 128, 31);
      plCtx.fillStyle = "#16191e"; plCtx.font = "900 20px monospace";
      plCtx.fillText("DEV EDITION #001", 128, 72);
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.06), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(plCv) }));
      plaque.rotation.set(-Math.PI / 2, 0, Math.PI);
      plaque.position.set(0, yF + 0.222, zC - 0.08); cockpitGrp.add(plaque);

      // 3. Machined Titanium Tear-Drop Shift Knob + Red-Stitched Suede Boot + Titanium Gate
      const gatePlate = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.014, 0.16), matTitanium);
      gatePlate.position.set(0, yF + 0.218, zC + 0.18); cockpitGrp.add(gatePlate);
      const shiftBoot = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.08, 8), matSuede);
      shiftBoot.position.set(0, yF + 0.252, zC + 0.18); cockpitGrp.add(shiftBoot);
      shifterPivot = new THREE.Group();
      shifterPivot.position.set(0, yF + 0.21, zC + 0.18);
      const shifterStick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.19, 8), matTitanium);
      shifterStick.position.set(0, 0.095, 0); shifterPivot.add(shifterStick);
      const tiTeardrop = new THREE.Mesh(new THREE.SphereGeometry(0.030, 12, 10), matTitanium);
      tiTeardrop.scale.set(0.92, 1.25, 0.92);
      tiTeardrop.position.set(0, 0.205, 0); shifterPivot.add(tiTeardrop);
      const knobRing = new THREE.Mesh(new THREE.TorusGeometry(0.020, 0.004, 6, 12), matRedAlcan);
      knobRing.rotation.x = Math.PI / 2; knobRing.position.set(0, 0.232, 0); shifterPivot.add(knobRing);
      cockpitGrp.add(shifterPivot);

      // 4. Drilled Brushed-Aluminum Type-R Racing Pedals (Driver Footwell)
      for (let p = 0; p < 3; p++) {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.08, 0.014), matTitanium);
        ped.position.set(drvX - 0.10 + p * 0.095, yF + 0.10, dashZ + 0.08);
        ped.rotation.x = -0.35; cockpitGrp.add(ped);
      }

      // 5. Carbon-Fiber Interior Door Cards with Red Alcantara Armrests & Type-R Red Pull Straps
      for (const sx of [-1, 1]) {
        const doorCard = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.30, 1.15), matCarbonIn);
        doorCard.position.set(sx * (w * 0.45), yF + 0.20, zC + 0.02); cockpitGrp.add(doorCard);
        const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.055, 0.62), matRedAlcan);
        armRest.position.set(sx * (w * 0.43), yF + 0.22, zC - 0.02); cockpitGrp.add(armRest);
        const pullStrap = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.030, 0.12), matRedGlow);
        pullStrap.position.set(sx * (w * 0.415), yF + 0.26, zC + 0.22); cockpitGrp.add(pullStrap);
      }

      // 6. Mid-Engine Rear Firewall Bulkhead + Clear Engine-Bay Viewing Window & Frameless Rearview Mirror
      const rearWallL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.40, 0.07), matSuede);
      rearWallL.position.set(-0.54, yF + 0.33, zC - 0.46); cockpitGrp.add(rearWallL);
      const rearWallR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.40, 0.07), matSuede);
      rearWallR.position.set( 0.54, yF + 0.33, zC - 0.46); cockpitGrp.add(rearWallR);
      const rearWallBot = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.07), matCarbonIn);
      rearWallBot.position.set(0, yF + 0.21, zC - 0.46); cockpitGrp.add(rearWallBot);
      const mirrorStalk = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.055, 0.016), matDarkTi);
      mirrorStalk.position.set(0, cfg.roofY - 0.058, 0.075); cockpitGrp.add(mirrorStalk);
      const rearMirror = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.044, 0.020), matSuede);
      rearMirror.position.set(0, cfg.roofY - 0.092, 0.062); cockpitGrp.add(rearMirror);
      const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.176, 0.035), new THREE.MeshBasicMaterial({ color: 0x7ea6be }));
      mirrorGlass.rotation.y = Math.PI; mirrorGlass.position.set(0, cfg.roofY - 0.092, 0.050); cockpitGrp.add(mirrorGlass);

      // 7. Passenger-side brushed aluminum Type-R dash badge & knee bolster
      const pasBolster = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.10), matRedAlcan);
      pasBolster.position.set(pasX, dashY - 0.07, dashZ - 0.02); cockpitGrp.add(pasBolster);
    } else {
      const dashMain = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, (cfg.dashDrop ? 0.20 : 0.28), (cfg.dashDrop ? 0.30 : 0.42)), matDash);
      dashMain.position.set(0, dashY, dashZ); cockpitGrp.add(dashMain);
      const trimStrip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.06, 0.44), matTrim);
      trimStrip.position.set(0, dashY + 0.02, dashZ - 0.01); cockpitGrp.add(trimStrip);
      const binnacle = new THREE.Mesh(new THREE.BoxGeometry(0.52, (cfg.dashDrop ? 0.17 : 0.22), (cfg.dashDrop ? 0.16 : 0.20)), matDash);
      binnacle.position.set(drvX, dashY + 0.155, dashZ - 0.04); cockpitGrp.add(binnacle);

      if (isLocal) {
        if (vehicleId === "gtr_r35") {
          gaugeSys = this._createGtrGaugeCanvas();
        } else if (vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12") {
          gaugeSys = this._createToroferroGaugeCanvas(vehicleId === "toroferro_v12");
        } else if (vehicleId === "gr_gt") {
          gaugeSys = this._createGrGtGaugeCanvas();
        } else if (vehicleId === "adder_vx") {
          gaugeSys = this._createAdderVxGaugeCanvas();
        } else {
          gaugeSys = this._createGaugeCanvas(arch, style);
        }
        const gPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.172), new THREE.MeshBasicMaterial({ map: gaugeSys.tex }));
        // Recessed deep into binnacle (dashZ - 0.148) so steering wheel NEVER clips or hides figures!
        gPlane.position.set(drvX, dashY + 0.16, dashZ - 0.148);
        gPlane.rotation.y = Math.PI; gPlane.rotation.x = 0.12;
        cockpitGrp.add(gPlane);
      }

      const tunnelW = (arch === "military") ? 0.56 : 0.26;
      const tunnelH = (arch === "military") ? 0.44 : 0.24;
      const tunnel = new THREE.Mesh(new THREE.BoxGeometry(tunnelW, tunnelH, 1.05), matDash);
      tunnel.position.set(0, yF + tunnelH * 0.5, zC + 0.12); cockpitGrp.add(tunnel);
      // v16.0 Animated H-Pattern Cockpit Shifter Lever!
      shifterPivot = new THREE.Group();
      shifterPivot.position.set(0, yF + tunnelH, zC + 0.22);
      const shifterStick = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.28, 6), matSpoke);
      shifterStick.position.set(0, 0.14, 0); shifterPivot.add(shifterStick);
      const shiftKnob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), matAccent);
      shiftKnob.position.set(0, 0.28, 0); shifterPivot.add(shiftKnob);
      cockpitGrp.add(shifterPivot);

      if (arch === "jdm") {
        const matCarbDash = new THREE.MeshLambertMaterial({ color: 0x161920 });
        const matStitch   = new THREE.MeshBasicMaterial({ color: (vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12" || vehicleId === "porsche_dakar") ? 0xffbe0b : 0xff2238 });
        const matCyanScr  = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
        const matAmbScr   = new THREE.MeshBasicMaterial({ color: 0xffb703 });
        const matRedBtn   = new THREE.MeshBasicMaterial({ color: 0xff1e38 });

        // Contrast stitching strip across the sculpted dash lip
        const stitch = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.012, 0.014), matStitch);
        stitch.position.set(0, dashY + 0.095, dashZ - 0.145); cockpitGrp.add(stitch);

        // Top binnacle shift-light bar
        const sLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.012, 0.016), matRedBtn);
        sLed.position.set(drvX, dashY + 0.245, dashZ - 0.13); cockpitGrp.add(sLed);

        if (vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12") {
          // TOROFERRO V10/V12: Dramatic Italian Fighter-Jet Hexagonal Cockpit!
          // Hexagonal air vents flanking center stack
          for (const vx of [-0.14, 0.14]) {
            const hexVent = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.04, 6), matCarbDash);
            hexVent.rotation.x = Math.PI / 2; hexVent.position.set(vx, dashY + 0.06, dashZ - 0.15); cockpitGrp.add(hexVent);
            const hexRim = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.006, 6, 6), matStitch);
            hexRim.position.set(vx, dashY + 0.06, dashZ - 0.172); cockpitGrp.add(hexRim);
          }
          // Sweeping angled fighter-jet center spine + flip-up red missile-cover START switch + 3 toggle switches
          const spine = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.62), matCarbDash);
          spine.position.set(0, dashY - 0.05, dashZ - 0.14); spine.rotation.x = -0.45; cockpitGrp.add(spine);
          const startCover = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.052, 0.022), matRedBtn);
          startCover.position.set(0, dashY + 0.01, dashZ - 0.245); startCover.rotation.x = -0.45; cockpitGrp.add(startCover);
          for (let ti = -1; ti <= 1; ti++) {
            const tog = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.036, 6), matSpoke);
            tog.rotation.x = Math.PI / 2 - 0.45; tog.position.set(ti * 0.048, dashY + 0.075, dashZ - 0.21); cockpitGrp.add(tog);
          }
        } else if (vehicleId === "porsche_dakar") {
          // PORSCHE 911 DAKAR: Iconic Sport Chrono Stopwatch Pod on top-center dash + Rally Grab Bar!
          const chronoPod = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.068, 14), matCarbDash);
          chronoPod.rotation.x = Math.PI / 2; chronoPod.position.set(0, dashY + 0.155, dashZ - 0.05); cockpitGrp.add(chronoPod);
          const chronoFace = new THREE.Mesh(new THREE.CircleGeometry(0.044, 14), matAmbScr);
          chronoFace.rotation.y = Math.PI; chronoFace.position.set(0, dashY + 0.155, dashZ - 0.088); cockpitGrp.add(chronoFace);
          const chronoRing = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.006, 6, 14), matStitch);
          chronoRing.position.set(0, dashY + 0.155, dashZ - 0.089); cockpitGrp.add(chronoRing);
          // Center rally infotainment screen + passenger rally grab handle
          const mfd = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.04), matCarbDash);
          mfd.position.set(0, dashY + 0.02, dashZ - 0.155); cockpitGrp.add(mfd);
          const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.10), matCyanScr);
          scr.rotation.y = Math.PI; scr.position.set(0, dashY + 0.02, dashZ - 0.178); cockpitGrp.add(scr);
          const rallyGrab = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.032, 0.05), matSpoke);
          rallyGrab.position.set(pasX, dashY + 0.03, dashZ - 0.175); cockpitGrp.add(rallyGrab);
        } else if (vehicleId === "gtr_r35") {
          // NISSAN GT-R R35: Iconic Polyphony Digital Center Telemetry MFD + Twin Turbine Vents + Red Tunnel Start Button!
          const mfd = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.17, 0.055), matCarbDash);
          mfd.position.set(0, dashY + 0.135, dashZ - 0.115); cockpitGrp.add(mfd);
          const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.135), new THREE.MeshBasicMaterial({ color: 0x0d3b66 }));
          scr.rotation.y = Math.PI; scr.position.set(0, dashY + 0.135, dashZ - 0.145); cockpitGrp.add(scr);
          // 3 glowing telemetry bars on the R35 MFD screen
          for (let bi = -1; bi <= 1; bi++) {
            const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.058, 0.09), bi === 0 ? matAmbScr : matCyanScr);
            bar.rotation.y = Math.PI; bar.position.set(bi * 0.075, dashY + 0.135, dashZ - 0.147); cockpitGrp.add(bar);
          }
          for (const vx of [-0.21, 0.21]) {
            const vent = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 12), matSpoke);
            vent.position.set(vx, dashY + 0.08, dashZ - 0.155); cockpitGrp.add(vent);
          }
          const r35Start = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 10), matRedBtn);
          r35Start.position.set(0, yF + tunnelH + 0.012, zC + 0.36); cockpitGrp.add(r35Start);
        } else if (vehicleId === "gr_gt") {
          // TOYOTA GR GT3: Motorsport Carbon Race Dash + Telemetry Screen + Red Start/Switch Bank!
          const raceScr = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.15, 0.035), matCarbDash);
          raceScr.position.set(0, dashY + 0.15, dashZ - 0.11); raceScr.rotation.y = cfg.rhd ? 0.18 : -0.18; cockpitGrp.add(raceScr);
          const raceDisp = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.12), matCyanScr);
          raceDisp.rotation.y = Math.PI; raceDisp.position.set(0, 0, -0.019); raceScr.add(raceDisp);
          const swPanel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.04), matCarbDash);
          swPanel.position.set(0, dashY - 0.03, dashZ - 0.16); swPanel.rotation.x = -0.38; cockpitGrp.add(swPanel);
          for (let si = 0; si < 4; si++) {
            const sw = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.036, 0.022), si === 0 ? matRedBtn : matAmbScr);
            sw.position.set(-0.075 + si * 0.05, dashY - 0.02, dashZ - 0.185); sw.rotation.x = -0.38; cockpitGrp.add(sw);
          }
        } else if (vehicleId === "adder_vx") {
          // DAGGER ADDER VX-1 GTS ("LOCO" EDITION): Single-Canvas Performance Telemetry Screen + Serialized Console Plaque!
          const vxScr = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.155, 0.036), matCarbDash);
          vxScr.position.set(0, dashY + 0.14, dashZ - 0.115); vxScr.rotation.y = -0.14; cockpitGrp.add(vxScr);
          const vxCv = document.createElement("canvas");
          vxCv.width = 256; vxCv.height = 144;
          const vctx = vxCv.getContext("2d");
          vctx.fillStyle = "#090b10"; vctx.fillRect(0, 0, 256, 144);
          vctx.strokeStyle = "#d61422"; vctx.lineWidth = 4; vctx.strokeRect(4, 4, 248, 136);
          vctx.fillStyle = "#d61422"; vctx.fillRect(10, 10, 236, 24);
          vctx.fillStyle = "#ffffff"; vctx.font = "900 14px monospace"; vctx.textAlign = "center";
          vctx.fillText("DAGGER // ADDER VX-1", 128, 27);
          vctx.fillStyle = "#e2e8f0"; vctx.font = "bold 12px monospace"; vctx.textAlign = "left";
          vctx.fillText("POWER : 645 HP / 814 NM", 16, 56);
          vctx.fillText("ENGINE: 8.4L NA V10", 16, 76);
          vctx.fillStyle = "#ffbe0b";
          vctx.fillText("MODE  : TRACK // ESC OFF", 16, 98);
          vctx.fillStyle = "#2de08b";
          vctx.fillText("DRIVER: LOCO // #001", 16, 122);
          const vxDisp = new THREE.Mesh(new THREE.PlaneGeometry(0.245, 0.125), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(vxCv) }));
          vxDisp.position.set(0, 0, -0.020); vxDisp.rotation.y = Math.PI;
          vxScr.add(vxDisp);

          // Brushed-Aluminum Serialized "LOCO" Console Plaque behind shifter (right-side-up!)
          const lpCv = document.createElement("canvas");
          lpCv.width = 256; lpCv.height = 96;
          const lctx = lpCv.getContext("2d");
          lctx.fillStyle = "#cfd6de"; lctx.fillRect(0, 0, 256, 96);
          lctx.strokeStyle = "#181c22"; lctx.lineWidth = 6; lctx.strokeRect(4, 4, 248, 88);
          lctx.fillStyle = "#d61422"; lctx.fillRect(12, 12, 232, 26);
          lctx.fillStyle = "#ffffff"; lctx.font = "900 16px monospace"; lctx.textAlign = "center";
          lctx.fillText("ADDER VX-1 GTS", 128, 30);
          lctx.fillStyle = "#14171c"; lctx.font = "900 20px monospace";
          lctx.fillText("LOCO EDITION #001", 128, 72);
          const locoPlaque = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.06), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lpCv) }));
          locoPlaque.rotation.set(-Math.PI / 2, 0, Math.PI);
          locoPlaque.position.set(0, yF + tunnelH + 0.006, zC - 0.04);
          cockpitGrp.add(locoPlaque);
        } else {
          // WRX STI / LANCER EVO: JDM Rally Triple Auxiliary Boost/Oil/EGT Gauge Pod + Hydraulic Vertical Rally Handbrake!
          const podBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.11), matCarbDash);
          podBase.position.set(0, dashY + 0.145, dashZ - 0.04); cockpitGrp.add(podBase);
          for (let gi = -1; gi <= 1; gi++) {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.006, 6, 12), matStitch);
            ring.position.set(gi * 0.095, dashY + 0.145, dashZ - 0.098); cockpitGrp.add(ring);
            const face = new THREE.Mesh(new THREE.CircleGeometry(0.031, 10), gi === 0 ? matAmbScr : matCyanScr);
            face.rotation.y = Math.PI; face.position.set(gi * 0.095, dashY + 0.145, dashZ - 0.097); cockpitGrp.add(face);
          }
          // Tall hydraulic vertical rally handbrake lever beside the shifter!
          const hbStick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.34, 6), matSpoke);
          hbStick.position.set(drvX > 0 ? 0.11 : -0.11, yF + tunnelH + 0.16, zC + 0.16);
          hbStick.rotation.x = -0.18; cockpitGrp.add(hbStick);
          const hbGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.10, 8), matRedBtn);
          hbGrip.position.set(drvX > 0 ? 0.11 : -0.11, yF + tunnelH + 0.32, zC + 0.13);
          hbGrip.rotation.x = -0.18; cockpitGrp.add(hbGrip);
        }
      } else if (arch === "overland") {
        const grab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.06), matSpoke);
        grab.position.set(pasX, dashY + 0.06, dashZ - 0.22); cockpitGrp.add(grab);
        for (let s = 0; s < 3; s++) {
          const sw = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 0.03), new THREE.MeshBasicMaterial({ color: s === 0 ? 0xffb703 : 0x2de08b }));
          sw.position.set(-0.07 + s * 0.07, dashY + 0.06, dashZ - 0.215); cockpitGrp.add(sw);
        }
        if (cfg.special === "rollbar") {
          const matBar = new THREE.MeshLambertMaterial({ color: 0x16181c });
          const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, w * 0.90, 8), matBar);
          crossBar.rotation.z = Math.PI / 2; crossBar.position.set(0, cfg.roofY - 0.14, zC - 0.25); cockpitGrp.add(crossBar);
          for (const sx of [-w * 0.42, w * 0.42]) {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.95, 8), matBar);
            post.position.set(sx, cfg.roofY - 0.60, zC - 0.25); cockpitGrp.add(post);
          }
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
        if (cfg.special === "btr_visor") {
          const matArmorIn = new THREE.MeshLambertMaterial({ color: 0x262e24 });
          const topSlit = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.14, 0.16), matArmorIn);
          topSlit.position.set(0, cfg.roofY - 0.06, dashZ + 0.14); cockpitGrp.add(topSlit);
          const midDiv = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.45, 0.16), matArmorIn);
          midDiv.position.set(0, dashY + 0.30, dashZ + 0.14); cockpitGrp.add(midDiv);
        }
      } else if (arch === "special") {
        if (cfg.special === "tractor") {
          for (let l = 0; l < 3; l++) {
            const lev = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.36, 6), matSpoke);
            lev.position.set(drvX - 0.48, yF + 0.44, zC + 0.12 + l * 0.10); cockpitGrp.add(lev);
            const tip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), matAccent);
            tip.position.set(drvX - 0.48, yF + 0.62, zC + 0.12 + l * 0.10); cockpitGrp.add(tip);
          }
        } else if (cfg.special === "sandero") {
          const radio = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.12, 0.04), new THREE.MeshLambertMaterial({ color: 0x202428 }));
          radio.position.set(0, dashY + 0.03, dashZ - 0.215); cockpitGrp.add(radio);
          const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.045), new THREE.MeshBasicMaterial({ color: 0x8cb369 }));
          lcd.rotation.y = Math.PI; lcd.position.set(0, dashY + 0.05, dashZ - 0.238); cockpitGrp.add(lcd);
        }
      }
      // Style-specific interior cabin details (Luxury wood/clock, Minibus mirror/fare console)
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

    // ROTATING 3D STEERING WHEEL (Ergonomic open-top sightline on all non-NSX vehicles!)
    const steerRadius = isNsxR ? 0.142 : (style === "ancient_soviet" || style === "minibus" ? 0.175 : (style === "supercar" || style === "jdm_sports" ? 0.148 : 0.160));
    const steerColumn = new THREE.Group();
    // Lowered & pulled back cleanly from gPlane (dashZ - 0.148) so upper 180° arc frames the dials clearly!
    steerColumn.position.set(drvX, isNsxR ? (dashY - 0.09) : (dashY - 0.035), isNsxR ? (dashZ - 0.21) : (dashZ - 0.285));
    steerColumn.rotation.x = isNsxR ? 0.24 : ((style === "ancient_soviet" || style === "minibus") ? 0.42 : 0.26);
    cockpitGrp.add(steerColumn);
    const steerPivot = new THREE.Group();
    steerColumn.add(steerPivot);
    const rimTube = isNsxR ? 0.020 : (style === "ancient_soviet" ? 0.015 : 0.019);
    steerPivot.add(new THREE.Mesh(new THREE.TorusGeometry(steerRadius, rimTube, 8, 22), matWheelRim));
    const hubRad = isNsxR ? 0.048 : (style === "ancient_soviet" ? 0.038 : 0.044);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(hubRad, hubRad, 0.038, 12), matDash);
    hub.rotation.x = Math.PI / 2; steerPivot.add(hub);
    if (isNsxR) {
      // Two-Tone Crimson & Charcoal 3-Spoke Sport Wheel (zero copyrighted logos, inspired by 90s JDM spec!)
      const matHornRed = new THREE.MeshLambertMaterial({ color: 0xc81d25 });
      const matTiSpk   = new THREE.MeshLambertMaterial({ color: 0x525a66 });
      // Crimson top & bottom rim arcs over the charcoal wheel rim
      const topArc = new THREE.Mesh(new THREE.TorusGeometry(steerRadius, rimTube + 0.002, 8, 12, Math.PI * 0.55), matHornRed);
      topArc.rotation.z = Math.PI * 0.225; steerPivot.add(topArc);
      const botArc = new THREE.Mesh(new THREE.TorusGeometry(steerRadius, rimTube + 0.002, 8, 12, Math.PI * 0.55), matHornRed);
      botArc.rotation.z = Math.PI * 1.225; steerPivot.add(botArc);
      const hornBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.046, 12), matHornRed);
      hornBtn.rotation.x = Math.PI / 2; steerPivot.add(hornBtn);
      for (const a of [0, 1.57, -1.57]) {
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.026, steerRadius * 0.88, 0.016), matTiSpk);
        spk.position.set(Math.sin(a) * steerRadius * 0.44, -Math.cos(a) * steerRadius * 0.44, -0.004);
        spk.rotation.z = a; steerPivot.add(spk);
      }
    } else {
      // Open-top spoke layouts (6, 3, 9 o'clock or vintage 3/9 o'clock) — ZERO obstruction over tachometer/speedometer!
      const spokeAngles = (style === "ancient_soviet" || style === "minibus")
        ? [1.57, -1.57]
        : [0, 1.57, -1.57];
      for (const a of spokeAngles) {
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.024, steerRadius * 0.88, 0.018), matSpoke);
        spk.position.set(Math.sin(a) * steerRadius * 0.44, -Math.cos(a) * steerRadius * 0.44, -0.003);
        spk.rotation.z = a; steerPivot.add(spk);
      }
      if (style === "jdm_sports" || style === "supercar") {
        // Slim flush 12-o'clock racing stripe (never blocks gauges)
        const topMark = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 0.042), matAccent);
        topMark.position.set(0, steerRadius, 0); steerPivot.add(topMark);
      }
    }

    // SEATS
    if (isNsxR) {
      // EXCLUSIVE RED RECARO KEVLAR-SHELL TYPE-R BUCKET SEATS!
      const matRecaroRed  = new THREE.MeshLambertMaterial({ color: 0xc41922 });
      const matRecaroDark = new THREE.MeshLambertMaterial({ color: 0x16181c });
      const matKevlarBack = new THREE.MeshLambertMaterial({ color: 0x8f742b });
      for (const sx of [drvX, pasX]) {
        // Low-slung red alcantara cushion + thigh bolsters
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.48), matRecaroRed);
        cushion.position.set(sx, yF + 0.11, zC + 0.02); cockpitGrp.add(cushion);
        for (const bx of [-0.21, 0.21]) {
          const tBol = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.15, 0.46), matRecaroRed);
          tBol.position.set(sx + bx, yF + 0.15, zC + 0.02); cockpitGrp.add(tBol);
        }
        // Sculpted red alcantara backrest + exposed Kevlar-carbon composite shell behind it!
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.48, 0.075), matRecaroRed);
        back.position.set(sx, yF + 0.37, zC - 0.18); back.rotation.x = -0.22; cockpitGrp.add(back);
        const kevShell = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.50, 0.036), matKevlarBack);
        kevShell.position.set(sx, yF + 0.37, zC - 0.225); kevShell.rotation.x = -0.22; cockpitGrp.add(kevShell);
        // Deep sculpted Recaro shoulder wings & lateral bolsters
        for (const bx of [-0.20, 0.20]) {
          const bol = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.40, 0.16), matRecaroRed);
          bol.position.set(sx + bx, yF + 0.35, zC - 0.13); bol.rotation.x = -0.22; cockpitGrp.add(bol);
        }
        // Integrated headrest + dual black carbon harness pass-through eyelets (fits cleanly under 1.175m roof!)
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.13, 0.085), matRecaroRed);
        head.position.set(sx, yF + 0.63, zC - 0.25); head.rotation.x = -0.14; cockpitGrp.add(head);
        for (const hx of [-0.07, 0.07]) {
          const eyelet = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.028, 0.092), matRecaroDark);
          eyelet.position.set(sx + hx, yF + 0.55, zC - 0.22); eyelet.rotation.x = -0.22; cockpitGrp.add(eyelet);
        }
      }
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
    const drvSeatBaseY = yF + (isNsxR ? 0.11 : Math.min(0.22, Math.max(0.12, (roofCeilingY - yF) * 0.22)));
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
    // Seated driver thighs & calves
    for (const sx of [-0.11, 0.11]) {
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.125, 0.34), matDrvPants);
      thigh.position.set(sx, 0.06, 0.18); driverGroup.add(thigh);
      const calf = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.12), matDrvPants);
      calf.position.set(sx, -0.08, 0.33); driverGroup.add(calf);
    }
    // Steering-linked driver arms & hands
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
    // v18.3 MULTI-SEAT SOLID SEATED PASSENGER AVATARS (Auto-scaled to exact cabin headroom too!)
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

    // 3D ANIMATED WINDSHIELD WIPERS (Mounted at cowl center-left & right so parked blades stay 100% INSIDE the windshield!)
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

    // Find per-vehicle form-fitting glass material & meshes attached to chassis hollow body (no shared global mutation!)
    let localFormGlassMat = null;
    let localFormGlassMeshes = [];
    chassis.traverse((o) => {
      if (o && o.userData && o.userData._matFormGlass) {
        localFormGlassMat = o.userData._matFormGlass;
        if (Array.isArray(o.userData._glassMeshes)) localFormGlassMeshes = localFormGlassMeshes.concat(o.userData._glassMeshes);
      }
    });

    // Disable shadow maps on interior cockpit & wipers to keep 1st-person POV locked at 60 FPS!
    cockpitGrp.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    wiperGroup.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    const eyeLocal = new THREE.Vector3(drvX, isNsxR ? (cfg.roofY - 0.155) : Math.min(cfg.roofY - 0.175, cfg.beltY + 0.24), zC - 0.11);

    return {
      cfg, cockpitGrp, steerPivot, driverGroup, wiperL, wiperR, gaugeSys, eyeLocal,
      wiperPhase: 0, gaugeAccum: 0,
      update(dt, state) {
        const stAng = state.steerAngle || 0;
        steerPivot.rotation.z = -stAng * 3.6;
        driverGroup.visible = !state.inCockpitCam && !state.isEmpty;
        if (driverGroup.visible) {
          drvArmL.rotation.x = -stAng * 0.55;
          drvArmR.rotation.x =  stAng * 0.55;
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
          // In 1st-person POV, hide clean transparent window quads to eliminate 100% of full-screen alpha overdraw!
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
        if (nsxShiftLedMat) {
          const r = state.rpm || 0;
          if (r >= 8050) nsxShiftLedMat.color.setHex(0xff1728);
          else if (r >= 5800) nsxShiftLedMat.color.setHex(0xff9f1c);
          else nsxShiftLedMat.color.setHex(0x2a1416);
        }
        if (gaugeSys && state.inCockpitCam) {
          this.gaugeAccum += dt;
          const gaugeInterval = isNsxR ? 0.10 : 0.08;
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
