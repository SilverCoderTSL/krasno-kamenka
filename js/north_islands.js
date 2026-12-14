// ============================================================================
// js/north_islands.js — High-Detail Northern Islands Easter Eggs, Anomalies,
// Radiation Breach, Hostile Syndicate Compounds & Mutated Rad-Hound Packs!
// Covers Severnyy Proving Ground (NW Arctic) & Site-140 Black Rock (NE Rad).
// ============================================================================
window.KK = window.KK || {};

KK.NorthIslandsManager = class NorthIslandsManager {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.rootGroup = new THREE.Group();
    if (this.world && this.world.rootGroup) {
      this.world.rootGroup.add(this.rootGroup);
    } else {
      this.scene.add(this.rootGroup);
    }

    this.sites = [];      // { id, x, z, grp, cullDist }
    this.anims = [];      // { type, mesh, ... }
    this.anomalies = [];  // { x, y, z, r, ring, core, debris[], cd }
    this.hostiles = [];   // { kind: "guard"|"turret"|"hound", hp, maxHp, alive, gx, gy, gz, homeX, homeZ, yaw, fireCd, atkCd, reward, mesh, ... }
    this.tracers = [];
    this.rockets = [];    // Live flying RPG-7 rockets fired by hostile RPG troopers!
    this.timers = { borehole: 0, uvb76: 0, radTick: 0, radToast: 0, houndSnarl: 0, packToast: 0 };
    this._signCache = {};

    if (this.world && this.world.registerStructureFlattenZone) {
      this.world.registerStructureFlattenZone(-62200, -64200, 44, 130); // Syndicate Black Site
      this.world.registerStructureFlattenZone( 69800, -69200, 40, 120); // Anomaly Crater
      this.world.registerStructureFlattenZone( 64800, -69400, 42, 125); // Smuggler Stronghold
      if (this.world._rebuildFlattenGrid) this.world._rebuildFlattenGrid();
    }
    this._initMaterials();
    this._buildSuperdeepBorehole();
    this._buildFrozenEkranoplan();
    this._buildUVB76Mast();
    this._buildSyndicateBlackSite();
    this._buildElephantsFootBreach();
    this._buildAnomalyCrater();
    this._buildLiquidatorConvoy();
    this._buildSmugglerStrongholdAndHounds();
    if (this.world && this.world._buildBuildingSpatialGrid) {
      this.world._buildBuildingSpatialGrid();
    }
  }

  _initMaterials() {
    this.m = {
      conc:    new THREE.MeshStandardMaterial({ color: 0x7b8288, roughness: 0.92 }),
      concDk:  new THREE.MeshStandardMaterial({ color: 0x454a4f, roughness: 0.94 }),
      steel:   new THREE.MeshStandardMaterial({ color: 0x3b444e, roughness: 0.58, metalness: 0.55 }),
      steelLt: new THREE.MeshStandardMaterial({ color: 0x9aa6b2, roughness: 0.45, metalness: 0.55 }),
      rust:    new THREE.MeshStandardMaterial({ color: 0x6e3f28, roughness: 0.90, metalness: 0.35 }),
      rustDk:  new THREE.MeshStandardMaterial({ color: 0x47281a, roughness: 0.94, metalness: 0.30 }),
      snow:    new THREE.MeshStandardMaterial({ color: 0xe6eff6, roughness: 0.85 }),
      olive:   new THREE.MeshStandardMaterial({ color: 0x434d39, roughness: 0.84 }),
      snowCamo:new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.78 }),
      lead:    new THREE.MeshStandardMaterial({ color: 0x525861, roughness: 0.62, metalness: 0.65 }),
      red:     new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.62 }),
      white:   new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 }),
      yellow:  new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.62 }),
      sandbag: new THREE.MeshStandardMaterial({ color: 0x8b7e66, roughness: 0.95 }),
      pitBlk:  new THREE.MeshBasicMaterial({ color: 0x020305 }),
      corium:  new THREE.MeshStandardMaterial({ color: 0x1a1e24, emissive: 0x0ea5e9, emissiveIntensity: 0.85, roughness: 0.35, metalness: 0.4 }),
      cherenkov: new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 }),
      radLime: new THREE.MeshBasicMaterial({ color: 0xa3e635, transparent: true, opacity: 0.78 }),
      amber:   new THREE.MeshBasicMaterial({ color: 0xffb703 }),
      blinkRed:new THREE.MeshBasicMaterial({ color: 0xff1e2a }),
      greenGlow: new THREE.MeshBasicMaterial({ color: 0x22c55e }),
      cyanGlow:new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
      violetGlow: new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.42, side: THREE.DoubleSide }),
      tarp:    new THREE.MeshStandardMaterial({ color: 0x555c47, roughness: 0.92 }),
      tire:    new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.94 }),
      houndSkin: new THREE.MeshStandardMaterial({ color: 0x3f4a32, emissive: 0x1a2e05, emissiveIntensity: 0.45, roughness: 0.88 }),
      guardSuit: new THREE.MeshStandardMaterial({ color: 0x2a3441, roughness: 0.85 }),
      smugSuit:  new THREE.MeshStandardMaterial({ color: 0x4a2c24, roughness: 0.85 })
    };
  }

  _makeSign(w, h, bg, border, l1, l2, l3) {
    const key = `${bg}|${border}|${l1}|${l2}|${l3}`;
    let mat = this._signCache[key];
    if (!mat) {
      const cv = document.createElement("canvas");
      cv.width = 512; cv.height = 192;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 192);
      ctx.strokeStyle = border; ctx.lineWidth = 10; ctx.strokeRect(8, 8, 496, 176);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = border; ctx.font = "bold 24px monospace"; ctx.fillText(l1 || "", 256, 46, 470);
      ctx.fillStyle = "#f8fafc"; ctx.font = "bold 36px sans-serif"; ctx.fillText(l2 || "", 256, 102, 470);
      ctx.fillStyle = "#cbd5e1"; ctx.font = "bold 20px monospace"; ctx.fillText(l3 || "", 256, 152, 470);
      mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) });
      this._signCache[key] = mat;
    }
    return new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.22), [
      this.m.steel, this.m.steel, this.m.steel, this.m.steel, mat, mat
    ]);
  }

  _h(x, z) {
    return this.world ? this.world.getTerrainInfo(x, z, false).height : 0;
  }

  _addCol(x, z, hw, hd, yMin, yMax, label) {
    if (this.world && this.world.buildingColliders) {
      this.world.buildingColliders.push({
        minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd,
        yMin, yMax, label
      });
    }
  }

  _registerSite(id, x, z, grp, cullDist = 2000) {
    if (grp) {
      grp.traverse((o) => { if (o.isMesh) o.castShadow = false; });
      if (KK.mergeStaticGroup) KK.mergeStaticGroup(grp, null, { castShadow: false, receiveShadow: true });
    }
    this.rootGroup.add(grp);
    this.sites.push({ id, x, z, grp, cullDist: Math.max(1600, Math.min(2400, cullDist)) });
  }

  // ==========================================================================
  // 1. NW ISLAND — SG-3 SUPERDEEP BOREHOLE (-67800, -64600)
  // ==========================================================================
  _buildSuperdeepBorehole() {
    const cx = -67800, cz = -64600;
    const cy = this._h(cx, cz);
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);

    // Reinforced concrete apron pad (with deep foundation skirt)
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(16, 18, 3.0, 16), this.m.conc);
    pad.position.y = -1.2; pad.receiveShadow = true; g.add(pad);

    // Pitch-black 12km borehole shaft + bolted heavy iron wellhead collar + cracked hatch
    const pit = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.5, 16), this.m.pitBlk);
    pit.position.y = 0.22; g.add(pit);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.45, 8, 18), this.m.rust);
    collar.rotation.x = Math.PI * 0.5; collar.position.y = 0.55; g.add(collar);
    // Blown-open bolted iron lid resting crooked beside the shaft
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.28, 12), this.m.steel);
    lid.position.set(3.4, 0.58, 1.2); lid.rotation.set(0.22, 0.4, -0.35); g.add(lid);

    // 24m Rusted Soviet Drilling Derrick Tower straddling the borehole!
    const legs = [[-3.8, -3.8], [3.8, -3.8], [-3.8, 3.8], [3.8, 3.8]];
    for (const [lx, lz] of legs) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 24.5, 6), this.m.rust);
      leg.position.set(lx * 0.72, 12.0, lz * 0.72);
      leg.rotation.z = (lx > 0 ? 1 : -1) * 0.095;
      leg.rotation.x = (lz > 0 ? -1 : 1) * 0.095;
      leg.castShadow = true; g.add(leg);
    }
    for (let lv = 1; lv <= 4; lv++) {
      const s = 7.6 - lv * 1.15;
      const brace = new THREE.Mesh(new THREE.BoxGeometry(s, 0.26, s), this.m.steel);
      brace.position.y = lv * 5.2; g.add(brace);
    }
    const crown = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.2, 3.6), this.m.rustDk);
    crown.position.y = 24.2; g.add(crown);
    const pulley = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.16, 6, 14), this.m.yellow);
    pulley.position.set(0, 23.0, 0); g.add(pulley);
    this.anims.push({ type: "spinZ", mesh: pulley, speed: 0.65 });

    // Swaying steel hoist cable descending into the abyss
    const cablePiv = new THREE.Group();
    cablePiv.position.set(0, 23.0, 0);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 22.8, 5), this.m.steelLt);
    cable.position.y = -11.4; cablePiv.add(cable);
    g.add(cablePiv);
    this.anims.push({ type: "swayZ", mesh: cablePiv, speed: 0.9, amp: 0.045 });

    // Abandoned Geological Field Trailer + glowing desk lamp inside
    const tr = new THREE.Group();
    tr.position.set(-14.5, 0, -6.0); tr.rotation.y = 0.35;
    const trBody = new THREE.Mesh(new THREE.BoxGeometry(8.4, 3.1, 3.2), this.m.concDk);
    trBody.position.y = 2.0; trBody.castShadow = true; tr.add(trBody);
    const trWin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 0.14), this.m.amber);
    trWin.position.set(0, 2.2, 1.62); tr.add(trWin);
    for (const wx of [-2.8, 2.8]) {
      for (const wz of [-1.4, 1.4]) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.32, 10), this.m.tire);
        wh.rotation.x = Math.PI * 0.5; wh.position.set(wx, 0.55, wz); tr.add(wh);
      }
    }
    g.add(tr);
    this._addCol(cx - 14.5, cz - 6.0, 4.5, 2.8, cy - 1, cy + 4, "Borehole Field Trailer");

    // Scattered Drill Core Pipe Racks + Perimeter Fence Posts + Warning Sign
    for (let i = 0; i < 6; i++) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 7.5, 6), this.m.rust);
      pipe.rotation.z = Math.PI * 0.5;
      pipe.position.set(11.5, 0.3 + (i % 2) * 0.32, -8.0 + Math.floor(i / 2) * 0.55);
      g.add(pipe);
    }
    const sign = this._makeSign(7.2, 2.6, "#181d22", "#f59e0b", "MINISTRY OF GEOLOGY • 1991", "SG-3 SUPERDEEP (12,262m)", "SEALED — DO NOT LOWER MIC");
    sign.position.set(0, 2.8, 15.2); g.add(sign);
    for (const px of [-3.1, 3.1]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.6, 6), this.m.steel);
      p.position.set(px, 1.8, 15.2); g.add(p);
    }
    const strobe = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), this.m.blinkRed);
    strobe.position.set(0, 25.1, 0); g.add(strobe);
    this.anims.push({ type: "blink", mesh: strobe });

    this._registerSite("north_borehole", cx, cz, g, 1500);
  }

  // ==========================================================================
  // 2. NW ISLAND — FROZEN EKRANOPLAN "LUN-140" WRECK (-58200, -73600)
  // ==========================================================================
  _buildFrozenEkranoplan() {
    const cx = -58200, cz = -73600;
    const cy = this._h(cx, cz);
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);

    const hull = new THREE.Group();
    hull.rotation.set(0.08, 0.58, -0.14); // Dramatically tilted in the glacier!
    hull.position.y = 3.2;
    g.add(hull);

    // 52m Massive Soviet Ground-Effect Fuselage
    const body = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 46, 12), this.m.rust);
    body.rotation.x = Math.PI * 0.5; body.castShadow = true; hull.add(body);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(3.4, 9.5, 12), this.m.rustDk);
    nose.rotation.x = Math.PI * 0.5; nose.position.z = 27.6; hull.add(nose);
    // Cockpit blister with faint glowing green instruments
    const cock = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 4.6), this.m.greenGlow);
    cock.position.set(0, 2.8, 17.5); hull.add(cock);

    // Iconic 8 Forward Nose-Mounted Turbofan Engine Nacelles (4 port + 4 starboard)!
    const canard = new THREE.Mesh(new THREE.BoxGeometry(20.5, 0.75, 4.4), this.m.steel);
    canard.position.set(0, 1.4, 15.0); hull.add(canard);
    for (const s of [-1, 1]) {
      for (let ei = 0; ei < 4; ei++) {
        const ex = s * (3.6 + ei * 2.15);
        const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.92, 4.8, 10), this.m.steelLt);
        nac.rotation.x = Math.PI * 0.5; nac.position.set(ex, 2.15, 15.6); nac.castShadow = true; hull.add(nac);
        const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.25, 10), this.m.pitBlk);
        intake.rotation.x = Math.PI * 0.5; intake.position.set(ex, 2.15, 18.0); hull.add(intake);
      }
    }

    // 6 Dorsal P-270 Anti-Ship Missile Launch Tubes!
    for (let mi = 0; mi < 3; mi++) {
      for (const s of [-1, 1]) {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.92, 9.5, 10), this.m.olive);
        tube.rotation.x = Math.PI * 0.5 - 0.18;
        tube.position.set(s * 1.45, 4.4, 6.5 - mi * 7.8);
        tube.castShadow = true; hull.add(tube);
      }
    }

    // Massive Stub Wings with Hydro-Endplate Floats
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.95, 11.5), this.m.rust);
      wing.position.set(s * 10.6, -0.4, -2.0); wing.castShadow = true; hull.add(wing);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.2, 12.2), this.m.red);
      tip.position.set(s * 19.2, -1.2, -2.0); hull.add(tip);
    }

    // Towering 16m T-Tail Vertical Fin & Horizontal Stabilizer
    const vFin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 14.5, 8.5), this.m.rustDk);
    vFin.position.set(0, 9.2, -20.0); vFin.rotation.x = -0.22; vFin.castShadow = true; hull.add(vFin);
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.85, 5.2), this.m.red);
    hStab.position.set(0, 15.8, -22.2); hull.add(hStab);

    // Snowdrift mounds banking up against the frozen hull
    for (const [sx, sz, sr] of [[-12, 8, 7.5], [14, -6, 8.2], [4, 22, 6.4], [-10, -16, 7.0]]) {
      const dr = new THREE.Mesh(new THREE.SphereGeometry(sr, 10, 7), this.m.snow);
      dr.scale.set(1.4, 0.42, 1.2); dr.position.set(sx, 0.5, sz); g.add(dr);
    }

    const sign = this._makeSign(7.4, 2.4, "#0f1e2e", "#38bdf8", "CLASSIFIED NAVAL RELIC", "PROJECT 903 'LUN-140'", "GLACIER CRASH • 1994");
    sign.position.set(-18, 2.4, 14); sign.rotation.y = 0.55; g.add(sign);

    this._addCol(cx, cz, 12, 22, cy - 2, cy + 12, "Frozen Ekranoplan Hull");
    this._registerSite("north_ekranoplan", cx, cz, g, 1700);
  }

  // ==========================================================================
  // 3. NW ISLAND — UVB-76 NUMBERS-STATION BUZZER MAST (-71800, -69200)
  // ==========================================================================
  _buildUVB76Mast() {
    const cx = -71800, cz = -69200;
    const cy = this._h(cx, cz);
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);

    // Concrete Transmitter Bunker
    const bnk = new THREE.Mesh(new THREE.BoxGeometry(12, 4.6, 9), this.m.conc);
    bnk.position.set(-10, 1.8, 0); bnk.castShadow = true; g.add(bnk);
    const bWin = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.2, 0.16), this.m.greenGlow);
    bWin.position.set(-10, 2.4, 4.55); g.add(bWin);
    this._addCol(cx - 10, cz, 6.2, 4.7, cy - 2, cy + 5, "UVB-76 Transmitter Bunker");

    // 64m Red & White Segmented Lattice Radio Mast
    for (let seg = 0; seg < 8; seg++) {
      const h = 8.0;
      const rTop = 1.4 - seg * 0.12;
      const rBot = 1.55 - seg * 0.12;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 4), seg % 2 === 0 ? this.m.red : this.m.white);
      m.position.y = seg * h + h * 0.5; m.castShadow = true; g.add(m);
    }
    // Guy wires anchored to 3 concrete blocks
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      const ax = Math.cos(a) * 24, az = Math.sin(a) * 24;
      const anc = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 2.2), this.m.concDk);
      anc.position.set(ax, 0.6, az); g.add(anc);
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 52, 4), this.m.steelLt);
      wire.position.set(ax * 0.5, 22, az * 0.5);
      wire.lookAt(0, 48, 0); wire.rotateX(Math.PI * 0.5); g.add(wire);
    }
    // Rotating HF Dipole Array + Blinking Aviation Strobes
    const dipole = new THREE.Group();
    dipole.position.y = 63.5;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(16, 0.32, 0.32), this.m.steelLt);
    dipole.add(bar);
    for (const dx of [-7.5, -3.5, 3.5, 7.5]) {
      const el = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 5.2), this.m.steelLt);
      el.position.x = dx; dipole.add(el);
    }
    g.add(dipole);
    this.anims.push({ type: "spinY", mesh: dipole, speed: 0.42 });

    const strobeTop = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), this.m.blinkRed);
    strobeTop.position.y = 65.2; g.add(strobeTop);
    this.anims.push({ type: "blink", mesh: strobeTop });

    const sign = this._makeSign(6.8, 2.4, "#14181f", "#ef4444", "4625 kHz • SHORTWAVE", "STATION UVB-76", "MDZhB // SYNDICATE RELAY");
    sign.position.set(-10, 2.4, 8.8); g.add(sign);

    this._addCol(cx, cz, 2.2, 2.2, cy - 1, cy + 64, "UVB-76 Mast Base");
    this._registerSite("north_uvb76", cx, cz, g, 1800);
  }

  // ==========================================================================
  // 4. NW ISLAND — SYNDICATE ARCTIC BLACK-SITE BUNKER (-72200, -73400)
  // ==========================================================================
  _buildSyndicateBlackSite() {
    const cx = -72200, cz = -73400;
    const cy = this._h(cx, cz);
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);

    // Main Reinforced Concrete Command Vault
    const main = new THREE.Mesh(new THREE.BoxGeometry(24, 6.8, 16), this.m.concDk);
    main.position.set(0, 2.8, -8); main.castShadow = true; g.add(main);
    const door = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.4, 0.55), this.m.steel);
    door.position.set(0, 2.2, 0.15); g.add(door);
    const sign = this._makeSign(8.4, 2.4, "#11161d", "#f97316", "FROZEN SYNDICATE BLACK-SITE", "VAULT OBJECT-140", "ARMED GARRISON — LETHAL FORCE");
    sign.position.set(0, 5.4, 0.35); g.add(sign);
    this._addCol(cx, cz - 8, 12.2, 8.2, cy - 2, cy + 7.5, "Syndicate Vault Bunker");

    // Perimeter Blast Walls & 2 Corner Guard Watchtowers
    for (const [wx, wz, bw, bd] of [[-22, 0, 1.4, 34], [22, 0, 1.4, 34], [-13, 18, 18, 1.4], [13, 18, 18, 1.4]]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(bw, 3.6, bd), this.m.conc);
      w.position.set(wx, 1.6, wz); w.castShadow = true; g.add(w);
      this._addCol(cx + wx, cz + wz, bw * 0.55, bd * 0.55, cy - 1, cy + 4, "Black-Site Blast Wall");
    }
    for (const [tx, tz] of [[-21, 16], [21, 16]]) {
      const twr = new THREE.Mesh(new THREE.BoxGeometry(3.8, 9.5, 3.8), this.m.concDk);
      twr.position.set(tx, 4.5, tz); g.add(twr);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), this.m.amber);
      bulb.position.set(tx, 9.8, tz); g.add(bulb);
      this._addCol(cx + tx, cz + tz, 2.1, 2.1, cy - 1, cy + 10, "Black-Site Watchtower");
    }

    // Snow-Camo Armored Truck Prop + Contraband Crates
    const trk = new THREE.Group();
    trk.position.set(-11, 0, 8); trk.rotation.y = 0.45;
    const tb = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 7.4), this.m.snowCamo);
    tb.position.y = 1.65; tb.castShadow = true; trk.add(tb);
    g.add(trk);
    for (let ci = 0; ci < 4; ci++) {
      const cr = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 1.8), ci % 2 === 0 ? this.m.olive : this.m.yellow);
      cr.position.set(9 + (ci % 2) * 2.1, 0.7 + Math.floor(ci / 2) * 1.4, 6); g.add(cr);
    }

    // Spawn 2 Automated 23mm Arctic Sentry Turrets + 4 Human Syndicate Troopers w/ Varied Guns (AK-74, PKM, RPG-7, SVD)!
    this._spawnTurret(cx - 16, cz + 12, "Arctic 23mm Sentry", 5500);
    this._spawnTurret(cx + 16, cz + 12, "Arctic 23mm Sentry", 5500);
    this._spawnGuard(cx - 9, cz + 14, "SYNDICATE AK-74", 0x263547, 3500, "ak");
    this._spawnGuard(cx + 9, cz + 14, "SYNDICATE PKM",   0x1f2d3d, 4200, "pkm");
    this._spawnGuard(cx - 2, cz + 8,  "SYNDICATE RPG-7", 0x3b2a26, 5200, "rpg");
    this._spawnGuard(cx + 5, cz + 6,  "SYNDICATE SVD",   0x334155, 4500, "svd");

    this._registerSite("north_blacksite", cx, cz, g, 1500);
  }

  // ==========================================================================
  // 5. NE ISLAND — SITE-140 "ELEPHANT'S FOOT" REACTOR BREACH (68065, -68025)
  // ==========================================================================
  _buildElephantsFootBreach() {
    const cx = 68065, cz = -68025;
    const cy = this._h(cx, cz);
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);

    // Cracked Lower Breach Alcove jutting from the Reactor Sarcophagus South Wall
    const floor = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 12), this.m.concDk);
    floor.position.set(0, 0.1, 0); g.add(floor);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(14.5, 1.4, 11.5), this.m.concDk);
    roof.position.set(0, 5.8, -0.5); roof.rotation.z = 0.05; g.add(roof);
    for (const sx of [-6.8, 6.8]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(1.4, 6.0, 11.5), this.m.conc);
      w.position.set(sx, 3.0, -0.5); g.add(w);
    }

    // Sculpted Melted Corium "Elephant's Foot" Mass + Cherenkov Blue Glow!
    const coriumGrp = new THREE.Group();
    coriumGrp.position.set(0, 0.35, -2.5);
    const mainBlob = new THREE.Mesh(new THREE.DodecahedronGeometry(2.15, 1), this.m.corium);
    mainBlob.scale.set(1.35, 0.72, 1.15); mainBlob.position.y = 1.05; coriumGrp.add(mainBlob);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.95, 8, 6), this.m.corium);
      lobe.scale.set(1.2, 0.55, 1.0);
      lobe.position.set(Math.cos(a) * 1.85, 0.45, Math.sin(a) * 1.45);
      coriumGrp.add(lobe);
    }
    const glowHalo = new THREE.Mesh(new THREE.SphereGeometry(3.4, 12, 10), this.m.cherenkov);
    glowHalo.scale.set(1.2, 0.85, 1.1); glowHalo.position.y = 1.4; coriumGrp.add(glowHalo);
    this.anims.push({ type: "pulse", mesh: glowHalo, speed: 3.8, base: 1.0, amp: 0.14 });
    g.add(coriumGrp);

    // Rising glowing radiation motes
    for (let i = 0; i < 10; i++) {
      const mote = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), i % 2 === 0 ? this.m.cherenkov : this.m.radLime);
      mote.position.set((Math.random() - 0.5) * 7.5, 1.0 + Math.random() * 3.8, -2.5 + (Math.random() - 0.5) * 5.0);
      g.add(mote);
      this.anims.push({ type: "float", mesh: mote, baseY: mote.position.y, speed: 1.6 + i * 0.22, amp: 0.65 });
    }

    const sign = this._makeSign(7.0, 2.4, "#141a10", "#38bdf8", "10,000 ROENTGEN / HR", "CORE BREACH • CORIUM", "EXTREME LETHAL RADIATION");
    sign.position.set(0, 6.8, 5.2); g.add(sign);

    this._registerSite("north_elephants_foot", cx, cz, g, 1400);
  }

  // ==========================================================================
  // 6. NE ISLAND — STALKER-STYLE GRAVITY ANOMALY CRATER (69650, -67200)
  // ==========================================================================
  _buildAnomalyCrater() {
    const cx = 69650, cz = -67200;
    const cy = this._h(cx, cz);
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);

    // Scorched Crater Rim Boulders & Biohazard Tripods
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rx = Math.cos(a) * 32, rz = Math.sin(a) * 32;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6 + (i % 3) * 0.9, 0), this.m.concDk);
      rock.scale.set(1.3, 0.7, 1.1); rock.position.set(rx, 0.9, rz); g.add(rock);
      if (i % 3 === 0) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.6, 6), this.m.yellow);
        post.position.set(Math.cos(a) * 29, 1.8, Math.sin(a) * 29); g.add(post);
      }
    }

    // Floating Glowing "Cherenkov Heart" Artifact Pedestal at Center
    const art = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 1), this.m.cherenkov);
    art.position.set(0, 2.4, 0); g.add(art);
    this.anims.push({ type: "spinY", mesh: art, speed: 2.2 });
    this.anims.push({ type: "float", mesh: art, baseY: 2.4, speed: 2.4, amp: 0.45 });

    // 5 Active Gravity / Electro Anomaly Vortices levitating rusted debris!
    const offsets = [[-16, -10], [15, -12], [-14, 14], [16, 11], [0, -20]];
    for (let i = 0; i < offsets.length; i++) {
      const [ox, oz] = offsets[i];
      const vGrp = new THREE.Group();
      vGrp.position.set(ox, 0, oz);
      const ring = new THREE.Mesh(new THREE.RingGeometry(2.4, 4.6, 18), i % 2 === 0 ? this.m.cyanGlow : this.m.violetGlow);
      ring.rotation.x = -Math.PI * 0.5; ring.position.y = 0.35; vGrp.add(ring);
      const core = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), i % 2 === 0 ? this.m.cyanGlow : this.m.violetGlow);
      core.position.y = 2.6; vGrp.add(core);
      const debris = [];
      for (let d = 0; d < 4; d++) {
        const chunk = new THREE.Mesh(
          d % 2 === 0 ? new THREE.CylinderGeometry(0.35, 0.35, 0.95, 7) : new THREE.BoxGeometry(0.7, 0.45, 0.9),
          d % 2 === 0 ? this.m.rust : this.m.concDk
        );
        vGrp.add(chunk);
        debris.push({ mesh: chunk, ang: (d / 4) * Math.PI * 2, rad: 2.2 + d * 0.55, h: 1.8 + d * 0.85, spd: 2.4 + d * 0.4 });
      }
      g.add(vGrp);
      this.anomalies.push({ x: cx + ox, y: cy, z: cz + oz, r: 5.4, ring, core, debris, cd: 0 });
    }

    const sign = this._makeSign(7.2, 2.4, "#120c24", "#a855f7", "SITE-140 ANOMALY ZONE", "GRAVITY-ELECTRO CRATER", "THROW BOLTS • DO NOT ENTER VORTEX");
    sign.position.set(0, 2.5, 34); g.add(sign);

    this._registerSite("north_anomaly_crater", cx, cz, g, 1400);
  }

  // ==========================================================================
  // 7. NE ISLAND — LIQUIDATOR GHOST CONVOY RIDGE (66550, -67400)
  // ==========================================================================
  _buildLiquidatorConvoy() {
    const cx = 66550, cz = -67400;
    const cy = this._h(cx, cz);
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);

    // 5 Lead-Lined Irradiated Soviet KamAZ Trucks + 1 BTR-60 Hulk in a silent column!
    for (let i = 0; i < 6; i++) {
      const lx = (i - 2.5) * 12.5;
      const lz = Math.sin(i * 0.7) * 3.2;
      const ly = this._h(cx + lx, cz + lz) - cy;
      const veh = new THREE.Group();
      veh.position.set(lx, ly, lz);
      veh.rotation.y = Math.PI * 0.5 + Math.cos(i * 0.7) * 0.14;

      if (i === 0) {
        // Lead BTR-60 Recon Hulk
        const btr = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.5, 7.2), this.m.olive);
        btr.position.y = 1.25; btr.castShadow = true; veh.add(btr);
        const tur = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.75, 8), this.m.lead);
        tur.position.set(0, 2.3, 1.2); veh.add(tur);
      } else {
        // Lead-Lined KamAZ 6x6 Liquidator Truck
        const cab = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.2, 2.3), this.m.olive);
        cab.position.set(0, 1.9, 2.4); cab.castShadow = true; veh.add(cab);
        // Welded Lead Radiation Shield Plates over cab doors & windshield!
        const shield = new THREE.Mesh(new THREE.BoxGeometry(2.62, 1.35, 2.42), this.m.lead);
        shield.position.set(0, 2.2, 2.42); veh.add(shield);
        const bed = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.1, 5.2), this.m.tarp);
        bed.position.set(0, 2.1, -1.6); bed.castShadow = true; veh.add(bed);
        // Truck #1 has eerie flickering amber hazard lights!
        if (i === 1) {
          for (const hx of [-1.05, 1.05]) {
            const haz = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.16), this.m.amber);
            haz.position.set(hx, 1.35, 3.62); veh.add(haz);
            this.anims.push({ type: "blink", mesh: haz });
          }
        }
      }
      for (const wz of [-2.8, -1.2, 2.2]) {
        for (const wx of [-1.28, 1.28]) {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.36, 8), this.m.tire);
          wh.rotation.z = Math.PI * 0.5; wh.position.set(wx, 0.56, wz); veh.add(wh);
        }
      }
      g.add(veh);
      this._addCol(cx + lx, cz + lz, 4.0, 1.8, cy + ly - 1, cy + ly + 3.5, "Liquidator Convoy Truck");
    }

    const sign = this._makeSign(7.0, 2.4, "#1a1f16", "#eab308", "LIQUIDATOR COLUMN #04", "ABANDONED • WHITE FLASH", "HIGH BETA CONTAMINATION");
    sign.position.set(0, 2.5, 10.5); g.add(sign);

    this._registerSite("north_liquidator_convoy", cx, cz, g, 1450);
  }

  // ==========================================================================
  // 8. NE ISLAND — SMUGGLER STRONGHOLD & MUTATED RAD-HOUND PACKS (65400, -69100)
  // ==========================================================================
  _buildSmugglerStrongholdAndHounds() {
    const cx = 65400, cz = -69100;
    const cy = this._h(cx, cz);
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);

    // Sandbag Barricades, Shipping Container & Glowing Red Flare Barrels
    const cont = new THREE.Mesh(new THREE.BoxGeometry(7.8, 2.9, 2.8), this.m.red);
    cont.position.set(-7, 1.45, -5); cont.rotation.y = 0.28; cont.castShadow = true; g.add(cont);
    this._addCol(cx - 7, cz - 5, 4.2, 2.2, cy - 1, cy + 3.2, "Smuggler Container");

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const sb = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.25, 1.2), this.m.sandbag);
      sb.position.set(Math.cos(a) * 11, 0.62, Math.sin(a) * 11); sb.rotation.y = -a + Math.PI * 0.5; g.add(sb);
    }
    for (let ci = 0; ci < 6; ci++) {
      const cr = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.3, 1.7), ci % 2 === 0 ? this.m.olive : this.m.yellow);
      cr.position.set(5 + (ci % 3) * 1.9, 0.65 + Math.floor(ci / 3) * 1.3, -4); g.add(cr);
    }
    const flareBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.0, 8), this.m.rust);
    flareBarrel.position.set(0, 0.5, 4); g.add(flareBarrel);
    const flare = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.1, 6), this.m.blinkRed);
    flare.position.set(0, 1.4, 4); g.add(flare);
    this.anims.push({ type: "pulse", mesh: flare, speed: 7.0, base: 1.0, amp: 0.2 });

    const sign = this._makeSign(7.0, 2.4, "#1e0d0d", "#ff3b30", "SYNDICATE DROP STRONGHOLD", "CONTRABAND ALLOY CACHE", "HOSTILE SMUGGLERS & RAD-HOUNDS");
    sign.position.set(0, 2.6, 13.5); g.add(sign);

    // 4 Armed Human Syndicate Smugglers (AK-74, PKM, RPG-7, SVD) + 1 Automated Turret
    this._spawnTurret(cx + 8, cz + 6, "Smuggler Sentry Turret", 5000);
    this._spawnGuard(cx - 8, cz + 8,  "SMUGGLER AK-74",  0x4f2c22, 3500, "ak");
    this._spawnGuard(cx + 2, cz + 10, "SMUGGLER RPG-7",  0x5c241b, 5200, "rpg");
    this._spawnGuard(cx + 9, cz - 2,  "SMUGGLER PKM",    0x3f2d22, 4200, "pkm");
    this._spawnGuard(cx - 5, cz - 8,  "SMUGGLER SVD",    0x47332b, 4500, "svd");

    // Site-140 Reactor & Ridge Armed Scavenger Patrols (Humans w/ AK-74 & RPG-7!)
    this._spawnGuard(67920, -68120, "ZONE RAIDER AK-74", 0x3b4a2e, 3800, "ak");
    this._spawnGuard(67990, -68140, "ZONE RAIDER RPG-7", 0x4d3b22, 5200, "rpg");
    this._spawnGuard(66610, -67430, "ZONE SNIPER SVD",   0x2f3e2e, 4500, "svd");

    // 3 PACKS OF 6 MUTATED SITE-140 RAD-STALKERS (18 Total — Weak Alone, Deadly in Numbers!)
    const packCenters = [
      [67450, -67950], // Pack 1: Reactor / Town West Approach
      [68950, -67450], // Pack 2: Anomaly Crater / East Ridge
      [66150, -68550]  // Pack 3: Smuggler Trail / Harbor Ridge
    ];
    for (let pi = 0; pi < packCenters.length; pi++) {
      const [pcx, pcz] = packCenters[pi];
      for (let m = 0; m < 6; m++) {
        const ang = (m / 6) * Math.PI * 2;
        const r = 10 + (m % 3) * 6;
        this._spawnRadHound(pcx + Math.cos(ang) * r, pcz + Math.sin(ang) * r, pi, m);
      }
    }

    this._registerSite("north_smuggler_ambush", cx, cz, g, 1450);
  }

  // ==========================================================================
  // HOSTILE ENTITY SPAWNERS (Guards, Sentry Turrets & Mutated Rad-Hounds)
  // ==========================================================================
  _spawnTurret(x, z, name, reward) {
    const y = this._h(x, z);
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.35, 1.6, 8), this.m.concDk);
    base.position.y = 0.8; grp.add(base);
    const head = new THREE.Group(); head.position.y = 1.95; grp.add(head);
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.95, 1.8), this.m.steel);
    head.add(box);
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.6, 6), this.m.steelLt);
    b1.rotation.x = Math.PI * 0.5; b1.position.set(-0.28, 0.05, 1.6); head.add(b1);
    const b2 = b1.clone(); b2.position.x = 0.28; head.add(b2);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), this.m.blinkRed);
    eye.position.set(0, 0.58, 0.5); head.add(eye);
    this.rootGroup.add(grp);
    this.hostiles.push({
      kind: "turret", name, hp: 160, maxHp: 160, alive: true,
      gx: x, gy: y, gz: z, homeX: x, homeZ: z, yaw: 0,
      fireCd: 1.5, reward, mesh: grp, head, hitR: 2.2
    });
  }

  _buildWeaponMesh(weaponType) {
    const wg = new THREE.Group();
    const mMetal = this.m.tire;
    const mWood  = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.85 });
    const mOlive = this.m.olive;
    if (weaponType === "rpg") {
      // Shoulder-mounted RPG-7 launcher tube + wooden heat shield + flared exhaust + green PG-7V warhead!
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 1.32, 8), mOlive);
      tube.rotation.x = Math.PI * 0.5; wg.add(tube);
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.44, 8), mWood);
      wrap.rotation.x = Math.PI * 0.5; wrap.position.z = -0.04; wg.add(wrap);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.22, 8), mMetal);
      cone.rotation.x = -Math.PI * 0.5; cone.position.z = -0.72; wg.add(cone);
      const warhead = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.34, 8), mOlive);
      warhead.rotation.x = Math.PI * 0.5; warhead.position.z = 0.80; wg.add(warhead);
      wg.position.set(0.32, 1.44, 0.12);
    } else if (weaponType === "pkm") {
      // Heavy PKM Machine Gun + green belt box + long barrel
      const rec = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.58), mMetal);
      wg.add(rec);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.88, 6), mMetal);
      bar.rotation.x = Math.PI * 0.5; bar.position.set(0, 0.02, 0.65); wg.add(bar);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.20, 0.22), mOlive);
      box.position.set(0.08, -0.14, 0.05); wg.add(box);
      wg.position.set(0.34, 1.18, 0.36);
    } else if (weaponType === "svd") {
      // Long SVD Dragunov Sniper Rifle + optical scope
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 0.42), mWood);
      stock.position.z = -0.25; wg.add(stock);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 1.05, 6), mMetal);
      bar.rotation.x = Math.PI * 0.5; bar.position.z = 0.45; wg.add(bar);
      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.28, 6), mMetal);
      scope.rotation.x = Math.PI * 0.5; scope.position.set(0, 0.09, 0.05); wg.add(scope);
      wg.position.set(0.32, 1.24, 0.36);
    } else {
      // Classic AK-74 Assault Rifle w/ curved mag & wooden stock
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.34), mWood);
      stock.position.z = -0.22; wg.add(stock);
      const rec = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.46), mMetal);
      wg.add(rec);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.54, 6), mMetal);
      bar.rotation.x = Math.PI * 0.5; bar.position.z = 0.44; wg.add(bar);
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.22, 0.09), mWood);
      mag.position.set(0, -0.14, 0.14); mag.rotation.x = 0.28; wg.add(mag);
      wg.position.set(0.32, 1.22, 0.34);
    }
    return wg;
  }

  _spawnGuard(x, z, name, shirtHex, reward, weaponType = "ak") {
    const y = this._h(x, z);
    let grp;
    if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
      grp = KK.VehicleBuilder.buildHumanAvatar(name, shirtHex, null, { isNpc: true });
      grp.position.set(x, y, z);
      const ud = grp.userData || {};
      if (ud.armR) ud.armR.rotation.x = weaponType === "rpg" ? -1.45 : -1.15;
      if (ud.armL) ud.armL.rotation.x = -0.95;
    } else {
      grp = new THREE.Group();
      grp.position.set(x, y, z);
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.88, 0.38), this.m.guardSuit);
      torso.position.y = 1.25; grp.add(torso);
    }
    const wpn = this._buildWeaponMesh(weaponType);
    grp.add(wpn);
    this.rootGroup.add(grp);
    const ud = grp.userData || {};
    this.hostiles.push({
      kind: "guard", name, weaponType, hp: weaponType === "pkm" ? 95 : 75, maxHp: weaponType === "pkm" ? 95 : 75, alive: true,
      gx: x, gy: y, gz: z, homeX: x, homeZ: z, yaw: 0, phase: Math.random() * 6,
      fireCd: 1.0 + Math.random() * 1.2, reward, mesh: grp, legL: ud.legL || null, legR: ud.legR || null, hitR: 1.45
    });
  }

  _spawnRadHound(x, z, packId = 0, packIdx = 0) {
    const y = this._h(x, z);
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.50, 1.45), this.m.houndSkin);
    body.position.y = 0.68; body.castShadow = true; grp.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.36, 0.54), this.m.houndSkin);
    head.position.set(0, 0.84, 0.86); grp.add(head);
    for (const ex of [-0.13, 0.13]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 0.08), this.m.radLime);
      eye.position.set(ex, 0.92, 1.14); grp.add(eye);
    }
    for (let s = 0; s < 3; s++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 4), this.m.radLime);
      sp.position.set(0, 1.06, 0.42 - s * 0.42); grp.add(sp);
    }
    const legs = [];
    for (const [lx, lz] of [[-0.22, 0.50], [0.22, 0.50], [-0.22, -0.50], [0.22, -0.50]]) {
      const lg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.58, 0.15), this.m.houndSkin);
      lg.position.set(lx, 0.29, lz); grp.add(lg);
      legs.push(lg);
    }
    this.rootGroup.add(grp);
    this.hostiles.push({
      kind: "hound", name: "Site-140 Rad-Stalker", hp: 38, maxHp: 38, alive: true,
      packId, packIdx,
      gx: x, gy: y, gz: z, homeX: x, homeZ: z, yaw: Math.random() * 6.28, phase: Math.random() * 6,
      atkCd: 0, reward: 1200, mesh: grp, legs, hitR: 1.45
    });
  }

  _launchRpgRocket(x0, y0, z0, tx, ty, tz, audio) {
    const dx = tx - x0, dy = ty - y0, dz = tz - z0;
    const len = Math.hypot(dx, dy, dz) || 1;
    const spd = 44.0;
    const rGrp = new THREE.Group();
    rGrp.position.set(x0, y0, z0);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.65, 6), this.m.olive);
    body.rotation.x = Math.PI * 0.5; rGrp.add(body);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.75, 6), this.m.amber);
    flame.rotation.x = -Math.PI * 0.5; flame.position.z = -0.58; rGrp.add(flame);
    rGrp.lookAt(tx, ty, tz);
    this.rootGroup.add(rGrp);
    if (audio) audio.playCryptidSound("rpg_launch");
    this.rockets.push({
      mesh: rGrp, x: x0, y: y0, z: z0,
      vx: (dx / len) * spd, vy: (dy / len) * spd, vz: (dz / len) * spd,
      life: 4.5
    });
  }

  // ==========================================================================
  // COMBAT HIT REGISTRATION (Bullets & Explosions)
  // ==========================================================================
  applyBulletHit(ox, oy, oz, dx, dy, dz, maxDist, dmg, audio, particles, ui, game) {
    let best = null, bestT = maxDist;
    for (let i = 0; i < this.hostiles.length; i++) {
      const h = this.hostiles[i];
      if (!h.alive || !h.mesh.visible) continue;
      const cx = h.gx, cy = h.gy + (h.kind === "hound" ? 0.75 : 1.35), cz = h.gz;
      const vx = cx - ox, vy = cy - oy, vz = cz - oz;
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj < 0 || proj > bestT) continue;
      const px = ox + dx * proj, py = oy + dy * proj, pz = oz + dz * proj;
      if (Math.hypot(px - cx, py - cy, pz - cz) <= h.hitR) {
        bestT = proj; best = h;
      }
    }
    if (!best) return { hit: false };
    this._damageHostile(best, dmg, audio, particles, ui, game);
    return { hit: true, dist: bestT, name: best.name };
  }

  applyExplosionBlast(hx, hy, hz, radius, power, audio, particles, ui, game) {
    let hits = 0;
    for (let i = 0; i < this.hostiles.length; i++) {
      const h = this.hostiles[i];
      if (!h.alive) continue;
      const d = Math.hypot(h.gx - hx, h.gy + 1.0 - hy, h.gz - hz);
      if (d <= radius + h.hitR) {
        const fall = Math.max(0.25, 1.0 - d / (radius + h.hitR + 1));
        this._damageHostile(h, (power || 120) * fall * 1.6, audio, particles, ui, game);
        hits++;
      }
    }
    return hits;
  }

  _damageHostile(h, dmg, audio, particles, ui, game) {
    if (!h.alive) return;
    h.hp -= dmg;
    if (particles && particles.emitCrashBurst) {
      particles.emitCrashBurst(h.gx, h.gy + 1.1, h.gz, 0.45, "gravel", "clear");
    }
    if (h.hp <= 0) {
      h.alive = false;
      if (h.kind === "turret") {
        h.mesh.visible = false;
        if (audio && audio.playCrash) audio.playCrash(0.95);
        if (particles && particles.emitCrashBurst) particles.emitCrashBurst(h.gx, h.gy + 1.5, h.gz, 1.35, "volcanic", "clear");
      } else {
        h.mesh.rotation.x = Math.PI * 0.5;
        h.mesh.position.y = h.gy + 0.25;
      }
      if (game && typeof game.cash === "number") {
        game.cash += h.reward;
        if (game.progression && game.progression.addXp) game.progression.addXp(65);
      }
      if (ui) ui.toast(`🎯 Eliminated ${h.name}! +$${h.reward.toLocaleString()}`);
    }
  }

  _fireTracer(x0, y0, z0, x1, y1, z1, col = 0xff5522) {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)
    ]);
    const mat = new THREE.LineBasicMaterial({ color: col });
    const line = new THREE.Line(geo, mat);
    this.rootGroup.add(line);
    this.tracers.push({ mesh: line, life: 0.14 });
  }

  // ==========================================================================
  // PER-FRAME UPDATE (Distance Culling, Animations, Anomalies, Radiation, AI!)
  // ==========================================================================
  update(dt, px, py, pz, game) {
    const t = performance.now() * 0.001;
    const isNearNorth = (pz < -48000);
    this.rootGroup.visible = isNearNorth;
    if (!isNearNorth) return;

    // 1. Per-site distance culling
    for (let i = 0; i < this.sites.length; i++) {
      const s = this.sites[i];
      s.grp.visible = Math.hypot(px - s.x, pz - s.z) < s.cullDist;
    }

    // 2. Site animations (pulley, cable sway, dipole spin, blinking strobes, pulsing glow)
    const blinkOn = (Math.floor(t * 2.2) % 2) === 0;
    for (let i = 0; i < this.anims.length; i++) {
      const a = this.anims[i];
      if (!a.mesh) continue;
      if (a.type === "spinZ") a.mesh.rotation.z += a.speed * dt;
      else if (a.type === "spinY") a.mesh.rotation.y += a.speed * dt;
      else if (a.type === "swayZ") a.mesh.rotation.z = Math.sin(t * a.speed) * a.amp;
      else if (a.type === "blink") a.mesh.visible = blinkOn;
      else if (a.type === "pulse") {
        const sc = a.base + Math.sin(t * a.speed) * a.amp;
        a.mesh.scale.set(sc, sc, sc);
      } else if (a.type === "float") {
        a.mesh.position.y = a.baseY + Math.sin(t * a.speed) * a.amp;
      }
    }

    const audio = game && game.audio;
    const ui = game && game.ui;
    const veh = game && game.vehicle;
    const onFoot = !!(game && game.onFoot);

    // 3. Superdeep Borehole Eerie Subterranean Groan
    if (this.timers.borehole > 0) this.timers.borehole -= dt;
    const dBore = Math.hypot(px + 67800, pz + 64600);
    if (dBore < 95 && this.timers.borehole <= 0) {
      this.timers.borehole = 8.5 + Math.random() * 4.0;
      if (audio) audio.playCryptidSound("borehole_groan");
      if (game) game.cameraShake = Math.max(game.cameraShake || 0, 0.22);
      if (dBore < 34 && ui) ui.toast("🕳️ Faint metallic scraping echoes up from 12 km below the Superdeep Borehole...");
    }

    // 4. UVB-76 Periodic Soviet Buzzer Broadcast
    if (this.timers.uvb76 > 0) this.timers.uvb76 -= dt;
    const dUvb = Math.hypot(px + 71800, pz + 69200);
    if (dUvb < 460 && this.timers.uvb76 <= 0) {
      this.timers.uvb76 = 3.2;
      if (audio) audio.playCryptidSound("uvb76_buzz");
    }

    // 5. Elephant's Foot Cherenkov Radiation Breach Hazard
    if (this.timers.radTick > 0) this.timers.radTick -= dt;
    if (this.timers.radToast > 0) this.timers.radToast -= dt;
    const dFoot = Math.hypot(px - 68065, pz + 68025);
    if (dFoot < 20) {
      if (game) {
        game.empGlitchTimer = Math.max(game.empGlitchTimer || 0, 0.9);
        game.empKind = "radiation";
      }
      if (this.timers.radTick <= 0) {
        this.timers.radTick = 0.85;
        if (onFoot && game.damageLocalPlayer) {
          game.damageLocalPlayer(10, "ELEPHANT'S FOOT CORIUM", null, true);
        } else if (veh && veh.vState && veh.vState.health) {
          veh.vState.health.body = Math.max(5, veh.vState.health.body - 3);
        }
        if (this.timers.radToast <= 0 && ui) {
          this.timers.radToast = 4.5;
          ui.toast("☢️ LETHAL CORIUM RADIATION! Grab the Elephant's Foot isotope [F] & get out!", true);
        }
      }
    }

    // 6. STALKER-Style Gravity / Electro Anomaly Crater Vortices
    const dCrater = Math.hypot(px - 69650, pz + 67200);
    if (dCrater < 120) {
      for (let i = 0; i < this.anomalies.length; i++) {
        const an = this.anomalies[i];
        if (an.cd > 0) an.cd -= dt;
        an.ring.rotation.z += dt * 1.8;
        const sc = 0.92 + Math.sin(t * 5.2 + i) * 0.14;
        an.core.scale.set(sc, sc, sc);
        for (let d = 0; d < an.debris.length; d++) {
          const db = an.debris[d];
          db.ang += db.spd * dt;
          db.mesh.position.set(Math.cos(db.ang) * db.rad, db.h + Math.sin(t * 3.0 + d) * 0.45, Math.sin(db.ang) * db.rad);
          db.mesh.rotation.x += dt * 2.1; db.mesh.rotation.y += dt * 1.7;
        }
        const dist = Math.hypot(px - an.x, pz - an.z);
        if (dist < an.r && an.cd <= 0) {
          an.cd = 2.4;
          if (audio) audio.playCryptidSound("anomaly_zap");
          if (game) game.cameraShake = Math.max(game.cameraShake || 0, 0.88);
          const outAng = Math.atan2(px - an.x, pz - an.z);
          if (!onFoot && veh && veh.applyExternalImpulse) {
            veh.applyExternalImpulse(Math.sin(outAng) * 24, 16.5, Math.cos(outAng) * 24, (Math.random() - 0.5) * 6.5);
            if (veh.vState && veh.vState.health) veh.vState.health.body = Math.max(5, veh.vState.health.body - 12);
          } else if (onFoot && game.playerFoot) {
            if (game.damageLocalPlayer) game.damageLocalPlayer(22, "GRAVITY-ELECTRO ANOMALY", { x: Math.sin(outAng) * 9, y: 11.5, z: Math.cos(outAng) * 9 }, true);
          }
          if (ui) ui.toast("⚡ GRAVITY-ELECTRO ANOMALY! Weave between the vortices to reach the Artifact!", true);
        }
      }
    }

    // 7. Hostile Syndicate Guards, Sentry Turrets & Site-140 Rad-Hounds!
    for (let i = 0; i < this.hostiles.length; i++) {
      const h = this.hostiles[i];
      if (!h.alive) continue;
      const d = Math.hypot(px - h.gx, pz - h.gz);
      h.mesh.visible = (d < 420);
      if (!h.mesh.visible) continue;

      const toP = Math.atan2(px - h.gx, pz - h.gz);
      if (h.kind === "turret") {
        if (d < 145) {
          h.head.rotation.y = toP;
          h.fireCd -= dt;
          if (h.fireCd <= 0) {
            h.fireCd = 0.65;
            const spread = (Math.random() - 0.5) * 2.2;
            this._fireTracer(h.gx, h.gy + 2.0, h.gz, px + spread, py + 1.0, pz + spread, 0xffaa00);
            if (audio && audio.playImpact) audio.playImpact(0.28);
            if (d < 120 && Math.random() < 0.45) {
              if (onFoot && game.damageLocalPlayer) game.damageLocalPlayer(11, h.name || "SENTRY TURRET", null, false);
              else if (veh && veh.vState && veh.vState.health) veh.vState.health.body = Math.max(5, veh.vState.health.body - 4);
            }
          }
        }
      } else if (h.kind === "guard") {
        // Vehicle ram-kill check!
        if (!onFoot && veh && d < 3.2 && (veh.speedKmh || 0) > 22) {
          this._damageHostile(h, 200, audio, game.particles, ui, game);
          continue;
        }
        if (d < 115) {
          h.yaw = toP; h.mesh.rotation.y = h.yaw;
          if (d > 26) {
            h.gx += Math.sin(toP) * 3.8 * dt;
            h.gz += Math.cos(toP) * 3.8 * dt;
            h.gy = this._h(h.gx, h.gz);
            h.mesh.position.set(h.gx, h.gy, h.gz);
            h.phase += dt * 7.5;
            if (h.legL) h.legL.rotation.x = Math.sin(h.phase) * 0.55;
            if (h.legR) h.legR.rotation.x = -Math.sin(h.phase) * 0.55;
          }
          h.fireCd -= dt;
          if (h.fireCd <= 0) {
            const wt = h.weaponType || "ak";
            if (wt === "rpg") {
              h.fireCd = 4.6 + Math.random() * 1.4;
              this._launchRpgRocket(h.gx, h.gy + 1.5, h.gz, px, py + 0.9, pz, audio);
              if (ui && d < 120) ui.toast("🚀 INCOMING RPG-7! Evasive maneuvers!", true);
            } else if (wt === "pkm") {
              h.fireCd = 0.28 + Math.random() * 0.16;
              const spread = (Math.random() - 0.5) * 3.4;
              this._fireTracer(h.gx, h.gy + 1.35, h.gz, px + spread, py + 1.0, pz + spread, 0xffaa22);
              if (d < 105 && Math.random() < 0.32) {
                if (onFoot && game.damageLocalPlayer) game.damageLocalPlayer(7, h.name || "PKM GUNNER", null, false);
                else if (veh && veh.vState && veh.vState.health) veh.vState.health.body = Math.max(5, veh.vState.health.body - 2);
              }
            } else if (wt === "svd") {
              h.fireCd = 2.4 + Math.random() * 0.8;
              const spread = (Math.random() - 0.5) * 1.2;
              this._fireTracer(h.gx, h.gy + 1.45, h.gz, px + spread, py + 1.0, pz + spread, 0xffee55);
              if (d < 140 && Math.random() < 0.55) {
                if (onFoot && game.damageLocalPlayer) game.damageLocalPlayer(22, h.name || "SVD SNIPER", null, false);
                else if (veh && veh.vState && veh.vState.health) veh.vState.health.body = Math.max(5, veh.vState.health.body - 5);
              }
            } else {
              h.fireCd = 0.85 + Math.random() * 0.45;
              const spread = (Math.random() - 0.5) * 2.4;
              this._fireTracer(h.gx, h.gy + 1.4, h.gz, px + spread, py + 1.0, pz + spread, 0xff5522);
              if (d < 95 && Math.random() < 0.38) {
                if (onFoot && game.damageLocalPlayer) game.damageLocalPlayer(9, h.name || "AK-74 TROOPER", null, false);
                else if (veh && veh.vState && veh.vState.health) veh.vState.health.body = Math.max(5, veh.vState.health.body - 2);
              }
            }
          }
        }
      } else if (h.kind === "hound") {
        if (!onFoot && veh && d < 3.4 && (veh.speedKmh || 0) > 18) {
          this._damageHostile(h, 200, audio, game.particles, ui, game);
          continue;
        }
        if (h.atkCd > 0) h.atkCd -= dt;
        if (d < 220) {
          // PACK FRENZY MECHANIC: Weak alone, fast & lethal when swarming in numbers!
          let packNear = 0;
          for (let j = 0; j < this.hostiles.length; j++) {
            const o = this.hostiles[j];
            if (o === h || !o.alive || o.kind !== "hound") continue;
            if (Math.hypot(o.gx - h.gx, o.gz - h.gz) < 34) packNear++;
          }
          const flankOff = packNear > 0 ? Math.sin((h.packIdx || 0) * 1.3 + t * 0.8) * (d > 10 ? 0.42 : 0.12) : 0;
          const moveAng = toP + flankOff;
          h.yaw = moveAng; h.mesh.rotation.y = h.yaw;
          const spd = Math.min(17.5, 9.2 + packNear * 1.65);
          if (d > 2.5) {
            h.gx += Math.sin(moveAng) * spd * dt;
            h.gz += Math.cos(moveAng) * spd * dt;
            h.gy = this._h(h.gx, h.gz);
            h.mesh.position.set(h.gx, h.gy, h.gz);
            h.phase += dt * (11.0 + packNear * 1.8);
            for (let li = 0; li < h.legs.length; li++) {
              h.legs[li].rotation.x = Math.sin(h.phase + (li % 2) * Math.PI) * 0.72;
            }
          }
          if (d < 45 && this.timers.houndSnarl <= 0) {
            this.timers.houndSnarl = Math.max(1.2, 3.2 - packNear * 0.35);
            if (audio) audio.playCryptidSound("rad_hound_snarl");
          }
          if (d < 3.8 && h.atkCd <= 0) {
            h.atkCd = Math.max(0.85, 1.75 - packNear * 0.15);
            if (audio && audio.playImpact) audio.playImpact(0.45);
            if (onFoot && game.damageLocalPlayer) {
              const biteDmg = 8 + packNear * 6;
              game.damageLocalPlayer(biteDmg, "SITE-140 RAD-STALKER PACK", { x: Math.sin(toP) * 4, y: 2.5, z: Math.cos(toP) * 4 }, false);
              if (ui && this.timers.packToast <= 0) {
                this.timers.packToast = 3.2;
                ui.toast(packNear >= 2 ? "☢️ RAD-STALKER PACK FRENZY! Thin their numbers fast!" : "☢️ Rad-Stalker bite!", true);
              }
            } else if (veh && veh.vState && veh.vState.health) {
              const vDmg = Math.round(2 + packNear * 2.6);
              veh.vState.health.body = Math.max(5, veh.vState.health.body - vDmg);
              if (packNear >= 2 && ui && this.timers.packToast <= 0) {
                this.timers.packToast = 3.8;
                ui.toast("☢️ RAD-STALKER PACK SWARMING YOUR RIG! Run them over or shoot them!", true);
              }
            }
          }
        }
      }
    }

    if (this.timers.houndSnarl > 0) this.timers.houndSnarl -= dt;
    if (this.timers.packToast > 0) this.timers.packToast -= dt;

    // 7B. Update flying RPG-7 rockets & detonate on impact!
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const rk = this.rockets[i];
      rk.life -= dt;
      rk.x += rk.vx * dt; rk.y += rk.vy * dt; rk.z += rk.vz * dt;
      rk.vy -= 2.8 * dt;
      rk.mesh.position.set(rk.x, rk.y, rk.z);
      const gh = this._h(rk.x, rk.z);
      const dP = Math.hypot(rk.x - px, rk.y - (py + 1.0), rk.z - pz);
      if (rk.life <= 0 || rk.y <= gh + 0.3 || dP < 3.6) {
        if (audio && audio.playCrash) audio.playCrash(1.0);
        if (game && game.particles && game.particles.emitCrashBurst) {
          game.particles.emitCrashBurst(rk.x, Math.max(gh + 0.5, rk.y), rk.z, 1.55, "volcanic", "clear");
        }
        if (dP < 12.0) {
          if (game) game.cameraShake = Math.max(game.cameraShake || 0, 1.15);
          const outA = Math.atan2(px - rk.x, pz - rk.z);
          if (!onFoot && veh && veh.applyExternalImpulse) {
            veh.applyExternalImpulse(Math.sin(outA) * 20, 7.5, Math.cos(outA) * 20, (Math.random() - 0.5) * 5.0);
            if (veh.vState && veh.vState.health) veh.vState.health.body = Math.max(5, veh.vState.health.body - 18);
          } else if (onFoot && game.damageLocalPlayer) {
            game.damageLocalPlayer(52, "SYNDICATE RPG-7", { x: Math.sin(outA) * 11, y: 8.5, z: Math.cos(outA) * 11 }, true);
          }
        }
        this.rootGroup.remove(rk.mesh);
        this.rockets.splice(i, 1);
      }
    }

    // 8. Decay enemy tracer lines
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      this.tracers[i].life -= dt;
      if (this.tracers[i].life <= 0) {
        const tm = this.tracers[i].mesh;
        this.rootGroup.remove(tm);
        if (tm.geometry) tm.geometry.dispose();
        if (tm.material) tm.material.dispose();
        this.tracers.splice(i, 1);
      }
    }
  }
};
