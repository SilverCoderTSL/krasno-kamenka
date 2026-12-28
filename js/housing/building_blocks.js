// ============================================================================
// js/housing/building_blocks.js — Reusable Architectural Walls, Roofs, Furniture, Pools, Balconies & Stairs
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.HousingDistrict.prototype, {
  _addBox(parent, w, h, d, mat, x, y, z, ry = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (ry) m.rotation.y = ry;
    parent.add(m);
    return m;
  },

  // Wall segment with a real cut-out framed glass window + flush interior curtains!
  _addWallWithWindow(extGrp, intGrp, wallMat, x0, z0, x1, z1, yBase, wallH, winW = 2.0, winH = 1.45, sillH = 0.85, addCollider = null) {
    const dx = x1 - x0, dz = z1 - z0;
    const rawLen = Math.hypot(dx, dz);
    const isInt = (wallMat === this.mats.intWall);
    const len = isInt ? Math.max(0.2, rawLen - 0.22) : (rawLen + (Math.abs(dx) >= Math.abs(dz) ? 0.22 : -0.02));
    const ang = Math.atan2(dx, dz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const thick = 0.22;

    const holder = new THREE.Group();
    holder.position.set(mx, yBase, mz);
    holder.rotation.y = ang;

    const sideLen = Math.max(0.2, (len - winW) * 0.5);
    const topH = Math.max(0.2, wallH - sillH - winH);

    // Left & right solid piers
    this._addBox(holder, thick, wallH, sideLen, wallMat, 0, wallH * 0.5, -winW * 0.5 - sideLen * 0.5);
    this._addBox(holder, thick, wallH, sideLen, wallMat, 0, wallH * 0.5, winW * 0.5 + sideLen * 0.5);
    // Sill & Header
    this._addBox(holder, thick, sillH, winW, wallMat, 0, sillH * 0.5, 0);
    this._addBox(holder, thick, topH, winW, wallMat, 0, sillH + winH + topH * 0.5, 0);

    // Window frame + muntin cross + translucent glass
    const wy = sillH + winH * 0.5;
    this._addBox(holder, thick + 0.06, 0.08, winW + 0.10, this.mats.windowFrame, 0, sillH + 0.02, 0);
    this._addBox(holder, thick + 0.06, 0.08, winW + 0.10, this.mats.windowFrame, 0, sillH + winH - 0.02, 0);
    this._addBox(holder, thick + 0.06, winH, 0.08, this.mats.windowFrame, 0, wy, -winW * 0.5);
    this._addBox(holder, thick + 0.06, winH, 0.08, this.mats.windowFrame, 0, wy, winW * 0.5);
    this._addBox(holder, 0.05, winH, 0.05, this.mats.windowFrame, 0, wy, 0);
    this._addBox(holder, 0.05, 0.05, winW, this.mats.windowFrame, 0, wy, 0);
    this._addBox(holder, 0.03, winH - 0.08, winW - 0.08, this.mats.glass, 0, wy, 0);

    // Baseboard trim along bottom
    this._addBox(holder, thick + 0.03, 0.14, len, this.mats.baseboard, 0, 0.07, 0);
    extGrp.add(holder);

    // Cozy interior curtains cleanly offset inward from the glass (zero clipping!)
    if (intGrp) {
      const cH = new THREE.Group();
      cH.position.set(mx, yBase, mz);
      cH.rotation.y = ang;
      // Determine inward normal toward plot center (0,0) in holder local X
      const nx = Math.cos(ang), nz = -Math.sin(ang);
      const inSign = (mx * nx + mz * nz > 0) ? -1 : 1;
      const cOff = inSign * 0.16;
      this._addBox(cH, 0.05, 0.05, winW + 0.45, this.mats.darkMetal, cOff, sillH + winH + 0.14, 0);
      this._addBox(cH, 0.06, winH + 0.28, 0.30, this.mats.curtain, cOff, wy - 0.02, -winW * 0.5 - 0.06);
      this._addBox(cH, 0.06, winH + 0.28, 0.30, this.mats.curtain, cOff, wy - 0.02, winW * 0.5 + 0.06);
      intGrp.add(cH);
    }

    if (addCollider) addCollider(x0, z0, x1, z1, yBase, yBase + wallH);
  },

  // Wall segment with a real cut-out doorway + hinged swinging door!
  _addWallWithDoor(plot, extGrp, dynGrp, wallMat, x0, z0, x1, z1, yBase, wallH, doorW = 1.35, doorH = 2.25, label = "Front Door", addCollider = null) {
    const dx = x1 - x0, dz = z1 - z0;
    const rawLen = Math.hypot(dx, dz);
    const isInt = (wallMat === this.mats.intWall);
    const len = isInt ? Math.max(doorW + 0.3, rawLen - 0.22) : (rawLen + (Math.abs(dx) >= Math.abs(dz) ? 0.22 : -0.02));
    const ang = Math.atan2(dx, dz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const thick = 0.22;

    const holder = new THREE.Group();
    holder.position.set(mx, yBase, mz);
    holder.rotation.y = ang;

    const sideLen = Math.max(0.2, (len - doorW) * 0.5);
    const topH = Math.max(0.2, wallH - doorH);

    // Left & right solid wall piers (leaving doorway open!)
    this._addBox(holder, thick, wallH, sideLen, wallMat, 0, wallH * 0.5, -doorW * 0.5 - sideLen * 0.5);
    this._addBox(holder, thick, wallH, sideLen, wallMat, 0, wallH * 0.5, doorW * 0.5 + sideLen * 0.5);
    // Door header
    this._addBox(holder, thick, topH, doorW, wallMat, 0, doorH + topH * 0.5, 0);
    // Clean wood door frame
    this._addBox(holder, thick + 0.06, doorH, 0.08, this.mats.windowFrame, 0, doorH * 0.5, -doorW * 0.5);
    this._addBox(holder, thick + 0.06, doorH, 0.08, this.mats.windowFrame, 0, doorH * 0.5, doorW * 0.5);
    this._addBox(holder, thick + 0.06, 0.09, doorW + 0.12, this.mats.windowFrame, 0, doorH, 0);
    extGrp.add(holder);

    // Hinged swinging door leaf (dynamic, NOT merged!)
    const pivot = new THREE.Group();
    const ux = dx / (rawLen || 1), uz = dz / (rawLen || 1);
    const hingeX = mx - ux * (doorW * 0.5);
    const hingeZ = mz - uz * (doorW * 0.5);
    pivot.position.set(hingeX, yBase, hingeZ);
    pivot.rotation.y = ang;

    const leaf = this._addBox(pivot, 0.08, doorH - 0.04, doorW - 0.06, this.mats.doorWood, 0, (doorH - 0.04) * 0.5, (doorW - 0.06) * 0.5);
    // Brass doorknob on both sides
    this._addBox(pivot, 0.16, 0.06, 0.12, this.mats.brass, 0, 1.05, doorW - 0.18);
    dynGrp.add(pivot);

    const p1xD = mx - ux * (doorW * 0.5), p1zD = mz - uz * (doorW * 0.5);
    const p2xD = mx + ux * (doorW * 0.5), p2zD = mz + uz * (doorW * 0.5);
    const horizD = Math.abs(dx) >= Math.abs(dz);
    const dPadX = horizD ? 0.02 : 0.14, dPadZ = horizD ? 0.14 : 0.02;
    const doorObj = {
      pivot, baseRotY: ang, open: false, openFrac: 0, label,
      minX: Math.min(p1xD, p2xD) - dPadX, maxX: Math.max(p1xD, p2xD) + dPadX,
      minZ: Math.min(p1zD, p2zD) - dPadZ, maxZ: Math.max(p1zD, p2zD) + dPadZ,
      minY: yBase, maxY: yBase + doorH
    };
    plot.doors.push(doorObj);

    const dW = this._plotLocalToWorld(plot, mx, yBase + 1.1, mz);
    plot.interactables.push({
      type: "door", plot, doorObj, x: dW.x, y: dW.y, z: dW.z, radius: 2.6,
      getLabel: () => (plot.locked && !plot.ownerIsLocal)
        ? `🔔 [F] Ring Doorbell (${plot.customName || ("Plot #" + plot.id)} — Locked)`
        : `${doorObj.open ? "🚪 [F] Close" : "🚪 [F] Open"} ${label}`
    });

    // Add wall colliders ONLY for the solid left/right piers (doorway itself stays 100% full width!)
    if (addCollider && sideLen > 0.25) {
      const p1x = mx - ux * (doorW * 0.5), p1z = mz - uz * (doorW * 0.5);
      const p2x = mx + ux * (doorW * 0.5), p2z = mz + uz * (doorW * 0.5);
      addCollider(x0, z0, p1x, p1z, yBase, yBase + wallH);
      addCollider(p2x, p2z, x1, z1, yBase, yBase + wallH);
    }
  },

  _addSolidWall(extGrp, wallMat, x0, z0, x1, z1, yBase, wallH, addCollider = null) {
    const dx = x1 - x0, dz = z1 - z0;
    const rawLen = Math.hypot(dx, dz);
    const isInt = (wallMat === this.mats.intWall);
    const len = isInt ? Math.max(0.2, rawLen - 0.22) : (rawLen + (Math.abs(dx) >= Math.abs(dz) ? 0.22 : -0.02));
    const ang = Math.atan2(dx, dz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const holder = new THREE.Group();
    holder.position.set(mx, yBase, mz);
    holder.rotation.y = ang;
    this._addBox(holder, 0.22, wallH, len, wallMat, 0, wallH * 0.5, 0);
    this._addBox(holder, 0.25, 0.14, len, this.mats.baseboard, 0, 0.07, 0);
    extGrp.add(holder);
    if (addCollider) addCollider(x0, z0, x1, z1, yBase, yBase + wallH);
  },

  _addPitchedRoof(extGrp, roofMat, accentMat, cx, cz, w, d, yBase, peakH = 2.4) {
    const overhang = 0.65;
    const rw = w + overhang * 2, rd = d + overhang * 2;
    const slopeLen = Math.hypot(rd * 0.5, peakH);
    const slopeAng = Math.atan2(peakH, rd * 0.5);

    const s1 = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.18, slopeLen), roofMat);
    s1.position.set(cx, yBase + peakH * 0.5, cz - rd * 0.25);
    s1.rotation.x = -slopeAng;
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.18, slopeLen), roofMat);
    s2.position.set(cx, yBase + peakH * 0.5, cz + rd * 0.25);
    s2.rotation.x = slopeAng;
    extGrp.add(s1, s2);

    // Gable end triangles (clean stepped fascia)
    for (const gx of [cx - w * 0.5, cx + w * 0.5]) {
      for (let st = 0; st < 4; st++) {
        const frac = (st + 0.5) / 4;
        const barD = d * (1 - frac);
        if (barD > 0.3) {
          this._addBox(extGrp, 0.20, peakH / 4 + 0.05, barD, accentMat, gx, yBase + frac * peakH, cz);
        }
      }
    }
    // Chimney
    this._addBox(extGrp, 0.9, peakH + 1.1, 0.9, this.mats.darkMetal, cx - w * 0.32, yBase + peakH * 0.6, cz - d * 0.18);
  },

  // Interactive Furniture Builders
  _addRoomCeilingLamp(plot, dynGrp, roomKey, roomName, x, yCeil, z, swX, swZ, yFloor) {
    const on = plot.lightsOn[roomKey] !== false;
    const fix = this._addBox(dynGrp, 0.72, 0.10, 0.72, this.mats.darkMetal, x, yCeil - 0.06, z);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.58), on ? this.mats.lampOn : this.mats.lampOff);
    bulb.position.set(x, yCeil - 0.12, z);
    dynGrp.add(bulb);
    if (!plot.lampMeshes[roomKey]) plot.lampMeshes[roomKey] = [];
    plot.lampMeshes[roomKey].push({ bulb, x, y: yCeil - 0.4, z, yFloor });

    // Wall light switch plate
    this._addBox(dynGrp, 0.10, 0.22, 0.14, this.mats.windowFrame, swX, yFloor + 1.25, swZ);
    const swW = this._plotLocalToWorld(plot, swX, yFloor + 1.25, swZ);
    plot.interactables.push({
      type: "light_switch", plot, roomKey, roomName, x: swW.x, y: swW.y, z: swW.z, radius: 2.3,
      getLabel: () => `💡 [F] ${plot.lightsOn[roomKey] !== false ? "Turn OFF" : "Turn ON"} ${roomName} Lights`
    });
  },

  _addBed(plot, intGrp, x, yFloor, z, ry, bedName, blanketMat) {
    const g = new THREE.Group();
    g.position.set(x, yFloor, z);
    g.rotation.y = ry;
    // Frame + headboard + mattress + blanket + 2 pillows + nightstand
    this._addBox(g, 1.85, 0.38, 2.25, this.mats.bedFrame, 0, 0.19, 0);
    this._addBox(g, 1.92, 1.05, 0.14, this.mats.bedFrame, 0, 0.52, -1.08);
    this._addBox(g, 1.72, 0.24, 2.10, this.mats.bedSheet, 0, 0.48, 0.02);
    this._addBox(g, 1.75, 0.26, 1.38, blanketMat || this.mats.bedBlanketA, 0, 0.49, 0.36);
    this._addBox(g, 0.68, 0.14, 0.42, this.mats.bedSheet, -0.44, 0.66, -0.74);
    this._addBox(g, 0.68, 0.14, 0.42, this.mats.bedSheet, 0.44, 0.66, -0.74);
    // Nightstand + table lamp
    this._addBox(g, 0.56, 0.56, 0.52, this.mats.bedFrame, 1.32, 0.28, -0.82);
    this._addBox(g, 0.26, 0.26, 0.26, this.mats.lampOn, 1.32, 0.72, -0.82);
    // Cozy Master Bedroom Wardrobe ([F] Change Outfit / Character Customizer!)
    if (bedName && bedName.toLowerCase().includes("master")) {
      this._addBox(g, 1.15, 2.05, 0.58, this.mats.cedarSiding, -1.65, 1.02, -0.82);
      this._addBox(g, 0.06, 0.42, 0.06, this.mats.brass, -1.52, 1.10, -0.50);
      this._addBox(g, 0.06, 0.42, 0.06, this.mats.brass, -1.78, 1.10, -0.50);
      const wx = x + Math.cos(ry) * (-1.65) + Math.sin(ry) * (-0.82);
      const wz = z - Math.sin(ry) * (-1.65) + Math.cos(ry) * (-0.82);
      const wrW = this._plotLocalToWorld(plot, wx, yFloor + 1.0, wz);
      plot.interactables.push({
        type: "wardrobe", plot, x: wrW.x, y: wrW.y, z: wrW.z, radius: 2.3,
        getLabel: () => `👔 [F] Open Bedroom Wardrobe (Change Outfit & Colors)`
      });
    }
    intGrp.add(g);

    const wP = this._plotLocalToWorld(plot, x, yFloor + 0.65, z);
    plot.interactables.push({
      type: "bed", plot, bedName, x: wP.x, y: wP.y, z: wP.z, yaw: plot.rotY + ry, radius: 2.6,
      getLabel: () => `🛏️ [F] Sleep / Rest in ${bedName} (Full HP + Well-Rested Buff)`
    });
  },

  _addFloorLamp(parent, x, yFloor, z) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.55, 6), this.mats.darkMetal);
    pole.position.set(x, yFloor + 0.78, z);
    parent.add(pole);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.06, 10), this.mats.darkMetal);
    base.position.set(x, yFloor + 0.03, z);
    parent.add(base);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.34, 10), this.mats.ledWarm);
    shade.position.set(x, yFloor + 1.62, z);
    parent.add(shade);
  },

  _addWallArt(parent, x, y, z, ry, w = 1.25, h = 0.85, artMat = null) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    this._addBox(g, w + 0.10, h + 0.10, 0.06, this.mats.darkMetal, 0, 0, 0);
    this._addBox(g, w, h, 0.08, artMat || this.mats.artA, 0, 0, 0.01);
    parent.add(g);
  },

  _addPoster(parent, x, y, z, ry, posterIdx = 0, w = 0.88, h = 1.32) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    this._addBox(g, w + 0.12, h + 0.12, 0.04, this.mats.darkMetal, 0, 0, 0);
    this._addBox(g, w + 0.05, h + 0.05, 0.048, this.mats.windowFrame, 0, 0, 0.005);
    const pMat = (this.posterMats && this.posterMats.length)
      ? this.posterMats[((posterIdx | 0) % this.posterMats.length + this.posterMats.length) % this.posterMats.length]
      : this.mats.artA;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), pMat);
    plane.position.set(0, 0, 0.032);
    g.add(plane);
    parent.add(g);
  },

  _addCouch(plot, intGrp, x, yFloor, z, ry, label = "Sofa", isModern = false) {
    const g = new THREE.Group();
    g.position.set(x, yFloor, z);
    g.rotation.y = ry;
    const fab = isModern ? this.mats.sofaCream : this.mats.sofaFabric;
    this._addBox(g, 2.55, 0.42, 0.94, fab, 0, 0.24, 0);
    this._addBox(g, 2.55, 0.62, 0.22, fab, 0, 0.68, -0.36);
    this._addBox(g, 0.22, 0.52, 0.94, fab, -1.18, 0.46, 0);
    this._addBox(g, 0.22, 0.52, 0.94, fab, 1.18, 0.46, 0);
    // Cozy accent throw pillows
    this._addBox(g, 0.38, 0.36, 0.14, this.mats.pillowGold, -0.78, 0.62, -0.18, 0.18);
    this._addBox(g, 0.38, 0.36, 0.14, this.mats.pillowSage, 0.78, 0.62, -0.18, -0.18);
    // Warm wooden coffee table in front of sofa
    this._addBox(g, 1.35, 0.08, 0.72, isModern ? this.mats.counter : this.mats.bedFrame, 0, 0.42, 1.18);
    for (const lx of [-0.56, 0.56]) {
      for (const lz of [0.92, 1.44]) {
        this._addBox(g, 0.06, 0.40, 0.06, this.mats.darkMetal, lx, 0.20, lz);
      }
    }
    intGrp.add(g);

    const wP = this._plotLocalToWorld(plot, x, yFloor + 0.48, z);
    plot.interactables.push({
      type: "seat", plot, label, x: wP.x, y: wP.y, z: wP.z, yaw: plot.rotY + ry, radius: 2.4,
      getLabel: () => `🛋️ [F] Sit on ${label}`
    });
  },

  _addKitchenSet(plot, intGrp, x, yFloor, z, ry, label = "Kitchen Stove", isModern = false) {
    const g = new THREE.Group();
    g.position.set(x, yFloor, z);
    g.rotation.y = ry;
    const cabMat = isModern ? this.mats.cabinetModern : this.mats.cabinet;
    // Lower cabinets + quartz countertop + warm under-cabinet LED strip
    this._addBox(g, 3.6, 0.88, 0.78, cabMat, 0, 0.44, 0);
    this._addBox(g, 3.68, 0.08, 0.84, this.mats.counter, 0, 0.90, 0);
    this._addBox(g, 2.7, 0.04, 0.06, this.mats.ledWarm, 0.1, 1.72, -0.26);
    // Induction / gas stove burners + stainless cooking pot + range hood!
    this._addBox(g, 0.92, 0.06, 0.68, this.mats.darkMetal, -0.6, 0.96, 0);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.22, 10), this.mats.chrome);
    pot.position.set(-0.6, 1.09, 0);
    g.add(pot);
    this._addBox(g, 0.92, 0.22, 0.54, this.mats.chrome, -0.6, 2.02, -0.10);
    this._addBox(g, 0.34, 0.80, 0.34, this.mats.chrome, -0.6, 2.52, -0.18);
    // Sink basin + faucet
    this._addBox(g, 0.74, 0.05, 0.52, this.mats.chrome, 0.78, 0.95, 0);
    // Upper wall cabinets
    this._addBox(g, 2.1, 0.78, 0.42, cabMat, 0.65, 2.15, -0.18);
    // Stainless / matte smart fridge beside counter
    this._addBox(g, 0.88, 2.10, 0.84, isModern ? this.mats.chrome : this.mats.windowFrame, -2.35, 1.05, 0);
    this._addBox(g, 0.06, 0.60, 0.06, this.mats.darkMetal, -2.02, 1.38, 0.45);
    if (isModern) {
      // Sleek modern kitchen island + 2 barstools!
      this._addBox(g, 2.5, 0.90, 0.92, cabMat, 0.1, 0.45, 1.85);
      this._addBox(g, 2.66, 0.08, 1.06, this.mats.counter, 0.1, 0.93, 1.85);
      this._addBox(g, 2.4, 0.05, 0.06, this.mats.ledWarm, 0.1, 0.86, 2.34);
      for (const sx of [-0.55, 0.75]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.62, 6), this.mats.darkMetal);
        leg.position.set(sx, 0.31, 2.55);
        g.add(leg);
        this._addBox(g, 0.40, 0.08, 0.40, this.mats.cedarSiding, sx, 0.65, 2.55);
      }
    }
    intGrp.add(g);

    const wP = this._plotLocalToWorld(plot, x - 0.5, yFloor + 1.0, z);
    plot.interactables.push({
      type: "stove", plot, label, x: wP.x, y: wP.y, z: wP.z, radius: 2.8,
      getLabel: () => `🍳 [F] Cook Meals at ${label} (Store in [E] Inventory!)`
    });
  },

  _addWallMirror(parent, x, y, z, ry, w = 0.95, h = 1.35) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    this._addBox(g, w + 0.12, h + 0.12, 0.05, this.mats.goldTrim, 0, 0, 0);
    this._addBox(g, w, h, 0.07, this.mats.mirrorGlass, 0, 0, 0.01);
    parent.add(g);
  },

  _addTvStand(plot, intGrp, dynGrp, x, yFloor, z, ry) {
    const g = new THREE.Group();
    g.position.set(x, yFloor, z);
    g.rotation.y = ry;
    this._addBox(g, 2.25, 0.48, 0.54, this.mats.cedarSiding, 0, 0.24, 0);
    this._addBox(g, 1.82, 1.06, 0.08, this.mats.darkMetal, 0, 1.05, 0);
    this._addBox(g, 1.70, 0.05, 0.06, this.mats.ledWarm, 0, 0.52, 0.24);
    // Home Hi-Fi Radio Stereo Console right beside the TV!
    this._addBox(g, 0.58, 0.34, 0.38, this.mats.darkMetal, 1.48, 0.17, 0);
    this._addBox(g, 0.46, 0.08, 0.40, this.mats.ledCyan, 1.48, 0.26, 0.01);
    intGrp.add(g);

    const ch = plot.tvChannel || 0;
    const scrMat = (this.tvChannelMats && this.tvChannelMats[ch]) || this.mats.tvOff;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 0.94), scrMat);
    scr.position.set(x + Math.sin(ry) * 0.055, yFloor + 1.05, z + Math.cos(ry) * 0.055);
    scr.rotation.y = ry;
    dynGrp.add(scr);
    plot.tvScreenMesh = scr;

    const wP = this._plotLocalToWorld(plot, x, yFloor + 0.9, z);
    plot.interactables.push({
      type: "tv", plot, x: wP.x, y: wP.y, z: wP.z, radius: 2.5,
      getLabel: () => {
        const cur = plot.tvChannel || 0;
        const nm = (this.tvChannelNames && this.tvChannelNames[cur]) || "OFF";
        return `📺 [F] TV Channel (${nm}) — Click to Switch`;
      }
    });

    // Per-Home Radio Stereo ([F] Cycle 6 In-Game Radio Stations — heard inside your house!)
    const sx = x + Math.cos(ry) * 1.48, sz = z - Math.sin(ry) * 1.48;
    const sW = this._plotLocalToWorld(plot, sx, yFloor + 0.6, sz);
    plot.interactables.push({
      type: "home_radio", plot, x: sW.x, y: sW.y, z: sW.z, radius: 2.5,
      getLabel: () => {
        const rNames = KK.RADIO_STATION_NAMES || ["OFF", "Daybreak - White Bat Audio", "Icon - White Bat Audio", "Scorched Earth - White Bat Audio", "Second Chance - White Bat Audio", "Sleepless - White Bat Audio", "Solara - White Bat Audio"];
        return `📻 [F] Home Radio: ${rNames[plot.radioStation || 0]} (Plays inside house premises)`;
      }
    });
  },

  _addBackyardBbq(plot, extGrp, x, yFloor, z) {
    this._addBox(extGrp, 1.35, 0.94, 0.74, this.mats.darkMetal, x, yFloor + 0.47, z);
    this._addBox(extGrp, 1.12, 0.08, 0.56, this.mats.fireGlow, x, yFloor + 0.96, z);
    // Warm cedar picnic table nearby
    this._addBox(extGrp, 2.2, 0.12, 1.1, this.mats.cedarSiding, x + 2.6, yFloor + 0.76, z);
    this._addBox(extGrp, 2.2, 0.10, 0.36, this.mats.cedarSiding, x + 2.6, yFloor + 0.42, z - 0.85);
    this._addBox(extGrp, 2.2, 0.10, 0.36, this.mats.cedarSiding, x + 2.6, yFloor + 0.42, z + 0.85);

    const wP = this._plotLocalToWorld(plot, x, yFloor + 0.9, z);
    plot.interactables.push({
      type: "stove", plot, label: "Backyard BBQ Grill", x: wP.x, y: wP.y, z: wP.z, radius: 2.8,
      getLabel: () => `🔥 [F] Grill Shashlik & Meals at Backyard BBQ (Store in [E] Inventory!)`
    });
    const bP = this._plotLocalToWorld(plot, x + 2.6, yFloor + 0.48, z + 0.85);
    plot.interactables.push({
      type: "seat", plot, label: "Picnic Bench", x: bP.x, y: bP.y, z: bP.z, yaw: plot.rotY + Math.PI, radius: 2.3,
      getLabel: () => `🪑 [F] Sit at Backyard Picnic Bench`
    });
  },

  _addBackyardPool(plot, extGrp, x, z, w, d, withDivingBoard = false) {
    // Raised travertine stone pool deck + 4-sided beveled coping border + glowing cyan underwater rim
    this._addBox(extGrp, w + 4.4, 0.24, d + 4.4, this.mats.paverWarm, x, 0.12, z);
    const rimH = 0.22, rimT = 0.42;
    this._addBox(extGrp, w + rimT * 2, rimH, rimT, this.mats.marbleWhite, x, 0.28, z - d * 0.5 - rimT * 0.5);
    this._addBox(extGrp, w + rimT * 2, rimH, rimT, this.mats.marbleWhite, x, 0.28, z + d * 0.5 + rimT * 0.5);
    this._addBox(extGrp, rimT, rimH, d, this.mats.marbleWhite, x - w * 0.5 - rimT * 0.5, 0.28, z);
    this._addBox(extGrp, rimT, rimH, d, this.mats.marbleWhite, x + w * 0.5 + rimT * 0.5, 0.28, z);
    this._addBox(extGrp, w + 0.18, 0.06, d + 0.18, this.mats.ledCyan, x, 0.25, z);
    this._addBox(extGrp, w, 0.16, d, this.mats.poolTile, x, 0.08, z);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, d - 0.1), this.mats.poolWater);
    water.rotation.x = -Math.PI * 0.5;
    water.position.set(x, 0.30, z);
    extGrp.add(water);

    // Chrome Pool Ladder with twin curved handrails + steps
    const ladX = x - w * 0.36, ladZ = z + d * 0.5 - 0.08;
    for (const ox of [-0.28, 0.28]) {
      this._addBox(extGrp, 0.06, 0.85, 0.06, this.mats.chrome, ladX + ox, 0.62, ladZ + 0.22);
      this._addBox(extGrp, 0.06, 0.06, 0.48, this.mats.chrome, ladX + ox, 1.02, ladZ);
      this._addBox(extGrp, 0.06, 0.72, 0.06, this.mats.chrome, ladX + ox, 0.66, ladZ - 0.22);
    }

    // Floating Inflatable Pool Donut & Colorful Beach Ball on the turquoise surface!
    const floatRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.20, 8, 16), this.mats.blossomPink);
    floatRing.rotation.x = Math.PI * 0.5;
    floatRing.position.set(x - w * 0.16, 0.38, z - d * 0.10);
    extGrp.add(floatRing);
    const beachBall = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), this.mats.flowerGold);
    beachBall.position.set(x + w * 0.22, 0.44, z + d * 0.12);
    extGrp.add(beachBall);

    // Stone Waterfall Feature Wall (North edge) + Diving Board (South edge)
    if (withDivingBoard) {
      this._addBox(extGrp, 0.65, 0.10, 2.1, this.mats.windowFrame, x, 0.64, z + d * 0.5 + 0.35);
      this._addBox(extGrp, 0.50, 0.44, 0.50, this.mats.chrome, x, 0.38, z + d * 0.5 + 1.0);
      // Luxury Stone Waterfall Spillway Wall on back edge!
      this._addBox(extGrp, 3.2, 1.45, 0.45, this.mats.stoneWall, x, 0.92, z - d * 0.5 - 0.55);
      this._addBox(extGrp, 2.4, 0.12, 0.55, this.mats.chrome, x, 1.42, z - d * 0.5 - 0.32);
      this._addBox(extGrp, 2.2, 1.15, 0.08, this.mats.poolWater, x, 0.86, z - d * 0.5 - 0.06);
      this._addBox(extGrp, 2.4, 0.06, 0.08, this.mats.ledCyan, x, 1.48, z - d * 0.5 - 0.10);
    }

    // Modern Cedar Pergola + Cozy Sunken Fire-Pit Lounge beside the pool!
    const fpX = x + w * 0.5 + 3.8, fpZ = z;
    this._addBox(extGrp, 4.2, 0.22, 4.2, this.mats.paverWarm, fpX, 0.11, fpZ);
    const pit = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.82, 0.42, 12), this.mats.stoneWall);
    pit.position.set(fpX, 0.42, fpZ);
    extGrp.add(pit);
    const ember = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.12, 10), this.mats.fireGlow);
    ember.position.set(fpX, 0.62, fpZ);
    extGrp.add(ember);
    for (const px of [-1.9, 1.9]) {
      for (const pz of [-1.9, 1.9]) {
        this._addBox(extGrp, 0.16, 2.9, 0.16, this.mats.darkMetal, fpX + px, 1.65, fpZ + pz);
      }
    }
    for (let sl = -1.6; sl <= 1.6; sl += 0.45) {
      this._addBox(extGrp, 3.9, 0.08, 0.14, this.mats.cedarSiding, fpX, 3.12, fpZ + sl);
    }

    // 2 Poolside Loungers (sittable!) + Resort Sun Umbrella + Potted Greenery
    for (const sx of [-w * 0.35, w * 0.35]) {
      const lx = x + sx, lz = z - d * 0.5 - 1.55;
      this._addBox(extGrp, 0.86, 0.28, 2.0, this.mats.cedarSiding, lx, 0.32, lz);
      this._addBox(extGrp, 0.80, 0.12, 1.9, this.mats.sofaCream, lx, 0.48, lz);
      const lW = this._plotLocalToWorld(plot, lx, 0.55, lz);
      plot.interactables.push({
        type: "seat", plot, label: "Pool Lounger", x: lW.x, y: lW.y, z: lW.z, yaw: plot.rotY, radius: 2.2,
        getLabel: () => `🏖️ [F] Relax on Pool Lounger`
      });
    }
    // Resort Sun Umbrella between loungers!
    const umX = x, umZ = z - d * 0.5 - 1.55;
    const umPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.35, 6), this.mats.chrome);
    umPole.position.set(umX, 1.35, umZ);
    extGrp.add(umPole);
    const umTop = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.55, 8), this.mats.ledCyan);
    umTop.position.set(umX, 2.55, umZ);
    extGrp.add(umTop);

    this._addPottedPlant(extGrp, x - w * 0.5 - 1.4, 0.24, z - d * 0.5 - 1.2, 1.25, this.mats.windowFrame);
    this._addPottedPlant(extGrp, x - w * 0.5 - 1.4, 0.24, z + d * 0.5 + 1.2, 1.25, this.mats.windowFrame);

    plot.poolBox = { minX: x - w * 0.5, maxX: x + w * 0.5, minZ: z - d * 0.5, maxZ: z + d * 0.5, waterY: this.baseH + 0.30 };
  },

  // Floor-to-ceiling architectural panoramic curtain-wall glass with crisp mullions!
  _addPanoramicGlassWall(extGrp, x0, z0, x1, z1, yBase, wallH, frameMat = null, addCollider = null) {
    const dx = x1 - x0, dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const fm = frameMat || this.mats.darkMetal;
    const holder = new THREE.Group();
    holder.position.set(mx, yBase, mz);
    holder.rotation.y = ang;
    // Bottom & top architectural transoms + full glass sheet + evenly spaced vertical mullions
    this._addBox(holder, 0.22, 0.22, len, fm, 0, 0.11, 0);
    this._addBox(holder, 0.22, 0.18, len, fm, 0, wallH - 0.09, 0);
    this._addBox(holder, 0.04, wallH - 0.36, len - 0.08, this.mats.glass, 0, wallH * 0.5 + 0.02, 0);
    const bays = Math.max(2, Math.round(len / 2.2));
    for (let i = 0; i <= bays; i++) {
      const bz = -len * 0.5 + (i / bays) * len;
      this._addBox(holder, 0.14, wallH, 0.10, fm, 0, wallH * 0.5, bz);
    }
    extGrp.add(holder);
    if (addCollider) addCollider(x0, z0, x1, z1, yBase, yBase + wallH);
  },

  // Collidable Cantilevered Balcony / Sky-Terrace with solid safety railings so players NEVER fall off!
  // openSide: "north" (-Z) | "south" (+Z) | "west" (-X) | "east" (+X) | "none" (all 4 rails)
  _addBalcony(plot, extGrp, x, z, w, d, yFloor, isModern = true, addCollider = null, openSide = "north", ledMat = null) {
    const hw = w * 0.5, hd = d * 0.5;
    // Slab + glowing architectural underside accent strip
    this._addBox(extGrp, w + 0.12, 0.22, d + 0.12, isModern ? this.mats.darkMetal : this.mats.cedarSiding, x, yFloor - 0.11, z);
    this._addBox(extGrp, w, 0.06, d, isModern ? this.mats.paverWarm : this.mats.woodFloor, x, yFloor + 0.02, z);
    if (isModern) {
      this._addBox(extGrp, w + 0.16, 0.05, d + 0.16, ledMat || this.mats.ledCyan, x, yFloor - 0.22, z);
    }
    // Walkable balcony floor zone
    plot.floorZones.push({ kind: "flat", minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd, y: yFloor + 0.05 });

    const railH = 1.05;
    const railMat = isModern ? this.mats.glass : this.mats.cedarSiding;
    const capMat = isModern ? this.mats.chrome : this.mats.windowFrame;
    const addRail = (rx0, rz0, rx1, rz1) => {
      const rdx = rx1 - rx0, rdz = rz1 - rz0;
      const rLen = Math.hypot(rdx, rdz);
      const rAng = Math.atan2(rdx, rdz);
      const rmx = (rx0 + rx1) * 0.5, rmz = (rz0 + rz1) * 0.5;
      const rh = new THREE.Group();
      rh.position.set(rmx, yFloor, rmz);
      rh.rotation.y = rAng;
      this._addBox(rh, 0.06, railH - 0.10, rLen, railMat, 0, (railH - 0.10) * 0.5 + 0.04, 0);
      this._addBox(rh, 0.10, 0.07, rLen + 0.08, capMat, 0, railH, 0);
      const posts = Math.max(2, Math.round(rLen / 2.0));
      for (let i = 0; i <= posts; i++) {
        this._addBox(rh, 0.08, railH, 0.08, capMat, 0, railH * 0.5, -rLen * 0.5 + (i / posts) * rLen);
      }
      extGrp.add(rh);
      if (addCollider) addCollider(rx0, rz0, rx1, rz1, yFloor, yFloor + railH + 0.45);
    };

    if (openSide !== "north") addRail(x - hw, z - hd, x + hw, z - hd);
    if (openSide !== "south") addRail(x - hw, z + hd, x + hw, z + hd);
    if (openSide !== "west")  addRail(x - hw, z - hd, x - hw, z + hd);
    if (openSide !== "east")  addRail(x + hw, z - hd, x + hw, z + hd);
  },

  // Architectural Floating-Tread Staircase with TRUE sloped diagonal stringer, angled handrail & stairwell safety rail!
  _addStaircase(plot, extGrp, x, y0, y1, zStart, zEnd, stairW = 1.65, isModern = false, addCollider = null) {
    const steps = 12;
    const totalDz = zEnd - zStart;
    const totalDy = y1 - y0;
    const dz = totalDz / steps;
    const dy = totalDy / steps;
    const slopeLen = Math.hypot(totalDz, totalDy);
    const pitch = Math.atan2(totalDy, totalDz); // exact incline angle!
    const treadMat = isModern ? this.mats.cedarSiding : this.mats.bedFrame;
    const stringerMat = isModern ? this.mats.darkMetal : this.mats.bedFrame;

    // 1. Crisp individual floating treads (0.09m thick) — clean architectural silhouette, no clunky solid wedges!
    for (let s = 0; s < steps; s++) {
      const ty = y0 + dy * (s + 0.85);
      const tz = zStart + dz * (s + 0.5);
      this._addBox(extGrp, stairW, 0.09, Math.abs(dz) + 0.06, treadMat, x, ty, tz);
    }

    // 2. Twin true sloped diagonal steel/timber stringer beams underneath the treads!
    for (const sx of [-stairW * 0.36, stairW * 0.36]) {
      const str = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.18, slopeLen), stringerMat);
      str.position.set(x + sx, (y0 + y1) * 0.5 - 0.12, (zStart + zEnd) * 0.5);
      str.rotation.x = -pitch;
      extGrp.add(str);
    }

    // 3. True angled handrail + vertical balusters along the open (+X) side of the staircase!
    const railX = x + stairW * 0.5;
    const handRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, slopeLen + 0.15), isModern ? this.mats.chrome : this.mats.windowFrame);
    handRail.position.set(railX, (y0 + y1) * 0.5 + 0.96, (zStart + zEnd) * 0.5);
    handRail.rotation.x = -pitch;
    extGrp.add(handRail);
    // Mid-rail / slim balusters every 2 steps
    for (let s = 0; s <= steps; s += 2) {
      const f = s / steps;
      const by = y0 + totalDy * f;
      const bz = zStart + totalDz * f;
      this._addBox(extGrp, 0.05, 0.96, 0.05, isModern ? this.mats.chrome : this.mats.baseboard, railX, by + 0.48, bz);
    }

    // 4. Solid side-guard collider along the open stair rail so player stays cleanly on the steps!
    if (addCollider) {
      addCollider(railX, zStart, railX, zEnd, y0, y1 + 1.1);
    }

    plot.floorZones.push({
      kind: "stair",
      minX: x - stairW * 0.55, maxX: x + stairW * 0.55,
      minZ: Math.min(zStart, zEnd) - 0.35, maxZ: Math.max(zStart, zEnd) + 0.35,
      zStart, zEnd, y0, y1
    });
  }
});
