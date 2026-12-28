// ============================================================================
// js/housing_district.js — Kamenka Pines 10-Plot Residential Neighborhood
// 5 Walk-In MiSide/Roblox-RP House Variants (1-4 Bedrooms), Swinging Doors,
// Room Light Switches, Sitting, Sleeping, Swimmable Pools, Parties & Cooking!
// ============================================================================
window.KK = window.KK || {};

KK.HousingDistrict = class HousingDistrict {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.cfg = KK.HOUSING_DISTRICT || { x: 2250, z: 950, radius: 360, streetHalfLen: 120, plotSpacingX: 48, rowOffsetZ: 34 };
    this.baseH = (this.cfg._baseH !== undefined)
      ? this.cfg._baseH
      : (world ? world.getTerrainInfo(this.cfg.x, this.cfg.z, false).height : 4.0);

    this.rootGroup = new THREE.Group();
    this.rootGroup.position.set(this.cfg.x, this.baseH, this.cfg.z);
    if (world && world.rootGroup) world.rootGroup.add(this.rootGroup);
    else scene.add(this.rootGroup);

    // 1 single shared dynamic PointLight reused between house interiors & nearest streetlamp (ZERO extra global PointLight shader loops -> 60 FPS!)
    this.sharedRoomLight = new THREE.PointLight(0xffdca0, 0, 32, 1.35);
    this.sharedRoomLight.visible = true;
    this.rootGroup.add(this.sharedRoomLight);
    this.islandNightLight = this.sharedRoomLight;
    this.streetLampPos = [];
    this.activePlotRadioStation = 0;

    this.plots = [];
    this._initSharedAssets();
    this._buildStreetGrid();
    this._initPlots();
    if (this._initResortIsland) this._initResortIsland();
    this._buildNightGlowLayer();
  }

  _makeCanvasTex(drawFn, w = 128, h = 128, repX = 2, repY = 2) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d");
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);
    return tex;
  }

  _initSharedAssets() {
    // Warm Scandinavian oak plank floor texture
    const woodTex = this._makeCanvasTex((ctx, w, h) => {
      ctx.fillStyle = "#b08458";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) {
        const y = i * (h / 8);
        ctx.fillStyle = i % 2 === 0 ? "#ba8e62" : "#a3784d";
        ctx.fillRect(0, y, w, h / 8 - 1);
        ctx.fillStyle = "#7a5634";
        ctx.fillRect(0, y + h / 8 - 1, w, 1);
        ctx.fillRect(((i * 47) % w), y, 1, h / 8);
      }
    }, 128, 128, 4, 4);

    // Warm horizontal cedar architectural siding texture
    const cedarTex = this._makeCanvasTex((ctx, w, h) => {
      ctx.fillStyle = "#a56e43";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 12; i++) {
        const y = i * (h / 12);
        ctx.fillStyle = i % 3 === 0 ? "#b3794c" : (i % 3 === 1 ? "#9d663c" : "#aa7246");
        ctx.fillRect(0, y, w, h / 12 - 1);
        ctx.fillStyle = "#6c4223";
        ctx.fillRect(0, y + h / 12 - 1, w, 1.2);
      }
    }, 128, 128, 2, 2);

    // Subtle warm travertine / porcelain kitchen & deck tile
    const tileTex = this._makeCanvasTex((ctx, w, h) => {
      ctx.fillStyle = "#ebe5db";
      ctx.fillRect(0, 0, w, h);
      const s = w / 4;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#f2ece2" : "#e3dbd0";
          ctx.fillRect(c * s + 1, r * s + 1, s - 2, s - 2);
        }
      }
    }, 128, 128, 4, 4);

    // Architectural stone paver texture for driveways, walkways & pool decks
    const paverTex = this._makeCanvasTex((ctx, w, h) => {
      ctx.fillStyle = "#8a929a";
      ctx.fillRect(0, 0, w, h);
      const rows = 4, cols = 4;
      const rw = w / cols, rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (rw * 0.5);
        for (let c = -1; c <= cols; c++) {
          ctx.fillStyle = ((r + c) % 2 === 0) ? "#aeb5bc" : "#9ea6ae";
          ctx.fillRect(c * rw + off + 1.5, r * rh + 1.5, rw - 3, rh - 3);
        }
      }
    }, 128, 128, 5, 5);

    // Manicured striped suburban lawn texture
    const lawnTex = this._makeCanvasTex((ctx, w, h) => {
      ctx.fillStyle = "#487c41";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#4f8647" : "#42733c";
        ctx.fillRect(i * (w / 4), 0, w / 4, h);
      }
    }, 128, 128, 4, 4);

    // Standing-seam modern roof texture
    const roofTex = this._makeCanvasTex((ctx, w, h) => {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      for (let i = 0; i < 8; i++) ctx.fillRect(i * (w / 8), 0, 2, h);
    }, 128, 128, 4, 2);

    // Subtle modern stucco texture (tinted by wallColor!)
    const stuccoTex = this._makeCanvasTex((ctx, w, h) => {
      ctx.fillStyle = "#f7f5f0";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 180; i++) {
        const x = (i * 37) % w, y = (i * 73) % h;
        ctx.fillStyle = i % 2 === 0 ? "rgba(0,0,0,0.035)" : "rgba(255,255,255,0.06)";
        ctx.fillRect(x, y, 3, 3);
      }
    }, 128, 128, 3, 2);

    // Gen-future photovoltaic solar panel array texture
    const solarTex = this._makeCanvasTex((ctx, w, h) => {
      ctx.fillStyle = "#0f1e36";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      for (let i = 0; i <= 4; i++) {
        ctx.beginPath(); ctx.moveTo(i * (w / 4), 0); ctx.lineTo(i * (w / 4), h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * (h / 4)); ctx.lineTo(w, i * (h / 4)); ctx.stroke();
      }
    }, 128, 128, 3, 2);

    // Cozy woven geometric rug texture
    const rugTex = this._makeCanvasTex((ctx, w, h) => {
      ctx.fillStyle = "#b55a45";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#f4e6d2";
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.strokeStyle = "#e8c088";
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, w - 36, h - 36);
    }, 128, 128, 1, 1);

    // Illuminated Entrance Monument Sign ("OSTROV SOLNECHNY")
    const signTex = this._makeCanvasTex((ctx, w, h) => {
      ctx.fillStyle = "#18212b";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "900 40px monospace";
      ctx.textAlign = "center";
      ctx.fillText("OSTROV SOLNECHNY", w * 0.5, h * 0.54);
      ctx.fillStyle = "#7dd3fc";
      ctx.font = "700 18px monospace";
      ctx.fillText("MINI-TOWN • 10 HOMES • MART • GARAGE • WATER PARK", w * 0.5, h * 0.80);
    }, 512, 128, 1, 1);

    // Load 3 Custom Generated TV Channel Textures (Ch 1 Memes, Ch 2 Nissan GT-R, Ch 3 Oblast-24 Politics!)
    const loader = new THREE.TextureLoader();
    const verQ = window.__KK_MANIFEST_VER__ ? ("?v=" + window.__KK_MANIFEST_VER__) : "";
    const tvMemesTex = loader.load("assets/tv/ch_memes.jpg" + verQ);
    const tvGtrTex = loader.load("assets/tv/ch_gtr.jpg" + verQ);
    const tvPolTex = loader.load("assets/tv/ch_politics.jpg" + verQ);

    // Load 5 Custom Mood Posters (Synthwave, Cozy Rainy Cabin, Alpine Minimalist, Midnight JDM, Retro Cosmonaut)
    this.posterMats = [1, 2, 3, 4, 5].map((n) => {
      const pTex = loader.load(`assets/posters/poster_${n}.jpg` + verQ);
      return new THREE.MeshLambertMaterial({ map: pTex, emissive: 0x222222, emissiveMap: pTex });
    });

    this.tex = { woodTex, cedarTex, tileTex, paverTex, lawnTex, roofTex, stuccoTex, solarTex, rugTex, signTex };

    this.mats = {
      asphaltPlain: new THREE.MeshLambertMaterial({ color: 0x2c323a }),
      sidewalk: new THREE.MeshLambertMaterial({ map: paverTex, color: 0xd8dce0 }),
      paverWarm: new THREE.MeshLambertMaterial({ map: paverTex, color: 0xe6dfd3 }),
      grassPad: new THREE.MeshLambertMaterial({ map: lawnTex }),
      woodFloor: new THREE.MeshLambertMaterial({ map: woodTex }),
      cedarSiding: new THREE.MeshLambertMaterial({ map: cedarTex }),
      tileFloor: new THREE.MeshLambertMaterial({ map: tileTex }),
      solarPanel: new THREE.MeshLambertMaterial({ map: solarTex, emissive: 0x082f49 }),
      intWall: new THREE.MeshLambertMaterial({ color: 0xf7f2e8 }),
      intCeiling: new THREE.MeshLambertMaterial({ color: 0xfbf9f5 }),
      intAccentWall: new THREE.MeshLambertMaterial({ color: 0xdfe7e3 }),
      intTrim: new THREE.MeshLambertMaterial({ color: 0xe5dccd }),
      baseboard: new THREE.MeshLambertMaterial({ color: 0x6b4c34 }),
      glass: new THREE.MeshLambertMaterial({ color: 0x9cd6f0, transparent: true, opacity: 0.36 }),
      glassDark: new THREE.MeshLambertMaterial({ color: 0x5288a8, transparent: true, opacity: 0.44 }),
      mirrorGlass: new THREE.MeshPhongMaterial({ color: 0xd8eef8, emissive: 0x1b3545, specular: 0xffffff, shininess: 140 }),
      windowFrame: new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
      mullionBlack: new THREE.MeshLambertMaterial({ color: 0x161b22 }),
      curtain: new THREE.MeshLambertMaterial({ color: 0xf0e4d6 }),
      doorWood: new THREE.MeshLambertMaterial({ color: 0x7c4e2d }),
      doorModern: new THREE.MeshLambertMaterial({ color: 0x2a313a }),
      brass: new THREE.MeshLambertMaterial({ color: 0xe6b84c }),
      goldTrim: new THREE.MeshPhongMaterial({ color: 0xf5c542, emissive: 0x3a2805, specular: 0xfff5cc, shininess: 95 }),
      marbleWhite: new THREE.MeshLambertMaterial({ color: 0xf8fafc, map: tileTex }),
      darkMetal: new THREE.MeshLambertMaterial({ color: 0x1f252d }),
      chrome: new THREE.MeshLambertMaterial({ color: 0xdbe4ee }),
      counter: new THREE.MeshLambertMaterial({ color: 0xf3f0ea }),
      cabinet: new THREE.MeshLambertMaterial({ color: 0x546e63 }),
      cabinetModern: new THREE.MeshLambertMaterial({ color: 0x2d3748 }),
      sofaFabric: new THREE.MeshLambertMaterial({ color: 0x45637d }),
      sofaCream: new THREE.MeshLambertMaterial({ color: 0xe7dfd2 }),
      pillowGold: new THREE.MeshLambertMaterial({ color: 0xe2a84b }),
      pillowSage: new THREE.MeshLambertMaterial({ color: 0x6b9080 }),
      bedFrame: new THREE.MeshLambertMaterial({ color: 0x64432b }),
      bedSheet: new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
      bedBlanketA: new THREE.MeshLambertMaterial({ color: 0x3b6e8c }),
      bedBlanketB: new THREE.MeshLambertMaterial({ color: 0xa4545e }),
      bedBlanketC: new THREE.MeshLambertMaterial({ color: 0x4d7c5c }),
      bedBlanketD: new THREE.MeshLambertMaterial({ color: 0x8b6b3e }),
      rugWarm: new THREE.MeshLambertMaterial({ map: rugTex }),
      rugCool: new THREE.MeshLambertMaterial({ map: rugTex, color: 0x89b4c4 }),
      artA: new THREE.MeshLambertMaterial({ color: 0x3b82f6 }),
      artB: new THREE.MeshLambertMaterial({ color: 0xd97706 }),
      foliage: new THREE.MeshLambertMaterial({ color: 0x2f6e38 }),
      foliageLight: new THREE.MeshLambertMaterial({ color: 0x458b46 }),
      blossomPink: new THREE.MeshLambertMaterial({ color: 0xf9a8d4 }),
      flowerGold: new THREE.MeshLambertMaterial({ color: 0xfbbf24 }),
      flowerViolet: new THREE.MeshLambertMaterial({ color: 0xc084fc }),
      hedge: new THREE.MeshLambertMaterial({ color: 0x2a5c32 }),
      terracotta: new THREE.MeshLambertMaterial({ color: 0xb85d3b }),
      stoneWall: new THREE.MeshLambertMaterial({ color: 0x8b867e }),
      poolTile: new THREE.MeshLambertMaterial({ color: 0x38bdf8, emissive: 0x0b4a6f }),
      poolWater: new THREE.MeshLambertMaterial({ color: 0x22d3ee, emissive: 0x0e7490, transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
      lampOff: new THREE.MeshLambertMaterial({ color: 0xdbe4ec }),
      lampOn: new THREE.MeshBasicMaterial({ color: 0xfff1c9 }),
      ledWarm: new THREE.MeshBasicMaterial({ color: 0xffebb8 }),
      ledCyan: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      tvOff: new THREE.MeshLambertMaterial({ color: 0x111827 }),
      tvOn: new THREE.MeshBasicMaterial({ color: 0x60a5fa }),
      tvCh1: new THREE.MeshBasicMaterial({ map: tvMemesTex }),
      tvCh2: new THREE.MeshBasicMaterial({ map: tvGtrTex }),
      tvCh3: new THREE.MeshBasicMaterial({ map: tvPolTex }),
      fireGlow: new THREE.MeshBasicMaterial({ color: 0xff7b29 }),
      signPost: new THREE.MeshLambertMaterial({ color: 0x523823 }),
      signBoard: new THREE.MeshLambertMaterial({ color: 0xfef3c7 }),
      monumentSign: new THREE.MeshBasicMaterial({ map: signTex }),
      heliPad: new THREE.MeshLambertMaterial({ color: 0x27313f }),
      heliMark: new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
      crosswalk: new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })
    };
    this.tvChannelMats = [this.mats.tvOff, this.mats.tvCh1, this.mats.tvCh2, this.mats.tvCh3];
    this.tvChannelNames = ["OFF", "CH 1: Oblast Meme TV", "CH 2: Nissan GT-R Touge Live", "CH 3: Oblast-24 Politics"];
  }

  _addStylizedTree(parent, x, y, z, scale = 1.0, isPine = true) {
    // Trunk
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.22 * scale, 2.2 * scale, 6), this.mats.bedFrame);
    trunk.position.set(x, y + 1.1 * scale, z);
    parent.add(trunk);
    if (isPine) {
      for (let i = 0; i < 3; i++) {
        const rad = (1.55 - i * 0.36) * scale;
        const h = (1.9 - i * 0.15) * scale;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7), i === 2 ? this.mats.foliageLight : this.mats.foliage);
        cone.position.set(x, y + (2.3 + i * 1.05) * scale, z);
        parent.add(cone);
      }
    } else {
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45 * scale, 0), this.mats.foliageLight);
      crown.position.set(x, y + 3.0 * scale, z);
      parent.add(crown);
    }
  }

  _addPottedPlant(parent, x, y, z, scale = 1.0, potMat = null) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.17 * scale, 0.38 * scale, 8), potMat || this.mats.terracotta);
    pot.position.set(x, y + 0.19 * scale, z);
    parent.add(pot);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 * scale, 0), this.mats.foliageLight);
    bush.position.set(x, y + 0.56 * scale, z);
    parent.add(bush);
    const bush2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 * scale, 0), this.mats.foliage);
    bush2.position.set(x + 0.12 * scale, y + 0.72 * scale, z - 0.08 * scale);
    parent.add(bush2);
  }

  _buildStreetGrid() {
    const grp = new THREE.Group();
    const streetLen = 224; // Stops cleanly at both roundabout rims (±112m) — zero clipping!
    // Main East-West paved boulevard ("Solnechnaya Boulevard")
    const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(streetLen, 0.14, 11.8), this.mats.asphaltPlain);
    mainRoad.position.set(0, 0.05, 0);
    mainRoad.receiveShadow = true;
    grp.add(mainRoad);

    // Dashed yellow centerlines
    for (let x = -102; x <= 102; x += 10) {
      this._addBox(grp, 5.2, 0.16, 0.22, this.mats.heliMark, x, 0.055, 0);
    }
    // Crisp white crosswalks cleanly outside both roundabouts
    for (const cx of [-108, 108]) {
      for (let cz = -4.2; cz <= 4.2; cz += 1.4) {
        this._addBox(grp, 2.8, 0.16, 0.65, this.mats.crosswalk, cx, 0.056, cz);
      }
    }

    // North & South Travertine Paver Sidewalks + Raised Curbs (stop cleanly at roundabout aprons ±110.5m!)
    for (const sz of [-7.5, 7.5]) {
      this._addBox(grp, 220, 0.22, 3.2, this.mats.sidewalk, 0, 0.08, sz);
    }

    // Revamped Smooth 32-Segment Circular Roundabouts at West (-128) & East (+128) Ends (zero clipping!)
    for (const ex of [-128, 128]) {
      const outerApron = new THREE.Mesh(new THREE.CylinderGeometry(17.8, 18.0, 0.10, 32), this.mats.sidewalk);
      outerApron.position.set(ex, 0.035, 0);
      grp.add(outerApron);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(16.4, 16.4, 0.16, 32), this.mats.asphaltPlain);
      pad.position.set(ex, 0.068, 0);
      grp.add(pad);
      // Clean circular dashed white roundabout lane markings (12 segments around r=11.4m)
      for (let d = 0; d < 12; d++) {
        const ang = (d / 12) * Math.PI * 2;
        this._addBox(grp, 2.2, 0.04, 0.24, this.mats.crosswalk, ex + Math.cos(ang) * 11.4, 0.158, Math.sin(ang) * 11.4, -ang + Math.PI * 0.5);
      }
      // Raised circular stone curb + glowing warm LED ring + flowerbed + centerpiece lantern obelisk!
      const curb = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.5, 0.34, 28), this.mats.paverWarm);
      curb.position.set(ex, 0.18, 0);
      grp.add(curb);
      const glowRing = new THREE.Mesh(new THREE.RingGeometry(6.15, 6.45, 28), this.mats.ledWarm);
      glowRing.rotation.x = -Math.PI * 0.5;
      glowRing.position.set(ex, 0.36, 0);
      grp.add(glowRing);
      const island = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 0.42, 24), this.mats.grassPad);
      island.position.set(ex, 0.22, 0);
      grp.add(island);
      // Ornamental flower ring around centerpiece
      const flMats = [this.mats.blossomPink, this.mats.flowerGold, this.mats.flowerViolet];
      for (let f = 0; f < 8; f++) {
        const fa = (f / 8) * Math.PI * 2;
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), flMats[f % flMats.length]);
        bush.position.set(ex + Math.cos(fa) * 3.8, 0.58, Math.sin(fa) * 3.8);
        grp.add(bush);
      }
      // Glowing lantern obelisk centerpiece
      this._addBox(grp, 1.4, 0.7, 1.4, this.mats.stoneWall, ex, 0.70, 0);
      this._addBox(grp, 0.55, 3.4, 0.55, this.mats.darkMetal, ex, 2.75, 0);
      this._addBox(grp, 0.85, 0.95, 0.85, this.mats.ledWarm, ex, 4.65, 0);
      this._addBox(grp, 1.05, 0.16, 1.05, this.mats.darkMetal, ex, 5.20, 0);
    }

    // East Travertine Promenade starting cleanly at East Roundabout outer rim (+144.4m -> +158m)!
    this._addBox(grp, 14, 0.18, 12.0, this.mats.paverWarm, 151.4, 0.08, 0);

    // Sleek Modern Boulevard Streetlamps, Festive Overhead String Lights & Planter Trees!
    for (let x = -108; x <= 108; x += 36) {
      for (const sz of [-8.8, 8.8]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 5.4, 6), this.mats.darkMetal);
        pole.position.set(x, 2.7, sz);
        grp.add(pole);
        this._addBox(grp, 0.12, 0.10, 1.45, this.mats.darkMetal, x, 5.35, sz > 0 ? sz - 0.65 : sz + 0.65);
        this._addBox(grp, 0.44, 0.10, 0.72, this.mats.ledWarm, x, 5.26, sz > 0 ? sz - 1.15 : sz + 1.15);
      }
      // Festive glowing warm bulb garlands strung across the boulevard at every lamp pair!
      for (let bi = -3; bi <= 3; bi++) {
        const bz = bi * 2.2;
        const sag = (1 - (bi * bi) / 10) * 0.55;
        this._addBox(grp, 0.22, 0.22, 0.22, (Math.abs(bi) % 2 === 0) ? this.mats.ledWarm : this.mats.ledCyan, x, 5.1 - sag, bz);
      }
      // Boulevard trees between plots along sidewalk verge
      if (x > -100 && x < 100) {
        this._addStylizedTree(grp, x + 18, 0.16, -10.8, 0.95, (x % 72 === 0));
        this._addStylizedTree(grp, x + 18, 0.16, 10.8, 0.95, (x % 72 !== 0));
      }
    }

    // Gen-Future Illuminated Stone & Cedar "KAMENKA PINES" Entrance Monument at West Boulevard Entry
    this._addBox(grp, 1.4, 2.2, 7.6, this.mats.stoneWall, -118, 1.1, -15.5);
    this._addBox(grp, 0.25, 1.55, 6.4, this.mats.monumentSign, -117.25, 1.25, -15.5);
    this._addBox(grp, 1.55, 0.12, 7.8, this.mats.cedarSiding, -118, 2.24, -15.5);
    this._addBox(grp, 0.16, 0.08, 6.6, this.mats.ledCyan, -117.22, 0.42, -15.5);

    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(grp, null, { castShadow: false, receiveShadow: true });
    }
    this.rootGroup.add(grp);
    this.streetGroup = grp;
  }

  _buildNightGlowLayer() {
    // 1 tiny 64x64 radial golden gradient texture shared by ALL fixed streetlamp ground pools!
    const cv = document.createElement("canvas");
    cv.width = 64; cv.height = 64;
    const ctx = cv.getContext("2d");
    const grd = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    grd.addColorStop(0.0, "rgba(255, 224, 145, 0.95)");
    grd.addColorStop(0.42, "rgba(255, 184, 88, 0.42)");
    grd.addColorStop(1.0, "rgba(255, 160, 60, 0.0)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 64, 64);
    const poolTex = new THREE.CanvasTexture(cv);

    this.nightPoolMat = new THREE.MeshBasicMaterial({
      map: poolTex, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
    });
    this.nightConeMat = new THREE.MeshBasicMaterial({
      color: 0xffd280, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });

    const lamps = [];
    const addLamp = (x, y, z, r = 9.5, cone = true) => lamps.push({ x, y, z, r, cone });

    // 1. Main Boulevard Streetlamps (both sides!)
    for (let x = -108; x <= 108; x += 36) {
      addLamp(x, 5.25, -7.6, 10.5, true);
      addLamp(x, 5.25,  7.6, 10.5, true);
    }
    // 2. All 3 Grand Roundabout Lantern Obelisks
    for (const ex of [-132, 0, 132]) addLamp(ex, 4.9, 0, 15.5, true);
    // 3. Residential 10-House Front Driveways & Yards (warm cozy glow in front of every house!)
    for (let x = -104; x <= 104; x += 52) {
      addLamp(x, 4.4, -30, 12.5, false);
      addLamp(x, 4.4,  30, 12.5, false);
    }
    // 4. Blossom Lane Scenic Approach & Solnechny Arch Bridge
    for (let x = -270; x >= -720; x -= 75) {
      addLamp(x, 4.0, -7.8, 9.0, true);
      addLamp(x, 4.0,  7.8, 9.0, true);
    }
    for (const bx of [-212, -182, -154]) addLamp(bx, 5.4, 0, 11.5, true);
    // 5. South Waterfront Hubs (Mini-Mart, Café, Charity Monument, Town Garage, Beach Stage, Water Park & Pier!)
    addLamp(-114, 4.6, 76, 14.0, true);  // 24/7 Mini-Mart
    addLamp(-76,  4.6, 76, 14.0, true);  // Kamenka Café
    addLamp(-18,  5.5, 88, 16.0, true);  // Charity Foundation Monument
    addLamp(36,   4.8, 76, 14.0, true);  // Town Garage
    addLamp(76,   6.0, 90, 18.0, false); // Beach Party Stage
    addLamp(166,  5.8, -8, 16.0, false); // Water Park Plaza
    addLamp(184,  5.0, 28, 16.0, false); // Lazy River Loop
    addLamp(246,  3.5,  0, 12.0, true);  // Lagoon Pier
    addLamp(289,  4.2,  0, 14.0, false); // Floating Tiki Sandbar Island

    this.streetLampPos = lamps;
    const poolsGrp = new THREE.Group();
    const conesGrp = new THREE.Group();
    const discGeo = new THREE.CircleGeometry(1, 14);
    discGeo.rotateX(-Math.PI * 0.5);
    const coneGeo = new THREE.ConeGeometry(3.4, 5.0, 10, 1, true);
    coneGeo.translate(0, -2.5, 0);

    for (let i = 0; i < lamps.length; i++) {
      const lp = lamps[i];
      const pool = new THREE.Mesh(discGeo, this.nightPoolMat);
      pool.scale.set(lp.r, 1, lp.r);
      pool.position.set(lp.x, 0.25, lp.z);
      poolsGrp.add(pool);
      if (lp.cone) {
        const cn = new THREE.Mesh(coneGeo, this.nightConeMat);
        cn.position.set(lp.x, lp.y, lp.z);
        conesGrp.add(cn);
      }
    }
    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(poolsGrp, null, { castShadow: false, receiveShadow: false });
      KK.mergeStaticGroup(conesGrp, null, { castShadow: false, receiveShadow: false });
    }
    poolsGrp.visible = false;
    conesGrp.visible = false;
    this.rootGroup.add(poolsGrp, conesGrp);
    this.nightPoolsGrp = poolsGrp;
    this.nightConesGrp = conesGrp;
  }

  _initPlots() {
    const spX = this.cfg.plotSpacingX || 48;
    const rowZ = this.cfg.rowOffsetZ || 34;
    for (let i = 0; i < 10; i++) {
      const isNorth = i < 5;
      const col = i % 5;
      const lx = (col - 2) * spX;
      const lz = isNorth ? -rowZ : rowZ;
      const rotY = isNorth ? 0 : Math.PI; // Local +Z always faces the street!
      const plot = {
        id: i + 1,
        lx, lz, rotY,
        gx: this.cfg.x + lx,
        gz: this.cfg.z + lz,
        ownerName: null,
        ownerIsLocal: false,
        variantId: null,
        wallColor: null,
        accentColor: null,
        roofColor: null,
        locked: false,
        partyOn: false,
        lightsOn: { living: true, kitchen: true, bed1: true, bed2: true, bed3: true, bed4: true, exterior: true },
        tvOn: false,
        group: new THREE.Group(),
        houseGroup: null,
        interiorGroup: null,
        doors: [],
        lampMeshes: {},
        tvScreenMesh: null,
        partyLightsGrp: null,
        wallBoxes: [],
        floorZones: [],
        poolBox: null,
        interactables: []
      };
      plot.group.position.set(lx, 0, lz);
      plot.group.rotation.y = rotY;
      this.rootGroup.add(plot.group);

      this._buildPlotBase(plot);
      this.plots.push(plot);
    }
  }

  _plotLocalToWorld(plot, x, y, z) {
    const c = Math.cos(plot.rotY), s = Math.sin(plot.rotY);
    return {
      x: plot.gx + x * c + z * s,
      y: this.baseH + y,
      z: plot.gz - x * s + z * c
    };
  }

  _worldToPlotLocal(plot, gx, gz) {
    const dx = gx - plot.gx, dz = gz - plot.gz;
    const c = Math.cos(plot.rotY), s = Math.sin(plot.rotY);
    return {
      x: dx * c - dz * s,
      z: dx * s + dz * c
    };
  }

  _buildPlotBase(plot) {
    const baseGrp = new THREE.Group();
    // Clean manicured striped suburban lawn (42m x 42m)
    this._addBox(baseGrp, 42, 0.10, 42, this.mats.grassPad, 0, 0.04, 0);

    // Architectural stone-paver driveway apron connecting to Solnechnaya Boulevard (local +Z = street side)
    this._addBox(baseGrp, 8.6, 0.14, 24, this.mats.paverWarm, 11.5, 0.06, 14.5);
    // Modern EV / curb accent edge strips along driveway
    this._addBox(baseGrp, 0.18, 0.16, 24, this.mats.stoneWall, 7.1, 0.07, 14.5);
    this._addBox(baseGrp, 0.18, 0.16, 24, this.mats.stoneWall, 15.9, 0.07, 14.5);

    // Warm travertine front walkway from sidewalk to front porch
    this._addBox(baseGrp, 2.8, 0.15, 15, this.mats.paverWarm, 0, 0.07, 17.0);

    // Glowing warm solar garden path bollards lining the front walkway (magic at dusk/night!)
    for (const bz of [12.5, 16.5, 20.5]) {
      for (const bx of [-1.75, 1.75]) {
        this._addBox(baseGrp, 0.12, 0.56, 0.12, this.mats.darkMetal, bx, 0.30, bz);
        this._addBox(baseGrp, 0.14, 0.14, 0.14, this.mats.ledWarm, bx, 0.62, bz);
      }
    }

    // Neat front yard low boxwood garden hedges + corner landscaping trees
    this._addBox(baseGrp, 13.5, 0.72, 0.85, this.mats.hedge, -11.5, 0.40, 20.2);
    this._addBox(baseGrp, 0.85, 0.72, 34.0, this.mats.hedge, -20.2, 0.40, 2.0);
    this._addBox(baseGrp, 0.85, 0.72, 34.0, this.mats.hedge, 20.2, 0.40, 2.0);
    this._addStylizedTree(baseGrp, -16.8, 0.08, 16.5, 0.92, false);
    this._addStylizedTree(baseGrp, -17.2, 0.08, -16.0, 1.15, true);
    this._addStylizedTree(baseGrp, 17.2, 0.08, -16.2, 1.05, true);

    // Sleek Modern Cedar & Steel Plot Sign + Mailbox right by the front curb (post stops cleanly under sign!)
    this._addBox(baseGrp, 0.14, 0.98, 0.14, this.mats.darkMetal, -4.4, 0.49, 21.8);
    this._addBox(baseGrp, 1.68, 0.82, 0.10, this.mats.cedarSiding, -4.4, 1.38, 21.8);
    this._addBox(baseGrp, 1.54, 0.06, 0.16, this.mats.ledWarm, -4.4, 1.78, 21.8);
    this._addBox(baseGrp, 0.32, 0.28, 0.52, this.mats.darkMetal, -2.6, 1.14, 21.8);
    const mpost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.12, 6), this.mats.darkMetal);
    mpost.position.set(-2.6, 0.56, 21.8);
    baseGrp.add(mpost);

    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(baseGrp, null, { castShadow: false, receiveShadow: true });
    }
    plot.group.add(baseGrp);
    plot.baseGroup = baseGrp;

    // Dedicated readable front/back CanvasTexture sign board (not merged so text updates live on claim/clear!)
    const signGeo = new THREE.PlaneGeometry(1.52, 0.68);
    const signMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const signFront = new THREE.Mesh(signGeo, signMat);
    signFront.position.set(-4.4, 1.38, 21.86);
    const signBack = new THREE.Mesh(signGeo, signMat);
    signBack.position.set(-4.4, 1.38, 21.74);
    signBack.rotation.y = Math.PI;
    plot.group.add(signFront, signBack);
    plot.signMat = signMat;
    this._updatePlotSign(plot);

    // Register permanent plot sign interactable
    const signW = this._plotLocalToWorld(plot, -3.6, 1.0, 21.8);
    plot.signInteractable = {
      type: "plot_sign", plot, x: signW.x, y: signW.y, z: signW.z, radius: 4.0,
      getLabel: () => plot.variantId
        ? `🏡 [F] Manage Plot #${plot.id} (${KK.HOUSE_VARIANTS[plot.variantId].name} • ${plot.ownerName || "Owned"})`
        : `🏡 [F] Claim & Build on Plot #${plot.id} (7 House Variants!)`
    };
  }

  _updatePlotSign(plot) {
    if (!plot || !plot.signMat) return;
    const c = document.createElement("canvas");
    c.width = 512; c.height = 224;
    const ctx = c.getContext("2d");
    const vDef = plot.variantId && KK.HOUSE_VARIANTS ? KK.HOUSE_VARIANTS[plot.variantId] : null;
    ctx.fillStyle = vDef ? "#0f172a" : "#fef3c7";
    ctx.fillRect(0, 0, 512, 224);
    ctx.strokeStyle = vDef ? "#38bdf8" : "#b45309";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 496, 208);
    ctx.textAlign = "center";
    if (vDef) {
      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 36px sans-serif";
      ctx.fillText(`PLOT #${plot.id}  •  ${(plot.ownerName || "OWNED").toUpperCase().slice(0, 14)}`, 256, 68);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 32px sans-serif";
      ctx.fillText(vDef.name.toUpperCase().slice(0, 24), 256, 128);
      ctx.fillStyle = "#2de08b";
      ctx.font = "bold 24px monospace";
      ctx.fillText("PRESS [F] TO MANAGE", 256, 182);
    } else {
      ctx.fillStyle = "#78350f";
      ctx.font = "bold 46px sans-serif";
      ctx.fillText(`PLOT #${plot.id} — FOR SALE`, 256, 82);
      ctx.fillStyle = "#0f766e";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText("7 WALK-IN HOMES AVAILABLE", 256, 138);
      ctx.fillStyle = "#b45309";
      ctx.font = "bold 26px monospace";
      ctx.fillText("PRESS [F] TO CLAIM & BUILD", 256, 188);
    }
    const tex = new THREE.CanvasTexture(c);
    if (plot.signMat.map) plot.signMat.map.dispose();
    plot.signMat.map = tex;
    plot.signMat.needsUpdate = true;
  }

  // ==========================================================================
  // ARCHITECTURAL MODULAR BUILDER HELPERS (Clean MiSide / Roblox-RP Craft!)
  // ==========================================================================
  _addBox(parent, w, h, d, mat, x, y, z, ry = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (ry) m.rotation.y = ry;
    parent.add(m);
    return m;
  }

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
  }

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
  }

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
  }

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
  }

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
  }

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
  }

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
  }

  _addWallArt(parent, x, y, z, ry, w = 1.25, h = 0.85, artMat = null) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    this._addBox(g, w + 0.10, h + 0.10, 0.06, this.mats.darkMetal, 0, 0, 0);
    this._addBox(g, w, h, 0.08, artMat || this.mats.artA, 0, 0, 0.01);
    parent.add(g);
  }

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
  }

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
  }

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
  }

  _addWallMirror(parent, x, y, z, ry, w = 0.95, h = 1.35) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    this._addBox(g, w + 0.12, h + 0.12, 0.05, this.mats.goldTrim, 0, 0, 0);
    this._addBox(g, w, h, 0.07, this.mats.mirrorGlass, 0, 0, 0.01);
    parent.add(g);
  }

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
  }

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
  }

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
  }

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
  }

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
  }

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

  // ==========================================================================
  // BUILD / REBUILD A HOUSE VARIANT ON A PLOT
  // ==========================================================================
  setPlotHouse(plotId, opts = {}) {
    const plot = this.plots.find((p) => p.id === plotId);
    if (!plot) return null;

    // Dispose previous house geometry cleanly (zero GPU leak!)
    if (plot.houseGroup) {
      plot.group.remove(plot.houseGroup);
      plot.houseGroup.traverse((ch) => {
        if (ch.isMesh && ch.geometry) ch.geometry.dispose();
      });
      plot.houseGroup = null;
      plot.interiorGroup = null;
    }
    plot.doors = [];
    plot.lampMeshes = {};
    plot.tvScreenMesh = null;
    plot.partyLightsGrp = null;
    plot.wallBoxes = [];
    plot.floorZones = [];
    plot.poolBox = null;
    plot.interactables = [plot.signInteractable];

    const vid = opts.variantId;
    if (!vid || !KK.HOUSE_VARIANTS[vid]) {
      plot.variantId = null;
      plot.ownerName = null;
      plot.ownerIsLocal = false;
      plot.ownerPeerId = null;
      plot.partyOn = false;
      this._updatePlotSign(plot);
      return plot;
    }

    const vDef = KK.HOUSE_VARIANTS[vid];
    plot.variantId = vid;
    plot.ownerName = opts.ownerName || plot.ownerName || "Player";
    plot.ownerIsLocal = opts.ownerIsLocal !== undefined ? !!opts.ownerIsLocal : plot.ownerIsLocal;
    plot.ownerPeerId = plot.ownerIsLocal ? null : (opts.ownerPeerId || plot.ownerPeerId || null);
    this._updatePlotSign(plot);
    plot.wallColor = opts.wallColor || vDef.wallColor;
    plot.accentColor = opts.accentColor || vDef.accentColor;
    plot.roofColor = opts.roofColor || vDef.roofColor;
    if (opts.locked !== undefined) plot.locked = !!opts.locked;
    if (opts.partyOn !== undefined) plot.partyOn = !!opts.partyOn;

    const wallMat = new THREE.MeshLambertMaterial({
      color: plot.wallColor,
      map: vid === "dacha" ? this.tex.cedarTex : this.tex.stuccoTex
    });
    const accentMat = new THREE.MeshLambertMaterial({ color: plot.accentColor, map: this.tex.cedarTex });
    const roofMat = new THREE.MeshLambertMaterial({ color: plot.roofColor, map: this.tex.roofTex });

    const houseGrp = new THREE.Group();
    const extGrp = new THREE.Group();
    const intGrp = new THREE.Group();
    const dynGrp = new THREE.Group();
    houseGrp.add(extGrp, intGrp, dynGrp);

    const addCollider = (x0, z0, x1, z1, minY, maxY) => {
      const horiz = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
      const padX = horiz ? 0 : 0.14;
      const padZ = horiz ? 0.14 : 0;
      plot.wallBoxes.push({
        minX: Math.min(x0, x1) - padX, maxX: Math.max(x0, x1) + padX,
        minZ: Math.min(z0, z1) - padZ, maxZ: Math.max(z0, z1) + padZ,
        minY, maxY
      });
    };

    const y1 = 0.28; // Raised foundation floor height
    const fH = 3.05; // Cozy 3.05m ceiling height (1:1 human scale!)

    // Shuffled 5-mood poster deck per house so every room has varied, lively wall art!
    const posterDeck = [0, 1, 2, 3, 4];
    for (let pi = posterDeck.length - 1; pi > 0; pi--) {
      const pj = Math.floor(Math.random() * (pi + 1));
      const tmp = posterDeck[pi]; posterDeck[pi] = posterDeck[pj]; posterDeck[pj] = tmp;
    }
    let posterCursor = 0;
    const nextPoster = () => posterDeck[(posterCursor++) % posterDeck.length];

    if (vid === "dacha") {
      // ── TIER 1: COZY A-FRAME TIMBER CABIN (Dramatic Steep Triangle Peak + Glass Gable + Stone Hearth!) ──
      const hw = 5.0, hd = 4.2;
      this._addBox(extGrp, hw * 2 + 0.4, 0.28, hd * 2 + 0.4, this.mats.stoneWall, 0, 0.14, 0);
      this._addBox(extGrp, hw * 2 - 0.2, 0.06, hd * 2 - 0.2, this.mats.woodFloor, 0, y1, 0);
      // Wrap-around front timber deck + stone hearth chimney rising on the West side!
      this._addBox(extGrp, hw * 2 + 0.6, 0.24, 3.0, this.mats.cedarSiding, 0, 0.12, hd + 1.5);
      this._addBox(extGrp, 1.4, 7.6, 1.4, this.mats.stoneWall, -hw - 0.45, 3.8, -0.6);
      this._addBox(extGrp, 1.65, 0.18, 1.65, this.mats.darkMetal, -hw - 0.45, 7.68, -0.6);
      this._addBox(extGrp, 0.22, 0.28, 0.22, this.mats.ledWarm, -1.1, y1 + 2.1, hd + 0.18);
      this._addPottedPlant(extGrp, -3.2, 0.24, hd + 2.2, 1.0);
      this._addPottedPlant(extGrp, 3.2, 0.24, hd + 2.2, 1.0);
      plot.floorZones.push({ kind: "flat", minX: -hw, maxX: hw, minZ: -hd, maxZ: hd + 3.0, y: y1 });

      // Exterior walls (front door + panoramic rear glass + cozy side walls)
      this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y1, fH, 1.4, 2.25, "A-Frame Cabin Door", addCollider);
      this._addPanoramicGlassWall(extGrp, -hw, -hd, hw, -hd, y1, fH, accentMat, addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y1, fH, 2.0, 1.4, 0.85, addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y1, fH, 2.0, 1.4, 0.85, addCollider);
      this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, 0.8, -hd, 0.8, hd, y1, fH, 1.25, 2.2, "Bedroom Door", addCollider);
      this._addBox(extGrp, hw * 2 - 0.1, 0.14, hd * 2 - 0.1, this.mats.intCeiling, 0, y1 + fH + 0.04, 0);
      // Collidable + bulletproof roof deck for Tier 1 A-Frame!
      plot.floorZones.push({ kind: "flat", minX: -hw - 0.3, maxX: hw + 0.3, minZ: -hd - 1.0, maxZ: hd + 1.0, y: y1 + fH + 0.14 });
      plot.wallBoxes.push({ minX: -hw - 0.3, maxX: hw + 0.3, minZ: -hd - 1.0, maxZ: hd + 1.0, minY: y1 + fH - 0.05, maxY: y1 + fH + 0.35 });

      // Steep Dramatic A-Frame Triangle Roof (4.6m tall peak!) + Panoramic Front Glass Peak Triangle!
      this._addPitchedRoof(extGrp, roofMat, accentMat, 0, 0.4, hw * 2 + 0.6, hd * 2 + 2.2, y1 + fH - 0.15, 4.4);
      // Glowing glass gable window tucked cleanly into the front A-Frame peak!
      this._addBox(extGrp, 4.4, 2.1, 0.08, this.mats.glass, 0, y1 + fH + 1.15, hd + 0.04);
      this._addBox(extGrp, 0.12, 2.2, 0.14, accentMat, 0, y1 + fH + 1.15, hd + 0.06);
      this._addBox(extGrp, 4.5, 0.12, 0.14, accentMat, 0, y1 + fH + 0.10, hd + 0.06);

      // Living & Kitchenette (West side) — Posters & Mirror cleanly on solid wall segments (z = ±2.4, clear of z=0 door!)
      this._addBox(intGrp, 3.4, 0.04, 2.6, this.mats.rugWarm, -2.4, y1 + 0.03, 0.9);
      this._addCouch(plot, intGrp, -2.4, y1, 1.8, Math.PI, "A-Frame Sofa", false);
      this._addFloorLamp(intGrp, -4.2, y1, 2.2);
      this._addPottedPlant(intGrp, -4.3, y1, -1.6, 0.85);
      this._addPoster(intGrp, 0.67, y1 + 1.75, 2.4, -Math.PI * 0.5, nextPoster());
      this._addPoster(intGrp, 0.67, y1 + 1.75, -2.4, -Math.PI * 0.5, nextPoster());
      this._addWallMirror(intGrp, 0.93, y1 + 1.65, 2.4, Math.PI * 0.5, 0.85, 1.25);
      this._addPoster(intGrp, 0.93, y1 + 1.75, -2.4, Math.PI * 0.5, nextPoster());
      this._addTvStand(plot, intGrp, dynGrp, -2.4, y1, -0.5, 0);
      this._addKitchenSet(plot, intGrp, -2.2, y1, -3.4, 0, "Woodstove Kitchen", false);
      this._addRoomCeilingLamp(plot, dynGrp, "living", "Living Room", -2.2, y1 + fH, 0.2, -0.9, hd - 0.16, y1);

      // Bedroom 1 (East side)
      this._addBed(plot, intGrp, 3.0, y1, -1.6, 0, "Master Bed", this.mats.bedBlanketA);
      this._addRoomCeilingLamp(plot, dynGrp, "bed1", "Bedroom", 2.9, y1 + fH, 0.4, 1.1, hd - 0.16, y1);

      // Backyard campfire
      this._addBackyardBbq(plot, extGrp, -2.0, 0.06, -hd - 4.2);

    } else if (vid === "cottage") {
      // ── TIER 2: SUBURBAN CRAFTSMAN SPLIT-LEVEL (Stone Chimney, Tapered Porch Columns, Asymmetric Gable & Carport!) ──
      const hw = 7.0, hd = 5.0;
      this._addBox(extGrp, hw * 2 + 0.4, 0.28, hd * 2 + 0.4, this.mats.stoneWall, 0, 0.14, 0);
      this._addBox(extGrp, hw * 2 - 0.2, 0.06, hd * 2 - 0.2, this.mats.woodFloor, 0, y1, 0);
      this._addBox(extGrp, 5.4, 0.07, 4.4, this.mats.tileFloor, -4.1, y1 + 0.01, -2.6);
      // Full-width Craftsman Front Wrap Porch with Tapered Stone-Base Columns!
      this._addBox(extGrp, 10.6, 0.24, 3.0, this.mats.paverWarm, -1.2, 0.12, hd + 1.5);
      this._addBox(extGrp, 10.8, 0.16, 3.2, roofMat, -1.2, y1 + fH - 0.10, hd + 1.5);
      for (const px of [-6.0, -2.0, 2.0, 3.8]) {
        this._addBox(extGrp, 0.56, 1.15, 0.56, this.mats.stoneWall, px, y1 + 0.58, hd + 2.75);
        this._addBox(extGrp, 0.24, fH - 1.25, 0.24, this.mats.windowFrame, px, y1 + 1.15 + (fH - 1.25) * 0.5, hd + 2.75);
      }
      // Tall Craftsman River-Stone Fireplace Chimney on the West Wall!
      this._addBox(extGrp, 1.6, 7.2, 1.8, this.mats.stoneWall, -hw - 0.65, 3.6, 0.6);
      this._addBox(extGrp, 1.85, 0.20, 2.05, this.mats.darkMetal, -hw - 0.65, 7.25, 0.6);
      this._addBox(extGrp, 0.20, 0.26, 0.20, this.mats.ledWarm, -1.2, y1 + 2.1, hd + 0.18);
      this._addBox(extGrp, 0.20, 0.26, 0.20, this.mats.ledWarm, 1.2, y1 + 2.1, hd + 0.18);
      this._addPottedPlant(extGrp, -4.0, 0.24, hd + 2.2, 1.05);
      this._addPottedPlant(extGrp, 2.8, 0.24, hd + 2.2, 1.05);
      // Side Carport with Craftsman timber beams & warm LED strip
      this._addBox(extGrp, 5.4, 0.18, 7.8, roofMat, hw + 2.8, y1 + fH - 0.1, 0.5);
      this._addBox(extGrp, 4.8, 0.05, 0.12, this.mats.ledWarm, hw + 2.8, y1 + fH - 0.20, 4.1);
      for (const cz of [-2.8, 3.8]) this._addBox(extGrp, 0.24, fH, 0.24, accentMat, hw + 5.2, y1 + fH * 0.5, cz);
      plot.floorZones.push({ kind: "flat", minX: -hw, maxX: hw, minZ: -hd, maxZ: hd + 3.0, y: y1 });

      // Exterior walls (large Craftsman front bay window + side windows)
      this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y1, fH, 1.4, 2.25, "Craftsman Front Door", addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, 0, -hd, y1, fH, 3.2, 1.65, 0.65, addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, 0, -hd, hw, -hd, y1, fH, 2.6, 1.50, 0.80, addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y1, fH, 2.6, 1.50, 0.80, addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y1, fH, 2.6, 1.50, 0.80, addCollider);

      // Interior partitions for 2 Bedrooms on East side + flat interior ceiling + flush mirror on solid z=0 wall!
      this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, 1.5, 0, 1.5, hd, y1, fH, 1.2, 2.2, "Bedroom 1 Door", addCollider);
      this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, 1.5, -hd, 1.5, 0, y1, fH, 1.2, 2.2, "Bedroom 2 Door", addCollider);
      this._addSolidWall(extGrp, this.mats.intWall, 1.5, 0, hw, 0, y1, fH, addCollider);
      this._addBox(extGrp, hw * 2 - 0.1, 0.14, hd * 2 - 0.1, this.mats.intCeiling, 0, y1 + fH + 0.04, 0);
      // Collidable + bulletproof main roof, front porch roof & carport roof for Tier 2!
      plot.floorZones.push({ kind: "flat", minX: -hw - 0.2, maxX: hw + 0.2, minZ: -hd - 0.2, maxZ: hd + 0.2, y: y1 + fH + 0.14 });
      plot.floorZones.push({ kind: "flat", minX: -6.6, maxX: 4.2, minZ: hd - 0.1, maxZ: hd + 3.1, y: y1 + fH + 0.02 });
      plot.floorZones.push({ kind: "flat", minX: hw, maxX: hw + 5.5, minZ: -3.4, maxZ: 4.4, y: y1 + fH + 0.02 });
      plot.wallBoxes.push({ minX: -hw - 0.2, maxX: hw + 0.2, minZ: -hd - 0.2, maxZ: hd + 0.2, minY: y1 + fH - 0.05, maxY: y1 + fH + 0.35 });
      this._addWallMirror(intGrp, 4.2, y1 + 1.65, 0.13, 0, 0.95, 1.35);
      this._addPoster(intGrp, 4.2, y1 + 1.75, -0.13, Math.PI, nextPoster());
      this._addPitchedRoof(extGrp, roofMat, accentMat, 0, 0, hw * 2, hd * 2, y1 + fH, 2.7);
      // Cross-Gable Dormer Accent over the West Living Wing!
      this._addBox(extGrp, 4.6, 1.5, 2.4, wallMat, -3.4, y1 + fH + 0.75, hd - 1.2);
      this._addBox(extGrp, 3.4, 1.0, 0.10, this.mats.glass, -3.4, y1 + fH + 0.85, hd + 0.02);
      this._addBox(extGrp, 5.0, 0.18, 2.8, roofMat, -3.4, y1 + fH + 1.55, hd - 1.1);

      // Living + Kitchen (West half) — Posters cleanly on solid wall segments (z = +0.9 and z = -1.0, clear of doors!)
      this._addBox(intGrp, 4.0, 0.04, 3.0, this.mats.rugCool, -3.4, y1 + 0.03, 1.6);
      this._addCouch(plot, intGrp, -3.4, y1, 2.8, Math.PI, "Family Sofa", false);
      this._addFloorLamp(intGrp, -5.8, y1, 3.0);
      this._addPottedPlant(intGrp, -6.1, y1, -0.5, 0.95);
      this._addPoster(intGrp, 1.37, y1 + 1.75, 0.9, -Math.PI * 0.5, nextPoster());
      this._addPoster(intGrp, 1.37, y1 + 1.75, -1.0, -Math.PI * 0.5, nextPoster());
      this._addTvStand(plot, intGrp, dynGrp, -3.4, y1, -0.1, 0);
      this._addKitchenSet(plot, intGrp, -3.4, y1, -4.3, 0, "Cottage Kitchen", false);
      this._addRoomCeilingLamp(plot, dynGrp, "living", "Living & Kitchen", -3.0, y1 + fH, 0.2, -1.2, hd - 0.16, y1);

      // 2 Bedrooms (East half)
      this._addBed(plot, intGrp, 4.4, y1, 2.4, Math.PI * 0.5, "Master Bedroom", this.mats.bedBlanketA);
      this._addRoomCeilingLamp(plot, dynGrp, "bed1", "Master Bedroom", 4.2, y1 + fH, 2.4, 1.8, 4.7, y1);
      this._addBed(plot, intGrp, 4.4, y1, -2.5, Math.PI * 0.5, "Guest Bedroom", this.mats.bedBlanketB);
      this._addRoomCeilingLamp(plot, dynGrp, "bed2", "Guest Bedroom", 4.2, y1 + fH, -2.5, 1.8, -0.3, y1);

      // Backyard BBQ Grill
      this._addBackyardBbq(plot, extGrp, -2.5, 0.06, -hd - 4.8);

    } else {
      // ── TIERS 3–7: 5 RADICALLY DISTINCT BROOKHAVEN-STYLE 2-STORY ARCHITECTURAL HOMES! ──
      const isTownhouse = (vid === "townhouse"); // Cantilevered Glass Cube Loft
      const isVilla     = (vid === "villa");     // Mediterranean Arched Terracotta Villa
      const isCyber     = (vid === "estate");    // Cyber-Neon Obsidian 3-Tier Penthouse
      const isMansion   = (vid === "mansion");   // Malibu Dual-Wing Vaulted Glass Mansion ($2.4M)
      const isPalace    = (vid === "palace");    // Imperial Gen-Future 3-Story Marble Compound ($4.0M)
      const isEstate    = isCyber || isMansion || isPalace;
      const isGenFuture = !isVilla;
      const hw = isPalace ? 10.6 : (isMansion ? 9.8 : (isCyber ? 9.0 : (isVilla ? 7.8 : 6.6)));
      const hd = isPalace ? 7.0 : (isMansion ? 6.6 : (isCyber ? 6.2 : (isVilla ? 5.6 : 5.0)));
      const y2 = y1 + fH + 0.18;

      // Ground Floor Foundation & Signature Flooring
      const baseMat = isPalace ? this.mats.marbleWhite : (isVilla ? this.mats.paverWarm : this.mats.darkMetal);
      const floorMat = isPalace ? this.mats.marbleWhite : (isCyber ? this.mats.tileFloor : this.mats.woodFloor);
      this._addBox(extGrp, hw * 2 + 0.5, 0.28, hd * 2 + 0.5, baseMat, 0, 0.14, 0);
      this._addBox(extGrp, hw * 2 - 0.2, 0.06, hd * 2 - 0.2, floorMat, 0, y1, 0);
      this._addBox(extGrp, 6.4, 0.07, 4.8, this.mats.tileFloor, -hw + 5.4, y1 + 0.01, -hd + 2.4);

      // Front Entry Terrace
      this._addBox(extGrp, isPalace ? 11.2 : 8.6, 0.24, 3.0, isPalace ? this.mats.marbleWhite : this.mats.paverWarm, 0, 0.12, hd + 1.5);
      this._addBox(extGrp, isPalace ? 10.8 : 8.2, 0.05, 0.08, isPalace ? this.mats.goldTrim : (isCyber ? this.mats.ledCyan : this.mats.ledWarm), 0, 0.22, hd + 2.98);
      this._addPottedPlant(extGrp, -3.6, 0.24, hd + 2.2, 1.15, this.mats.windowFrame);
      this._addPottedPlant(extGrp, 3.6, 0.24, hd + 2.2, 1.15, this.mats.windowFrame);

      // ── SIGNATURE VARIANT FACADES & ARCHITECTURAL SILHOUETTES ──
      if (isTownhouse) {
        // TIER 3: CANTILEVERED GLASS CUBE LOFT — Sleek dark steel pilotis + warm cedar accent box!
        for (const px of [-hw + 0.6, hw - 0.6]) {
          this._addBox(extGrp, 0.28, fH, 0.28, this.mats.darkMetal, px, y1 + fH * 0.5, hd + 2.2);
        }
        this._addBox(extGrp, 4.6, fH + 0.3, 0.32, this.mats.cedarSiding, -hw + 2.4, y2 + fH * 0.5, hd + 0.24);
      } else if (isVilla) {
        // TIER 4: MEDITERRANEAN COURTYARD VILLA — Cream Stucco Arched Front Colonnade!
        for (const px of [-5.2, -2.6, 2.6, 5.2]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, fH, 10), wallMat);
          col.position.set(px, y1 + fH * 0.5, hd + 2.55);
          extGrp.add(col);
          this._addBox(extGrp, 0.68, 0.18, 0.68, this.mats.paverWarm, px, y1 + 0.09, hd + 2.55);
        }
        this._addBox(extGrp, 11.4, 0.42, 0.45, wallMat, 0, y2 - 0.12, hd + 2.55);
        this._addBox(extGrp, 11.8, 0.14, 0.72, roofMat, 0, y2 + 0.12, hd + 2.60);
      } else if (isCyber) {
        // TIER 5: CYBER-NEON GLASS PENTHOUSE — Glowing Cyan & Neon Vertical Light Fins + Obsidian Frame!
        for (const px of [-hw - 0.16, hw + 0.16]) {
          this._addBox(extGrp, 0.24, fH * 2 + 0.6, 0.48, this.mats.darkMetal, px, y1 + fH, hd - 0.4);
          this._addBox(extGrp, 0.08, fH * 2 + 0.5, 0.12, this.mats.ledCyan, px, y1 + fH, hd - 0.12);
        }
        this._addBox(extGrp, hw * 2 + 0.8, 0.10, 0.14, this.mats.ledCyan, 0, y2 - 0.06, hd + 0.18);
        this._addBox(extGrp, hw * 2 + 0.8, 0.10, 0.14, this.mats.blossomPink, 0, y2 + fH + 0.02, hd + 0.18);
      } else if (isMansion) {
        // TIER 6: MALIBU CLIFFSIDE DUAL-WING MANSION — 6.4m Double-Height Cedar-Framed Glass Atrium + Side Louvers!
        for (let lv = 0; lv < 6; lv++) {
          this._addBox(extGrp, 0.16, fH * 2 + 0.3, 0.42, this.mats.cedarSiding, -hw + 0.5 + lv * 0.45, y1 + fH, hd + 0.28);
          this._addBox(extGrp, 0.16, fH * 2 + 0.3, 0.42, this.mats.cedarSiding, hw - 0.5 - lv * 0.45, y1 + fH, hd + 0.28);
        }
        // Dramatic Double-Height Front Glass Atrium Portal Frame
        this._addBox(extGrp, 0.32, fH * 2 + 0.4, 1.4, this.mats.darkMetal, -3.6, y1 + fH, hd + 0.55);
        this._addBox(extGrp, 0.32, fH * 2 + 0.4, 1.4, this.mats.darkMetal, 3.6, y1 + fH, hd + 0.55);
        this._addBox(extGrp, 7.6, 0.34, 1.5, this.mats.darkMetal, 0, y2 + fH + 0.20, hd + 0.55);
      } else if (isPalace) {
        // TIER 7: IMPERIAL GEN-FUTURE SKY-COMPOUND — 4 Grand Marble Portico Columns with Gold Capitals!
        for (const px of [-4.6, -2.5, 2.5, 4.6]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.36, fH * 2 + 0.2, 12), this.mats.marbleWhite);
          col.position.set(px, y1 + fH, hd + 2.65);
          extGrp.add(col);
          this._addBox(extGrp, 0.84, 0.20, 0.84, this.mats.goldTrim, px, y1 + 0.10, hd + 2.65);
          this._addBox(extGrp, 0.84, 0.20, 0.84, this.mats.goldTrim, px, y2 + fH - 0.06, hd + 2.65);
        }
        this._addBox(extGrp, 10.8, 0.34, 3.2, this.mats.marbleWhite, 0, y2 + fH + 0.16, hd + 1.6);
        this._addBox(extGrp, 11.0, 0.14, 0.18, this.mats.goldTrim, 0, y2 + fH + 0.36, hd + 3.15);
      }

      // Attached 2-Car Illuminated Glass Showroom Garage on $2.4M Mansion & $4.0M Palace!
      if (vDef.hasShowroom) {
        const srX = hw + 3.6, srW = 7.0, srD = 9.2;
        this._addBox(extGrp, srW, 0.20, srD, this.mats.darkMetal, srX, 0.10, 0.8);
        this._addBox(extGrp, srW - 0.4, 0.05, srD - 0.4, isPalace ? this.mats.goldTrim : this.mats.ledCyan, srX, 0.21, 0.8);
        this._addBox(extGrp, srW - 0.7, 0.06, srD - 0.7, this.mats.marbleWhite, srX, 0.22, 0.8);
        this._addBox(extGrp, srW + 0.6, 0.28, srD + 0.6, roofMat, srX, y1 + fH + 0.14, 0.8);
        this._addBox(extGrp, srW, 0.06, 0.10, isPalace ? this.mats.goldTrim : this.mats.ledCyan, srX, y1 + fH - 0.02, 0.8 + srD * 0.5);
        this._addBox(extGrp, 0.10, fH, srD, this.mats.glass, hw + srW, y1 + fH * 0.5, 0.8);
        this._addBox(extGrp, 0.18, fH, 0.18, this.mats.darkMetal, hw + srW, y1 + fH * 0.5, 0.8 + srD * 0.5);
        this._addBox(extGrp, 0.18, fH, 0.18, this.mats.darkMetal, hw + srW, y1 + fH * 0.5, 0.8 - srD * 0.5);
        this._addSolidWall(extGrp, wallMat, hw, 0.8 - srD * 0.5, hw + srW, 0.8 - srD * 0.5, y1, fH, addCollider);
        addCollider(hw + srW, 0.8 - srD * 0.5, hw + srW, 0.8 + srD * 0.5, y1, y1 + fH);
        plot.floorZones.push({ kind: "flat", minX: hw, maxX: hw + srW, minZ: 0.8 - srD * 0.5, maxZ: 0.8 + srD * 0.5, y: 0.26 });
      }

      // 2nd Floor Deck (split cleanly around stairwell opening at x: -hw .. -hw+2.6, z: -2.2 .. 2.2)
      const stX = -hw + 1.45;
      this._addBox(extGrp, (hw * 2) - 2.6, 0.22, hd * 2 - 0.1, floorMat, 1.3, y2 - 0.09, 0);
      this._addBox(extGrp, 2.6, 0.22, hd - 2.3, floorMat, stX, y2 - 0.09, -hd + (hd - 2.3) * 0.5);
      this._addBox(extGrp, 2.6, 0.22, hd - 2.3, floorMat, stX, y2 - 0.09, hd - (hd - 2.3) * 0.5);

      // Upstairs Stairwell Safety Railing + Solid Colliders (so you NEVER fall into the stairwell hole!)
      const stRailX = -hw + 2.62;
      this._addBox(extGrp, 0.06, 0.96, 4.4, this.mats.glass, stRailX, y2 + 0.48, 0);
      this._addBox(extGrp, 0.10, 0.07, 4.48, this.mats.chrome, stRailX, y2 + 0.98, 0);
      this._addBox(extGrp, 2.5, 0.96, 0.06, this.mats.glass, stX, y2 + 0.48, 2.22);
      this._addBox(extGrp, 2.55, 0.07, 0.10, this.mats.chrome, stX, y2 + 0.98, 2.22);
      addCollider(stRailX, -2.2, stRailX, 2.2, y2, y2 + 1.4);
      addCollider(-hw, 2.22, stRailX, 2.22, y2, y2 + 1.4);

      // ── 100% COLLIDABLE BALCONIES (Solid Glass/Wood Railings on All Outer Sides — NEVER Fall Off!) ──
      const balW = isPalace ? 10.6 : (isMansion ? 9.6 : (isVilla ? 11.2 : 8.4));
      const balD = isVilla ? 2.5 : 2.4;
      const balLed = isPalace ? this.mats.goldTrim : (isCyber ? this.mats.ledCyan : this.mats.ledWarm);
      this._addBalcony(plot, extGrp, 0, hd + balD * 0.5, balW, balD, y2, !isVilla, addCollider, "north", balLed);

      // Extra Side / Rear Collidable Balconies on Loft, Cyber Penthouse, Malibu Mansion & Imperial Palace!
      if (isTownhouse || isCyber) {
        this._addBalcony(plot, extGrp, hw + 1.4, 0, 2.8, 6.4, y2, true, addCollider, "west", balLed);
      }
      if (isMansion || isPalace) {
        // Rear Over-the-Pool Collidable Sky-Terrace!
        this._addBalcony(plot, extGrp, 0, -hd - 1.3, 9.6, 2.6, y2, true, addCollider, "south", balLed);
      }

      // EV Charger Bollard on modern homes
      if (isGenFuture) {
        this._addBox(extGrp, 0.32, 1.35, 0.24, this.mats.darkMetal, hw + (vDef.hasShowroom ? 7.6 : 2.2), 0.68, hd + 1.6);
        this._addBox(extGrp, 0.18, 0.45, 0.26, this.mats.ledCyan, hw + (vDef.hasShowroom ? 7.6 : 2.2), 0.95, hd + 1.6);
      }

      // Walkable Floor Zones + True Floating-Tread Angled-Handrail Staircase!
      plot.floorZones.push({ kind: "flat", minX: -hw, maxX: hw, minZ: -hd, maxZ: hd + 3.0, y: y1 });
      plot.floorZones.push({ kind: "flat", minX: -hw + 2.5, maxX: hw, minZ: -hd, maxZ: hd, y: y2 });
      plot.floorZones.push({ kind: "flat", minX: -hw, maxX: -hw + 2.6, minZ: -hd, maxZ: -2.0, y: y2 });
      plot.floorZones.push({ kind: "flat", minX: -hw, maxX: -hw + 2.6, minZ: 2.0, maxZ: hd, y: y2 });
      this._addStaircase(plot, extGrp, stX, y1, y2, 2.0, -2.0, 1.75, isGenFuture, addCollider);

      // ── GROUND FLOOR EXTERIOR WALLS (Panoramic Glass Curtain Walls on Modern/Luxury Tiers!) ──
      this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y1, fH, 1.6, 2.35, "Main Entrance Door", addCollider);
      if (vDef.hasPool) {
        this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, -hd, hw, -hd, y1, fH, 2.4, 2.38, "Pool Patio Door", addCollider);
      } else {
        this._addPanoramicGlassWall(extGrp, -hw, -hd, hw, -hd, y1, fH, this.mats.darkMetal, addCollider);
      }
      if (isTownhouse || isCyber || isMansion) {
        this._addPanoramicGlassWall(extGrp, -hw, -hd, -hw, hd, y1, fH, this.mats.darkMetal, addCollider);
        this._addPanoramicGlassWall(extGrp, hw, -hd, hw, hd, y1, fH, this.mats.darkMetal, addCollider);
      } else {
        this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y1, fH, 4.6, 2.2, 0.40, addCollider);
        this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y1, fH, 4.6, 2.2, 0.40, addCollider);
      }

      // ── 2ND FLOOR EXTERIOR WALLS (Real Doors to Front & Rear Balconies + Panoramic Glass!) ──
      this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y2, fH, 1.75, 2.32, "Front Balcony Door", addCollider);
      if (isMansion || isPalace) {
        this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, -hd, hw, -hd, y2, fH, 1.75, 2.32, "Pool Sky-Terrace Door", addCollider);
      } else if (isTownhouse || isCyber) {
        this._addPanoramicGlassWall(extGrp, -hw, -hd, hw, -hd, y2, fH, this.mats.darkMetal, addCollider);
      } else {
        this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, hw, -hd, y2, fH, 5.2, 2.15, 0.42, addCollider);
      }
      if (isTownhouse || isCyber) {
        this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, hw, -hd, hw, hd, y2, fH, 1.65, 2.28, "Side Sky-Terrace Door", addCollider);
        this._addPanoramicGlassWall(extGrp, -hw, -hd, -hw, hd, y2, fH, this.mats.darkMetal, addCollider);
      } else {
        this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y2, fH, 4.6, 2.15, 0.42, addCollider);
        this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y2, fH, 4.6, 2.15, 0.42, addCollider);
      }

      // ── RADICALLY DISTINCT ROOF ARCHITECTURE FOR EACH OF THE 5 TIERS! ──
      const yRoof = y2 + fH;
      if (isTownhouse) {
        // TIER 3: Asymmetric Cantilevered Modernist Flat Roof + Warm Cedar Overhang + Rooftop Planters!
        this._addBox(extGrp, hw * 2 + 1.8, 0.34, hd * 2 + 2.8, roofMat, 0, yRoof + 0.17, 0.8);
        this._addBox(extGrp, hw * 2 + 1.4, 0.08, hd * 2 + 2.4, this.mats.cedarSiding, 0, yRoof - 0.02, 0.8);
        this._addBox(extGrp, hw * 2 + 1.2, 0.06, 0.10, this.mats.ledWarm, 0, yRoof - 0.05, hd + 1.9);
      } else if (isVilla) {
        // TIER 4: Mediterranean Spanish Terracotta Hip Roof (4-sided pyramid crown + warm cream soffit)!
        this._addBox(extGrp, hw * 2 + 1.6, 0.24, hd * 2 + 1.6, this.mats.intCeiling, 0, yRoof + 0.08, 0);
        const hipGeo = new THREE.ConeGeometry(Math.hypot(hw + 1.0, hd + 1.0), 3.2, 4);
        const hipMesh = new THREE.Mesh(hipGeo, roofMat);
        hipMesh.position.set(0, yRoof + 1.75, 0);
        hipMesh.rotation.y = Math.PI * 0.25;
        hipMesh.scale.set((hw + 1.1) / (hd + 1.1), 1, 1);
        extGrp.add(hipMesh);
      } else {
        // TIERS 5, 6, 7: Clean Flat Parapet Roof + Distinct 3rd-Tier Crown!
        this._addBox(extGrp, hw * 2 + 2.2, 0.36, hd * 2 + 2.2, roofMat, 0, yRoof + 0.18, 0);
        this._addBox(extGrp, hw * 2 + 2.0, 0.08, hd * 2 + 2.0, isCyber ? this.mats.darkMetal : this.mats.cedarSiding, 0, yRoof - 0.02, 0);
        const trimM = isPalace ? this.mats.goldTrim : (isCyber ? this.mats.ledCyan : this.mats.ledWarm);
        this._addBox(extGrp, hw * 2 + 1.9, 0.06, 0.10, trimM, 0, yRoof - 0.05, hd + 0.92);
        this._addBox(extGrp, hw * 2 + 1.9, 0.06, 0.10, trimM, 0, yRoof - 0.05, -hd - 0.92);
        this._addBox(extGrp, 0.10, 0.06, hd * 2 + 1.9, trimM, -hw - 0.92, yRoof - 0.05, 0);
        this._addBox(extGrp, 0.10, 0.06, hd * 2 + 1.9, trimM, hw + 0.92, yRoof - 0.05, 0);
        this._addBox(extGrp, hw * 2 + 2.3, 0.24, 0.24, this.mats.darkMetal, 0, yRoof + 0.46, hd + 1.0);
        this._addBox(extGrp, hw * 2 + 2.3, 0.24, 0.24, this.mats.darkMetal, 0, yRoof + 0.46, -hd - 1.0);

        if (isMansion) {
          // TIER 6: Malibu Dual-Wing Stepped Clerestory Skylight Wings + Solar Array!
          this._addBox(extGrp, 7.2, 1.35, 5.4, this.mats.glass, -5.2, yRoof + 1.0, -0.4);
          this._addBox(extGrp, 7.6, 0.24, 5.8, roofMat, -5.2, yRoof + 1.75, -0.4);
          this._addBox(extGrp, 5.8, 0.12, 3.4, this.mats.solarPanel, 4.6, yRoof + 0.44, -0.4);
        }
        if (isPalace) {
          // TIER 7: Imperial Glowing 3rd-Story Glass Sky-Pavilion Crown under Helipad!
          this._addBox(extGrp, 12.0, 2.2, 9.8, this.mats.glass, 0, yRoof + 1.45, 0);
          this._addBox(extGrp, 12.6, 0.34, 10.4, this.mats.marbleWhite, 0, yRoof + 2.65, 0);
          this._addBox(extGrp, 12.8, 0.12, 10.6, this.mats.goldTrim, 0, yRoof + 2.86, 0);
        }
        if (vDef.hasHelipad) {
          const hy = isPalace ? (yRoof + 2.95) : (yRoof + 0.42);
          const padW = 13.0, padD = 11.4;
          this._addBox(extGrp, padW, 0.16, padD, this.mats.heliPad, 0, hy, 0);
          this._addBox(extGrp, 0.60, 0.18, 4.6, this.mats.heliMark, -1.8, hy + 0.02, 0);
          this._addBox(extGrp, 0.60, 0.18, 4.6, this.mats.heliMark, 1.8, hy + 0.02, 0);
          this._addBox(extGrp, 3.8, 0.18, 0.60, this.mats.heliMark, 0, hy + 0.02, 0);
          // 4 glowing helipad corner beacons
          for (const cx of [-6.0, 6.0]) {
            for (const cz of [-5.2, 5.2]) {
              this._addBox(extGrp, 0.38, 0.22, 0.38, isPalace ? this.mats.goldTrim : this.mats.ledCyan, cx, hy + 0.10, cz);
            }
          }
          // Low glass safety edge curbs on North/West/East (keeps helicopter skids clear while protecting players!)
          this._addBox(extGrp, padW, 0.45, 0.10, this.mats.glass, 0, hy + 0.30, -padD * 0.5);
          this._addBox(extGrp, 0.10, 0.45, padD, this.mats.glass, -padW * 0.5, hy + 0.30, 0);
          this._addBox(extGrp, 0.10, 0.45, padD, this.mats.glass,  padW * 0.5, hy + 0.30, 0);
          // Walkable + Landable rooftop helipad floorZone & helicopter landing metadata!
          plot.floorZones.push({ kind: "flat", minX: -padW * 0.52, maxX: padW * 0.52, minZ: -padD * 0.52, maxZ: padD * 0.52, y: hy + 0.09 });
          plot.helipad = { hy: this.baseH + hy + 0.09, hw: padW * 0.56, hd: padD * 0.56 };

          // Sleek Glowing Cyan Rooftop Glass Lift Pad on 2nd Floor Hallway <-> Rooftop Helipad Edge!
          const lift2X = -2.2, lift2Z = 2.6;
          this._addBox(extGrp, 1.3, 0.08, 1.3, this.mats.ledCyan, lift2X, y2 + 0.04, lift2Z);
          const liftTopX = -5.4, liftTopZ = 4.4;
          this._addBox(extGrp, 1.3, 0.08, 1.3, this.mats.ledCyan, liftTopX, hy + 0.11, liftTopZ);
          const wUp = this._plotLocalToWorld(plot, lift2X, y2 + 0.8, lift2Z);
          const wUpDest = this._plotLocalToWorld(plot, liftTopX, hy + 0.16, liftTopZ);
          const wDn = this._plotLocalToWorld(plot, liftTopX, hy + 0.8, liftTopZ);
          const wDnDest = this._plotLocalToWorld(plot, lift2X, y2 + 0.12, lift2Z);
          plot.interactables.push({
            type: "helipad_lift", plot, dir: "up",
            destX: wUpDest.x, destY: wUpDest.y, destZ: wUpDest.z,
            x: wUp.x, y: wUp.y, z: wUp.z, radius: 2.5,
            getLabel: () => `🚁 [F] Take Rooftop Glass Lift UP to Helipad`
          });
          plot.interactables.push({
            type: "helipad_lift", plot, dir: "down",
            destX: wDnDest.x, destY: wDnDest.y, destZ: wDnDest.z,
            x: wDn.x, y: wDn.y, z: wDn.z, radius: 2.8,
            getLabel: () => `⬇️ [F] Take Glass Lift DOWN to 2nd Floor`
          });
        } else {
          plot.helipad = null;
        }
        // Make ALL 2-story house roofs (Tiers 3-7) solidly walkable, landable & bulletproof!
        plot.floorZones.push({ kind: "flat", minX: -hw - 0.3, maxX: hw + 0.3, minZ: -hd - 0.3, maxZ: hd + 0.3, y: yRoof + 0.34 });
        plot.wallBoxes.push({ minX: -hw - 0.3, maxX: hw + 0.3, minZ: -hd - 0.3, maxZ: hd + 0.3, minY: yRoof - 0.05, maxY: yRoof + 0.38 });
        // Also make 2nd floor slab bulletproof between floors!
        plot.wallBoxes.push({ minX: -hw + 2.5, maxX: hw, minZ: -hd, maxZ: hd, minY: y2 - 0.25, maxY: y2 + 0.05 });
      }

      // Ground Floor Living Hall + Modern Island Kitchen + Cozy Decor + Flush Mirror
      this._addBox(intGrp, 5.2, 0.04, 3.6, isGenFuture ? this.mats.rugCool : this.mats.rugWarm, 1.2, y1 + 0.03, 1.6);
      this._addCouch(plot, intGrp, 1.2, y1, 2.8, Math.PI, isPalace ? "Imperial Lounge Sofa" : "Lounge Sofa", isGenFuture);
      this._addFloorLamp(intGrp, 3.2, y1, 3.0);
      this._addPottedPlant(intGrp, -1.2, y1, 2.8, 1.0, this.mats.windowFrame);
      this._addTvStand(plot, intGrp, dynGrp, 1.2, y1, -0.4, 0);
      this._addKitchenSet(plot, intGrp, -hw + 5.6, y1, -hd + 0.65, 0, isEstate ? "Chef's Kitchen" : "Island Kitchen", isGenFuture);
      this._addRoomCeilingLamp(plot, dynGrp, "living", "Main Hall", 1.2, y1 + fH, 1.2, -1.2, hd - 0.16, y1);

      // Ground-floor Guest Bedroom (Villa = Bed 3, Estate/Mansion/Palace = Bed 4+)
      if (isVilla || isEstate) {
        this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, hw - 4.4, -hd, hw - 4.4, 1.0, y1, fH, 1.2, 2.2, "Downstairs Suite Door", addCollider);
        this._addSolidWall(extGrp, this.mats.intWall, hw - 4.4, 1.0, hw, 1.0, y1, fH, addCollider);
        this._addBed(plot, intGrp, hw - 2.1, y1, -hd + 2.4, 0, "Ground Guest Suite", this.mats.bedBlanketC);
        // Cleanly placed on 100% solid South partition wall (z = 1.0, ZERO doors!)
        this._addPoster(intGrp, hw - 2.2, y1 + 1.75, 0.87, Math.PI, nextPoster());
        this._addWallMirror(intGrp, hw - 2.2, y1 + 1.65, 1.13, 0, 0.95, 1.38);
        this._addRoomCeilingLamp(plot, dynGrp, "bed3", "Ground Suite", hw - 2.2, y1 + fH, -1.8, hw - 4.2, 0.7, y1);
      } else {
        // Townhouse ground floor solid front wall accents (far clear of center front door!)
        this._addPoster(intGrp, -hw + 2.4, y1 + 1.75, hd - 0.13, Math.PI, nextPoster());
        this._addWallMirror(intGrp, hw - 2.4, y1 + 1.65, hd - 0.13, Math.PI, 0.92, 1.35);
      }

      // ── WIDE-OPEN UPSTAIRS FLOORPLAN (2.4m–9.5m Unobstructed Hallways from Stairs to Every Room & Balcony!) ──
      // Bedroom 1: North-East Master Suite (x: 1.6 .. hw, z: -hd .. -1.1) — leaves wide 2.2m center hall to Side Balcony!
      this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, 1.6, -hd, 1.6, -1.1, y2, fH, 1.25, 2.2, "Master Suite Door", addCollider);
      this._addSolidWall(extGrp, this.mats.intWall, 1.6, -1.1, hw, -1.1, y2, fH, addCollider);
      this._addBed(plot, intGrp, hw - 2.2, y2, -hd + 2.1, 0, "Upstairs Master Suite", this.mats.bedBlanketA);
      this._addWallMirror(intGrp, 1.6 + (hw - 1.6) * 0.5, y2 + 1.65, -1.23, Math.PI, 0.98, 1.40);
      this._addPoster(intGrp, 1.6 + (hw - 1.6) * 0.5, y2 + 1.75, -0.97, 0, nextPoster());
      this._addPottedPlant(intGrp, hw - 1.0, y2, -hd + 0.9, 0.85, this.mats.windowFrame);
      this._addRoomCeilingLamp(plot, dynGrp, "bed1", "Master Suite", hw - 2.4, y2 + fH, (-hd - 1.1) * 0.5, 1.9, -1.4, y2);

      // Bedroom 2: South-East Suite (x: 1.6 .. hw, z: 1.1 .. hd) — completely open stair landing & front balcony access!
      this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, 1.6, 1.1, 1.6, hd, y2, fH, 1.25, 2.2, "Bedroom 2 Door", addCollider);
      this._addSolidWall(extGrp, this.mats.intWall, 1.6, 1.1, hw, 1.1, y2, fH, addCollider);
      this._addBed(plot, intGrp, hw - 2.2, y2, hd - 2.1, Math.PI, "Upstairs Bedroom 2", this.mats.bedBlanketB);
      this._addPoster(intGrp, 1.6 + (hw - 1.6) * 0.5, y2 + 1.75, 1.23, 0, nextPoster());
      this._addPoster(intGrp, 1.6 + (hw - 1.6) * 0.5, y2 + 1.75, 0.97, Math.PI, nextPoster());
      this._addRoomCeilingLamp(plot, dynGrp, "bed2", "Bedroom 2", hw - 2.4, y2 + fH, (1.1 + hd) * 0.5, 1.9, 1.4, y2);

      // Bedroom 4 (Estate / Mansion / Palace where hw >= 9.0): North-Center Suite with 2.3m–3.9m wide stair corridor!
      if (isEstate) {
        this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, -4.1, -1.1, -1.1, -1.1, y2, fH, 1.2, 2.2, "Bedroom 4 Door", addCollider);
        this._addSolidWall(extGrp, this.mats.intWall, -4.1, -hd, -4.1, -1.1, y2, fH, addCollider);
        this._addSolidWall(extGrp, this.mats.intWall, -1.1, -hd, -1.1, -1.1, y2, fH, addCollider);
        this._addBed(plot, intGrp, -2.6, y2, -hd + 2.1, 0, "Upstairs Bedroom 4", this.mats.bedBlanketD);
        this._addPoster(intGrp, -1.23, y2 + 1.75, -hd + 2.6, -Math.PI * 0.5, nextPoster());
        this._addPoster(intGrp, -4.23, y2 + 1.75, -hd + 2.6, -Math.PI * 0.5, nextPoster());
        this._addRoomCeilingLamp(plot, dynGrp, "bed4", "Bedroom 4", -2.6, y2 + fH, (-hd - 1.1) * 0.5, -1.4, -1.4, y2);
      }
      if (isPalace) {
        // 5th Luxury Suite on Ground Floor South-East of Imperial Palace!
        this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, hw - 4.4, 1.0, hw - 4.4, hd, y1, fH, 1.2, 2.2, "Imperial Suite 5 Door", addCollider);
        this._addBed(plot, intGrp, hw - 2.1, y1, hd - 2.4, Math.PI, "Imperial Suite 5", this.mats.bedBlanketA);
      }

      // Backyard Infinity Pool, Cedar Pergola Fire-Pit & BBQ on Villa / Estate / Mansion / Palace
      if (vDef.hasPool) {
        const poolW = isPalace ? 14.0 : (isMansion ? 13.0 : (isEstate ? 12.0 : 9.0));
        const poolD = isPalace ? 7.0 : (isEstate ? 6.4 : 5.2);
        this._addBackyardPool(plot, extGrp, 0, -hd - 6.8, poolW, poolD, isEstate);
        this._addBackyardBbq(plot, extGrp, hw - 2.0, 0.06, -hd - 2.6);
      } else {
        this._addBackyardBbq(plot, extGrp, -2.0, 0.06, -hd - 4.5);
      }

      // DJ Booth & Party String Lights (Mega-Estate — plus any house can host parties!)
      if (vDef.hasDj) {
        const djX = -hw + 2.2, djZ = -hd - 3.2;
        this._addBox(extGrp, 2.3, 1.15, 0.92, this.mats.darkMetal, djX, 0.58, djZ);
        this._addBox(extGrp, 2.1, 0.08, 0.08, this.mats.ledCyan, djX, 0.96, djZ - 0.47);
        this._addBox(extGrp, 1.9, 0.14, 0.6, this.mats.tvOn, djX, 1.20, djZ);
        const djW = this._plotLocalToWorld(plot, djX, 1.0, djZ);
        plot.interactables.push({
          type: "party_dj", plot, x: djW.x, y: djW.y, z: djW.z, radius: 3.0,
          getLabel: () => `🎉 [F] ${plot.partyOn ? "End House Party" : "HOST HOUSE PARTY! (Lights + Squad Buff)"}`
        });
      }
    }

    // Party String Lights Overhead (toggled visible when plot.partyOn === true!)
    const partyGrp = new THREE.Group();
    const partyColors = [0xff4d6d, 0x38bdf8, 0xfacc15, 0x2de08b, 0xc084fc];
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: partyColors[i % partyColors.length] });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), mat);
      orb.position.set(-9 + i * 2.0, 4.8 + Math.sin(i * 0.9) * 0.35, 9.5);
      partyGrp.add(orb);
    }
    partyGrp.visible = !!plot.partyOn;
    dynGrp.add(partyGrp);
    plot.partyLightsGrp = partyGrp;

    // Batch static exterior & interior geometry for locked 60 FPS!
    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(extGrp, null, { castShadow: false, receiveShadow: true });
      KK.mergeStaticGroup(intGrp, null, { castShadow: false, receiveShadow: false });
    }

    plot.group.add(houseGrp);
    plot.houseGroup = houseGrp;
    plot.interiorGroup = intGrp;
    return plot;
  }

  // ==========================================================================
  // WALKABLE FLOORS, STAIRS, WALL COLLISIONS & POOL DETECTION
  // ==========================================================================
  getFloorHeightAt(gx, gz, curY) {
    if (Math.abs(gx - this.cfg.x) > 375 || Math.abs(gz - this.cfg.z) > 225) return null;
    let bestY = null;
    // 1. Check Resort Island Floor Zones (Café, Beach Stage, 12m Slide Launch Deck!)
    if (this.islandFloorZones && this.islandFloorZones.length > 0) {
      const lx = gx - this.cfg.x, lz = gz - this.cfg.z;
      for (let i = 0; i < this.islandFloorZones.length; i++) {
        const fz = this.islandFloorZones[i];
        if (lx < fz.minX || lx > fz.maxX || lz < fz.minZ || lz > fz.maxZ) continue;
        const fy = this.baseH + fz.y;
        if (fy <= curY + 1.35 && (bestY === null || fy > bestY)) bestY = fy;
      }
    }
    // 2. Check House Plot Floors & Walkable Staircases
    for (let i = 0; i < this.plots.length; i++) {
      const plot = this.plots[i];
      if (!plot.variantId || plot.floorZones.length === 0) continue;
      if (Math.abs(gx - plot.gx) > 24 || Math.abs(gz - plot.gz) > 24) continue;
      const loc = this._worldToPlotLocal(plot, gx, gz);
      for (let z = 0; z < plot.floorZones.length; z++) {
        const fz = plot.floorZones[z];
        if (loc.x < fz.minX || loc.x > fz.maxX || loc.z < fz.minZ || loc.z > fz.maxZ) continue;
        let fy;
        if (fz.kind === "stair") {
          const t = Math.max(0, Math.min(1, (loc.z - fz.zStart) / ((fz.zEnd - fz.zStart) || 1)));
          fy = this.baseH + fz.y0 + (fz.y1 - fz.y0) * t;
        } else {
          fy = this.baseH + fz.y;
        }
        // Pick highest floor that is <= curY + 1.15m (so you walk smoothly under 2nd floor, or climb stairs onto it!)
        if (fy <= curY + 1.15 && (bestY === null || fy > bestY)) {
          bestY = fy;
        }
      }
    }
    return bestY;
  }

  resolveWallCollision(playerFoot) {
    if (!playerFoot || Math.abs(playerFoot.x - this.cfg.x) > 375 || Math.abs(playerFoot.z - this.cfg.z) > 225) return;
    if (playerFoot.slideRide || playerFoot.diveArc) return;
    const pRad = 0.36;
    const relY = (playerFoot.y || this.baseH) - this.baseH;

    // 1. Resort Island Building Walls, Circular Roundabouts, Café, Gatehouse, Water Park Tower, Closed Island Doors & Bridge Guardrails
    if (this.islandColliders && this.islandColliders.length > 0) {
      let lx = playerFoot.x - this.cfg.x;
      let lz = playerFoot.z - this.cfg.z;
      let hit = false;
      if (this.roundaboutCircles) {
        for (let i = 0; i < this.roundaboutCircles.length; i++) {
          const rc = this.roundaboutCircles[i];
          const dxC = lx - rc.lx, dzC = lz - rc.lz;
          const distC = Math.hypot(dxC, dzC);
          const minR = rc.r + pRad;
          if (distC < minR) {
            const nx = distC > 0.01 ? dxC / distC : 1;
            const nz = distC > 0.01 ? dzC / distC : 0;
            lx = rc.lx + nx * minR;
            lz = rc.lz + nz * minR;
            hit = true;
          }
        }
      }
      const pushBox = (c) => {
        if (relY + 1.5 < c.minY || relY > c.maxY - 0.15) return;
        if (lx > c.minX - pRad && lx < c.maxX + pRad && lz > c.minZ - pRad && lz < c.maxZ + pRad) {
          const penL = Math.abs(lx - (c.minX - pRad));
          const penR = Math.abs((c.maxX + pRad) - lx);
          const penN = Math.abs(lz - (c.minZ - pRad));
          const penS = Math.abs((c.maxZ + pRad) - lz);
          const m = Math.min(penL, penR, penN, penS);
          if (m === penL) lx = c.minX - pRad;
          else if (m === penR) lx = c.maxX + pRad;
          else if (m === penN) lz = c.minZ - pRad;
          else lz = c.maxZ + pRad;
          hit = true;
        }
      };
      for (let i = 0; i < this.islandColliders.length; i++) pushBox(this.islandColliders[i]);
      if (this.islandDoors) {
        for (let i = 0; i < this.islandDoors.length; i++) {
          const dr = this.islandDoors[i];
          if (dr.openFrac < 0.35) pushBox(dr);
        }
      }
      if (hit) {
        playerFoot.x = this.cfg.x + lx;
        playerFoot.z = this.cfg.z + lz;
      }
    }

    // 2. All 10 House Plots (Exterior Walls, Interior Room Partitions & Closed Doors!)
    for (let i = 0; i < this.plots.length; i++) {
      const plot = this.plots[i];
      if (!plot.variantId || plot.wallBoxes.length === 0) continue;
      if (Math.abs(playerFoot.x - plot.gx) > 24 || Math.abs(playerFoot.z - plot.gz) > 24) continue;
      const loc = this._worldToPlotLocal(plot, playerFoot.x, playerFoot.z);
      let pushed = false;
      for (let b = 0; b < plot.wallBoxes.length; b++) {
        const wb = plot.wallBoxes[b];
        if (relY + 1.5 < wb.minY || relY > wb.maxY - 0.15) continue;
        if (loc.x > wb.minX - pRad && loc.x < wb.maxX + pRad && loc.z > wb.minZ - pRad && loc.z < wb.maxZ + pRad) {
          const penL = Math.abs(loc.x - (wb.minX - pRad));
          const penR = Math.abs((wb.maxX + pRad) - loc.x);
          const penN = Math.abs(loc.z - (wb.minZ - pRad));
          const penS = Math.abs((wb.maxZ + pRad) - loc.z);
          const m = Math.min(penL, penR, penN, penS);
          if (m === penL) loc.x = wb.minX - pRad;
          else if (m === penR) loc.x = wb.maxX + pRad;
          else if (m === penN) loc.z = wb.minZ - pRad;
          else loc.z = wb.maxZ + pRad;
          pushed = true;
        }
      }
      if (plot.doors) {
        for (let d = 0; d < plot.doors.length; d++) {
          const dr = plot.doors[d];
          if (dr.openFrac >= 0.35 || dr.minX === undefined) continue;
          if (relY + 1.5 < dr.minY || relY > dr.maxY - 0.15) continue;
          if (loc.x > dr.minX - pRad && loc.x < dr.maxX + pRad && loc.z > dr.minZ - pRad && loc.z < dr.maxZ + pRad) {
            const penL = Math.abs(loc.x - (dr.minX - pRad));
            const penR = Math.abs((dr.maxX + pRad) - loc.x);
            const penN = Math.abs(loc.z - (dr.minZ - pRad));
            const penS = Math.abs((dr.maxZ + pRad) - loc.z);
            const m = Math.min(penL, penR, penN, penS);
            if (m === penL) loc.x = dr.minX - pRad;
            else if (m === penR) loc.x = dr.maxX + pRad;
            else if (m === penN) loc.z = dr.minZ - pRad;
            else loc.z = dr.maxZ + pRad;
            pushed = true;
          }
        }
      }
      if (pushed) {
        const w = this._plotLocalToWorld(plot, loc.x, 0, loc.z);
        playerFoot.x = w.x;
        playerFoot.z = w.z;
      }
    }
  }

  isInAnyPool(gx, gz) {
    if (Math.abs(gx - this.cfg.x) > 260 || Math.abs(gz - this.cfg.z) > 150) return false;
    const lx = gx - this.cfg.x, lz = gz - this.cfg.z;
    // Water Park Splashdown Wave Pool, Deep Dive Pool, Tipping Bucket Pad & Lazy River Loop!
    if (lx >= 160 && lx <= 188 && lz >= -4 && lz <= 12) return true;
    if (lx >= 197 && lx <= 211 && lz >= -12 && lz <= 4) return true;
    if (lx >= 150.5 && lx <= 157.5 && lz >= 20.5 && lz <= 27.5) return true;
    if (this.lazyRiverCfg) {
      const lrD = Math.hypot(lx - this.lazyRiverCfg.lx, lz - this.lazyRiverCfg.lz);
      if (lrD >= this.lazyRiverCfg.innerR && lrD <= this.lazyRiverCfg.outerR) return true;
    }
    for (let i = 0; i < this.plots.length; i++) {
      const plot = this.plots[i];
      if (!plot.poolBox) continue;
      if (Math.abs(gx - plot.gx) > 24 || Math.abs(gz - plot.gz) > 24) continue;
      const loc = this._worldToPlotLocal(plot, gx, gz);
      const pb = plot.poolBox;
      if (loc.x >= pb.minX && loc.x <= pb.maxX && loc.z >= pb.minZ && loc.z <= pb.maxZ) return true;
    }
    return false;
  }

  // Returns world-space rooftop helipad elevation if a helicopter/VTOL is hovering over any house helipad!
  getHelipadSurfaceY(gx, gz, curY = 999) {
    if (Math.abs(gx - this.cfg.x) > 165 || Math.abs(gz - this.cfg.z) > 95) return null;
    for (let i = 0; i < this.plots.length; i++) {
      const plot = this.plots[i];
      if (!plot.helipad) continue;
      if (Math.abs(gx - plot.gx) > 14 || Math.abs(gz - plot.gz) > 14) continue;
      const loc = this._worldToPlotLocal(plot, gx, gz);
      if (Math.abs(loc.x) <= plot.helipad.hw && Math.abs(loc.z) <= plot.helipad.hd) {
        if (curY >= plot.helipad.hy - 2.6) return plot.helipad.hy;
      }
    }
    return null;
  }

  // Fast slab-AABB raycast against all Ostrov Solnechny house walls, roofs & resort building colliders (bulletproof walls!)
  raycastWalls(ox, oy, oz, dx, dy, dz, maxT = 200) {
    if (Math.abs(ox - this.cfg.x) > 950 && Math.abs(oz - this.cfg.z) > 950) return null;
    let bestT = maxT;
    let hit = null;
    const testSlab = (lox, loy, loz, ldx, ldy, ldz, b) => {
      let tmin = 0.05, tmax = bestT;
      if (Math.abs(ldx) < 1e-6) {
        if (lox < b.minX || lox > b.maxX) return -1;
      } else {
        const inv = 1 / ldx;
        let t1 = (b.minX - lox) * inv, t2 = (b.maxX - lox) * inv;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        if (t1 > tmin) tmin = t1;
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return -1;
      }
      if (Math.abs(ldy) < 1e-6) {
        if (loy < b.minY || loy > b.maxY) return -1;
      } else {
        const inv = 1 / ldy;
        let t1 = (b.minY - loy) * inv, t2 = (b.maxY - loy) * inv;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        if (t1 > tmin) tmin = t1;
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return -1;
      }
      if (Math.abs(ldz) < 1e-6) {
        if (loz < b.minZ || loz > b.maxZ) return -1;
      } else {
        const inv = 1 / ldz;
        let t1 = (b.minZ - loz) * inv, t2 = (b.maxZ - loz) * inv;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        if (t1 > tmin) tmin = t1;
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return -1;
      }
      return tmin;
    };

    const roy = oy - this.baseH;
    // 1. Test all built house plots (walls + roofs + 2nd floor slabs!)
    for (let i = 0; i < this.plots.length; i++) {
      const plot = this.plots[i];
      if (!plot.variantId || !plot.wallBoxes || plot.wallBoxes.length === 0) continue;
      if (Math.abs(ox - plot.gx) > maxT + 22 || Math.abs(oz - plot.gz) > maxT + 22) continue;
      const rx0 = ox - plot.gx, rz0 = oz - plot.gz;
      const c = Math.cos(-plot.yaw), s = Math.sin(-plot.yaw);
      const lox = rx0 * c - rz0 * s;
      const loz = rx0 * s + rz0 * c;
      const ldx = dx * c - dz * s;
      const ldz = dx * s + dz * c;
      for (let j = 0; j < plot.wallBoxes.length; j++) {
        const t = testSlab(lox, roy, loz, ldx, dy, ldz, plot.wallBoxes[j]);
        if (t > 0 && t < bestT) {
          bestT = t;
          hit = { t, x: ox + dx * t, y: oy + dy * t, z: oz + dz * t };
        }
      }
    }

    // 2. Test Ostrov Solnechny resort buildings (Town Garage, Mart, Charity Center, Water Park towers)
    if (this.islandColliders && this.islandColliders.length) {
      const lox = ox - this.cfg.x, loz = oz - this.cfg.z;
      for (let i = 0; i < this.islandColliders.length; i++) {
        const t = testSlab(lox, roy, loz, dx, dy, dz, this.islandColliders[i]);
        if (t > 0 && t < bestT) {
          bestT = t;
          hit = { t, x: ox + dx * t, y: oy + dy * t, z: oz + dz * t };
        }
      }
    }
    return hit;
  }

  // ==========================================================================
  // NEARBY [F] INTERACTION DISCOVERY & EXECUTION
  // ==========================================================================
  findNearestInteractable(gx, gy, gz) {
    if (Math.abs(gx - this.cfg.x) > 375 || Math.abs(gz - this.cfg.z) > 225) return null;
    let best = null, bestD = Infinity;

    // 1. Check Resort Island Interactables (Water Slides, High-Dive, Café, Gatehouse, Beach Stage, Pier Fireworks!)
    if (this.islandInteractables) {
      for (let i = 0; i < this.islandInteractables.length; i++) {
        const it = this.islandInteractables[i];
        const dy = Math.abs((gy + 1.0) - it.y);
        if (dy > 2.6) continue;
        const d = Math.hypot(gx - it.x, gz - it.z);
        if (d <= it.radius && d < bestD) { bestD = d; best = it; }
      }
    }

    // 2. Check All 10 House Plots
    for (let i = 0; i < this.plots.length; i++) {
      const plot = this.plots[i];
      if (Math.abs(gx - plot.gx) > 28 || Math.abs(gz - plot.gz) > 28) continue;
      const list = plot.interactables.length > 0 ? plot.interactables : [plot.signInteractable];
      for (let j = 0; j < list.length; j++) {
        const it = list[j];
        if (!it) continue;
        const dy = Math.abs((gy + 1.0) - it.y);
        if (dy > 2.2) continue;
        const d = Math.hypot(gx - it.x, gz - it.z);
        if (d <= it.radius && d < bestD) { bestD = d; best = it; }
      }
    }
    return best;
  }

  interact(item, game) {
    if (!item || !game) return false;
    const plot = item.plot;

    // ── RESORT ISLAND & WATER PARK INTERACTABLES ──
    if (item.type === "island_door") {
      item.doorObj.open = !item.doorObj.open;
      if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
      return true;
    }
    if (item.type === "security_gate") {
      this.gateOpen = !this.gateOpen;
      if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
      if (game.ui) game.ui.toast(`🚧 Ostrov Solnechny Security Gate ${this.gateOpen ? "RAISED (Open)" : "LOWERED (Closed)"}`);
      return true;
    }
    if (item.type === "cafe_counter") {
      game._activeKitchenLabel = "Kamenka Café & Aqua-Kamenka Bakery";
      if (game.ui && game.ui.openModal) game.ui.openModal("kitchen");
      return true;
    }
    if (item.type === "beach_party_dj") {
      if (game.ui && game.ui.openModal) game.ui.openModal("party_dj");
      return true;
    }
    if (item.type === "water_bounce") {
      if (game.playerFoot) {
        game.playerFoot.seated = null;
        game.playerFoot.diveArc = {
          sx: game.playerFoot.x, sy: game.playerFoot.y + 0.2, sz: game.playerFoot.z,
          ex: this.cfg.x + 174, ey: this.baseH + 0.35, ez: this.cfg.z + 4,
          t: 0, dur: 1.45
        };
        if (game.audio && game.audio.playImpact) game.audio.playImpact(0.35);
        if (game.ui) game.ui.toast("🤸 BOING!! Mega Aqua-Trampoline launch into the Splashdown Pool!");
      }
      return true;
    }
    if (item.type === "water_cannon") {
      if (game.particles && game.particles.spawnWaterSplash) {
        for (let k = 0; k < 3; k++) {
          game.particles.spawnWaterSplash(this.cfg.x + 174 + (k - 1) * 4, this.baseH + 1.8 + k * 0.6, this.cfg.z + 4, 16);
        }
      }
      if (game.audio && game.audio.playImpact) game.audio.playImpact(0.28);
      if (game.ui) game.ui.toast("💦 SPLASH! Fired the Aqua-Kamenka Water Cannon across the pool!");
      return true;
    }
    if (item.type === "beach_dance") {
      if (game.triggerOnFootEmote) game.triggerOnFootEmote("dance");
      else { game.onFootEmote = "dance"; game.onFootEmoteTimer = 6.0; }
      if (game.ui) game.ui.toast("💃 Hit the Solnechny Glowing Dancefloor! (Kazachok Party Moves!)");
      return true;
    }
    if (item.type === "beach_volleyball") {
      this._vballArc = { t: 0, dir: (this._vballDir = -(this._vballDir || 1)) };
      if (game.audio && game.audio.playImpact) game.audio.playImpact(0.22);
      if (game.ui) game.ui.toast("🏐 SPIKE! Launched the Beach Volleyball over the net!");
      return true;
    }
    if (item.type === "beach_bonfire") {
      game.playerHp = Math.min(115, (game.playerHp || 100) + 20);
      game._shellShockTimer = 0;
      if (game.audio && game.audio.playCash) game.audio.playCash();
      if (game.ui) game.ui.toast("🔥 Warmed up & roasted marshmallows at the Solnechny Beach Bonfire! (+20 HP)");
      return true;
    }
    if (item.type === "climb_slide_tower" || item.type === "descend_slide_tower") {
      if (game.playerFoot) {
        game.playerFoot.x = item.destX;
        game.playerFoot.y = item.destY;
        game.playerFoot.z = item.destZ;
        if (game.ui) game.ui.toast(item.type === "climb_slide_tower"
          ? "🚀 Arrived at Aqua-Kamenka Sky-Tower Deck!"
          : "⬇️ Elevator arrived!");
      }
      return true;
    }
    if (item.type === "mart_checkout") {
      if (game.buyMartGroceries) game.buyMartGroceries();
      return true;
    }
    if (item.type === "town_garage") {
      if (game.ui && game.ui.openModal) game.ui.openModal("garage");
      return true;
    }
    if (item.type === "tornado_siren_test") {
      if ((this._sirenTestTimer || 0) > 0) {
        this._sirenTestTimer = 0;
        if (game.ui) game.ui.toast("🔇 Ostrov Solnechny Tornado Siren test silenced.");
      } else {
        this._sirenTestTimer = 14.0;
        if (game.ui) game.ui.toast("🚨 CIVIL DEFENSE SIREN TEST — OSTROV SOLNECHNY (14s)");
      }
      return true;
    }
    if (item.type === "borka_treat") {
      if ((game.money || 0) < 50) {
        if (game.ui) game.ui.toast("🐕 Inspector Borka wants a ₽50 Shiba biscuit!", true);
        return true;
      }
      game.money -= 50;
      this._borkaOffenses = 0;
      this._borkaHappyBoost = 4.0;
      game.playerHp = Math.min(115, (game.playerHp || 100) + 15);
      if (game.audio && game.audio.playDogBark) game.audio.playDogBark(false);
      if (game.audio && game.audio.playCash) game.audio.playCash();
      if (game.ui) game.ui.toast("🐕🚔 Woof! Inspector Borka loved the treat! (+15 HP & All Resort Warnings Cleared!)");
      return true;
    }
    if (item.type === "charity_fountain") {
      if (game.ui && game.ui.openModal) game.ui.openModal("charity");
      return true;
    }
    if (item.type === "pet_dog") {
      this.mishkaWagBoost = 3.5;
      game.playerHp = Math.min(115, (game.playerHp || 100) + 15);
      if (game.audio && game.audio.playCash) game.audio.playCash();
      if (game.ui) game.ui.toast("🐕 Woof! You petted Mishka the Café Shiba! (+15 HP & Pure Happiness!)");
      return true;
    }
    if (item.type === "water_slide") {
      if (game.playerFoot) {
        game.playerFoot.seated = null;
        game.playerFoot.lazyTube = null;
        game.playerFoot.slideRide = {
          name: item.slideName,
          pts: item.pts,
          t: 0,
          dur: item.dur || (item.slideName.includes("Spiral") ? 4.4 : 2.8),
          isZipline: !!item.isZipline,
          splashCount: item.splashCount || 24,
          sprayCd: 0,
          originX: this.cfg.x,
          originY: this.baseH,
          originZ: this.cfg.z
        };
        if (game.ui) game.ui.toast(item.isZipline
          ? `🪂 ZIPLINING across Aqua-Kamenka Lagoon!`
          : `🌊 WOOHOO! Riding ${item.slideName}!`);
      }
      return true;
    }
    if (item.type === "high_dive") {
      if (game.playerFoot) {
        game.playerFoot.seated = null;
        game.playerFoot.lazyTube = null;
        const dh = item.diveHeight || 16;
        game.playerFoot.diveArc = {
          sx: item.startX, sy: item.startY, sz: item.startZ,
          ex: item.endX, ey: item.endY, ez: item.endZ,
          diveHeight: dh,
          t: 0, dur: dh >= 15 ? 1.78 : 1.55
        };
        if (game.ui) game.ui.toast(`🤸 CANNONBALL from the ${dh}m Olympic High-Dive Tower!`);
      }
      return true;
    }
    if (item.type === "lazy_tube") {
      if (game.playerFoot && this.lazyRiverCfg) {
        game.playerFoot.seated = null;
        game.playerFoot.sleeping = null;
        const ang = Math.atan2(game.playerFoot.z - (this.cfg.z + this.lazyRiverCfg.lz), game.playerFoot.x - (this.cfg.x + this.lazyRiverCfg.lx));
        game.playerFoot.lazyTube = {
          ang, r: 13.2,
          cx: this.cfg.x + this.lazyRiverCfg.lx,
          cz: this.cfg.z + this.lazyRiverCfg.lz,
          y: this.baseH + 0.36,
          wakeCd: 0
        };
        if (game.ui) game.ui.toast("🍩 Relaxing on a Lazy River Donut Tube! Move [WASD] or [Space] to hop off.");
      }
      return true;
    }
    if (item.type === "wipeout_bell") {
      const now = performance.now();
      if (!this._wipeoutCd || now - this._wipeoutCd > 15000) {
        this._wipeoutCd = now;
        if (typeof game.money === "number") game.money += 1500;
        if (this.launchFireworksSalvo) this.launchFireworksSalvo(279, -16, 5);
        if (game.audio && game.audio.playCash) game.audio.playCash();
        if (game.ui) game.ui.toast("🏆 WIPEOUT CHAMPION! Conquered the Lagoon Obstacle Course! (+$1,500 & Fireworks!)");
      } else {
        if (game.audio && game.audio.playCash) game.audio.playCash();
        if (game.ui) game.ui.toast("🔔 DING! Wipeout Victory Bell rung! (Bonus resets every 15s)");
      }
      return true;
    }
    if (item.type === "launch_fireworks") {
      if (this.launchFireworksSalvo) this.launchFireworksSalvo(289, 0, 6);
      if (game.ui) game.ui.toast("🎆 Lagoon Tiki Island Fireworks launched over Ostrov Solnechny!");
      return true;
    }
    if (item.type === "wardrobe") {
      if (game.ui && game.ui.openModal) {
        game.ui.openModal("account");
        game.ui.toast("👔 Wardrobe opened — customize your character outfit & colors!");
      }
      return true;
    }

    if (item.type === "helipad_lift") {
      if (game.playerFoot) {
        game.playerFoot.seated = null;
        game.playerFoot.x = item.destX;
        game.playerFoot.y = item.destY;
        game.playerFoot.z = item.destZ;
        if (game.ui) game.ui.toast(item.dir === "up"
          ? "🚁 Arrived on the Rooftop Helipad! Helicopters can land right on the H pad."
          : "⬇️ Back on the 2nd Floor Hallway.");
      }
      return true;
    }

    // ── HOUSE PLOT INTERACTABLES ──
    if (item.type === "plot_sign") {
      game._activeHousePlotId = plot.id;
      if (game.ui && game.ui.openModal) game.ui.openModal("house_plot");
      return true;
    }
    if (item.type === "door") {
      if (plot.locked && !plot.ownerIsLocal) {
        if (game.audio && game.audio.playCash) game.audio.playCash();
        if (game.ui) game.ui.toast(`🔔 Ding-dong! Rang doorbell at ${plot.customName || ("Plot #" + plot.id)} (Locked by ${plot.ownerName})`);
        if (game.network && game.network.sendHouseEvent) {
          game.network.sendHouseEvent(plot.id, "doorbell", { caller: game.network.callsign || "A visitor" });
        }
        return true;
      }
      item.doorObj.open = !item.doorObj.open;
      const dIdx = plot.doors ? plot.doors.indexOf(item.doorObj) : -1;
      if (dIdx >= 0 && game.network && game.network.sendHouseEvent) {
        game.network.sendHouseEvent(plot.id, "door", { idx: dIdx, open: !!item.doorObj.open });
      }
      if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
      return true;
    }
    if (item.type === "light_switch") {
      const rk = item.roomKey;
      plot.lightsOn[rk] = !(plot.lightsOn[rk] !== false);
      const isOn = plot.lightsOn[rk];
      const arr = plot.lampMeshes[rk] || [];
      for (let i = 0; i < arr.length; i++) {
        arr[i].bulb.material = isOn ? this.mats.lampOn : this.mats.lampOff;
      }
      if (game.network && game.network.sendHouseEvent) {
        game.network.sendHouseEvent(plot.id, "light", { rk, on: isOn });
      }
      if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
      if (game.ui) game.ui.toast(`💡 ${item.roomName} lights ${isOn ? "ON" : "OFF"}`);
      return true;
    }
    if (item.type === "tv") {
      plot.tvChannel = ((plot.tvChannel || 0) + 1) % 4;
      if (plot.tvScreenMesh && this.tvChannelMats) {
        plot.tvScreenMesh.material = this.tvChannelMats[plot.tvChannel] || this.mats.tvOff;
      }
      if (game.network && game.network.sendHouseEvent) {
        game.network.sendHouseEvent(plot.id, "tv", { ch: plot.tvChannel });
      }
      if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
      const chName = (this.tvChannelNames && this.tvChannelNames[plot.tvChannel]) || "OFF";
      if (game.ui) game.ui.toast(`📺 Living Room TV → ${chName}`);
      return true;
    }
    if (item.type === "home_radio") {
      const rNames = KK.RADIO_STATION_NAMES || ["OFF", "Daybreak - White Bat Audio", "Icon - White Bat Audio", "Scorched Earth - White Bat Audio", "Second Chance - White Bat Audio", "Sleepless - White Bat Audio", "Solara - White Bat Audio"];
      plot.radioStation = ((plot.radioStation || 0) + 1) % rNames.length;
      if (game.network && game.network.sendHouseEvent) {
        game.network.sendHouseEvent(plot.id, "radio", { station: plot.radioStation });
      }
      if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
      if (game.audio && game.audio.stepRadioBeat && !(game.radioStation > 0)) {
        game.audio.stepRadioBeat(0, plot.radioStation);
      }
      if (game.ui) game.ui.toast(`📻 Home Radio → ${rNames[plot.radioStation]}`);
      return true;
    }
    if (item.type === "seat") {
      if (game.playerFoot) {
        game.playerFoot.seated = { x: item.x, y: item.y, z: item.z, yaw: item.yaw, label: item.label };
        game.playerFoot.x = item.x;
        game.playerFoot.y = item.y;
        game.playerFoot.z = item.z;
        game.playerFoot.yaw = item.yaw;
        if (game.ui) game.ui.toast(`🛋️ Sitting on ${item.label} (Press [WASD] or [Space] to stand up)`);
      }
      return true;
    }
    if (item.type === "bed") {
      if (game.playerFoot) {
        game.playerFoot.seated = null;
        game.playerFoot.sleeping = { x: item.x, y: item.y + 0.06, z: item.z, yaw: item.yaw || 0, label: item.bedName || "Bed" };
      }
      game.playerHp = Math.max(game.playerHp || 100, 100);
      game._shellShockTimer = 0;
      game.shellshockTimer = 0;
      game.homeBuffs = game.homeBuffs || {};
      game.homeBuffs.wellRested = 900; // 15 min +15% delivery cash/XP!
      if (game.weather && (!game.network || game.network.mode === "offline") && (game.weather.timeOfDay >= 19.0 || game.weather.timeOfDay < 5.5)) {
        game.weather.setEnvironment(7.5, game.weather.weather, game.weather.timeScale);
      }
      if (game.audio && game.audio.playCash) game.audio.playCash();
      if (game.ui) game.ui.toast(`🛏️ Lying down in ${item.bedName}! Full HP + WELL-RESTED (+15% Pay) • Move [WASD] or [Space] to get up!`);
      return true;
    }
    if (item.type === "stove") {
      game._activeKitchenLabel = item.label || "Home Kitchen";
      if (game.ui && game.ui.openModal) game.ui.openModal("kitchen");
      return true;
    }
    if (item.type === "party_dj") {
      this.toggleParty(plot.id, game);
      return true;
    }
    return false;
  }

  toggleParty(plotId, game, fromNet = false) {
    const plot = this.plots.find((p) => p.id === plotId);
    if (!plot || !plot.variantId) return;
    plot.partyOn = !plot.partyOn;
    if (plot.partyLightsGrp) plot.partyLightsGrp.visible = plot.partyOn;
    if (!fromNet && game && game.network && game.network.sendHouseEvent) {
      game.network.sendHouseEvent(plot.id, "party", { on: plot.partyOn, station: plot.partyOn ? (plot.radioStation > 0 ? plot.radioStation : 6) : plot.radioStation });
    }
    if (plot.partyOn) {
      game.homeBuffs = game.homeBuffs || {};
      game.homeBuffs.partyHype = 600;
      if (!(plot.radioStation > 0)) plot.radioStation = 6; // Solara - White Bat Audio
      if (game.audio && game.audio.stepRadioBeat && !(game.radioStation > 0)) {
        game.audio.stepRadioBeat(0, plot.radioStation);
      }
      if (this.launchFireworksSalvo) this.launchFireworksSalvo(plot.lx, plot.lz, 4);
      if (!fromNet && game.ui) game.ui.toast(`🎉 HOUSE PARTY STARTED AT ${plot.customName || ("PLOT #" + plot.id)}! Music + Lights + +20% Party Hype Buff!`);
      if (!fromNet && game.network && game.network.send) {
        game.network.send({ type: "chat_msg", sender: "OSTROV SOLNECHNY", text: `🎉 ${game.network.callsign || "A player"} is throwing a HOUSE PARTY at ${plot.customName || ("Plot #" + plot.id)}! Pull up!`, system: true });
      }
    } else if (!fromNet && game.ui) {
      game.ui.toast(`Plot #${plot.id} house party ended.`);
    }
  }

  setBeachPartyState(opts = {}, game = null) {
    const fromNet = !!opts._fromNet;
    const prevOn = !!this.beachPartyOn;
    if (opts.on !== undefined) this.beachPartyOn = !!opts.on;
    if (opts.station !== undefined) this.beachPartyStation = Math.max(1, Math.min(6, opts.station | 0));
    if (opts.echo !== undefined) this.beachPartyEcho = !!opts.echo;
    if (opts.theme !== undefined) {
      this.beachPartyTheme = opts.theme % 3;
      if (this.beachStageLights) {
        const palettes = [
          [0xff4d6d, 0x38bdf8, 0xc084fc, 0x2de08b],
          [0xf59e0b, 0xfbbf24, 0xfb7185, 0xfde047],
          [0x22d3ee, 0x34d399, 0xf472b6, 0xfacc15]
        ];
        const pal = palettes[this.beachPartyTheme] || palettes[0];
        this.beachStageLights.children.forEach((fixture, idx) => {
          const colHex = pal[idx % pal.length];
          fixture.traverse((node) => {
            if (node.material && node.material.color) node.material.color.setHex(colHex);
          });
        });
      }
    }
    if (this.beachStageLights) this.beachStageLights.visible = this.beachPartyOn;
    if (!fromNet && game && game.network && game.network.sendDjPartySync) {
      game.network.sendDjPartySync({
        on: !!this.beachPartyOn,
        station: this.beachPartyStation || 2,
        echo: this.beachPartyEcho !== false,
        theme: this.beachPartyTheme || 0
      });
    }
    const st = this.beachPartyStation || 2;
    if (this.beachPartyOn) {
      if (game) {
        game.homeBuffs = game.homeBuffs || {};
        game.homeBuffs.partyHype = 720;
        if (game.audio && game.audio.stepRadioBeat && !(game.radioStation > 0)) {
          game.audio.stepRadioBeat(0, st);
        }
        if (game.audio && game.audio.setRadioEcho && !(game.radioStation > 0)) {
          game.audio.setRadioEcho(this.beachPartyEcho !== false);
        }
        if (!prevOn) {
          if (this.launchFireworksSalvo) this.launchFireworksSalvo(76, 102, 5);
          if (!fromNet && game.ui) game.ui.toast("🎉 BEACH PARTY LIVE! Stadium Echo PA + Lights + Fireworks + +20% Pay (12m)!");
          if (!fromNet && game.network && game.network.send) {
            game.network.send({ type: "chat_msg", sender: "OSTROV SOLNECHNY", text: `🎉 ${game.network.callsign || "A player"} started a BEACH PARTY at Solnechny Stage!`, system: true });
          }
        }
      }
    } else if (game) {
      this.activePlotRadioStation = 0;
      this.activeBeachPartyEcho = false;
      if (game.audio && game.audio.stepRadioBeat && !(game.radioStation > 0)) game.audio.stepRadioBeat(0, 0);
      if (game.audio && game.audio.setRadioEcho) game.audio.setRadioEcho(false);
      if (!fromNet && prevOn && game.ui) game.ui.toast("Beach party ended.");
    }
  }

  getNetworkSnapshot(localOnly = false) {
    const plots = [];
    for (let i = 0; i < this.plots.length; i++) {
      const p = this.plots[i];
      if (!p || !p.variantId) continue;
      if (localOnly && !p.ownerIsLocal) continue;
      plots.push({
        id: p.id,
        variantId: p.variantId,
        ownerName: p.ownerName || "Player",
        ownerPeerId: p.ownerIsLocal ? null : (p.ownerPeerId || null),
        wallColor: p.wallColor,
        accentColor: p.accentColor,
        roofColor: p.roofColor,
        locked: !!p.locked,
        partyOn: !!p.partyOn,
        tvChannel: p.tvChannel || 0,
        radioStation: p.radioStation || 0,
        lightsOn: Object.assign({}, p.lightsOn || {})
      });
    }
    return {
      plots,
      beachParty: {
        on: !!this.beachPartyOn,
        station: this.beachPartyStation || 2,
        echo: this.beachPartyEcho !== false,
        theme: this.beachPartyTheme || 0
      }
    };
  }

  clearRemoteHousesForPeer(peerId) {
    if (!peerId) return;
    for (let i = 0; i < this.plots.length; i++) {
      const p = this.plots[i];
      if (p && !p.ownerIsLocal && p.variantId && p.ownerPeerId === peerId) {
        this.clearPlot(p.id);
      }
    }
  }

  applyNetworkSnapshot(snap, game) {
    if (!snap) return;
    if (Array.isArray(snap.plots)) {
      for (let i = 0; i < snap.plots.length; i++) {
        const sp = snap.plots[i];
        const existing = this.plots.find((p) => p.id === sp.id);
        if (existing && existing.ownerIsLocal && existing.variantId) continue;
        this.applyRemoteHouseEvent({ plotId: sp.id, peerId: sp.ownerPeerId || snap.peerId || null, action: "set_house", data: sp }, game);
      }
    }
    if (snap.beachParty) {
      this.setBeachPartyState(Object.assign({}, snap.beachParty, { _fromNet: true }), game);
    }
  }

  applyRemoteHouseEvent(msg, game) {
    if (!msg || !msg.plotId) return;
    const plot = this.plots.find((p) => p.id === msg.plotId);
    if (!plot) return;
    const d = msg.data || {};
    if (msg.action === "set_house") {
      if (plot.ownerIsLocal && plot.variantId) return;
      this.setPlotHouse(plot.id, {
        variantId: d.variantId,
        ownerName: d.ownerName || "Friend",
        ownerIsLocal: false,
        ownerPeerId: d.ownerPeerId || msg.peerId || null,
        wallColor: d.wallColor,
        accentColor: d.accentColor,
        roofColor: d.roofColor,
        locked: !!d.locked,
        partyOn: !!d.partyOn
      });
      if (d.tvChannel !== undefined) {
        plot.tvChannel = d.tvChannel;
        if (plot.tvScreenMesh && this.tvChannelMats) plot.tvScreenMesh.material = this.tvChannelMats[plot.tvChannel] || this.mats.tvOff;
      }
      if (d.radioStation !== undefined) plot.radioStation = d.radioStation;
      if (d.lightsOn && typeof d.lightsOn === "object") {
        for (const rk of Object.keys(d.lightsOn)) {
          plot.lightsOn[rk] = !!d.lightsOn[rk];
          const arr = plot.lampMeshes[rk] || [];
          for (let i = 0; i < arr.length; i++) arr[i].bulb.material = plot.lightsOn[rk] ? this.mats.lampOn : this.mats.lampOff;
        }
      }
    } else if (msg.action === "clear") {
      if (!plot.ownerIsLocal) this.clearPlot(plot.id);
    } else if (msg.action === "door") {
      if (plot.doors && plot.doors[d.idx]) plot.doors[d.idx].open = !!d.open;
    } else if (msg.action === "light") {
      plot.lightsOn[d.rk] = !!d.on;
      const arr = plot.lampMeshes[d.rk] || [];
      for (let i = 0; i < arr.length; i++) arr[i].bulb.material = d.on ? this.mats.lampOn : this.mats.lampOff;
    } else if (msg.action === "tv") {
      plot.tvChannel = d.ch || 0;
      if (plot.tvScreenMesh && this.tvChannelMats) plot.tvScreenMesh.material = this.tvChannelMats[plot.tvChannel] || this.mats.tvOff;
    } else if (msg.action === "radio") {
      plot.radioStation = d.station || 0;
    } else if (msg.action === "lock") {
      plot.locked = !!d.locked;
    } else if (msg.action === "party") {
      plot.partyOn = !!d.on;
      if (d.station !== undefined) plot.radioStation = d.station;
      if (plot.partyLightsGrp) plot.partyLightsGrp.visible = plot.partyOn;
      if (plot.partyOn && this.launchFireworksSalvo) this.launchFireworksSalvo(plot.lx, plot.lz, 4);
    } else if (msg.action === "doorbell") {
      if (plot.ownerIsLocal && game) {
        if (game.audio && game.audio.playCash) game.audio.playCash();
        if (game.ui) game.ui.toast(`🔔 ${d.caller || "Someone"} is ringing your doorbell at Plot #${plot.id}!`);
      }
    }
  }

  triggerStageConfetti(game) {
    if (game && game.particles && game.particles.spawnExplosion) {
      const cols = [0xff4d6d, 0x38bdf8, 0xfacc15, 0x2de08b, 0xc084fc];
      for (let i = 0; i < 5; i++) {
        game.particles.spawnExplosion(this.cfg.x + 76 + (i - 2) * 3.5, this.baseH + 4.5, this.cfg.z + 96, 1.1, cols[i]);
      }
    }
    if (game && game.audio && game.audio.playImpact) game.audio.playImpact(0.24);
    if (game && game.ui) game.ui.toast("💨 CONFETTI CANNONS FIRED!");
  }

  // ==========================================================================
  // PER-FRAME UPDATE (Door Animations, 85m Interior LOD, Shared Room Light, Per-Home Radio, Pool & Resort!)
  // ==========================================================================
  update(dt, focusGx, focusGz, game) {
    const distDistrict = Math.hypot(focusGx - this.cfg.x, focusGz - this.cfg.z);
    const showDistrict = distDistrict < 2600;
    this.rootGroup.visible = showDistrict;
    if (!showDistrict) {
      this.sharedRoomLight.intensity = 0;
      if (this.islandNightLight) this.islandNightLight.intensity = 0;
      this.activePlotRadioStation = 0;
      this.activeBeachPartyEcho = false;
      if (game && game.audio && game.audio.updateTornadoSiren) game.audio.updateTornadoSiren(false, 0, dt);
      return;
    }

    if (this._updateResortIsland) this._updateResortIsland(dt, focusGx, focusGz, game);

    let litX = 0, litY = 0, litZ = 0, litFound = false;
    let plotRadio = 0;
    let beachEcho = false;
    const pGx = (game && game.onFoot && game.playerFoot) ? game.playerFoot.x : focusGx;
    const pGy = (game && game.onFoot && game.playerFoot) ? game.playerFoot.y : this.baseH;
    const pGz = (game && game.onFoot && game.playerFoot) ? game.playerFoot.z : focusGz;

    // Island Beach Party Stage Music: strictly limited to Beach Stage & Dancefloor area (58m) with Concert Echo!
    if (this.beachPartyOn) {
      const dStage = Math.hypot(pGx - (this.cfg.x + 76), pGz - (this.cfg.z + 90));
      if (dStage < 58) {
        plotRadio = this.beachPartyStation || 2;
        beachEcho = (this.beachPartyEcho !== false);
      }
    }
    this.activeBeachPartyEcho = beachEcho;

    for (let i = 0; i < this.plots.length; i++) {
      const plot = this.plots[i];
      if (!plot.houseGroup) continue;
      const dPlot = Math.hypot(pGx - plot.gx, pGz - plot.gz);

      // Per-Home Radio: plays across the entire 42x42m house plot (house, pool, garage & driveway) & cuts cleanly outside the plot!
      if (dPlot < 31 && (plot.radioStation || 0) > 0) {
        const pl = this._worldToPlotLocal(plot, pGx, pGz);
        if (Math.abs(pl.x) <= 21.5 && Math.abs(pl.z) <= 21.5) {
          plotRadio = plot.radioStation;
        }
      }

      // 85m interior furniture LOD culling (60 FPS when driving down the street!)
      if (plot.interiorGroup) plot.interiorGroup.visible = dPlot < 85;

      // Smooth swinging door animation
      for (let d = 0; d < plot.doors.length; d++) {
        const dr = plot.doors[d];
        const target = dr.open ? 1 : 0;
        if (Math.abs(dr.openFrac - target) > 0.002) {
          dr.openFrac += (target - dr.openFrac) * Math.min(1, dt * 10);
          dr.pivot.rotation.y = dr.baseRotY + dr.openFrac * 1.62;
        }
      }

      // Party string light pulse
      if (plot.partyOn && plot.partyLightsGrp && dPlot < 140) {
        plot.partyLightsGrp.position.y = Math.sin(performance.now() * 0.006 + i) * 0.08;
      }

      // Move 1 shared interior bounce light to the lit room the player is inside!
      if (!litFound && dPlot < 15) {
        let bestLamp = null, bestLd = 9.5;
        for (const rk in plot.lampMeshes) {
          if (plot.lightsOn[rk] === false) continue;
          const arr = plot.lampMeshes[rk];
          for (let li = 0; li < arr.length; li++) {
            const lp = arr[li];
            const lw = this._plotLocalToWorld(plot, lp.x, lp.y, lp.z);
            const ld = Math.hypot(pGx - lw.x, pGz - lw.z);
            if (Math.abs(pGy - (this.baseH + lp.yFloor)) < 2.4 && ld < bestLd) {
              bestLd = ld;
              bestLamp = lw;
            }
          }
        }
        if (bestLamp) {
          litFound = true;
          litX = bestLamp.x - this.cfg.x;
          litY = bestLamp.y - this.baseH;
          litZ = bestLamp.z - this.cfg.z;
        }
      }
    }
    this.activePlotRadioStation = plotRadio;

    // Warm bounce light inside Kamenka Café (-76, +88), Solnechny 24/7 Mini-Mart (-114, +88), or Town Garage (+36, +88)!
    const lxP = pGx - this.cfg.x, lzP = pGz - this.cfg.z;
    if (!litFound) {
      if (Math.abs(lxP - (-76)) < 9.5 && Math.abs(lzP - 88) < 6.5) {
        litFound = true; litX = -76; litY = 2.8; litZ = 88;
      } else if (Math.abs(lxP - (-114)) < 9.5 && Math.abs(lzP - 88) < 6.5) {
        litFound = true; litX = -114; litY = 2.8; litZ = 88;
      } else if (Math.abs(lxP - 36) < 9.5 && Math.abs(lzP - 88) < 6.5) {
        litFound = true; litX = 36; litY = 3.4; litZ = 88;
      }
    }

    // Lively Cozy Night Lighting across Ostrov Solnechny:
    // Fixed streetlamp ground pools + soft volumetric cones + warm lit windows + 3 PointLights snapped to NEAREST real lamps (ZERO fake player-following halo!)
    const tod = (game && game.weather && typeof game.weather.timeOfDay === "number") ? game.weather.timeOfDay : 12;
    let nightAmt = 0;
    if (tod >= 17.2) nightAmt = Math.min(1, (tod - 17.2) / 1.1);
    else if (tod <= 6.8) nightAmt = Math.min(1, (6.8 - tod) / 1.1);
    const inTownBounds = lxP > -800 && lxP < 340 && Math.abs(lzP) < 230;
    const showNight = (nightAmt > 0.01 && inTownBounds);

    if (this.nightPoolsGrp) this.nightPoolsGrp.visible = showNight;
    if (this.nightConesGrp) this.nightConesGrp.visible = showNight;
    if (this.nightPoolMat) this.nightPoolMat.opacity = 0.62 * nightAmt;
    if (this.nightConeMat) this.nightConeMat.opacity = 0.14 * nightAmt;
    if (this.mats && this.mats.glass && this.mats.glass.emissive) {
      this.mats.glass.emissive.setRGB(0.38 * nightAmt, 0.25 * nightAmt, 0.09 * nightAmt);
    }

    // Reuse the single shared PointLight: indoor room bounce when indoors, or nearest real streetlamp at night when outdoors!
    if (litFound) {
      this.sharedRoomLight.position.set(litX, litY, litZ);
      this.sharedRoomLight.intensity = showNight ? 2.3 : 1.45;
    } else if (showNight && this.streetLampPos && this.streetLampPos.length) {
      let bestIdx = -1, bestD2 = 1e9;
      for (let i = 0; i < this.streetLampPos.length; i++) {
        const lp = this.streetLampPos[i];
        const dx = lp.x - lxP, dz = lp.z - lzP;
        const d2v = dx * dx + dz * dz;
        if (d2v < bestD2) { bestD2 = d2v; bestIdx = i; }
      }
      if (bestIdx >= 0) {
        const lp = this.streetLampPos[bestIdx];
        this.sharedRoomLight.position.set(lp.x, lp.y, lp.z);
        this.sharedRoomLight.intensity = 2.6 * nightAmt;
      } else {
        this.sharedRoomLight.intensity = 0;
      }
    } else {
      this.sharedRoomLight.intensity = 0;
    }

    // Swimmable Pool Refreshed Buff + Real-Time Water Splash & Rainbow Arch Mister FX!
    if (game && game.onFoot && game.playerFoot && !game.playerFoot.slideRide && !game.playerFoot.diveArc) {
      const pf = game.playerFoot;
      const inPool = Math.abs(pf.y - this.baseH) < 1.35 && this.isInAnyPool(pf.x, pf.z);
      this._poolSplashCd = Math.max(0, (this._poolSplashCd || 0) - dt);
      this._misterCd = Math.max(0, (this._misterCd || 0) - dt);
      if (inPool) {
        if (!this._wasInPool) {
          // Entry Splashdown Plume!
          if (game.particles && game.particles.spawnWaterSplash) {
            game.particles.spawnWaterSplash(pf.x, pf.y + 0.35, pf.z, 16);
          }
          if (game.audio && game.audio.playImpact) game.audio.playImpact(0.22);
        } else {
          const moved = Math.hypot(pf.x - (this._lastPoolPx || pf.x), pf.z - (this._lastPoolPz || pf.z));
          if (moved > 0.05 && this._poolSplashCd <= 0) {
            this._poolSplashCd = 0.16;
            if (game.particles && game.particles.spawnWaterSplash) {
              game.particles.spawnWaterSplash(pf.x, pf.y + 0.24, pf.z, 5);
            }
          }
        }
        this._lastPoolPx = pf.x;
        this._lastPoolPz = pf.z;
        game.homeBuffs = game.homeBuffs || {};
        if ((game.homeBuffs.poolRefreshed || 0) < 300) {
          game.homeBuffs.poolRefreshed = 480;
          game._shellShockTimer = 0;
          game.shellshockTimer = 0;
          if (game.ui) game.ui.toast("🏊 Pool Refresh! +14% Sprint Speed & Shellshock Cleared (8m)");
        }
      }
      this._wasInPool = inPool;

      // Rainbow Water Arch Misters spray cooling mist when you walk under them!
      if (this.misterArches && this._misterCd <= 0 && Math.abs(pf.y - this.baseH) < 1.5) {
        for (let ai = 0; ai < this.misterArches.length; ai++) {
          const a = this.misterArches[ai];
          if (Math.hypot(lxP - a.lx, lzP - a.lz) < 2.2) {
            this._misterCd = 0.22;
            if (game.particles && game.particles.spawnWaterSplash) {
              game.particles.spawnWaterSplash(pf.x, pf.y + 2.15, pf.z, 6);
            }
            break;
          }
        }
      }
    } else {
      this._wasInPool = false;
    }

    // ── CIVIL DEFENSE TORNADO SIREN (Auto-triggers whenever a tornado spawns within 1,250m of Ostrov Solnechny!) ──
    if (this._sirenTestTimer > 0) this._sirenTestTimer = Math.max(0, this._sirenTestTimer - dt);
    const tor = (game && game.hazards) ? game.hazards.tornado : null;
    const torNear = !!(tor && Math.hypot(tor.gx - this.cfg.x, tor.gz - this.cfg.z) < 1250);
    const sirenActive = torNear || (this._sirenTestTimer > 0);
    if (torNear && !this._wasTorSirenAlert) {
      this._wasTorSirenAlert = true;
      if (distDistrict < 1100 && game && game.ui && game.ui.toast) {
        game.ui.toast("🚨 TORNADO WARNING — OSTROV SOLNECHNY SIREN ACTIVE! SEEK SHELTER INDOORS!");
      }
    } else if (!torNear) {
      this._wasTorSirenAlert = false;
    }
    if (this.tornadoSirenHead) {
      if (sirenActive) {
        this.tornadoSirenHead.rotation.y += dt * 1.35;
        const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.011);
        if (this.tornadoSirenBeaconMat) {
          this.tornadoSirenBeaconMat.color.setRGB(0.45 + 0.55 * pulse, 0.04 + 0.08 * pulse, 0.04);
        }
        if (this.tornadoSirenLedMat) this.tornadoSirenLedMat.color.setHex(pulse > 0.45 ? 0xef4444 : 0x7f1d1d);
        if (this.tornadoSirenHalo) {
          this.tornadoSirenHalo.visible = true;
          this.tornadoSirenHalo.scale.setScalar(0.85 + 0.65 * pulse);
          if (this.tornadoSirenHaloMat) this.tornadoSirenHaloMat.opacity = 0.16 + 0.42 * pulse;
        }
      } else {
        if (this.tornadoSirenBeaconMat) this.tornadoSirenBeaconMat.color.setHex(0x450a0a);
        if (this.tornadoSirenLedMat) this.tornadoSirenLedMat.color.setHex(0x22c55e);
        if (this.tornadoSirenHalo) this.tornadoSirenHalo.visible = false;
      }
    }
    if (game && game.audio && game.audio.updateTornadoSiren && this.tornadoSirenPos) {
      if (sirenActive) {
        const dSiren = Math.hypot(pGx - this.tornadoSirenPos.x, pGz - this.tornadoSirenPos.z);
        // Loud, haunting reach across the entire island, lagoon, bridge & taiga (1,400m)
        const atten = dSiren < 1400 ? Math.pow(Math.max(0, 1.0 - dSiren / 1400), 0.92) : 0;
        game.audio.updateTornadoSiren(atten > 0.01, Math.max(0.28, atten), dt);
      } else {
        game.audio.updateTornadoSiren(false, 0, dt);
      }
    }

    // ── CHIEF INSPECTOR BORKA: LAGOON PEACEKEEPING CHECKPOINT & ANTI-ARMOR TOW ──
    if (this._borkaHappyBoost > 0) this._borkaHappyBoost = Math.max(0, this._borkaHappyBoost - dt);
    if (this._borkaGateWarnCd > 0) this._borkaGateWarnCd = Math.max(0, this._borkaGateWarnCd - dt);
    if (this._borkaGunCd > 0) this._borkaGunCd = Math.max(0, this._borkaGunCd - dt);
    if (this._borkaOffenseDecay > 0) {
      this._borkaOffenseDecay -= dt;
      if (this._borkaOffenseDecay <= 0) this._borkaOffenses = 0;
    }

    let armorAlert = false;
    if (game && !game.onFoot && !game.activePlane && !game.activeBoat && game.vehicle && game.vehicle.pos) {
      const v = game.vehicle;
      const vid = game.activeVehicleId || (v.spec && v.spec.id) || "";
      if (this.isMilitaryVehicle(vid, v.spec)) {
        const vlx = v.pos.x - this.cfg.x;
        const vlz = v.pos.z - this.cfg.z;
        // 1. At the West Bridge Security Gate (-236 .. -204): Slam barrier shut & push armor back!
        if (vlx >= -236 && vlx <= -204 && Math.abs(vlz) < 14) {
          armorAlert = true;
          this.gateOpen = false;
          if (vlx > -216) {
            v.pos.x = this.cfg.x - 216.2;
            if (v.vel && v.vel.x > -6) v.vel.x = -10.5;
          }
          if (this._borkaGateWarnCd <= 0) {
            this._borkaGateWarnCd = 3.2;
            if (game.audio && game.audio.playDogBark) game.audio.playDogBark(true);
            if (game.ui && game.ui.toast) {
              game.ui.toast("🐕🚔 INSPECTOR BORKA: NO BTRs / TANKS IN OSTROV SOLNECHNY! TURN AROUND, COMRADE!", true);
            }
          }
        }
        // 2. Sneaked/Spawned Inside the Island (-204 .. +330): 5-second Shiba Tactical Tow to Mainland Gate!
        else if (vlx > -204 && vlx < 330 && Math.abs(vlz) < 215) {
          armorAlert = true;
          if (!this._borkaTowTimer || this._borkaTowTimer <= 0) {
            this._borkaTowTimer = 5.0;
            this._borkaLastSec = 6;
          } else {
            this._borkaTowTimer -= dt;
          }
          const secLeft = Math.ceil(this._borkaTowTimer);
          if (secLeft < (this._borkaLastSec || 6) && secLeft > 0) {
            this._borkaLastSec = secLeft;
            if (secLeft === 5 || secLeft === 3 || secLeft === 1) {
              if (game.audio && game.audio.playDogBark) game.audio.playDogBark(true);
            }
            if (game.ui && game.ui.toast) {
              game.ui.toast(`🐕🚔 BORKA: MILITARY ARMOR DETECTED! Towing to Mainland Gate in ${secLeft}s...`, true);
            }
          }
          if (this._borkaTowTimer <= 0) {
            this._borkaTowTimer = 0;
            const fine = Math.min(game.money || 0, 5000);
            if (fine > 0) game.money -= fine;
            const drop = this.getMainlandGateDropPos();
            const dropY = (game.world && game.world.getTerrainInfo) ? game.world.getTerrainInfo(drop.x, drop.z, false).height : this.baseH;
            v.pos.set(drop.x, dropY + 0.8, drop.z);
            if (v.vel) v.vel.set(0, 0, 0);
            v.yaw = drop.yaw; v.angVel = 0;
            if (game.audio && game.audio.playDogBark) game.audio.playDogBark(true);
            if (game.ui && game.ui.toast) {
              game.ui.toast(`🐕🚔 SHIBA TACTICAL TOW! Armor relocated to Mainland Gate${fine > 0 ? ` (−₽${fine.toLocaleString()} Illegal Armor Parking)` : ""}!`, true);
            }
          }
        } else {
          this._borkaTowTimer = 0;
        }
      } else {
        this._borkaTowTimer = 0;
      }
    } else {
      this._borkaTowTimer = 0;
    }

    // Animate Inspector Borka (wagging tail, alert hop, flashing red checkpoint beacon!)
    if (this.borkaTailPivot) {
      const tNow = performance.now() * 0.001;
      const freq = armorAlert ? 22 : (this._borkaHappyBoost > 0 ? 18 : 6);
      const amp = armorAlert ? 0.55 : (this._borkaHappyBoost > 0 ? 0.65 : 0.24);
      this.borkaTailPivot.rotation.z = Math.sin(tNow * freq) * amp;
    }
    if (this.borkaGroup) {
      this.borkaGroup.position.y = armorAlert
        ? 0.12 + Math.abs(Math.sin(performance.now() * 0.014)) * 0.28
        : 0.12;
    }
    if (this.borkaScanBeaconMat) {
      if (armorAlert) {
        const fl = Math.sin(performance.now() * 0.018) > 0;
        this.borkaScanBeaconMat.color.setHex(fl ? 0xff1e27 : 0x7f1d1d);
      } else {
        this.borkaScanBeaconMat.color.setHex(0x22c55e);
      }
    }
  }

  // ==========================================================================
  // INSPECTOR BORKA PEACEKEEPING HELPERS (No Military Armor & Gunfire Fines!)
  // ==========================================================================
  isMilitaryVehicle(vid, spec) {
    if (spec && (spec.isTracked || spec.isSchreckensfurst || spec.isTonkMuseum || spec.isMilitary || spec.military || spec.hasTurret)) {
      return true;
    }
    const id = String(vid || (spec && spec.id) || "").toLowerCase();
    if (!id) return false;
    return /(btr|t72|t80|t90|bm21|shilka|pantsir|harimau|komodo_turret|humvee_turret|megacruiser_sam|p1000|ratte|pzkpfw|maus|tank|mlrs|bmp|bradley|abrams|leopard|kv2|katyusha)/.test(id);
  }

  isInsideResortZone(gx, gz) {
    const lx = gx - this.cfg.x;
    const lz = gz - this.cfg.z;
    return lx >= -218 && lx <= 330 && Math.abs(lz) <= 215;
  }

  getMainlandGateDropPos() {
    return { x: this.cfg.x - 368, z: this.cfg.z, yaw: -Math.PI * 0.5 };
  }

  reportGunfire(game, isHeavy = false) {
    if (!game) return;
    const px = (game.onFoot && game.playerFoot) ? game.playerFoot.x : ((game.vehicle && game.vehicle.pos) ? game.vehicle.pos.x : 0);
    const pz = (game.onFoot && game.playerFoot) ? game.playerFoot.z : ((game.vehicle && game.vehicle.pos) ? game.vehicle.pos.z : 0);
    if (!this.isInsideResortZone(px, pz)) return;
    if (this._borkaGunCd > 0) return;
    this._borkaGunCd = 2.4;
    this._borkaOffenseDecay = 180;
    this._borkaOffenses = (this._borkaOffenses || 0) + (isHeavy ? 2 : 1);

    if (game.audio && game.audio.playDogBark) game.audio.playDogBark(true);

    const n = this._borkaOffenses;
    const fines = [0, 2500, 5000, 12000, 20000];
    const wantFine = fines[Math.min(n, fines.length - 1)];
    const paid = Math.min(game.money || 0, wantFine);
    if (paid > 0) game.money -= paid;

    if (n >= 4) {
      this._borkaOffenses = 0;
      if (game.equippedWeaponId) game.equippedWeaponId = null;
      game.footFireHeld = false;
      if (game.onFoot && game.playerFoot) {
        const drop = this.getMainlandGateDropPos();
        game.playerFoot.x = drop.x;
        game.playerFoot.z = drop.z;
        game.playerFoot.y = (game.world && game.world.getTerrainInfo) ? game.world.getTerrainInfo(drop.x, drop.z, false).height : this.baseH;
        game.playerFoot.vx = 0; game.playerFoot.vy = 0; game.playerFoot.vz = 0;
      }
      if (game.ui && game.ui.toast) {
        game.ui.toast(`🐕🚔 ESCORTED OUT BY INSPECTOR BORKA! (−₽${paid.toLocaleString()}) Weapon holstered — come back when you're chill!`, true);
      }
    } else if (n === 3) {
      if (game.ui && game.ui.toast) {
        game.ui.toast(`🐕🚔 INSPECTOR BORKA: −₽${paid.toLocaleString()} FINE (FINAL WARNING!) One more shot and you're escorted off Ostrov Solnechny!`, true);
      }
    } else if (n === 2) {
      if (game.ui && game.ui.toast) {
        game.ui.toast(`🐕🚔 INSPECTOR BORKA: −₽${paid.toLocaleString()} FINE (2nd Offense) — Put the weapon away, comrade!`, true);
      }
    } else {
      if (game.ui && game.ui.toast) {
        game.ui.toast(`🐕🚔 INSPECTOR BORKA: −₽${paid.toLocaleString()} FINE — Disturbing the Lagoon Peace! (Give Borka a treat at the gate to clear warnings)`, true);
      }
    }
  }
};
