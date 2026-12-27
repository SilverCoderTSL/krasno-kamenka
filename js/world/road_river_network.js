// Auto-modularized from js/world.js
window.KK = window.KK || {};

Object.assign(KK.World.prototype, {
  _initMegaBridge() {
    if (!KK.ISLANDS || KK.ISLANDS.length < 3) return;
    const isl0 = KK.ISLANDS.find((x) => x.id === 0);
    const isl2 = KK.ISLANDS.find((x) => x.id === 2);
    if (!isl0 || !isl2) return;

    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const cfg = KK.MEGA_BRIDGE || {};
    const halfWidth = cfg.halfWidth || 16.0;
    const approachLen = cfg.approachLen || 260.0;
    const deckY = seaL + (cfg.deckElevationAboveSea || 16.0);

    // Ray from Mainland (id:0) straight to Zolotoy Savanna (id:2)
    const rayDx = isl2.cx - isl0.cx;
    const rayDz = isl2.cz - isl0.cz;
    const rayLen = Math.hypot(rayDx, rayDz) || 1;
    const dirX = rayDx / rayLen;
    const dirZ = rayDz / rayLen;
    // Right vector matching Three.js rotation.y = atan2(dirX, dirZ): local +X = (dirZ, -dirX), local +Z = (dirX, dirZ)
    const rightX = dirZ;
    const rightZ = -dirX;
    const yaw = Math.atan2(dirX, dirZ);

    // 1. Auto-find exact Mainland SW OUTER shoreline by scanning INWARD from the ocean (never trapped by coastal coves!)
    let shore0R = 45000;
    for (let r = 58000; r >= 22000; r -= 80) {
      const h = this._computeNaturalGroundHeight(isl0.cx + dirX * r, isl0.cz + dirZ * r);
      if (h > seaL + 2.5) {
        let lo = r, hi = Math.min(58000, r + 80);
        for (let it = 0; it < 7; it++) {
          const mid = (lo + hi) * 0.5;
          if (this._computeNaturalGroundHeight(isl0.cx + dirX * mid, isl0.cz + dirZ * mid) > seaL + 2.5) lo = mid;
          else hi = mid;
        }
        shore0R = lo;
        break;
      }
    }

    // 2. Auto-find exact Zolotoy Savanna NE OUTER shoreline scanning INWARD from the ocean!
    let shore2R = 14000;
    for (let r = 24000; r >= 4500; r -= 80) {
      const h = this._computeNaturalGroundHeight(isl2.cx - dirX * r, isl2.cz - dirZ * r);
      if (h > seaL + 2.5) {
        let lo = r, hi = Math.min(24000, r + 80);
        for (let it = 0; it < 7; it++) {
          const mid = (lo + hi) * 0.5;
          if (this._computeNaturalGroundHeight(isl2.cx - dirX * mid, isl2.cz - dirZ * mid) > seaL + 2.5) lo = mid;
          else hi = mid;
        }
        shore2R = lo;
        break;
      }
    }

    // Anchor both bridgeheads ~225m inland from shoreline so 260m approach causeways climb cleanly over dry coast to seaL+16m!
    const startR = Math.max(20000, shore0R - 225);
    const endR   = Math.max(4000, shore2R - 225);
    const startX = Math.round(isl0.cx + dirX * startR);
    const startZ = Math.round(isl0.cz + dirZ * startR);
    const endX   = Math.round(isl2.cx - dirX * endR);
    const endZ   = Math.round(isl2.cz - dirZ * endR);
    const totalLen = Math.hypot(endX - startX, endZ - startZ);
    const midX = (startX + endX) * 0.5;
    const midZ = (startZ + endZ) * 0.5;

    const startGroundY = Math.max(seaL + 3.0, this._computeNaturalGroundHeight(startX, startZ));
    const endGroundY   = Math.max(seaL + 3.0, this._computeNaturalGroundHeight(endX, endZ));

    const pad = halfWidth + 90.0;
    const minX = Math.min(startX, endX) - pad;
    const maxX = Math.max(startX, endX) + pad;
    const minZ = Math.min(startZ, endZ) - pad;
    const maxZ = Math.max(startZ, endZ) + pad;

    this.megaBridge = {
      id: cfg.id || "savanna_mega_bridge",
      name: cfg.name || "Krasno-Zolotoy 6-Lane Ocean Mega-Bridge",
      startX, startZ, endX, endZ, midX, midZ,
      totalLen, dirX, dirZ, rightX, rightZ, yaw,
      halfWidth, width: halfWidth * 2,
      deckY, approachLen,
      startGroundY, endGroundY,
      pylonSpacing: cfg.pylonSpacing || 600.0,
      segLength: cfg.segLength || 120.0,
      minX, maxX, minZ, maxZ
    };

    // Keep KK.MEGA_BRIDGE synced with exact auto-snapped coordinates for map_ui.js, start_menu.js & main.js!
    if (KK.MEGA_BRIDGE) {
      Object.assign(KK.MEGA_BRIDGE, {
        startX, startZ, endX, endZ, midX, midZ,
        totalLen, dirX, dirZ, rightX, rightZ, yaw,
        deckY, halfWidth, approachLen, startGroundY, endGroundY
      });
    }
  },

  _megaBridgeDeckYAt(alongDist) {
    const mb = this.megaBridge;
    if (!mb) return -16.0;
    if (alongDist <= 0) return mb.startGroundY;
    if (alongDist >= mb.totalLen) return mb.endGroundY;
    if (alongDist < mb.approachLen) {
      const u = alongDist / mb.approachLen;
      const s = u * u * (3 - 2 * u);
      return mb.startGroundY * (1 - s) + mb.deckY * s;
    }
    if (alongDist > mb.totalLen - mb.approachLen) {
      const u = (mb.totalLen - alongDist) / mb.approachLen;
      const s = u * u * (3 - 2 * u);
      return mb.endGroundY * (1 - s) + mb.deckY * s;
    }
    return mb.deckY;
  },

  getMegaBridgeInfo(gx, gz) {
    const mb = this.megaBridge;
    if (!mb) return null;
    if (gx < mb.minX || gx > mb.maxX || gz < mb.minZ || gz > mb.maxZ) return null;

    const dx = gx - mb.startX, dz = gz - mb.startZ;
    const alongDist = dx * mb.dirX + dz * mb.dirZ;
    if (alongDist < -85.0 || alongDist > mb.totalLen + 85.0) return null;

    const latOffset = dx * mb.rightX + dz * mb.rightZ;
    const absLat = Math.abs(latOffset);
    if (absLat > mb.halfWidth + 36.0) return null;

    const onDeck = (alongDist >= -2.5 && alongDist <= mb.totalLen + 2.5 && absLat <= mb.halfWidth + 0.35);
    const onApproach = onDeck && (alongDist < mb.approachLen || alongDist > mb.totalLen - mb.approachLen);
    const deckY = this._megaBridgeDeckYAt(alongDist);

    // Smooth wide coastal embankment blend at both bridgehead ground joins (-85..+36 and totalLen-36..totalLen+85)
    let embankmentBlend = 0;
    let embankmentY = mb.startGroundY;
    if (alongDist < 36.0) {
      embankmentY = mb.startGroundY;
      const uA = alongDist >= -12.0 ? Math.max(0, 1.0 - Math.max(0, alongDist) / 36.0) : Math.max(0, 1.0 - (-12.0 - alongDist) / 73.0);
      const uL = absLat <= mb.halfWidth + 3.0 ? 1.0 : Math.max(0, 1.0 - (absLat - (mb.halfWidth + 3.0)) / 32.0);
      const sA = uA * uA * (3 - 2 * uA), sL = uL * uL * (3 - 2 * uL);
      embankmentBlend = sA * sL;
    } else if (alongDist > mb.totalLen - 36.0) {
      embankmentY = mb.endGroundY;
      const dEnd = mb.totalLen - alongDist;
      const uA = dEnd >= -12.0 ? Math.max(0, 1.0 - Math.max(0, dEnd) / 36.0) : Math.max(0, 1.0 - (-12.0 - dEnd) / 73.0);
      const uL = absLat <= mb.halfWidth + 3.0 ? 1.0 : Math.max(0, 1.0 - (absLat - (mb.halfWidth + 3.0)) / 32.0);
      const sA = uA * uA * (3 - 2 * uA), sL = uL * uL * (3 - 2 * uL);
      embankmentBlend = sA * sL;
    }

    const isDash = (Math.floor(Math.max(0, alongDist) / 12.0) % 2) === 0;
    const isLine = onDeck && (
      Math.abs(absLat - 15.0) < 0.28 ||
      Math.abs(absLat - 1.15) < 0.26 ||
      (isDash && (Math.abs(absLat - 5.35) < 0.24 || Math.abs(absLat - 10.55) < 0.24))
    );

    return {
      onDeck, onApproach, deckY, alongDist,
      totalLen: mb.totalLen,
      latOffset, halfWidth: mb.halfWidth,
      dirX: mb.dirX, dirZ: mb.dirZ,
      rightX: mb.rightX, rightZ: mb.rightZ,
      startX: mb.startX, startZ: mb.startZ,
      endX: mb.endX, endZ: mb.endZ,
      midX: mb.midX, midZ: mb.midZ,
      yaw: mb.yaw,
      embankmentBlend, embankmentY, isLine
    };
  },

  _initMegaBridgeStreamPool() {
    if (!this.megaBridge) return;
    const mb = this.megaBridge;
    const segL = mb.segLength || 120.0;
    const hw = mb.halfWidth || 16.0;

    const grp = new THREE.Group();
    grp.visible = false;
    this.rootGroup.add(grp);
    this.megaBridgeGroup = grp;

    // Shared materials & geometries across all pooled segments (near-zero GPU memory & draw overhead!)
    const matAsphalt = new THREE.MeshStandardMaterial({ color: 0x242830, roughness: 0.84, metalness: 0.08 });
    const matGirder  = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.65, metalness: 0.35 });
    const matConc    = new THREE.MeshStandardMaterial({ color: 0xadb5bd, roughness: 0.78 });
    const matPylon   = new THREE.MeshStandardMaterial({ color: 0xd8e0e8, roughness: 0.48, metalness: 0.22 });
    const matSteel   = new THREE.MeshStandardMaterial({ color: 0x7a8896, roughness: 0.42, metalness: 0.68 });
    const matWhiteL  = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
    const matYellowL = new THREE.MeshBasicMaterial({ color: 0xffc83d });
    const matCyanG   = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const matAmberG  = new THREE.MeshBasicMaterial({ color: 0xffd073 });
    const matRedNav  = new THREE.MeshBasicMaterial({ color: 0xff2a3c });
    const matCable   = new THREE.MeshStandardMaterial({ color: 0xc2d0dc, roughness: 0.35, metalness: 0.72 });

    const geoDeck   = new THREE.BoxGeometry(hw * 2, 1.5, segL + 0.5);
    const geoUnder  = new THREE.BoxGeometry(hw * 1.72, 2.2, segL + 0.4);
    const geoMedian = new THREE.BoxGeometry(0.85, 0.46, segL + 0.3);
    const geoRail   = new THREE.BoxGeometry(0.55, 1.15, segL + 0.3);
    const geoSolidL = new THREE.BoxGeometry(0.24, 0.04, segL + 0.2);
    const geoDashL  = new THREE.BoxGeometry(0.22, 0.04, 8.0);
    const geoArchP  = new THREE.BoxGeometry(0.45, 9.5, 0.55);
    const geoArchT  = new THREE.BoxGeometry(hw * 2 + 1.2, 0.55, 0.65);
    const geoCyanS  = new THREE.BoxGeometry(hw * 2 + 0.4, 0.20, 0.72);
    const geoLampB  = new THREE.BoxGeometry(2.6, 0.22, 0.55);
    const geoPier   = new THREE.CylinderGeometry(2.0, 2.6, 56, 8);

    const segCount = 42; // 42 * 120m = 5.04 km visible corridor around the player!
    this._mbSegPool = [];
    for (let i = 0; i < segCount; i++) {
      const sg = new THREE.Group();
      sg.rotation.order = "YXZ";
      sg.visible = false;

      const deck = new THREE.Mesh(geoDeck, matAsphalt);
      deck.position.set(0, -0.75, 0);
      deck.receiveShadow = true;
      sg.add(deck);

      const girder = new THREE.Mesh(geoUnder, matGirder);
      girder.position.set(0, -2.4, 0);
      sg.add(girder);

      // Low mountable center concrete jersey median + dual yellow inner lines
      const med = new THREE.Mesh(geoMedian, matConc);
      med.position.set(0, 0.23, 0);
      sg.add(med);
      for (const lx of [-1.15, 1.15]) {
        const yl = new THREE.Mesh(geoSolidL, matYellowL);
        yl.position.set(lx, 0.03, 0);
        sg.add(yl);
      }
      // Solid white outer shoulder lines + outer steel/concrete guardrails
      for (const side of [-1, 1]) {
        const sl = new THREE.Mesh(geoSolidL, matWhiteL);
        sl.position.set(side * 15.0, 0.03, 0);
        sg.add(sl);
        const rail = new THREE.Mesh(geoRail, matSteel);
        rail.position.set(side * (hw - 0.15), 0.58, 0);
        sg.add(rail);
      }
      // 4 dashed white lane lines -> 6 crisp full lanes (3 per direction!)
      for (const lx of [-10.55, -5.35, 5.35, 10.55]) {
        for (let d = 0; d < 5; d++) {
          const dash = new THREE.Mesh(geoDashL, matWhiteL);
          dash.position.set(lx, 0.03, -segL * 0.5 + 12.0 + d * 24.0);
          sg.add(dash);
        }
      }
      // 2 Glowing Cyan/Amber Overhead Bridge Light Arches per 120m segment (every 60m)
      for (const az of [-segL * 0.25, segL * 0.25]) {
        for (const side of [-1, 1]) {
          const post = new THREE.Mesh(geoArchP, matSteel);
          post.position.set(side * (hw + 0.1), 4.75, az);
          sg.add(post);
        }
        const beam = new THREE.Mesh(geoArchT, matSteel);
        beam.position.set(0, 9.5, az);
        sg.add(beam);
        const cyanStrip = new THREE.Mesh(geoCyanS, matCyanG);
        cyanStrip.position.set(0, 9.88, az);
        sg.add(cyanStrip);
        for (const lx of [-9.0, 0, 9.0]) {
          const lamp = new THREE.Mesh(geoLampB, matAmberG);
          lamp.position.set(lx, 9.12, az);
          sg.add(lamp);
        }
      }
      // Twin concrete ocean support piers beneath each 120m segment
      for (const side of [-1, 1]) {
        const pier = new THREE.Mesh(geoPier, matConc);
        pier.position.set(side * 10.5, -30.0, 0);
        sg.add(pier);
      }

      grp.add(sg);
      this._mbSegPool.push(sg);
    }

    // 9 Pooled Towering Twin Cable-Stayed Suspension Pylons (every 600m!)
    const geoLeg    = new THREE.BoxGeometry(3.4, 118, 4.4);
    const geoBase   = new THREE.BoxGeometry(10.5, 22, 16.0);
    const geoCross  = new THREE.BoxGeometry(hw * 2 + 8.0, 3.2, 3.6);
    const geoCrown  = new THREE.BoxGeometry(hw * 2 + 6.0, 0.75, 4.1);
    const geoBeacon = new THREE.SphereGeometry(0.95, 8, 6);
    const cableGeos = [];
    const cableOffsets = [38, 74, 110, 146, 182, 218, 254];
    for (let ci = 0; ci < cableOffsets.length; ci++) {
      const zOff = cableOffsets[ci];
      const topY = 44.0 + ci * 3.8;
      const len = Math.hypot(zOff, topY);
      const ang = Math.atan2(zOff, topY);
      cableGeos.push({ geo: new THREE.CylinderGeometry(0.14, 0.14, len, 5), zOff, topY, ang });
    }

    const pylonCount = 9;
    this._mbPylonPool = [];
    for (let i = 0; i < pylonCount; i++) {
      const pg = new THREE.Group();
      pg.rotation.order = "YXZ";
      pg.visible = false;

      for (const side of [-1, 1]) {
        const px = side * (hw + 2.2);
        const leg = new THREE.Mesh(geoLeg, matPylon);
        leg.position.set(px, 18.0, 0);
        pg.add(leg);
        const caisson = new THREE.Mesh(geoBase, matConc);
        caisson.position.set(px, -24.0, 0);
        pg.add(caisson);
        const redL = new THREE.Mesh(geoBeacon, matRedNav);
        redL.position.set(px, 78.2, 0);
        pg.add(redL);

        // Fanned Stay-Cables fore (+Z) and aft (-Z) from upper pylon down to deck edge!
        for (let ci = 0; ci < cableGeos.length; ci++) {
          const cg = cableGeos[ci];
          for (const dir of [-1, 1]) {
            const cab = new THREE.Mesh(cg.geo, matCable);
            cab.position.set(side * (hw + 0.6), cg.topY * 0.5, dir * cg.zOff * 0.5);
            cab.rotation.x = -dir * cg.ang;
            pg.add(cab);
          }
        }
      }
      // 3 Architectural Crossbeams (sub-deck, mid-tower, crown) + glowing cyan/amber architectural bars!
      for (const cy of [-5.0, 38.0, 72.0]) {
        const cb = new THREE.Mesh(geoCross, matPylon);
        cb.position.set(0, cy, 0);
        pg.add(cb);
      }
      const crownCyan = new THREE.Mesh(geoCrown, matCyanG);
      crownCyan.position.set(0, 74.0, 0);
      pg.add(crownCyan);
      const midAmber = new THREE.Mesh(geoCrown, matAmberG);
      midAmber.position.set(0, 40.0, 0);
      pg.add(midAmber);

      // v18.5 PROTOCOL NULL — BUILT-IN SPAN DEMOLITION CHARGE HOUSINGS ON EVERY CENTRAL PYLON!
      if (!this._matDemoHazard) {
        const dcv = document.createElement("canvas"); dcv.width = 512; dcv.height = 192;
        const dctx = dcv.getContext("2d");
        dctx.fillStyle = "#d92626"; dctx.fillRect(0, 0, 512, 192);
        dctx.fillStyle = "#ffd100";
        for (let st = -192; st < 512; st += 48) {
          dctx.beginPath(); dctx.moveTo(st, 0); dctx.lineTo(st + 24, 0); dctx.lineTo(st + 216, 192); dctx.lineTo(st + 192, 192); dctx.fill();
        }
        dctx.fillStyle = "#111418"; dctx.fillRect(18, 36, 476, 120);
        dctx.strokeStyle = "#ffd100"; dctx.lineWidth = 6; dctx.strokeRect(18, 36, 476, 120);
        dctx.fillStyle = "#ff4444"; dctx.font = "900 34px monospace"; dctx.textAlign = "center"; dctx.textBaseline = "middle";
        dctx.fillText("PROTOCOL NULL", 256, 76);
        dctx.fillStyle = "#ffd100"; dctx.font = "bold 22px monospace";
        dctx.fillText("SPAN DEMOLITION POINT", 256, 124);
        this._matDemoHazard = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(dcv) });
      }
      for (const side of [-1, 1]) {
        const px = side * (hw + 2.2);
        const chargeBox = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.8, 5.4), this._matDemoHazard);
        chargeBox.position.set(px - side * 2.1, 4.2, 0);
        pg.add(chargeBox);
        const armLed = new THREE.Mesh(new THREE.SphereGeometry(0.45, 6, 6), matRedNav);
        armLed.position.set(px - side * 2.6, 6.5, 0);
        pg.add(armLed);
      }

      grp.add(pg);
      this._mbPylonPool.push(pg);
    }
  },

  updateMegaBridgeStream(focusGx, focusGz) {
    const mb = this.megaBridge;
    if (!mb || !this.megaBridgeGroup) return;

    // Fast corridor distance check: if > 6km from the Mega-Bridge line segment, hide entire pool (0 draw calls!)
    const dx = focusGx - mb.startX, dz = focusGz - mb.startZ;
    const rawAlong = dx * mb.dirX + dz * mb.dirZ;
    const clampedAlong = Math.max(0, Math.min(mb.totalLen, rawAlong));
    const nearX = mb.startX + mb.dirX * clampedAlong;
    const nearZ = mb.startZ + mb.dirZ * clampedAlong;
    const distToBridge = Math.hypot(focusGx - nearX, focusGz - nearZ);

    if (distToBridge > 6000) {
      if (this.megaBridgeGroup.visible) this.megaBridgeGroup.visible = false;
      return;
    }
    this.megaBridgeGroup.visible = true;

    const segL = mb.segLength || 120.0;
    const totalSegs = Math.ceil(mb.totalLen / segL);
    const centerSegIdx = Math.floor(clampedAlong / segL);
    const pylonSp = mb.pylonSpacing || 600.0;
    const centerPylonIdx = Math.round(clampedAlong / pylonSp);

    // Reposition pooled deck segments ONLY when player crosses a 120m interval boundary!
    if (centerSegIdx !== this._lastMbSegIdx) {
      this._lastMbSegIdx = centerSegIdx;
      const poolN = this._mbSegPool.length;
      const halfN = Math.floor(poolN * 0.5);
      for (let i = 0; i < poolN; i++) {
        const sIdx = centerSegIdx - halfN + i;
        const sg = this._mbSegPool[i];
        if (sIdx < 0 || sIdx >= totalSegs) {
          sg.visible = false;
          continue;
        }
        const a0 = sIdx * segL;
        const a1 = Math.min(mb.totalLen, a0 + segL);
        const curL = a1 - a0;
        if (curL < 1.0) { sg.visible = false; continue; }
        const aMid = (a0 + a1) * 0.5;
        const y0 = this._megaBridgeDeckYAt(a0);
        const y1 = this._megaBridgeDeckYAt(a1);
        const yMid = (y0 + y1) * 0.5;
        const pitch = -Math.atan2(y1 - y0, curL);

        sg.visible = true;
        sg.position.set(mb.startX + mb.dirX * aMid, yMid, mb.startZ + mb.dirZ * aMid);
        sg.rotation.set(pitch, mb.yaw, 0);
        sg.scale.set(1, 1, (curL / segL) / Math.max(0.85, Math.cos(pitch)));
      }
    }

    // Reposition pooled cable-stayed pylons ONLY when player crosses a 600m interval!
    if (centerPylonIdx !== this._lastMbPylonIdx) {
      this._lastMbPylonIdx = centerPylonIdx;
      const pPoolN = this._mbPylonPool.length;
      const halfP = Math.floor(pPoolN * 0.5);
      const minAlong = mb.approachLen + 140;
      const maxAlong = mb.totalLen - mb.approachLen - 140;
      for (let i = 0; i < pPoolN; i++) {
        const pIdx = centerPylonIdx - halfP + i;
        const pg = this._mbPylonPool[i];
        const aP = pIdx * pylonSp;
        if (aP < minAlong || aP > maxAlong) {
          pg.visible = false;
          continue;
        }
        pg.visible = true;
        pg.position.set(mb.startX + mb.dirX * aP, mb.deckY, mb.startZ + mb.dirZ * aP);
        pg.rotation.set(0, mb.yaw, 0);
      }
    }
  },

  _buildRoadNetwork() {
    this.roadSegments = [];
    let nextRoadId = 1;
    const zcRef = KK.ZOLOTOY_CITY || null;
    const zolRingR = zcRef ? (zcRef.ringRadius || 680) : 680;
    const seenLinkPairs = new Set();

    for (const [ia, ib] of KK.ROAD_LINKS) {
      const a = KK.TOWNS[ia], b = KK.TOWNS[ib];
      if (!a || !b || ia === ib) continue;
      const pairKey = ia < ib ? `${ia}_${ib}` : `${ib}_${ia}`;
      if (seenLinkPairs.has(pairKey)) continue;
      seenLinkPairs.add(pairKey);

      // Stop inter-city highways cleanly at Zolotoy City's outer Ring Expressway (never pierce downtown!)
      let ax = a.x, az = a.z, bx = b.x, bz = b.z;
      const rawDist = Math.hypot(bx - ax, bz - az) || 1;
      const rawUx = (bx - ax) / rawDist, rawUz = (bz - az) / rawDist;
      if (a.isMetro && zcRef) {
        ax = zcRef.cx + rawUx * (zolRingR + 2.0);
        az = zcRef.cz + rawUz * (zolRingR + 2.0);
      }
      if (b.isMetro && zcRef) {
        bx = zcRef.cx - rawUx * (zolRingR + 2.0);
        bz = zcRef.cz - rawUz * (zolRingR + 2.0);
      }

      const dist = Math.hypot(bx - ax, bz - az);
      if (dist < 40) continue;
      const isMountain = (a.biome === "mountains" || b.biome === "mountains");
      const isTropikaHell = (a.biome === "tropical" && b.biome === "tropical");
      const isModernHwy = (a.biome === "savanna" && b.biome === "savanna");
      const isArcticRoad = (a.biome === "arctic" && b.biome === "arctic");
      const isPepelRoad = (a.biome === "radioactive" && b.biome === "radioactive");
      const roadId = nextRoadId++;

      const steps = isTropikaHell
        ? Math.max(28, Math.min(84, Math.floor(dist / 190)))
        : Math.max(12, Math.min(88, Math.floor(dist / 360)));
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        let px = ax + (bx - ax) * t;
        let pz = az + (bz - az) * t;
        const env = Math.sin(t * Math.PI);
        if (env > 0.05 && dist > 1500 && !isPepelRoad) {
          const dx = (bx - ax) / dist, dz = (bz - az) / dist;
          const nx = -dz, nz = dx;
          if (isTropikaHell) {
            const w1 = Math.sin(t * Math.PI * 5.0 + ia * 0.7) * Math.min(460, dist * 0.085);
            const w2 = Math.sin(t * Math.PI * 9.0 - ib * 0.5) * Math.min(140, dist * 0.028);
            const wobble = (w1 + w2) * env;
            px += nx * wobble; pz += nz * wobble;
          } else if (isModernHwy) {
            // Keep smooth highways crisp near Zolotoy's outer ring road
            const ringFade = (a.isMetro || b.isMetro) ? Math.pow(env, 1.5) : env;
            const wobble = Math.sin(t * Math.PI * 2.0) * Math.min(220, dist * 0.015) * ringFade;
            px += nx * wobble; pz += nz * wobble;
          } else {
            const freq = isMountain ? 6.0 : (isArcticRoad ? 3.5 : 2.5);
            const amp = isMountain ? Math.min(850, dist * 0.045) : Math.min(420, dist * 0.025);
            const midPin = Math.abs(t - 0.5) < 0.14 ? (Math.abs(t - 0.5) / 0.14) : 1.0;
            const wobble = Math.sin(t * Math.PI * freq) * amp * env * midPin;
            px += nx * wobble; pz += nz * wobble;
          }
        }
        pts.push({ x: px, z: pz });
      }
      // Smoothly detour any inter-town highway away from all racetracks (zero roads near tracks -> zero NPC crashes!)
      if (KK.SMOOTH_TARMAC_ZONES && KK.SMOOTH_TARMAC_ZONES.length > 0) {
        for (const tz of KK.SMOOTH_TARMAC_ZONES) {
          if (!tz || !tz.isGpCircuit) continue;
          const shieldR = Math.max(tz.rx || 1100, tz.rz || 1100) + 620;
          // Check if any point on this road enters the racetrack exclusion zone
          let enters = false;
          for (let i = 1; i < pts.length - 1; i++) {
            if (Math.hypot(pts[i].x - tz.cx, pts[i].z - tz.cz) < shieldR) { enters = true; break; }
          }
          if (!enters) continue;
          // Pick a consistent detour side (whichever side the road midpoint lies on relative to track center)
          const rdx = bx - ax, rdz = bz - az;
          const rLen = Math.hypot(rdx, rdz) || 1;
          const rnx = -rdz / rLen, rnz = rdx / rLen;
          const midX = (ax + bx) * 0.5, midZ = (az + bz) * 0.5;
          const side = ((midX - tz.cx) * rnx + (midZ - tz.cz) * rnz) >= 0 ? 1 : -1;
          for (let i = 1; i < pts.length - 1; i++) {
            const dxC = pts[i].x - tz.cx, dzC = pts[i].z - tz.cz;
            const dC = Math.hypot(dxC, dzC);
            if (dC < shieldR + 260) {
              const pushTarget = shieldR + 80;
              if (dC < pushTarget) {
                // Smoothly push outward along the chosen side normal blended with radial vector
                const rx = dC > 10 ? (dxC / dC) : (rnx * side);
                const rz = dC > 10 ? (dzC / dC) : (rnz * side);
                let ox = rx * 0.45 + rnx * side * 0.55;
                let oz = rz * 0.45 + rnz * side * 0.55;
                const ol = Math.hypot(ox, oz) || 1;
                ox /= ol; oz /= ol;
                pts[i].x = tz.cx + ox * pushTarget;
                pts[i].z = tz.cz + oz * pushTarget;
              }
            }
          }
          // 2 light smoothing passes so the highway curves gracefully around the track perimeter
          for (let pass = 0; pass < 2; pass++) {
            for (let i = 1; i < pts.length - 1; i++) {
              const sx = pts[i - 1].x * 0.25 + pts[i].x * 0.5 + pts[i + 1].x * 0.25;
              const sz = pts[i - 1].z * 0.25 + pts[i].z * 0.5 + pts[i + 1].z * 0.25;
              const dS = Math.hypot(sx - tz.cx, sz - tz.cz);
              if (dS >= shieldR) {
                pts[i].x = sx; pts[i].z = sz;
              } else if (dS > 1) {
                pts[i].x = tz.cx + ((sx - tz.cx) / dS) * (shieldR + 20);
                pts[i].z = tz.cz + ((sz - tz.cz) / dS) * (shieldR + 20);
              }
            }
          }
        }
      }
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i], p1 = pts[i + 1];
        this.roadSegments.push({
          x0: p0.x, z0: p0.z, x1: p1.x, z1: p1.z,
          minX: Math.min(p0.x, p1.x) - 45, maxX: Math.max(p0.x, p1.x) + 45,
          minZ: Math.min(p0.z, p1.z) - 45, maxZ: Math.max(p0.z, p1.z) + 45,
          isMountain: isMountain || isTropikaHell,
          isTropikaHell,
          isModernHwy,
          roadId,
          priority: isModernHwy ? 2 : 2,
          width: isTropikaHell ? 5.1 : (isModernHwy ? 10.6 : (isMountain ? 5.6 : 7.4))
        });
      }
    }

    // v26.0 ZOLOTOY MEGA-CITY (4x AREA): SHEIKH ZOLOTOY 8-LANE EXPRESSWAY, CURVED RINGS & AIRPORT SPUR!
    this.zolotoyIntersections = [];
    if (KK.ZOLOTOY_CITY) {
      const zc = KK.ZOLOTOY_CITY;
      const hs = zc.halfSpan || 1680;
      const ringR = zc.ringRadius || 1360;
      const midR = 960;
      const tramR = zc.tramRadius || 560;
      const tramCorner = 110.0;
      const rbRad = 115.0;
      const pushCitySeg = (x0, z0, x1, z1, width, roadIdVal) => {
        this.roadSegments.push({
          x0, z0, x1, z1,
          minX: Math.min(x0, x1) - 42, maxX: Math.max(x0, x1) + 42,
          minZ: Math.min(z0, z1) - 42, maxZ: Math.max(z0, z1) + 42,
          isMountain: false, isModernHwy: true, isCityGrid: true,
          roadId: roadIdVal || (nextRoadId++), priority: 10, width
        });
      };
      const addZolInt = (lx, lz, rad) => {
        this.zolotoyIntersections.push({ x: zc.cx + lx, z: zc.cz + lz, r: rad });
      };

      // 1A. SHEIKH ZOLOTOY 8-LANE EXPRESSWAY SPINE (East-West, 28m wide, stopped cleanly at Burj Roundabout!)
      pushCitySeg(zc.cx - (hs + 160), zc.cz, zc.cx - rbRad, zc.cz, 28.0, nextRoadId++);
      pushCitySeg(zc.cx + rbRad, zc.cz, zc.cx + (hs + 160), zc.cz, 28.0, nextRoadId++);
      // 1B. North-South Grand Boulevard (6-lane, 24m wide!)
      pushCitySeg(zc.cx, zc.cz - (hs + 120), zc.cx, zc.cz - rbRad, 24.0, nextRoadId++);
      pushCitySeg(zc.cx, zc.cz + rbRad, zc.cx, zc.cz + (hs + 120), 24.0, nextRoadId++);

      // 2. Four 4-lane Diagonal Radiating Grand Avenues (Burj Roundabout -> Outer Ring Expressway!)
      const diagInner = rbRad, diagOuter = ringR;
      const diagTramR = (tramR - tramCorner) * Math.SQRT2 + tramCorner;
      for (const da of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
        const ca = Math.cos(da), sa = Math.sin(da);
        pushCitySeg(
          zc.cx + ca * diagInner, zc.cz + sa * diagInner,
          zc.cx + ca * diagOuter, zc.cz + sa * diagOuter,
          18.0, nextRoadId++
        );
        addZolInt(ca * rbRad, sa * rbRad, 16.0);
        addZolInt(ca * diagTramR, sa * diagTramR, 17.0);
        addZolInt(ca * midR, sa * midR, 17.0);
        addZolInt(ca * ringR, sa * ringR, 19.0);
      }

      // Cardinal junction caps at Roundabout, Tram Flyover, Mid-Ring & Outer Ring!
      for (const side of [-1, 1]) {
        addZolInt(0, side * rbRad, 18.0);
        addZolInt(side * rbRad, 0, 19.0);
        addZolInt(0, side * tramR, 18.5);
        addZolInt(side * tramR, 0, 19.5);
        addZolInt(0, side * midR, 18.0);
        addZolInt(side * midR, 0, 19.0);
        addZolInt(0, side * ringR, 20.0);
        addZolInt(side * ringR, 0, 21.0);
      }

      // 3. Burj Mahiba Grand Roundabout (r = 115m, 48 smooth segments, 20m wide!)
      const rbSegs = 48, rbId = nextRoadId++;
      for (let ri = 0; ri < rbSegs; ri++) {
        const a0 = (ri / rbSegs) * Math.PI * 2;
        const a1 = ((ri + 1) / rbSegs) * Math.PI * 2;
        pushCitySeg(
          zc.cx + Math.cos(a0) * rbRad, zc.cz + Math.sin(a0) * rbRad,
          zc.cx + Math.cos(a1) * rbRad, zc.cz + Math.sin(a1) * rbRad,
          20.0, rbId
        );
      }

      // 4. Inner Rounded-Corner Tram & Mall Boulevard Loop (R = 560m with 110m curved corners!)
      const straightHalf = tramR - tramCorner;
      const tramId = nextRoadId++;
      pushCitySeg(zc.cx + tramR, zc.cz - straightHalf, zc.cx + tramR, zc.cz + straightHalf, 18.0, tramId);
      pushCitySeg(zc.cx - tramR, zc.cz - straightHalf, zc.cx - tramR, zc.cz + straightHalf, 18.0, tramId);
      pushCitySeg(zc.cx - straightHalf, zc.cz + tramR, zc.cx + straightHalf, zc.cz + tramR, 18.0, tramId);
      pushCitySeg(zc.cx - straightHalf, zc.cz - tramR, zc.cx + straightHalf, zc.cz - tramR, 18.0, tramId);
      const cornerCenters = [
        [ straightHalf,  straightHalf,  0,               Math.PI * 0.5 ],
        [-straightHalf,  straightHalf,  Math.PI * 0.5,   Math.PI       ],
        [-straightHalf, -straightHalf,  Math.PI,         Math.PI * 1.5 ],
        [ straightHalf, -straightHalf,  Math.PI * 1.5,   Math.PI * 2.0 ]
      ];
      for (const [ccx, ccz, aStart, aEnd] of cornerCenters) {
        const cSteps = 12;
        for (let ci = 0; ci < cSteps; ci++) {
          const a0 = aStart + (aEnd - aStart) * (ci / cSteps);
          const a1 = aStart + (aEnd - aStart) * ((ci + 1) / cSteps);
          pushCitySeg(
            zc.cx + ccx + Math.cos(a0) * tramCorner, zc.cz + ccz + Math.sin(a0) * tramCorner,
            zc.cx + ccx + Math.cos(a1) * tramCorner, zc.cz + ccz + Math.sin(a1) * tramCorner,
            18.0, tramId
          );
        }
      }

      // 5. Mid-Ring District Collector Loop (r = 960m, 64 smooth curved segments, 18m wide!)
      const midSegs = 64, midId = nextRoadId++;
      for (let ri = 0; ri < midSegs; ri++) {
        const a0 = (ri / midSegs) * Math.PI * 2;
        const a1 = ((ri + 1) / midSegs) * Math.PI * 2;
        pushCitySeg(
          zc.cx + Math.cos(a0) * midR, zc.cz + Math.sin(a0) * midR,
          zc.cx + Math.cos(a1) * midR, zc.cz + Math.sin(a1) * midR,
          18.0, midId
        );
      }

      // 6. Outer 6-Lane Circular Ring Expressway (r = 1360m, 80 ultra-smooth curved segments, 24m wide!)
      const ringSegs = 80, ringId = nextRoadId++;
      for (let ri = 0; ri < ringSegs; ri++) {
        const a0 = (ri / ringSegs) * Math.PI * 2;
        const a1 = ((ri + 1) / ringSegs) * Math.PI * 2;
        pushCitySeg(
          zc.cx + Math.cos(a0) * ringR, zc.cz + Math.sin(a0) * ringR,
          zc.cx + Math.cos(a1) * ringR, zc.cz + Math.sin(a1) * ringR,
          24.0, ringId
        );
      }

      // 7. Relocated Zolotoy International Mega-Airport Connector Expressway:
      // Sweeps cleanly around the SOUTH end of Runway 36L (z = 61680) straight into Terminal 1 Viaduct (NEVER crosses runway!)
      if (KK.ZOLOTOY_AIRPORT) {
        const za = KK.ZOLOTOY_AIRPORT;
        const airRoadId = nextRoadId++;
        const ptsA = [
          [zc.cx + hs + 150, zc.cz],
          [za.cx - 1080,     za.cz + 260],
          [za.cx - 820,      za.cz + 860],
          [za.cx - 320,      za.cz + 880],
          [za.cx,            za.cz + 840],
          [za.cx,            za.cz + 460]
        ];
        for (let ai = 0; ai < ptsA.length - 1; ai++) {
          const [px, pz] = ptsA[ai], [nx, nz] = ptsA[ai + 1];
          this.roadSegments.push({
            x0: px, z0: pz, x1: nx, z1: nz,
            minX: Math.min(px, nx) - 34, maxX: Math.max(px, nx) + 34,
            minZ: Math.min(pz, nz) - 34, maxZ: Math.max(pz, nz) + 34,
            isMountain: false, isModernHwy: true, isCityGrid: false,
            roadId: airRoadId, priority: 9, width: 18.0
          });
        }
      }
    }

    // v15.1.1 COASTAL SPUR ROADS CONNECTING EVERY OCEAN PORT TO ITS NEAREST TOWN!
    if (KK.PORTS) {
      for (const pt of KK.PORTS) {
        const tw = (pt.nearTownId !== undefined && KK.TOWNS[pt.nearTownId]) ? KK.TOWNS[pt.nearTownId] : null;
        if (!tw) continue;
        const ax = pt.approachX !== undefined ? pt.approachX : pt.x;
        const az = pt.approachZ !== undefined ? pt.approachZ : pt.z;
        const dist = Math.hypot(ax - tw.x, az - tw.z);
        if (dist < 25) continue;
        const isSav = (tw.biome === "savanna");
        const isTrop = (tw.biome === "tropical");
        const steps = Math.max(4, Math.min(36, Math.floor(dist / 700)));
        let prevX = tw.x, prevZ = tw.z;
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          let px = tw.x + (ax - tw.x) * t;
          let pz = tw.z + (az - tw.z) * t;
          const env = Math.sin(t * Math.PI);
          if (env > 0.05 && dist > 1200) {
            const nx = -(az - tw.z) / dist, nz = (ax - tw.x) / dist;
            const wob = Math.sin(t * Math.PI * (isTrop ? 5.0 : 2.0)) * Math.min(320, dist * 0.025) * env;
            px += nx * wob; pz += nz * wob;
          }
          this.roadSegments.push({
            x0: prevX, z0: prevZ, x1: px, z1: pz,
            minX: Math.min(prevX, px) - 40, maxX: Math.max(prevX, px) + 40,
            minZ: Math.min(prevZ, pz) - 40, maxZ: Math.max(prevZ, pz) + 40,
            isMountain: false, isTropikaHell: isTrop, isModernHwy: isSav,
            width: isSav ? 9.6 : (isTrop ? 5.6 : 7.4)
          });
          prevX = px; prevZ = pz;
        }
      }
    }

    // ========================================================================
    // v17.2 COMPLEX BRANCHING ROAD NETWORK: RING ROADS, T-JUNCTIONS,
    // FOREST LOGGING SPURS, LANDMARK ACCESS ROADS & MOUNTAIN SWITCHBACK FORKS!
    // ========================================================================
    const addSmoothRoad = (ctrlPts, opts = {}) => {
      if (!ctrlPts || ctrlPts.length < 2) return;
      const subsPerSpan = opts.subs || 6;
      const w = opts.width || 6.4;
      const isMountain = !!opts.isMountain;
      const isDirtSpur = !!opts.isDirtSpur;
      const isModernHwy = !!opts.isModernHwy;

      const sampled = [];
      for (let i = 0; i < ctrlPts.length - 1; i++) {
        const p0 = ctrlPts[Math.max(0, i - 1)];
        const p1 = ctrlPts[i];
        const p2 = ctrlPts[i + 1];
        const p3 = ctrlPts[Math.min(ctrlPts.length - 1, i + 2)];
        for (let s = 0; s < subsPerSpan; s++) {
          const t = s / subsPerSpan;
          const t2 = t * t, t3 = t2 * t;
          const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
          const z = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
          sampled.push([x, z]);
        }
      }
      sampled.push(ctrlPts[ctrlPts.length - 1]);

      const roadId = nextRoadId++;
      const priority = opts.priority !== undefined ? opts.priority : (isModernHwy ? 2 : 1);
      for (let i = 0; i < sampled.length - 1; i++) {
        const a = sampled[i], b = sampled[i + 1];
        this.roadSegments.push({
          x0: a[0], z0: a[1], x1: b[0], z1: b[1],
          minX: Math.min(a[0], b[0]) - 40, maxX: Math.max(a[0], b[0]) + 40,
          minZ: Math.min(a[1], b[1]) - 40, maxZ: Math.max(a[1], b[1]) + 40,
          isMountain, isDirtSpur, isModernHwy, isTropikaHell: false,
          roadId, priority, width: w
        });
      }
    };

    // 1. KAMENKA VALLEY ORBITAL RING ROAD (Clean closed loop connecting HQ East, South, West & North arteries!)
    addSmoothRoad([
      [ 1350,   180], [ 2450,  1600], [ 1200,  3600], [ -1200,  4100],
      [-3400,  2600], [-3900,   200], [-2800, -2400], [  -400, -3200],
      [ 1800, -2100], [ 1350,   180]
    ], { width: 7.6, subs: 5 });

    // 2. CAPTAIN SLOW'S PUB COMPACT DRIVE-THRU BRANCH (Small loop off the HQ -> Vulkan road — zero dead ends!)
    if (KK.CAPTAIN_SLOW_BAR) {
      const jb = KK.CAPTAIN_SLOW_BAR;
      addSmoothRoad([
        [-980, 300], [jb.x + 85, jb.z + 35], [jb.x, jb.z + 22], [jb.x - 95, jb.z + 45], [-1560, 480]
      ], { width: 5.8, subs: 4 });
    }

    // 3. BLACK TIMBER TAIGA LOGGING BYPASS LOOP (Starts on East Hwy -> loops through taiga -> rejoins Cherny Les!)
    addSmoothRoad([
      [6200, 1150], [9800, -1800], [15600, -1400], [21200, 1400], [24500, 3800]
    ], { width: 5.2, isDirtSpur: true, subs: 5 });

    // 4. BUTTONS' MESA SHORT T-JUNCTION ACCESS SPUR (Clean turnoff off [0,3] Desert Hwy — zero parallel duplicate!)
    if (KK.BUTTONS_MESA) {
      const hm = KK.BUTTONS_MESA;
      addSmoothRoad([
        [2780, 11520], [3180, 11660], [hm.x, hm.z - hm.radius - 45], [hm.x, hm.z]
      ], { width: 6.2, subs: 4 });
    }

    // 5. VOLCANIC CALDERA SHORT ACCESS LOOP (Connects Orbital Ring West -> Mt. Vulkan Caldera -> Vulkan Base, no duplicate to Rzhavsk!)
    addSmoothRoad([
      [-3900, 200], [-4350, 1320], [-3600, 1100]
    ], { width: 5.8, isDirtSpur: true, subs: 5 });

    // 6. 6-LANE OCEAN MEGA-BRIDGE COASTAL EXPRESSWAY CONNECTORS (Deduplicated single-trunk links!)
    if (this.megaBridge) {
      const mb = this.megaBridge;
      const preStartX = mb.startX - mb.dirX * 160, preStartZ = mb.startZ - mb.dirZ * 160;
      const postEndX  = mb.endX + mb.dirX * 160,   postEndZ  = mb.endZ + mb.dirZ * 160;
      // Mainland SW single-trunk connector from Buran Desert Radar (Town #8) onto Mainland bridgehead
      const tBuran = KK.TOWNS[8];
      if (tBuran) {
        addSmoothRoad([
          [tBuran.x, tBuran.z],
          [(tBuran.x + preStartX) * 0.5, (tBuran.z + preStartZ) * 0.5],
          [preStartX, preStartZ],
          [mb.startX, mb.startZ]
        ], { width: 12.0, isModernHwy: true, priority: 2, subs: 8 });
      }
      // Savanna NE single-trunk connector from Savanna bridgehead into Solnechny Heights (Town #17),
      // which then connects cleanly to Zolotoy City's Outer Ring Expressway via [11, 17]!
      const tSol = KK.TOWNS[17];
      if (tSol) {
        addSmoothRoad([
          [mb.endX, mb.endZ],
          [postEndX, postEndZ],
          [(postEndX + tSol.x) * 0.5, (postEndZ + tSol.z) * 0.5],
          [tSol.x, tSol.z]
        ], { width: 12.5, isModernHwy: true, priority: 2, subs: 8 });
      }
    }

    // 7. OSTROV PEPEL-140 (ISLAND #5) FULL TERRAIN-CONFORMING ROAD NETWORK
    // Connects Quarantine Pier, all 3 Walled Bastions, all 3 Dead Cities, Dead Farms, CZD Airfield, Duga-140 & Unit-4 Reactor!
    if (KK.PEPEL_CITY && KK.PEPEL_REACTOR) {
      const pc = KK.PEPEL_CITY;
      const pr = KK.PEPEL_REACTOR;
      const tZas = KK.TOWNS[14]; // Zastava-14 Quarantine Bastion (64200, -68000)
      const tCzd = KK.TOWNS[38]; // CZD Airfield Refugee Bastion (72250, -68000)
      const tSev = KK.TOWNS[39]; // Severnyy Salvage Outpost (68000, -72000)
      const pPier = KK.PORTS && KK.PORTS.find(p => p.id === "port_site140");

      // 7a. North-South Reactor Highway: Chernograd-0 -> North Tunnel -> Severnyy Salvage Outpost -> Unit-4 Reactor
      // Marked isCityGrid on the straight tunnel pass so _bendRoadsAroundStructures never warps the tunnel bore!
      const nRoadId = nextRoadId++;
      const nPts = [
        [pc.cx, pc.cz],
        [pc.cx, -69200],
        [pc.cx, -70050],
        [pc.cx, -71050],
        [tSev ? tSev.x : 68000, tSev ? tSev.z : -72000],
        [pr.cx, -73200],
        [pr.cx, -74400],
        [pr.cx, pr.cz + 260]
      ];
      for (let i = 0; i < nPts.length - 1; i++) {
        const a = nPts[i], b = nPts[i + 1];
        this.roadSegments.push({
          x0: a[0], z0: a[1], x1: b[0], z1: b[1],
          minX: Math.min(a[0], b[0]) - 40, maxX: Math.max(a[0], b[0]) + 40,
          minZ: Math.min(a[1], b[1]) - 40, maxZ: Math.max(a[1], b[1]) + 40,
          isMountain: false, isDirtSpur: false, isModernHwy: false, isTropikaHell: false,
          isCityGrid: true, roadId: nRoadId, priority: 2, width: 8.6
        });
      }

      // 7b. Quarantine Pier Coastal Highway: Pepel-140 Pier -> Severo-Zavod Ruins -> Zastava-14 Bastion
      if (pPier && tZas) {
        addSmoothRoad([
          [pPier.x, pPier.z],
          [(pPier.x + 60200) * 0.5, (pPier.z - 64400) * 0.5],
          [60200, -64400],
          [62200, -66400], // Severo-Zavod Industrial Ruins
          [63350, -67350],
          [tZas.x, tZas.z]
        ], { width: 7.4, priority: 2, subs: 6 });
      }

      // 7c. Southern Dead-Farms & Krasny-Mir Loop: Zastava-14 -> Zarya-0 -> Kolos-0 -> Krasny-Mir -> CZD Airfield Bastion
      if (tZas && tCzd) {
        addSmoothRoad([
          [tZas.x, tZas.z],
          [64450, -65800],
          [66200, -64400], // Dead Farm Zarya-0
          [68200, -64200],
          [70200, -64600], // Scorched Silos Kolos-0
          [72400, -63200], // Krasny-Mir Dead City
          [72550, -65500],
          [tCzd.x, tCzd.z]
        ], { width: 6.8, priority: 2, subs: 6 });
      }

      // 7d. Northern Perimeter Evacuation Ring: Zastava-14 -> NW Pass -> Severnyy Outpost -> NE Pass -> CZD Bastion
      if (tZas && tSev && tCzd) {
        addSmoothRoad([
          [tZas.x, tZas.z],
          [63900, -69800],
          [64800, -71500],
          [66400, -72050],
          [tSev.x, tSev.z],
          [69800, -71900],
          [71600, -71100],
          [72200, -69600],
          [tCzd.x, tCzd.z]
        ], { width: 6.6, priority: 2, subs: 5 });
      }

      // 7e. Military Dirt Spur: Severnyy Salvage Outpost -> Duga-140 OTH Radar (61200, -73200) -> Unit-4 West Approach
      if (tSev) {
        addSmoothRoad([
          [tSev.x, tSev.z],
          [65400, -72650],
          [62600, -73150],
          [61320, -73200], // Duga-140 OTH Radar (61200, -73200)
          [63600, -74500],
          [pr.cx - 320, pr.cz + 260],
          [pr.cx, pr.cz + 260]
        ], { width: 5.4, isDirtSpur: true, priority: 1, subs: 5 });
      }

      // 7f. South Chernograd Spine Spur -> Dead Farms Crossroads
      addSmoothRoad([
        [pc.cx, pc.cz + 1120],
        [pc.cx, -65400],
        [68200, -64200]
      ], { width: 7.0, priority: 1, subs: 4 });
    }

    // 8. Racetracks are intentionally road-free zones (no access spurs near perimeters -> zero NPC traffic collisions!)

    this._bendRoadsAroundStructures();
    this._snapRoadEndpoints();
    this._cleanRoadNetwork();
    this._computeRoadMiterNormals();
    this._buildRoadSpatialGrid();
    this._snapBridgesToRoads();
    this._detectRoadJunctions();
  },

  _snapRoadEndpoints() {
    const segs = this.roadSegments;
    if (!segs || segs.length < 2) return;
    // Count endpoint degree per roadId to identify true open branch ends
    const degMap = new Map();
    const qk = (rid, x, z) => `${rid}_${Math.round(x * 0.5)}_${Math.round(z * 0.5)}`;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (!s || s.isCityGrid) continue;
      const k0 = qk(s.roadId, s.x0, s.z0);
      const k1 = qk(s.roadId, s.x1, s.z1);
      degMap.set(k0, (degMap.get(k0) || 0) + 1);
      degMap.set(k1, (degMap.get(k1) || 0) + 1);
    }
    const maxSnapDist = 95.0;
    const trySnap = (s, isEnd) => {
      const px = isEnd ? s.x1 : s.x0;
      const pz = isEnd ? s.z1 : s.z0;
      // Don't snap endpoints that intentionally terminate inside a town center
      for (let ti = 0; ti < KK.TOWNS.length; ti++) {
        const tw = KK.TOWNS[ti];
        if (Math.hypot(px - tw.x, pz - tw.z) < 48.0) return;
      }
      let bestDist = maxSnapDist, bestX = px, bestZ = pz;
      for (let j = 0; j < segs.length; j++) {
        const o = segs[j];
        if (!o || o.roadId === s.roadId) continue;
        if (px < o.minX - maxSnapDist || px > o.maxX + maxSnapDist || pz < o.minZ - maxSnapDist || pz > o.maxZ + maxSnapDist) continue;
        const dx = o.x1 - o.x0, dz = o.z1 - o.z0;
        const l2 = dx * dx + dz * dz;
        if (l2 < 1.0) continue;
        const t = Math.max(0, Math.min(1, ((px - o.x0) * dx + (pz - o.z0) * dz) / l2));
        const cx = o.x0 + dx * t, cz = o.z0 + dz * t;
        const d = Math.hypot(px - cx, pz - cz);
        if (d < bestDist && d > 0.35) {
          bestDist = d; bestX = cx; bestZ = cz;
        }
      }
      if (bestDist < maxSnapDist) {
        if (isEnd) { s.x1 = bestX; s.z1 = bestZ; } else { s.x0 = bestX; s.z0 = bestZ; }
        s.minX = Math.min(s.x0, s.x1) - 45; s.maxX = Math.max(s.x0, s.x1) + 45;
        s.minZ = Math.min(s.z0, s.z1) - 45; s.maxZ = Math.max(s.z0, s.z1) + 45;
      }
    };
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (!s || s.isCityGrid) continue;
      if (degMap.get(qk(s.roadId, s.x0, s.z0)) === 1) trySnap(s, false);
      if (degMap.get(qk(s.roadId, s.x1, s.z1)) === 1) trySnap(s, true);
    }
  },

  _snapBridgesToRoads() {
    if (!KK.BRIDGES || !this.roadSegments || this.roadSegments.length === 0) return;
    const straightenApproach = (br, minApproachDist = 55) => {
      const yaw = br.yaw || 0;
      const dirX = Math.cos(yaw), dirZ = Math.sin(yaw);
      const halfSpan = (br.length || 40) * 0.5;
      const reach = halfSpan + minApproachDist;
      const corMinX = Math.min(br.x - dirX * reach, br.x + dirX * reach) - 14;
      const corMaxX = Math.max(br.x - dirX * reach, br.x + dirX * reach) + 14;
      const corMinZ = Math.min(br.z - dirZ * reach, br.z + dirZ * reach) - 14;
      const corMaxZ = Math.max(br.z - dirZ * reach, br.z + dirZ * reach) + 14;

      const snapPt = (px, pz) => {
        const rx = px - br.x, rz = pz - br.z;
        const along = rx * dirX + rz * dirZ;
        const absAlong = Math.abs(along);
        if (absAlong <= reach) {
          const tBlend = absAlong <= halfSpan + 10
            ? 1.0
            : Math.max(0, 1.0 - (absAlong - (halfSpan + 10)) / Math.max(1, minApproachDist - 10));
          return [
            px + ((br.x + dirX * along) - px) * tBlend,
            pz + ((br.z + dirZ * along) - pz) * tBlend
          ];
        }
        return [px, pz];
      };

      for (let i = 0; i < this.roadSegments.length; i++) {
        const s = this.roadSegments[i];
        if (!s || s.x0 === undefined) continue;
        const smx = (s.x0 + s.x1) * 0.5, smz = (s.z0 + s.z1) * 0.5;
        if (smx < corMinX || smx > corMaxX || smz < corMinZ || smz > corMaxZ) continue;
        [s.x0, s.z0] = snapPt(s.x0, s.z0);
        [s.x1, s.z1] = snapPt(s.x1, s.z1);
        s.minX = Math.min(s.x0, s.x1) - 45;
        s.maxX = Math.max(s.x0, s.x1) + 45;
        s.minZ = Math.min(s.z0, s.z1) - 45;
        s.maxZ = Math.max(s.z0, s.z1) + 45;
      }
    };

    const out = { dist: 999999, seg: null, cx: 0, cz: 0 };
    for (let i = 0; i < KK.BRIDGES.length; i++) {
      const br = KK.BRIDGES[i];
      const r = this._getNearestRoadInto(br.x, br.z, out);
      if (!r || !r.seg || r.dist > 900) continue;
      const seg = r.seg;
      const dx = seg.x1 - seg.x0, dz = seg.z1 - seg.z0;
      const len = Math.hypot(dx, dz);
      if (len < 1.0) continue;
      let segYaw = Math.atan2(dz, dx);
      // Keep general orientation aligned with original bridge yaw
      const dot = Math.cos(segYaw) * Math.cos(br.yaw || 0) + Math.sin(segYaw) * Math.sin(br.yaw || 0);
      if (dot < 0) segYaw += Math.PI;
      br.x = +r.cx.toFixed(1);
      br.z = +r.cz.toFixed(1);
      br.yaw = segYaw;
      if (seg.width && br.width < seg.width + 0.5) {
        br.width = +(seg.width + 0.6).toFixed(1);
      }
      straightenApproach(br, 55);
    }
  },

  _detectRoadJunctions() {
    this.roadJunctions = [];
    if (!this.roadSegments || this.roadSegments.length === 0) return;
    const candidates = [];

    // 1. Endpoint-to-endpoint / T-junction proximity detection
    const cell = 36.0;
    const buckets = new Map();
    const putPt = (x, z, roadId, width, isModernHwy) => {
      const ix = Math.floor(x / cell), iz = Math.floor(z / cell);
      const key = `${ix},${iz}`;
      let arr = buckets.get(key);
      if (!arr) { arr = []; buckets.set(key, arr); }
      arr.push({ x, z, roadId, width: width || 7.4, isModernHwy: !!isModernHwy });
    };
    for (let i = 0; i < this.roadSegments.length; i++) {
      const s = this.roadSegments[i];
      if (!s || s.isCityGrid) continue;
      putPt(s.x0, s.z0, s.roadId, s.width, s.isModernHwy);
      putPt(s.x1, s.z1, s.roadId, s.width, s.isModernHwy);
    }
    for (const arr of buckets.values()) {
      if (arr.length < 2) continue;
      for (let i = 0; i < arr.length; i++) {
        const a = arr[i];
        for (let j = i + 1; j < arr.length; j++) {
          const b = arr[j];
          if (a.roadId === b.roadId) continue;
          if (Math.hypot(a.x - b.x, a.z - b.z) < 18.0) {
            candidates.push({
              x: (a.x + b.x) * 0.5,
              z: (a.z + b.z) * 0.5,
              r: Math.max(a.width, b.width) * 0.88 + 2.4,
              isModernHwy: a.isModernHwy || b.isModernHwy
            });
          }
        }
      }
    }

    // 2. True 2D segment-to-segment crossing detection via _roadGrid (catches ALL Ring Road & highway crossings!)
    if (this._roadGrid) {
      const tested = new Set();
      for (const segList of this._roadGrid.values()) {
        if (!segList || segList.length < 2) continue;
        for (let i = 0; i < segList.length; i++) {
          const a = segList[i];
          if (!a || a.isCityGrid) continue;
          for (let j = i + 1; j < segList.length; j++) {
            const b = segList[j];
            if (!b || b.isCityGrid || a.roadId === b.roadId) continue;
            // Quick AABB reject
            if (a.maxX < b.minX || b.maxX < a.minX || a.maxZ < b.minZ || b.maxZ < a.minZ) continue;
            const pairKey = a.roadId < b.roadId ? `${a.roadId}_${b.roadId}_${i}_${j}` : `${b.roadId}_${a.roadId}_${j}_${i}`;
            if (tested.has(pairKey)) continue;
            tested.add(pairKey);

            // 2D line-segment intersection (ax0,az0)->(ax1,az1) vs (bx0,bz0)->(bx1,bz1)
            const r1x = a.x1 - a.x0, r1z = a.z1 - a.z0;
            const r2x = b.x1 - b.x0, r2z = b.z1 - b.z0;
            const denom = r1x * r2z - r1z * r2x;
            if (Math.abs(denom) < 1e-4) continue;
            const qpx = b.x0 - a.x0, qpz = b.z0 - a.z0;
            const t = (qpx * r2z - qpz * r2x) / denom;
            const u = (qpx * r1z - qpz * r1x) / denom;
            if (t >= -0.05 && t <= 1.05 && u >= -0.05 && u <= 1.05) {
              const tc = Math.max(0, Math.min(1, t));
              candidates.push({
                x: a.x0 + r1x * tc,
                z: a.z0 + r1z * tc,
                r: Math.max(a.width || 7.4, b.width || 7.4) * 0.95 + 2.8,
                isModernHwy: !!(a.isModernHwy || b.isModernHwy)
              });
            }
          }
        }
      }
    }

    // Deduplicate nearby junction candidates and skip inside town plazas (r < 42m)
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      let skip = false;
      for (let ti = 0; ti < KK.TOWNS.length; ti++) {
        const tw = KK.TOWNS[ti];
        if (Math.hypot(c.x - tw.x, c.z - tw.z) < 42.0) { skip = true; break; }
      }
      if (skip) continue;
      let merged = false;
      for (let j = 0; j < this.roadJunctions.length; j++) {
        const ex = this.roadJunctions[j];
        if (Math.hypot(c.x - ex.x, c.z - ex.z) < 30.0) {
          ex.r = Math.max(ex.r, c.r);
          ex.isModernHwy = ex.isModernHwy || c.isModernHwy;
          merged = true;
          break;
        }
      }
      if (!merged) this.roadJunctions.push(c);
    }
  },

  _bendRoadsAroundStructures() {
    const obstacles = [];
    const addObs = (x, z, r) => {
      if (Number.isFinite(x) && Number.isFinite(z) && r > 5) obstacles.push({ x, z, r });
    };
    if (KK.LANDMARKS) {
      for (const lm of KK.LANDMARKS) {
        if (!lm.hasRamp) addObs(lm.x, lm.z, 46);
      }
    }
    if (KK.SAVANNA_REFINERIES) {
      for (const rf of KK.SAVANNA_REFINERIES) addObs(rf.x, rf.z, (rf.radius || 135) + 12);
    }
    if (KK.LORE_SITES && KK.LORE_SITES.ghostCities) {
      for (const gc of KK.LORE_SITES.ghostCities) addObs(gc.x, gc.z, 64);
    }
    if (KK.AIRSTRIPS) {
      for (const a of KK.AIRSTRIPS) {
        const cY = Math.cos(a.yaw || 0), sY = Math.sin(a.yaw || 0);
        const sideOff = a.isInternational ? 140 : 60;
        addObs(a.x + cY * sideOff, a.z - sY * sideOff, a.isInternational ? 95 : 42);
      }
    }
    addObs(-60800, 68200, 64); // EINHEIT Drydock
    if (KK.PEPEL_REACTOR) addObs(KK.PEPEL_REACTOR.cx, KK.PEPEL_REACTOR.cz, 125); // Unit-4 Reactor Complex
    addObs(65200, 85800, 86);  // PT Pindad Factory
    addObs(71600, 58200, 52);  // Gunung Api Geothermal
    addObs(63400, 58100, 62);  // Palma Bay Rubber Works

    if (obstacles.length === 0) return;

    const out = [];
    for (let i = 0; i < this.roadSegments.length; i++) {
      const s = this.roadSegments[i];
      if (s.isCityGrid) { out.push(s); continue; }

      let hitObs = null;
      const halfW = (s.width || 7.4) * 0.5;
      for (let oi = 0; oi < obstacles.length; oi++) {
        const ob = obstacles[oi];
        const pad = ob.r + halfW + 10.0;
        if (ob.x < s.minX - pad || ob.x > s.maxX + pad || ob.z < s.minZ - pad || ob.z > s.maxZ + pad) continue;
        const vx = s.x1 - s.x0, vz = s.z1 - s.z0;
        const l2 = vx * vx + vz * vz || 1;
        const t = Math.max(0, Math.min(1, ((ob.x - s.x0) * vx + (ob.z - s.z0) * vz) / l2));
        const cx = s.x0 + vx * t, cz = s.z0 + vz * t;
        if (Math.hypot(ob.x - cx, ob.z - cz) < pad) {
          hitObs = ob;
          break;
        }
      }

      if (!hitObs) { out.push(s); continue; }

      const pad = hitObs.r + halfW + 12.0;
      const dx = s.x1 - s.x0, dz = s.z1 - s.z0;
      const segLen = Math.hypot(dx, dz) || 1;
      const nx0 = -dz / segLen, nz0 = dx / segLen;
      const midX = (s.x0 + s.x1) * 0.5, midZ = (s.z0 + s.z1) * 0.5;
      const sideSign = ((midX - hitObs.x) * nx0 + (midZ - hitObs.z) * nz0) >= 0 ? 1 : -1;

      const pts = [];
      const subN = 4;
      for (let k = 0; k <= subN; k++) {
        const u = k / subN;
        let px = s.x0 + dx * u, pz = s.z0 + dz * u;
        if (k > 0 && k < subN) {
          const rx = px - hitObs.x, rz = pz - hitObs.z;
          const dist = Math.hypot(rx, rz);
          if (dist < pad) {
            const push = (pad - dist) + 2.0;
            if (dist > 1.0) {
              px += (rx / dist) * push;
              pz += (rz / dist) * push;
            } else {
              px += nx0 * sideSign * push;
              pz += nz0 * sideSign * push;
            }
          }
        }
        pts.push([px, pz]);
      }
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        out.push(Object.assign({}, s, {
          x0: a[0], z0: a[1], x1: b[0], z1: b[1],
          minX: Math.min(a[0], b[0]) - 45, maxX: Math.max(a[0], b[0]) + 45,
          minZ: Math.min(a[1], b[1]) - 45, maxZ: Math.max(a[1], b[1]) + 45
        }));
      }
    }
    this.roadSegments = out;
  },

  _cleanRoadNetwork() {
    const zc = KK.ZOLOTOY_CITY || null;
    const zolRingShieldR = zc ? ((zc.ringRadius || 680) - 6.0) : 0;

    // 1. Hard-block any non-city-grid segment from cutting inside Zolotoy's outer ring road
    //    or coming within 450m of any racetrack perimeter (zero NPC traffic near racetracks!)
    const isTooCloseToTrack = (x, z) => {
      if (this.getDistanceToAnyCircuit && this.getDistanceToAnyCircuit(x, z) < 450) return true;
      if (KK.SMOOTH_TARMAC_ZONES) {
        for (let zi = 0; zi < KK.SMOOTH_TARMAC_ZONES.length; zi++) {
          const tz = KK.SMOOTH_TARMAC_ZONES[zi];
          if (!tz || !tz.isGpCircuit) continue;
          const shieldR = Math.max(tz.rx || 1100, tz.rz || 1100) + 450;
          if (Math.hypot(x - tz.cx, z - tz.cz) < shieldR) return true;
        }
      }
      return false;
    };

    let filtered = [];
    for (let i = 0; i < this.roadSegments.length; i++) {
      const s = this.roadSegments[i];
      if (!s.isCityGrid) {
        const mx = (s.x0 + s.x1) * 0.5, mz = (s.z0 + s.z1) * 0.5;
        if (zc && Math.hypot(mx - zc.cx, mz - zc.cz) < zolRingShieldR) continue;
        if (isTooCloseToTrack(s.x0, s.z0) || isTooCloseToTrack(mx, mz) || isTooCloseToTrack(s.x1, s.z1)) continue;
      }
      filtered.push(s);
    }

    // 2. Deduplicate near-parallel overlapping non-city-grid segments from different roads
    //    (outside town/port/bridgehead junction radii so T-junctions stay intact!)
    const isNearJunction = (mx, mz) => {
      for (let i = 0; i < KK.TOWNS.length; i++) {
        const t = KK.TOWNS[i];
        if (Math.abs(mx - t.x) < 120 && Math.abs(mz - t.z) < 120 && Math.hypot(mx - t.x, mz - t.z) < 120) return true;
      }
      if (this.megaBridge) {
        const mb = this.megaBridge;
        if (Math.hypot(mx - mb.startX, mz - mb.startZ) < 220 || Math.hypot(mx - mb.endX, mz - mb.endZ) < 220) return true;
      }
      return false;
    };

    const kept = [];
    const cell = 120;
    const dupGrid = new Map();
    const keyOf = (ix, iz) => (ix + 32768) * 65536 + (iz + 32768);

    // Sort so city grid and wider/higher-priority highways are kept first
    filtered.sort((a, b) => {
      const pa = (a.isCityGrid ? 10 : (a.priority || 1)) * 100 + (a.width || 6);
      const pb = (b.isCityGrid ? 10 : (b.priority || 1)) * 100 + (b.width || 6);
      return pb - pa;
    });

    for (let i = 0; i < filtered.length; i++) {
      const s = filtered[i];
      const dx = s.x1 - s.x0, dz = s.z1 - s.z0;
      const len = Math.hypot(dx, dz);
      if (len < 0.5) continue;
      const ux = dx / len, uz = dz / len;
      const mx = (s.x0 + s.x1) * 0.5, mz = (s.z0 + s.z1) * 0.5;
      const ix = Math.floor(mx / cell), iz = Math.floor(mz / cell);

      let isDup = false;
      if (!s.isCityGrid && !isNearJunction(mx, mz)) {
        for (let gx = ix - 1; gx <= ix + 1 && !isDup; gx++) {
          for (let gz = iz - 1; gz <= iz + 1 && !isDup; gz++) {
            const bucket = dupGrid.get(keyOf(gx, gz));
            if (!bucket) continue;
            for (let k = 0; k < bucket.length; k++) {
              const o = bucket[k];
              if (o.isCityGrid) continue;
              if (s.roadId && o.roadId && s.roadId === o.roadId) continue;
              // Distance from midpoint of s to segment o
              const ovx = o.x1 - o.x0, ovz = o.z1 - o.z0;
              const ol2 = ovx * ovx + ovz * ovz || 1;
              const t = Math.max(0, Math.min(1, ((mx - o.x0) * ovx + (mz - o.z0) * ovz) / ol2));
              const cx = o.x0 + ovx * t, cz = o.z0 + ovz * t;
              const d = Math.hypot(mx - cx, mz - cz);
              if (d < 36.0) {
                const olen = Math.sqrt(ol2);
                const dot = Math.abs(ux * (ovx / olen) + uz * (ovz / olen));
                if (dot > 0.88) { isDup = true; break; }
              }
            }
          }
        }
      }

      if (!isDup) {
        kept.push(s);
        const k = keyOf(ix, iz);
        let b = dupGrid.get(k);
        if (!b) { b = []; dupGrid.set(k, b); }
        b.push(s);
      }
    }

    this.roadSegments = kept;
  },

  _computeRoadMiterNormals() {
    const segs = this.roadSegments;
    if (!segs || segs.length === 0) return;

    // 1. Initialize raw segment normals
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const dx = s.x1 - s.x0, dz = s.z1 - s.z0;
      const len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len, nz = dx / len;
      s.nx0 = nx; s.nz0 = nz;
      s.nx1 = nx; s.nz1 = nz;
    }

    // 2. Hash endpoints by (roadId, quantized x, z) to average normals across connected joints!
    const epMap = new Map();
    const qKey = (rid, x, z) => `${rid || 0}_${Math.round(x * 2)}_${Math.round(z * 2)}`;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const k0 = qKey(s.roadId, s.x0, s.z0);
      let b0 = epMap.get(k0); if (!b0) { b0 = []; epMap.set(k0, b0); }
      b0.push({ s, end: 0 });
      const k1 = qKey(s.roadId, s.x1, s.z1);
      let b1 = epMap.get(k1); if (!b1) { b1 = []; epMap.set(k1, b1); }
      b1.push({ s, end: 1 });
    }

    for (const list of epMap.values()) {
      if (list.length !== 2) continue;
      const a = list[0], b = list[1];
      const naX = a.end === 0 ? a.s.nx0 : a.s.nx1;
      const naZ = a.end === 0 ? a.s.nz0 : a.s.nz1;
      let nbX = b.end === 0 ? b.s.nx0 : b.s.nx1;
      let nbZ = b.end === 0 ? b.s.nz0 : b.s.nz1;
      // Align normal orientation if segments meet head-to-head or tail-to-tail
      const flip = (a.end === b.end) ? -1 : 1;
      nbX *= flip; nbZ *= flip;
      const dot = naX * nbX + naZ * nbZ;
      if (dot < -0.25) continue; // Only skip near-180 deg U-reversals
      let mx = naX + nbX, mz = naZ + nbZ;
      const ml = Math.hypot(mx, mz);
      if (ml < 0.05) continue;
      mx /= ml; mz /= ml;
      // Tight miter clamp (<= 1.18x) prevents sharp hairpins from warping or spiking outward!
      const cosHalf = Math.max(0.84, mx * naX + mz * naZ);
      const miterScale = Math.min(1.18, 1.0 / cosHalf);
      const fx = mx * miterScale, fz = mz * miterScale;
      if (a.end === 0) { a.s.nx0 = fx; a.s.nz0 = fz; } else { a.s.nx1 = fx; a.s.nz1 = fz; }
      if (b.end === 0) { b.s.nx0 = fx * flip; b.s.nz0 = fz * flip; } else { b.s.nx1 = fx * flip; b.s.nz1 = fz * flip; }
    }
  },

  _buildRoadSpatialGrid() {
    const cell = this._roadGridCell || 500;
    const grid = new Map();
    const segs = this.roadSegments;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      s._idx = i;
      s._qStamp = 0;
      const ix0 = Math.floor(s.minX / cell);
      const ix1 = Math.floor(s.maxX / cell);
      const iz0 = Math.floor(s.minZ / cell);
      const iz1 = Math.floor(s.maxZ / cell);
      for (let ix = ix0; ix <= ix1; ix++) {
        const kx = (ix + 32768) * 65536;
        for (let iz = iz0; iz <= iz1; iz++) {
          const key = kx + (iz + 32768);
          let bucket = grid.get(key);
          if (!bucket) { bucket = []; grid.set(key, bucket); }
          bucket.push(s);
        }
      }
    }
    this._roadGrid = grid;
  },

  _buildRiverNetwork() {
    this.riverSegments = [];
    this.riverSplines = [];
    if (!KK.RIVER_PATHS) return;

    for (const rp of KK.RIVER_PATHS) {
      const pts = rp.pts;
      const chain = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const dist = Math.hypot(b.x - a.x, b.z - a.z);
        // Fine ~100m sampling so rivers faithfully follow valleys without bridging over low terrain!
        const steps = Math.max(6, Math.min(280, Math.ceil(dist / 100)));
        for (let k = 0; k < steps; k++) {
          const t = k / steps;
          let px = a.x + (b.x - a.x) * t;
          let pz = a.z + (b.z - a.z) * t;
          const env = Math.sin(t * Math.PI);
          if (env > 0.05 && dist > 1200) {
            const dx = (b.x - a.x) / dist, dz = (b.z - a.z) / dist;
            const wob = Math.sin(t * Math.PI * 3.0 + i * 1.7) * Math.min(260, dist * 0.032) * env;
            px += -dz * wob; pz += dx * wob;
          }
          chain.push({ x: px, z: pz, y: 0, maxAllowedY: 0 });
        }
      }
      const last = pts[pts.length - 1];
      chain.push({ x: last.x, z: last.z, y: 0, maxAllowedY: 0 });

      // Compute centerH AND flanking left/right bank heights (+/-(hw + 18m)) so water NEVER rises above surrounding banks!
      const bankOff = rp.halfWidth + 18.0;
      const innerBankOff = rp.halfWidth + 8.0;
      for (let k = 0; k < chain.length; k++) {
        const cur = chain[k];
        const prev = chain[Math.max(0, k - 1)];
        const next = chain[Math.min(chain.length - 1, k + 1)];
        let tx = next.x - prev.x, tz = next.z - prev.z;
        const len = Math.hypot(tx, tz) || 1;
        tx /= len; tz /= len;
        const nx = -tz, nz = tx;

        const centerH = this._computeNaturalGroundHeight(cur.x, cur.z);
        const leftH   = this._computeNaturalGroundHeight(cur.x - nx * bankOff, cur.z - nz * bankOff);
        const rightH  = this._computeNaturalGroundHeight(cur.x + nx * bankOff, cur.z + nz * bankOff);
        const leftInH  = this._computeNaturalGroundHeight(cur.x - nx * innerBankOff, cur.z - nz * innerBankOff);
        const rightInH = this._computeNaturalGroundHeight(cur.x + nx * innerBankOff, cur.z + nz * innerBankOff);
        const minBankH = Math.min(centerH, leftH, rightH, leftInH, rightInH);

        cur.maxAllowedY = minBankH - 1.05;
        cur.y = minBankH - 1.35;
      }

      // 3 gentle Laplacian passes, strictly re-clamping <= maxAllowedY EVERY pass so rivers NEVER float above valleys!
      for (let pass = 0; pass < 3; pass++) {
        const nextY = new Float32Array(chain.length);
        nextY[0] = chain[0].y;
        nextY[chain.length - 1] = chain[chain.length - 1].y;
        for (let k = 1; k < chain.length - 1; k++) {
          nextY[k] = chain[k - 1].y * 0.25 + chain[k].y * 0.50 + chain[k + 1].y * 0.25;
        }
        for (let k = 0; k < chain.length; k++) {
          chain[k].y = Math.min(nextY[k], chain[k].maxAllowedY);
        }
      }

      // Gently enforce non-spiking downhill flow while strictly obeying <= maxAllowedY
      for (let pass = 0; pass < 2; pass++) {
        for (let k = 1; k < chain.length - 1; k++) {
          const avgNbr = 0.5 * (chain[k - 1].y + chain[k + 1].y);
          if (chain[k].y > avgNbr + 0.18) {
            chain[k].y = avgNbr + 0.18;
          }
          if (chain[k].y > chain[k].maxAllowedY) {
            chain[k].y = chain[k].maxAllowedY;
          }
        }
      }

      // Smoothly match tributary junction elevation without ever pushing water above banks
      if (this.riverSplines.length > 0) {
        const mainChain = this.riverSplines[0].chain;
        let bestJ = mainChain[0], bestJD = 999999;
        for (const mn of mainChain) {
          const d = Math.hypot(mn.x - chain[0].x, mn.z - chain[0].z);
          if (d < bestJD) { bestJD = d; bestJ = mn; }
        }
        if (bestJD < 350) {
          const targetJ = Math.min(bestJ.y, chain[0].maxAllowedY);
          const deltaY = targetJ - chain[0].y;
          for (let k = 0; k < Math.min(12, chain.length); k++) {
            const blend = 1.0 - k / 12.0;
            chain[k].y = Math.min(chain[k].y + deltaY * blend, chain[k].maxAllowedY);
          }
        }
      }

      this.riverSplines.push({ id: rp.id, halfWidth: rp.halfWidth, depth: rp.depth, chain });
      const pad = rp.halfWidth + 62;
      for (let k = 0; k < chain.length - 1; k++) {
        const p0 = chain[k], p1 = chain[k + 1];
        this.riverSegments.push({
          x0: p0.x, z0: p0.z, y0: p0.y,
          x1: p1.x, z1: p1.z, y1: p1.y,
          minX: Math.min(p0.x, p1.x) - pad, maxX: Math.max(p0.x, p1.x) + pad,
          minZ: Math.min(p0.z, p1.z) - pad, maxZ: Math.max(p0.z, p1.z) + pad,
          halfWidth: rp.halfWidth, depth: rp.depth
        });
      }
    }

    // SNAP ALL SHALLOW RIVER FORDS DIRECTLY ONTO THE EXACT RIVER CENTERLINE + STORE ORIENTATION FOR BANK RAMPS!
    if (KK.RIVER_FORDS && this.riverSegments.length > 0) {
      for (const fd of KK.RIVER_FORDS) {
        let bestD = Infinity, bestX = fd.x, bestZ = fd.z, bestSeg = null;
        for (const seg of this.riverSegments) {
          const dx = seg.x1 - seg.x0, dz = seg.z1 - seg.z0;
          const len2 = dx * dx + dz * dz || 1;
          const t = Math.max(0, Math.min(1, ((fd.x - seg.x0) * dx + (fd.z - seg.z0) * dz) / len2));
          const px = seg.x0 + dx * t, pz = seg.z0 + dz * t;
          const d = Math.hypot(fd.x - px, fd.z - pz);
          if (d < bestD) { bestD = d; bestX = px; bestZ = pz; bestSeg = seg; }
        }
        if (bestD < 1200 && bestSeg) {
          fd.x = bestX; fd.z = bestZ;
          const dx = bestSeg.x1 - bestSeg.x0, dz = bestSeg.z1 - bestSeg.z0;
          const len = Math.hypot(dx, dz) || 1;
          fd._tx = dx / len; fd._tz = dz / len;
          fd._nx = -fd._tz;  fd._nz = fd._tx;
          fd._hw = bestSeg.halfWidth || 22;
        }
      }
    }

    this._buildRiverSpatialGrid();
    this._alignAndAnchorBridges();
  },

  _alignAndAnchorBridges() {
    if (!KK.BRIDGES || this.roadSegments.length === 0) return;

    const segIntersect2D = (ax0, az0, ax1, az1, bx0, bz0, bx1, bz1) => {
      const dax = ax1 - ax0, daz = az1 - az0;
      const dbx = bx1 - bx0, dbz = bz1 - bz0;
      const denom = dax * dbz - daz * dbx;
      if (Math.abs(denom) < 1e-6) return null;
      const qpx = bx0 - ax0, qpz = bz0 - az0;
      const t = (qpx * dbz - qpz * dbx) / denom;
      const u = (qpx * daz - qpz * dax) / denom;
      if (t >= -0.02 && t <= 1.02 && u >= -0.02 && u <= 1.02) {
        const tc = Math.max(0, Math.min(1, t));
        return { x: ax0 + dax * tc, z: az0 + daz * tc };
      }
      return null;
    };

    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    for (const br of KK.BRIDGES) {
      const origX = br.x, origZ = br.z;

      // 1. Collect nearby non-city-grid road segments & river segments within 1400m
      const nearRoads = [];
      for (let i = 0; i < this.roadSegments.length; i++) {
        const s = this.roadSegments[i];
        if (s.isCityGrid || s.isDirtSpur) continue;
        const mx = (s.x0 + s.x1) * 0.5, mz = (s.z0 + s.z1) * 0.5;
        if (Math.abs(mx - origX) < 1500 && Math.abs(mz - origZ) < 1500) nearRoads.push(s);
      }
      const nearRivers = [];
      for (let i = 0; i < this.riverSegments.length; i++) {
        const r = this.riverSegments[i];
        const mx = (r.x0 + r.x1) * 0.5, mz = (r.z0 + r.z1) * 0.5;
        if (Math.abs(mx - origX) < 1500 && Math.abs(mz - origZ) < 1500) nearRivers.push(r);
      }

      // 2. Prefer exact Road x River intersection closest to configured bridge position!
      let snapped = false;
      let bestCrossD = Infinity, crossX = origX, crossZ = origZ, crossRoad = null;
      for (let ri = 0; ri < nearRoads.length; ri++) {
        const rs = nearRoads[ri];
        for (let vi = 0; vi < nearRivers.length; vi++) {
          const vs = nearRivers[vi];
          const hit = segIntersect2D(rs.x0, rs.z0, rs.x1, rs.z1, vs.x0, vs.z0, vs.x1, vs.z1);
          if (hit) {
            const d = Math.hypot(hit.x - origX, hit.z - origZ);
            if (d < bestCrossD && d < 1400) {
              bestCrossD = d;
              crossX = hit.x;
              crossZ = hit.z;
              crossRoad = rs;
            }
          }
        }
      }

      if (crossRoad) {
        br.x = crossX;
        br.z = crossZ;
        br.yaw = Math.atan2(crossRoad.z1 - crossRoad.z0, crossRoad.x1 - crossRoad.x0);
        snapped = true;
      } else {
        // Fallback for dry-ravine bridges (e.g. Razorback Viaduct): snap to nearest road + align yaw!
        let bestD = Infinity, bestX = origX, bestZ = origZ, bestSeg = null;
        for (let i = 0; i < nearRoads.length; i++) {
          const seg = nearRoads[i];
          const dx = seg.x1 - seg.x0, dz = seg.z1 - seg.z0;
          const len2 = dx * dx + dz * dz || 1;
          const t = Math.max(0, Math.min(1, ((origX - seg.x0) * dx + (origZ - seg.z0) * dz) / len2));
          const px = seg.x0 + dx * t, pz = seg.z0 + dz * t;
          const d = Math.hypot(origX - px, origZ - pz);
          if (d < bestD) { bestD = d; bestX = px; bestZ = pz; bestSeg = seg; }
        }
        if (bestSeg && bestD < 1200) {
          br.x = bestX;
          br.z = bestZ;
          br.yaw = Math.atan2(bestSeg.z1 - bestSeg.z0, bestSeg.x1 - bestSeg.x0);
          snapped = true;
        }
      }

      // 3. Bank-to-Bank Dry-Land Anchoring: march along bridge axis until BOTH ends clear river channel!
      const rcMid = this.getRiverChannel(br.x, br.z);
      if (snapped && rcMid.seg && rcMid.dist < (rcMid.seg.halfWidth + 90)) {
        const cosY = Math.cos(br.yaw), sinY = Math.sin(br.yaw);
        const minHalf = Math.max(46, br.length * 0.5);
        const maxHalf = 135;
        const marchToDryBank = (dirSign) => {
          let chosen = minHalf;
          for (let d = 16; d <= maxHalf; d += 4) {
            const px = br.x + cosY * (dirSign * d);
            const pz = br.z + sinY * (dirSign * d);
            const rc = this.getRiverChannel(px, pz);
            const clearOfChannel = (!rc.seg || rc.dist > (rc.seg.halfWidth + 16.0));
            const natH = this._computeNaturalGroundHeight(px, pz);
            const aboveWater = (natH > seaL + 2.0) && (!rc.seg || natH >= rc.waterY + 0.8);
            if (clearOfChannel && aboveWater) {
              chosen = Math.max(minHalf, d + 4.0);
              break;
            }
            chosen = Math.max(minHalf, d);
          }
          return Math.min(maxHalf, chosen);
        };

        const backDist = marchToDryBank(-1);
        const fwdDist  = marchToDryBank(1);
        const shift = (fwdDist - backDist) * 0.5;
        br.x += cosY * shift;
        br.z += sinY * shift;
        const newLen = Math.max(br.length, Math.ceil(backDist + fwdDist));
        br.length = newLen;
        br.plankCount = Math.max(br.plankCount || 20, Math.round(newLen / 5.2));
      }
    }
  },

  _buildRiverSpatialGrid() {
    const cell = this._riverGridCell || 500;
    const grid = new Map();
    const segs = this.riverSegments;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const ix0 = Math.floor(s.minX / cell);
      const ix1 = Math.floor(s.maxX / cell);
      const iz0 = Math.floor(s.minZ / cell);
      const iz1 = Math.floor(s.maxZ / cell);
      for (let ix = ix0; ix <= ix1; ix++) {
        const kx = (ix + 32768) * 65536;
        for (let iz = iz0; iz <= iz1; iz++) {
          const key = kx + (iz + 32768);
          let bucket = grid.get(key);
          if (!bucket) { bucket = []; grid.set(key, bucket); }
          bucket.push(s);
        }
      }
    }
    this._riverGrid = grid;
  },

  _getRiverChannelInto(gx, gz, out) {
    let bestD = 999999, bestSeg = null, bestCx = gx, bestCz = gz, bestWaterY = -9999;
    let segs;
    if (this._riverGrid) {
      const cell = this._riverGridCell;
      const ix = Math.floor(gx / cell);
      const iz = Math.floor(gz / cell);
      segs = this._riverGrid.get((ix + 32768) * 65536 + (iz + 32768));
    } else {
      segs = this.riverSegments;
    }
    if (segs) {
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        if (gx < s.minX || gx > s.maxX || gz < s.minZ || gz > s.maxZ) continue;
        const vx = s.x1 - s.x0, vz = s.z1 - s.z0;
        const l2 = vx * vx + vz * vz;
        let t = l2 > 0 ? ((gx - s.x0) * vx + (gz - s.z0) * vz) / l2 : 0;
        t = Math.max(0, Math.min(1, t));
        const cx = s.x0 + vx * t, cz = s.z0 + vz * t;
        const d = Math.hypot(gx - cx, gz - cz);
        if (d < bestD) {
          bestD = d; bestSeg = s; bestCx = cx; bestCz = cz;
          bestWaterY = s.y0 + t * (s.y1 - s.y0);
        }
      }
    }
    out.dist = bestD; out.seg = bestSeg; out.cx = bestCx; out.cz = bestCz; out.waterY = bestWaterY;
    return out;
  },

  getRiverChannel(gx, gz) {
    return this._getRiverChannelInto(gx, gz, { dist: 999999, seg: null, cx: gx, cz: gz, waterY: -9999 });
  },

  _getRiverFordInfoInto(gx, gz, out) {
    if (!KK.RIVER_FORDS) {
      out.blend = 0; out.depth = 4.5; out.ford = null;
      return out;
    }
    let maxB = 0, bestDepth = 0.48, bestFord = null;
    for (let i = 0; i < KK.RIVER_FORDS.length; i++) {
      const fd = KK.RIVER_FORDS[i];
      const dx = gx - fd.x, dz = gz - fd.z;
      const hw = fd._hw || 24;
      const maxReach = Math.max(fd.radius + 26, hw + 68);
      if (dx > maxReach || dx < -maxReach || dz > maxReach || dz < -maxReach) continue;

      let b = 0;
      if (fd._tx !== undefined) {
        // Oriented ford footprint: wide along-river crossing + full graded bank ramps out to hw + 52m on BOTH banks!
        const along = Math.abs(dx * fd._tx + dz * fd._tz);
        const across = Math.abs(dx * fd._nx + dz * fd._nz);
        const innerAlong = fd.radius * 0.65;
        const outerAlong = fd.radius + 24.0;
        const innerAcross = hw + 52.0;
        const outerAcross = hw + 68.0;
        if (along < outerAlong && across < outerAcross) {
          const uA = along <= innerAlong ? 1.0 : Math.max(0, 1.0 - (along - innerAlong) / (outerAlong - innerAlong));
          const uC = across <= innerAcross ? 1.0 : Math.max(0, 1.0 - (across - innerAcross) / (outerAcross - innerAcross));
          const sA = uA * uA * (3 - 2 * uA);
          const sC = uC * uC * (3 - 2 * uC);
          b = sA * sC;
        }
      } else {
        const d = Math.hypot(dx, dz);
        const outer = fd.radius + 26;
        if (d < outer) {
          const u = d <= fd.radius ? 1.0 : Math.max(0, 1.0 - (d - fd.radius) / 26.0);
          b = u * u * (3 - 2 * u);
        }
      }
      if (b > maxB) { maxB = b; bestDepth = fd.depth; bestFord = fd; }
    }
    out.blend = maxB; out.depth = bestDepth; out.ford = bestFord;
    return out;
  },

  getRiverFordInfo(gx, gz) {
    return this._getRiverFordInfoInto(gx, gz, { blend: 0, depth: 4.5, ford: null });
  },

  _getLakeWobble(rv, rIdx, ang) {
    return rv.isSavannaLake ? (1.0 + 0.055 * Math.sin(ang * 3.0 + rIdx) + 0.035 * Math.cos(ang * 5.0 - rIdx * 1.7)) : 1.0;
  },

  _getLakeWaterY(rv) {
    if (rv._cachedWaterY !== undefined) return rv._cachedWaterY;
    const cY = Math.cos(rv.yaw || 0), sY = Math.sin(rv.yaw || 0);
    let minRim = this.getBaseHeight(rv.x, rv.z);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const lx = Math.cos(a) * rv.rx * 0.98;
      const lz = Math.sin(a) * rv.rz * 0.98;
      const wx = rv.x + lx * cY - lz * sY;
      const wz = rv.z + lx * sY + lz * cY;
      const bh = this.getBaseHeight(wx, wz);
      if (bh < minRim) minRim = bh;
    }
    rv._cachedWaterY = minRim - 0.45;
    return rv._cachedWaterY;
  },

  getWaterSurfaceAt(gx, gz) {
    let wy = -9999;
    const rc = this.getRiverChannel(gx, gz);
    if (rc.seg && rc.dist < rc.seg.halfWidth + 4.5) wy = Math.max(wy, rc.waterY);
    for (let i = 0; i < KK.RIVERS.length; i++) {
      const rv = KK.RIVERS[i];
      const dx = gx - rv.x, dz = gz - rv.z;
      const maxR = Math.max(rv.rx, rv.rz) + 25;
      if (Math.abs(dx) > maxR || Math.abs(dz) > maxR) continue;
      const c = Math.cos(-rv.yaw), s = Math.sin(-rv.yaw);
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      const wob = this._getLakeWobble(rv, i, Math.atan2(lz, lx));
      const eRx = rv.rx * wob, eRz = rv.rz * wob;
      if ((lx * lx) / (eRx * eRx) + (lz * lz) / (eRz * eRz) < 1.02) {
        wy = Math.max(wy, this._getLakeWaterY(rv));
      }
    }
    return wy;
  },

  _getNearestRoadInto(gx, gz, out) {
    let bestDist = 999999, bestSeg = null, bestCx = gx, bestCz = gz;
    let segs = this._activeRoadSegs;
    if (!segs) {
      if (this._roadGrid) {
        const cell = this._roadGridCell;
        const ix = Math.floor(gx / cell);
        const iz = Math.floor(gz / cell);
        segs = this._roadGrid.get((ix + 32768) * 65536 + (iz + 32768));
      } else {
        segs = this.roadSegments;
      }
    }
    if (segs) {
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        if (gx < s.minX || gx > s.maxX || gz < s.minZ || gz > s.maxZ) continue;
        const vx = s.x1 - s.x0, vz = s.z1 - s.z0;
        const len2 = vx * vx + vz * vz;
        let t = len2 > 0 ? ((gx - s.x0) * vx + (gz - s.z0) * vz) / len2 : 0;
        t = Math.max(0, Math.min(1, t));
        const cx = s.x0 + vx * t, cz = s.z0 + vz * t;
        const d = Math.hypot(gx - cx, gz - cz);
        if (d < bestDist) { bestDist = d; bestSeg = s; bestCx = cx; bestCz = cz; }
      }
    }
    out.dist = bestDist; out.seg = bestSeg; out.cx = bestCx; out.cz = bestCz;
    return out;
  },

  getNearestRoad(gx, gz) {
    return this._getNearestRoadInto(gx, gz, { dist: 999999, seg: null, cx: gx, cz: gz });
  },

  _getPotholeCellData(ix, iz) {
    const rnd = this.hash2(ix + 911, iz - 404);
    if (rnd < 0.42) return null;
    const cell = 13.0;
    const px = (ix + 0.25 + this.hash2(ix + 17, iz) * 0.5) * cell;
    const pz = (iz + 0.25 + this.hash2(ix, iz + 29) * 0.5) * cell;
    if (px * px + pz * pz < 5625) return null; // < 75m from HQ
    const rad = 1.2 + this.hash2(ix + 7, iz + 13) * 1.45;
    const maxDepth = 0.20 + this.hash2(ix - 3, iz + 88) * 0.24;
    return { px, pz, rad, maxDepth };
  },

  _isPotholeEligible(px, pz, hHint = null) {
    const rChk = this._getNearestRoadInto(px, pz, this._roadOut);
    if (!rChk.seg || rChk.seg.isModernHwy || rChk.seg.isCityGrid || rChk.dist > rChk.seg.width * 0.48) return false;
    for (let ti = 0; ti < KK.TOWNS.length; ti++) {
      const tw = KK.TOWNS[ti];
      const dxT = px - tw.x, dzT = pz - tw.z;
      if (dxT < 58 && dxT > -58 && dzT < 58 && dzT > -58 && (dxT * dxT + dzT * dzT) < 3025) return false;
    }
    const bHit = this.getBridgeInfo(px, pz);
    if (bHit && (bHit.onDeck || bHit.abutmentBlend > 0.15)) return false;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const hP = hHint !== null ? hHint : this.getBaseHeight(px, pz);
    if (hP < seaL + 0.6 || hP > 185) return false;
    const bP = this.getBiomeWeights(px, pz);
    if ((bP.arctic || 0) > 0.45) return false;
    return true;
  },

  getPotholeDepth(gx, gz, roadDist, seg, hHint = null) {
    if (seg && (seg.isModernHwy || seg.isCityGrid || roadDist > seg.width * 0.60)) return 0;
    const cell = 13.0;
    const ix = Math.floor(gx / cell), iz = Math.floor(gz / cell);
    const data = this._getPotholeCellData(ix, iz);
    if (!data) return 0;
    const dx = gx - data.px, dz = gz - data.pz;
    const dSq = dx * dx + dz * dz;
    if (dSq >= data.rad * data.rad) return 0;
    if (!this._isPotholeEligible(data.px, data.pz, hHint)) return 0;
    return data.maxDepth * (1 - dSq / (data.rad * data.rad));
  },

  getBridgeRngStats(br, idx) {
    const tDef = KK.BRIDGE_TYPES[br.style] || KK.BRIDGE_TYPES.rickety_wood;
    const r = this.hashBridge(idx * 97 + 13, 773);
    const mult = br.style === "concrete" ? (0.95 + r * 0.30) : (0.76 + r * 0.56);
    const maxKg = Math.round((br.baseMaxMassKg * mult) / 100) * 100;
    let cond = "SOLID", accent = "#1b7a43";
    if (br.style === "concrete") {
      cond = mult > 1.1 ? "REINFORCED" : "HEAVY SLAB"; accent = "#1b6ca8";
    } else if (mult >= 1.14) { cond = "STURDY"; accent = "#1b7a43"; }
    else if (mult >= 0.96) { cond = "WORN"; accent = "#b36b00"; }
    else if (mult >= 0.85) { cond = "CREAKY"; accent = "#cc4400"; }
    else { cond = "SKETCHY!"; accent = "#b81d24"; }
    return { tDef, mult, maxKg, cond, accent };
  },

  getBridgeInfo(gx, gz) {
    for (let i = 0; i < KK.BRIDGES.length; i++) {
      const br = KK.BRIDGES[i];
      const dx = gx - br.x, dz = gz - br.z;
      const halfL = br.length * 0.5;
      const halfW = br.width * 0.5;
      const abutLen = 42.0;
      const latRavineMax = 112.0;
      // Generous radial bound so NEITHER abutment NOR ravine EVER gets clipped by a square box!
      const maxReach = Math.max(halfL + abutLen + 20.0, latRavineMax + 20.0);
      if (Math.abs(dx) > maxReach || Math.abs(dz) > maxReach) continue;

      const c = Math.cos(-br.yaw), s = Math.sin(-br.yaw);
      const lx = dx * c - dz * s; // along bridge (-halfL to +halfL)
      const lz = dx * s + dz * c; // across bridge width
      const absLx = Math.abs(lx);
      const absLz = Math.abs(lz);

      const bObj = this.bridgeMeshes.get(br.id);
      const startY = bObj ? bObj.startY : this.getBaseHeight(br.x - Math.cos(br.yaw) * (halfL + 12), br.z - Math.sin(br.yaw) * (halfL + 12));
      const endY = bObj ? bObj.endY : this.getBaseHeight(br.x + Math.cos(br.yaw) * (halfL + 12), br.z + Math.sin(br.yaw) * (halfL + 12));
      const tAlong = Math.max(0, Math.min(1, (lx + halfL) / br.length));
      const deckYAt = startY + tAlong * (endY - startY);

      // 1. C1-Smooth Approach Abutment Embankment (ZERO sudden cliff step at bank lip!)
      //    - absLx in [halfL-10 .. halfL-1]: smoothstep 0 -> 1 tucked safely UNDER bridge span
      //    - absLx in [halfL-1  .. halfL+6]: solid flat 1.0 locked to exact startY / endY!
      //    - absLx in [halfL+6  .. halfL+6+abutLen]: smoothstep 1 -> 0 into natural road!
      let abutmentBlend = 0;
      const abutmentTargetY = lx < 0 ? startY : endY;
      if (absLx >= halfL - 10.0 && absLx <= halfL + 6.0 + abutLen && absLz <= halfW + 16.0) {
        let sA = 1.0;
        if (absLx < halfL - 1.0) {
          const uA = (absLx - (halfL - 10.0)) / 9.0;
          sA = uA * uA * (3.0 - 2.0 * uA);
        } else if (absLx > halfL + 6.0) {
          const uA = 1.0 - (absLx - (halfL + 6.0)) / abutLen;
          sA = uA * uA * (3.0 - 2.0 * uA);
        }
        let sL = 1.0;
        if (absLz > halfW + 3.0) {
          const uL = 1.0 - (absLz - (halfW + 3.0)) / 13.0;
          sL = uL * uL * (3.0 - 2.0 * uL);
        }
        abutmentBlend = sA * sL;
      }

      // 2. Smooth Ravine Carving strictly underneath the open bridge span
      let ravineDrop = 0;
      const carveHalfL = halfL - 4.0;
      if (absLx < carveHalfL && absLz < latRavineMax) {
        const uX = 1.0 - absLx / carveHalfL;
        const sX = uX * uX * (3.0 - 2.0 * uX);
        const uZ = absLz <= 35.0 ? 1.0 : Math.max(0.0, 1.0 - (absLz - 35.0) / (latRavineMax - 35.0));
        const sZ = uZ * uZ * (3.0 - 2.0 * uZ);
        ravineDrop = br.ravineDepth * sX * sZ;
      }

      // Generous +1.5m longitudinal & +0.4m lateral deck overlap into solid abutments!
      const onDeck = absLx <= (halfL + 1.5) && absLz <= (halfW + 0.40);
      if (onDeck || abutmentBlend > 0.002 || ravineDrop > 0.02) {
        let plankIdx = -1, plankIntact = false;
        const tDef = KK.BRIDGE_TYPES[br.style] || KK.BRIDGE_TYPES.rickety_wood;
        if (onDeck) {
          plankIdx = Math.floor(((lx + halfL) / br.length) * br.plankCount);
          plankIdx = Math.max(0, Math.min(br.plankCount - 1, plankIdx));
          const isEndLip = (plankIdx === 0 || plankIdx === br.plankCount - 1);
          plankIntact = (!tDef.breakable || isEndLip) ? true : !(bObj && bObj.broken.has(plankIdx));
        }
        return {
          bridge: br, bridgeObj: bObj, tDef,
          onDeck, plankIdx, plankIntact, deckYAt,
          abutmentBlend, abutmentTargetY, ravineDrop, lx, lz
        };
      }
    }
    return null;
  },

  _buildBridges() {
    // Clear any previously built bridges (supports live LAN seed re-sync!)
    for (const bObj of this.bridgeMeshes.values()) {
      this.rootGroup.remove(bObj.group);
    }
    this.bridgeMeshes.clear();

    const matBarrierRed = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.72 });
    const matBarrierWht = new THREE.MeshStandardMaterial({ color: 0xe6ebef, roughness: 0.75 });
    const matDarkSteel  = new THREE.MeshStandardMaterial({ color: 0x363d44, roughness: 0.58, metalness: 0.62 });
    const matDeckSteel  = new THREE.MeshStandardMaterial({ color: 0x4b535c, roughness: 0.75, metalness: 0.45 });
    const matAsphalt    = new THREE.MeshStandardMaterial({ color: 0x3b3f44, roughness: 0.90 });
    const matHeavyLog   = new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.93 });

    for (let bIdx = 0; bIdx < KK.BRIDGES.length; bIdx++) {
      const br = KK.BRIDGES[bIdx];
      const rngStats = this.getBridgeRngStats(br, bIdx);
      br.effectiveMaxMassKg = rngStats.maxKg;
      br.conditionLabel = rngStats.cond;

      const halfL = br.length * 0.5;
      const halfW = br.width * 0.5;
      const cosY = Math.cos(br.yaw), sinY = Math.sin(br.yaw);

      // Sample natural river bank heights just beyond each bridge abutment!
      const endAX = br.x - cosY * (halfL + 12), endAZ = br.z - sinY * (halfL + 12);
      const endBX = br.x + cosY * (halfL + 12), endBZ = br.z + sinY * (halfL + 12);

      // Guarantee deck clears river surface cleanly!
      const rcMid = this.getRiverChannel(br.x, br.z);
      const minClearY = rcMid.seg ? (rcMid.waterY + 2.65) : -9999;
      const startY = Math.max(this.getBaseHeight(endAX, endAZ), minClearY);
      const endY   = Math.max(this.getBaseHeight(endBX, endBZ), minClearY);
      const midY   = (startY + endY) * 0.5;
      const slopePitch = Math.atan2(endY - startY, br.length);
      const slopeScale = 1.0 / Math.max(0.75, Math.cos(slopePitch)); // Compensates cos(pitch) so bridge spans EXACTLY -halfL..+halfL!

      const grp = new THREE.Group();
      grp.position.set(br.x, midY, br.z);
      grp.rotation.order = "YXZ";
      grp.rotation.y = -br.yaw;

      // Inner deck subgroup tilted to EXACT slope from startY (-halfL) to endY (+halfL)!
      const deckGrp = new THREE.Group();
      deckGrp.rotation.z = slopePitch;
      deckGrp.scale.x = slopeScale;
      grp.add(deckGrp);

      // 1. SOLID CONCRETE/STONE APPROACH ABUTMENTS EMBEDDED INTO BOTH BANKS (Zero visual gaps!)
      const abutMat = (br.style === "rickety_wood" || br.style === "timber_wellmade") ? this.matConcrete : this.matConcrete;
      for (const sideSign of [-1, 1]) {
        const ax = sideSign * (halfL + 4.0);
        const abBlock = new THREE.Mesh(new THREE.BoxGeometry(11.5, 10.0, br.width + 3.0), abutMat);
        abBlock.position.set(ax, -5.02, 0);
        abBlock.receiveShadow = true;
        deckGrp.add(abBlock);
        // Flush flat concrete approach slab extending 8m onto the graded bank road!
        const apron = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.36, br.width + 0.8), matAsphalt);
        apron.position.set(sideSign * (halfL + 3.8), -0.18, 0);
        apron.receiveShadow = true;
        deckGrp.add(apron);

        // Concrete wing-walls flaring into the river banks!
        for (const wz of [-1, 1]) {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.5, 0.7), abutMat);
          wing.position.set(sideSign * (halfL + 5.8), -1.6, wz * (halfW + 1.4));
          wing.rotation.y = -sideSign * wz * 0.25;
          deckGrp.add(wing);
        }

        // 3D Roadside Bridge Weight-Limit & Condition Signboard at BOTH entrances!
        if (KK.SettlementBuilder) {
          const tons = (rngStats.maxKg / 1000).toFixed(1);
          const signTex = KK.SettlementBuilder.createBridgeSignTexture(
            br.name, rngStats.tDef.label, tons, rngStats.cond, rngStats.accent
          );
          const signMat = new THREE.MeshBasicMaterial({ map: signTex });
          const sGrp = new THREE.Group();
          sGrp.position.set(sideSign * (halfL + 6.5), 0, -sideSign * (halfW + 2.0));
          sGrp.rotation.y = sideSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 3.6, 6), matDarkSteel);
          post.position.y = 1.8; sGrp.add(post);
          const board = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.25, 0.14), [
            matDarkSteel, matDarkSteel, matDarkSteel, matDarkSteel, signMat, signMat
          ]);
          board.position.y = 3.2; sGrp.add(board);
          deckGrp.add(sGrp);
        }
      }

      // 2. SUPPORT PIERS / PILINGS GOING DEEP INTO THE RIVERBED
      const pierCount = Math.max(4, Math.floor(br.length / 24));
      const pilingMat = br.style === "concrete" ? this.matConcrete : (br.style === "steel_truss" ? matDarkSteel : this.matWoodDark);
      for (let pi = 0; pi < pierCount; pi++) {
        const px = -halfL * 0.82 + (pi / Math.max(1, pierCount - 1)) * (br.length * 0.82);
        const pierH = br.ravineDepth + 18;
        if (br.style === "concrete") {
          const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, pierH, br.width * 0.88), this.matConcrete);
          pier.position.set(px, -pierH * 0.5 - 0.5, 0);
          deckGrp.add(pier);
        } else {
          for (const pz of [-halfW * 0.78, halfW * 0.78]) {
            const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, pierH, 6), pilingMat);
            pil.position.set(px, -pierH * 0.5 - 0.3, pz);
            deckGrp.add(pil);
          }
        }
      }

      // 3. STYLE-SPECIFIC SUPERSTRUCTURE & RAILINGS
      const beamMat = br.style === "concrete" ? this.matConcrete : (br.style === "steel_truss" ? matDarkSteel : (br.style === "timber_wellmade" ? matHeavyLog : this.matWoodDark));
      const beamGeo = new THREE.BoxGeometry(br.length + 4, br.style === "concrete" ? 0.85 : 0.55, br.style === "concrete" ? 0.8 : 0.45);
      for (const side of [-1, 1]) {
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.set(0, br.style === "concrete" ? -0.45 : -0.35, side * (halfW * 0.85));
        deckGrp.add(beam);
      }

      if (br.style === "concrete") {
        // Heavy Concrete Jersey Barriers with Red/White Reflective Hazard Stripes!
        const segCount = 12;
        const segL = br.length / segCount;
        for (let i = 0; i < segCount; i++) {
          const sx = -halfL + (i + 0.5) * segL;
          for (const side of [-1, 1]) {
            const curb = new THREE.Mesh(new THREE.BoxGeometry(segL * 0.96, 0.95, 0.42), (i % 2 === 0) ? matBarrierWht : matBarrierRed);
            curb.position.set(sx, 0.48, side * (halfW + 0.16));
            deckGrp.add(curb);
          }
        }
      } else if (br.style === "steel_truss") {
        // Tall Bolted Steel Truss Cage with Diagonal Braces & Overhead Beams!
        const bays = 8;
        const bayL = br.length / bays;
        for (let i = 0; i <= bays; i++) {
          const tx = -halfL + i * bayL;
          for (const side of [-1, 1]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.2, 0.32), matDarkSteel);
            post.position.set(tx, 2.6, side * (halfW + 0.18));
            deckGrp.add(post);
          }
          const topCross = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, br.width + 0.6), matDarkSteel);
          topCross.position.set(tx, 5.15, 0);
          deckGrp.add(topCross);
        }
        for (const side of [-1, 1]) {
          const topChord = new THREE.Mesh(new THREE.BoxGeometry(br.length, 0.32, 0.32), matDarkSteel);
          topChord.position.set(0, 5.15, side * (halfW + 0.18));
          deckGrp.add(topChord);
          const lowGuard = new THREE.Mesh(new THREE.BoxGeometry(br.length, 0.32, 0.18), this.matRustSteel);
          lowGuard.position.set(0, 0.85, side * (halfW + 0.14));
          deckGrp.add(lowGuard);
        }
      } else if (br.style === "timber_wellmade") {
        // Stout Heavy Timber Guardrails & Vertical Wheel-Guide Curbs!
        for (let i = 0; i <= 12; i++) {
          const px = -halfL + (i / 12) * br.length;
          for (const side of [-1, 1]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.35, 0.24), matHeavyLog);
            post.position.set(px, 0.68, side * (halfW + 0.12));
            deckGrp.add(post);
          }
        }
        for (const side of [-1, 1]) {
          const railTop = new THREE.Mesh(new THREE.BoxGeometry(br.length, 0.18, 0.16), matHeavyLog);
          railTop.position.set(0, 1.25, side * (halfW + 0.12));
          deckGrp.add(railTop);
          const wheelCurb = new THREE.Mesh(new THREE.BoxGeometry(br.length, 0.26, 0.24), this.matWood);
          wheelCurb.position.set(0, 0.14, side * (halfW - 0.10));
          deckGrp.add(wheelCurb);
        }
      } else {
        // Rickety Rotten Wood: Crooked uneven fence posts & slack wire!
        for (let i = 0; i <= 10; i++) {
          const px = -halfL * 0.96 + (i / 10) * br.length * 0.96;
          for (const side of [-1, 1]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.35, 0.18), this.matWoodDark);
            post.position.set(px, 0.65, side * (halfW + 0.05));
            post.rotation.z = (this.hash2(i * 11 + bIdx, side + 5) - 0.5) * 0.28;
            deckGrp.add(post);
          }
        }
      }

      // 4. DECK SLABS / PLANKS (Flush top surface at y = 0.0 inside deckGrp!)
      const plankLen = br.length / br.plankCount;
      const gapMult = br.style === "concrete" ? 1.01 : (br.style === "steel_truss" ? 0.99 : (br.style === "timber_wellmade" ? 0.97 : 0.92));
      const plankThick = br.style === "concrete" ? 0.42 : 0.26;
      const plankGeo = new THREE.BoxGeometry(plankLen * gapMult, plankThick, br.width);
      const planks = [], plankSag = new Float32Array(br.plankCount);

      for (let p = 0; p < br.plankCount; p++) {
        const px = -halfL + (p + 0.5) * plankLen;
        let pMat = (p % 2 === 0) ? this.matWood : this.matWoodDark;
        if (br.style === "concrete") pMat = matAsphalt;
        else if (br.style === "steel_truss") pMat = (p % 2 === 0) ? matDeckSteel : this.matRustSteel;
        else if (br.style === "timber_wellmade") pMat = (p % 2 === 0) ? matHeavyLog : this.matWood;

        const m = new THREE.Mesh(plankGeo, pMat);
        m.position.set(px, -plankThick * 0.5, 0);
        m.castShadow = true; m.receiveShadow = true;
        m.userData.dynamic = true;
        deckGrp.add(m);
        planks.push(m);
      }

      this.rootGroup.add(grp);
      this.bridgeMeshes.set(br.id, {
        group: grp,
        deckGrp,
        data: br,
        tDef: rngStats.tDef,
        startY,
        endY,
        deckY: midY,
        slopePitch,
        plankThick,
        planks,
        plankSag,
        broken: new Set()
      });
    }
  },

  applyBridgeSeed(newBridgeSeed) {
    if (typeof newBridgeSeed !== "number" || newBridgeSeed === this.bridgeRngSeed) return;
    this.bridgeRngSeed = newBridgeSeed;
    // Rebuild bridge visual/RNG stats ONLY — terrainSeed stays permanently locked at 404911!
    this._buildBridges();
  },

  stressBridgePlank(bridgeId, plankIdx, totalMassKg, speedMs, dt) {
    const bObj = this.bridgeMeshes.get(bridgeId);
    if (!bObj || bObj.broken.has(plankIdx)) return false;
    const br = bObj.data;
    const tDef = bObj.tDef || KK.BRIDGE_TYPES.rickety_wood;
    const safeMass = br.effectiveMaxMassKg || br.baseMaxMassKg || 4000;

    // Never snap end-abutment transition slabs (0 and plankCount-1) so there's NEVER a gap at the bank!
    const isEndLip = (plankIdx === 0 || plankIdx === br.plankCount - 1);
    const dynamicLoad = totalMassKg * (1.0 + Math.max(0, speedMs - 4.5) * 0.08);
    const ratio = dynamicLoad / safeMass;

    // Dynamic visible sag proportional to bridge type!
    const targetSag = Math.min(0.34, Math.max(0.0, ratio * 0.13 * tDef.sagMult));
    bObj.plankSag[plankIdx] += (targetSag - bObj.plankSag[plankIdx]) * Math.min(1, dt * 10);
    const mesh = bObj.planks[plankIdx];
    if (mesh) mesh.position.y = -bObj.plankThick * 0.5 - bObj.plankSag[plankIdx];

    if (!tDef.breakable || isEndLip) return false;

    if (ratio > 1.04 && Math.random() < (ratio - 0.96) * dt * 2.4) {
      this.breakPlank(bridgeId, plankIdx);
      return true;
    }
    return false;
  },

  breakPlank(bridgeId, plankIdx) {
    const bObj = this.bridgeMeshes.get(bridgeId);
    if (!bObj || bObj.broken.has(plankIdx)) return;
    if (bObj.tDef && !bObj.tDef.breakable) return;
    if (plankIdx <= 0 || plankIdx >= bObj.planks.length - 1) return;
    bObj.broken.add(plankIdx);
    if (bObj.planks[plankIdx]) bObj.planks[plankIdx].visible = false;
  },

  repairAllBridges() {
    for (const bObj of this.bridgeMeshes.values()) {
      bObj.broken.clear(); bObj.plankSag.fill(0);
      for (const m of bObj.planks) { m.visible = true; m.position.y = -bObj.plankThick * 0.5; }
    }
  },

  _buildRivers() {
    // 1. Continuous 3D River Ribbon Meshes along both Great Krasnaya River splines!
    for (const sp of this.riverSplines) {
      const ch = sp.chain;
      if (ch.length < 2) continue;
      const hwBase = sp.halfWidth;
      const positions = new Float32Array(ch.length * 2 * 3);
      const indices = [];

      // TUCK WATER RIBBON EDGES NEATLY INSIDE CARVED BANKS (waterY is strictly below surrounding terrain!)
      const findBankEdge = (cx, cz, waterY, dirX, dirZ) => {
        let dist = hwBase * 0.65;
        const maxDist = hwBase + 26.0;
        while (dist < maxDist) {
          const th = this.getTerrainInfo(cx + dirX * dist, cz + dirZ * dist, false).height;
          if (th > waterY + 0.35) break;
          dist += 2.0;
        }
        return Math.min(hwBase + 28.0, dist + 3.0);
      };

      for (let i = 0; i < ch.length; i++) {
        const cur = ch[i], prev = ch[Math.max(0, i - 1)], next = ch[Math.min(ch.length - 1, i + 1)];
        let tx = next.x - prev.x, tz = next.z - prev.z;
        const len = Math.hypot(tx, tz) || 1;
        tx /= len; tz /= len;
        const nx = -tz, nz = tx;

        const wLeft  = findBankEdge(cur.x, cur.z, cur.y, -nx, -nz);
        const wRight = findBankEdge(cur.x, cur.z, cur.y,  nx,  nz);

        const base = i * 6;
        positions[base + 0] = cur.x - nx * wLeft;  positions[base + 1] = cur.y; positions[base + 2] = cur.z - nz * wLeft;
        positions[base + 3] = cur.x + nx * wRight; positions[base + 4] = cur.y; positions[base + 5] = cur.z + nz * wRight;
        if (i < ch.length - 1) {
          const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
          indices.push(a, c, b, b, c, d);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      geo.computeBoundingSphere();
      const ribbon = new THREE.Mesh(geo, this.matWater);
      ribbon.receiveShadow = false;
      ribbon.frustumCulled = true;
      this.rootGroup.add(ribbon);
      this.waterMeshes.push(ribbon);
    }

    // 2. Isolated Oasis/Swamp Water Fords & Organic Contoured Zolotoy Savanna Lakes (#15)
    for (let rIdx = 0; rIdx < KK.RIVERS.length; rIdx++) {
      const rv = KK.RIVERS[rIdx];
      const wy = this._getLakeWaterY(rv);
      const cY = Math.cos(rv.yaw || 0), sY = Math.sin(rv.yaw || 0);
      if (rv.isSavannaLake) {
        const lGrp = new THREE.Group();
        const shoreMat = new THREE.MeshStandardMaterial({ color: 0xcab07b, roughness: 0.94 });
        for (let k = 0; k < 26; k++) {
          const ang = (k / 26) * Math.PI * 2;
          const wobble = 1.0 + 0.055 * Math.sin(ang * 3.0 + rIdx) + 0.035 * Math.cos(ang * 5.0 - rIdx * 1.7);
          const lx = Math.cos(ang) * rv.rx * wobble * 1.05;
          const lz = Math.sin(ang) * rv.rz * wobble * 1.05;
          const sx = rv.x + lx * cY - lz * sY;
          const sz = rv.z + lx * sY + lz * cY;
          const sy = this.getTerrainInfo(sx, sz, false).height;
          if (sy < wy + 0.1) continue;
          if (k % 3 === 0) {
            const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.40, 4.6, 6), this.matAcaciaBark);
            trk.position.set(sx, sy + 2.2, sz); lGrp.add(trk);
            const cnp = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 2.0, 1.3, 8), this.matAcaciaLeaf);
            cnp.position.set(sx, sy + 4.9, sz); lGrp.add(cnp);
          } else if (k % 3 === 1) {
            const reed = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.1, 5), this.matAcaciaLeaf);
            reed.position.set(sx, sy + 0.9, sz); lGrp.add(reed);
          } else {
            const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 + (k % 2) * 0.5, 0), shoreMat);
            rock.scale.set(1.3, 0.55, 1.1);
            rock.position.set(sx, sy + 0.25, sz); lGrp.add(rock);
          }
        }
        this.rootGroup.add(lGrp);
      }
      const segs = rv.isSavannaLake ? 48 : 32;
      const shape = new THREE.Shape();
      for (let sI = 0; sI <= segs; sI++) {
        const ang = (sI / segs) * Math.PI * 2;
        const wobble = this._getLakeWobble(rv, rIdx, ang);
        const px = Math.cos(ang) * rv.rx * wobble * 0.99;
        const py = -Math.sin(ang) * rv.rz * wobble * 0.99;
        if (sI === 0) shape.moveTo(px, py); else shape.lineTo(px, py);
      }
      const geo = new THREE.ShapeGeometry(shape, 1);
      // Rotate -PI/2 around X: maps (px, -pz, 0) -> (px, 0, +pz) AND normal (0,0,+1) -> (0,+1,0) facing UP toward sky/sun!
      geo.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(geo, this.matWater);
      m.position.set(rv.x, wy, rv.z); m.rotation.y = -(rv.yaw || 0);
      this.rootGroup.add(m); this.waterMeshes.push(m);
    }

    // 3. Visual Red/White Depth-Gauge Guide Poles Flanking Entry & Exit Ramps on BOTH Banks of every Shallow Ford!
    if (KK.RIVER_FORDS) {
      const matPoleW = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.65 });
      const matPoleR = new THREE.MeshBasicMaterial({ color: 0xff3b3b });
      const matFordBeacon = new THREE.MeshBasicMaterial({ color: 0x38d9f5, transparent: true, opacity: 0.38 });
      const geoPoleW = new THREE.CylinderGeometry(0.14, 0.16, 3.6, 6);
      const geoBandR = new THREE.CylinderGeometry(0.165, 0.165, 0.55, 6);
      for (const fd of KK.RIVER_FORDS) {
        const rc = this.getRiverChannel(fd.x, fd.z);
        const hw = (rc.seg ? rc.seg.halfWidth : (fd._hw || 22));
        const nx = fd._nx !== undefined ? fd._nx : 0;
        const nz = fd._nz !== undefined ? fd._nz : 1;
        const tx = fd._tx !== undefined ? fd._tx : 1;
        const tz = fd._tz !== undefined ? fd._tz : 0;
        const fGrp = new THREE.Group();
        fGrp.position.set(fd.x, 0, fd.z);

        // Place inner water-edge guide poles & outer bank-ramp entry poles cleanly on actual graded ramp terrain!
        const laneHalf = Math.min(18, Math.max(12, fd.radius * 0.34));
        const bankRows = [hw + 3.5, hw + 22.0];
        for (const side of [-1, 1]) {
          for (const span of bankRows) {
            for (const off of [-laneHalf, laneHalf]) {
              const px = nx * side * span + tx * off;
              const pz = nz * side * span + tz * off;
              const py = this.getTerrainInfo(fd.x + px, fd.z + pz, false).height;
              const pole = new THREE.Mesh(geoPoleW, matPoleW);
              pole.position.set(px, py + 1.75, pz); fGrp.add(pole);
              const tip1 = new THREE.Mesh(geoBandR, matPoleR);
              tip1.position.set(px, py + 3.15, pz); fGrp.add(tip1);
              const tip2 = new THREE.Mesh(geoBandR, matPoleR);
              tip2.position.set(px, py + 2.05, pz); fGrp.add(tip2);
            }
          }
          // Subtle cyan locator beacon on outer ramp shoulder on each bank
          const bx = nx * side * (hw + 22.0) + tx * laneHalf;
          const bz = nz * side * (hw + 22.0) + tz * laneHalf;
          const by = this.getTerrainInfo(fd.x + bx, fd.z + bz, false).height;
          const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 16, 6), matFordBeacon);
          bcn.position.set(bx, by + 8.0, bz);
          fGrp.add(bcn);
        }
        this.rootGroup.add(fGrp);
      }
    }
  },

  _initRoadRibbonMaterials() {
    const makeRoadTex = (variant) => {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext("2d");
      ctx.scale(0.5, 0.5);

      let seed = variant.length * 9137 + variant.charCodeAt(0) * 131 + variant.charCodeAt(variant.length - 1) * 53;
      const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

      if (variant === "smooth" || variant === "smooth4" || variant === "smooth6") {
        ctx.fillStyle = "#22262d";
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 4800; i++) {
          const v = 28 + Math.floor(rnd() * 24);
          ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
          ctx.fillRect(rnd() * 512, rnd() * 512, 2, 2);
        }
        // Solid crisp white outer shoulder lines
        ctx.fillStyle = "#eef2f6";
        ctx.fillRect(20, 0, 9, 512);
        ctx.fillRect(483, 0, 9, 512);

        if (variant === "smooth") {
          // 2-lane highway: tire tracks + dashed yellow center divider
          ctx.fillStyle = "rgba(10,12,16,0.22)";
          ctx.fillRect(96, 0, 46, 512);
          ctx.fillRect(164, 0, 44, 512);
          ctx.fillRect(304, 0, 44, 512);
          ctx.fillRect(370, 0, 46, 512);
          ctx.fillStyle = "#ffd166";
          for (let y = 16; y < 512; y += 96) {
            ctx.fillRect(250, y, 12, 54);
          }
        } else if (variant === "smooth4") {
          // 4-lane expressway: 2 lanes each way, double-yellow center + dashed white lane dividers
          ctx.fillStyle = "rgba(10,12,16,0.20)";
          for (const tx of [68, 178, 304, 412]) ctx.fillRect(tx, 0, 34, 512);
          ctx.fillStyle = "#ffd166";
          ctx.fillRect(247, 0, 6, 512);
          ctx.fillRect(259, 0, 6, 512);
          ctx.fillStyle = "rgba(238,242,246,0.90)";
          for (let y = 18; y < 512; y += 96) {
            ctx.fillRect(136, y, 7, 50);
            ctx.fillRect(369, y, 7, 50);
          }
        } else {
          // 6-lane grand boulevard: 3 lanes each way, double-yellow median + 4 dashed white lane dividers
          ctx.fillStyle = "rgba(10,12,16,0.20)";
          for (const tx of [54, 128, 202, 286, 360, 434]) ctx.fillRect(tx, 0, 26, 512);
          ctx.fillStyle = "#ffd166";
          ctx.fillRect(248, 0, 5, 512);
          ctx.fillRect(259, 0, 5, 512);
          ctx.fillStyle = "rgba(238,242,246,0.92)";
          for (let y = 18; y < 512; y += 96) {
            ctx.fillRect(102, y, 6, 48);
            ctx.fillRect(176, y, 6, 48);
            ctx.fillRect(330, y, 6, 48);
            ctx.fillRect(404, y, 6, 48);
          }
        }
      } else if (variant === "pothole") {
        ctx.fillStyle = "#363a3e";
        ctx.fillRect(0, 0, 512, 512);
        const gL = ctx.createLinearGradient(0, 0, 58, 0);
        gL.addColorStop(0, "rgba(118,104,84,0.85)"); gL.addColorStop(1, "rgba(118,104,84,0)");
        ctx.fillStyle = gL; ctx.fillRect(0, 0, 58, 512);
        const gR = ctx.createLinearGradient(512, 0, 454, 0);
        gR.addColorStop(0, "rgba(118,104,84,0.85)"); gR.addColorStop(1, "rgba(118,104,84,0)");
        ctx.fillStyle = gR; ctx.fillRect(454, 0, 58, 512);
        for (let i = 0; i < 4200; i++) {
          const v = 42 + Math.floor(rnd() * 34);
          ctx.fillStyle = `rgb(${v},${v},${v - 2})`;
          ctx.fillRect(rnd() * 512, rnd() * 512, 2.5, 2.5);
        }
        ctx.fillStyle = "rgba(32,34,38,0.58)";
        for (let p = 0; p < 5; p++) {
          ctx.fillRect(64 + rnd() * 300, rnd() * 440, 45 + rnd() * 75, 34 + rnd() * 60);
        }
        ctx.strokeStyle = "rgba(16,17,19,0.72)";
        ctx.lineWidth = 2.2;
        for (let c = 0; c < 9; c++) {
          ctx.beginPath();
          let cx = 50 + rnd() * 412, cy = rnd() * 512;
          ctx.moveTo(cx, cy);
          for (let s = 0; s < 6; s++) {
            cx += (rnd() - 0.5) * 44; cy += (rnd() - 0.5) * 44;
            ctx.lineTo(cx, cy);
          }
          ctx.stroke();
        }
        // Worn dashed center divider & subtle edge wear (NO fake circles — real 3D potholes are placed at exact physics coords!)
        ctx.fillStyle = "rgba(218,215,204,0.56)";
        for (let y = 24; y < 512; y += 112) {
          ctx.fillRect(251, y, 10, 48);
        }
        ctx.fillStyle = "rgba(18,20,24,0.22)";
        ctx.fillRect(110, 0, 48, 512);
        ctx.fillRect(354, 0, 48, 512);
      } else if (variant === "bad") {
        ctx.fillStyle = "#4b392a";
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 4200; i++) {
          const v = Math.floor(rnd() * 28);
          ctx.fillStyle = `rgb(${64 + v},${48 + Math.floor(v * 0.7)},${34 + Math.floor(v * 0.5)})`;
          ctx.fillRect(rnd() * 512, rnd() * 512, 3, 3);
        }
        // Deep muddy wheel ruts & shattered Soviet concrete slab chunks (NO fake random hole circles!)
        ctx.fillStyle = "rgba(32,20,12,0.72)";
        ctx.fillRect(108, 0, 68, 512);
        ctx.fillRect(336, 0, 68, 512);
        ctx.fillStyle = "rgba(84,88,90,0.68)";
        for (let s = 0; s < 10; s++) {
          ctx.fillRect(48 + rnd() * 340, rnd() * 460, 38 + rnd() * 62, 26 + rnd() * 44);
        }
      } else if (variant === "dirt") {
        ctx.fillStyle = "#8a7352";
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 4500; i++) {
          const v = Math.floor((rnd() - 0.5) * 34);
          ctx.fillStyle = `rgb(${138 + v},${115 + Math.floor(v * 0.8)},${82 + Math.floor(v * 0.6)})`;
          ctx.fillRect(rnd() * 512, rnd() * 512, 3, 3);
        }
        ctx.fillStyle = "rgba(92,74,50,0.48)";
        ctx.fillRect(112, 0, 62, 512);
        ctx.fillRect(338, 0, 62, 512);
        ctx.fillStyle = "rgba(158,140,108,0.45)";
        ctx.fillRect(220, 0, 72, 512);
      } else if (variant === "snow") {
        ctx.fillStyle = "#cfdbe4";
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 3600; i++) {
          const v = 195 + Math.floor(rnd() * 45);
          ctx.fillStyle = `rgb(${v - 8},${v},${v + 8})`;
          ctx.fillRect(rnd() * 512, rnd() * 512, 3, 3);
        }
        ctx.fillStyle = "rgba(68,78,88,0.68)";
        ctx.fillRect(116, 0, 56, 512);
        ctx.fillRect(340, 0, 56, 512);
        ctx.fillStyle = "rgba(42,48,54,0.45)";
        ctx.fillRect(128, 0, 32, 512);
        ctx.fillRect(352, 0, 32, 512);
      } else {
        ctx.fillStyle = "#b8bec4";
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 2400; i++) {
          const v = 168 + Math.floor(rnd() * 28);
          ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
          ctx.fillRect(rnd() * 512, rnd() * 512, 2, 2);
        }
        ctx.strokeStyle = "rgba(74,80,86,0.55)";
        ctx.lineWidth = 4;
        for (let y = 0; y < 512; y += 128) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(256, 512); ctx.stroke();
        ctx.fillStyle = "#8a9199";
        ctx.fillRect(0, 0, 32, 512);
        ctx.fillRect(480, 0, 32, 512);
      }

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 2;
      return tex;
    };

    // Lightweight MeshLambertMaterial (huge FPS boost on integrated GPUs vs full PBR road ribbons!)
    const makeMat = (variant) => new THREE.MeshLambertMaterial({
      map: makeRoadTex(variant),
      vertexColors: true,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4
    });

    this.roadMats = {
      smooth:   makeMat("smooth",   0.82),
      smooth4:  makeMat("smooth4",  0.82),
      smooth6:  makeMat("smooth6",  0.82),
      pothole:  makeMat("pothole",  0.90),
      bad:      makeMat("bad",      0.95),
      dirt:     makeMat("dirt",     0.94),
      snow:     makeMat("snow",     0.78),
      sidewalk: makeMat("sidewalk", 0.86)
    };

    // 3-Tier Depth-Varied Pothole Atlas (768x256: [0]=Shallow Cracked, [1]=Medium Gravel Crater, [2]=Deep Mud/Water Sinkhole)
    const pcv = document.createElement("canvas");
    pcv.width = 768; pcv.height = 256;
    const pctx = pcv.getContext("2d");
    pctx.clearRect(0, 0, 768, 256);

    const drawJaggedLoop = (cx, cy, baseR, amp1, amp2, seedOff) => {
      pctx.beginPath();
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2;
        const r = baseR + Math.sin(i * 3.7 + seedOff) * amp1 + Math.cos(i * 5.3 - seedOff) * amp2;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (i === 0) pctx.moveTo(x, y); else pctx.lineTo(x, y);
      }
      pctx.closePath();
    };

    // --- TIER 0 (x=128): SHALLOW — Alligator-cracked / chipped surface patch ---
    pctx.save();
    drawJaggedLoop(128, 128, 92, 9, 6, 0.4);
    const g0 = pctx.createRadialGradient(128, 128, 12, 128, 128, 102);
    g0.addColorStop(0, "rgba(42,38,34,0.88)");
    g0.addColorStop(0.62, "rgba(74,70,66,0.78)");
    g0.addColorStop(0.88, "rgba(132,128,120,0.45)");
    g0.addColorStop(1, "rgba(132,128,120,0)");
    pctx.fillStyle = g0;
    pctx.fill();
    pctx.strokeStyle = "rgba(18,16,14,0.82)";
    pctx.lineWidth = 2.4;
    for (let c = 0; c < 9; c++) {
      const a = c * 0.71 + 0.2;
      pctx.beginPath();
      pctx.moveTo(128 + Math.cos(a) * 10, 128 + Math.sin(a) * 10);
      pctx.lineTo(128 + Math.cos(a + 0.14) * 54, 128 + Math.sin(a + 0.14) * 54);
      pctx.lineTo(128 + Math.cos(a - 0.1) * 96, 128 + Math.sin(a - 0.1) * 96);
      pctx.stroke();
    }
    pctx.restore();

    // --- TIER 1 (x=384): MEDIUM — Broken asphalt rim + dark crushed gravel crater ---
    pctx.save();
    drawJaggedLoop(384, 128, 104, 11, 7, 1.8);
    pctx.fillStyle = "rgba(154,146,132,0.86)";
    pctx.fill();
    drawJaggedLoop(384, 128, 86, 10, 6, 1.8);
    const g1 = pctx.createRadialGradient(384, 128, 10, 384, 128, 92);
    g1.addColorStop(0, "rgba(22,18,14,0.96)");
    g1.addColorStop(0.58, "rgba(46,38,30,0.94)");
    g1.addColorStop(0.88, "rgba(76,66,54,0.88)");
    g1.addColorStop(1, "rgba(110,102,92,0.5)");
    pctx.fillStyle = g1;
    pctx.fill();
    pctx.strokeStyle = "rgba(16,14,12,0.85)";
    pctx.lineWidth = 3.0;
    pctx.stroke();
    for (let g = 0; g < 36; g++) {
      const ga = g * 2.399, gr = (g / 36) * 62;
      pctx.fillStyle = (g % 3 === 0) ? "rgba(132,120,104,0.88)" : "rgba(68,54,40,0.88)";
      pctx.fillRect(384 + Math.cos(ga) * gr - 3, 128 + Math.sin(ga) * gr - 2, 6, 4);
    }
    pctx.restore();

    // --- TIER 2 (x=640): DEEP — Severe torn-asphalt Oblast sinkhole with muddy water pit ---
    pctx.save();
    drawJaggedLoop(640, 128, 112, 12, 8, 3.1);
    pctx.fillStyle = "rgba(172,162,144,0.92)";
    pctx.fill();
    drawJaggedLoop(640, 128, 94, 11, 7, 3.1);
    const g2 = pctx.createRadialGradient(640, 128, 6, 640, 128, 96);
    g2.addColorStop(0, "rgba(12,18,24,0.98)");
    g2.addColorStop(0.45, "rgba(28,34,38,0.96)");
    g2.addColorStop(0.76, "rgba(62,46,30,0.95)");
    g2.addColorStop(0.95, "rgba(118,108,94,0.90)");
    g2.addColorStop(1, "rgba(118,108,94,0)");
    pctx.fillStyle = g2;
    pctx.fill();
    pctx.strokeStyle = "rgba(10,10,12,0.92)";
    pctx.lineWidth = 4.0;
    pctx.stroke();
    pctx.fillStyle = "rgba(125,172,205,0.32)";
    pctx.beginPath();
    pctx.ellipse(630, 118, 28, 16, -0.35, 0, Math.PI * 2);
    pctx.fill();
    pctx.strokeStyle = "rgba(22,20,18,0.85)";
    pctx.lineWidth = 2.6;
    for (let c = 0; c < 8; c++) {
      const a = c * 0.785 + 0.15;
      pctx.beginPath();
      pctx.moveTo(640 + Math.cos(a) * 88, 128 + Math.sin(a) * 88);
      pctx.lineTo(640 + Math.cos(a + 0.08) * 118, 128 + Math.sin(a + 0.08) * 118);
      pctx.stroke();
    }
    pctx.restore();

    const pTex = new THREE.CanvasTexture(pcv);
    pTex.anisotropy = 2;
    this.matPotholeDecal = new THREE.MeshLambertMaterial({
      map: pTex,
      transparent: true,
      alphaTest: 0.08,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -10,
      polygonOffsetUnits: -10
    });

    // Clean Zolotoy City Asphalt Intersection Box Cap (hides clashing lane lines at urban crossings!)
    const icv = document.createElement("canvas");
    icv.width = 256; icv.height = 256;
    const ictx = icv.getContext("2d");
    ictx.fillStyle = "#22262d";
    ictx.fillRect(0, 0, 256, 256);
    let isd = 3391;
    const irnd = () => { isd = (Math.imul(isd, 1664525) + 1013904223) >>> 0; return isd / 4294967296; };
    for (let i = 0; i < 1800; i++) {
      const v = 28 + Math.floor(irnd() * 22);
      ictx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ictx.fillRect(irnd() * 256, irnd() * 256, 2, 2);
    }
    // Crisp white perimeter stop-bar & subtle intersection box ring
    ictx.strokeStyle = "rgba(238,242,246,0.72)";
    ictx.lineWidth = 6;
    ictx.setLineDash([12, 10]);
    ictx.beginPath(); ictx.arc(128, 128, 114, 0, Math.PI * 2); ictx.stroke();
    ictx.setLineDash([]);
    const iTex = new THREE.CanvasTexture(icv);
    iTex.anisotropy = 4;
    this.matCityIntersection = new THREE.MeshLambertMaterial({
      map: iTex,
      polygonOffset: true,
      polygonOffsetFactor: -6,
      polygonOffsetUnits: -6
    });
    this.geoCityIntersection = new THREE.CircleGeometry(1.0, 24);
    this.geoCityIntersection.rotateX(-Math.PI * 0.5);

    // Soft Feathered Countryside & Ring-Road Asphalt Junction Apron (NO hard circle rim or city stripes!)
    const rjCv = document.createElement("canvas");
    rjCv.width = 256; rjCv.height = 256;
    const rjCtx = rjCv.getContext("2d");
    rjCtx.clearRect(0, 0, 256, 256);
    const rjGrad = rjCtx.createRadialGradient(128, 128, 42, 128, 128, 124);
    rjGrad.addColorStop(0.0, "rgba(62, 64, 67, 0.98)");
    rjGrad.addColorStop(0.62, "rgba(66, 67, 69, 0.94)");
    rjGrad.addColorStop(0.84, "rgba(68, 68, 68, 0.45)");
    rjGrad.addColorStop(1.0, "rgba(68, 68, 68, 0.0)");
    rjCtx.fillStyle = rjGrad;
    rjCtx.fillRect(0, 0, 256, 256);
    let rjs = 7717;
    const rjr = () => { rjs = (Math.imul(rjs, 1664525) + 1013904223) >>> 0; return rjs / 4294967296; };
    for (let i = 0; i < 1400; i++) {
      const a = rjr() * Math.PI * 2, rad = Math.sqrt(rjr()) * 98;
      const v = 50 + Math.floor(rjr() * 28);
      rjCtx.fillStyle = `rgba(${v},${v},${v - 2},0.35)`;
      rjCtx.fillRect(128 + Math.cos(a) * rad, 128 + Math.sin(a) * rad, 2, 2);
    }
    rjCtx.strokeStyle = "rgba(38, 40, 42, 0.24)";
    rjCtx.lineWidth = 10;
    rjCtx.beginPath(); rjCtx.arc(128, 128, 56, 0, Math.PI * 2); rjCtx.stroke();
    const rjTex = new THREE.CanvasTexture(rjCv);
    rjTex.anisotropy = 2;
    this.matRuralIntersection = new THREE.MeshLambertMaterial({
      map: rjTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -7,
      polygonOffsetUnits: -7
    });

    // Clean Town Square Asphalt Plaza Disc (eliminates ugly overlapping intersections in town centers!)
    const tcv = document.createElement("canvas");
    tcv.width = 512; tcv.height = 512;
    const tctx = tcv.getContext("2d");
    tctx.fillStyle = "#343940";
    tctx.fillRect(0, 0, 512, 512);
    let ts = 7711;
    const trnd = () => { ts = (Math.imul(ts, 1664525) + 1013904223) >>> 0; return ts / 4294967296; };
    for (let i = 0; i < 4000; i++) {
      const v = 42 + Math.floor(trnd() * 26);
      tctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
      tctx.fillRect(trnd() * 512, trnd() * 512, 2.5, 2.5);
    }
    // Outer concrete curb border ring + subtle central roundabout marking
    tctx.strokeStyle = "#9aa2ab";
    tctx.lineWidth = 18;
    tctx.beginPath(); tctx.arc(256, 256, 244, 0, Math.PI * 2); tctx.stroke();
    tctx.strokeStyle = "rgba(230,224,200,0.45)";
    tctx.lineWidth = 5;
    tctx.setLineDash([18, 14]);
    tctx.beginPath(); tctx.arc(256, 256, 175, 0, Math.PI * 2); tctx.stroke();
    tctx.setLineDash([]);
    const tTex = new THREE.CanvasTexture(tcv);
    tTex.anisotropy = 4;
    this.matTownPlaza = new THREE.MeshLambertMaterial({
      map: tTex,
      polygonOffset: true,
      polygonOffsetFactor: -5,
      polygonOffsetUnits: -5
    });
    this.geoTownPlaza = new THREE.CircleGeometry(38.0, 28);
    this.geoTownPlaza.rotateX(-Math.PI * 0.5);
  }
});
