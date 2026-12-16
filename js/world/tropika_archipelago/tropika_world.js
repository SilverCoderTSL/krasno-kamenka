// Auto-modularized from js/world.js
window.KK = window.KK || {};

Object.assign(KK.World.prototype, {
  _buildTropikaArchipelagoWorld() {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const matBasalt = new THREE.MeshStandardMaterial({ color: 0x36383b, roughness: 0.94 });
    const matCamo   = new THREE.MeshStandardMaterial({ color: 0x3b5332, roughness: 0.92, side: THREE.DoubleSide });
    const matVine   = new THREE.MeshStandardMaterial({ color: 0x226b2e, roughness: 0.88, side: THREE.DoubleSide });
    const matWood   = new THREE.MeshStandardMaterial({ color: 0x6e4b2c, roughness: 0.94 });
    const matWoodDk = new THREE.MeshStandardMaterial({ color: 0x452d18, roughness: 0.96 });
    const matBamboo = new THREE.MeshStandardMaterial({ color: 0x76a83a, roughness: 0.78 });
    const matRust   = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.88, metalness: 0.42 });
    const matSilver = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.72 });
    const matConc   = new THREE.MeshStandardMaterial({ color: 0x7e8488, roughness: 0.88 });
    const matOlive  = new THREE.MeshStandardMaterial({ color: 0x43543a, roughness: 0.82 });
    const matSand   = new THREE.MeshStandardMaterial({ color: 0xa89268, roughness: 0.94 });
    const matTarp   = new THREE.MeshStandardMaterial({ color: 0x1e6091, roughness: 0.85 });
    const matTarpR  = new THREE.MeshStandardMaterial({ color: 0xb5342a, roughness: 0.85 });
    const matRubber = new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.92 });
    const matLamp   = new THREE.MeshBasicMaterial({ color: 0xffe49c });
    const matCyan   = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const matRed    = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const matSteam  = new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.36, depthWrite: false });
    const matSulfur = new THREE.MeshBasicMaterial({ color: 0xe6e878, transparent: true, opacity: 0.34, depthWrite: false });

    // Reusable helper: spawn ANY real vehicle grounded cleanly on sloped terrain (zero red jacks, solid collider!)
    const spawnWorldMilVehicle = (vid, paintHex, wx, wz, yawY) => {
      if (!KK.VehicleBuilder || !KK.createDefaultVehicleState || !KK.VEHICLES || !KK.VEHICLES[vid]) return;
      try {
        const spec = KK.VEHICLES[vid];
        const vst = KK.createDefaultVehicleState(vid);
        vst.paintColor = paintHex;
        const rig = KK.VehicleBuilder.buildVehicle(vid, vst, false, true);
        if (!rig || !rig.root) return;
        rig.root.traverse((o) => { if (o.isMesh) o.castShadow = false; });
        if (rig.wheelAssemblies) {
          for (const wa of rig.wheelAssemblies) {
            if (wa.strutMesh) { wa.strutMesh.visible = false; if (wa.strutMesh.parent) wa.strutMesh.parent.remove(wa.strutMesh); }
            if (wa.armMesh)   { wa.armMesh.visible = false;   if (wa.armMesh.parent) wa.armMesh.parent.remove(wa.armMesh); }
          }
        }
        if (rig.chassis) rig.chassis.position.y = -0.34;
        if (rig.updateVisuals) {
          try { rig.updateVisuals(0.016, { rideHeight: 0, speedKmh: 0, steerAngle: 0, engineRunning: false, headlightsOn: false, dirtLevel: 0.22 }); } catch (_) {}
        }
        if (rig.wheelAssemblies) {
          for (const wa of rig.wheelAssemblies) {
            if (wa.strutMesh) wa.strutMesh.visible = false;
            if (wa.armMesh) wa.armMesh.visible = false;
          }
        }
        let minWB = -0.5;
        if (spec.wheels && spec.wheels.length > 0) {
          let minY = Infinity;
          for (const w of spec.wheels) if (w.y < minY) minY = w.y;
          minWB = minY - (spec.wheelRadius || 0.45);
        }
        const hl = (spec.bodyLen || 5.0) * 0.40, hw = (spec.bodyWidth || 2.3) * 0.42;
        const cV = Math.cos(yawY), sV = Math.sin(yawY);
        const hF = this.getTerrainInfo(wx + sV * hl, wz + cV * hl, false).height;
        const hB = this.getTerrainInfo(wx - sV * hl, wz - cV * hl, false).height;
        const hR = this.getTerrainInfo(wx + cV * hw, wz - sV * hw, false).height;
        const hL = this.getTerrainInfo(wx - cV * hw, wz + sV * hw, false).height;
        const hAvg = (hF + hB + hR + hL) * 0.25;
        rig.root.rotation.order = "YXZ";
        rig.root.rotation.set(-Math.atan2(hF - hB, hl * 2), yawY, Math.atan2(hL - hR, hw * 2));
        rig.root.position.set(wx, hAvg - minWB - 0.06, wz);
        if (rig.cockpitGrp) rig.cockpitGrp.visible = false;
        rig.root.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
        if (KK.mergeStaticGroup) KK.mergeStaticGroup(rig.root, null, { castShadow: false, receiveShadow: false });
        this.rootGroup.add(rig.root);
        this._addOrientedBoxCollider(wx, wz, hAvg - 2, hAvg + 3.4, (spec.bodyWidth || 2.4) + 0.3, (spec.bodyLen || 5.2) + 0.3, yawY, spec.name || "Pindad Vehicle");
      } catch (_) {}
    };

    const islTrop = KK.ISLANDS && KK.ISLANDS[1];
    this.tropikaSteamPuffs = [];
    this.tropikaWarungs = [];
    this.volcanicVents = [];

    // ------------------------------------------------------------------------
    // 1A. 4 CAMOUFLAGED VOLCANIC LAVA-TUBE CLIFF BATTERIES ("THE GREEN WALL")
    // ------------------------------------------------------------------------
    if (islTrop) {
      for (let bi = 0; bi < 4; bi++) {
        const ang = 0.65 + bi * 1.55;
        const ux = Math.cos(ang), uz = Math.sin(ang);
        let bx = islTrop.cx + ux * 11000, bz = islTrop.cz + uz * 9800, by = seaL + 10;
        for (let t = 0.72; t <= 0.94; t += 0.02) {
          const tx = islTrop.cx + ux * (islTrop.rx * t), tz = islTrop.cz + uz * (islTrop.rz * t);
          const h = this._computeNaturalGroundHeight(tx, tz);
          if (h > seaL + 4.5) { bx = tx; bz = tz; by = h; }
          else break;
        }
        const yaw = Math.atan2(ux, uz);
        const g = new THREE.Group();
        g.position.set(bx, by, bz);
        g.rotation.y = yaw;
        // Volcanic basalt lava-tube cave mouth + draped jungle camo net & hanging vines!
        const cave = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 12.5, 16, 8, 1, false, 0, Math.PI), matBasalt);
        cave.rotation.z = Math.PI * 0.5; cave.rotation.y = Math.PI * 0.5; cave.position.set(0, 1.0, 0); g.add(cave);
        const camoNet = new THREE.Mesh(new THREE.BoxGeometry(22, 0.35, 18), matCamo);
        camoNet.position.set(0, 10.6, 2.5); camoNet.rotation.x = 0.24; g.add(camoNet);
        for (let v = -8; v <= 8; v += 3.2) {
          const vine = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.25), matVine);
          vine.position.set(v, 7.6, 11.2); g.add(vine);
        }
        // Concealed Twin Coastal Guns + Anti-Monster Missile Pod!
        for (const gx of [-2.4, 2.4]) {
          const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 14.5, 8), matOlive);
          gun.rotation.x = Math.PI * 0.5 - 0.10; gun.position.set(gx, 4.6, 11.5); g.add(gun);
        }
        const pod = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, 4.8), matOlive);
        pod.position.set(5.8, 5.2, 7.2); pod.rotation.x = -0.32; g.add(pod);
        this.rootGroup.add(g);
        this._addOrientedBoxCollider(bx, bz, by - 4, by + 12, 22, 18, yaw, "Camouflaged Lava-Tube Battery");
      }
    }

    // ------------------------------------------------------------------------
    // 1B. 6 STILT SEA-WATCH TOWERS ("MENARA PANTAU") IN TURQUOISE SHALLOWS!
    // ------------------------------------------------------------------------
    const watchSpots = [
      [56800, 52000], [59200, 50200], [55400, 56200],
      [56200, 62800], [57800, 66200], [63000, 74500]
    ];
    for (const [wx, wz] of watchSpots) {
      const g = new THREE.Group();
      g.position.set(wx, seaL, wz);
      for (const sx of [-2.4, 2.4]) {
        for (const sz of [-2.4, 2.4]) {
          const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 16, 6), matWoodDk);
          stilt.position.set(sx, 5.0, sz); g.add(stilt);
        }
      }
      const deck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, 6.6), matWood);
      deck.position.y = 12.8; g.add(deck);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.2, 4.6), matWood);
      cabin.position.y = 14.6; g.add(cabin);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.5, 2.2, 4), matRust);
      roof.rotation.y = Math.PI * 0.25; roof.position.y = 17.3; g.add(roof);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 7.5, 5), matSilver);
      mast.position.set(1.8, 20.5, 1.8); g.add(mast);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.45, 6, 6), matLamp);
      lamp.position.set(0, 15.6, 2.6); g.add(lamp);
      this.rootGroup.add(g);
    }

    // ------------------------------------------------------------------------
    // 1C. 4 RIGGED MOUNTAIN SWITCHBACK AMBUSH REVETMENTS (Harimau & Komodo Nests!)
    // ------------------------------------------------------------------------
    const ambushSpots = [
      { x: 66850, z: 59480, yaw: -2.2, vid: "harimau",       paint: "#3b4d30" },
      { x: 71420, z: 63920, yaw: -2.5, vid: "komodo_turret", paint: "#3d5234" },
      { x: 73150, z: 57620, yaw:  2.4, vid: "harimau",       paint: "#3b4d30" },
      { x: 75480, z: 64350, yaw: -1.8, vid: "komodo_recon",  paint: "#46593b" }
    ];
    for (const ab of ambushSpots) {
      const ay = this.getTerrainInfo(ab.x, ab.z, false).height;
      const g = new THREE.Group();
      g.position.set(ab.x, ay, ab.z);
      g.rotation.y = ab.yaw;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.5, 1.2), matSand);
      wall.position.set(0, 0.6, 4.2); g.add(wall);
      const net = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 7.6), matCamo);
      net.position.set(0, 3.8, 0); g.add(net);
      for (const px of [-3.4, 3.4]) {
        for (const pz of [-3.4, 3.4]) {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 4.2, 5), matBamboo);
          p.position.set(px, 1.9, pz); g.add(p);
        }
      }
      this.rootGroup.add(g);
      spawnWorldMilVehicle(ab.vid, ab.paint, ab.x, ab.z, ab.yaw);
    }


    // ------------------------------------------------------------------------
    // 1D. INCONSISTENT INDONESIAN HIGHLAND SHORTCUTS: SELECTIVE MOUNTAIN TUNNELS
    //     & BLASTED BASALT ROCK CUTS (Sparse, uneven infrastructure — not everywhere!)
    // ------------------------------------------------------------------------
    this.tropikaTunnels = [
      // 1. Terowongan Gunung Api — directly on [15,23] Desa Kabut <-> Desa Lereng Api volcano ridge highway!
      {
        id: "terowongan_gunung_api",
        name: "Terowongan Gunung Api (340m Volcano Shortcut)",
        x: 71300, z: 59700, yaw: 2.444,
        length: 340, width: 11.4, height: 6.8,
        lining: "patched_concrete", litRatio: 0.60,
        signTop: "TEROWONGAN GUNUNG API • 340M",
        signSub: "JALUR PINTAS LERENG API • LAMPU NYALAKAN!"
      },
      // 2. Terowongan Kabut — directly on [15,24] Desa Kabut <-> Bukit Bambu central highland pass!
      {
        id: "terowongan_kabut",
        name: "Terowongan Kabut (320m Highland Bore)",
        x: 72500, z: 63200, yaw: 1.277,
        length: 320, width: 11.0, height: 6.6,
        lining: "raw_basalt", litRatio: 0.40,
        signTop: "TEROWONGAN KABUT • 320M",
        signSub: "JALUR PINTAS BUKIT BAMBU • HATI-HATI LICIN"
      },
      // 3. Terowongan Danau Merah — directly on [24,16] Bukit Bambu <-> Danau Merah caldera rim pass!
      {
        id: "terowongan_danau_merah",
        name: "Terowongan Danau Merah (260m Caldera Bore)",
        x: 77200, z: 66800, yaw: 0.494,
        length: 260, width: 11.4, height: 6.8,
        lining: "patched_concrete", litRatio: 0.75,
        signTop: "TEROWONGAN DANAU MERAH • 260M",
        signSub: "JALUR PINTAS KALDERA • BATAS 60 KM/JAM"
      }
    ];

    this.tropikaRockCuts = [
      // 1. Belah Bukit Sawah Pass (narrow blasted basalt trench bypassing steep switchback crest)
      {
        id: "cut_sawah_pass",
        name: "Tebing Belah Sawah Pass",
        x: 66420, z: 59080, yaw: 0.70,
        length: 145, width: 10.5, wallH: 13.5, finished: false
      },
      // 2. Jalan Belah Lereng Api (deep volcanic rock cut with partial concrete retaining blocks)
      {
        id: "cut_lereng_api",
        name: "Jalan Belah Lereng Api",
        x: 73420, z: 57920, yaw: 1.42,
        length: 170, width: 11.4, wallH: 16.0, finished: true
      },
      // 3. Celahan Bukit Bambu (cramped single-lane rock cut with bamboo poles & fallen scree)
      {
        id: "cut_bukit_bambu",
        name: "Celahan Bukit Bambu",
        x: 75180, z: 63680, yaw: 0.64,
        length: 115, width: 9.4, wallH: 11.0, finished: false
      },
      // 4. Tebing Batu Pantai Barat (coastal cliff cut near Kampung Nelayan)
      {
        id: "cut_pantai_barat",
        name: "Tebing Batu Pantai Barat",
        x: 62550, z: 61420, yaw: -1.45,
        length: 105, width: 10.0, wallH: 10.5, finished: false
      }
    ];

    // Query helper so terrain/physics/camera systems can detect when the player is inside a Tropika tunnel or rock cut
    this.getTropikaTunnelInfo = (wx, wz) => {
      for (let i = 0; i < this.tropikaTunnels.length; i++) {
        const tn = this.tropikaTunnels[i];
        const dx = wx - tn.x, dz = wz - tn.z;
        const c = Math.cos(-tn.yaw), s = Math.sin(-tn.yaw);
        const lx = dx * c - dz * s;
        const lz = dx * s + dz * c;
        const halfW = tn.width * 0.5;
        const halfL = tn.length * 0.5;
        if (Math.abs(lx) <= halfW + 1.5 && Math.abs(lz) <= halfL + 4.0) {
          return {
            type: "tunnel",
            tunnel: tn,
            inBore: Math.abs(lz) <= halfL && Math.abs(lx) <= halfW,
            floorY: tn._floorY,
            ceilingY: tn._floorY + tn.height,
            blend: Math.max(0, Math.min(1, 1.0 - Math.max(0, Math.abs(lz) - halfL) / 4.0))
          };
        }
      }
      for (let i = 0; i < this.tropikaRockCuts.length; i++) {
        const rc = this.tropikaRockCuts[i];
        const dx = wx - rc.x, dz = wz - rc.z;
        const c = Math.cos(-rc.yaw), s = Math.sin(-rc.yaw);
        const lx = dx * c - dz * s;
        const lz = dx * s + dz * c;
        const halfW = rc.width * 0.5;
        const halfL = rc.length * 0.5;
        if (Math.abs(lx) <= halfW + 2.0 && Math.abs(lz) <= halfL + 6.0) {
          return {
            type: "rock_cut",
            cut: rc,
            inCut: Math.abs(lz) <= halfL && Math.abs(lx) <= halfW,
            floorY: rc._floorY,
            blend: Math.max(0, Math.min(1, 1.0 - Math.max(0, Math.abs(lz) - halfL) / 6.0))
          };
        }
      }
      return null;
    };

    // Build the 3 Selective Mountain Tunnels (inconsistent concrete vs raw basalt, sparse bulbs, solid side walls)
    const matDarkAsphalt = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.90 });
    const matPatchConc   = new THREE.MeshStandardMaterial({ color: 0x6b7075, roughness: 0.92, side: THREE.DoubleSide });
    const matRawBore     = new THREE.MeshStandardMaterial({ color: 0x2e3033, roughness: 0.96, side: THREE.DoubleSide });
    const matDeadBulb    = new THREE.MeshStandardMaterial({ color: 0x3b3f45, roughness: 0.60 });

    const _roadSnapOut = { dist: 999999, seg: null, cx: 0, cz: 0 };
    for (let ti = 0; ti < this.tropikaTunnels.length; ti++) {
      const tn = this.tropikaTunnels[ti];
      if (this._getNearestRoadInto) {
        const r = this._getNearestRoadInto(tn.x, tn.z, _roadSnapOut);
        if (r && r.seg && r.dist <= 600) {
          const dx = r.seg.x1 - r.seg.x0, dz = r.seg.z1 - r.seg.z0;
          if (Math.hypot(dx, dz) >= 1.0) {
            let segYaw = Math.atan2(dx, dz); // tunnel bore runs along local Z
            const dot = Math.sin(segYaw) * Math.sin(tn.yaw) + Math.cos(segYaw) * Math.cos(tn.yaw);
            if (dot < 0) segYaw += Math.PI;
            tn.x = +r.cx.toFixed(1);
            tn.z = +r.cz.toFixed(1);
            tn.yaw = segYaw;
          }
        }
      }
      const hStart = this.getBaseHeight(tn.x - Math.sin(tn.yaw) * (tn.length * 0.5), tn.z - Math.cos(tn.yaw) * (tn.length * 0.5));
      const hEnd   = this.getBaseHeight(tn.x + Math.sin(tn.yaw) * (tn.length * 0.5), tn.z + Math.cos(tn.yaw) * (tn.length * 0.5));
      const floorY = Math.max(seaL + 5.0, (hStart + hEnd) * 0.5);
      tn._floorY = floorY;

      const g = new THREE.Group();
      g.position.set(tn.x, floorY, tn.z);
      g.rotation.y = tn.yaw;

      const halfW = tn.width * 0.5;
      const halfL = tn.length * 0.5;
      const boreMat = tn.lining === "raw_basalt" ? matRawBore : matPatchConc;

      // Cracked, patched roadbed through the bore + extended approach aprons
      const roadSlab = new THREE.Mesh(new THREE.BoxGeometry(tn.width, 0.36, tn.length + 36), matDarkAsphalt);
      roadSlab.position.set(0, 0.05, 0);
      g.add(roadSlab);

      // Faded yellow center dashes (only on patched concrete tunnels; raw basalt bore has none!)
      if (tn.lining === "patched_concrete") {
        for (let dz = -halfL + 6; dz <= halfL - 6; dz += 12) {
          const dash = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 4.2), matLamp);
          dash.position.set(0, 0.24, dz);
          g.add(dash);
        }
      }

      // Arched tunnel roof & uneven ribs
      const archRad = halfW + 0.55;
      const arch = new THREE.Mesh(
        new THREE.CylinderGeometry(archRad, archRad, tn.length, 14, 1, true, 0, Math.PI),
        boreMat
      );
      arch.rotation.z = Math.PI * 0.5;
      arch.rotation.y = Math.PI * 0.5;
      arch.position.set(0, tn.height - archRad * 0.72, 0);
      g.add(arch);

      // Sculpted low-poly volcanic/jungle overburden ridge (flared skirts, zero bore clipping)
      const segZ = 18, segU = 10, ridgeLen = tn.length - 4;
      const posArr = [], colArr = [], idxArr = [];
      const cGrass = new THREE.Color(0x4d8c3a), cMoss = new THREE.Color(0x3a632d), cRock = new THREE.Color(0x36383b), tmpCol = new THREE.Color();
      for (let iz = 0; iz <= segZ; iz++) {
        const tz = iz / segZ, z = (tz - 0.5) * ridgeLen, zTaper = Math.sin(tz * Math.PI);
        const peakH = 11.0 + 9.0 * zTaper;
        for (let iu = 0; iu <= segU; iu++) {
          const u = (iu / segU) * 2 - 1, absU = Math.abs(u), signU = u < 0 ? -1 : 1;
          const n = Math.sin(iz * 3.7 + iu * 5.3 + ti * 11.1) * Math.cos(iz * 1.9 - iu * 2.7);
          const jitter = n * 2.2 * (0.25 + 0.75 * zTaper);
          let x, y;
          if (absU <= 0.25) {
            x = (u / 0.25) * (halfW + 1.2);
            y = tn.height + 1.4 + (peakH * 0.65 * Math.cos((absU / 0.25) * Math.PI * 0.5)) + Math.max(0, jitter * 0.6);
          } else {
            const tSkirt = (absU - 0.25) / 0.75;
            x = signU * (halfW + 1.2 + tSkirt * (26.0 + 14.0 * zTaper) + jitter * 0.5);
            y = (tn.height + 1.4) * (1 - tSkirt * tSkirt) - 16.0 * (tSkirt * tSkirt) + jitter * (1 - tSkirt * 0.5);
          }
          posArr.push(x, y, z);
          const gMix = Math.max(0, Math.min(1, (y - tn.height * 0.35) / 10.0));
          tmpCol.copy(cRock).lerp(gMix > 0.65 ? cGrass : cMoss, gMix);
          colArr.push(tmpCol.r, tmpCol.g, tmpCol.b);
        }
      }
      for (let iz = 0; iz < segZ; iz++) {
        for (let iu = 0; iu < segU; iu++) {
          const a = iz * (segU + 1) + iu, b = (iz + 1) * (segU + 1) + iu, c = b + 1, d = a + 1;
          idxArr.push(a, b, d, b, c, d);
        }
      }
      const ridgeGeo = new THREE.BufferGeometry();
      ridgeGeo.setAttribute("position", new THREE.Float32BufferAttribute(posArr, 3));
      ridgeGeo.setAttribute("color", new THREE.Float32BufferAttribute(colArr, 3));
      ridgeGeo.setIndex(idxArr);
      ridgeGeo.computeVertexNormals();
      g.add(new THREE.Mesh(ridgeGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, flatShading: true })));

      // Lower side walls + concrete drainage curbs + solid colliders
      for (const side of [-1, 1]) {
        const wallX = side * (halfW + 0.55);
        const sWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, tn.height * 0.65, tn.length), boreMat);
        sWall.position.set(wallX, tn.height * 0.325, 0);
        g.add(sWall);

        const curb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, tn.length + 10), matConc);
        curb.position.set(side * (halfW - 0.15), 0.28, 0);
        g.add(curb);

        const wxWall = tn.x + Math.cos(tn.yaw) * wallX;
        const wzWall = tn.z - Math.sin(tn.yaw) * wallX;
        this._addOrientedBoxCollider(wxWall, wzWall, floorY - 2.0, floorY + tn.height + 2.0, 1.4, tn.length + 2.0, tn.yaw, `${tn.name} Wall`);
      }

      // Irregular structural ribs & inconsistent ceiling lamps (some working, some dead!)
      const ribStep = tn.lining === "raw_basalt" ? 18 : 14;
      let ribIdx = 0;
      for (let dz = -halfL + 8; dz <= halfL - 8; dz += ribStep) {
        ribIdx++;
        if (tn.lining === "patched_concrete" || (ribIdx % 2 === 0)) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(tn.width + 1.4, 0.45, 0.85), matConc);
          rib.position.set(0, tn.height - 0.35, dz);
          g.add(rib);
        }
        const isLit = ((ribIdx * 37 + ti * 13) % 100) < (tn.litRatio * 100);
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 0.35), isLit ? matLamp : matDeadBulb);
        bulb.position.set(((ribIdx % 2 === 0) ? -1.4 : 1.4), tn.height - 0.62, dz);
        g.add(bulb);
      }

      // Entry & Exit Portals (OPEN-BORE weathered concrete piers + top lintel header #29, #77)
      for (const endSign of [-1, 1]) {
        const pz = endSign * halfL;
        const lintelH = 3.4;
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(tn.width + 5.6, lintelH, 2.4), matConc);
        lintel.position.set(0, tn.height + lintelH * 0.5 - 0.15, pz);
        g.add(lintel);

        // Open portal flanking piers & rock buttresses (center bore stays 100% open!)
        for (const sx of [-(halfW + 1.5), (halfW + 1.5)]) {
          const pier = new THREE.Mesh(new THREE.BoxGeometry(2.6, tn.height + 0.4, 2.4), matConc);
          pier.position.set(sx, (tn.height + 0.4) * 0.5, pz);
          g.add(pier);
          const buttress = new THREE.Mesh(new THREE.BoxGeometry(1.8, tn.height + 1.6, 3.6), matBasalt);
          buttress.position.set(sx + Math.sign(sx) * 0.8, (tn.height + 1.6) * 0.5, pz + endSign * 0.9);
          g.add(buttress);
        }

        // Chevron clearance stripes + lore sign facing approaching traffic
        const pSign = this._makeLoreSignMesh(
          Math.min(10.2, tn.width), 2.1, "#1e1b16", "#ffb703",
          "PU BINA MARGA • TROPIKA", tn.signTop, tn.signSub
        );
        pSign.position.set(0, tn.height + 1.4, pz + endSign * 1.25);
        if (endSign < 0) pSign.rotation.y = Math.PI;
        g.add(pSign);
      }

      if (this.registerTunnel) {
        this.registerTunnel({
          id: tn.id,
          name: tn.name,
          x: tn.x,
          z: tn.z,
          yaw: tn.yaw,
          length: tn.length,
          width: tn.width,
          height: tn.height,
          floorY,
          lining: tn.lining,
          litRatio: tn.litRatio
        });
      }
      this.rootGroup.add(g);
    }
    if (this._buildTunnelSpatialGrid) this._buildTunnelSpatialGrid();

    // Build the 4 Selective Blasted Volcanic Rock Cuts (cragged basalt cliffs, partial retaining walls & scree)
    for (let ci = 0; ci < this.tropikaRockCuts.length; ci++) {
      const rc = this.tropikaRockCuts[ci];
      const floorY = this.getBaseHeight(rc.x, rc.z) + 0.15;
      rc._floorY = floorY;

      const g = new THREE.Group();
      g.position.set(rc.x, floorY, rc.z);
      g.rotation.y = rc.yaw;

      const halfW = rc.width * 0.5;
      const halfL = rc.length * 0.5;

      // Narrow graded gravel/worn-tarmac floor strip through the cut
      const cutBed = new THREE.Mesh(new THREE.BoxGeometry(rc.width, 0.28, rc.length + 10), rc.finished ? matDarkAsphalt : matSand);
      cutBed.position.set(0, 0.04, 0);
      g.add(cutBed);

      // Jagged stepped basalt cliff walls along both sides of the cut
      const segs = Math.max(6, Math.floor(rc.length / 16));
      const segLen = rc.length / segs;
      for (let si = 0; si < segs; si++) {
        const sz = -halfL + (si + 0.5) * segLen;
        const taper = Math.sin((si / Math.max(1, segs - 1)) * Math.PI); // tallest in middle of ridge
        const hL = Math.max(4.5, rc.wallH * (0.45 + 0.65 * taper) + ((si * 17) % 3) * 0.9);
        const hR = Math.max(4.5, rc.wallH * (0.42 + 0.68 * taper) + ((si * 23) % 3) * 0.8);

        for (const [side, hSide] of [[-1, hL], [1, hR]]) {
          const jagX = side * (halfW + 1.8 - ((si % 2) * 0.35));
          const rockBlock = new THREE.Mesh(
            new THREE.BoxGeometry(4.2, hSide, segLen + 1.4),
            (si % 3 === 0) ? matRawBore : matBasalt
          );
          rockBlock.position.set(jagX, hSide * 0.46, sz);
          rockBlock.rotation.z = side * -0.09; // slight outward blast batter
          rockBlock.rotation.y = ((si % 3) - 1) * 0.06;
          g.add(rockBlock);

          // Inconsistent partial concrete retaining wall only at base of some sections
          if (rc.finished && (si % 2 === 0)) {
            const retWall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.6, segLen * 0.92), matConc);
            retWall.position.set(side * (halfW + 0.15), 1.3, sz);
            g.add(retWall);
          }

          // Fallen scree boulders & bamboo hazard poles on unfinished cuts
          if (!rc.finished && (si % 2 === 1)) {
            const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), matBasalt);
            boulder.position.set(side * (halfW - 0.45), 0.55, sz + 1.5);
            g.add(boulder);

            const bPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 2.4, 5), matBamboo);
            bPole.position.set(side * (halfW - 0.25), 1.2, sz - 2.0);
            g.add(bPole);
          }

          const wxRock = rc.x + Math.cos(rc.yaw) * (side * (halfW + 1.9));
          const wzRock = rc.z - Math.sin(rc.yaw) * (side * (halfW + 1.9));
          // Single continuous side collider per side added outside loop below
        }
      }

      for (const side of [-1, 1]) {
        const wxRock = rc.x + Math.cos(rc.yaw) * (side * (halfW + 1.9));
        const wzRock = rc.z - Math.sin(rc.yaw) * (side * (halfW + 1.9));
        this._addOrientedBoxCollider(wxRock, wzRock, floorY - 2.0, floorY + rc.wallH, 3.8, rc.length, rc.yaw, `${rc.name} Cliff Wall`);
      }

      // Entry warning sign on one end only (inconsistent rural signage)
      const cutSign = this._makeLoreSignMesh(6.2, 1.8, "#22160c", "#fb923c", "JALAN BELAH TEBING", rc.name.toUpperCase(), "RAWAN LONGSOR • JALAN SEMPIT");
      cutSign.position.set(-(halfW + 0.8), 3.2, -halfL - 2.5);
      cutSign.rotation.y = Math.PI + 0.25;
      g.add(cutSign);

      this.rootGroup.add(g);
    }

    // ------------------------------------------------------------------------
    // 2A. HUGE GUNUNG API VOLCANIC GEOTHERMAL POWER STATION (Silver Steam Pipes + Plumes!)
    // ------------------------------------------------------------------------
    const matBlkSmoke = new THREE.MeshBasicMaterial({ color: 0x16181c, transparent: true, opacity: 0.56, depthWrite: false });
    const matFacWin   = new THREE.MeshStandardMaterial({ color: 0xffe49c, emissive: 0xffb703, emissiveIntensity: 0.65 });
    const addBlackSmokestack = (parent, sx, sz, height, radius = 1.45) => {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.72, radius, height, 10), matRust);
      stack.position.set(sx, height * 0.5, sz); stack.castShadow = true; parent.add(stack);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, 1.8, 10), matTarpR);
      band.position.set(sx, height - 3.2, sz); parent.add(band);
      for (let sp = 0; sp < 5; sp++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.6 + sp * 1.4, 8, 6), matBlkSmoke);
        puff.position.set(sx, height + 2.0 + sp * 6.0, sz);
        parent.add(puff);
        this.tropikaSteamPuffs.push({ mesh: puff, baseX: sx, baseY: height + 1.5, riseH: 38.0, driftX: 16.0, speed: 0.24, phase: sp * 0.20 + sx * 0.03 });
      }
    };

    {
      const gx = 71600, gz = 58200;
      const gy = this.getBaseHeight(gx, gz);
      this.tropikaGeothermal = { name: "Gunung Api Volcanic Geothermal Plant", x: gx, z: gz };
      const g = new THREE.Group();
      g.position.set(gx, gy, gz);
      const hall = new THREE.Mesh(new THREE.BoxGeometry(58, 22, 34), matConc);
      hall.position.set(0, 10.5, 0); hall.castShadow = true; g.add(hall);
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(58.6, 3.2, 26), matFacWin);
      winBand.position.set(0, 14.5, 0); g.add(winBand);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(60, 1.8, 36), matRust);
      roof.position.set(0, 22.4, 0); g.add(roof);
      for (let pi = -2; pi <= 2; pi++) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 78, 10), matSilver);
        pipe.rotation.x = Math.PI * 0.5 - 0.18;
        pipe.position.set(pi * 5.2, 14.5, 44); g.add(pipe);
      }
      for (const cx of [-18, 0, 18]) {
        const ct = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 8.2, 32, 14), matConc);
        ct.position.set(cx, 16, -28); g.add(ct);
        for (let sp = 0; sp < 4; sp++) {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(4.2 + sp * 1.8, 8, 6), matSteam);
          puff.position.set(cx, 34 + sp * 7.5, -28); g.add(puff);
          this.tropikaSteamPuffs.push({ mesh: puff, baseY: 33, riseH: 34.0, phase: sp * 1.5 + cx });
        }
      }
      const gSign = this._makeLoreSignMesh(30, 5.6, "#151a1e", "#38bdf8",
        "TROPIKA ENERGY AUTHORITY", "GUNUNG API GEOTHERMAL", "VOLCANIC TURBINE STATION • ZERO OIL");
      gSign.position.set(0, 26.8, 17.6); g.add(gSign);
      this.rootGroup.add(g);
      this._addOrientedBoxCollider(gx, gz, gy - 4, gy + 24, 59, 35, 0, "Gunung Api Geothermal Plant");
    }

    // ------------------------------------------------------------------------
    // 2B. HUGE PALMA BAY RUBBER PLANTATION & VULCANIZING WORKS (Black Smokestacks!)
    // ------------------------------------------------------------------------
    {
      const rx = 63400, rz = 58100;
      const ry = this.getBaseHeight(rx, rz);
      this.tropikaRubberWorks = { name: "Palma Bay Rubber & Vulcanizing Works", x: rx, z: rz };
      const g = new THREE.Group();
      g.position.set(rx, ry, rz);
      const plant = new THREE.Mesh(new THREE.BoxGeometry(78, 20, 44), matConc);
      plant.position.set(0, 9.6, 0); plant.castShadow = true; g.add(plant);
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(78.6, 3.0, 34), matFacWin);
      winBand.position.set(0, 13.5, 0); g.add(winBand);
      const sawRoof = new THREE.Mesh(new THREE.BoxGeometry(80, 3.2, 46), matRust);
      sawRoof.position.set(0, 21.2, 0); g.add(sawRoof);
      // Twin Towering 38m Smokestacks Belching Telltale Black Rubber-Curing Smoke!
      addBlackSmokestack(g, -26, -26, 38, 1.85);
      addBlackSmokestack(g,  26, -26, 42, 1.95);
      // Stacks of Giant Molded Mud Tires & Tank Track Pads in the yard!
      for (let ti = 0; ti < 16; ti++) {
        const tire = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.55, 6, 12), matRubber);
        tire.rotation.x = Math.PI * 0.5;
        tire.position.set(-22 + (ti % 4) * 5.2, 0.65 + Math.floor(ti / 4) * 1.05, 28.0); g.add(tire);
      }
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 6; col++) {
          const tx = -34 + col * 13, tz = -38 - row * 12;
          const tGy = this.getTerrainInfo(rx + tx, rz + tz, false).height - ry;
          const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 7.5, 6), matWood);
          trk.position.set(tx, tGy + 3.7, tz); g.add(trk);
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.45, 6), matSilver);
          cup.position.set(tx + 0.34, tGy + 1.4, tz); g.add(cup);
          const top = new THREE.Mesh(new THREE.DodecahedronGeometry(3.0, 0), matVine);
          top.position.set(tx, tGy + 8.2, tz); g.add(top);
        }
      }
      const rSign = this._makeLoreSignMesh(34, 6.2, "#141d15", "#4ade80",
        "SOUTHERN DEFENSE PACT SUPPLIER", "PALMA BAY RUBBER CO.", "KEEPING THE OBLAST ROLLING • TIRES & TRACK PADS");
      rSign.position.set(0, 26.5, 22.8); g.add(rSign);
      this.rootGroup.add(g);
      this._addOrientedBoxCollider(rx, rz, ry - 4, ry + 22, 79, 45, 0, "Palma Bay Vulcanizing Works");
    }

    // ------------------------------------------------------------------------
    // 2C. SAWAH RICE BARGE WHARVES + HIGHLAND CLOVE DRYING COOPERATIVES!
    // ------------------------------------------------------------------------
    const sawahWharves = [[61400, 61000, -1.6], [62200, 65400, -2.1], [66200, 71800, 1.5]];
    for (const [wx, wz, yaw] of sawahWharves) {
      const wy = Math.max(seaL + 1.6, this.getBaseHeight(wx, wz));
      const g = new THREE.Group();
      g.position.set(wx, wy, wz); g.rotation.y = yaw;
      const jetty = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.8, 22), matWood);
      jetty.position.set(0, 0.4, 8); g.add(jetty);
      // Stacked woven grain sacks + moored wooden coastal rice barge!
      for (let s = 0; s < 6; s++) {
        const sack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 2.0), matSand);
        sack.position.set(-2.2 + (s % 3) * 1.7, 1.2 + Math.floor(s / 3) * 0.85, 2.5); g.add(sack);
      }
      const barge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.8, 14.5), matWoodDk);
      barge.position.set(7.5, -0.6, 13); g.add(barge);
      this.rootGroup.add(g);
    }
    // Clove & Timber Highland Cooperatives at Desa Kabut (15) & Desa Lereng Api (23)
    for (const [cx, cz] of [[69290, 62260], [73470, 57260]]) {
      const cy = this.getBaseHeight(cx, cz);
      const g = new THREE.Group(); g.position.set(cx, cy, cz);
      for (let r = 0; r < 4; r++) {
        const rack = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.1, 2.4), matWood);
        rack.position.set(-8 + r * 6.2, 0.65, 0); g.add(rack);
        const cloves = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.16, 2.0), matRust);
        cloves.position.set(-8 + r * 6.2, 1.26, 0); g.add(cloves);
      }
      const shed = new THREE.Mesh(new THREE.BoxGeometry(12, 4.5, 8), matWoodDk);
      shed.position.set(0, 2.25, -8.5); g.add(shed);
      this.rootGroup.add(g);
    }

    // ------------------------------------------------------------------------
    // 3. 6 INTERACTIVE LANTERN-LIT ROADSIDE WARUNG PIT STOPS & TRUCKER BILLBOARDS!
    // ------------------------------------------------------------------------
    const warungDefs = [
      { id: "warung_palma",  name: "Warung Kopi Palma Bay",   x: 64620, z: 56980, yaw:  0.6 },
      { id: "warung_kabut",  name: "Warung Kabut Switchback", x: 68450, z: 61550, yaw: -0.9 },
      { id: "warung_api",    name: "Warung Lereng Api",       x: 72950, z: 57680, yaw:  1.2 },
      { id: "warung_bambu",  name: "Warung Bukit Bambu",      x: 75320, z: 64580, yaw: -1.4 },
      { id: "warung_danau",  name: "Warung Danau Merah",      x: 78180, z: 69180, yaw:  0.4 },
      { id: "warung_nelayan",name: "Warung Pantai Nelayan",   x: 62120, z: 62350, yaw:  1.9 }
    ];
    for (const wd of warungDefs) {
      const wy = this.getTerrainInfo(wd.x, wd.z, false).height;
      const g = new THREE.Group();
      g.position.set(wd.x, wy, wd.z); g.rotation.y = wd.yaw;
      const stall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 4.4), matWood);
      stall.position.set(0, 1.6, 0); g.add(stall);
      const tarp = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.22, 6.4), matTarp);
      tarp.position.set(0, 3.45, 0.8); tarp.rotation.x = 0.14; g.add(tarp);
      for (const lx of [-3.2, 0, 3.2]) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 6, 6), matLamp);
        bulb.position.set(lx, 3.1, 3.4); g.add(bulb);
      }
      const wSign = this._makeLoreSignMesh(7.6, 1.8, "#22160c", "#ffd166", "WARUNG PIT STOP • [F] SERVICE", wd.name.toUpperCase(), "FREE FUEL TOP-UP • MUD WASH • KOPI");
      wSign.position.set(0, 4.5, 2.2); g.add(wSign);
      this.rootGroup.add(g);
      this._addOrientedBoxCollider(wd.x, wd.z, wy - 2, wy + 4.5, 7.0, 4.6, wd.yaw, wd.name);
      this.tropikaWarungs.push({ id: wd.id, name: wd.name, x: wd.x, z: wd.z, y: wy });
    }

    // 6 Colorful Highland Trucker Slogan Billboards along Tropika's mountain roads!
    const tropSigns = [
      [65600, 58100,  0.6, "#1f180e", "#ffd166", "TROPIKA HIGHLAND TRUCKERS", "PELAN-PELAN ASAL SELAMAT", "SLOW IS SAFE • MIND THE MUD HAIRPINS!"],
      [71100, 59800, -0.8, "#26120c", "#fb923c", "GUNUNG API VOLCANIC PASS", "WATCH YOUR BRAKE TEMP!", "LOW RANGE 4L ADVISED • TURBODIESEL COUNTRY"],
      [64100, 57400,  0.3, "#0f2217", "#4ade80", "SOUTHERN DEFENSE COOPERATIVE", "PALMA BAY RUBBER CO.", "KEEPING THE OBLAST ROLLING SINCE DAY ONE"],
      [74800, 63200,  1.2, "#121c26", "#38bdf8", "PT PINDAD ARCHIPELAGO", "HARIMAU & KOMODO TERRITORY", "LIGHT ARMOR DOMINATES THE GREEN WALL"],
      [62400, 61900, -1.5, "#1f121f", "#f472b6", "WEST COAST NIGHT RUNNERS", "KAMPUNG NELAYAN HARBOR", "NO QUESTIONS ASKED AFTER MIDNIGHT"],
      [77600, 68600,  0.5, "#1a1f10", "#a3e635", "VOLCANO RALLY FINISH", "DANAU MERAH CRATER LAKE", "GUNUNG API HILLCLIMB TIMED FINISH"]
    ];
    for (const [sx, sz, rotY, bg, acc, l1, l2, l3] of tropSigns) {
      const sy = this.getTerrainInfo(sx, sz, false).height;
      const sg = new THREE.Group(); sg.position.set(sx, sy, sz); sg.rotation.y = rotY;
      for (const px of [-4.2, 4.2]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.2, 6), matWoodDk);
        post.position.set(px, 3.0, 0); sg.add(post);
      }
      const board = this._makeLoreSignMesh(11.5, 4.8, bg, acc, l1, l2, l3);
      board.position.set(0, 6.2, 0); sg.add(board);
      this.rootGroup.add(sg);
    }

    // ------------------------------------------------------------------------
    // 4A. GUNUNG API VOLCANO HILLCLIMB RALLY COURSE (Palma Bay -> Danau Merah!)
    // ------------------------------------------------------------------------
    const hcPts = [
      { name: "START — PALMA BAY",     x: 64850, z: 57250, yaw: 0.65 },
      { name: "CP 1 — SAWAH PASS",     x: 66800, z: 59450, yaw: 0.72 },
      { name: "CP 2 — DESA KABUT",     x: 69350, z: 62050, yaw: 0.45 },
      { name: "CP 3 — LERENG API",     x: 73100, z: 57550, yaw: 1.45 },
      { name: "CP 4 — BUKIT BAMBU",    x: 75650, z: 64150, yaw: 0.62 },
      { name: "FINISH — DANAU MERAH",  x: 78250, z: 69200, yaw: 0.55 }
    ];
    this.tropikaHillclimb = { points: hcPts, gateMats: [] };
    for (let hi = 0; hi < hcPts.length; hi++) {
      const hp = hcPts[hi];
      const hy = this.getTerrainInfo(hp.x, hp.z, false).height;
      const g = new THREE.Group(); g.position.set(hp.x, hy, hp.z); g.rotation.y = hp.yaw;
      const isEnd = (hi === 0 || hi === hcPts.length - 1);
      const colHex = hi === 0 ? 0x22ff66 : (hi === hcPts.length - 1 ? 0xffd166 : 0x00e5ff);
      const gMat = new THREE.MeshBasicMaterial({ color: colHex });
      this.tropikaHillclimb.gateMats.push(gMat);
      for (const px of [-7.5, 7.5]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.85, 8.8, 0.85), matBamboo);
        p.position.set(px, 4.4, 0); g.add(p);
      }
      const bar = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.9, 0.9), gMat);
      bar.position.set(0, 8.8, 0); g.add(bar);
      if (isEnd) {
        const hSign = this._makeLoreSignMesh(15.5, 3.0, "#121a14", hi === 0 ? "#22ff66" : "#ffd166",
          "GUNUNG API VOLCANO HILLCLIMB", hp.name, hi === 0 ? "DRIVE THROUGH TO START CLOCK • LIGHT 4x4 & HARIMAU" : "TIMED RALLY FINISH • TOP-5 LEADERBOARD");
        hSign.position.set(0, 10.6, 0); g.add(hSign);
      }
      this.rootGroup.add(g);
    }

    // ------------------------------------------------------------------------
    // 4B. ACTIVE VOLCANIC SULFUR STEAM VENTS & ASH-DRIFT MICRO-HAZARDS!
    // ------------------------------------------------------------------------
    const ventCoords = [
      [72200, 58600], [72900, 59400], [73500, 58100], [71800, 59900],
      [66500, 64600], [65800, 65800], [74800, 62600], [77200, 67800]
    ];
    for (const [vx, vz] of ventCoords) {
      const vy = this.getTerrainInfo(vx, vz, false).height;
      const g = new THREE.Group(); g.position.set(vx, vy, vz);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 2.2, 7), matBasalt);
      cone.position.y = 0.8; g.add(cone);
      for (let sp = 0; sp < 3; sp++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.2 + sp * 1.4, 7, 6), matSulfur);
        puff.position.set(0, 3.2 + sp * 4.2, 0); g.add(puff);
        this.tropikaSteamPuffs.push({ mesh: puff, baseY: 2.5, phase: sp * 2.1 + vx * 0.01 });
      }
      this.rootGroup.add(g);
      this.volcanicVents.push({ x: vx, z: vz, y: vy, radius: 58 });
    }

    // ------------------------------------------------------------------------
    // 5. SURROUNDING TROPIKA ARCHIPELAGO ISLANDS: HUGE PT PINDAD FACTORIES, BARRACKS,
    //    SMOKING STACKS & KOMODO/HARIMAU GARRISONS (ZERO HUMVEES IN TROPIKA!)
    // ------------------------------------------------------------------------
    const buildBarracksBlock = (wx, wz, yaw, title, sub, accent) => {
      const by = this.getBaseHeight(wx, wz);
      const g = new THREE.Group(); g.position.set(wx, by, wz); g.rotation.y = yaw;
      // HUGE 2-Story Multi-Wing Military Barracks Compound + Diesel Generator Smokestack!
      for (const bz of [-20, 20]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(40, 10.8, 15.0), matOlive);
        b.position.set(0, 5.4, bz); b.castShadow = true; g.add(b);
        const wRow = new THREE.Mesh(new THREE.BoxGeometry(40.6, 1.8, 11.5), matFacWin);
        wRow.position.set(0, 7.6, bz); g.add(wRow);
        const rf = new THREE.Mesh(new THREE.BoxGeometry(42, 1.1, 16.5), matRust);
        rf.position.set(0, 11.3, bz); g.add(rf);
        this._addOrientedBoxCollider(wx + Math.sin(yaw) * bz, wz + Math.cos(yaw) * bz, by - 2, by + 12.0, 41, 15.6, yaw, "Military Barracks Compound");
      }
      // Mess Hall & Command Block connecting the wings + Black-Smoke Power Generator Stack!
      const cmd = new THREE.Mesh(new THREE.BoxGeometry(16, 12.5, 24), matConc);
      cmd.position.set(-28, 6.25, 0); g.add(cmd);
      this._addOrientedBoxCollider(wx - Math.cos(yaw) * 28, wz + Math.sin(yaw) * 28, by - 2, by + 13.0, 16.5, 24.5, yaw, "Camp Command HQ");
      addBlackSmokestack(g, -30, -16, 26, 1.15);

      const wt = new THREE.Mesh(new THREE.BoxGeometry(5.6, 22.0, 5.6), matConc);
      wt.position.set(28, 11.0, 0); g.add(wt);
      const wtLamp = new THREE.Mesh(new THREE.SphereGeometry(0.85, 6, 6), matLamp);
      wtLamp.position.set(28, 23.0, 0); g.add(wtLamp);
      this._addOrientedBoxCollider(wx + Math.cos(yaw) * 28, wz - Math.sin(yaw) * 28, by - 2, by + 24, 6.0, 6.0, yaw, "Camp Watchtower");
      const sign = this._makeLoreSignMesh(24, 5.2, "#111b14", accent, "TROPIKA ARCHIPELAGO DEFENSE", title, sub);
      sign.position.set(0, 15.5, 28.0); g.add(sign);
      this.rootGroup.add(g);
    };

    // 5A. PULAU BATU API (Island #7): COLOSSAL PT PINDAD ARMOR ASSEMBLY FACTORY & MOTOR POOL BASE!
    {
      const fx = 65200, fz = 85800;
      const fy = this.getBaseHeight(fx, fz);
      this.pindadFactory = { name: "PT Pindad Armor Factory & Base (Pulau Batu Api)", x: fx, z: fz };
      const g = new THREE.Group(); g.position.set(fx, fy, fz);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(148, 0.8, 118), matConc);
      pad.position.set(0, 0.2, 0); pad.receiveShadow = true; g.add(pad);
      // COLOSSAL 112m x 54m x 26m PT Pindad Armored Vehicle Assembly Hall!
      const hall = new THREE.Mesh(new THREE.BoxGeometry(112, 26, 54), matOlive);
      hall.position.set(0, 13, -24); hall.castShadow = true; g.add(hall);
      const winStrip = new THREE.Mesh(new THREE.BoxGeometry(113, 3.6, 42), matFacWin);
      winStrip.position.set(0, 19.5, -24); g.add(winStrip);
      const hallRoof = new THREE.Mesh(new THREE.BoxGeometry(116, 2.8, 58), matSilver);
      hallRoof.position.set(0, 27.4, -24); g.add(hallRoof);
      // 4 Giant Armored Vehicle Assembly Bay Doors!
      for (const bx of [-36, -12, 12, 36]) {
        const door = new THREE.Mesh(new THREE.BoxGeometry(14.5, 11.5, 1.0), matRubber);
        door.position.set(bx, 5.75, 3.2); g.add(door);
      }
      // 3 Towering 46-Meter Foundry Smokestacks Belching Telltale Black Smoke Visible Across the Strait!
      addBlackSmokestack(g, -44, -56, 46, 2.2);
      addBlackSmokestack(g,   0, -58, 52, 2.4);
      addBlackSmokestack(g,  44, -56, 46, 2.2);

      const pSign = this._makeLoreSignMesh(48, 8.2, "#0f1c14", "#4ade80",
        "TROPIKAN ARCHIPELAGO DEFENSE INDUSTRY",
        "PT PINDAD ARMOR WORKS",
        "HARIMAU MT & KOMODO 4x4 ASSEMBLY • PULAU BATU API");
      pSign.position.set(0, 32.5, 3.8); g.add(pSign);
      this.rootGroup.add(g);
      this._addOrientedBoxCollider(fx, fz - 24, fy - 4, fy + 29, 114, 56, 0, "PT Pindad Assembly Hall");

      // Huge Barracks Compound beside Factory + Parked Formation of Real Harimau Tanks, Komodos & Ural Trucks!
      buildBarracksBlock(fx + 96, fz + 12, 0.0, "BATU API ARMOR GARRISON", "3RD TROPICAL MECHANIZED BATTALION", "#4ade80");
      spawnWorldMilVehicle("harimau",       "#3c4f31", fx - 28, fz + 20, 0.0);
      spawnWorldMilVehicle("harimau",       "#3c4f31", fx - 12, fz + 20, 0.0);
      spawnWorldMilVehicle("komodo_turret", "#425737", fx +  6, fz + 20, 0.0);
      spawnWorldMilVehicle("komodo_recon",  "#425737", fx + 22, fz + 20, 0.0);
      spawnWorldMilVehicle("komodo_std",    "#384a2f", fx - 18, fz + 36, 0.25);
      spawnWorldMilVehicle("komodo_turret", "#384a2f", fx +  0, fz + 36, 0.0);
      spawnWorldMilVehicle("ural",          "#4a5838", fx + 20, fz + 36, -0.30);
    }

    // 5B. PULAU KELAPA BARAT (Island #8): WEST STRAIT GARRISON (100% KOMODOS & HARIMAUS — ZERO HUMVEES!)
    {
      const kx = 47200, kz = 75200;
      buildBarracksBlock(kx, kz, 0.45, "KELAPA WEST STRAIT CAMP", "SAVANNA-TROPIKA SEA LANE GARRISON", "#6ee7b7");
      spawnWorldMilVehicle("harimau",       "#3d5133", kx - 22, kz + 38, 0.65);
      spawnWorldMilVehicle("komodo_turret", "#425737", kx + 18, kz + 40, 0.25);
      spawnWorldMilVehicle("komodo_std",    "#3b4f32", kx +  2, kz - 38, -0.45);
      spawnWorldMilVehicle("komodo_recon",  "#425737", kx - 16, kz - 36, -0.20);
    }

    // 5C. PULAU REMPAH (Island #6): EAST SPICE ISLE PATROL CAMP!
    {
      const rx = 91500, rz = 57100;
      buildBarracksBlock(rx, rz, -0.5, "REMPAH EASTERN PATROL CAMP", "SPICE ARCHIPELAGO COASTAL GARRISON", "#34d399");
      spawnWorldMilVehicle("komodo_recon",  "#43593a", rx - 20, rz + 36, 0.8);
      spawnWorldMilVehicle("komodo_std",    "#43593a", rx + 16, rz + 38, -0.3);
      spawnWorldMilVehicle("komodo_turret", "#3c4f31", rx +  0, rz - 38, 0.1);
    }

    // 5D. PULAU NAGA UTARA (Island #9): NAGA STRAIT ANTI-SMUGGLER INTERCEPT BASE (Watches Coral Cay!)
    {
      const nx = 78100, nz = 40900;
      this.nagaPatrolBase = { name: "Naga Strait Anti-Smuggler Base (Pulau Naga)", x: nx, z: nz };
      buildBarracksBlock(nx, nz, 0.15, "NAGA STRAIT INTERCEPT BASE", "WATCHING CORAL CAY SMUGGLER CORRIDOR", "#5eead4");
      spawnWorldMilVehicle("komodo_turret", "#2f4f4f", nx - 18, nz - 38, 0.0);
      spawnWorldMilVehicle("harimau",       "#364d36", nx + 18, nz - 38, 0.15);
      spawnWorldMilVehicle("komodo_recon",  "#364d36", nx +  0, nz + 38, 0.0);
    }
  },

  _buildTropikaPaddyfields() {
    if (!KK.TROPIKA_PADDYFIELDS || !KK.TROPIKA_PADDYFIELDS.length) return;

    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const matBundRidge   = new THREE.MeshStandardMaterial({ color: 0x56422a, roughness: 0.96 });
    const matBundGrass   = new THREE.MeshStandardMaterial({ color: 0x3f7a24, roughness: 0.92 });
    const matPaddyWater  = new THREE.MeshStandardMaterial({ color: 0x2b8572, roughness: 0.14, metalness: 0.28, transparent: true, opacity: 0.78 });
    const matRiceSprout  = new THREE.MeshStandardMaterial({ color: 0x6fd138, roughness: 0.84 });
    const matRiceLush    = new THREE.MeshStandardMaterial({ color: 0x3ea629, roughness: 0.86 });
    const matRiceRipe    = new THREE.MeshStandardMaterial({ color: 0xc9be3a, roughness: 0.88 });
    const matBamboo      = new THREE.MeshStandardMaterial({ color: 0x9b7c42, roughness: 0.88 });
    const matBambooDk    = new THREE.MeshStandardMaterial({ color: 0x6b5229, roughness: 0.92 });
    const matThatch      = new THREE.MeshStandardMaterial({ color: 0x7a5930, roughness: 0.96 });

    // Compact natural rice clump geometry (low-poly multi-stalk tuft — not giant cones!)
    const stalkGeo = new THREE.ConeGeometry(0.42, 0.92, 5);
    stalkGeo.translate(0, 0.46, 0);
    const _dm = new THREE.Object3D();

    // Register helper to query exact stepped paddyfield terrain height
    this.getTropikaPaddyHeight = (wx, wz) => {
      for (let i = 0; i < KK.TROPIKA_PADDYFIELDS.length; i++) {
        const pf = KK.TROPIKA_PADDYFIELDS[i];
        if (!pf._stepData) continue;
        const yaw = pf.yaw || 0;
        const dx = wx - pf.x, dz = wz - pf.z;
        const c = Math.cos(-yaw), s = Math.sin(-yaw);
        const lx = dx * c - dz * s;
        const lz = dx * s + dz * c;
        const halfW = (pf.width || 165) * 0.5 + 2.0;
        const halfL = (pf.depth || 135) * 0.5 + 2.0;
        if (Math.abs(lx) <= halfW && Math.abs(lz) <= halfL) {
          const tiers = pf._stepData.tiers;
          const tierD = pf._stepData.tierD;
          const tIdx = Math.max(0, Math.min(tiers - 1, Math.floor((lz + (pf.depth || 135) * 0.5) / tierD)));
          return pf._stepData.tierHeights[tIdx];
        }
      }
      return null;
    };

    for (let pfi = 0; pfi < KK.TROPIKA_PADDYFIELDS.length; pfi++) {
      const pf = KK.TROPIKA_PADDYFIELDS[pfi];
      if (!pf._stepData || pf._baseH === undefined) continue;
      if (pf._baseH < seaL + 3.0) continue;

      const yaw = pf.yaw || 0;
      const cY = Math.cos(yaw), sY = Math.sin(yaw);
      const toWorld = (lx, lz) => [pf.x + lx * cY + lz * sY, pf.z - lx * sY + lz * cY];

      // Properly yaw-aligned group matching world_core.js terrace orientation 1:1!
      const grp = new THREE.Group();
      grp.name = `TropikaPaddy_${pf.id}`;
      grp.position.set(pf.x, 0, pf.z);
      grp.rotation.y = yaw;

      const width = pf.width || 165;
      const depth = pf.depth || 135;
      const halfW = width * 0.5;
      const halfD = depth * 0.5;
      const sd = pf._stepData;
      const tiers = sd.tiers;
      const tierD = sd.tierD;

      const sproutMatrices = [];
      const lushMatrices = [];
      const ripeMatrices = [];

      // 1. Build each flat flooded terrace tier: earthen mud bunds + recessed shimmering water + lush rice rows!
      for (let t = 0; t < tiers; t++) {
        const ty = sd.tierHeights[t];
        const zMin = -halfD + t * tierD;
        const zMax = zMin + tierD;
        const zMid = (zMin + zMax) * 0.5;
        const shelfD = tierD * 0.80;
        const shelfW = width - 4.0;

        // Flush flooded paddy water sheet seated neatly inside the flat 84% shelf (zero overhang or clipping!)
        const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(shelfW - 1.6, shelfD - 1.6), matPaddyWater);
        waterMesh.rotation.x = -Math.PI * 0.5;
        waterMesh.position.set(0, ty + 0.08, zMin + shelfD * 0.5);
        grp.add(waterMesh);

        // Front & back earthen mud bund retaining ridges + mossy grass cap
        const bundFront = new THREE.Mesh(new THREE.BoxGeometry(shelfW + 1.2, 0.52, 1.35), matBundRidge);
        bundFront.position.set(0, ty + 0.14, zMin + 0.55);
        grp.add(bundFront);
        const bundCap = new THREE.Mesh(new THREE.BoxGeometry(shelfW + 0.8, 0.14, 0.95), matBundGrass);
        bundCap.position.set(0, ty + 0.42, zMin + 0.55);
        grp.add(bundCap);

        // Side perimeter bunds + internal field divider bunds (authentic Indonesian petak sawah compartments!)
        const nDivs = 3;
        for (let di = 0; di <= nDivs; di++) {
          const dx = -shelfW * 0.5 + (di / nDivs) * shelfW;
          const divBund = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.48, shelfD + 0.4), matBundRidge);
          divBund.position.set(dx, ty + 0.12, zMin + shelfD * 0.5);
          grp.add(divBund);
        }

        // Bamboo irrigation cascade chute pouring from upper tier to lower tier!
        if (t > 0) {
          const chuteX = ((t + pfi) % 2 === 0 ? -1 : 1) * (shelfW * 0.24);
          const chute = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 6), matBamboo);
          chute.rotation.x = Math.PI * 0.5 + 0.30;
          chute.position.set(chuteX, ty + 0.15, zMin - 0.8);
          grp.add(chute);
        }

        // Plant neat, realistic rows of multi-shade rice tufts across each flooded compartment
        const stage = (t + pfi) % 3; // 0: bright emerald sprout, 1: lush paddy jade, 2: golden-ripe harvest
        const rowStepX = 4.2;
        const rowStepZ = 3.8;
        for (let rx = -shelfW * 0.47; rx <= shelfW * 0.47; rx += rowStepX) {
          // Leave clean gap over internal divider bunds
          let onBund = false;
          for (let di = 1; di < nDivs; di++) {
            const bx = -shelfW * 0.5 + (di / nDivs) * shelfW;
            if (Math.abs(rx - bx) < 1.35) { onBund = true; break; }
          }
          if (onBund) continue;
          for (let rz = zMin + 2.2; rz <= zMin + shelfD - 2.2; rz += rowStepZ) {
            const hSeed = Math.abs(Math.sin(rx * 12.9898 + rz * 78.233 + pfi * 37.1) * 43758.5453) % 1;
            const jx = rx + (hSeed - 0.5) * 1.1;
            const jz = rz + (((hSeed * 7.3) % 1) - 0.5) * 0.9;
            const scXZ = 0.88 + hSeed * 0.48;
            const scY  = (stage === 0 ? 0.62 : (stage === 1 ? 0.95 : 1.08)) + hSeed * 0.26;
            _dm.position.set(jx, ty + 0.04, jz);
            _dm.rotation.set((hSeed - 0.5) * 0.12, hSeed * Math.PI * 2, ((hSeed * 3.1) % 1 - 0.5) * 0.12);
            _dm.scale.set(scXZ, scY, scXZ);
            _dm.updateMatrix();
            if (stage === 0) sproutMatrices.push(_dm.matrix.clone());
            else if (stage === 1) lushMatrices.push(_dm.matrix.clone());
            else ripeMatrices.push(_dm.matrix.clone());
          }
        }
      }

      // Back top retaining bund
      const topY = sd.tierHeights[tiers - 1];
      const topBund = new THREE.Mesh(new THREE.BoxGeometry(width - 2.8, 0.55, 1.4), matBundRidge);
      topBund.position.set(0, topY + 0.16, halfD - 0.5);
      grp.add(topBund);

      if (sproutMatrices.length > 0) {
        const imS = new THREE.InstancedMesh(stalkGeo, matRiceSprout, sproutMatrices.length);
        for (let i = 0; i < sproutMatrices.length; i++) imS.setMatrixAt(i, sproutMatrices[i]);
        imS.instanceMatrix.needsUpdate = true;
        imS.frustumCulled = false;
        grp.add(imS);
      }
      if (lushMatrices.length > 0) {
        const imL = new THREE.InstancedMesh(stalkGeo, matRiceLush, lushMatrices.length);
        for (let i = 0; i < lushMatrices.length; i++) imL.setMatrixAt(i, lushMatrices[i]);
        imL.instanceMatrix.needsUpdate = true;
        imL.frustumCulled = false;
        grp.add(imL);
      }
      if (ripeMatrices.length > 0) {
        const imR = new THREE.InstancedMesh(stalkGeo, matRiceRipe, ripeMatrices.length);
        for (let i = 0; i < ripeMatrices.length; i++) imR.setMatrixAt(i, ripeMatrices[i]);
        imR.instanceMatrix.needsUpdate = true;
        imR.frustumCulled = false;
        grp.add(imR);
      }

      // 2. Grounded Bamboo Saung (Farmer Watch-Hut) placed on the middle terrace apron — 100% world-grounded, NEVER floating!
      const hutTier = Math.floor(tiers * 0.5);
      const hutLx = halfW + 5.5;
      const hutLz = -halfD + (hutTier + 0.5) * tierD;
      const [hWx, hWz] = toWorld(hutLx, hutLz);
      const hGroundY = Math.max(seaL + 3.0, this.getBaseHeight(hWx, hWz));
      // Sample all 4 corners so stilts always extend deep below the lowest corner!
      let minCornerY = hGroundY;
      for (const [ox, oz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) {
        const [cWx, cWz] = toWorld(hutLx + ox, hutLz + oz);
        const cy = this.getBaseHeight(cWx, cWz);
        if (cy < minCornerY) minCornerY = cy;
      }
      const floorY = hGroundY + 1.05;
      const stiltBottomY = minCornerY - 1.6;
      const stiltH = Math.max(3.6, (floorY + 2.8) - stiltBottomY);
      for (const [px, pz] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, stiltH, 6), matBambooDk);
        post.position.set(hutLx + px, stiltBottomY + stiltH * 0.5, hutLz + pz);
        grp.add(post);
      }
      const hutFloor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.28, 5.2), matBamboo);
      hutFloor.position.set(hutLx, floorY, hutLz);
      grp.add(hutFloor);
      // Low woven bamboo railing on 3 sides
      for (const [rx, rz, rw, rd] of [[0, -2.45, 5.0, 0.14], [2.45, 0, 0.14, 5.0], [0, 2.45, 5.0, 0.14]]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.85, rd), matBamboo);
        rail.position.set(hutLx + rx, floorY + 0.55, hutLz + rz);
        grp.add(rail);
      }
      const hutRoof = new THREE.Mesh(new THREE.ConeGeometry(4.5, 2.6, 4), matThatch);
      hutRoof.rotation.y = Math.PI * 0.25;
      hutRoof.position.set(hutLx, floorY + 3.65, hutLz);
      grp.add(hutRoof);

      // Solid collider for the watch-hut
      this._addOrientedBoxCollider(hWx, hWz, stiltBottomY, floorY + 4.5, 5.4, 5.4, yaw, `${pf.name} Watch-Hut`);

      this.rootGroup.add(grp);
    }
  }
});
