// ============================================================================
// KRASNO-KAMENKA OBLAST v30.7 — KRASNO DIVISION SOVIET MECHAS ("PROJECT KRASNY")
// 3 Rugged, Battle-Worn ~42m Soviet-Spec Heavy Mechas Guarding the Rust Basin:
//   • KRASNO-01 "Chasovoy" — HQ East Gate Sentinel & Devil's Bridge Rescuer!
//   • KRASNO-02 "Zastava"  — Western Volcanic Corridor Standing Sentry!
//   • KRASNO-03 "Bogatyr"  — Active Walking Rust Basin Perimeter Patrol!
// Built from Zolotoy EINHEIT blueprints retrofitted in Kamenka-Central with:
//   • Watertight Sculpted Soviet SSh-40 Steel Helmet + Glowing Crimson Visor
//   • Heavily Worn 4BO Olive-Drab Steel, Rust Streaks, Chipped Paint & ERA Bricks
//   • Crimson Red Star + Cyrillic Stencil Pauldrons & Scorched Grad Rocket Pods
//   • Live Threat Reaction: Intercepts Klaxon Stalker & Skinwalker with Rockets!
// ============================================================================
window.KK = window.KK || {};

(function () {
  if (!KK.SavannaMechaManager) return;

  Object.assign(KK.SavannaMechaManager.prototype, {
    // Heavily weathered 4BO Soviet Olive-Drab armor plate texture with rust, grime & paint chips!
    _makeKrasnoOliveTex() {
      const cv = document.createElement("canvas");
      cv.width = 512; cv.height = 512;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#3f4a32";
      ctx.fillRect(0, 0, 512, 512);

      let s = 30719;
      const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

      // Uneven faded olive-drab & muddy field repaint patches
      const patches = ["#343e29", "#4a563b", "#39432d", "#515a3e", "#2d3523", "#444e35"];
      for (let i = 0; i < 84; i++) {
        ctx.fillStyle = patches[i % patches.length];
        ctx.globalAlpha = 0.35 + rnd() * 0.35;
        ctx.fillRect(rnd() * 480, rnd() * 480, 28 + rnd() * 96, 22 + rnd() * 88);
      }
      ctx.globalAlpha = 1.0;

      // Heavy welded armor plate seams + crude torch-cut bevels
      ctx.lineWidth = 3.0;
      for (const p of [0, 128, 256, 384]) {
        ctx.strokeStyle = "rgba(14, 16, 12, 0.65)";
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
        ctx.strokeStyle = "rgba(188, 195, 165, 0.14)";
        ctx.beginPath(); ctx.moveTo(p + 2.6, 0); ctx.lineTo(p + 2.6, 512); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p + 2.6); ctx.lineTo(512, p + 2.6); ctx.stroke();
      }

      // Vertical rain-washed rust streaks dripping from rivets & panel seams
      for (let i = 0; i < 95; i++) {
        const rx = rnd() * 512;
        const ry = rnd() * 480;
        const rLen = 18 + rnd() * 78;
        const rW = 2 + rnd() * 6.5;
        const grd = ctx.createLinearGradient(rx, ry, rx, ry + rLen);
        grd.addColorStop(0, "rgba(122, 54, 24, 0.62)");
        grd.addColorStop(0.55, "rgba(96, 42, 18, 0.36)");
        grd.addColorStop(1, "rgba(96, 42, 18, 0.0)");
        ctx.fillStyle = grd;
        ctx.fillRect(rx, ry, rW, rLen);
      }

      // Heavy forged Soviet rivets along every plate perimeter
      for (let gx = 0; gx < 512; gx += 128) {
        for (let gy = 0; gy < 512; gy += 128) {
          for (const [ox, oy] of [[12, 12], [116, 12], [12, 116], [116, 116], [64, 12], [64, 116], [12, 64], [116, 64]]) {
            ctx.fillStyle = "rgba(74, 34, 16, 0.65)";
            ctx.beginPath(); ctx.arc(gx + ox, gy + oy + 2, 5.0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "rgba(18, 20, 16, 0.80)";
            ctx.beginPath(); ctx.arc(gx + ox, gy + oy, 3.3, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "rgba(210, 215, 195, 0.25)";
            ctx.beginPath(); ctx.arc(gx + ox - 0.8, gy + oy - 0.8, 1.3, 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      // Battle scratches, chipped bare steel & scorch scuffs
      for (let i = 0; i < 140; i++) {
        ctx.strokeStyle = i % 3 === 0 ? "rgba(195, 202, 196, 0.28)" : (i % 3 === 1 ? "rgba(98, 44, 20, 0.45)" : "rgba(14, 14, 12, 0.42)");
        ctx.lineWidth = 1.0 + rnd() * 2.2;
        const x = rnd() * 512, y = rnd() * 512;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rnd() - 0.5) * 68, y + (rnd() - 0.5) * 68); ctx.stroke();
      }

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
      return tex;
    },

    // Worn 4BO Painted Steel Texture for the SSh-40 Helmet
    _makeKrasnoHelmTex() {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext("2d");
      const grd = ctx.createLinearGradient(0, 0, 0, 256);
      grd.addColorStop(0, "#4c593c");
      grd.addColorStop(0.55, "#3b462e");
      grd.addColorStop(1, "#2a3321");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, 256, 256);
      let s = 44123;
      const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = i % 3 === 0 ? "rgba(118,52,24,0.22)" : (i % 3 === 1 ? "rgba(195,202,188,0.09)" : "rgba(14,16,12,0.16)");
        ctx.fillRect(rnd() * 256, rnd() * 256, 4 + rnd() * 28, 2 + rnd() * 8);
      }
      for (let i = 0; i < 48; i++) {
        ctx.strokeStyle = i % 2 === 0 ? "rgba(215, 222, 212, 0.22)" : "rgba(105, 45, 18, 0.35)";
        ctx.lineWidth = 1.1;
        const x = rnd() * 256, y = rnd() * 256;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rnd() - 0.5) * 32, y + (rnd() - 0.5) * 32); ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
      return tex;
    },

    // Soviet Red Star + Cyrillic Tactical Hull Number Emblem ("КРАСНО-01" etc.)
    _makeRedStarEmblemTex(hullNum = "01") {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, 256, 256);

      // Subtle weathered white stencil ring
      ctx.strokeStyle = "rgba(232, 224, 200, 0.52)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(128, 108, 84, 0, Math.PI * 2);
      ctx.stroke();

      // 5-pointed Soviet Red Star with cream/gold trim
      const drawStar = (cx, cy, outerR, innerR) => {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = (i % 2 === 0) ? outerR : innerR;
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
      };
      drawStar(128, 108, 72, 29);
      ctx.fillStyle = "#c81d25";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#e8d59e";
      ctx.stroke();

      // Stenciled weathered Cyrillic designation underneath
      ctx.fillStyle = "rgba(236, 228, 202, 0.88)";
      ctx.font = "900 30px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`КРАСНО-${hullNum}`, 128, 232);

      // Wear scuffs across the decal
      let s = 7701 + parseInt(hullNum, 10) * 19;
      const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
      ctx.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillRect(rnd() * 256, rnd() * 256, 3 + rnd() * 14, 1.5 + rnd() * 4);
      }
      ctx.globalCompositeOperation = "source-over";
      return new THREE.CanvasTexture(cv);
    },

    _makeGradPodStencilTex() {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 128;
      const ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, 256, 128);
      ctx.fillStyle = "rgba(210, 38, 42, 0.88)";
      ctx.fillRect(14, 16, 228, 9);
      ctx.fillStyle = "rgba(235, 228, 205, 0.82)";
      ctx.font = "900 22px monospace";
      ctx.fillText("ГРАД-М • ЗАЛП", 22, 66);
      ctx.fillStyle = "rgba(235, 228, 205, 0.65)";
      ctx.font = "700 14px monospace";
      ctx.fillText("КРАСНО ДИВИЗИЯ", 24, 96);
      return new THREE.CanvasTexture(cv);
    },

    // ==========================================================================
    // WATERTIGHT SCULPTED SOLID SOVIET SSh-40 STEEL HELMET!
    //   • Iconic rounded Soviet dome + continuous gentle outward flared rim
    //     (distinct from Zolotoy's sharp-dipped German M35/M42 Stahlhelm!)
    //   • High front brow peak cleanly framing the glowing crimson visor
    // ==========================================================================
    _buildSolidSSh40Geo() {
      const segU = 40;
      const segCrown = 8;
      const segBrim = 5;
      const wallT = 0.095;

      const rimProfile = (theta) => {
        const at = Math.abs(theta);
        // SSh-40 has a smooth, continuous gentle sweep (slight front brow lift, modest soft side/back flare)
        const sBack = Math.max(0, Math.min(1, (at - 0.55) / (Math.PI - 0.55)));
        const smooth = sBack * sBack * (3 - 2 * sBack);
        const yRim = 0.82 * (1 - smooth) + 0.52 * smooth;
        const rRim = 1.24 * (1 - smooth) + 1.38 * smooth;
        return { yRim, rRim };
      };

      const rings = [];
      const crownBaseY = 1.02;
      const crownR = 1.08;
      const crownH = 0.94;

      // 1. Outer rounded dome
      for (let j = 0; j <= segCrown; j++) {
        const frac = j / segCrown;
        const phi = frac * (Math.PI * 0.5);
        const rBase = Math.max(0.008, Math.sin(phi) * crownR);
        const y = crownBaseY + Math.cos(phi) * crownH;
        const ring = [];
        for (let i = 0; i <= segU; i++) {
          const th = -Math.PI + (i / segU) * Math.PI * 2;
          const r = rBase * (1.0 + 0.03 * Math.cos(th * 2));
          ring.push([r * Math.sin(th), y, r * Math.cos(th)]);
        }
        rings.push(ring);
      }

      // 2. Outer SSh-40 flared rim
      for (let j = 1; j <= segBrim; j++) {
        const t = j / segBrim;
        const flare = Math.pow(t, 1.45);
        const ring = [];
        for (let i = 0; i <= segU; i++) {
          const th = -Math.PI + (i / segU) * Math.PI * 2;
          const { yRim, rRim } = rimProfile(th);
          const rStart = crownR * (1.0 + 0.03 * Math.cos(th * 2));
          const r = rStart + (rRim - rStart) * flare;
          const y = crownBaseY + (yRim - crownBaseY) * t;
          ring.push([r * Math.sin(th), y, r * Math.cos(th)]);
        }
        rings.push(ring);
      }

      // 3. Rolled bottom lip
      {
        const lipRing = [];
        for (let i = 0; i <= segU; i++) {
          const th = -Math.PI + (i / segU) * Math.PI * 2;
          const { yRim, rRim } = rimProfile(th);
          const r = rRim - wallT * 0.5;
          const y = yRim - 0.03;
          lipRing.push([r * Math.sin(th), y, r * Math.cos(th)]);
        }
        rings.push(lipRing);
      }

      // 4. Inner rim
      for (let j = segBrim; j >= 0; j--) {
        const t = j / segBrim;
        const flare = Math.pow(t, 1.45);
        const ring = [];
        for (let i = 0; i <= segU; i++) {
          const th = -Math.PI + (i / segU) * Math.PI * 2;
          const { yRim, rRim } = rimProfile(th);
          const rStart = crownR * (1.0 + 0.03 * Math.cos(th * 2));
          const rOut = rStart + (rRim - rStart) * flare;
          const r = Math.max(0.05, rOut - wallT);
          const y = crownBaseY + (yRim - crownBaseY) * t + 0.01;
          ring.push([r * Math.sin(th), y, r * Math.cos(th)]);
        }
        rings.push(ring);
      }

      // 5. Inner crown dome
      for (let j = segCrown - 1; j >= 0; j--) {
        const frac = j / segCrown;
        const phi = frac * (Math.PI * 0.5);
        const rBase = Math.max(0.008, Math.sin(phi) * (crownR - wallT));
        const y = crownBaseY + Math.cos(phi) * (crownH - wallT);
        const ring = [];
        for (let i = 0; i <= segU; i++) {
          const th = -Math.PI + (i / segU) * Math.PI * 2;
          const r = rBase * (1.0 + 0.03 * Math.cos(th * 2));
          ring.push([r * Math.sin(th), y, r * Math.cos(th)]);
        }
        rings.push(ring);
      }

      const positions = [];
      const uvs = [];
      const indices = [];
      const cols = segU + 1;
      const totalRings = rings.length;
      for (let r = 0; r < totalRings; r++) {
        const vCoord = r / (totalRings - 1);
        for (let c = 0; c < cols; c++) {
          const pt = rings[r][c];
          positions.push(pt[0], pt[1], pt[2]);
          uvs.push(c / segU, vCoord);
        }
      }
      for (let r = 0; r < totalRings - 1; r++) {
        for (let c = 0; c < segU; c++) {
          const a = r * cols + c;
          const b = (r + 1) * cols + c;
          const d = (r + 1) * cols + (c + 1);
          const e = r * cols + (c + 1);
          indices.push(a, e, b, b, e, d);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    },

    // Build a single ~41.8m (scale 3.2) Soviet Krasno-Division Heavy Mecha
    _buildKrasnoMecha(hullNum = "01") {
      if (!this._krasnoOliveTex) this._krasnoOliveTex = this._makeKrasnoOliveTex();
      if (!this._krasnoHelmTex) this._krasnoHelmTex = this._makeKrasnoHelmTex();
      if (!this._gradPodStencilTex) this._gradPodStencilTex = this._makeGradPodStencilTex();
      if (!this._ssh40Geo) this._ssh40Geo = this._buildSolidSSh40Geo();

      const root = new THREE.Group();
      const matArmor = new THREE.MeshStandardMaterial({
        map: this._krasnoOliveTex, color: 0xd2d8c8,
        roughness: 0.82, metalness: 0.34
      });
      const matHelm = new THREE.MeshStandardMaterial({
        map: this._krasnoHelmTex, color: 0xd0d8c4,
        roughness: 0.56, metalness: 0.48, side: THREE.DoubleSide
      });
      const matRust = new THREE.MeshStandardMaterial({ color: 0x5c3622, roughness: 0.90, metalness: 0.38 });
      const matDark = new THREE.MeshStandardMaterial({ color: 0x1a1d19, roughness: 0.80, metalness: 0.52 });
      const matJoint = new THREE.MeshStandardMaterial({ color: 0x2c3029, roughness: 0.62, metalness: 0.72 });
      const matBolt = new THREE.MeshStandardMaterial({ color: 0x6b6f62, roughness: 0.48, metalness: 0.78 });
      const matPiston = new THREE.MeshStandardMaterial({ color: 0x8d948a, roughness: 0.32, metalness: 0.88 });
      const matRedAccent = new THREE.MeshStandardMaterial({ color: 0xb81d24, roughness: 0.62, metalness: 0.22 });
      const matEra = new THREE.MeshStandardMaterial({ color: 0x353f29, roughness: 0.86, metalness: 0.32 });
      const matEmblem = new THREE.MeshBasicMaterial({
        map: this._makeRedStarEmblemTex(hullNum), transparent: true, opacity: 0.94, side: THREE.DoubleSide
      });
      const matStencil = new THREE.MeshBasicMaterial({
        map: this._gradPodStencilTex, transparent: true, opacity: 0.88, side: THREE.DoubleSide
      });
      const matVisor = new THREE.MeshBasicMaterial({ color: 0xff1e2d });
      const matVisorHot = new THREE.MeshBasicMaterial({ color: 0xff8a8a });
      const matReactor = new THREE.MeshBasicMaterial({ color: 0xff3b2f });
      const matBeaconRed = new THREE.MeshBasicMaterial({ color: 0xff2233 });
      const matTubeIn = new THREE.MeshBasicMaterial({ color: 0x090a09 });
      const matWarhead = new THREE.MeshStandardMaterial({ color: 0x6b2822, roughness: 0.58, metalness: 0.42 });
      const matFlash = new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.94 });

      const makeJointDrum = (outerR, width, parent, px, py, pz) => {
        const g = new THREE.Group();
        g.position.set(px, py, pz);
        const outer = new THREE.Mesh(new THREE.CylinderGeometry(outerR, outerR, width, 14), matJoint);
        outer.rotation.z = Math.PI / 2; g.add(outer);
        const flange = new THREE.Mesh(new THREE.CylinderGeometry(outerR * 0.82, outerR * 0.82, width + 0.14, 14), matDark);
        flange.rotation.z = Math.PI / 2; g.add(flange);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(outerR * 0.45, outerR * 0.45, width + 0.24, 10), matBolt);
        hub.rotation.z = Math.PI / 2; g.add(hub);
        parent.add(g);
        return g;
      };

      const rig = new THREE.Group();
      root.add(rig);

      // 1. PELVIS & SOVIET WELDED ARMOR SKIRT
      const pelvisGrp = new THREE.Group();
      pelvisGrp.position.y = 5.38;
      rig.add(pelvisGrp);

      const pelvisCore = new THREE.Mesh(new THREE.BoxGeometry(3.55, 1.38, 2.38), matArmor);
      pelvisGrp.add(pelvisCore);
      const groinGuard = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.75, 2.52), matArmor);
      groinGuard.position.set(0, -0.30, 0.20); pelvisGrp.add(groinGuard);
      const groinEra = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.52, 0.26), matEra);
      groinEra.position.set(0, -0.18, 1.52); pelvisGrp.add(groinEra);

      for (const sx of [-1, 1]) {
        const hipPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.52, 2.18), matArmor);
        hipPlate.position.set(sx * 2.02, -0.18, 0); hipPlate.rotation.z = -sx * 0.14;
        pelvisGrp.add(hipPlate);
        // Welded Soviet tow shackle / rust patch on hip skirt
        const rustPatch = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.82), matRust);
        rustPatch.position.set(sx * 2.04, -0.45, 0.45);
        pelvisGrp.add(rustPatch);
      }

      // 2. UPPER TORSO (BULKY CAST-STEEL SOVIET HULL + ERA BRICKS + DIESEL EXHAUST STACKS!)
      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = 1.06;
      pelvisGrp.add(torsoGrp);

      const waistCol = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.24, 1.12, 12), matDark);
      waistCol.position.y = 0.42; torsoGrp.add(waistCol);
      for (const sx of [-1, 1]) {
        const pCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 1.35, 8), matPiston);
        pCyl.position.set(sx * 0.92, 0.55, 0.62); torsoGrp.add(pCyl);
      }

      const chestMain = new THREE.Mesh(new THREE.BoxGeometry(5.12, 3.24, 3.36), matArmor);
      chestMain.position.set(0, 2.58, 0.08); torsoGrp.add(chestMain);

      // Sloped Soviet T-series glacis breastplate + Kontakt-style ERA reactive armor bricks!
      const glacis = new THREE.Mesh(new THREE.BoxGeometry(4.56, 1.78, 1.05), matArmor);
      glacis.position.set(0, 2.55, 1.56); glacis.rotation.x = 0.24; torsoGrp.add(glacis);
      for (let bx = -1.65; bx <= 1.65; bx += 0.82) {
        const eraBrick = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.46, 0.24), matEra);
        eraBrick.position.set(bx, 3.06, 2.02); eraBrick.rotation.x = 0.24; torsoGrp.add(eraBrick);
      }
      // Red tactical chest stripe + glowing crimson reactor core slit
      const redStripe = new THREE.Mesh(new THREE.BoxGeometry(4.64, 0.22, 0.14), matRedAccent);
      redStripe.position.set(0, 2.15, 2.10); torsoGrp.add(redStripe);
      const reactorBox = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.68, 0.30), matDark);
      reactorBox.position.set(0, 2.55, 2.02); torsoGrp.add(reactorBox);
      const reactorCore = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.36, 0.14), matReactor);
      reactorCore.position.set(0, 2.55, 2.16); torsoGrp.add(reactorCore);

      // Heavy Rear Diesel-Reactor Pack + Twin Soviet Exhaust Stacks & Antenna Whip
      const backpack = new THREE.Mesh(new THREE.BoxGeometry(3.85, 2.95, 1.68), matArmor);
      backpack.position.set(0, 2.62, -2.02); torsoGrp.add(backpack);
      for (const sx of [-1.25, 1.25]) {
        const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 2.35, 10), matRust);
        stack.position.set(sx, 4.18, -2.28); stack.rotation.x = -0.14; torsoGrp.add(stack);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.18, 10), matDark);
        cap.position.set(sx, 5.34, -2.44); torsoGrp.add(cap);
      }
      const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 3.4, 6), matDark);
      whip.position.set(-1.62, 5.6, -1.72); torsoGrp.add(whip);
      const strobeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), matBeaconRed);
      strobeMesh.position.set(-1.62, 7.35, -1.72); torsoGrp.add(strobeMesh);

      // 3. SHOULDER BM-21 GRAD-STYLE ROCKET LAUNCHER PODS (SCORCHED SOVIET TUBES!)
      const podTips = [];
      const podPivots = [];
      const podFlashes = [];
      for (const sx of [-1, 1]) {
        const podMount = new THREE.Group();
        podMount.position.set(sx * 2.55, 4.42, -0.25);
        torsoGrp.add(podMount);

        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.95, 1.12), matJoint);
        pylon.position.set(0, -0.18, 0); podMount.add(pylon);

        const podPivot = new THREE.Group();
        podPivot.position.set(0, 0.56, 0);
        podMount.add(podPivot);
        podPivots.push(podPivot);

        const podBox = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.38, 2.48), matArmor);
        podPivot.add(podBox);
        // Scorched steel blast collar at the muzzle
        const sootCollar = new THREE.Mesh(new THREE.BoxGeometry(1.74, 1.44, 0.34), matDark);
        sootCollar.position.set(0, 0, 1.14); podPivot.add(sootCollar);

        // Stencil placard on outer side
        const stPl = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 0.92), matStencil);
        stPl.position.set(sx * 0.87, 0.04, 0);
        stPl.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        podPivot.add(stPl);

        // 3x2 recessed Grad launch tubes with crimson warhead tips
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 3; c++) {
            const tx = -0.44 + c * 0.44;
            const ty = -0.26 + r * 0.52;
            const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.30, 8), matTubeIn);
            tube.rotation.x = Math.PI / 2;
            tube.position.set(tx, ty, 1.24);
            podPivot.add(tube);
            const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 7), matWarhead);
            tip.rotation.x = Math.PI / 2;
            tip.position.set(tx, ty, 1.22);
            podPivot.add(tip);
          }
        }

        const tipAnchor = new THREE.Object3D();
        tipAnchor.position.set(0, 0, 1.50);
        podPivot.add(tipAnchor);
        podTips.push(tipAnchor);

        const flash = new THREE.Mesh(new THREE.SphereGeometry(0.95, 8, 8), matFlash);
        flash.position.set(0, 0, 1.65);
        flash.visible = false;
        podPivot.add(flash);
        podFlashes.push(flash);
      }

      // 4. HEAD — SCULPTED SOVIET SSh-40 HELMET + GLOWING CRIMSON VISOR!
      const headGrp = new THREE.Group();
      headGrp.position.set(0, 4.38, 0.22);
      torsoGrp.add(headGrp);

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.84, 0.72, 10), matDark);
      neck.position.y = 0.18; headGrp.add(neck);

      const skull = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.02, 1.48), matDark);
      skull.position.set(0, 0.72, 0.06); headGrp.add(skull);

      // Glowing curved crimson visor slit!
      const visor = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.28, 0.22), matVisor);
      visor.position.set(0, 0.68, 0.78); headGrp.add(visor);
      const visorHot = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.12, 0.26), matVisorHot);
      visorHot.position.set(0, 0.68, 0.80); headGrp.add(visorHot);

      // Rugged Soviet gas-mask / vented chin respirator faceplate
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.44, 0.56), matArmor);
      jaw.position.set(0, 0.34, 0.66); headGrp.add(jaw);
      for (const vx of [-0.36, 0.36]) {
        const filterCan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.34, 8), matDark);
        filterCan.rotation.x = Math.PI / 2;
        filterCan.position.set(vx, 0.32, 0.94); headGrp.add(filterCan);
      }

      // SSh-40 Helmet shell + small painted Red Star on the front dome!
      const ssh40 = new THREE.Mesh(this._ssh40Geo, matHelm);
      ssh40.position.set(0, 0.14, 0.02);
      ssh40.scale.set(1.06, 1.02, 1.06);
      headGrp.add(ssh40);

      const helmStar = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), matEmblem);
      helmStar.position.set(0, 1.42, 1.15);
      helmStar.rotation.x = -0.26;
      headGrp.add(helmStar);

      // 5. HEAVY ARTICULATED ARMS + RED STAR PAULDRONS!
      const arms = [];
      for (const sx of [-1, 1]) {
        const shPivot = new THREE.Group();
        shPivot.position.set(sx * 3.12, 3.68, 0.02);
        torsoGrp.add(shPivot);

        makeJointDrum(0.68, 1.05, shPivot, -sx * 0.25, 0, 0);

        // Rounded Soviet cast-steel pauldron with Red Star & Cyrillic stencil
        const pauldron = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.56, 2.26), matArmor);
        pauldron.position.set(sx * 0.38, 0.22, 0);
        pauldron.rotation.z = -sx * 0.14;
        shPivot.add(pauldron);
        const pauldronTrim = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.18, 2.30), matRedAccent);
        pauldronTrim.position.set(sx * 0.38, -0.44, 0);
        pauldronTrim.rotation.z = -sx * 0.14;
        shPivot.add(pauldronTrim);

        const embPl = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), matEmblem);
        embPl.position.set(sx * 1.16, 0.22, 0);
        embPl.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        shPivot.add(embPl);

        const upperArm = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.24, 1.14), matArmor);
        upperArm.position.set(sx * 0.26, -1.28, 0);
        shPivot.add(upperArm);

        const elPivot = new THREE.Group();
        elPivot.position.set(sx * 0.26, -2.42, 0.08);
        shPivot.add(elPivot);
        makeJointDrum(0.52, 1.18, elPivot, 0, 0, 0);

        const forearm = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.32, 1.28), matArmor);
        forearm.position.set(0, -1.26, 0.06);
        elPivot.add(forearm);
        const cuff = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.42, 1.36), matRust);
        cuff.position.set(0, -2.20, 0.06);
        elPivot.add(cuff);

        // Heavy articulated open hand / fingers (for the "All Clear" wave-through gesture!)
        const handGrp = new THREE.Group();
        handGrp.position.set(0, -2.56, 0.08);
        elPivot.add(handGrp);
        const palm = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.72, 0.56), matDark);
        handGrp.add(palm);
        for (let fi = -1.5; fi <= 1.5; fi += 1.0) {
          const finger = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.58, 0.20), matJoint);
          finger.position.set(fi * 0.22, -0.56, 0.08);
          handGrp.add(finger);
        }
        const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.46, 0.22), matJoint);
        thumb.position.set(-sx * 0.52, -0.20, 0.16);
        thumb.rotation.z = sx * 0.45;
        handGrp.add(thumb);

        arms.push({ shoulder: shPivot, elbow: elPivot, hand: handGrp });
      }

      // 6. ARTICULATED LEGS (MATCHES _solveLegIK L1=2.56, L2=2.44 EXACTLY!)
      const legs = [];
      for (const sx of [-1, 1]) {
        const hipPivot = new THREE.Group();
        hipPivot.position.set(sx * 1.44, -0.40, 0);
        pelvisGrp.add(hipPivot);

        makeJointDrum(0.66, 1.28, hipPivot, -sx * 0.24, 0, 0);
        const thigh = new THREE.Mesh(new THREE.BoxGeometry(1.52, 2.66, 1.72), matArmor);
        thigh.position.set(0, -1.28, 0.06); hipPivot.add(thigh);
        const thighGuard = new THREE.Mesh(new THREE.BoxGeometry(1.60, 1.20, 0.34), matEra);
        thighGuard.position.set(0, -1.18, 0.96); hipPivot.add(thighGuard);

        const kneePivot = new THREE.Group();
        kneePivot.position.set(0, -2.56, 0.04);
        hipPivot.add(kneePivot);
        makeJointDrum(0.60, 1.66, kneePivot, 0, 0, 0);

        const kneeCap = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.92, 0.62), matRust);
        kneeCap.position.set(0, 0.04, 0.88); kneePivot.add(kneeCap);

        const shin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 2.48, 1.88), matArmor);
        shin.position.set(0, -1.22, -0.02); kneePivot.add(shin);
        const calfPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 1.92, 8), matPiston);
        calfPiston.position.set(0, -1.15, -1.04); kneePivot.add(calfPiston);

        const anklePivot = new THREE.Group();
        anklePivot.position.set(0, -2.44, 0.25);
        kneePivot.add(anklePivot);
        makeJointDrum(0.58, 1.84, anklePivot, 0, 0.26, -0.18);

        const foot = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.84, 3.06), matDark);
        foot.position.set(0, 0.0, 0.22); anklePivot.add(foot);
        const footTop = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.40, 2.26), matArmor);
        footTop.position.set(0, 0.50, 0.32); footTop.rotation.x = 0.14; anklePivot.add(footTop);
        for (const tx of [-0.54, 0.54]) {
          const toe = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.60, 1.18), matArmor);
          toe.position.set(tx, -0.04, 1.62); anklePivot.add(toe);
        }
        legs.push({ hip: hipPivot, knee: kneePivot, ankle: anklePivot });
      }

      // ~41.8 METERS TALL (Visibly shorter & stockier than Zolotoy's 68m EINHEIT colossi!)
      const kScale = 3.2;
      rig.scale.setScalar(kScale);
      this.scene.add(root);

      return {
        root, rig, pelvisGrp, torsoGrp, headGrp, arms, legs,
        podTips, podPivots, podFlashes, strobeMesh, matBeaconRed,
        matVisor, matVisorHot,
        isActive: true,
        faction: "krasno",
        mechaScale: kScale,
        flashTimer: 0,
        salvoCd: 0,
        stepPhase: 0,
        lastStepHalf: 0,
        torsoYaw: 0,
        podPitch: 0,
        hornTimer: 0,
        waveTimer: 0,
        _smoothRootY: null
      };
    },

    _buildKrasnoDivision() {
      // 1. KRASNO-01 "Chasovoy" — Permanent HQ East Gate Guard (and rushes to Devil's Plank Bridge for the intro!)
      const k1 = this._buildKrasnoMecha("01");
      k1.id = "krasno_01";
      k1.displayName = 'KRASNO-01 "Chasovoy" (HQ Gate Sentry)';
      k1.isPatrol = false;
      k1.isSentry = true;
      k1.homeX = 185;
      k1.homeZ = 82;
      k1.homeYaw = 1.44;
      k1.gx = k1.homeX;
      k1.gz = k1.homeZ;
      k1.yaw = k1.homeYaw;
      k1.mode = "sentry"; // sentry | engage | victory_horn | intro_rush | intro_salvo | intro_wave | intro_return
      k1._footL = { x: k1.gx, y: 0, z: k1.gz, r: 5.4 };
      k1._footR = { x: k1.gx, y: 0, z: k1.gz, r: 5.4 };
      this.mechas.push(k1);

      // 2. KRASNO-02 "Zastava" — Western Rust Basin / Mt. Vulkan Approach Standing Sentry
      const k2 = this._buildKrasnoMecha("02");
      k2.id = "krasno_02";
      k2.displayName = 'KRASNO-02 "Zastava" (West Basin Sentry)';
      k2.isPatrol = false;
      k2.isSentry = true;
      k2.homeX = -1520;
      k2.homeZ = 520;
      k2.homeYaw = -1.38;
      k2.gx = k2.homeX;
      k2.gz = k2.homeZ;
      k2.yaw = k2.homeYaw;
      k2.mode = "sentry";
      k2._footL = { x: k2.gx, y: 0, z: k2.gz, r: 5.4 };
      k2._footR = { x: k2.gx, y: 0, z: k2.gz, r: 5.4 };
      this.mechas.push(k2);

      // 3. KRASNO-03 "Bogatyr" — Active Walking Rust Basin Perimeter Patrol!
      const k3 = this._buildKrasnoMecha("03");
      k3.id = "krasno_03";
      k3.displayName = 'KRASNO-03 "Bogatyr" (Basin Patrol)';
      k3.isPatrol = true;
      k3.isSentry = false;
      // Wide dry-land perimeter loop encircling Kamenka-Central HQ (stays clear of HQ city core & river bridge)
      k3.patrolWaypoints = [
        [-950, -980],
        [120,  -1180],
        [980,  -780],
        [1040,  760],
        [260,   1240],
        [-780,  1120],
        [-1320, 260],
        [-1240, -560]
      ];
      k3.gx = k3.patrolWaypoints[0][0];
      k3.gz = k3.patrolWaypoints[0][1];
      k3.yaw = 0.8;
      k3.mode = "patrol"; // patrol | sprint | engage | victory_horn | returning
      k3._footL = { x: k3.gx, y: 0, z: k3.gz, r: 5.4 };
      k3._footR = { x: k3.gx, y: 0, z: k3.gz, r: 5.4 };
      this.mechas.push(k3);
    },

    getKrasnoMecha(id) {
      return this.mechas.find((m) => m.id === id) || null;
    },

    // Fire a Soviet Grad crimson-orange rocket salvo from a Krasno-Division mecha!
    _fireKrasnoGradVolley(mecha, targetX, targetY, targetZ, audio, particles, count = 8) {
      mecha.root.updateMatrixWorld(true);
      mecha.flashTimer = 0.45;
      const tipW = new THREE.Vector3();
      for (let i = 0; i < count; i++) {
        const pod = mecha.podTips[i % 2];
        pod.getWorldPosition(tipW);
        const sx = tipW.x + this.world.originX;
        const sy = tipW.y;
        const sz = tipW.z + this.world.originZ;
        const spreadX = (Math.random() - 0.5) * 18;
        const spreadZ = (Math.random() - 0.5) * 18;
        const dx = (targetX + spreadX) - sx;
        const dy = (targetY + 4.5) - sy;
        const dz = (targetZ + spreadZ) - sz;
        const dist = Math.max(12, Math.hypot(dx, dy, dz));
        const spd = 185 + Math.random() * 45;
        const mesh = new THREE.Mesh(this._rocketGeo, new THREE.MeshBasicMaterial({ color: 0xff3b2f }));
        mesh.scale.setScalar(0.68);
        mesh.rotation.x = Math.PI / 2;
        const grp = new THREE.Group();
        grp.add(mesh);
        this.scene.add(grp);
        this.rockets.push({
          grp, gx: sx, gy: sy, gz: sz,
          vx: (dx / dist) * spd, vy: (dy / dist) * spd + 12, vz: (dz / dist) * spd,
          life: Math.min(6.5, dist / spd + 0.35),
          isKrasno: true
        });
        if (particles) {
          particles.emitCrashBurst(sx, sy, sz, 1.5, "rock", "clear");
        }
      }
      if (audio && audio.playTank125mmBlast) audio.playTank125mmBlast(125);
    },

    // Detect Klaxon Stalker OR Skinwalker threatening a player near a Krasno-Division mecha!
    _detectBasinCryptidThreat(m, cryptids, skinwalker) {
      const detectR = m.isPatrol ? 1350 : 620;
      // 1. Klaxon Stalker (Sirenhead) — highest priority!
      if (cryptids && cryptids.sirenhead) {
        const sh = cryptids.sirenhead;
        const activeSh = !sh.introScripted && (sh.state === "stalk" || sh.state === "strike" || sh.state === "confused" || sh.state === "patrol");
        if (activeSh) {
          const dSh = Math.hypot(sh.gx - m.gx, sh.gz - m.gz);
          if (dSh < detectR) {
            return { kind: "sirenhead", label: "KLAXON STALKER", obj: sh, gx: sh.gx, gy: sh.gy + 6.5, gz: sh.gz, dist: dSh };
          }
        }
      }
      // 2. Skinwalker!
      if (skinwalker && (skinwalker.state === "disguised" || skinwalker.state === "stalk" || skinwalker.state === "grab")) {
        const dSw = Math.hypot(skinwalker.gx - m.gx, skinwalker.gz - m.gz);
        if (dSw < (m.isPatrol ? 1150 : 520)) {
          return { kind: "skinwalker", label: "SKINWALKER", obj: skinwalker, gx: skinwalker.gx, gy: skinwalker.gy + 1.8, gz: skinwalker.gz, dist: dSw };
        }
      }
      return null;
    },

    // Update all 3 Krasno-Division Soviet Mechas (called inside SavannaMechaManager.update)
    _updateKrasnoMechas(dt, playerGx, playerGz, cryptids, skinwalker, particles, audio, ui, seaL) {
      let maxActiveProx = 0, maxStride = 0, anyEngaging = false;

      for (let i = 0; i < this.mechas.length; i++) {
        const m = this.mechas[i];
        if (m.faction !== "krasno") continue;

        const sc = m.mechaScale || 3.2;
        if (m.salvoCd > 0) m.salvoCd = Math.max(0, m.salvoCd - dt);
        if (m.flashTimer > 0) m.flashTimer = Math.max(0, m.flashTimer - dt);

        const dP = Math.hypot(m.gx - playerGx, m.gz - playerGz);
        m.root.visible = dP < 9500;
        if (dP < 550) maxActiveProx = Math.max(maxActiveProx, Math.pow(1.0 - dP / 550, 1.25));

        let isMoving = false;
        let isSprinting = false;
        let isEngaging = false;
        let isWaving = false;
        let lookWorldX = null, lookWorldZ = null;

        // ------------------------------------------------------------------
        // A. SCRIPTED BRIDGE INTRO CHOREOGRAPHY (KRASNO-01 "Chasovoy")
        // ------------------------------------------------------------------
        if (m.introState) {
          const st = m.introState;
          if (st.phase === "rush") {
            const dx = st.targetX - m.gx, dz = st.targetZ - m.gz;
            const d = Math.hypot(dx, dz);
            if (d > 6.5) {
              isMoving = true;
              isSprinting = true;
              const spd = st.rushSpeed || 58.0;
              m.gx += (dx / d) * Math.min(d, spd * dt);
              m.gz += (dz / d) * Math.min(d, spd * dt);
              const tYaw = Math.atan2(dx, dz);
              let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
              m.yaw += dy * Math.min(1, dt * 6.5);
            } else {
              st.arrived = true;
              isMoving = false;
              const tYaw = Math.atan2((st.aimX || 442) - m.gx, (st.aimZ || -30) - m.gz);
              let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
              m.yaw += dy * Math.min(1, dt * 5.0);
            }
          } else if (st.phase === "salvo") {
            isMoving = false;
            isEngaging = true;
            lookWorldX = st.aimX; lookWorldZ = st.aimZ;
            const tYaw = Math.atan2(st.aimX - m.gx, st.aimZ - m.gz);
            let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
            m.yaw += dy * Math.min(1, dt * 4.5);
          } else if (st.phase === "wave") {
            isMoving = false;
            isWaving = true;
            m.waveTimer = (m.waveTimer || 0) + dt;
            lookWorldX = st.playerX; lookWorldZ = st.playerZ;
            const tYaw = Math.atan2(st.playerX - m.gx, st.playerZ - m.gz);
            let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
            m.yaw += dy * Math.min(1, dt * 3.2);
          } else if (st.phase === "return") {
            const dx = m.homeX - m.gx, dz = m.homeZ - m.gz;
            const d = Math.hypot(dx, dz);
            if (d > 5.0) {
              isMoving = true;
              const spd = 24.0;
              m.gx += (dx / d) * Math.min(d, spd * dt);
              m.gz += (dz / d) * Math.min(d, spd * dt);
              const tYaw = Math.atan2(dx, dz);
              let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
              m.yaw += dy * Math.min(1, dt * 4.0);
            } else {
              m.gx = m.homeX; m.gz = m.homeZ;
              m.introState = null;
              m.mode = "sentry";
            }
          }
        }
        // ------------------------------------------------------------------
        // B. LIVE PERIMETER PATROL & THREAT REACTION (KRASNO-03 "Bogatyr")
        // ------------------------------------------------------------------
        else if (m.isPatrol) {
          const threat = this._detectBasinCryptidThreat(m, cryptids, skinwalker);
          const wps = m.patrolWaypoints;
          const patrolSpd = 12.5;
          let totalLen = 0;
          const segLens = [];
          for (let k = 0; k < wps.length; k++) {
            const a = wps[k], b = wps[(k + 1) % wps.length];
            const sl = Math.hypot(b[0] - a[0], b[1] - a[1]);
            segLens.push(sl); totalLen += sl;
          }
          const cycleSec = Math.max(10, totalLen / patrolSpd);
          let walkDist = (this._patrolTime % cycleSec) * patrolSpd;
          let segIdx = 0;
          while (segIdx < segLens.length - 1 && walkDist > segLens[segIdx]) {
            walkDist -= segLens[segIdx]; segIdx++;
          }
          const wpA = wps[segIdx], wpB = wps[(segIdx + 1) % wps.length];
          const frac = segLens[segIdx] > 1 ? (walkDist / segLens[segIdx]) : 0;
          const patrolX = wpA[0] + (wpB[0] - wpA[0]) * frac;
          const patrolZ = wpA[1] + (wpB[1] - wpA[1]) * frac;
          const patrolYaw = Math.atan2(wpB[0] - wpA[0], wpB[1] - wpA[1]);

          if (threat) {
            const dTh = Math.hypot(threat.gx - m.gx, threat.gz - m.gz);
            lookWorldX = threat.gx; lookWorldZ = threat.gz;
            if (dTh > 240) {
              if (m.mode !== "sprint" && ui && dP < 2600) {
                ui.toast(`🚨 ${m.displayName} DETECTED ${threat.label} — INTERCEPTING!`, true);
              }
              m.mode = "sprint";
              isMoving = true; isSprinting = true;
              const spd = 48.0;
              m.gx += ((threat.gx - m.gx) / dTh) * Math.min(dTh - 160, spd * dt);
              m.gz += ((threat.gz - m.gz) / dTh) * Math.min(dTh - 160, spd * dt);
              const tYaw = Math.atan2(threat.gx - m.gx, threat.gz - m.gz);
              let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
              m.yaw += dy * Math.min(1, dt * 5.0);
            } else {
              m.mode = "engage";
              isMoving = false; isEngaging = true;
              const tYaw = Math.atan2(threat.gx - m.gx, threat.gz - m.gz);
              let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
              m.yaw += dy * Math.min(1, dt * 3.5);
              if (m.salvoCd <= 0) {
                m.salvoCd = 4.2;
                this._fireKrasnoGradVolley(m, threat.gx, threat.gy, threat.gz, dP < 2500 ? audio : null, particles, 6);
                this._applyKrasnoThreatRepel(m, threat, audio, ui, dP);
              }
            }
          } else if (m.mode === "sprint" || m.mode === "engage") {
            m.mode = "victory_horn";
            m.hornTimer = 3.2;
            if (audio && audio.playMechaVictoryHorn && dP < 2800) {
              audio.playMechaVictoryHorn(Math.max(0.22, Math.min(1.0, 1.0 - dP / 2800)));
            }
            if (ui && dP < 2600) ui.toast(`📯 ${m.displayName}: PERIMETER CLEAR! Resuming Rust Basin patrol.`);
          } else if (m.mode === "victory_horn") {
            m.hornTimer -= dt;
            if (m.hornTimer <= 0) m.mode = "returning";
          } else if (m.mode === "returning") {
            const dRet = Math.hypot(patrolX - m.gx, patrolZ - m.gz);
            if (dRet < 35) {
              m.mode = "patrol";
            } else {
              isMoving = true;
              const retSpd = 22.0;
              m.gx += ((patrolX - m.gx) / dRet) * Math.min(dRet, retSpd * dt);
              m.gz += ((patrolZ - m.gz) / dRet) * Math.min(dRet, retSpd * dt);
              const tYaw = Math.atan2(patrolX - m.gx, patrolZ - m.gz);
              let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
              m.yaw += dy * Math.min(1, dt * 3.0);
            }
          } else {
            isMoving = true;
            m.gx = patrolX; m.gz = patrolZ;
            let dy = patrolYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
            m.yaw += dy * Math.min(1, dt * 2.2);
          }
        }
        // ------------------------------------------------------------------
        // C. STANDING ALERT SENTRIES (KRASNO-01 at HQ Gate, KRASNO-02 West)
        // ------------------------------------------------------------------
        else {
          const threat = this._detectBasinCryptidThreat(m, cryptids, skinwalker);
          if (threat) {
            isEngaging = true;
            lookWorldX = threat.gx; lookWorldZ = threat.gz;
            if (m.mode !== "engage") {
              m.mode = "engage";
              if (audio && audio.playMechaVictoryHorn && dP < 2400) {
                audio.playMechaVictoryHorn(Math.max(0.25, Math.min(0.95, 1.0 - dP / 2400)));
              }
              if (ui && dP < 2200) {
                ui.toast(`🚨 ${m.displayName} LOCKED ONTO ${threat.label} — FIRING GRAD SALVO!`, true);
              }
            }
            if (m.salvoCd <= 0) {
              m.salvoCd = 4.4;
              this._fireKrasnoGradVolley(m, threat.gx, threat.gy, threat.gz, dP < 2400 ? audio : null, particles, 6);
              this._applyKrasnoThreatRepel(m, threat, audio, ui, dP);
            }
          } else {
            if (m.mode === "engage") {
              m.mode = "victory_horn";
              m.hornTimer = 2.6;
            } else if (m.mode === "victory_horn") {
              m.hornTimer -= dt;
              if (m.hornTimer <= 0) m.mode = "sentry";
            }
            // Gently return facing to homeYaw when idle
            let dy = (m.homeYaw || 0) - m.yaw;
            while (dy > Math.PI) dy -= Math.PI * 2;
            while (dy < -Math.PI) dy += Math.PI * 2;
            m.yaw += dy * Math.min(1, dt * 1.4);
          }
        }

        if (isEngaging) anyEngaging = true;

        // ------------------------------------------------------------------
        // D. 2-BONE TERRAIN-ADAPTIVE IK, FOOTSTEPS, GESTURE & VISOR PULSE
        // ------------------------------------------------------------------
        const cadence = isSprinting ? 4.8 : (isMoving ? 1.55 : 0.0);
        m.stepPhase += dt * cadence;
        const ph = m.stepPhase;
        const sL = isMoving ? Math.sin(ph) : 0.16;
        const sR = isMoving ? Math.sin(ph + Math.PI) : -0.16;
        const liftL = isMoving ? Math.max(0, Math.cos(ph)) : 0;
        const liftR = isMoving ? Math.max(0, Math.cos(ph + Math.PI)) : 0;
        maxStride = Math.max(maxStride, isSprinting ? 0.95 : (isMoving ? Math.abs(Math.cos(ph)) * 0.65 : (isEngaging ? 0.35 : 0.08)));

        const strideAmp = isSprinting ? 2.4 : 1.75;
        const zL = sL * strideAmp;
        const zR = sR * strideAmp;
        const sinY = Math.sin(m.yaw), cosY = Math.cos(m.yaw);

        const lFootWx = m.gx + (-1.44 * cosY + zL * sinY) * sc;
        const lFootWz = m.gz + ( 1.44 * sinY + zL * cosY) * sc;
        const rFootWx = m.gx + ( 1.44 * cosY + zR * sinY) * sc;
        const rFootWz = m.gz + (-1.44 * sinY + zR * cosY) * sc;

        m._ikGroundCd = (m._ikGroundCd || 0) - dt;
        if (!m._cachedGL || !m._cachedGR || m._ikGroundCd <= 0) {
          m._ikGroundCd = dP > 750 ? 0.25 : 0.05;
          m._cachedGL = this._sampleGroundAndSlope(lFootWx, lFootWz, m.yaw, seaL + 0.2);
          m._cachedGR = this._sampleGroundAndSlope(rFootWx, rFootWz, m.yaw, seaL + 0.2);
        }
        const gL = m._cachedGL, gR = m._cachedGR;
        const targetRootY = Math.min(gL.h, gR.h);
        if (m._smoothRootY === null || Math.abs(targetRootY - m._smoothRootY) > 18) m._smoothRootY = targetRootY;
        else m._smoothRootY += (targetRootY - m._smoothRootY) * Math.min(1, dt * (isSprinting ? 16 : 9));
        m._rootY = m._smoothRootY;

        if (m.root.visible) {
          this.world.toLocal(m.gx, m._smoothRootY, m.gz, m.root.position);
          m.root.rotation.y = m.yaw;
        }

        const gWeightL = Math.max(0, 1.0 - liftL * 2.2);
        const gWeightR = Math.max(0, 1.0 - liftR * 2.2);
        const liftH = isSprinting ? 1.85 : 1.35;
        const ankleLocalYL = (gL.h - m._smoothRootY) / sc + 0.48 + Math.pow(liftL, 0.85) * liftH;
        const ankleLocalYR = (gR.h - m._smoothRootY) / sc + 0.48 + Math.pow(liftR, 0.85) * liftH;
        const stanceAnkleY = (liftL < liftR) ? ((gL.h - m._smoothRootY) / sc + 0.48) : ((gR.h - m._smoothRootY) / sc + 0.48);
        const minFootAnkleY = Math.min((gL.h - m._smoothRootY) / sc, (gR.h - m._smoothRootY) / sc) + 0.48;
        const breathe = Math.sin(this._headScanT * 1.4 + i * 2.1) * 0.05;
        const pelvY = Math.min(minFootAnkleY + 4.90, stanceAnkleY + (isSprinting ? 4.45 : 4.76) + (isMoving ? Math.abs(Math.sin(ph)) * 0.22 : breathe));
        m.pelvisGrp.position.y = pelvY;
        m.pelvisGrp.rotation.z = isMoving ? sL * (isSprinting ? 0.10 : 0.055) : 0;
        m.pelvisGrp.rotation.x = isSprinting ? 0.20 : 0.02;

        this._solveLegIK(m.legs[0], zL, ankleLocalYL - (pelvY - 0.40), gL.pitch, gL.roll, gWeightL);
        this._solveLegIK(m.legs[1], zR, ankleLocalYR - (pelvY - 0.40), gR.pitch, gR.roll, gWeightR);

        // Torso tracking + Head scan + Arm wave gesture!
        if (lookWorldX !== null && lookWorldZ !== null) {
          const worldBear = Math.atan2(lookWorldX - m.gx, lookWorldZ - m.gz);
          let relBear = worldBear - m.yaw;
          while (relBear > Math.PI) relBear -= Math.PI * 2;
          while (relBear < -Math.PI) relBear += Math.PI * 2;
          relBear = Math.max(-1.25, Math.min(1.25, relBear));
          m.torsoYaw += (relBear - m.torsoYaw) * Math.min(1, dt * 4.2);
          m.headGrp.rotation.y += (0 - m.headGrp.rotation.y) * Math.min(1, dt * 5.0);
          m.headGrp.rotation.x += ((isWaving ? 0.16 : 0.0) - m.headGrp.rotation.x) * Math.min(1, dt * 4.0);
        } else {
          const idleTorso = isMoving ? -sL * 0.08 : Math.sin(this._headScanT * 0.28 + i) * 0.14;
          m.torsoYaw += (idleTorso - m.torsoYaw) * Math.min(1, dt * 2.5);
          m.headGrp.rotation.y = isSprinting ? 0 : Math.sin(this._headScanT * 0.55 + i * 1.7) * 0.42;
          m.headGrp.rotation.x += ((m.mode === "victory_horn" ? -0.20 : 0.04) - m.headGrp.rotation.x) * Math.min(1, dt * 3.5);
        }
        m.torsoGrp.rotation.y = m.torsoYaw;
        m.torsoGrp.rotation.x = (isSprinting ? 0.22 : 0.04) + (isMoving ? Math.abs(Math.cos(ph)) * 0.05 : 0);
        m.torsoGrp.rotation.z = isMoving ? -sL * 0.04 : 0;

        // Arm animation: dramatic open-palm "All Clear / Proceed" wave-through gesture!
        const armSw = isSprinting ? 0.68 : 0.30;
        if (isWaving) {
          // Left arm braced steadily at side; Right arm lifts high and sweeps smoothly toward Outpost East!
          const wT = m.waveTimer || 0;
          const waveSweep = Math.sin(wT * 2.6) * 0.42;
          m.arms[0].shoulder.rotation.x += (-0.18 - m.arms[0].shoulder.rotation.x) * Math.min(1, dt * 5);
          m.arms[0].shoulder.rotation.z += (0.08 - m.arms[0].shoulder.rotation.z) * Math.min(1, dt * 5);
          m.arms[0].elbow.rotation.x += (-0.32 - m.arms[0].elbow.rotation.x) * Math.min(1, dt * 5);

          m.arms[1].shoulder.rotation.x += (-1.55 - m.arms[1].shoulder.rotation.x) * Math.min(1, dt * 4.5);
          m.arms[1].shoulder.rotation.z += (-0.42 + waveSweep - m.arms[1].shoulder.rotation.z) * Math.min(1, dt * 5.0);
          m.arms[1].elbow.rotation.x += (-0.65 - m.arms[1].elbow.rotation.x) * Math.min(1, dt * 4.5);
        } else {
          m.arms[0].shoulder.rotation.x = isMoving ? sL * armSw : -0.12;
          m.arms[0].shoulder.rotation.z = 0.06;
          m.arms[0].elbow.rotation.x = isSprinting ? -0.95 : (-0.30 - Math.max(0, -sL) * 0.24);
          m.arms[1].shoulder.rotation.x = isMoving ? sR * armSw : -0.12;
          m.arms[1].shoulder.rotation.z = -0.06;
          m.arms[1].elbow.rotation.x = isSprinting ? -0.95 : (-0.30 - Math.max(0, -sR) * 0.24);
        }

        // Rocket pods pitch up during engagement
        const targetPodP = isEngaging ? -0.24 : 0.0;
        m.podPitch += (targetPodP - m.podPitch) * Math.min(1, dt * 4.5);
        for (const pp of m.podPivots) pp.rotation.x = m.podPitch;
        for (const pf of m.podFlashes) pf.visible = m.flashTimer > 0;
        if (m.strobeMesh) m.strobeMesh.visible = (Math.floor(this._headScanT * (isSprinting || isEngaging ? 6.0 : 1.5)) % 2 === 0);

        // Visor brightness pulse during engagement or wave-through!
        if (m.matVisorHot) {
          const pulse = (isEngaging || isWaving) ? (0.5 + 0.5 * Math.sin(this._headScanT * 10.0)) : 0.0;
          m.matVisorHot.color.setHex(pulse > 0.55 ? 0xffffff : 0xff8a8a);
        }

        // Thunderous footsteps & ground dust when walking/rushing!
        let plantedLeft = false, plantedRight = false;
        if (isMoving) {
          const halfIdx = Math.floor((ph + Math.PI * 0.5) / Math.PI);
          if (halfIdx !== m.lastStepHalf) {
            m.lastStepHalf = halfIdx;
            plantedLeft = (halfIdx % 2 === 0);
            plantedRight = !plantedLeft;
            if (dP < 1100) {
              const prox = Math.max(0, 1.0 - dP / 1100);
              this.cameraShakeOut = Math.max(this.cameraShakeOut, prox * (isSprinting ? 0.78 : 0.52));
              if (audio && audio.playMechaFootstep) audio.playMechaFootstep(prox * 0.85, isSprinting);
            }
            if (particles && dP < 2400) {
              const fx = plantedLeft ? lFootWx : rFootWx;
              const fz = plantedLeft ? lFootWz : rFootWz;
              const fy = plantedLeft ? gL.h : gR.h;
              this._emitBehemothFootDust(fx, fy, fz, particles, isSprinting);
            }
          }
        }
        m._footL = { x: lFootWx, y: gL.h, z: lFootWz, r: 5.4, justPlanted: plantedLeft || (liftL < 0.06 && isMoving) };
        m._footR = { x: rFootWx, y: gR.h, z: rFootWz, r: 5.4, justPlanted: plantedRight || (liftR < 0.06 && isMoving) };
      }

      return { activeProx: maxActiveProx, strideEffort: maxStride, isEngaging: anyEngaging };
    },

    _applyKrasnoThreatRepel(m, threat, audio, ui, dP) {
      if (threat.kind === "sirenhead" && threat.obj) {
        const sh = threat.obj;
        sh.state = "recoil";
        sh.recoilTimer = 2.4;
        sh.fleeTimer = 24.0;
        sh.disengageTimer = 22.0;
        if (audio && dP < 1600) audio.playCryptidSound("sirenhead");
        if (ui && dP < 1800) ui.toast(`🚀 ${m.displayName} DROVE BACK THE KLAXON STALKER!`);
      } else if (threat.kind === "skinwalker" && threat.obj && threat.obj.repel) {
        threat.obj.repel(dP < 1600 ? audio : null);
        if (ui && dP < 1800) ui.toast(`🚀 ${m.displayName} VAPORIZED THE SKINWALKER'S AMBUSH — IT FLED!`);
      }
    }
  });
})();
