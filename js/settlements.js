// ============================================================================
// js/settlements.js (v10) — Lively, Thematic Settlements for All 10 Towns!
// Each settlement has custom architecture, welcome signage, night lights,
// glowing windows, animated radar/turbines/beacons & biome-authentic props!
// ============================================================================
window.KK = window.KK || {};

KK.SettlementBuilder = {
  _fitText(ctx, text, cx, cy, maxW, startPx, family = "monospace") {
    let sz = startPx;
    ctx.font = `900 ${sz}px ${family}`;
    while (sz > 12 && ctx.measureText(text).width > maxW) {
      sz -= 2;
      ctx.font = `900 ${sz}px ${family}`;
    }
    ctx.fillText(text, cx, cy, maxW);
  },

  createTownSignTexture(title, subtitle, accentColor = "#ffd166") {
    const cv = document.createElement("canvas");
    cv.width = 1024; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#161d26";
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, 1004, 236);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = accentColor;
    this._fitText(ctx, String(title || "").toUpperCase(), 512, 92, 940, 62, "sans-serif");
    ctx.fillStyle = "#dce6f2";
    this._fitText(ctx, String(subtitle || ""), 512, 182, 940, 34, "monospace");
    return new THREE.CanvasTexture(cv);
  },

  createBridgeSignTexture(name, typeLabel, maxTons, conditionLabel, accentColor) {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 224;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#f2c12e";
    ctx.fillRect(0, 0, 512, 224);
    ctx.strokeStyle = "#15181c";
    ctx.lineWidth = 12;
    ctx.strokeRect(8, 8, 496, 208);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#15181c";
    this._fitText(ctx, String(typeLabel || "").toUpperCase(), 256, 46, 460, 28, "monospace");
    ctx.fillStyle = accentColor || "#b81d24";
    this._fitText(ctx, `MAX ${maxTons} TON`, 256, 114, 460, 58, "monospace");
    ctx.fillStyle = "#15181c";
    this._fitText(ctx, `STATE: ${conditionLabel}`, 256, 178, 460, 28, "monospace");
    return new THREE.CanvasTexture(cv);
  },

  // v22 PROCEDURAL ARCHITECTURAL TEXTURE GENERATOR (Cached 256x256 CanvasTextures — crisp detail, 0 external assets!)
  _makeArchTex(kind, baseHex, altHex, lineHex, repX = 2, repY = 2) {
    this._texCache = this._texCache || {};
    const key = `${kind}|${baseHex}|${altHex}|${lineHex}|${repX}|${repY}`;
    if (this._texCache[key]) return this._texCache[key];
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 256, 256);

    if (kind === "concrete_panel") {
      // Weathered Soviet precast concrete slabs with panel seams & grime streaks
      ctx.strokeStyle = lineHex; ctx.lineWidth = 4;
      for (let y = 0; y < 256; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
      for (let x = 0; x < 256; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
      for (let i = 0; i < 45; i++) {
        ctx.fillStyle = (i % 2 === 0) ? altHex : "rgba(0,0,0,0.08)";
        ctx.fillRect((i * 53) % 240, (i * 37) % 240, 14 + (i % 18), 8 + (i % 22));
      }
    } else if (kind === "brick") {
      const rh = 24, bw = 48;
      for (let row = 0; row < 12; row++) {
        const off = (row % 2) * (bw * 0.5);
        for (let col = -1; col < 7; col++) {
          ctx.fillStyle = ((row + col) % 3 === 0) ? altHex : baseHex;
          ctx.fillRect(col * bw + off + 2, row * rh + 2, bw - 4, rh - 4);
        }
      }
      ctx.strokeStyle = lineHex; ctx.lineWidth = 3;
      for (let row = 0; row <= 12; row++) { ctx.beginPath(); ctx.moveTo(0, row * rh); ctx.lineTo(256, row * rh); ctx.stroke(); }
    } else if (kind === "wood_planks" || kind === "bamboo") {
      const hStep = (kind === "bamboo") ? 18 : 28;
      for (let y = 0; y < 256; y += hStep) {
        ctx.fillStyle = ((y / hStep) % 2 === 0) ? baseHex : altHex;
        ctx.fillRect(0, y, 256, hStep - 2);
        ctx.fillStyle = lineHex;
        ctx.fillRect(0, y + hStep - 2, 256, 2);
        if (kind === "bamboo") {
          for (let x = 32; x < 256; x += 64) {
            ctx.fillRect(x + ((y * 7) % 24), y, 3, hStep);
          }
        }
      }
    } else if (kind === "corrugated") {
      for (let x = 0; x < 256; x += 16) {
        ctx.fillStyle = baseHex; ctx.fillRect(x, 0, 8, 256);
        ctx.fillStyle = altHex;  ctx.fillRect(x + 8, 0, 8, 256);
        ctx.fillStyle = lineHex; ctx.fillRect(x + 7, 0, 2, 256);
      }
    } else if (kind === "terracotta_tile") {
      for (let y = 0; y < 256; y += 24) {
        for (let x = 0; x < 256; x += 32) {
          ctx.fillStyle = ((x + y) % 64 === 0) ? altHex : baseHex;
          ctx.fillRect(x + 1, y + 1, 30, 22);
          ctx.fillStyle = lineHex;
          ctx.fillRect(x, y + 22, 32, 2);
        }
      }
    } else if (kind === "adobe") {
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = (i % 2 === 0) ? altHex : "rgba(90,45,20,0.08)";
        ctx.beginPath();
        ctx.arc((i * 47) % 256, (i * 83) % 256, 12 + (i % 20), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = lineHex;
      ctx.fillRect(0, 214, 256, 42);
    } else if (kind === "titanium_lux") {
      for (let y = 0; y < 256; y += 64) {
        ctx.fillStyle = (y % 128 === 0) ? baseHex : altHex;
        ctx.fillRect(0, y, 256, 62);
        ctx.fillStyle = lineHex;
        ctx.fillRect(0, y + 61, 256, 3);
      }
      for (let x = 0; x < 256; x += 64) {
        ctx.fillStyle = lineHex; ctx.fillRect(x, 0, 2, 256);
      }
    } else if (kind === "hazard_concrete") {
      ctx.strokeStyle = lineHex; ctx.lineWidth = 4;
      for (let y = 0; y < 210; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
      // Bottom yellow-black radiation hazard chevron stripe
      ctx.fillStyle = "#eab308"; ctx.fillRect(0, 216, 256, 40);
      ctx.fillStyle = "#111317";
      for (let x = -40; x < 300; x += 36) {
        ctx.beginPath(); ctx.moveTo(x, 216); ctx.lineTo(x + 18, 216); ctx.lineTo(x + 36, 256); ctx.lineTo(x + 18, 256); ctx.closePath(); ctx.fill();
      }
    }

    const tx = new THREE.CanvasTexture(cv);
    tx.wrapS = THREE.RepeatWrapping; tx.wrapT = THREE.RepeatWrapping;
    tx.repeat.set(repX, repY);
    this._texCache[key] = tx;
    return tx;
  },

  _makeSignMat(bgHex, borderHex, title, sub, titleHex = "#ffd166", subHex = "#e2e8f0") {
    this._signCache = this._signCache || {};
    const key = `${bgHex}|${borderHex}|${title}|${sub}|${titleHex}`;
    if (this._signCache[key]) return this._signCache[key];
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 64;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = borderHex; ctx.lineWidth = 4; ctx.strokeRect(3, 3, 250, 58);
    ctx.fillStyle = titleHex; ctx.font = "bold 20px monospace"; ctx.textAlign = "center";
    ctx.fillText(title, 128, 30);
    ctx.fillStyle = subHex; ctx.font = "bold 12px monospace";
    ctx.fillText(sub, 128, 51);
    const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) });
    this._signCache[key] = mat;
    return mat;
  },

  // 7 CULTURALLY DISTINCT REGIONAL ARCHITECTURAL THEMES (Shared materials + signage per island/biome!)
  getCultureTheme(town) {
    this._cultureThemes = this._cultureThemes || {};
    const b = (town && town.biome) || "rust_basin";
    const key = (b === "tropical") ? "tropical"
      : (b === "savanna") ? "savanna"
      : (b === "arctic") ? "arctic"
      : (b === "radioactive") ? "radioactive"
      : (b === "desert") ? "desert"
      : (b === "taiga" || b === "mountains") ? "taiga"
      : "soviet";
    if (this._cultureThemes[key]) return this._cultureThemes[key];

    let cfg;
    if (key === "tropical") {
      cfg = {
        key,
        wallMat:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("bamboo", "#c49a6c", "#b08454", "#6e4e2e", 3, 2), roughness: 0.86 }),
        roofMat:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("terracotta_tile", "#b84a2c", "#9e3b20", "#5e2212", 4, 3), roughness: 0.78 }),
        armWall:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("wood_planks", "#6b442a", "#58351e", "#2d1a0e", 3, 2), roughness: 0.88 }),
        motelWall:new THREE.MeshStandardMaterial({ map: this._makeArchTex("adobe", "#f0e2c6", "#e3cfa8", "#14919b", 3, 1), roughness: 0.84 }),
        trimMat:  new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.55 }),
        canopyMat:new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.55 }),
        canStripe:new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 }),
        lampCol:  0xffdf91,
        garSign:  this._makeSignMat("#0f2e2b", "#2dd4bf", "BENGKEL TROPIKA", "DRIVE IN • REPAIR & TUNE [F]", "#5eead4", "#fef3c7"),
        whSign:   this._makeSignMat("#1b2a18", "#34d399", "GUDANG REMPAH", "ISLAND FREIGHT & CARGO [F]", "#6ee7b7", "#fef3c7"),
        armSign:  this._makeSignMat("#2a1610", "#f97316", "ARMORY NUSANTARA", "WALK IN • FIREARMS [F]", "#fdba74", "#fef3c7"),
        motelSign:this._makeSignMat("#102a2e", "#2dd4bf", "LOSMEN TROPIKA", "3 ROOMS • $70/NIGHT [F]", "#5eead4", "#fde68a"),
        martSign: this._makeSignMat("#0f2e2b", "#f59e0b", "SPBU TROPIKA 24/7", "FUEL • KOPITIAM • OIL [F]", "#fde68a", "#5eead4"),
        mechCol: 0x0f766e, dispCol: 0x15803d, smithCol: 0x9a3412, clerkCol: 0x0e7490, azsCol: 0xd97706
      };
    } else if (key === "savanna") {
      cfg = {
        key,
        wallMat:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("titanium_lux", "#e5dcc5", "#d9ccb0", "#b89642", 3, 2), roughness: 0.36, metalness: 0.25 }),
        roofMat:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("titanium_lux", "#c5d1db", "#aebcc8", "#00b4d8", 3, 2), roughness: 0.28, metalness: 0.55 }),
        armWall:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("titanium_lux", "#242c38", "#1a202a", "#00e5ff", 3, 2), roughness: 0.35, metalness: 0.5 }),
        motelWall:new THREE.MeshStandardMaterial({ map: this._makeArchTex("titanium_lux", "#f2e8d5", "#e6d7ba", "#d4af37", 4, 2), roughness: 0.38, metalness: 0.2 }),
        trimMat:  new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.65 }),
        canopyMat:new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.45 }),
        canStripe:new THREE.MeshBasicMaterial({ color: 0x00f0ff }),
        lampCol:  0xd9f9ff,
        garSign:  this._makeSignMat("#0a1628", "#00f0ff", "ZOLOTOY MOTORS", "LUXURY SERVICE BAY [F]", "#00f0ff", "#fde68a"),
        whSign:   this._makeSignMat("#0b1824", "#38bdf8", "DIRECTIVE LOGISTICS", "HYPER-FREIGHT HUB [F]", "#7dd3fc", "#fde68a"),
        armSign:  this._makeSignMat("#141926", "#f59e0b", "DIRECTIVE ARMORY", "TACTICAL GEAR & ARMS [F]", "#fbbf24", "#e2e8f0"),
        motelSign:this._makeSignMat("#141224", "#d4af37", "OASIS GRAND INN", "LUXURY SUITES • $70 [F]", "#fde68a", "#67e8f9"),
        martSign: this._makeSignMat("#0a1628", "#00f0ff", "ZOLOTOY HYPER-FUEL", "OCTANE 100 • CAFE [F]", "#67e8f9", "#fde68a"),
        mechCol: 0x0284c7, dispCol: 0x0369a1, smithCol: 0x1e293b, clerkCol: 0xb45309, azsCol: 0x0284c7
      };
    } else if (key === "arctic") {
      cfg = {
        key,
        wallMat:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("corrugated", "#64829c", "#526e87", "#364b5e", 4, 2), roughness: 0.55, metalness: 0.45 }),
        roofMat:  new THREE.MeshStandardMaterial({ color: 0xe6f0f7, roughness: 0.72 }),
        armWall:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("corrugated", "#3c4b59", "#2e3b47", "#1e2730", 4, 2), roughness: 0.58, metalness: 0.5 }),
        motelWall:new THREE.MeshStandardMaterial({ map: this._makeArchTex("corrugated", "#d95d2b", "#bf4b1e", "#7a2c0f", 4, 2), roughness: 0.60, metalness: 0.35 }),
        trimMat:  new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }),
        canopyMat:new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.55 }),
        canStripe:new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }),
        lampCol:  0xffedd5,
        garSign:  this._makeSignMat("#0f1e2e", "#f97316", "POLAR SERVICE BAY", "HEATED ARCTIC GARAGE [F]", "#fdba74", "#bae6fd"),
        whSign:   this._makeSignMat("#0f1e2e", "#38bdf8", "SYNDICATE DEPOT", "ARCTIC SUPPLY CACHE [F]", "#7dd3fc", "#f1f5f9"),
        armSign:  this._makeSignMat("#1c1518", "#ef4444", "POLIGON-9 ARMORY", "HEAVY ORDNANCE [F]", "#fca5a5", "#bae6fd"),
        motelSign:this._makeSignMat("#172030", "#f97316", "POLAR BUNKHOUSE", "HEATED ROOMS • $70 [F]", "#fdba74", "#7dd3fc"),
        martSign: this._makeSignMat("#0f1e2e", "#f97316", "ARCTIC DIESEL 24/7", "WINTER FUEL • TEA [F]", "#fdba74", "#bae6fd"),
        mechCol: 0xea580c, dispCol: 0x0369a1, smithCol: 0x334155, clerkCol: 0xc2410c, azsCol: 0xea580c
      };
    } else if (key === "radioactive") {
      cfg = {
        key,
        wallMat:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("hazard_concrete", "#5c6258", "#4a5046", "#2f342d", 3, 1), roughness: 0.92 }),
        roofMat:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("corrugated", "#5a3d2b", "#452d1f", "#291a12", 4, 2), roughness: 0.85, metalness: 0.38 }),
        armWall:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("hazard_concrete", "#484d42", "#383d33", "#232620", 2, 1), roughness: 0.92 }),
        motelWall:new THREE.MeshStandardMaterial({ map: this._makeArchTex("concrete_panel", "#6b7064", "#555a4f", "#32362e", 3, 2), roughness: 0.90 }),
        trimMat:  new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.55 }),
        canopyMat:new THREE.MeshStandardMaterial({ color: 0x4b5244, roughness: 0.82 }),
        canStripe:new THREE.MeshBasicMaterial({ color: 0xbef264 }),
        lampCol:  0xd9f99d,
        garSign:  this._makeSignMat("#141a10", "#a3e635", "DECON SERVICE BAY", "RAD-SHIELDED GARAGE [F]", "#bef264", "#fef08a"),
        whSign:   this._makeSignMat("#141a10", "#eab308", "SITE-140 VAULT", "ISOTOPE FREIGHT [F]", "#fde047", "#d9f99d"),
        armSign:  this._makeSignMat("#1c1410", "#f97316", "STALKER ARMORY", "ZONE BARTER & GUNS [F]", "#fdba74", "#bef264"),
        motelSign:this._makeSignMat("#121912", "#a3e635", "BUNKER REST HOUSE", "LEAD-LINED • $70 [F]", "#bef264", "#fde047"),
        martSign: this._makeSignMat("#141a10", "#eab308", "ZONE FUEL DEPOT", "CLEAN DIESEL • RAD-X [F]", "#fde047", "#bef264"),
        mechCol: 0x4d7c0f, dispCol: 0x3f6212, smithCol: 0x713f12, clerkCol: 0x365314, azsCol: 0x854d0e
      };
    } else if (key === "desert") {
      cfg = {
        key,
        wallMat:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("adobe", "#d49a6a", "#c28452", "#8f542e", 3, 2), roughness: 0.90 }),
        roofMat:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("terracotta_tile", "#9e4a2b", "#873c20", "#522211", 3, 2), roughness: 0.82 }),
        armWall:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("adobe", "#b56942", "#9e5632", "#6b361c", 3, 2), roughness: 0.90 }),
        motelWall:new THREE.MeshStandardMaterial({ map: this._makeArchTex("adobe", "#e6be94", "#d6aa7e", "#a86438", 4, 2), roughness: 0.88 }),
        trimMat:  new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.72 }),
        canopyMat:new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 }),
        canStripe:new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 }),
        lampCol:  0xffd89b,
        garSign:  this._makeSignMat("#29150b", "#f59e0b", "OASIS MOTOR WORKS", "DESERT REPAIR BAY [F]", "#fde68a", "#fed7aa"),
        whSign:   this._makeSignMat("#24180c", "#fbbf24", "CARAVAN FREIGHT", "DUNE CARGO DEPOT [F]", "#fde68a", "#e2e8f0"),
        armSign:  this._makeSignMat("#29100b", "#ef4444", "FRONTIER GUNSMITH", "DESERT ARMORY [F]", "#fca5a5", "#fde68a"),
        motelSign:this._makeSignMat("#26140c", "#f59e0b", "CARAVANSERAI INN", "SHADED ROOMS • $70 [F]", "#fde68a", "#fca5a5"),
        martSign: this._makeSignMat("#29150b", "#f59e0b", "RED SANDS FUEL", "GAS • WATER • ICE [F]", "#fde68a", "#7dd3fc"),
        mechCol: 0xb45309, dispCol: 0x9a3412, smithCol: 0x7c2d12, clerkCol: 0xa16207, azsCol: 0xd97706
      };
    } else if (key === "taiga") {
      cfg = {
        key,
        wallMat:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("wood_planks", "#7a5230", "#684426", "#3d2614", 3, 2), roughness: 0.92 }),
        roofMat:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("corrugated", "#2f4f3e", "#243d30", "#16261d", 4, 2), roughness: 0.72, metalness: 0.3 }),
        armWall:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("wood_planks", "#5c3d24", "#4a301b", "#29190d", 3, 2), roughness: 0.92 }),
        motelWall:new THREE.MeshStandardMaterial({ map: this._makeArchTex("wood_planks", "#8c613b", "#78502e", "#452c17", 4, 2), roughness: 0.90 }),
        trimMat:  new THREE.MeshStandardMaterial({ color: 0x2f6b47, roughness: 0.7 }),
        canopyMat:new THREE.MeshStandardMaterial({ color: 0x26593a, roughness: 0.68 }),
        canStripe:new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.55 }),
        lampCol:  0xffe4a1,
        garSign:  this._makeSignMat("#142419", "#eab308", "TAIGA TIMBER BAY", "OFF-ROAD GARAGE [F]", "#fde047", "#d1fae5"),
        whSign:   this._makeSignMat("#142419", "#34d399", "FORESTRY FREIGHT", "TIMBER & CARGO [F]", "#6ee7b7", "#fef3c7"),
        armSign:  this._makeSignMat("#24130f", "#f97316", "HUNTER'S ARMORY", "RIFLES & AMMO [F]", "#fdba74", "#fef3c7"),
        motelSign:this._makeSignMat("#1b1610", "#f59e0b", "TAIGA LODGE MOTEL", "WARM CABINS • $70 [F]", "#fde68a", "#d1fae5"),
        martSign: this._makeSignMat("#142419", "#eab308", "SIBERIAN AZS FUEL", "DIESEL • HOT TEA [F]", "#fde047", "#6ee7b7"),
        mechCol: 0x166534, dispCol: 0x14532d, smithCol: 0x7c2d12, clerkCol: 0x854d0e, azsCol: 0x15803d
      };
    } else {
      cfg = {
        key: "soviet",
        wallMat:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("concrete_panel", "#8a8f8c", "#787d7a", "#4d524f", 3, 2), roughness: 0.90 }),
        roofMat:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("corrugated", "#545b63", "#444a52", "#2b3036", 4, 2), roughness: 0.72, metalness: 0.35 }),
        armWall:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("brick", "#8a4636", "#75382a", "#4f2a20", 3, 2), roughness: 0.90 }),
        motelWall:new THREE.MeshStandardMaterial({ map: this._makeArchTex("concrete_panel", "#cfc4b0", "#bfb39d", "#7a7060", 4, 2), roughness: 0.88 }),
        trimMat:  new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.62 }),
        canopyMat:new THREE.MeshStandardMaterial({ color: 0xdba018, roughness: 0.55 }),
        canStripe:new THREE.MeshStandardMaterial({ color: 0xb52b2b, roughness: 0.58 }),
        lampCol:  0xfff8dc,
        garSign:  this._makeSignMat("#161a20", "#f59e0b", "OBLAST GARAGE", "DRIVE IN • REPAIR [F]", "#ffd166", "#cbd5e1"),
        whSign:   this._makeSignMat("#11221b", "#2de08b", "OBLAST WAREHOUSE", "CONTRACTS & FREIGHT [F]", "#6ee7b7", "#e2e8f0"),
        armSign:  this._makeSignMat("#1c1110", "#f97316", "GUN SHOP & ARMORY", "WALK IN • FIREARMS [F]", "#ffd166", "#fca5a5"),
        motelSign:this._makeSignMat("#161124", "#f43f5e", "GOSTINITSA MOTEL", "3 ROOMS • $70/NIGHT [F]", "#fda4af", "#67e8f9"),
        martSign: this._makeSignMat("#16213e", "#f59e0b", "AZS MINI-MART", "FUEL • COFFEE • OIL [F]", "#ffd166", "#38bdf8"),
        mechCol: 0x1f4e78, dispCol: 0x15803d, smithCol: 0x991b1b, clerkCol: 0x7c2d12, azsCol: 0xd97706
      };
    }
    this._cultureThemes[key] = cfg;
    return cfg;
  },

  initMaterials() {
    if (this.mats) return this.mats;
    this.mats = {
      concrete:   new THREE.MeshStandardMaterial({ map: this._makeArchTex("concrete_panel", "#7f8482", "#6e7371", "#484d4b", 2, 2), roughness: 0.92 }),
      concreteLt: new THREE.MeshStandardMaterial({ map: this._makeArchTex("concrete_panel", "#a6aba8", "#949996", "#646966", 3, 2), roughness: 0.88 }),
      brick:      new THREE.MeshStandardMaterial({ map: this._makeArchTex("brick", "#8a4836", "#763b2b", "#4e281e", 2, 2), roughness: 0.90 }),
      sandstone:  new THREE.MeshStandardMaterial({ map: this._makeArchTex("adobe", "#cfa670", "#be945e", "#8f693e", 2, 2), roughness: 0.88 }),
      woodLog:    new THREE.MeshStandardMaterial({ map: this._makeArchTex("wood_planks", "#6e4a2d", "#5e3d24", "#362212", 2, 2), roughness: 0.94 }),
      woodDark:   new THREE.MeshStandardMaterial({ color: 0x452d1a, roughness: 0.95 }),
      rust:       new THREE.MeshStandardMaterial({ map: this._makeArchTex("corrugated", "#6e402c", "#593221", "#381e13", 3, 2), roughness: 0.82, metalness: 0.35 }),
      steel:      new THREE.MeshStandardMaterial({ color: 0x444c54, roughness: 0.62, metalness: 0.55 }),
      whiteDome:  new THREE.MeshStandardMaterial({ color: 0xeaf0f5, roughness: 0.45 }),
      yellowInd:  new THREE.MeshStandardMaterial({ color: 0xdba018, roughness: 0.52, metalness: 0.25 }),
      redMetal:   new THREE.MeshStandardMaterial({ color: 0xb52b2b, roughness: 0.58 }),
      blueMetal:  new THREE.MeshStandardMaterial({ color: 0x2b5e8a, roughness: 0.58 }),
      greenMetal: new THREE.MeshStandardMaterial({ color: 0x356b46, roughness: 0.62 }),
      fabric:     new THREE.MeshStandardMaterial({ color: 0xd9532f, roughness: 0.92 }),
      fabricAlt:  new THREE.MeshStandardMaterial({ color: 0x2a8c82, roughness: 0.92 }),
      palmLeaf:   new THREE.MeshStandardMaterial({ color: 0x2d6b35, roughness: 0.85 }),
      oasisWater: new THREE.MeshStandardMaterial({ color: 0x1eb8b8, roughness: 0.18, metalness: 0.2, transparent: true, opacity: 0.82 }),
      obsidian:   new THREE.MeshStandardMaterial({ color: 0x26242b, roughness: 0.88 }),
      lavaPipe:   new THREE.MeshBasicMaterial({ color: 0xff5a14 }),
      // Shared night-lit glowing window & lamp materials (updated live at dusk/night!)
      windowGlow: new THREE.MeshStandardMaterial({ color: 0x32404e, emissive: 0xffb84d, emissiveIntensity: 0.15, roughness: 0.3 }),
      lampBulb:   new THREE.MeshBasicMaterial({ color: 0xffe4a1 }),
      blinkRed:   new THREE.MeshBasicMaterial({ color: 0xff2222 }),
      fireGlow:   new THREE.MeshBasicMaterial({ color: 0xff7b1c }),
      helipad:    new THREE.MeshStandardMaterial({ color: 0xd96b18, roughness: 0.72 }),
      lampPool:   (() => {
        const cv = document.createElement("canvas");
        cv.width = 64; cv.height = 64;
        const c = cv.getContext("2d");
        const g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
        g.addColorStop(0.0, "rgba(255, 224, 150, 0.95)");
        g.addColorStop(0.42, "rgba(255, 190, 95, 0.42)");
        g.addColorStop(1.0, "rgba(255, 160, 60, 0.0)");
        c.fillStyle = g; c.fillRect(0, 0, 64, 64);
        return new THREE.MeshBasicMaterial({
          map: new THREE.CanvasTexture(cv),
          transparent: true, opacity: 0.0,
          blending: THREE.AdditiveBlending,
          depthWrite: false, side: THREE.DoubleSide
        });
      })(),
      lampCone:   new THREE.MeshBasicMaterial({
        color: 0xffd584, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      })
    };
    this._lampPoolGeo = new THREE.PlaneGeometry(11.5, 11.5);
    this._lampPoolGeo.rotateX(-Math.PI * 0.5);
    this._lampConeGeo = new THREE.ConeGeometry(3.6, 5.8, 8, 1, true);
    return this.mats;
  },

  _addStreetLamp(grp, x, z, mats, nightLights) {
    const lGrp = new THREE.Group();
    lGrp.position.set(x, 0, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 6.2, 6), mats.steel);
    pole.position.set(0, 3.1, 0);
    lGrp.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.10, 0.10), mats.steel);
    arm.position.set(0.45, 6.1, 0);
    lGrp.add(arm);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.24), mats.lampBulb);
    bulb.position.set(0.90, 5.96, 0);
    lGrp.add(bulb);
    // Zero-PointLight warm ground light pool & soft downward light cone (lit automatically at night!)
    if (mats.lampPool && this._lampPoolGeo) {
      const pool = new THREE.Mesh(this._lampPoolGeo, mats.lampPool);
      pool.position.set(0.90, 0.12, 0);
      lGrp.add(pool);
      if (nightLights) nightLights.push(pool);
    }
    if (mats.lampCone && this._lampConeGeo) {
      const cone = new THREE.Mesh(this._lampConeGeo, mats.lampCone);
      cone.position.set(0.90, 3.05, 0);
      lGrp.add(cone);
      if (nightLights) nightLights.push(cone);
    }
    grp.add(lGrp);
    if (nightLights) nightLights.push(bulb);
  },

  _addWelcomeSign(grp, town, x, z, rotY, subtitle, accent) {
    const mats = this.initMaterials();
    const sGrp = new THREE.Group();
    sGrp.position.set(x, 0, z);
    sGrp.rotation.y = rotY;
    for (const px of [-3.6, 3.6]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.8, 6), mats.steel);
      post.position.set(px, 2.4, 0);
      sGrp.add(post);
    }
    const boardMat = new THREE.MeshBasicMaterial({ map: this.createTownSignTexture(town.name, subtitle, accent) });
    const board = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.9, 0.22), [
      mats.steel, mats.steel, mats.steel, mats.steel, boardMat, boardMat
    ]);
    board.position.set(0, 4.1, 0);
    sGrp.add(board);
    grp.add(sGrp);
  },

  // v22 REVAMPED DETAILED LOG CABIN (Stone foundation, window frames/sills, front porch + steps + awning, chimney cap & firewood!)
  _addLogCabin(grp, x, z, rotY, w, h, d, mats) {
    const c = new THREE.Group();
    c.position.set(x, 0, z); c.rotation.y = rotY;
    // Stone foundation plinth
    const found = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.45, d + 0.35), mats.concrete);
    found.position.y = 0.22; c.add(found);
    // Main timber body
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.woodLog);
    base.position.y = 0.42 + h * 0.5; base.castShadow = true; c.add(base);
    // Horizontal corner log trim strips & roof fascia
    const eave = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.22, d + 0.7), mats.woodDark);
    eave.position.y = 0.42 + h; c.add(eave);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.80, 2.35, 4), mats.woodDark);
    roof.rotation.y = Math.PI / 4; roof.position.y = 0.42 + h + 1.15; c.add(roof);
    // Brick chimney with capstone
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.5, 0.68), mats.brick);
    chim.position.set(w * 0.28, 0.42 + h + 1.25, d * 0.15); c.add(chim);
    const chimCap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.84), mats.concrete);
    chimCap.position.set(w * 0.28, 0.42 + h + 2.52, d * 0.15); c.add(chimCap);
    // Front wooden doorway + covered porch steps & awning
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.15, 0.14), mats.woodDark);
    door.position.set(0, 0.42 + 1.08, d * 0.5 + 0.04); c.add(door);
    const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 1.35), mats.woodDark);
    porchDeck.position.set(0, 0.18, d * 0.5 + 0.68); c.add(porchDeck);
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.5), mats.rust);
    porchRoof.position.set(0, 0.42 + 2.38, d * 0.5 + 0.72); porchRoof.rotation.x = 0.16; c.add(porchRoof);
    for (const px of [-1.15, 1.15]) {
      const pPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.1, 6), mats.woodDark);
      pPost.position.set(px, 0.42 + 1.25, d * 0.5 + 1.28); c.add(pPost);
    }
    // Framed warm glowing windows with wooden sills & shutters on front & back
    for (const wzSign of [1, -1]) {
      for (const wx of [-w * 0.30, w * 0.30]) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.12, 0.10), mats.woodDark);
        frame.position.set(wx, 0.42 + h * 0.56, wzSign * (d * 0.5 + 0.02)); c.add(frame);
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.88, 0.14), mats.windowGlow);
        win.position.set(wx, 0.42 + h * 0.56, wzSign * (d * 0.5 + 0.03)); c.add(win);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.10, 0.22), mats.concrete);
        sill.position.set(wx, 0.42 + h * 0.56 - 0.56, wzSign * (d * 0.5 + 0.08)); c.add(sill);
      }
    }
    grp.add(c);
  },

  _addCampfire(grp, x, z, mats, animList) {
    const cf = new THREE.Group();
    cf.position.set(x, 0, z);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.95, 8), mats.rust);
    barrel.position.set(0, 0.48, 0); cf.add(barrel);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.95, 6), mats.fireGlow);
    flame.position.set(0, 1.25, 0); cf.add(flame);
    grp.add(cf);
    animList.push({ type: "flame", mesh: flame, baseY: 1.25 });
  },

  // Decorates each town's Group (local coords centered on town.x, town.y, town.z)
  // Leaves central yard (0,0), Garage (+24,-5.5) and Dock (-22,-3.5) completely unobstructed!
  // Stage 1: Shift any hardcoded town building/prop out of incoming highway corridors
  _clearRoadPos(town, lx, lz, pad = 10, world = null) {
    if (!world || !world.getNearestRoad) return [lx, lz];
    let cx = lx, cz = lz;
    for (let iter = 0; iter < 3; iter++) {
      const wx = town.x + cx, wz = town.z + cz;
      const r = world.getNearestRoad(wx, wz);
      if (!r || !r.seg) break;
      const minClear = (r.seg.width || 7.4) * 0.5 + pad;
      if (r.dist >= minClear) break;
      let nx = wx - r.cx, nz = wz - r.cz;
      let nl = Math.hypot(nx, nz);
      if (nl < 0.01) {
        const sx = r.seg.x1 - r.seg.x0, sz = r.seg.z1 - r.seg.z0;
        const sl = Math.hypot(sx, sz) || 1;
        nx = -sz / sl; nz = sx / sl;
      } else {
        nx /= nl; nz /= nl;
      }
      const push = (minClear - r.dist) + 2.5;
      cx += nx * push;
      cz += nz * push;
      // Keep shifted structure cleanly inside the 105m flat town plateau
      const rad = Math.hypot(cx, cz);
      if (rad > 92) { cx = (cx / rad) * 92; cz = (cz / rad) * 92; }
    }
    return [cx, cz];
  },

  decorateTown(town, grp, animList, nightLights, world = null) {
    const mats = this.initMaterials();

    // v18.5 Zolotoy Metropolis handles its own dense skyline & outskirts — place ONLY its modern outskirts fuel station!
    if (town.isMetro) {
      const metroEdge = (KK.ZOLOTOY_CITY ? (KK.ZOLOTOY_CITY.halfSpan + 115) : 955);
      const azs = new THREE.Group();
      azs.position.set(metroEdge, 0, -28);
      const canRoof = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.55, 8.2), mats.whiteDome);
      canRoof.position.set(0, 5.2, 0); canRoof.castShadow = true; azs.add(canRoof);
      const neonBand = new THREE.Mesh(new THREE.BoxGeometry(14.7, 0.22, 8.4), new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
      neonBand.position.set(0, 4.95, 0); azs.add(neonBand);
      for (const [px, pz] of [[-5.2, -2.6], [5.2, -2.6], [-5.2, 2.6], [5.2, 2.6]]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 5.2, 8), mats.steel);
        col.position.set(px, 2.6, pz); azs.add(col);
      }
      for (const px of [-2.8, 2.8]) {
        const pump = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.75, 0.58), mats.yellowInd);
        pump.position.set(px, 0.88, 0); azs.add(pump);
      }
      grp.add(azs);
      return;
    }

    // Streetlamps flanking Garage & Cargo Dock
    this._addStreetLamp(grp, 14, -4, mats, nightLights);
    this._addStreetLamp(grp, -11, -2, mats, nightLights);
    this._addStreetLamp(grp, 0, 22, mats, nightLights);

    // ------------------------------------------------------------------------
    // TOWN 0: KAMENKA-CENTRAL HQ (Soviet Industrial Hub & Apartment Quarter)
    // ------------------------------------------------------------------------
    if (town.id === 0) {
      this._addWelcomeSign(grp, town, 0, -44, 0, "OBLAST TRANSPORT HQ • GARAGE & DISPATCH", "#ffd166");

      // Detailed Soviet Khrushchyovka 4-story Apartment Block (grouped cleanly with balconies, parapet, penthouse & glowing windows!)
      const aptGrp = new THREE.Group();
      aptGrp.position.set(-46, 0, -42);
      const apt = new THREE.Mesh(new THREE.BoxGeometry(26, 13.5, 11), mats.concreteLt);
      apt.position.y = 6.75; apt.castShadow = true; aptGrp.add(apt);
      const aptParapet = new THREE.Mesh(new THREE.BoxGeometry(26.6, 0.65, 11.6), mats.concrete);
      aptParapet.position.y = 13.7; aptGrp.add(aptParapet);
      const aptPent = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.4, 4.5), mats.concrete);
      aptPent.position.set(0, 14.8, 0); aptGrp.add(aptPent);
      const aptAwning = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 1.8), mats.rust);
      aptAwning.position.set(0, 2.7, 6.2); aptGrp.add(aptAwning);
      for (let floor = 0; floor < 4; floor++) {
        for (let col = -9; col <= 9; col += 4.5) {
          const wMesh = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.5, 0.16), mats.windowGlow);
          wMesh.position.set(col, 2.4 + floor * 3.0, 5.55); aptGrp.add(wMesh);
          if (floor > 0 && Math.abs(col) > 1) {
            const balc = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.95, 1.0), mats.concrete);
            balc.position.set(col, 1.85 + floor * 3.0, 5.95); aptGrp.add(balc);
          }
        }
      }
      grp.add(aptGrp);

      // Red/White Soviet Radio Comms Mast with Blinking Aviation Light (grouped!)
      const mastGrp = new THREE.Group();
      mastGrp.position.set(44, 0, -34);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.62, 26, 6), mats.redMetal);
      mast.position.set(0, 13, 0); mastGrp.add(mast);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), mats.blinkRed);
      beacon.position.set(0, 26.5, 0); mastGrp.add(beacon);
      grp.add(mastGrp);
      animList.push({ type: "blink", mesh: beacon });

      // Stacked Colored Shipping Containers (Old duplicate fuel canopy removed — replaced by detailed AZS!)
      const contCols = [mats.redMetal, mats.blueMetal, mats.yellowInd];
      for (let i = 0; i < 3; i++) {
        const c = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.8, 2.6), contCols[i]);
        c.position.set(-44, i === 2 ? 4.2 : 1.4, 26 + (i === 1 ? 3.2 : 0));
        c.castShadow = true; grp.add(c);
      }
      this._addCampfire(grp, -18, 28, mats, animList);
    }

    // ------------------------------------------------------------------------
    // TOWN 1: KAMENKA OUTPOST EAST (Frontier Taiga Checkpoint)
    // ------------------------------------------------------------------------
    else if (town.id === 1) {
      this._addWelcomeSign(grp, town, -38, 18, Math.PI * 0.5, "TAIGA FRONTIER • BEWARE FOREST YETI", "#2de08b");
      // Wooden Frontier Watchtower
      const legs = [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]];
      for (const [lx, lz] of legs) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 11, 6), mats.woodDark);
        post.position.set(40 + lx, 5.5, -30 + lz); grp.add(post);
      }
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 5.6), mats.woodLog);
      cabin.position.set(40, 12.2, -30); cabin.castShadow = true; grp.add(cabin);
      const tRoof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.6, 4), mats.woodDark);
      tRoof.rotation.y = Math.PI / 4; tRoof.position.set(40, 15.1, -30); grp.add(tRoof);

      this._addLogCabin(grp, -38, -32, 0.3, 8.5, 3.6, 6.2, mats);
      this._addLogCabin(grp, -24, 34, -0.4, 7.2, 3.4, 5.6, mats);
      this._addCampfire(grp, 12, 28, mats, animList);
    }

    // ------------------------------------------------------------------------
    // TOWN 2: RZHAVSK FLOODED DEPOT (Rusty River Port & Water Tower)
    // ------------------------------------------------------------------------
    else if (town.id === 2) {
      this._addWelcomeSign(grp, town, 0, -42, 0, "RZHAVSK RIVER PORT • FLOOD WARNING", "#48cae4");
      // Tall Rusty Water Tower
      for (const [lx, lz] of [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 14, 6), mats.rust);
        leg.position.set(-40 + lx, 7, -34 + lz); grp.add(leg);
      }
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 5.2, 12), mats.rust);
      tank.position.set(-40, 16.2, -34); tank.castShadow = true; grp.add(tank);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(4.8, 2.6, 12), mats.steel);
      cap.position.set(-40, 20.1, -34); grp.add(cap);

      // Tilted Rusted River Barge Hull resting on the flooded yard!
      const barge = new THREE.Mesh(new THREE.BoxGeometry(16, 2.6, 6.2), mats.rust);
      barge.position.set(38, 1.1, 32); barge.rotation.set(0.08, 0.45, -0.14); barge.castShadow = true; grp.add(barge);
      const wheelhouse = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 3.4), mats.concreteLt);
      wheelhouse.position.set(42, 3.4, 30); wheelhouse.rotation.y = 0.45; grp.add(wheelhouse);

      // Rusted Port Gantry Crane
      for (const cx of [-42, -30]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.8, 12, 0.8), mats.yellowInd);
        leg.position.set(cx, 6, 32); grp.add(leg);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(16, 1.1, 1.2), mats.yellowInd);
      beam.position.set(-36, 12.2, 32); grp.add(beam);
    }

    // ------------------------------------------------------------------------
    // TOWN 3: GORGE OASIS CROSSING (Desert Palm Spring & Sandstone Bazaar)
    // ------------------------------------------------------------------------
    else if (town.id === 3) {
      this._addWelcomeSign(grp, town, 0, -44, 0, "RED SANDS OASIS • KILL ENGINE FOR SANDWYRM", "#ffbe0b");
      // Turquoise Oasis Pond + 5 Sculpted Palm Trees!
      const pond = new THREE.Mesh(new THREE.CircleGeometry(14, 16), mats.oasisWater);
      pond.rotation.x = -Math.PI / 2; pond.position.set(-36, 0.14, 30); grp.add(pond);
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2;
        const px = -36 + Math.cos(ang) * 14.5, pz = 30 + Math.sin(ang) * 14.5;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 7.5, 6), mats.woodLog);
        trunk.position.set(px, 3.7, pz); trunk.rotation.z = Math.cos(ang) * 0.18; grp.add(trunk);
        for (let f = 0; f < 5; f++) {
          const fa = (f / 5) * Math.PI * 2;
          const frond = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.85), mats.palmLeaf);
          frond.position.set(px + Math.cos(fa) * 1.4, 7.4, pz + Math.sin(fa) * 1.4);
          frond.rotation.y = -fa; frond.rotation.z = -0.32; grp.add(frond);
        }
      }
      // Sandstone Adobe Bazaar + Colorful Market Canopies
      const adobe = new THREE.Mesh(new THREE.BoxGeometry(16, 5.2, 10), mats.sandstone);
      adobe.position.set(38, 2.6, -34); adobe.castShadow = true; grp.add(adobe);
      for (let m = 0; m < 3; m++) {
        const stall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.18, 4.2), m % 2 === 0 ? mats.fabric : mats.fabricAlt);
        stall.position.set(28 + m * 6.5, 3.4, 28); grp.add(stall);
      }
    }

    // ------------------------------------------------------------------------
    // TOWN 4: CHERNY LES LOGGING CAMP (Sawmill, Giant Timber Crane & Log Stacks)
    // ------------------------------------------------------------------------
    else if (town.id === 4) {
      this._addWelcomeSign(grp, town, 0, -44, 0, "CHERNY LES TIMBER MILL • LOG TRAILER HUB", "#ffb703");
      // Big Timber Sawmill Shed
      const mill = new THREE.Mesh(new THREE.BoxGeometry(20, 7.2, 12), mats.woodDark);
      mill.position.set(-40, 3.6, -34); mill.castShadow = true; grp.add(mill);
      const mRoof = new THREE.Mesh(new THREE.BoxGeometry(21.5, 0.8, 13.5), mats.redMetal);
      mRoof.position.set(-40, 7.5, -34); grp.add(mRoof);

      // Towering Yellow Timber Loading Crane (Slowly sways!)
      const cMast = new THREE.Mesh(new THREE.BoxGeometry(1.4, 16, 1.4), mats.yellowInd);
      cMast.position.set(40, 8, 28); grp.add(cMast);
      const cBoomPiv = new THREE.Group();
      cBoomPiv.position.set(40, 15.8, 28);
      const cBoom = new THREE.Mesh(new THREE.BoxGeometry(18, 1.0, 1.0), mats.yellowInd);
      cBoom.position.set(6, 0, 0); cBoomPiv.add(cBoom);
      grp.add(cBoomPiv);
      animList.push({ type: "sway", mesh: cBoomPiv, speed: 0.35, amp: 0.55 });

      // Huge Stacked Pine Log Pyramids!
      const logGeo = new THREE.CylinderGeometry(0.48, 0.50, 9.5, 7);
      logGeo.rotateX(Math.PI / 2);
      for (let stack = 0; stack < 2; stack++) {
        const bx = -38 + stack * 12, bz = 32;
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 4 - row; col++) {
            const lg = new THREE.Mesh(logGeo, mats.woodLog);
            lg.position.set(bx + (col - (3 - row) * 0.5) * 1.02, 0.5 + row * 0.88, bz);
            grp.add(lg);
          }
        }
      }
      this._addLogCabin(grp, 42, -32, -0.3, 8.0, 3.6, 6.0, mats);
    }

    // ------------------------------------------------------------------------
    // TOWN 5: KLYUCHI WEATHER STATION (Geodesic Radome, Wind Turbine & Helipad)
    // ------------------------------------------------------------------------
    else if (town.id === 5) {
      this._addWelcomeSign(grp, town, 0, -44, 0, "KLYUCHI ALPINE METEO • SNOWMAN ZONE", "#72efdd");
      // Iconic White Geodesic Weather Radome on Concrete Pedestal!
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 4.5, 10), mats.concrete);
      ped.position.set(-40, 2.25, -34); grp.add(ped);
      const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(6.8, 1), mats.whiteDome);
      dome.position.set(-40, 9.5, -34); dome.castShadow = true; grp.add(dome);

      // Spinning Alpine Wind Turbine!
      const wTower = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.65, 22, 8), mats.whiteDome);
      wTower.position.set(42, 11, -32); grp.add(wTower);
      const hub = new THREE.Group(); hub.position.set(42, 22, -31.2);
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.5, 0.14), mats.whiteDome);
        const piv = new THREE.Group(); piv.rotation.z = (b / 3) * Math.PI * 2;
        blade.position.y = 3.75; piv.add(blade); hub.add(piv);
      }
      grp.add(hub);
      animList.push({ type: "spinZ", mesh: hub, speed: 2.2 });

      // Orange Arctic Helipad with "H" Marking!
      const hPad = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 11.2, 0.45, 16), mats.helipad);
      hPad.position.set(34, 0.22, 30); grp.add(hPad);
      const hBarL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 6.8), mats.whiteDome);
      hBarL.position.set(31.5, 0.28, 30); grp.add(hBarL);
      const hBarR = hBarL.clone(); hBarR.position.x = 36.5; grp.add(hBarR);
      const hMid = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.5, 1.1), mats.whiteDome);
      hMid.position.set(34, 0.28, 30); grp.add(hMid);
    }

    // ------------------------------------------------------------------------
    // TOWN 6: SEVERNY IRON QUARRY (Ore Crusher Conveyor & Giant Dump Truck!)
    // ------------------------------------------------------------------------
    else if (town.id === 6) {
      this._addWelcomeSign(grp, town, 0, -44, 0, "SEVERNY IRON QUARRY • HEAVY HAUL ONLY", "#ff9f1c");
      // Massive Ore Crusher Tower & Inclined Conveyor Belt
      const hopper = new THREE.Mesh(new THREE.BoxGeometry(12, 11, 10), mats.rust);
      hopper.position.set(-42, 5.5, -34); hopper.castShadow = true; grp.add(hopper);
      const conv = new THREE.Mesh(new THREE.BoxGeometry(24, 1.4, 2.6), mats.steel);
      conv.position.set(-28, 6.2, -34); conv.rotation.z = -0.32; grp.add(conv);
      const orePile = new THREE.Mesh(new THREE.ConeGeometry(10, 7.5, 8), mats.obsidian);
      orePile.position.set(-14, 3.7, -34); grp.add(orePile);

      // Giant Parked BelAZ-Style Yellow Mining Dump Truck Prop!
      const dt = new THREE.Group();
      dt.position.set(40, 0, 30); dt.rotation.y = -0.6;
      const dBody = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.6, 10.5), mats.yellowInd);
      dBody.position.y = 3.8; dBody.castShadow = true; dt.add(dBody);
      const dCab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 2.6), mats.whiteDome);
      dCab.position.set(-1.3, 6.2, 3.6); dt.add(dCab);
      const tireGeo = new THREE.CylinderGeometry(1.75, 1.75, 1.1, 12); tireGeo.rotateZ(Math.PI / 2);
      for (const wx of [-2.8, 2.8]) {
        for (const wz of [-3.2, 3.2]) {
          const t = new THREE.Mesh(tireGeo, mats.obsidian);
          t.position.set(wx, 1.75, wz); dt.add(t);
        }
      }
      grp.add(dt);
    }

    // ------------------------------------------------------------------------
    // TOWN 7: VOLCHYA FAR-EAST OUTPOST (Frontier Beacon Lighthouse & Cabins)
    // ------------------------------------------------------------------------
    else if (town.id === 7) {
      this._addWelcomeSign(grp, town, 0, -44, 0, "VOLCHYA FAR-EAST • END OF THE LINE", "#ff4d6d");
      // Brick Frontier Beacon Lighthouse Tower!
      const lh = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.8, 20, 10), mats.brick);
      lh.position.set(40, 10, -34); lh.castShadow = true; grp.add(lh);
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 2.6, 10), mats.lampBulb);
      lantern.position.set(40, 21.2, -34); grp.add(lantern);
      const lhRoof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 2.4, 10), mats.redMetal);
      lhRoof.position.set(40, 23.6, -34); grp.add(lhRoof);

      this._addLogCabin(grp, -40, -32, 0.25, 9.5, 4.0, 6.8, mats);
      this._addLogCabin(grp, -36, 30, -0.35, 8.2, 3.6, 6.0, mats);
      this._addCampfire(grp, 18, 28, mats, animList);
    }

    // ------------------------------------------------------------------------
    // TOWN 8: BURAN DESERT RADAR (Giant Rotating Cold-War Dish & Bunkers)
    // ------------------------------------------------------------------------
    else if (town.id === 8) {
      this._addWelcomeSign(grp, town, 0, -44, 0, "BURAN RADAR ARRAY • RESTRICTED SECTOR", "#00e5ff");
      // Giant Rotating Parabolic Military Radar Dish!
      const rBase = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 5.2, 7.5, 8), mats.concrete);
      rBase.position.set(-40, 3.75, -34); grp.add(rBase);
      const dishPiv = new THREE.Group();
      dishPiv.position.set(-40, 9.8, -34);
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 1.4, 2.8, 14, 1, true), mats.whiteDome);
      dish.rotation.x = Math.PI * 0.36; dishPiv.add(dish);
      const feed = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 4.5, 6), mats.redMetal);
      feed.rotation.x = Math.PI * 0.36; feed.position.set(0, 1.4, 1.8); dishPiv.add(feed);
      grp.add(dishPiv);
      animList.push({ type: "spinY", mesh: dishPiv, speed: 0.55 });

      // Concrete Military Bunker + Twin Fuel Silos
      const bunk = new THREE.Mesh(new THREE.BoxGeometry(16, 4.8, 12), mats.concrete);
      bunk.position.set(40, 2.4, 30); bunk.castShadow = true; grp.add(bunk);
      for (const sx of [34, 42]) {
        const silo = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 9.5, 12), mats.sandstone);
        silo.position.set(sx, 4.75, -34); grp.add(silo);
      }
    }

    // ------------------------------------------------------------------------
    // TOWN 9: VULKAN GEOTHERMAL BASE (Cooling Towers & Glowing Magma Pipes!)
    // ------------------------------------------------------------------------
    else if (town.id === 9) {
      this._addWelcomeSign(grp, town, 0, -44, 0, "VULKAN GEOTHERMAL • T-REX & LAVA ZONE", "#ff5e1a");
      // Twin Hyperbolic Geothermal Steam Cooling Towers!
      for (const [tx, tz] of [[-40, -34], [-24, -40]]) {
        const tBot = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 6.2, 10, 12), mats.concrete);
        tBot.position.set(tx, 5, tz); tBot.castShadow = true; grp.add(tBot);
        const tTop = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 4.2, 6.5, 12), mats.concreteLt);
        tTop.position.set(tx, 13.2, tz); grp.add(tTop);
      }
      // Glowing Orange Geothermal Magma Conduit Pipelines!
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 36, 8), mats.lavaPipe);
      pipe.rotation.z = Math.PI / 2; pipe.position.set(18, 2.2, 34); grp.add(pipe);
      // Reinforced Obsidian Research Dome
      const dome = new THREE.Mesh(new THREE.SphereGeometry(7.2, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.obsidian);
      dome.position.set(40, 0, -32); dome.castShadow = true; grp.add(dome);
      const vBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), mats.blinkRed);
      vBeacon.position.set(40, 7.6, -32); grp.add(vBeacon);
      animList.push({ type: "blink", mesh: vBeacon });
    }

    // v14.0A: ELABORATE LIVELY SOVIET TOWN INFRASTRUCTURE
    const isDesert = (town.biome === "desert");
    const isSnow = (town.biome === "mountains");
    const wallMat = isDesert ? mats.sandstone : (isSnow ? mats.concrete : (town.id % 2 === 0 ? mats.concrete : mats.brick));

    const [aptX, aptZ] = this._clearRoadPos(town, -22, 44, 14, world);
    const aptH = isDesert ? 7.4 : 10.6;
    const apt = new THREE.Mesh(new THREE.BoxGeometry(22, aptH, 9.5), wallMat);
    apt.position.set(aptX, aptH * 0.5, aptZ); apt.castShadow = true; apt.receiveShadow = true; grp.add(apt);
    const aptRoof = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.55, 10.1), mats.steel);
    aptRoof.position.set(aptX, aptH + 0.25, aptZ); grp.add(aptRoof);
    const floors = isDesert ? 2 : 3;
    for (let fl = 0; fl < floors; fl++) {
      for (let wx = -8.5; wx <= 8.5; wx += 3.4) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.35, 0.14), mats.windowGlow);
        win.position.set(aptX + wx, 2.3 + fl * 3.1, aptZ - 4.8); grp.add(win);
      }
    }

    const [bsX, bsZ] = this._clearRoadPos(town, 22, -34, 6, world);
    const busStop = new THREE.Group();
    busStop.position.set(bsX, 0, bsZ);
    const bsBack = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.7, 0.22), mats.concrete);
    bsBack.position.set(0, 1.35, -1.2); busStop.add(bsBack);
    const bsRoof = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.22, 2.6), mats.redMetal);
    bsRoof.position.set(0, 2.75, 0); busStop.add(bsRoof);
    for (const bx of [-2.6, 2.6]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.20, 2.7, 2.4), mats.concrete);
      side.position.set(bx, 1.35, 0); busStop.add(side);
    }
    const bench = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 0.55), mats.woodDark);
    bench.position.set(0, 0.55, -0.7); busStop.add(bench);
    grp.add(busStop);

    // v22 HIGH-DETAIL AZS GAS STATION (Branded Canopy, 2 Fuel Islands, 4 Dispensers w/ Screens, Illuminated Price Totem, Mini-Mart Kiosk & Attendant!)
    if (!this._azsMats) {
      const pCv = document.createElement("canvas");
      pCv.width = 128; pCv.height = 256;
      const pctx = pCv.getContext("2d");
      pctx.fillStyle = "#121822"; pctx.fillRect(0, 0, 128, 256);
      pctx.fillStyle = "#dc2626"; pctx.fillRect(0, 0, 128, 56);
      pctx.fillStyle = "#ffffff"; pctx.font = "bold 30px monospace"; pctx.textAlign = "center";
      pctx.fillText("AZS", 64, 38);
      pctx.fillStyle = "#22c55e"; pctx.font = "bold 22px monospace";
      pctx.fillText("92  1.10", 64, 102);
      pctx.fillText("95  1.25", 64, 146);
      pctx.fillStyle = "#fbbf24";
      pctx.fillText("DT  1.05", 64, 190);
      pctx.fillStyle = "#38bdf8"; pctx.font = "bold 16px monospace";
      pctx.fillText("OPEN 24/7", 64, 234);

      const mCv = document.createElement("canvas");
      mCv.width = 256; mCv.height = 64;
      const mctx = mCv.getContext("2d");
      mctx.fillStyle = "#16213e"; mctx.fillRect(0, 0, 256, 64);
      mctx.strokeStyle = "#f59e0b"; mctx.lineWidth = 4; mctx.strokeRect(3, 3, 250, 58);
      mctx.fillStyle = "#ffd166"; mctx.font = "bold 24px monospace"; mctx.textAlign = "center";
      mctx.fillText("AZS MINI-MART", 128, 30);
      mctx.fillStyle = "#38bdf8"; mctx.font = "bold 13px monospace";
      mctx.fillText("FUEL • COFFEE • OIL [F]", 128, 52);

      this._azsMats = {
        priceSign: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pCv) }),
        martSign: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(mCv) }),
        ledPanel: new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
        screen: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
        hose: new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.9 }),
        bollard: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
      };
    }
    const amz = this._azsMats;
    const th = this.getCultureTheme(town);
    const [azsX, azsZ] = (world && world._allocTownRingSlot)
      ? world._allocTownRingSlot(town, Math.PI * 0.78, 11.5, 48, 78)
      : this._clearRoadPos(town, -38, 36, 11, world);
    const azs = new THREE.Group();
    azs.position.set(azsX, 0, azsZ);
    azs.userData.noRoadSweep = true;
    // Concrete forecourt pad
    const fcPad = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.14, 10.5), mats.concrete);
    fcPad.position.set(0, 0.07, 0); azs.add(fcPad);
    // Double-layered culturally-branded canopy with regional fascia & glowing under-canopy LED light panels
    const canRoof = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.55, 8.2), th.canopyMat);
    canRoof.position.set(0, 5.1, -0.8); canRoof.castShadow = true; azs.add(canRoof);
    const canStripe = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.24, 8.4), th.canStripe);
    canStripe.position.set(0, 5.45, -0.8); azs.add(canStripe);
    for (const lx of [-3.4, 3.4]) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 1.4), amz.ledPanel);
      led.position.set(lx, 4.78, -0.8); azs.add(led);
    }
    // 4 reinforced steel canopy columns with yellow crash bollards
    for (const [px, pz] of [[-5.0, -3.4], [5.0, -3.4], [-5.0, 1.8], [5.0, 1.8]]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 5.1, 0.42), mats.steel);
      col.position.set(px, 2.55, pz); azs.add(col);
      const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.95, 6), amz.bollard);
      bol.position.set(px + (px < 0 ? -0.42 : 0.42), 0.48, pz); azs.add(bol);
    }
    // 2 Concrete Pump Islands with 4 Detailed Fuel Dispensers (LED screen + nozzle hose + trash bin)
    for (const ix of [-2.8, 2.8]) {
      const isl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 4.6), mats.concreteLt);
      isl.position.set(ix, 0.20, -0.8); azs.add(isl);
      for (const pz of [-2.0, 0.4]) {
        const pump = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.72, 0.54), mats.redMetal);
        pump.position.set(ix, 1.12, pz); azs.add(pump);
        const scr = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 0.58), amz.screen);
        scr.position.set(ix, 1.56, pz); azs.add(scr);
        const hose = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 5, 8, Math.PI), amz.hose);
        hose.position.set(ix + 0.42, 1.25, pz); azs.add(hose);
      }
      const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.78, 8), mats.blueMetal);
      bin.position.set(ix, 0.64, 1.65); azs.add(bin);
    }
    // Attached culturally-themed Mini-Mart Convenience Kiosk behind the canopy
    const kiosk = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.4, 3.6), th.wallMat);
    kiosk.position.set(0, 1.75, 4.8); kiosk.castShadow = true; azs.add(kiosk);
    const kRoof = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.35, 4.2), th.roofMat);
    kRoof.position.set(0, 3.6, 4.8); azs.add(kRoof);
    const kWin = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.65, 0.14), mats.windowGlow);
    kWin.position.set(0, 1.75, 2.98); azs.add(kWin);
    const kSign = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.2), th.martSign);
    kSign.rotation.y = Math.PI; kSign.position.set(0, 3.15, 2.96); azs.add(kSign);
    // Tall Illuminated AZS Price Totem Pylon at the corner
    const pPole = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.4, 0.32), mats.steel);
    pPole.position.set(-7.2, 3.2, -4.6); azs.add(pPole);
    const pBoard = new THREE.Mesh(new THREE.BoxGeometry(1.65, 3.2, 0.36), [
      mats.steel, mats.steel, mats.steel, mats.steel, amz.priceSign, amz.priceSign
    ]);
    pBoard.position.set(-7.2, 4.8, -4.6); azs.add(pBoard);
    // Gas Station Attendant NPC
    if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
      const att = KK.VehicleBuilder.buildHumanAvatar("AZS CLERK", th.azsCol, null, { isNpc: true });
      att.position.set(2.4, 0.16, 2.6); att.rotation.y = Math.PI;
      att.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
      azs.add(att);
    }
    grp.add(azs);
    // Sync GasStationManager exact coordinates so refuel & explosion match the ring slot!
    town.gasX = town.x + azsX;
    town.gasZ = town.z + azsZ;

    const carCols = [0x4c6b78, 0x8a3d36, 0xb8a36e, 0x3b5241];
    const parkedPos = [[18, 36, 0.15], [-8, 34, -0.35], [32, -16, 1.52]];
    for (let pi = 0; pi < parkedPos.length; pi++) {
      const [px, pz, ry] = parkedPos[pi];
      const pc = new THREE.Group();
      pc.position.set(px, 0, pz); pc.rotation.y = ry;
      const cMat = new THREE.MeshStandardMaterial({ color: carCols[(town.id + pi) % carCols.length], roughness: 0.65 });
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.62, 4.05), cMat);
      b1.position.y = 0.62; b1.castShadow = true; pc.add(b1);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.54, 1.95), cMat);
      b2.position.set(0, 1.18, -0.15); pc.add(b2);
      const wg = new THREE.CylinderGeometry(0.30, 0.30, 0.20, 10); wg.rotateZ(Math.PI / 2);
      for (const [wx, wz] of [[-0.84, 1.25], [0.84, 1.25], [-0.84, -1.25], [0.84, -1.25]]) {
        const wh = new THREE.Mesh(wg, mats.obsidian); wh.position.set(wx, 0.30, wz); pc.add(wh);
      }
      grp.add(pc);
    }

    // v18.5 OUTER ISLAND THEMATIC ARCHITECTURE (All Solid & Automatically Collidable!)
    if (town.biome === "tropical") {
      const isOuterIsle = (town.id >= 26 && town.id <= 30);
      const houseSpots = (town.id === 15)
        ? [[-36, 26], [-12, 34], [14, 32], [38, 24], [-42, -32], [-4, -38], [40, -34], [52, 2], [-52, 4]]
        : (isOuterIsle
          ? [[-38, 22], [-14, 34], [16, 30], [40, 20], [-40, -28], [36, -30], [48, -2]]
          : [[-34, 24], [12, 30], [36, -28], [-38, -28], [44, 6]]);
      for (let i = 0; i < houseSpots.length; i++) {
        const [hx, hz] = this._clearRoadPos(town, houseSpots[i][0], houseSpots[i][1], 8, world);
        const w = 6.2 + (i % 3) * 1.4, d = 5.4 + ((i + 1) % 2) * 1.6, h = 3.4 + (i % 2) * 1.1;
        // Tropikan elevated stilt house base + veranda for outer archipelago islands!
        const liftY = isOuterIsle ? 1.4 : 0;
        if (isOuterIsle) {
          for (const sx of [-w * 0.4, w * 0.4]) {
            for (const sz of [-d * 0.4, d * 0.4]) {
              const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.5, 6), mats.woodDark);
              stilt.position.set(hx + sx, 0.75, hz + sz); grp.add(stilt);
            }
          }
        }
        const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), i % 2 === 0 ? mats.sandstone : mats.woodLog);
        body.position.set(hx, liftY + h * 0.5, hz); body.castShadow = true; body.receiveShadow = true; grp.add(body);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.80, 2.5, 4), mats.redMetal);
        roof.rotation.y = Math.PI * 0.25; roof.position.set(hx, liftY + h + 1.15, hz); grp.add(roof);
        if (isOuterIsle && i < 3) {
          // Warm glowing warung veranda awning & lantern
          const awn = new THREE.Mesh(new THREE.BoxGeometry(w + 1.6, 0.16, 2.2), mats.yellowInd);
          awn.position.set(hx, liftY + 2.4, hz + d * 0.5 + 0.9); grp.add(awn);
          const lnt = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 6), mats.lampBulb);
          lnt.position.set(hx, liftY + 2.1, hz + d * 0.5 + 1.5); grp.add(lnt);
        }
      }
      const tropTag = town.id === 26 ? "PULAU REMPAH • SPICE ARCHIPELAGO"
        : (town.id === 27 || town.id === 28) ? "PULAU BATU API • VOLCANIC ISLE"
        : town.id === 29 ? "PULAU KELAPA BARAT • RUBBER & STRAIT POST"
        : town.id === 30 ? "PULAU NAGA UTARA • MARITIME OUTPOST"
        : "SOUTHERN DEFENSE COOPERATIVE • OSTROV TROPIKA";
      this._addWelcomeSign(grp, town, -2, 22, 0, tropTag, "#2de08b");
    } else if (town.biome === "savanna" && !town.isMetro) {
      // v18.5 INDUSTRIAL-SUPERHUMAN ZOLOTOY SUBURBS (Titanium Sky-Villas, EINHEIT Gantries & Kaiju Sonar!)
      const matTi   = new THREE.MeshStandardMaterial({ color: 0xd8e2ec, roughness: 0.30, metalness: 0.65 });
      const matGls  = new THREE.MeshStandardMaterial({ color: 0x1b6d8f, roughness: 0.18, metalness: 0.78 });
      const matGold = new THREE.MeshStandardMaterial({ color: 0xe6b85c, roughness: 0.35, metalness: 0.52 });
      const matCyan = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
      const matAmb  = new THREE.MeshBasicMaterial({ color: 0xffc83d });

      const subSpots = [[-40, 26], [2, 36], [42, 24], [-42, -32], [44, -30], [-60, 0], [60, -4]];
      for (let i = 0; i < subSpots.length; i++) {
        const [sx, sz] = this._clearRoadPos(town, subSpots[i][0], subSpots[i][1], 12, world);
        const isTower = (town.id === 19 || i % 2 === 0);
        const bw = isTower ? (13 + (i % 3) * 3) : 16;
        const bd = isTower ? (11 + (i % 2) * 3) : 12;
        const bh = town.id === 19 ? (18 + (i % 3) * 9.5) : (town.id === 18 ? (12 + (i % 3) * 6.5) : (14 + (i % 3) * 7.5));
        const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), i % 2 === 0 ? matTi : matGls);
        bldg.position.set(sx, bh * 0.5, sz); bldg.castShadow = true; bldg.receiveShadow = true; grp.add(bldg);
        // Cantilevered upper titanium penthouse / superhuman deck
        const crown = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.72, 4.5, bd * 0.72), matGold);
        crown.position.set(sx, bh + 2.25, sz); grp.add(crown);
        // Illuminated cyan horizontal energy bands + warm night windows!
        for (let fl = 1; fl <= Math.min(4, Math.floor(bh / 5.5)); fl++) {
          const wb = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.35, 1.15, bd + 0.35), fl % 2 === 0 ? matCyan : mats.windowGlow);
          wb.position.set(sx, fl * (bh / 5), sz); grp.add(wb);
        }
        const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.6, 0.45, bd + 0.6), i % 2 === 0 ? matCyan : matAmb);
        roofTrim.position.set(sx, bh - 0.3, sz); grp.add(roofTrim);
      }

      // Futuristic Illuminated Solar Gateway Arch spanning the suburb entry!
      for (const gx of [-14, 14]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(2.2, 13.5, 2.8), matTi);
        leg.position.set(gx, 6.75, 22); grp.add(leg);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 12.0, 3.0), matCyan);
        strip.position.set(gx, 6.5, 22); grp.add(strip);
      }
      const archTop = new THREE.Mesh(new THREE.BoxGeometry(31.0, 2.2, 3.2), matTi);
      archTop.position.set(0, 14.0, 22); grp.add(archTop);
      const archGlow = new THREE.Mesh(new THREE.BoxGeometry(29.0, 0.55, 3.4), matAmb);
      archGlow.position.set(0, 12.8, 22); grp.add(archGlow);

      if (town.id === 17) {
        // SOLNECHNY HEIGHTS: 3 Glowing Titanium Solar-Energy Pylons with Spinning Gyro Rings!
        for (const [px, pz] of [[-26, -12], [28, -14], [0, -44]]) {
          const pShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.5, 22, 8), matTi);
          pShaft.position.set(px, 11, pz); grp.add(pShaft);
          const gyro = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.32, 6, 18), matCyan);
          gyro.position.set(px, 21, pz); grp.add(gyro);
          animList.push({ type: "spinY", mesh: gyro, speed: 1.35 });
        }
        this._addWelcomeSign(grp, town, -2, 22, 0, "SOLNECHNY HEIGHTS • SUPERHUMAN ENCLAVE", "#00f0ff");
      } else if (town.id === 18) {
        // STEPPE HYPER-LOGISTICS PARK: Colossal Project EINHEIT Heavy Robotics Gantry & Cryo-Silos!
        for (const gx of [-22, 22]) {
          const gLeg = new THREE.Mesh(new THREE.BoxGeometry(3.2, 26, 4.2), matGold);
          gLeg.position.set(gx, 13, -34); grp.add(gLeg);
        }
        const gBeam = new THREE.Mesh(new THREE.BoxGeometry(50, 3.4, 5.0), matTi);
        gBeam.position.set(0, 26.5, -34); grp.add(gBeam);
        const gNeon = new THREE.Mesh(new THREE.BoxGeometry(46, 0.8, 5.3), matCyan);
        gNeon.position.set(0, 25.0, -34); grp.add(gNeon);
        for (const sx of [-52, -40]) {
          const silo = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.2, 18, 12), matTi);
          silo.position.set(sx, 9, -12); grp.add(silo);
          const band = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.1, 1.2, 12), matCyan);
          band.position.set(sx, 14, -12); grp.add(band);
        }
        this._addWelcomeSign(grp, town, -2, 22, 0, "PROJECT EINHEIT • HYPER-LOGISTICS PARK", "#ffd166");
      } else {
        // SAVANNA MARINA PORT: Tall Coastal Kaiju Early-Warning Sonar Tower & Spinning Radar Array!
        const rBase = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.8, 28, 8), matTi);
        rBase.position.set(-24, 14, -34); grp.add(rBase);
        const rRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.35, 6, 18), matCyan);
        rRing.rotation.x = Math.PI * 0.5; rRing.position.set(-24, 24, -34); grp.add(rRing);
        const dishGrp = new THREE.Group();
        dishGrp.position.set(-24, 29.5, -34);
        const dishBar = new THREE.Mesh(new THREE.BoxGeometry(11.5, 2.2, 0.8), matGold);
        dishGrp.add(dishBar);
        const dishTip = new THREE.Mesh(new THREE.SphereGeometry(0.65, 6, 6), mats.blinkRed);
        dishTip.position.set(0, 2.2, 0); dishGrp.add(dishTip);
        grp.add(dishGrp);
        animList.push({ type: "spinY", mesh: dishGrp, speed: 0.95 });
        this._addWelcomeSign(grp, town, -2, 22, 0, "SAVANNA MARINA • SILVER DIRECTIVE PORT", "#00f0ff");
      }
    } else if (town.biome === "arctic") {
      if (town.decayLevel) {
        // BLEAK DILAPIDATED POST-SOVIET ARCTIC SETTLEMENTS (Varying Decay Levels 1–3 by Position!)
        const dl = town.decayLevel;
        const st = town.decayStyle || "barracks";
        const matGrime = new THREE.MeshStandardMaterial({ color: dl >= 3 ? 0x3b4046 : 0x525960, roughness: 0.96 });
        const matSoot  = new THREE.MeshStandardMaterial({ color: 0x262a2e, roughness: 0.98 });
        const matRustD = new THREE.MeshStandardMaterial({ color: 0x543122, roughness: 0.94, metalness: 0.28 });
        const matDeadW = new THREE.MeshBasicMaterial({ color: 0x090c10 });
        const matSnowD = new THREE.MeshStandardMaterial({ color: 0xdce6ef, roughness: 0.88 });
        const matBoard = new THREE.MeshStandardMaterial({ color: 0x4a3828, roughness: 0.95 });
        const matDimBulb = new THREE.MeshBasicMaterial({ color: 0xd99b43 });

        // Helper: Build a depressing decaying Soviet panel block / barracks (with optional caved roof, missing corner, boarded/black windows & snowdrifts)
        const addRuinBlock = (lx, lz, bw, bh, bd, rotY, floors, roofless) => {
          const [rx, rz] = this._clearRoadPos(town, lx, lz, Math.max(bw, bd) * 0.55, world);
          const rg = new THREE.Group();
          rg.position.set(rx, 0, rz); rg.rotation.y = rotY;
          // Recessed deep foundation skirt so ruins never float on Arctic slopes
          const sk = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.4, 2.2, bd + 0.4), matSoot);
          sk.position.y = -0.9; rg.add(sk);
          const body = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), matGrime);
          body.position.y = bh * 0.5; body.castShadow = true; body.receiveShadow = true; rg.add(body);
          if (!roofless) {
            const rf = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.5, 0.45, bd + 0.5), matRustD);
            rf.position.y = bh + 0.15;
            if (dl >= 2) { rf.rotation.z = 0.08 * (lx < 0 ? 1 : -1); rf.position.y -= 0.35; }
            rg.add(rf);
          } else {
            // Jagged broken parapet walls on roofless skeletal ruins + snowdrift choking the interior
            for (const sz of [-bd * 0.48, bd * 0.48]) {
              const par = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.68, 1.3, 0.35), matGrime);
              par.position.set(bw * 0.12, bh + 0.55, sz); rg.add(par);
            }
          }
          // Pitch-black shattered windows & crooked wooden boards (almost no living light!)
          for (let fl = 0; fl < floors; fl++) {
            const wy = 2.0 + fl * 2.8;
            if (wy > bh - 0.8) break;
            for (let wx = -bw * 0.36; wx <= bw * 0.36; wx += 3.1) {
              const isOneLit = (dl === 1 && fl === 1 && Math.abs(wx) < 1.6) || (st === "monotown" && fl === 2 && wx > 2 && wx < 4);
              const wM = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.35, 0.18), isOneLit ? matDimBulb : matDeadW);
              wM.position.set(wx, wy, bd * 0.5 + 0.04); rg.add(wM);
              if (isOneLit) animList.push({ type: "blink", mesh: wM });
              if (!isOneLit && ((Math.round(wx) + fl) % 3 === 0)) {
                const brd = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.28, 0.24), matBoard);
                brd.position.set(wx, wy, bd * 0.5 + 0.09); brd.rotation.z = 0.22; rg.add(brd);
              }
            }
          }
          // Snowdrift banked up against the bleak concrete wall
          const dr = new THREE.Mesh(new THREE.SphereGeometry(bw * 0.32, 8, 6), matSnowD);
          dr.scale.set(1.4, 0.42, 0.85); dr.position.set(0, 0.45, bd * 0.52); rg.add(dr);
          grp.add(rg);
        };

        // Leaning crooked utility/telegraph poles
        for (const [px, pz, tilt] of [[-28, 22, 0.18], [26, -24, -0.22], [-18, -32, 0.14]]) {
          const [ux, uz] = this._clearRoadPos(town, px, pz, 3.0, world);
          const pg = new THREE.Group(); pg.position.set(ux, 0, uz); pg.rotation.z = tilt;
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 7.6, 6), matBoard);
          p.position.y = 3.8; pg.add(p);
          const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.14), matBoard);
          arm.position.y = 6.9; pg.add(arm);
          grp.add(pg);
        }

        if (st === "coal") {
          addRuinBlock(-38, -30, 18, 9.2, 8.5, 0.12, 3, false);
          addRuinBlock(38, 26, 15, 6.4, 8.0, -0.25, 2, false);
          // Frozen Coal Tipple Hopper & Dead Brick Boiler Smokestack
          const [hx, hz] = this._clearRoadPos(town, 36, -32, 10, world);
          const hop = new THREE.Mesh(new THREE.BoxGeometry(10, 8.5, 8), matRustD);
          hop.position.set(hx, 4.25, hz); hop.castShadow = true; grp.add(hop);
          const slag = new THREE.Mesh(new THREE.ConeGeometry(8.5, 5.2, 8), matSoot);
          slag.position.set(hx - 10, 2.6, hz + 3); grp.add(slag);
          const stk = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.9, 24, 10), matSoot);
          stk.position.set(hx + 7, 12, hz - 3); grp.add(stk);
        } else if (st === "barracks") {
          addRuinBlock(-38, -28, 20, 4.6, 7.5, 0.08, 1, false);
          addRuinBlock(38, -26, 19, 4.4, 7.5, -0.15, 1, true);
          addRuinBlock(-34, 30, 14, 4.2, 6.8, 0.35, 1, false);
          // Overhead Rusted District Heating Pipes on Concrete Stilts
          const [px, pz] = this._clearRoadPos(town, 28, 30, 8, world);
          const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 24, 8), matRustD);
          pipe.rotation.z = Math.PI * 0.5; pipe.position.set(px, 3.8, pz); grp.add(pipe);
          for (const sx of [-9, 0, 9]) {
            const stilt = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.0, 0.55), matGrime);
            stilt.position.set(px + sx, 2.0, pz); grp.add(stilt);
          }
        } else if (st === "fishing") {
          addRuinBlock(-36, -28, 11, 3.8, 6.5, 0.22, 1, false);
          addRuinBlock(34, -26, 10, 3.6, 6.0, -0.35, 1, true);
          // Beached Rusted Fishing Trawler Carcass listing 22° in the snow!
          const [bx, bz] = this._clearRoadPos(town, 34, 28, 11, world);
          const trawler = new THREE.Group();
          trawler.position.set(bx, 1.2, bz); trawler.rotation.set(0.08, 0.55, 0.36);
          const hull = new THREE.Mesh(new THREE.BoxGeometry(15.5, 3.0, 5.4), matRustD);
          hull.castShadow = true; trawler.add(hull);
          const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.2, 3.6), matGrime);
          cabin.position.set(-3.2, 2.8, 0); trawler.add(cabin);
          const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 7.5, 6), matSoot);
          mast.position.set(2.5, 4.5, 0); trawler.add(mast);
          grp.add(trawler);
        } else if (st === "gulag") {
          addRuinBlock(-38, -26, 20, 4.2, 7.4, 0.05, 1, true);
          addRuinBlock(36, 28, 18, 3.8, 7.0, -0.18, 1, true);
          // Two Collapsing Leaning Wooden Guard Watchtowers!
          for (const [tx, tz, tl] of [[38, -30, 0.24], [-36, 30, -0.20]]) {
            const [wx, wz] = this._clearRoadPos(town, tx, tz, 6.5, world);
            const wt = new THREE.Group(); wt.position.set(wx, 0, wz); wt.rotation.z = tl;
            for (const [lx, lz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) {
              const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 9.5, 6), matBoard);
              p.position.set(lx, 4.75, lz); wt.add(p);
            }
            const cab = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 4.2), matBoard);
            cab.position.y = 10.2; wt.add(cab);
            const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.8, 4), matRustD);
            roof.rotation.y = Math.PI * 0.25; roof.position.set(0.4, 12.0, 0); roof.rotation.z = 0.25; wt.add(roof);
            grp.add(wt);
          }
        } else if (st === "monotown") {
          // Towering Skeletal 5-Story Brutalist Ghost Apartments!
          addRuinBlock(-40, -32, 22, 15.2, 9.5, 0.08, 5, true);
          addRuinBlock(40, -30, 20, 14.0, 9.2, -0.14, 4, false);
          addRuinBlock(-36, 32, 18, 11.8, 8.8, 0.22, 4, true);
          // Rusted, Snow-Buried Soviet Ferris Wheel Skeleton!
          const [fx, fz] = this._clearRoadPos(town, 36, 28, 10, world);
          const fw = new THREE.Group(); fw.position.set(fx, 0, fz); fw.rotation.y = 0.4;
          for (const sx of [-3.5, 3.5]) {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 14.5, 6), matRustD);
            leg.position.set(sx, 7.0, 0); leg.rotation.z = sx > 0 ? 0.24 : -0.24; fw.add(leg);
          }
          const wheel = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.28, 6, 18), matRustD);
          wheel.position.y = 12.2; fw.add(wheel);
          for (let sp = 0; sp < 6; sp++) {
            const spoke = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.16, 0.16), matSoot);
            spoke.position.y = 12.2; spoke.rotation.z = (sp / 6) * Math.PI; fw.add(spoke);
          }
          grp.add(fw);
        } else if (st === "siding") {
          addRuinBlock(-36, -28, 14, 4.6, 7.2, 0.12, 1, false);
          // Derailed Soviet Freight Boxcars Buried in Snow!
          for (let ci = 0; ci < 2; ci++) {
            const [bx, bz] = this._clearRoadPos(town, 34 + ci * 4, -26 + ci * 14, 8, world);
            const car = new THREE.Group();
            car.position.set(bx, 1.35, bz); car.rotation.set(0.06, 0.3 + ci * 0.45, ci === 0 ? 0.22 : -0.16);
            const box = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.1, 11.5), ci === 0 ? matRustD : matGrime);
            box.castShadow = true; car.add(box);
            grp.add(car);
          }
          // Cracked Concrete Water Tower Listing Sideways!
          const [tx, tz] = this._clearRoadPos(town, -34, 30, 7, world);
          const wt = new THREE.Group(); wt.position.set(tx, 0, tz); wt.rotation.z = 0.14;
          const col = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.6, 12, 10), matGrime);
          col.position.y = 6.0; wt.add(col);
          const tnk = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.4, 4.5, 10), matRustD);
          tnk.position.y = 13.8; wt.add(tnk);
          grp.add(wt);
        }

        const decaySub = dl >= 3
          ? "ABANDONED ARCTIC RUINS • ZERO EVACUATION"
          : (dl === 2 ? "CONDEMNED SECTOR • SEVERNYY PERMAFROST" : "FROZEN SYNDICATE • DECAYING MONOTOWN");
        this._addWelcomeSign(grp, town, -2, 22, 0, decaySub, dl >= 3 ? "#94a3b8" : "#64748b");
      } else {
        let domePos = [-36, 22];
        for (let bi = 0; bi < 3; bi++) {
          const raw = [[-36, 22], [38, -28], [-34, -30]][bi];
          const [ax, az] = this._clearRoadPos(town, raw[0], raw[1], 9, world);
          if (bi === 0) domePos = [ax, az];
          const bnk = new THREE.Mesh(new THREE.BoxGeometry(10, 4.2, 8), mats.concrete);
          bnk.position.set(ax, 2.1, az); bnk.castShadow = true; grp.add(bnk);
        }
        const dome = new THREE.Mesh(new THREE.SphereGeometry(5.8, 14, 10), mats.whiteDome);
        dome.position.set(domePos[0], 6.2, domePos[1]); grp.add(dome);
        this._addWelcomeSign(grp, town, -2, 22, 0, "FROZEN SYNDICATE • ARCTIC PROVING GROUND", "#8ecae6");
      }
    } else if (town.biome === "radioactive") {
      for (const raw of [[-32, 22], [36, 20], [-36, -28]]) {
        const [rx, rz] = this._clearRoadPos(town, raw[0], raw[1], 8.5, world);
        const qb = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.4, 7.5), mats.concrete);
        qb.position.set(rx, 2.2, rz); qb.castShadow = true; grp.add(qb);
      }
      this._addWelcomeSign(grp, town, -2, 22, 0, "SITE-140 • FORMER VOSTOCHNY COMBINE", "#b8ff3b");
    }

    for (const [lx, lz] of [[14, 24], [-14, 24], [14, -22], [-18, -22]]) {
      const [sx, sz] = this._clearRoadPos(town, lx, lz, 3.5, world);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.8, 6), mats.steel);
      pole.position.set(sx, 2.9, sz); grp.add(pole);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mats.lampBulb);
      bulb.position.set(sx, 5.9, sz); grp.add(bulb);
    }

    // v22 SETTLEMENT STREET-LEVEL DETAIL PASS (Covered Shelter, Bench & Community Notice Board)
    const [shX, shZ] = this._clearRoadPos(town, 8, 28, 4.5, world);
    const townShelter = new THREE.Group();
    townShelter.position.set(shX, 0, shZ);
    const shBack = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 0.16), mats.concrete);
    shBack.position.set(0, 1.25, -0.9); townShelter.add(shBack);
    const shRoof = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.18, 2.2), mats.steel);
    shRoof.position.set(0, 2.55, 0); townShelter.add(shRoof);
    for (const px of [-1.9, 1.9]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 6), mats.steel);
      p.position.set(px, 1.25, 0.85); townShelter.add(p);
    }
    const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.55), mats.wood);
    benchSeat.position.set(0, 0.52, -0.45); townShelter.add(benchSeat);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 0.12), mats.wood);
    board.position.set(2.8, 1.55, -0.8); townShelter.add(board);
    for (const bx of [2.2, 3.4]) {
      const bp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.1, 6), mats.wood);
      bp.position.set(bx, 1.05, -0.8); townShelter.add(bp);
    }
    grp.add(townShelter);

    // v22 ENTERABLE ROADSIDE MOTEL (Walk-in Furnished Rooms + Neon Sign + Receptionist NPC + $70/Night Sleep!)
    if (!this._motelMats) {
      const mSignCv = document.createElement("canvas");
      mSignCv.width = 256; mSignCv.height = 64;
      const mctx = mSignCv.getContext("2d");
      mctx.fillStyle = "#161124"; mctx.fillRect(0, 0, 256, 64);
      mctx.strokeStyle = "#f43f5e"; mctx.lineWidth = 4; mctx.strokeRect(3, 3, 250, 58);
      mctx.fillStyle = "#fda4af"; mctx.font = "bold 24px monospace"; mctx.textAlign = "center";
      mctx.fillText("OBLAST MOTEL", 128, 30);
      mctx.fillStyle = "#67e8f9"; mctx.font = "bold 14px monospace";
      mctx.fillText("VACANCY • $70/NIGHT [F]", 128, 52);
      this._motelMats = {
        wall: new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.86 }),
        innerWall: new THREE.MeshStandardMaterial({ color: 0xe7dfd1, roughness: 0.90 }),
        floor: new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.88 }),
        roof: new THREE.MeshStandardMaterial({ color: 0x3b4856, roughness: 0.72 }),
        blanket: new THREE.MeshStandardMaterial({ color: 0x9b2226, roughness: 0.85 }),
        pillow: new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.85 }),
        rug: new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.92 }),
        lamp: new THREE.MeshBasicMaterial({ color: 0xffe4a1 }),
        tv: new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.55 }),
        sign: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(mSignCv) })
      };
    }
    const mm = this._motelMats;
    // 4) SOUTH RIM: WALK-IN 3-BEDROOM OBLAST MOTEL (Guaranteed road-free & building-free slot on the ring!)
    const [mX, mZ] = (world && world._allocTownRingSlot)
      ? world._allocTownRingSlot(town, Math.PI * 0.5, 13.0, 48, 78)
      : [0, 48];
    const motelGrp = new THREE.Group();
    motelGrp.position.set(mX, 0, mZ);
    motelGrp.userData.noRoadSweep = true;
    // 21m wide x 7.2m deep x 3.8m tall culturally-themed motel with 3 full walk-in furnished bedrooms + North-facing porch
    const mFloor = new THREE.Mesh(new THREE.BoxGeometry(21.0, 0.16, 7.2), mm.floor);
    mFloor.position.set(0, 0.08, 0); motelGrp.add(mFloor);
    const mRoof = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.45, 9.6), th.roofMat);
    mRoof.position.set(0, 3.85, -0.8); motelGrp.add(mRoof);
    const mFascia = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.22, 9.8), th.trimMat);
    mFascia.position.set(0, 3.58, -0.8); motelGrp.add(mFascia);
    // Back (South), Left, Right, and 2 interior room divider walls
    const mBack = new THREE.Mesh(new THREE.BoxGeometry(21.0, 3.6, 0.36), th.motelWall);
    mBack.position.set(0, 1.8, 3.42); motelGrp.add(mBack);
    const mLeft = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.6, 7.2), th.motelWall);
    mLeft.position.set(-10.32, 1.8, 0); motelGrp.add(mLeft);
    const mRight = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.6, 7.2), th.motelWall);
    mRight.position.set(10.32, 1.8, 0); motelGrp.add(mRight);
    for (const divX of [-3.5, 3.5]) {
      const mDiv = new THREE.Mesh(new THREE.BoxGeometry(0.30, 3.6, 7.0), mm.innerWall);
      mDiv.position.set(divX, 1.8, 0); motelGrp.add(mDiv);
    }
    // Front (North) walls with THREE wide 2.0m open walk-in doorways (Rooms at x = -7, 0, +7)
    for (const seg of [[-9.25, 2.5], [-3.5, 5.0], [3.5, 5.0], [9.25, 2.5]]) {
      const fw = new THREE.Mesh(new THREE.BoxGeometry(seg[1], 3.6, 0.36), th.motelWall);
      fw.position.set(seg[0], 1.8, -3.42); motelGrp.add(fw);
    }
    for (const dx of [-7.0, 0.0, 7.0]) {
      const lint = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.1, 0.38), th.motelWall);
      lint.position.set(dx, 3.05, -3.42); motelGrp.add(lint);
      const cLamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.9), mm.lamp);
      cLamp.position.set(dx, 3.55, 0); motelGrp.add(cLamp);
      // Furnish each of the 3 walk-in bedrooms: Bed + Blanket + Pillow + Nightstand + Lamp + Rug + Desk/CRT TV!
      const rug = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 2.2), mm.rug);
      rug.position.set(dx, 0.18, -0.4); motelGrp.add(rug);
      const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 2.25), mats.wood);
      bedFrame.position.set(dx - 1.45, 0.37, 1.75); motelGrp.add(bedFrame);
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.22, 1.75), mm.blanket);
      blanket.position.set(dx - 1.45, 0.65, 1.52); motelGrp.add(blanket);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.16, 0.42), mm.pillow);
      pillow.position.set(dx - 1.45, 0.68, 2.55); motelGrp.add(pillow);
      const nStand = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.62, 0.55), mats.wood);
      nStand.position.set(dx - 0.15, 0.47, 2.55); motelGrp.add(nStand);
      const nLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.34, 8), mm.lamp);
      nLamp.position.set(dx - 0.15, 0.95, 2.55); motelGrp.add(nLamp);
      const tvDesk = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.72, 0.6), mats.wood);
      tvDesk.position.set(dx + 1.65, 0.52, 2.45); motelGrp.add(tvDesk);
      const crt = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.46, 0.44), mm.tv);
      crt.position.set(dx + 1.65, 1.11, 2.45); motelGrp.add(crt);
    }
    // Covered porch columns & glowing Neon Motel Signboard facing North (-Z) into the plaza
    for (const px of [-10.0, -3.5, 3.5, 10.0]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.6, 8), mats.steel);
      col.position.set(px, 1.8, -5.1); motelGrp.add(col);
    }
    const mSign = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.7), th.motelSign);
    mSign.rotation.y = Math.PI; mSign.position.set(0, 4.95, -4.9); motelGrp.add(mSign);
    // Receptionist NPC on the motel porch facing the plaza
    if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
      const clerk = KK.VehicleBuilder.buildHumanAvatar("MOTEL DESK", th.clerkCol, null, { isNpc: true });
      clerk.position.set(-3.5, 0.16, -4.35);
      clerk.rotation.y = Math.PI;
      clerk.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
      motelGrp.add(clerk);
    }
    grp.add(motelGrp);

    // Explicit Motel Wall Colliders (all THREE 2.0m doorways stay 100% open to walk straight into any bedroom!)
    if (world && world.buildingColliders) {
      const wxM = town.x + mX, wzM = town.z + mZ, tyM = town.y || 0;
      world.buildingColliders.push(
        { minX: wxM - 10.55, maxX: wxM + 10.55, minZ: wzM + 3.20, maxZ: wzM + 3.65, yMin: tyM - 1, yMax: tyM + 4.2, label: `${town.name} Motel Back` },
        { minX: wxM - 10.55, maxX: wxM - 10.10, minZ: wzM - 3.65, maxZ: wzM + 3.65, yMin: tyM - 1, yMax: tyM + 4.2, label: `${town.name} Motel Left` },
        { minX: wxM + 10.10, maxX: wxM + 10.55, minZ: wzM - 3.65, maxZ: wzM + 3.65, yMin: tyM - 1, yMax: tyM + 4.2, label: `${town.name} Motel Right` },
        { minX: wxM - 3.68,  maxX: wxM - 3.32,  minZ: wzM - 3.65, maxZ: wzM + 3.65, yMin: tyM - 1, yMax: tyM + 4.2, label: `${town.name} Motel Divider` },
        { minX: wxM + 3.32,  maxX: wxM + 3.68,  minZ: wzM - 3.65, maxZ: wzM + 3.65, yMin: tyM - 1, yMax: tyM + 4.2, label: `${town.name} Motel Divider` },
        { minX: wxM - 10.55, maxX: wxM - 8.00,  minZ: wzM - 3.65, maxZ: wzM - 3.22, yMin: tyM - 1, yMax: tyM + 4.2, label: `${town.name} Motel Front` },
        { minX: wxM - 6.00,  maxX: wxM - 1.00,  minZ: wzM - 3.65, maxZ: wzM - 3.22, yMin: tyM - 1, yMax: tyM + 4.2, label: `${town.name} Motel Front` },
        { minX: wxM + 1.00,  maxX: wxM + 6.00,  minZ: wzM - 3.65, maxZ: wzM - 3.22, yMin: tyM - 1, yMax: tyM + 4.2, label: `${town.name} Motel Front` },
        { minX: wxM + 8.00,  maxX: wxM + 10.55, minZ: wzM - 3.65, maxZ: wzM - 3.22, yMin: tyM - 1, yMax: tyM + 4.2, label: `${town.name} Motel Front` }
      );
    }
    town.motelX = town.x + mX;
    town.motelZ = town.z + mZ - 1.0;

    // Stage 2: Cluster-Aware Collision-Free Ring-Around-Asphalt & Road Sweep!
    // Automatically clusters multi-part loose sibling meshes (roofs + walls + posts + bulbs + beacons)
    // so NO structure ever splits into floating pieces, and guarantees ZERO road or building overlaps!
    if (world && world._allocTownRingSlot && !town.isMetro) {
      const box = new THREE.Box3();
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      grp.updateMatrixWorld(true);

      // 1) Collect all movable decorative children with their 2D bounds
      const items = [];
      for (let ci = 0; ci < grp.children.length; ci++) {
        const ch = grp.children[ci];
        if (!ch || (ch.userData && ch.userData.noRoadSweep)) continue;
        if (ch.geometry && ch.geometry.type === "CylinderGeometry" && ch.material && ch.material.transparent) continue;
        box.setFromObject(ch);
        if (box.isEmpty()) continue;
        box.getCenter(center);
        box.getSize(size);
        items.push({
          obj: ch,
          minX: box.min.x, maxX: box.max.x,
          minY: box.min.y, maxY: box.max.y,
          minZ: box.min.z, maxZ: box.max.z,
          cx: center.x, cz: center.z,
          r: Math.max(1.2, Math.hypot(size.x, size.z) * 0.5)
        });
      }

      // 2) Connected-components clustering: any overlapping or adjacent parts (<= 2.6m) move as ONE intact structure!
      const visited = new Uint8Array(items.length);
      const clusters = [];
      for (let i = 0; i < items.length; i++) {
        if (visited[i]) continue;
        visited[i] = 1;
        const queue = [i];
        const members = [items[i]];
        while (queue.length > 0) {
          const cur = items[queue.pop()];
          for (let j = 0; j < items.length; j++) {
            if (visited[j]) continue;
            const o = items[j];
            const pad = 2.6;
            const overlapXZ =
              cur.minX - pad <= o.maxX && cur.maxX + pad >= o.minX &&
              cur.minZ - pad <= o.maxZ && cur.maxZ + pad >= o.minZ;
            if (overlapXZ) {
              visited[j] = 1;
              queue.push(j);
              members.push(o);
            }
          }
        }
        clusters.push(members);
      }

      // 3) Place each intact cluster onto a guaranteed clear ring slot (and drop any orphan floating debris!)
      for (let k = 0; k < clusters.length; k++) {
        const cl = clusters[k];
        let minX = Infinity, maxX = -Infinity, minY = Infinity, minZ = Infinity, maxZ = -Infinity;
        for (let m = 0; m < cl.length; m++) {
          const it = cl[m];
          if (it.minX < minX) minX = it.minX;
          if (it.maxX > maxX) maxX = it.maxX;
          if (it.minY < minY) minY = it.minY;
          if (it.minZ < minZ) minZ = it.minZ;
          if (it.maxZ > maxZ) maxZ = it.maxZ;
        }
        // Hide orphan floating pieces whose lowest point is > 1.2m above town ground
        const townY = town.y || 0;
        if (minY > townY + 1.2) {
          for (let m = 0; m < cl.length; m++) cl[m].obj.visible = false;
          continue;
        }
        const cx = (minX + maxX) * 0.5;
        const cz = (minZ + maxZ) * 0.5;
        const lx0 = cx - town.x;
        const lz0 = cz - town.z;
        const footR = Math.max(2.4, Math.hypot(maxX - minX, maxZ - minZ) * 0.52);
        const prefAng = Math.hypot(lx0, lz0) > 1.0 ? Math.atan2(lz0, lx0) : (k * 2.39996);
        const [tx, tz, ok] = world._allocTownRingSlot(town, prefAng, footR, 48, 86);
        if (!ok) {
          for (let m = 0; m < cl.length; m++) cl[m].obj.visible = false;
        } else {
          const ddx = tx - lx0, ddz = tz - lz0;
          for (let m = 0; m < cl.length; m++) {
            cl[m].obj.position.x += ddx;
            cl[m].obj.position.z += ddz;
          }
        }
      }
    }

    // Add illuminated central plaza centerpiece + full settlement streetlamp lighting rings!
    this._addTownCenterpiece(grp, town, mats, animList, nightLights, world);
    this._addTownLightingRing(grp, town, mats, nightLights, world);
  },

  _addTownCenterpiece(grp, town, mats, animList, nightLights, world) {
    const style = (town.id || 0) % 3;
    const cGrp = new THREE.Group();
    cGrp.position.set(0, 0, 0);

    // Circular decorative stone roundabout curb & apron (r = 5.4m, wide 30m road ring around it!)
    const apron = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.8, 0.22, 16), mats.concrete);
    apron.position.y = 0.11;
    cGrp.add(apron);

    // Wide warm ground glow pool around centerpiece at night
    if (mats.lampPool && this._lampPoolGeo) {
      const cPool = new THREE.Mesh(this._lampPoolGeo, mats.lampPool);
      cPool.scale.set(2.4, 1, 2.4);
      cPool.position.set(0, 0.24, 0);
      cGrp.add(cPool);
      if (nightLights) nightLights.push(cPool);
    }

    let anchorColor = 0xffd28a;
    if (style === 0) {
      // STYLE 0: TIERED ILLUMINATED STONE FOUNTAIN WITH ANIMATED GLOWING WATER JET
      anchorColor = 0x7ef2ff;
      const basinWall = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.3, 0.95, 16), mats.concreteLt);
      basinWall.position.y = 0.65;
      cGrp.add(basinWall);
      const waterMat = new THREE.MeshStandardMaterial({ color: 0x1ec8e8, emissive: 0x00b4d8, emissiveIntensity: 1.15, roughness: 0.15 });
      const waterDisc = new THREE.Mesh(new THREE.CylinderGeometry(3.75, 3.75, 0.14, 16), waterMat);
      waterDisc.position.y = 1.08;
      cGrp.add(waterDisc);
      const ped1 = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.95, 1.9, 10), mats.concreteLt);
      ped1.position.y = 1.75;
      cGrp.add(ped1);
      const bowl1 = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.15, 0.42, 14), mats.concrete);
      bowl1.position.y = 2.65;
      cGrp.add(bowl1);
      const bowlWater = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.10, 14), waterMat);
      bowlWater.position.y = 2.84;
      cGrp.add(bowlWater);
      const ped2 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 1.35, 10), mats.concreteLt);
      ped2.position.y = 3.45;
      cGrp.add(ped2);
      const jetMat = new THREE.MeshBasicMaterial({ color: 0xb8f6ff, transparent: true, opacity: 0.78 });
      const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.42, 2.2, 10), jetMat);
      jet.position.y = 4.95;
      cGrp.add(jet);
      if (animList) animList.push({ type: "fountain", mesh: jet, baseY: 4.95 });
      // 4 glowing stone bollard lanterns around the fountain rim
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
        const bx = Math.cos(a) * 4.75, bz = Math.sin(a) * 4.75;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.45, 6), mats.steel);
        post.position.set(bx, 0.92, bz);
        cGrp.add(post);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), mats.lampBulb);
        orb.position.set(bx, 1.78, bz);
        cGrp.add(orb);
        if (nightLights) nightLights.push(orb);
      }
    } else if (style === 1) {
      // STYLE 1: ILLUMINATED HERITAGE LANTERN GAZEBO / TOWN PAVILION
      anchorColor = 0xffcf77;
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.7, 0.45, 8), mats.concreteLt);
      deck.position.y = 0.42;
      cGrp.add(deck);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.8, 6), mats.woodDark);
        col.position.set(Math.cos(a) * 3.6, 2.5, Math.sin(a) * 3.6);
        cGrp.add(col);
        if (i % 2 === 0) {
          const lant = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.45, 0.32), mats.lampBulb);
          lant.position.set(Math.cos(a) * 3.25, 3.85, Math.sin(a) * 3.25);
          cGrp.add(lant);
          if (nightLights) nightLights.push(lant);
        }
      }
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.85, 2.3, 6), mats.rust);
      roof.position.y = 5.5;
      cGrp.add(roof);
      // Glowing central lantern chandelier suspended under gazebo cupola
      const coreOrb = new THREE.Mesh(new THREE.SphereGeometry(0.58, 10, 10), mats.lampBulb);
      coreOrb.position.y = 3.75;
      cGrp.add(coreOrb);
      if (nightLights) nightLights.push(coreOrb);
      const centerPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, 1.1, 8), mats.concrete);
      centerPlinth.position.y = 1.15;
      cGrp.add(centerPlinth);
    } else {
      // STYLE 2: ILLUMINATED STAR OBELISK & ETERNAL FLAME PLAZA
      anchorColor = 0xffb74d;
      const step = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 0.65, 8), mats.concrete);
      step.position.y = 0.52;
      cGrp.add(step);
      const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.05, 7.6, 4), mats.concreteLt);
      obelisk.position.y = 4.55;
      obelisk.rotation.y = Math.PI * 0.25;
      cGrp.add(obelisk);
      const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), mats.lampBulb);
      crown.position.y = 8.95;
      cGrp.add(crown);
      if (nightLights) nightLights.push(crown);
      if (animList) animList.push({ type: "spinY", mesh: crown, speed: 0.7 });
      // 4 glowing eternal flame braziers surrounding the obelisk
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa726 });
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
        const bx = Math.cos(a) * 3.15, bz = Math.sin(a) * 3.15;
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.25, 0.85, 8), mats.steel);
        bowl.position.set(bx, 1.18, bz);
        cGrp.add(bowl);
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.95, 6), flameMat);
        flame.position.set(bx, 1.95, bz);
        cGrp.add(flame);
        if (animList) animList.push({ type: "flame", mesh: flame });
      }
    }

    grp.add(cGrp);

    // Register real dynamic night light anchor & solid colliders at the centerpiece
    if (world) {
      world.settlementLightAnchors = world.settlementLightAnchors || [];
      world.settlementLightAnchors.push({
        x: town.x, y: (town.y || 0) + 6.5, z: town.z,
        color: anchorColor, intensity: 3.4, distance: 82
      });
      const ty = town.y || 0;
      const colR = style === 0 ? 4.85 : (style === 1 ? 4.55 : 4.25);
      const colH = style === 0 ? 6.2 : (style === 1 ? 6.8 : 9.4);
      world.buildingColliders = world.buildingColliders || [];
      world.buildingColliders.push({
        minX: town.x - colR, maxX: town.x + colR,
        minZ: town.z - colR, maxZ: town.z + colR,
        yMin: ty - 1.0, yMax: ty + colH,
        label: `${town.name} Plaza Centerpiece`
      });
      world.townCenterColliders = world.townCenterColliders || [];
      world.townCenterColliders.push({
        x: town.x, z: town.z, r: colR + 0.45
      });
    }
  },

  _addTownLightingRing(grp, town, mats, nightLights, world) {
    // Inner plaza streetlamp ring (8 warm lamps around r = 29m)
    const innerR = 29;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI * 0.125;
      const lx = Math.cos(a) * innerR;
      const lz = Math.sin(a) * innerR;
      this._addStreetLamp(grp, lx, lz, mats, nightLights);
    }
    // Outer settlement streetlamp ring (8 warm lamps around r = 56m)
    const outerR = 56;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const lx = Math.cos(a) * outerR;
      const lz = Math.sin(a) * outerR;
      this._addStreetLamp(grp, lx, lz, mats, nightLights);
    }
    // Register 4 surrounding plaza/street dynamic light anchors so the whole town glows warmly at night!
    if (world) {
      world.settlementLightAnchors = world.settlementLightAnchors || [];
      const offsets = [[28, 0], [-28, 0], [0, 28], [0, -28]];
      for (const [ox, oz] of offsets) {
        world.settlementLightAnchors.push({
          x: town.x + ox, y: (town.y || 0) + 7.5, z: town.z + oz,
          color: 0xffd28a, intensity: 2.35, distance: 66
        });
      }
    }
  },

  updateAnimations(dt, isNight, animList, nightLights) {
    const mats = this.mats;
    if (!mats) return;
    // Smoothly glow windows, streetlamp light pools & cones warm amber at dusk/night!
    const alpha = Math.min(1, (dt || 0.016) * 2.5);
    const tgtWin = isNight ? 2.15 : 0.06;
    mats.windowGlow.emissiveIntensity += (tgtWin - mats.windowGlow.emissiveIntensity) * alpha;
    mats.lampBulb.color.setHex(isNight ? 0xfff3be : 0x6b7075);
    if (mats.lampPool) {
      const tgtPool = isNight ? 0.68 : 0.0;
      mats.lampPool.opacity += (tgtPool - mats.lampPool.opacity) * alpha;
    }
    if (mats.lampCone) {
      const tgtCone = (isNight && !KK.LOW_END_LOD) ? 0.14 : 0.0;
      mats.lampCone.opacity += (tgtCone - mats.lampCone.opacity) * alpha;
    }

    const t = performance.now() * 0.001;
    const blinkOn = (Math.floor(t * 2.2) % 2) === 0;
    mats.blinkRed.color.setHex(blinkOn ? 0xff1e1e : 0x3b0808);

    for (let i = 0; i < animList.length; i++) {
      const a = animList[i];
      if (a.type === "spinY") a.mesh.rotation.y += a.speed * dt;
      else if (a.type === "spinZ") a.mesh.rotation.z += a.speed * dt;
      else if (a.type === "sway") a.mesh.rotation.y = Math.sin(t * a.speed) * a.amp;
      else if (a.type === "flame") {
        const sc = 0.85 + Math.sin(t * 14 + i) * 0.22;
        a.mesh.scale.set(sc, sc * 1.15, sc);
      } else if (a.type === "fountain") {
        const pulse = 0.86 + Math.sin(t * 5.2 + i) * 0.16;
        a.mesh.scale.set(0.92 + Math.cos(t * 4.1 + i) * 0.08, pulse, 0.92 + Math.cos(t * 4.1 + i) * 0.08);
      }
    }
  }
};
