// ============================================================================
// js/ai_fortress_iron_citadel.js — BASTION-140: IRON CITADEL ($7,000,000 RAID)
// Museum-grade detailed 3D builders & combat AI extensions for KK.AiFortressSystem:
//   • S-400 "Triumf" Long-Range High-Altitude Radar SAM Batteries (6.8 km umbrella)
//   • Pantsir-S1 / Kortik CIWS Point-Defense Domes (actively shoot down incoming AGMs/bombs/rockets!)
//   • Central Early-Warning Phased-Array Radar Dome (destroying halves S-400 range)
//   • Krasukha-4 Electronic Warfare Jammer Spire (jams player radar lock > 2.4 km; Home-on-Jam beacon)
//   • Upgraded 3-Tier Visual & Functional UCAV Drones (Tier 1 Orlan-X, Tier 2 Okhotnik-S, Tier 3 Reaper-X)
//   • Scrambled Ace Interceptor Wing (Su-57 / MiG-31M-style jets with FULL module damage, flares & 12 km pursuit)
//   • DEFCON 3 -> 2 -> 1 Escalation, Naval Corvettes, Plateau Garrison Tanks & 10s $7,000,000 Vault Extraction
// ============================================================================
window.KK = window.KK || {};

(function () {
  "use strict";
  if (!KK.AiFortressSystem) return;

  Object.assign(KK.AiFortressSystem.prototype, {
    // ========================================================================
    // 1. DETAILED 3D INSTALLATION BUILDERS (Matches WWII Flak / Coastal detail)
    // ========================================================================
    _buildCitadelInstallationGeometry(kind, turret, barrelPiv, muzzleTips, muzzleFlashes, barrelMeshes, mats) {
      const { matConc, matConcDk, matArmor, matGun, matRust, matRed, matAmber, matCyan, matMuzzleFlash, matSlitVoid } = mats;
      let radarDish = null;
      let statusLed = null;
      let emitterRing = null;

      if (kind === "s400") {
        // S-400 "Triumf" Heavy Long-Range SAM Launcher: Armored TEL Deck + 4 Ribbed Vertical/Erected Canisters + 92N6E Grave Stone Radar
        const deck = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.4, 17.5), matArmor);
        deck.position.y = 1.4; turret.add(deck);
        // Stabilizer outrigger jacks
        for (const sx of [-6.4, 6.4]) {
          for (const sz of [-6.2, 5.8]) {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 1.6), matRust);
            leg.position.set(sx, 0.9, sz); turret.add(leg);
            const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.45, 8), matConcDk);
            pad.position.set(sx, 0.2, sz); turret.add(pad);
          }
        }
        // Armored fire-control cab at front
        const cab = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.6, 4.8), matArmor);
        cab.position.set(0, 4.2, 6.0); turret.add(cab);
        const cabSlit = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.1, 0.4), matSlitVoid);
        cabSlit.position.set(0, 4.7, 8.42); turret.add(cabSlit);
        // Side equipment lockers & generator vents
        for (const sx of [-5.9, 5.9]) {
          const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 7.6), matConcDk);
          box.position.set(sx, 3.2, -0.8); turret.add(box);
        }

        // Hydraulic erector cradle + 4 colossal ribbed 40N6 launch canisters
        barrelPiv.position.set(0, 3.2, -3.5);
        const cradle = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.4, 10.5), matRust);
        cradle.position.set(0, 0.6, 1.8); barrelPiv.add(cradle);
        for (const sx of [-3.6, 3.6]) {
          const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 6.8, 8), matGun);
          ram.position.set(sx, 2.6, 3.6); ram.rotation.x = 0.48; barrelPiv.add(ram);
        }
        const tubeX = [-2.85, -0.95, 0.95, 2.85];
        for (let t = 0; t < 4; t++) {
          const sx = tubeX[t];
          const cGrp = new THREE.Group();
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 13.8, 12), matArmor);
          tube.rotation.x = Math.PI * 0.5;
          tube.position.set(sx, 2.1, 2.8);
          cGrp.add(tube);
          // Structural reinforcement ribs + tactical crimson stripe
          for (const rz of [-2.2, 1.8, 5.8, 8.8]) {
            const rib = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.11, 6, 12), matGun);
            rib.position.set(sx, 2.1, rz);
            cGrp.add(rib);
          }
          const band = new THREE.Mesh(new THREE.CylinderGeometry(0.89, 0.89, 0.75, 12), matRed);
          band.rotation.x = Math.PI * 0.5; band.position.set(sx, 2.1, 7.2); cGrp.add(band);
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.86, 0.45, 12), matRust);
          cap.rotation.x = Math.PI * 0.5; cap.position.set(sx, 2.1, 9.75); cGrp.add(cap);

          const flash = new THREE.Mesh(new THREE.ConeGeometry(1.55, 5.2, 8), matMuzzleFlash);
          flash.rotation.x = Math.PI * 0.5; flash.position.set(sx, 2.1, 12.2);
          flash.visible = false;
          cGrp.add(flash);
          muzzleFlashes.push(flash);

          const tip = new THREE.Object3D();
          tip.position.set(sx, 2.1, 10.2);
          cGrp.add(tip);
          muzzleTips.push(tip);
          barrelPiv.add(cGrp);
          barrelMeshes.push(cGrp);
        }
        // Erected steeply skyward by default (high-altitude SAM posture!)
        barrelPiv.rotation.x = -0.92;

        // 92N6E "Grave Stone" Phased-Array Engagement Radar on elevated mast
        radarDish = new THREE.Group();
        radarDish.position.set(0, 7.6, 5.8);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.95, 3.6, 8), matGun);
        mast.position.y = 0.8; radarDish.add(mast);
        const panel = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.8, 0.75), matConc);
        panel.position.set(0, 3.4, 0.4); panel.rotation.x = -0.28; radarDish.add(panel);
        const face = new THREE.Mesh(new THREE.BoxGeometry(4.9, 3.1, 0.25), matRust);
        face.position.set(0, 3.4, 0.78); face.rotation.x = -0.28; radarDish.add(face);
        const feed = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.4, 8), matGun);
        feed.rotation.x = Math.PI * 0.5; feed.position.set(0, 3.2, 1.75); radarDish.add(feed);
        turret.add(radarDish);

        statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.75, 8, 8), matRed);
        statusLed.position.set(0, 12.4, 5.8); turret.add(statusLed);

      } else if (kind === "ciws") {
        // Pantsir-S1 / Kortik CIWS Point-Defense Dome: Armored Turret + Twin Dual-30mm Rotary Cannons + 12 Interceptor Tubes + Tracking Radome
        const ringBase = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 6.2, 2.4, 10), matConcDk);
        ringBase.position.y = 1.2; turret.add(ringBase);
        const house = new THREE.Mesh(new THREE.BoxGeometry(7.8, 4.4, 8.6), matArmor);
        house.position.set(0, 4.4, -0.4); turret.add(house);
        // Sloped side armor plates + cooling louvers
        for (const sx of [-4.2, 4.2]) {
          const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.6, 7.2), matConc);
          cheek.position.set(sx, 4.2, -0.2); turret.add(cheek);
        }
        // Flanking 6-tube 57E6 interceptor pods (12 tubes total!)
        for (const sx of [-5.4, 5.4]) {
          const podMount = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.8, 5.2), matRust);
          podMount.position.set(sx, 5.0, -0.5); podMount.rotation.x = -0.22; turret.add(podMount);
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 2; c++) {
              const mTube = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 5.6, 8), matGun);
              mTube.rotation.x = Math.PI * 0.5 - 0.22;
              mTube.position.set(sx + (c - 0.5) * 0.65, 4.1 + r * 0.88, -0.3);
              turret.add(mTube);
            }
          }
        }
        // Twin dual-barrel 30mm 2A38M autocannons on rapid-slew elevation mount
        barrelPiv.position.set(0, 4.8, 3.2);
        const mant = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.8, 2.4), matGun);
        barrelPiv.add(mant);
        for (const sx of [-2.85, 2.85]) {
          const bGroup = new THREE.Group();
          const housing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.55, 2.8), matArmor);
          housing.position.set(sx, 0, 1.2); bGroup.add(housing);
          // Dual stacked 30mm barrels with perforated cooling shrouds
          for (const by of [-0.36, 0.36]) {
            const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.6, 8), matRust);
            shroud.rotation.x = Math.PI * 0.5; shroud.position.set(sx, by, 3.6); bGroup.add(shroud);
            const bbl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 6.2, 8), matGun);
            bbl.rotation.x = Math.PI * 0.5; bbl.position.set(sx, by, 6.8); bGroup.add(bbl);
          }
          const flash = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.4, 7), matMuzzleFlash);
          flash.rotation.x = Math.PI * 0.5; flash.position.set(sx, 0, 10.6);
          flash.visible = false;
          bGroup.add(flash);
          muzzleFlashes.push(flash);

          const tip = new THREE.Object3D(); tip.position.set(sx, 0, 10.0); bGroup.add(tip);
          muzzleTips.push(tip);
          barrelPiv.add(bGroup);
          barrelMeshes.push(bGroup);
        }
        // Iconic white-gray spherical CIWS tracking radome + rotating top acquisition bar
        const domeMat = new THREE.MeshStandardMaterial({ color: 0xb8c0c8, roughness: 0.45, metalness: 0.25 });
        const dome = new THREE.Mesh(new THREE.SphereGeometry(2.35, 14, 12), domeMat);
        dome.position.set(0, 7.6, 0.4); turret.add(dome);
        const eoBall = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), matGun);
        eoBall.position.set(2.4, 7.1, 2.5); turret.add(eoBall);
        const eoLens = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), matCyan);
        eoLens.position.set(2.4, 7.1, 3.25); turret.add(eoLens);

        radarDish = new THREE.Group();
        radarDish.position.set(0, 10.3, -1.2);
        const rPost = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.4, 8), matGun);
        radarDish.add(rPost);
        const rBar = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.35, 0.55), matArmor);
        rBar.position.y = 1.05; radarDish.add(rBar);
        turret.add(radarDish);

        statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.58, 8, 8), matCyan);
        statusLed.position.set(0, 12.1, -1.2); turret.add(statusLed);

      } else if (kind === "radar") {
        // Central Early-Warning "Voronezh / Nebo-M" Phased-Array Radar Dome (tall armored tower + giant rotating dual array!)
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 7.8, 12.5, 10), matConc);
        tower.position.y = 6.25; turret.add(tower);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 6.2, 1.8, 10), matArmor);
        collar.position.y = 12.8; turret.add(collar);
        // Perimeter catwalk ring + cooling generator pods
        const walk = new THREE.Mesh(new THREE.TorusGeometry(6.9, 0.42, 6, 16), matRust);
        walk.rotation.x = Math.PI * 0.5; walk.position.y = 11.8; turret.add(walk);
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2 + 0.4;
          const gen = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.2, 3.2), matConcDk);
          gen.position.set(Math.sin(a) * 7.4, 2.1, Math.cos(a) * 7.4);
          turret.add(gen);
        }
        // Giant rotating radar gantry + geodesic dome + massive phased-array wing
        radarDish = new THREE.Group();
        radarDish.position.set(0, 14.5, 0);
        const domeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.42, metalness: 0.18 });
        const radome = new THREE.Mesh(new THREE.IcosahedronGeometry(4.2, 1), domeMat);
        radome.position.y = 2.6; radarDish.add(radome);
        const mainArray = new THREE.Mesh(new THREE.BoxGeometry(16.5, 5.2, 1.1), matArmor);
        mainArray.position.set(0, 7.4, 0); radarDish.add(mainArray);
        const arrayFace = new THREE.Mesh(new THREE.BoxGeometry(15.2, 4.2, 0.35), matRust);
        arrayFace.position.set(0, 7.4, 0.62); radarDish.add(arrayFace);
        for (let sx = -6.5; sx <= 6.5; sx += 2.6) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.4, 1.45), matGun);
          rib.position.set(sx, 7.4, 0); radarDish.add(rib);
        }
        const topIff = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.1, 0.65), matGun);
        topIff.position.set(0, 10.7, 0); radarDish.add(topIff);
        turret.add(radarDish);

        statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), matAmber);
        statusLed.position.set(0, 26.8, 0); turret.add(statusLed);

      } else if (kind === "ew") {
        // "Krasukha-4" Electronic Warfare Jammer Spire: Armored Shelter + 3 Parabolic Dishes + Pulsing Microwave Rings
        const bunker = new THREE.Mesh(new THREE.BoxGeometry(11.5, 5.4, 11.5), matConcDk);
        bunker.position.y = 2.7; turret.add(bunker);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1.2, 12.6), matArmor);
        roof.position.y = 5.8; turret.add(roof);
        // Cooling fins & power conduits
        for (const sx of [-6.0, 6.0]) {
          const rad = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.6, 6.8), matRust);
          rad.position.set(sx, 2.8, 0); turret.add(rad);
        }
        // Slewing triple-dish jamming gimbal
        radarDish = new THREE.Group();
        radarDish.position.set(0, 6.6, 0);
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.35, 13.5, 8), matGun);
        spire.position.y = 6.75; radarDish.add(spire);
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2;
          const dHolder = new THREE.Group();
          dHolder.rotation.y = a;
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 3.4), matArmor);
          arm.position.set(0, 4.6 + k * 1.4, 1.7); dHolder.add(arm);
          const dish = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 0.55, 1.1, 14, 1, true), matConc);
          dish.rotation.x = Math.PI * 0.5 - 0.18;
          dish.position.set(0, 4.8 + k * 1.4, 3.4); dHolder.add(dish);
          const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.52, 8, 8), matCyan);
          emitter.position.set(0, 4.9 + k * 1.4, 4.1); dHolder.add(emitter);
          radarDish.add(dHolder);
        }
        // Glowing pulsing microwave rings around spire tip
        const matEwRing = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false });
        emitterRing = new THREE.Group();
        emitterRing.position.y = 12.2;
        for (let r = 0; r < 3; r++) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4 + r * 0.9, 0.14, 6, 20), matEwRing);
          ring.rotation.x = Math.PI * 0.5;
          ring.position.y = (r - 1) * 1.1;
          emitterRing.add(ring);
        }
        radarDish.add(emitterRing);
        turret.add(radarDish);

        statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.85, 8, 8), matCyan);
        statusLed.position.set(0, 21.0, 0); turret.add(statusLed);
      }

      return { radarDish, statusLed, emitterRing };
    },

    // ========================================================================
    // 2. UPGRADED 3-TIER DETAILED UCAV DRONE BUILDER
    //    Tier 1: "ORLAN-X" Scout/Harasser (sleek twin V-tail + chin EO gimbal)
    //    Tier 2: "OKHOTNIK-S" Stealth Flying-Wing Strike UCAV (flares + AAMs)
    //    Tier 3: "REAPER-X" Heavy Command Stealth UCAV (twin-boom, 4 rails, twin AAMs)
    // ========================================================================
    _buildTieredDroneMesh(tier) {
      if (!this._droneMats) {
        this._droneMats = {
          t1Body:  new THREE.MeshStandardMaterial({ color: 0x2c3440, roughness: 0.52, metalness: 0.55 }),
          t2Body:  new THREE.MeshStandardMaterial({ color: 0x1a1f28, roughness: 0.44, metalness: 0.68 }),
          t3Body:  new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.38, metalness: 0.76 }),
          dark:    new THREE.MeshStandardMaterial({ color: 0x0b0e13, roughness: 0.65, metalness: 0.42 }),
          steel:   new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.40, metalness: 0.80 }),
          red:     new THREE.MeshBasicMaterial({ color: 0xff2b44 }),
          amber:   new THREE.MeshBasicMaterial({ color: 0xff9f1c }),
          cyan:    new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
          abGlow:  new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.86, blending: THREE.AdditiveBlending, depthWrite: false }),
          abBlue:  new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false })
        };
      }
      const m = this._droneMats;
      const dGrp = new THREE.Group();

      if (tier === 1) {
        // TIER 1: ORLAN-X Recon/Harasser UCAV (sleek Predator/Bayraktar-style tactical drone)
        const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.82, 8.6, 10), m.t1Body);
        fuse.rotation.x = Math.PI * 0.5; dGrp.add(fuse);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.8, 10), m.t1Body);
        nose.rotation.x = Math.PI * 0.5; nose.position.z = 5.7; dGrp.add(nose);
        // Dorsal turbofan intake scoop
        const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.58, 2.6), m.dark);
        scoop.position.set(0, 0.78, -1.2); dGrp.add(scoop);
        // High-aspect swept wings + winglets
        for (const s of [-1, 1]) {
          const w = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 1.85), m.t1Body);
          w.position.set(s * 3.6, 0.05, -0.4); w.rotation.y = -s * 0.16; dGrp.add(w);
          const wl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 1.25), m.amber);
          wl.position.set(s * 7.0, 0.42, -1.0); wl.rotation.z = -s * 0.24; dGrp.add(wl);
          // Twin canted V-tail
          const vt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 1.45), m.t1Body);
          vt.position.set(s * 1.15, 0.95, -4.1); vt.rotation.z = -s * 0.52; dGrp.add(vt);
          // Underwing 23mm gun pod
          const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.2, 8), m.steel);
          pod.rotation.x = Math.PI * 0.5; pod.position.set(s * 2.1, -0.42, 0.1); dGrp.add(pod);
        }
        // Chin EO/IR sensor ball + glowing optic
        const eo = new THREE.Mesh(new THREE.SphereGeometry(0.48, 10, 8), m.dark);
        eo.position.set(0, -0.68, 3.6); dGrp.add(eo);
        const lens = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), m.amber);
        lens.position.set(0, -0.68, 4.02); dGrp.add(lens);
        // Rear exhaust + afterburner plume
        const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.54, 1.1, 10), m.steel);
        noz.rotation.x = Math.PI * 0.5; noz.position.z = -4.8; dGrp.add(noz);
        const exh = new THREE.Mesh(new THREE.ConeGeometry(0.40, 2.4, 8), m.abGlow);
        exh.rotation.x = -Math.PI * 0.5; exh.position.z = -6.3; dGrp.add(exh);

      } else if (tier === 2) {
        // TIER 2: OKHOTNIK-S Stealth Flying-Wing Strike UCAV (S-70 cranked-kite stealth silhouette)
        const body = new THREE.Mesh(new THREE.ConeGeometry(2.6, 11.4, 4), m.t2Body);
        body.rotation.x = Math.PI * 0.5; body.rotation.y = Math.PI * 0.25;
        body.scale.set(1.25, 0.34, 1.0);
        dGrp.add(body);
        // Dorsal stealth S-duct intake & spine
        const spine = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.92, 6.2), m.t2Body);
        spine.position.set(0, 0.42, 0.4); dGrp.add(spine);
        const intake = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.52, 1.6), m.dark);
        intake.position.set(0, 0.72, 3.6); dGrp.add(intake);
        // Swept stealth delta wings + crimson leading-edge trim + underwing AAM rails
        for (const s of [-1, 1]) {
          const w = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.28, 3.4), m.t2Body);
          w.position.set(s * 4.6, 0.0, -1.2); w.rotation.y = -s * 0.48; dGrp.add(w);
          const trim = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.12, 0.28), m.red);
          trim.position.set(s * 4.6, 0.14, 0.38); trim.rotation.y = -s * 0.48; dGrp.add(trim);
          // Visible underwing AAM missile
          const msl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.2, 8), m.steel);
          msl.rotation.x = Math.PI * 0.5; msl.position.set(s * 3.1, -0.48, -0.4); dGrp.add(msl);
          const mTip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 8), m.red);
          mTip.rotation.x = Math.PI * 0.5; mTip.position.set(s * 3.1, -0.48, 1.45); dGrp.add(mTip);
        }
        // Glowing stealth sensor slit
        const visor = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 0.55), m.red);
        visor.position.set(0, 0.48, 4.4); dGrp.add(visor);
        // Shrouded flat stealth exhaust + blue-orange afterburner
        const noz = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 1.6), m.steel);
        noz.position.set(0, 0.05, -5.6); dGrp.add(noz);
        const exh = new THREE.Mesh(new THREE.ConeGeometry(0.62, 3.6, 8), m.abGlow);
        exh.rotation.x = -Math.PI * 0.5; exh.position.z = -7.6; dGrp.add(exh);

      } else {
        // TIER 3: REAPER-X Heavy Command Stealth UCAV (massive crimson-trimmed twin-engine apex drone)
        const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.35, 12.8), m.t3Body);
        dGrp.add(hull);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(1.95, 4.6, 4), m.t3Body);
        nose.rotation.x = Math.PI * 0.5; nose.rotation.y = Math.PI * 0.25;
        nose.scale.set(1.18, 0.55, 1.0); nose.position.z = 8.4; dGrp.add(nose);
        // Dorsal SATCOM command radome hump
        const dome = new THREE.Mesh(new THREE.SphereGeometry(1.35, 12, 8), m.t3Body);
        dome.scale.set(1.0, 0.48, 1.85); dome.position.set(0, 0.92, 1.8); dGrp.add(dome);
        const cmdStrip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 4.2), m.red);
        cmdStrip.position.set(0, 1.48, 1.8); dGrp.add(cmdStrip);
        // Wide cranked stealth wings + twin canted tail fins + 4 missile rails
        for (const s of [-1, 1]) {
          const wIn = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.34, 5.2), m.t3Body);
          wIn.position.set(s * 4.0, 0.0, -0.8); wIn.rotation.y = -s * 0.36; dGrp.add(wIn);
          const wOut = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.26, 2.8), m.t3Body);
          wOut.position.set(s * 8.6, 0.12, -3.2); wOut.rotation.y = -s * 0.44; dGrp.add(wOut);
          const trim = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.14, 0.34), m.red);
          trim.position.set(s * 6.2, 0.22, -0.6); trim.rotation.y = -s * 0.40; dGrp.add(trim);
          // Canted twin tail fins
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.2, 2.8), m.t3Body);
          fin.position.set(s * 2.1, 1.45, -5.2); fin.rotation.z = -s * 0.38; dGrp.add(fin);
          // Dual underwing AAM rails per wing (4 missiles total!)
          for (const rx of [3.2, 5.8]) {
            const msl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.6, 8), m.steel);
            msl.rotation.x = Math.PI * 0.5; msl.position.set(s * rx, -0.58, -0.8 - rx * 0.2); dGrp.add(msl);
            const mTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.62, 8), m.red);
            mTip.rotation.x = Math.PI * 0.5; mTip.position.set(s * rx, -0.58, 1.2 - rx * 0.2); dGrp.add(mTip);
          }
          // Twin heavy engine nozzles + blue-hot afterburners
          const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 1.8, 10), m.steel);
          noz.rotation.x = Math.PI * 0.5; noz.position.set(s * 1.15, 0.0, -6.8); dGrp.add(noz);
          const exh = new THREE.Mesh(new THREE.ConeGeometry(0.56, 4.2, 8), m.abBlue);
          exh.rotation.x = -Math.PI * 0.5; exh.position.set(s * 1.15, 0.0, -9.2); dGrp.add(exh);
        }
        // Crimson predator sensor array at nose
        const eye = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.34, 0.55), m.red);
        eye.position.set(0, 0.36, 6.4); dGrp.add(eye);
      }

      if (KK.mergeStaticGroup) {
        KK.mergeStaticGroup(dGrp, null, { castShadow: false, receiveShadow: false });
      }
      return dGrp;
    },

    // ========================================================================
    // 3. SCRAMBLED ACE INTERCEPTOR FIGHTER MESH (Su-57 / MiG-31M Style)
    //    Includes modular sub-groups (wingL, wingR, tail, abL, abR) for live damage FX!
    // ========================================================================
    _buildInterceptorMesh(isAce = false) {
      const matBody  = new THREE.MeshStandardMaterial({ color: isAce ? 0x12141a : 0x2a3441, roughness: 0.44, metalness: 0.62 });
      const matCamo  = new THREE.MeshStandardMaterial({ color: isAce ? 0x7f1d1d : 0x3f4c5e, roughness: 0.50, metalness: 0.52 });
      const matDark  = new THREE.MeshStandardMaterial({ color: 0x0f131a, roughness: 0.55, metalness: 0.50 });
      const matSteel = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.82 });
      const matGlass = new THREE.MeshStandardMaterial({ color: isAce ? 0xf59e0b : 0x38bdf8, roughness: 0.14, metalness: 0.85, transparent: true, opacity: 0.78 });
      const matRed   = new THREE.MeshBasicMaterial({ color: isAce ? 0xff2244 : 0xf97316 });
      const matAb    = new THREE.MeshBasicMaterial({ color: isAce ? 0xff3b30 : 0x60a5fa, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false });

      const root = new THREE.Group();
      // Blended lifting-body fuselage + chined radome
      const fuse = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.35, 14.2), matBody);
      root.add(fuse);
      const radome = new THREE.Mesh(new THREE.ConeGeometry(1.48, 5.4, 8), matDark);
      radome.rotation.x = Math.PI * 0.5; radome.scale.set(1.0, 0.72, 1.0);
      radome.position.set(0, -0.05, 9.8); root.add(radome);
      // Spine & tinted fighter bubble canopy
      const spine = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.72, 9.6), matCamo);
      spine.position.set(0, 0.82, -0.6); root.add(spine);
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 10), matGlass);
      canopy.scale.set(0.88, 0.72, 2.85); canopy.position.set(0, 1.02, 4.2); root.add(canopy);
      // Twin underslung rectangular supersonic intakes + engine nacelles
      const abCones = [];
      for (const s of [-1, 1]) {
        const intake = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.12, 10.6), matCamo);
        intake.position.set(s * 1.35, -0.45, -1.6); root.add(intake);
        const lip = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.14, 0.45), matDark);
        lip.position.set(s * 1.35, -0.45, 3.8); root.add(lip);
        const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 2.2, 10), matSteel);
        noz.rotation.x = Math.PI * 0.5; noz.position.set(s * 1.35, -0.35, -7.8); root.add(noz);
        const ab = new THREE.Mesh(new THREE.ConeGeometry(0.54, 4.8, 8), matAb);
        ab.rotation.x = -Math.PI * 0.5; ab.position.set(s * 1.35, -0.35, -10.8); root.add(ab);
        abCones.push(ab);
      }

      // Modular Wings (left/right) with LERX, swept delta planform, tactical stripes & 2 AAM rails per wing
      const wingGroups = {};
      for (const s of [-1, 1]) {
        const wGrp = new THREE.Group();
        const lerx = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.24, 5.4), matCamo);
        lerx.position.set(s * 2.1, 0.05, 3.2); lerx.rotation.y = -s * 0.34; wGrp.add(lerx);
        const mainW = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.26, 4.6), matBody);
        mainW.position.set(s * 4.8, -0.04, -1.2); mainW.rotation.y = -s * 0.44; wGrp.add(mainW);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.08, 0.48), matRed);
        stripe.position.set(s * 4.8, 0.12, -0.8); stripe.rotation.y = -s * 0.44; wGrp.add(stripe);
        for (const rx of [3.4, 5.6]) {
          const msl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.3, 8), matSteel);
          msl.rotation.x = Math.PI * 0.5; msl.position.set(s * rx, -0.45, -1.2 - rx * 0.2); wGrp.add(msl);
          const mNose = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 8), matRed);
          mNose.rotation.x = Math.PI * 0.5; mNose.position.set(s * rx, -0.45, 0.65 - rx * 0.2); wGrp.add(mNose);
        }
        root.add(wGrp);
        wingGroups[s > 0 ? "wingL" : "wingR"] = wGrp;
      }

      // Modular Tail assembly (twin canted stealth vertical fins + horizontal stabilators)
      const tailGrp = new THREE.Group();
      for (const s of [-1, 1]) {
        const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.4, 2.8), matCamo);
        vFin.position.set(s * 1.95, 1.55, -6.2); vFin.rotation.z = -s * 0.36; tailGrp.add(vFin);
        const hStab = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.18, 2.1), matBody);
        hStab.position.set(s * 3.1, -0.05, -6.8); hStab.rotation.y = -s * 0.32; tailGrp.add(hStab);
      }
      root.add(tailGrp);

      if (KK.mergeStaticGroup) {
        KK.mergeStaticGroup(root, new Set(abCones), { castShadow: false, receiveShadow: false });
      }
      root.userData = { wingGroups, tailGrp, abCones };
      return root;
    },

    // ========================================================================
    // 4. STATUS HELPERS (Radar Dome, EW Jammer, DEFCON Level)
    // ========================================================================
    isRadarDomeAlive() {
      for (let i = 0; i < this.installations.length; i++) {
        if (this.installations[i].kind === "radar" && !this.installations[i].dead) return true;
      }
      return false;
    },

    isEwJammerAlive() {
      for (let i = 0; i < this.installations.length; i++) {
        if (this.installations[i].kind === "ew" && !this.installations[i].dead) return true;
      }
      return false;
    },

    isRadarJammed(px, pz) {
      if (!this.isEwJammerAlive()) return false;
      return Math.hypot(px - this.cx, pz - this.cz) < 7200;
    },

    getTotalDefenseCount() {
      return this.installations.length || 22;
    },

    getDefconLevel() {
      const total = this.getTotalDefenseCount();
      const alive = this.getAliveDefenseCount();
      if (alive <= 0) return 0;
      const frac = alive / Math.max(1, total);
      if (frac <= 0.36) return 1;
      if (frac <= 0.72) return 2;
      return 3;
    },

    // ========================================================================
    // 5. PANTSIR / CIWS ACTIVE MISSILE, BOMB & ROCKET INTERCEPTION!
    // ========================================================================
    _updateCiwsInterception(stepDt, game) {
      if (!game || !game.planes || !Array.isArray(game.planes.activeMissiles) || game.planes.activeMissiles.length === 0) return;
      const missiles = game.planes.activeMissiles;
      for (let i = 0; i < this.installations.length; i++) {
        const inst = this.installations[i];
        if (inst.dead || inst.kind !== "ciws") continue;
        inst._ciwsCd = Math.max(0, (inst._ciwsCd || 0) - stepDt);
        if (inst._ciwsCd > 0) continue;

        // Find closest player-fired AGM / BOMB / ROCKET within 1,650 m of this CIWS dome
        let bestIdx = -1, bestD = 1650;
        for (let mi = missiles.length - 1; mi >= 0; mi--) {
          const m = missiles[mi];
          if (!m || !m.fromPlayer) continue;
          if (m.kind !== "AGM" && m.kind !== "BOMB" && m.kind !== "ROCKET") continue;
          const d = Math.hypot(m.gx - inst.gx, m.gy - inst.gy, m.gz - inst.gz);
          if (d < bestD && d > 35) {
            bestD = d;
            bestIdx = mi;
          }
        }
        if (bestIdx < 0) continue;

        const targetM = missiles[bestIdx];
        // Aim CIWS turret directly at incoming ordnance
        const dx = targetM.gx - inst.gx, dy = targetM.gy - inst.gy, dz = targetM.gz - inst.gz;
        inst.yaw = Math.atan2(dx, dz);
        if (inst.turret) inst.turret.rotation.y = inst.yaw;
        if (inst.barrelPiv) {
          inst.pitch = Math.max(-1.2, Math.min(0.25, -Math.atan2(dy, Math.hypot(dx, dz) || 1)));
          inst.barrelPiv.rotation.x = inst.pitch;
        }
        // Fire visual rotary 30mm tracer burst toward the incoming missile
        const mz = this._getMuzzleWorldPos(inst);
        const dl = Math.hypot(dx, dy, dz) || 1;
        this._fireFortressShell(mz.x, mz.y, mz.z, (dx / dl) * 920, (dy / dl) * 920, (dz / dl) * 920, "mg", game, 0);
        inst.flashTimer = 0.08;
        if (inst.muzzleFlashes) {
          for (let f = 0; f < inst.muzzleFlashes.length; f++) {
            inst.muzzleFlashes[f].visible = true;
            inst.muzzleFlashes[f].rotation.z = Math.random() * Math.PI * 2;
          }
        }
        // Track engagement timer on the missile — takes ~0.28-0.45s of CIWS fire to shred it
        // (so saturation rocket/missile salvos can overwhelm a single CIWS dome!)
        targetM._ciwsHits = (targetM._ciwsHits || 0) + 1;
        inst._ciwsCd = 0.14;
        const hitsNeeded = (targetM.kind === "BOMB") ? 3 : 2;
        if (targetM._ciwsHits >= hitsNeeded) {
          if (game.particles) {
            this._spawnFlakCloud(targetM.gx, targetM.gy, targetM.gz, game);
            game.particles.emitCrashBurst(targetM.gx, targetM.gy, targetM.gz, 2.2, "rock", "clear");
          }
          if (bestD < 2200) this._playWw2Sound("flak_burst", 0.9, bestD, game);
          if (targetM.mesh && targetM.mesh.parent) targetM.mesh.parent.remove(targetM.mesh);
          missiles.splice(bestIdx, 1);
          inst._ciwsCd = 0.55;
          if (game.showCombatHitmarker) game.showCombatHitmarker("ricochet", `🛡️ ${inst.label} INTERCEPTED ${targetM.kind}!`);
        }
      }
    },

    // ========================================================================
    // 6. SCRAMBLED ACE INTERCEPTOR WING (FULL MODULE-BASED DAMAGE + FLARES!)
    // ========================================================================
    _scrambleInterceptors(count, includeAce, game) {
      if (!this.interceptors) this.interceptors = [];
      let spawned = 0;
      for (let i = 0; i < count; i++) {
        const isAce = !!(includeAce && i === 0);
        const callsign = isAce ? "IRON-1 (ACE)" : `BASTION-${this.interceptors.length + 1}`;
        const mesh = this._buildInterceptorMesh(isAce);
        const ang = Math.random() * Math.PI * 2;
        const gx = this.cx + Math.sin(ang) * 420;
        const gz = this.cz + Math.cos(ang) * 420;
        const gy = this.plateauY + 145 + i * 55;
        this.world.toLocal(gx, gy, gz, mesh.position);
        this.scene.add(mesh);
        const mHp = isAce ? 220 : 135;
        const jet = {
          id: `interceptor_${this.interceptors.length + 1}`,
          label: callsign,
          isAce,
          mesh,
          gx, gy, gz,
          vx: Math.sin(ang) * 140, vy: 18, vz: Math.cos(ang) * 140,
          yaw: ang, pitch: -0.14, roll: 0,
          hp: isAce ? 580 : 340,
          maxHp: isAce ? 580 : 340,
          dead: false,
          respawnTimer: 0,
          flaresLeft: isAce ? 10 : 5,
          flareCd: 0,
          gunCd: 1.0 + i * 0.4,
          mslCd: 5.5 + i * 2.0,
          tacticState: "intercept", // "intercept" | "dogfight" | "break_off"
          tacticTimer: 4.0 + i * 1.5,
          orbitDir: (i % 2 === 0) ? 1 : -1,
          smokeCd: 0,
          modules: {
            fuselage: { hp: mHp, max: mHp, label: "Fuselage" },
            wingL:    { hp: mHp, max: mHp, label: "Left Wing" },
            wingR:    { hp: mHp, max: mHp, label: "Right Wing" },
            engineL:  { hp: mHp, max: mHp, label: "Left Engine" },
            engineR:  { hp: mHp, max: mHp, label: "Right Engine" },
            tail:     { hp: mHp, max: mHp, label: "Tail & Rudder" }
          }
        };
        this.interceptors.push(jet);
        spawned++;
      }
      if (spawned > 0 && game && game.ui) {
        game.ui.toast(includeAce
          ? `☠ ALERT: BASTION-140 SCRAMBLED ACE LEADER "IRON-1" + ESCORTS!`
          : `✈ ALERT: BASTION-140 SCRAMBLED ${spawned}x INTERCEPTOR FIGHTERS!`, true);
      }
    },

    damageInterceptor(jet, rawDmg, game, hitPart = null) {
      if (!jet || jet.dead) return false;
      const dmg = Math.max(8, Math.round(rawDmg || 25));
      // Pick module to damage (weighted realistic airframe hit distribution)
      const mods = jet.modules;
      const keys = ["fuselage", "wingL", "wingR", "engineL", "engineR", "tail"];
      const pickKey = (hitPart && mods[hitPart]) ? hitPart : keys[Math.floor(Math.random() * keys.length)];
      const mod = mods[pickKey];
      const prevModHp = mod.hp;
      mod.hp = Math.max(0, mod.hp - dmg * 0.85);
      jet.hp = Math.max(0, jet.hp - dmg);

      // Module-specific crit feedback (just like War Thunder / player planes!)
      const critLabels = [];
      if (prevModHp > mod.max * 0.4 && mod.hp <= mod.max * 0.4) {
        if (pickKey === "engineL" || pickKey === "engineR") critLabels.push(`${mod.label.toUpperCase()} ON FIRE!`);
        else if (pickKey === "wingL" || pickKey === "wingR") critLabels.push(`${mod.label.toUpperCase()} CRIPPLED!`);
        else if (pickKey === "tail") critLabels.push("TAIL CONTROLS DAMAGED!");
        else critLabels.push("AIRFRAME CRITICAL!");
      }

      // Check catastrophic module loss (both engines dead, or both wings dead, or HP <= 0)
      const bothEnginesDead = (mods.engineL.hp <= 0 && mods.engineR.hp <= 0);
      const bothWingsDead   = (mods.wingL.hp <= 0 && mods.wingR.hp <= 0);
      const killed = (jet.hp <= 0 || bothEnginesDead || bothWingsDead);

      if (killed) {
        jet.dead = true;
        jet.hp = 0;
        jet.respawnTimer = jet.isAce ? 180.0 : 95.0;
        if (jet.mesh) jet.mesh.visible = false;
        if (game && game.planes && game.planes._spawnPlaneExplosionDebris) {
          game.planes._spawnPlaneExplosionDebris(jet.gx, jet.gy, jet.gz, jet.vx, jet.vy, jet.vz, jet.isAce ? "#18181b" : "#2a3441", "#ff2b44", game);
        }
        if (game && game.particles) {
          game.particles.emitCrashBurst(jet.gx, jet.gy, jet.gz, 6.2, "rock", game.weather ? game.weather.weather : "clear");
        }
        if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.95);
        if (game) {
          const bounty = jet.isAce ? 45000 : 25000;
          const xp = jet.isAce ? 900 : 600;
          game.money = (game.money || 0) + bounty;
          if (game.progression) {
            game.progression.addXp(xp, `Shot down ${jet.label}`);
            game.progression.unlock("splash_patrol");
          }
          if (game.showCombatHitmarker) game.showCombatHitmarker("kill", `${jet.label} SPLASHED!`);
          if (game.planes && game.planes.showCritBanner) {
            game.planes.showCritBanner("💥 TARGET DESTROYED", "kill", `${jet.label}  •  +$${bounty.toLocaleString()}  •  +${xp} XP`);
          }
        }
      } else if (game) {
        const tag = critLabels.length > 0 ? `${jet.label}: ${critLabels[0]}` : `${jet.label} (${Math.round(jet.hp)} HP)`;
        if (game.showCombatHitmarker) game.showCombatHitmarker(critLabels.length > 0 ? "crit" : "pen", tag);
        if (critLabels.length > 0 && game.planes && game.planes.showCritBanner) {
          game.planes.showCritBanner("🔥 CRITICAL HIT", "crit", `${jet.label} — ${critLabels[0]}`);
        }
      }
      return true;
    },

    _updateInterceptors(stepDt, px, py, pz, pvx, pvy, pvz, distPlayer2D, showFort, game) {
      if (!this.interceptors || this.interceptors.length === 0) return;
      const ap = game.planes && game.planes.activePlane;
      const playerDead = !!(game.playerDead || (ap && ap.brokenUp));
      const aliveDef = this.getAliveDefenseCount();

      for (let i = 0; i < this.interceptors.length; i++) {
        const jet = this.interceptors[i];
        if (jet.dead) {
          // Only respawn interceptors while Bastion defenses are still standing
          if (aliveDef > 0 && !this.vaultUnlocked) {
            jet.respawnTimer -= stepDt;
            if (jet.respawnTimer <= 0) {
              jet.dead = false;
              jet.hp = jet.maxHp;
              for (const mk in jet.modules) jet.modules[mk].hp = jet.modules[mk].max;
              jet.flaresLeft = jet.isAce ? 10 : 5;
              const a = Math.random() * Math.PI * 2;
              jet.gx = this.cx + Math.sin(a) * 450;
              jet.gz = this.cz + Math.cos(a) * 450;
              jet.gy = this.plateauY + 180;
              jet.mesh.visible = true;
            }
          }
          continue;
        }

        // Compute live module degradation factors (real performance loss!)
        const mods = jet.modules;
        const engLFrac = mods.engineL.hp / mods.engineL.max;
        const engRFrac = mods.engineR.hp / mods.engineR.max;
        const engAvg   = 0.5 * (engLFrac + engRFrac);
        const wingLFrac = mods.wingL.hp / mods.wingL.max;
        const wingRFrac = mods.wingR.hp / mods.wingR.max;
        const wingAvg   = 0.5 * (wingLFrac + wingRFrac);
        const tailFrac  = mods.tail.hp / mods.tail.max;

        // Visual damage FX: engine fire/smoke & wing fuel vapor!
        jet.smokeCd -= stepDt;
        if (jet.smokeCd <= 0 && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
          jet.smokeCd = 0.14;
          if (engAvg < 0.65) {
            const onFire = engAvg < 0.35;
            game.particles.emitRGB(
              jet.gx, jet.gy, jet.gz,
              (Math.random() - 0.5) * 2, 0.8, (Math.random() - 0.5) * 2,
              onFire ? 1.0 : 0.16, onFire ? 0.38 : 0.16, onFire ? 0.06 : 0.18,
              onFire ? 2.2 : 1.9, 0.1, 1.8
            );
          } else if (wingAvg < 0.6) {
            game.particles.emitRGB(jet.gx, jet.gy, jet.gz, 0, 0.2, 0, 0.88, 0.92, 0.98, 1.25, -0.1, 1.1);
          }
        }
        // Toggle damaged engine afterburner cone off if engine is dead
        if (jet.mesh.userData && jet.mesh.userData.abCones) {
          jet.mesh.userData.abCones[0].visible = engLFrac > 0.25;
          jet.mesh.userData.abCones[1].visible = engRFrac > 0.25;
        }

        // Defensive countermeasure flares against incoming player AAMs!
        jet.flareCd = Math.max(0, jet.flareCd - stepDt);
        if (jet.flaresLeft > 0 && jet.flareCd <= 0 && game.planes && Array.isArray(game.planes.activeMissiles)) {
          for (let mi = 0; mi < game.planes.activeMissiles.length; mi++) {
            const m = game.planes.activeMissiles[mi];
            if (!m || !m.fromPlayer || m.kind !== "AAM" || m.spoofedByFlare) continue;
            if (m.targetRef && m.targetRef.ref === jet) {
              const dM = Math.hypot(m.gx - jet.gx, m.gy - jet.gy, m.gz - jet.gz);
              if (dM < 920) {
                jet.flaresLeft--;
                jet.flareCd = jet.isAce ? 2.6 : 4.2;
                // 68% chance flares spoof the incoming AAM (Ace: 78%)!
                if (Math.random() < (jet.isAce ? 0.78 : 0.68)) {
                  m.spoofedByFlare = true;
                  m.targetRef = null;
                }
                if (game.particles) {
                  for (let f = 0; f < 3; f++) {
                    game.particles.emitRGB(
                      jet.gx + (Math.random() - 0.5) * 4, jet.gy - 1.5, jet.gz + (Math.random() - 0.5) * 4,
                      (Math.random() - 0.5) * 18, -8 - Math.random() * 6, (Math.random() - 0.5) * 18,
                      1.0, 0.92, 0.55, 2.0, -4.0, 1.8
                    );
                  }
                }
                break;
              }
            }
          }
        }

        // Pursuit up to 12,000 m from Bastion-140! (Punishes standoff camping & splits targets in MP!)
        const brainTgt = (this.brain && this.brain.pickTargetForRole)
          ? this.brain.pickTargetForRole(i % 2 === 0 ? "anti_air" : (this.brain.activeDoctrine === "ANTI_SHIP_STRIKE" ? "anti_ship" : "anti_air"), px, py, pz, pvx, pvy, pvz)
          : null;
        const tPx = brainTgt ? brainTgt.gx : px, tPy = brainTgt ? brainTgt.gy : py, tPz = brainTgt ? brainTgt.gz : pz;
        const tVx = brainTgt ? brainTgt.vx : pvx, tVy = brainTgt ? brainTgt.vy : pvy, tVz = brainTgt ? brainTgt.vz : pvz;
        const engaging = !playerDead && distPlayer2D < 12000;
        const dP3 = Math.hypot(tPx - jet.gx, tPy - jet.gy, tPz - jet.gz) || 1;
        jet.tacticTimer -= stepDt;
        if (!engaging) {
          jet.tacticState = "patrol";
        } else if (jet.tacticState === "break_off" && jet.tacticTimer <= 0) {
          jet.tacticState = "intercept";
          jet.tacticTimer = 4.5 + Math.random() * 2.5;
        } else if (jet.tacticState !== "break_off" && (dP3 < 340 || jet.tacticTimer <= 0)) {
          jet.tacticState = (dP3 < 340) ? "break_off" : "dogfight";
          jet.tacticTimer = (dP3 < 340) ? (2.8 + Math.random() * 1.4) : (4.0 + Math.random() * 2.0);
          jet.orbitDir *= -1;
        }

        const baseSpd = (jet.isAce ? 265 : 225) * (0.45 + 0.55 * engAvg);
        const spd = !engaging ? Math.max(110, baseSpd * 0.65) : (jet.tacticState === "break_off" ? baseSpd * 1.05 : baseSpd);
        let goalX, goalY, goalZ;
        if (engaging && jet.tacticState === "break_off") {
          const bAng = Math.atan2(jet.gx - tPx, jet.gz - tPz) + jet.orbitDir * 1.1;
          goalX = tPx + Math.sin(bAng) * 900;
          goalZ = tPz + Math.cos(bAng) * 900;
          goalY = Math.max(this.plateauY + 240, tPy + 160);
        } else if (engaging) {
          const leadT = Math.min(2.0, dP3 / 520);
          // Paired Wingman Pincer: Even jet = Bait (head-on/high); Odd jet = 90-deg Flanker cutting across turn!
          const isFlanker = (i % 2 === 1);
          const isLowFlush = !!(this.brain && this.brain.activeDoctrine === "LOW_ALT_FLUSH");
          const flankOff = isFlanker ? (jet.orbitDir * 240) : ((jet.tacticState === "dogfight") ? (jet.orbitDir * 110) : 0);
          const pHead = Math.atan2(tVx, tVz);
          goalX = tPx + tVx * leadT + Math.cos(pHead) * flankOff;
          goalY = Math.max(this.plateauY + (isLowFlush ? 75 : 120), tPy + tVy * leadT + (isLowFlush ? -15 : (isFlanker ? 18 : 65)));
          goalZ = tPz + tVz * leadT - Math.sin(pHead) * flankOff;
        } else {
          const prefAng = (this.brain && this.brain.getPreferredApproachAngle) ? this.brain.getPreferredApproachAngle() : 0;
          const orbA = prefAng + (performance.now() * 0.00018 * jet.orbitDir) + i * 1.57;
          goalX = this.cx + Math.sin(orbA) * 1650;
          goalZ = this.cz + Math.cos(orbA) * 1650;
          goalY = this.plateauY + 340 + i * 65;
        }

        const toX = goalX - jet.gx, toY = goalY - jet.gy, toZ = goalZ - jet.gz;
        const wantYaw = Math.atan2(toX, toZ);
        let dYaw = wantYaw - jet.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        const turnMult = (0.38 + 0.62 * wingAvg) * (0.45 + 0.55 * tailFrac);
        const turnRate = (jet.isAce ? 2.45 : 1.95) * turnMult;
        jet.yaw += dYaw * Math.min(1, stepDt * turnRate);
        // Damaged wing induces permanent asymmetric roll drag
        const asymRoll = (wingRFrac - wingLFrac) * 0.55;
        jet.roll = Math.max(-1.15, Math.min(1.15, -dYaw * 1.45 + asymRoll));
        const wantPitch = Math.max(-0.68, Math.min(0.62, -Math.atan2(toY, Math.hypot(toX, toZ) || 1)));
        jet.pitch += (wantPitch - jet.pitch) * Math.min(1, stepDt * (2.2 * turnMult));

        const cp = Math.cos(jet.pitch);
        jet.vx = Math.sin(jet.yaw) * cp * spd;
        jet.vy = -Math.sin(jet.pitch) * spd;
        jet.vz = Math.cos(jet.yaw) * cp * spd;
        jet.gx += jet.vx * stepDt;
        const nextJy = jet.gy + jet.vy * stepDt;
        jet.gy = (nextJy > this.plateauY + 65) ? nextJy : Math.max(this._groundY(jet.gx, jet.gz) + 42, nextJy);
        jet.gz += jet.vz * stepDt;

        // Weapons: 30mm nose autocannon tracers (2nd-order predictive lead!) + BVR/dogfight AAMs!
        if (engaging && jet.tacticState !== "break_off") {
          const toPx = tPx - jet.gx, toPy = tPy - jet.gy, toPz = tPz - jet.gz;
          const fwdDot = (jet.vx * toPx + jet.vy * toPy + jet.vz * toPz) / (spd * dP3);
          jet.gunCd -= stepDt;
          jet.mslCd -= stepDt;
          if (dP3 < 1950 && fwdDot > 0.78 && jet.gunCd <= 0) {
            jet.gunCd = jet.isAce ? 0.16 : 0.24;
            const sSpd = 920;
            const leadJ = (this.brain && brainTgt) ? this.brain.computePredictiveLead(brainTgt, jet.gx, jet.gy, jet.gz, sSpd, 2.2) : null;
            const tof = dP3 / sSpd;
            const lx = (leadJ ? leadJ.tx : (tPx + tVx * tof * 0.96)) - jet.gx;
            const ly = (leadJ ? leadJ.ty : (tPy + tVy * tof * 0.96)) - jet.gy;
            const lz = (leadJ ? leadJ.tz : (tPz + tVz * tof * 0.96)) - jet.gz;
            const ll = Math.hypot(lx, ly, lz) || 1;
            const spr = jet.isAce ? 0.008 : 0.013;
            const rx = lx / ll + (Math.random() - 0.5) * spr * 2;
            const ry = ly / ll + (Math.random() - 0.5) * spr * 2;
            const rz = lz / ll + (Math.random() - 0.5) * spr * 2;
            const rl = Math.hypot(rx, ry, rz) || 1;
            this._fireFortressShell(jet.gx + (jet.vx / spd) * 7.5, jet.gy - 0.6, jet.gz + (jet.vz / spd) * 7.5, (rx / rl) * sSpd, (ry / rl) * sSpd, (rz / rl) * sSpd, "mg", game, 0);
            if (dP3 < 1600) this._playWw2Sound("mg_rip", 0.78, dP3, game);
          }
          if (ap && dP3 > 480 && dP3 < 4600 && fwdDot > 0.72 && jet.mslCd <= 0 && game.planes && game.planes._spawnGuidedMissile) {
            jet.mslCd = jet.isAce ? (6.5 + Math.random() * 2.5) : (9.5 + Math.random() * 3.5);
            const tgtObj = { id: "__LOCAL_PLANE__", source: "local_plane", ref: ap };
            game.planes._spawnGuidedMissile(jet.gx, jet.gy - 1.4, jet.gz, (toPx / dP3) * 260, (toPy / dP3) * 260, (toPz / dP3) * 260, "AAM", tgtObj, false, game);
            const lastM = game.planes.activeMissiles[game.planes.activeMissiles.length - 1];
            if (lastM) {
              lastM.maxSpd = jet.isAce ? 540 : 475;
              lastM.turnRate = jet.isAce ? 4.5 : 4.0;
              lastM.life = 13.0;
              lastM._fortressSam = true;
            }
            if (game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(true);
          }
        }

        const vis = showFort || dP3 < 11500;
        jet.mesh.visible = vis;
        if (vis) {
          this.world.toLocal(jet.gx, jet.gy, jet.gz, jet.mesh.position);
          jet.mesh.rotation.set(jet.pitch, jet.yaw, jet.roll, "YXZ");
        }
      }
    },

    // ========================================================================
    // 7. DEFCON 3 -> 2 -> 1 ESCALATION & COMBINED ARMS (PICKET SHIPS + GARRISON)
    // ========================================================================
    _updateDefconEscalation(distPlayer2D, game) {
      if (!game || this.vaultUnlocked) return;
      const alive = this.getAliveDefenseCount();
      const total = this.getTotalDefenseCount();
      if (alive <= 0) return;

      // Trigger DEFCON 3 scramble as soon as player approaches within 6.8 km OR damages any installation!
      if (!this._defcon3Triggered && (distPlayer2D < 6800 || alive < total)) {
        this._defcon3Triggered = true;
        this._scrambleInterceptors(2, false, game);
      }
      // DEFCON 2 (<= 72% defenses left): +2 Interceptors + Activate Tier 3 Reaper-X Command Drones + Spawn 2 Picket Missile Corvettes!
      const defcon = this.getDefconLevel();
      if (defcon <= 2 && !this._defcon2Triggered) {
        this._defcon2Triggered = true;
        if (game.ui) game.ui.toast("🚨 BASTION-140 DEFCON 2! Heavy Reaper-X UCAVs, 2nd Interceptor Wing & Naval Corvettes deployed!", true);
        this._scrambleInterceptors(2, false, game);
        // Activate Tier 3 Command UCAV drones
        for (const dr of this.drones) {
          if (dr.tier === 3 && dr._standby) {
            dr._standby = false;
            dr.dead = false;
            dr.hp = dr.maxHp;
            if (dr.mesh) dr.mesh.visible = true;
          }
        }
        // Spawn 2 hostile Bastion Missile Corvettes around the island if BoatManager supports enemyBoats
        if (game.boats && typeof game.boats._spawnEnemyBoat === "function") {
          for (let s = 0; s < 2; s++) {
            const a = s * Math.PI + 0.65;
            game.boats._spawnEnemyBoat(this.cx + Math.sin(a) * 2650, this.cz + Math.cos(a) * 2650, true);
          }
        }
      }
      // DEFCON 1 (<= 36% defenses left): IRON-1 Ace Squadron Leader + Turret Overdrive!
      if (defcon === 1 && !this._defcon1Triggered) {
        this._defcon1Triggered = true;
        this._scrambleInterceptors(2, true, game);
      }
    }
  });
})();
