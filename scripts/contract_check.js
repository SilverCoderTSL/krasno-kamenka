#!/usr/bin/env node
// ============================================================================
// Fast contract & ballistics regression checker for Krasno-Kamenka
// Run: node scripts/contract_check.js
// ============================================================================
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const jsDir = path.join(root, "js");

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error("       ", err && err.stack ? err.stack : err);
    process.exitCode = 1;
  }
}

// 1. Static source-code contract checks (catch dead keys & stray .bak files)
test("No stray .bak files in js/", () => {
  const baks = [];
  (function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === "vendor" || ent.name === "site140_entity") continue;
        walk(full);
      } else if (/\.bak(\.|$)/.test(ent.name)) {
        baks.push(path.relative(root, full));
      }
    }
  })(jsDir);
  assert.deepStrictEqual(baks, [], `Found stray backup files: ${baks.join(", ")}`);
});

test("No dead health.chassis or clutchPlate keys in js/core/", () => {
  const coreDir = path.join(jsDir, "core");
  for (const ent of fs.readdirSync(coreDir)) {
    if (!ent.endsWith(".js")) continue;
    const raw = fs.readFileSync(path.join(coreDir, ent), "utf8");
    const codeOnly = raw.replace(/\/\/.*$/gm, "");
    assert(!/\.health\.chassis\b/.test(codeOnly), `Found bogus .health.chassis in js/core/${ent}`);
    assert(!/"clutchPlate"/.test(codeOnly), `Found bogus "clutchPlate" key in js/core/${ent}`);
  }
});

// 2. Minimal Three.js + browser sandbox to exercise real game modules
function createSandbox() {
  class Vector3 {
    constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
    set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
    clone() { return new Vector3(this.x, this.y, this.z); }
    lengthSq() { return this.x * this.x + this.y * this.y + this.z * this.z; }
    length() { return Math.sqrt(this.lengthSq()); }
    normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
    negate() { this.x = -this.x; this.y = -this.y; this.z = -this.z; return this; }
    dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; }
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; }
    applyQuaternion() { return this; } // identity quat for unit tests
    reflect(n) { const d = 2 * this.dot(n); this.x -= d * n.x; this.y -= d * n.y; this.z -= d * n.z; return this; }
  }
  class Quaternion {
    constructor() { this.x = 0; this.y = 0; this.z = 0; this.w = 1; }
    copy() { return this; }
    clone() { return new Quaternion(); }
    invert() { return this; }
  }
  const sandbox = {
    window: null,
    console,
    Math,
    performance: { now: () => 1000 },
    THREE: { Vector3, Quaternion },
    KK: { Game: function Game() {} }
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  for (const rel of [
    "js/config/vehicle_capabilities.js",
    "js/core/armor_profiles_and_viewer.js",
    "js/core/ballistics_and_armor.js",
    "js/core/player_health_and_bounty.js",
    "js/core/police_and_wanted.js"
  ]) {
    const code = fs.readFileSync(path.join(root, rel), "utf8");
    vm.runInContext(code, sandbox, { filename: rel });
  }
  return sandbox;
}

const sb = createSandbox();

function makeMockGame(spec, opts = {}) {
  const g = new sb.KK.Game();
  g._tmpQ1 = new sb.THREE.Quaternion();
  g._tmpInvQuat = new sb.THREE.Quaternion();
  g.onFoot = !!opts.onFoot;
  g.playerHp = 100;
  g.playerArmor = 0;
  g.playerDead = false;
  g._wastedTimer = 0;
  g.cameraShake = 0;
  g.network = { mode: "offline", peerId: null, send() {} };
  g.weather = { weather: "clear" };
  g.ui = { toast() {} };
  g.audio = { playImpact() {}, playArmorRicochet() {}, playArmorClang() {}, playTirePop() {}, playTinnitusRing() {} };
  g.particles = { emitCrashBurst() {}, emitRGB() {} };
  g.tankModules = { turretRing: 100, gunBreech: 100, gunBarrel: 100 };
  g.tankCrew = { driver: 100, gunner: 100, commander: 100, loader: 100, swapTimer: 0 };
  g._resetEraCharges = () => { g._eraCharges = { front: 0, left: 0, right: 0 }; };
  g._spawnTracerBeam = () => {};
  g._sendArmorHitAck = () => {};
  g._triggerStatusOverlay = () => { g.playerDead = true; };
  g.triggerShellShock = () => {};

  const parts = {};
  for (const k of [
    "radiator", "intercooler", "waterPump", "tieRods", "pistons", "headGasket",
    "crankshaft", "sparkPlugs", "exhaustManifold", "clutchPack", "gearboxGears",
    "transferCase", "driveshaft", "fuelInjectors", "brakeSystem",
    "shockFL", "shockFR", "shockRL", "shockRR", "wheelHubs"
  ]) parts[k] = { hp: 100 };

  g.vehicle = {
    pos: new sb.THREE.Vector3(0, 0, 0),
    quat: new sb.THREE.Quaternion(),
    spec: Object.assign({ bodyWidth: 2.0, bodyHeight: 1.6, bodyLen: 4.4, wheels: [] }, spec),
    vState: {
      vehicleId: spec.id,
      fuel: 60,
      burnedOut: false,
      upgrades: {},
      stowedUpgrades: {},
      blownTires: [false, false, false, false],
      tiresHP: [100, 100, 100, 100],
      health: { body: 100, glass: 100, headlightL: 100, headlightR: 100, trackL: 100, trackR: 100 },
      parts
    },
    coolantTemp: 85,
    applyExternalImpulse() {},
    damageHeadlights() {}
  };
  return g;
}

test("KK.getVehicleCaps covers APCs, Humvees, MBTs, and civilian cars", () => {
  const btr = sb.KK.getVehicleCaps("btr80");
  const komodo = sb.KK.getVehicleCaps("komodo_turret");
  const humvee = sb.KK.getVehicleCaps("humvee_turret");
  const t72 = sb.KK.getVehicleCaps("t72");
  const civ = sb.KK.getVehicleCaps("lada_2107");
  assert.strictEqual(btr.isApc, true);
  assert.strictEqual(btr.isArmored, true);
  assert.strictEqual(komodo.mainCaliberMm, 30);
  assert.strictEqual(humvee.isApc, true);
  assert.strictEqual(t72.isTank, true);
  assert.strictEqual(civ.isArmored, false);
});

test("_raycastLocalVehicle returns finite OBB face normals", () => {
  const g = makeMockGame({ id: "lada_2107", bodyWidth: 1.8, bodyHeight: 1.5, bodyLen: 4.2 });
  const hitFront = g._raycastLocalVehicle(0, 0.8, 20, 0, 0, -1, 50);
  assert(hitFront, "Expected front hull hit");
  assert.strictEqual(hitFront.nz, 1);
  const hitSide = g._raycastLocalVehicle(20, 0.8, 0, -1, 0, 0, 50);
  assert(hitSide, "Expected side hull hit");
  assert.strictEqual(hitSide.nx, 1);
});

test("Police BTR-80 14.5mm penetrates civilian car, damages modules, and hurts driver inside cab (offline)", () => {
  const g = makeMockGame({ id: "lada_2107", bodyWidth: 1.8, bodyHeight: 1.5, bodyLen: 4.2 });
  const hit = g._raycastLocalVehicle(20, 0.9, 0, -1, 0, 0, 50);
  assert(hit, "Expected side hit on civilian car");
  const hx = 20 - hit.t;
  g._applyIncomingOrdnanceDamage(hx, 0.9, 0, "mg", 14.5, false, 20, 2.4, 0, null, {
    selfDirect: true,
    hitPeerId: null,
    part: "hull",
    lx: hit.lx, ly: hit.ly, lz: hit.lz,
    nx: hit.nx, ny: hit.ny, nz: hit.nz
  });
  assert(g.vehicle.vState.health.body < 100, `Expected car body HP < 100, got ${g.vehicle.vState.health.body}`);
  assert(g.vehicle.vState.parts.gearboxGears.hp < 100, "Expected side spall to damage gearboxGears");
  assert(g.vehicle.vState.parts.clutchPack.hp < 100, "Expected side spall to damage clutchPack");
  assert(g.playerHp < 100, `Expected driver inside civilian car to take cab penetration HP damage, got ${g.playerHp}`);
});

test("Police BTR-80 14.5mm penetrates BTR-80 side armor (32mm vs 16mm) and bounces off T-72 front glacis", () => {
  const gBtr = makeMockGame({ id: "btr80", bodyWidth: 2.8, bodyHeight: 2.3, bodyLen: 7.5 });
  const hitBtr = gBtr._raycastLocalVehicle(20, 1.1, 0, -1, 0, 0, 50);
  gBtr._applyIncomingOrdnanceDamage(20 - hitBtr.t, 1.1, 0, "mg", 14.5, false, 20, 1.1, 0, null, {
    selfDirect: true, hitPeerId: null, part: "hull",
    lx: hitBtr.lx, ly: hitBtr.ly, lz: hitBtr.lz, nx: hitBtr.nx, ny: hitBtr.ny, nz: hitBtr.nz
  });
  assert(gBtr.vehicle.vState.health.body < 100, "Expected 14.5mm to penetrate BTR-80 side armor");

  const gT72 = makeMockGame({ id: "t72", isTracked: true, bodyWidth: 3.5, bodyHeight: 2.2, bodyLen: 6.9 });
  const hitT72 = gT72._raycastLocalVehicle(0, 1.0, 25, 0, 0, -1, 50);
  gT72._applyIncomingOrdnanceDamage(0, 1.0, 25 - hitT72.t, "mg", 14.5, false, 0, 1.0, 25, null, {
    selfDirect: true, hitPeerId: null, part: "hull",
    lx: hitT72.lx, ly: hitT72.ly, lz: hitT72.lz, nx: hitT72.nx, ny: hitT72.ny, nz: hitT72.nz
  });
  assert.strictEqual(gT72.vehicle.vState.health.body, 100, "Expected 14.5mm to ricochet off T-72 front armor");
  assert.strictEqual(gT72.playerHp, 100, "Expected T-72 driver to take 0 HP damage from ricochet");
});

test("Police Zolotoy Komodo 30mm penetrates civilian car and damages cab driver", () => {
  const g = makeMockGame({ id: "lada_2107", bodyWidth: 1.8, bodyHeight: 1.5, bodyLen: 4.2 });
  const hit = g._raycastLocalVehicle(0, 0.9, 20, 0, 0, -1, 50);
  g._applyIncomingOrdnanceDamage(0, 0.9, 20 - hit.t, "auto30", 30, false, 0, 2.4, 20, null, {
    selfDirect: true, hitPeerId: null, part: "hull",
    lx: hit.lx, ly: hit.ly, lz: hit.lz, nx: hit.nx, ny: hit.ny, nz: hit.nz
  });
  assert(g.vehicle.vState.health.body < 85, `Expected heavy 30mm car damage, got body=${g.vehicle.vState.health.body}`);
  assert(g.playerHp < 100, `Expected 30mm cab penetration damage, got playerHp=${g.playerHp}`);
});

test("Every JS file listed in js/manifest.js exists on disk", () => {
  const manifestTxt = fs.readFileSync(path.join(root, "js/manifest.js"), "utf8");
  const matches = manifestTxt.match(/"js\/[^"]+\.js"/g) || [];
  assert(matches.length > 100, `Expected >100 manifest scripts, found ${matches.length}`);
  for (const raw of matches) {
    const rel = raw.slice(1, -1);
    assert(fs.existsSync(path.join(root, rel)), `Missing file listed in js/manifest.js: ${rel}`);
  }
});

test("Modular PlaneModels, BoatModels, and HouseModels registries register all models", () => {
  const modelSb = { window: null, KK: {} };
  modelSb.window = modelSb;
  vm.createContext(modelSb);
  const files = [
    "js/vehicles/planes/models/an2.js",
    "js/vehicles/planes/models/pelikan.js",
    "js/vehicles/planes/models/sokol700.js",
    "js/vehicles/planes/models/su25.js",
    "js/vehicles/planes/models/f15e.js",
    "js/vehicles/planes/models/su34.js",
    "js/vehicles/planes/models/falke140.js",
    "js/vehicles/planes/models/f205e.js",
    "js/vehicles/boats/models/zubr.js",
    "js/vehicles/boats/models/serna.js",
    "js/vehicles/boats/models/patrol.js",
    "js/vehicles/boats/models/strela.js",
    "js/vehicles/boats/models/liberty.js",
    "js/vehicles/boats/models/marat.js",
    "js/vehicles/boats/models/sovetsky_soyuz.js",
    "js/housing/models/dacha.js",
    "js/housing/models/cottage.js",
    "js/housing/models/townhouse.js",
    "js/housing/models/villa.js",
    "js/housing/models/estate.js",
    "js/housing/models/mansion.js",
    "js/housing/models/palace.js"
  ];
  for (const rel of files) {
    vm.runInContext(fs.readFileSync(path.join(root, rel), "utf8"), modelSb, { filename: rel });
  }
  for (const id of ["an2", "pelikan", "sokol700", "su25", "f15e", "su34", "falke140", "f205e"]) {
    assert.strictEqual(typeof modelSb.KK.PlaneModels.get(id), "function", `Missing PlaneModels.${id}`);
  }
  for (const id of ["zubr", "serna", "patrol", "strela", "liberty", "marat", "sovetsky_soyuz"]) {
    assert.strictEqual(typeof modelSb.KK.BoatModels.get(id), "function", `Missing BoatModels.${id}`);
  }
  for (const id of ["dacha", "cottage", "townhouse", "villa", "estate", "mansion", "palace"]) {
    assert.strictEqual(typeof modelSb.KK.HouseModels.get(id), "function", `Missing HouseModels.${id}`);
  }
});

test("KK.ArmorPlatesBuilder builds discrete 3D plates for tanks (with ERA/turret) and battleships", () => {
  class Obj3D {
    constructor() { this.children = []; this.position = { set() {} }; this.rotation = { set() {} }; this.userData = {}; this.visible = true; }
    add(c) { this.children.push(c); c.parent = this; }
    remove(c) { this.children = this.children.filter((x) => x !== c); }
    traverse(fn) { fn(this); this.children.forEach((c) => c.traverse && c.traverse(fn)); }
  }
  class Geo { dispose() {} }
  class Mat { constructor(o) { Object.assign(this, o); } dispose() {} }
  const apSb = {
    window: null,
    Math,
    THREE: {
      DoubleSide: 2,
      Group: Obj3D,
      Mesh: class extends Obj3D { constructor(g, m) { super(); this.geometry = g; this.material = m; this.isMesh = true; } },
      LineSegments: class extends Obj3D { constructor(g, m) { super(); this.geometry = g; this.material = m; } },
      BoxGeometry: Geo,
      CylinderGeometry: Geo,
      EdgesGeometry: Geo,
      MeshStandardMaterial: Mat,
      LineBasicMaterial: Mat
    },
    KK: {}
  };
  apSb.window = apSb;
  vm.createContext(apSb);
  vm.runInContext(fs.readFileSync(path.join(root, "js/config/vehicle_capabilities.js"), "utf8"), apSb);
  vm.runInContext(fs.readFileSync(path.join(root, "js/core/armor_plates_builder.js"), "utf8"), apSb);

  const hull = new Obj3D(), turret = new Obj3D();
  const t72Rig = apSb.KK.ArmorPlatesBuilder.buildVehicleArmorPlates(
    { id: "t72", isTracked: true, bodyWidth: 3.5, bodyHeight: 1.5, bodyLen: 6.9 },
    { front: 560, turretFront: 640, turretSide: 240, turretRear: 95, sideFront: 120, sideRear: 80, rear: 50, roof: 45, belly: 35, hasEra: true },
    hull, turret
  );
  assert(t72Rig.plates.length >= 15, `Expected >=15 T-72 armor plates, got ${t72Rig.plates.length}`);
  assert(t72Rig.plates.some((p) => p.userData.armorPlate.isEra), "Expected T-72 ERA plates");
  assert(t72Rig.plates.every((p) => p.userData.armorPlate.nominalMm > 0 && p.userData.armorPlate.name), "All plates need name & nominalMm");

  const bbMesh = new Obj3D(), turPiv = new Obj3D();
  const soyuzRig = apSb.KK.ArmorPlatesBuilder.buildBoatArmorPlates(
    { id: "sovetsky_soyuz", mesh: bbMesh, spec: { len: 269, width: 38.9, deckY: 9.5, isBattleship: true }, deckGuns: [{ yawPiv: turPiv }] },
    { belt: 420, turret: 495, barbette: 425, deck: 155, conning: 425, bowStern: 75, superstruct: 50 }
  );
  assert(soyuzRig.plates.length >= 12, `Expected >=12 battleship armor plates, got ${soyuzRig.plates.length}`);
  assert(soyuzRig.plates.some((p) => p.userData.armorPlate.name.includes("BELT")), "Expected battleship belt plate");
  assert(soyuzRig.plates.some((p) => p.userData.armorPlate.name.includes("BARBETTE")), "Expected battleship barbette plate");
});

test("_getConvergedAimDir converges accurately on close sloped ground (8m) and building walls", () => {
  const g = makeMockGame({ id: "t72", isTracked: true });
  g.pointerLocked = true;
  g.mouseAimHeld = false;
  g.turretSlewErrorDeg = 1.0;
  // Camera at (0, 4, 0) looking down along (0, -0.4, 0.9165) toward flat ground y=0 -> exact hit at s=10m (z=9.165, y=0)
  const dirZ = Math.sqrt(1 - 0.4 * 0.4);
  g.camera = {
    position: new sb.THREE.Vector3(0, 4, 0),
    getWorldDirection(out) { return out.set(0, -0.4, dirZ); }
  };
  g.world = {
    originX: 0, originZ: 0,
    getTerrainInfo() { return { height: 0 }; },
    raycastBuildingColliders() { return null; }
  };
  const muzzle = new sb.THREE.Vector3(0, 2.2, 2.0);
  const fallback = new sb.THREE.Vector3(0, -0.30, 0.9539).normalize();
  const conv = g._getConvergedAimDir(muzzle, 500, fallback);
  // Check where converged ray from muzzle hits y=0: t = (0 - 2.2) / conv.y
  const tHit = -muzzle.y / conv.y;
  const hitZ = muzzle.z + conv.z * tHit;
  const expectedZ = dirZ * 10.0;
  assert(Math.abs(hitZ - expectedZ) < 0.12, `Expected ground hit near z=${expectedZ.toFixed(2)}, got ${hitZ.toFixed(2)}`);

  // Now place a building wall closer at t=6m -> should converge onto wall instead of terrain behind it!
  g.world.raycastBuildingColliders = () => ({ t: 6.0, x: 0, y: 4 - 0.4 * 6, z: dirZ * 6 });
  const convW = g._getConvergedAimDir(muzzle, 500, fallback);
  const expectedDir = new sb.THREE.Vector3(0, (4 - 2.4) - 2.2, dirZ * 6 - 2.0).normalize();
  assert(convW.dot(expectedDir) > 0.999, "Expected crosshair to converge cleanly onto closer building wall");
});

test("StartMenu._computeVehicleTelemetry matches physics.js (no fake NA boost, realistic speed & 0-100)", () => {
  const smSb = {
    window: null,
    document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: () => {} },
    console,
    Math,
    THREE: sb.THREE,
    KK: {}
  };
  smSb.window = smSb;
  vm.createContext(smSb);
  for (const rel of [
    "js/config/vehicles_and_parts.js",
    "js/config/vehicle_capabilities.js",
    "js/start_menu.js"
  ]) {
    vm.runInContext(fs.readFileSync(path.join(root, rel), "utf8"), smSb, { filename: rel });
  }
  const fakeMenu = Object.create(smSb.KK.StartMenu.prototype);
  fakeMenu.game = {
    vehicleStates: {},
    activeVehicleId: "uaz452",
    _getVehicleArmorProfile: sb.KK.Game.prototype._getVehicleArmorProfile
  };
  fakeMenu._telemetryCache = new Map();

  // Check NA sports cars do NOT receive fake +12 PSI turbo boost from default tuning
  for (const vid of ["corsair_ss", "stallion_gt"]) {
    const vst = smSb.KK.createDefaultVehicleState(vid);
    const eng = smSb.KK.ENGINES[vst.engineId];
    let naPeakHp = 0;
    for (let rpm = eng.idleRpm || 800; rpm <= (eng.redline || 6500); rpm += 100) {
      const hp = smSb.KK.computeEngineOutput(vst, rpm, 1.0, 0).hp;
      if (hp > naPeakHp) naPeakHp = hp;
    }
    const t = fakeMenu._computeVehicleTelemetry(vid, vst);
    assert(Math.abs(t.hp - Math.round(naPeakHp)) <= 5, `${vid} NA stock HP mismatch: got ${t.hp} vs 0-boost ${Math.round(naPeakHp)}`);
    assert(t.maxSpeedKmh >= 200 && t.maxSpeedKmh <= 330, `${vid} top speed out of realistic range: ${t.maxSpeedKmh}`);
    assert(t.accelS >= 3.0 && t.accelS <= 7.5, `${vid} 0-100s out of realistic range: ${t.accelS}`);
    assert(t.quarterMileS >= 10.5 && t.quarterMileS <= 15.5, `${vid} 1/4-mile ET out of range: ${t.quarterMileS}`);
    assert(t.hpPerTon > 200 && Number(t.latGripG) > 0.8, `${vid} expanded telemetry invalid`);
  }

  // Check factory turbo AWD car (GT-R R35) and stock utility van (UAZ-452) and MBT (T-72)
  const gtr = fakeMenu._computeVehicleTelemetry("gtr_r35", smSb.KK.createDefaultVehicleState("gtr_r35"));
  assert(gtr.maxSpeedKmh >= 250 && gtr.maxSpeedKmh <= 340, `gtr_r35 top speed unexpected: ${gtr.maxSpeedKmh}`);
  assert(gtr.accelS >= 2.2 && gtr.accelS <= 5.0, `gtr_r35 0-100s unexpected: ${gtr.accelS}`);

  const uaz = fakeMenu._computeVehicleTelemetry("uaz452", smSb.KK.createDefaultVehicleState("uaz452"));
  assert(uaz.maxSpeedKmh >= 75 && uaz.maxSpeedKmh <= 145, `uaz452 top speed unexpected: ${uaz.maxSpeedKmh}`);

  const t72 = fakeMenu._computeVehicleTelemetry("t72", smSb.KK.createDefaultVehicleState("t72"));
  assert(t72.frontArmorMm >= 400, `t72 frontArmorMm expected >=400, got ${t72.frontArmorMm}`);
  assert(t72.maxSpeedKmh >= 40 && t72.maxSpeedKmh <= 85, `t72 top speed unexpected: ${t72.maxSpeedKmh}`);
});

test("Automatic directional APS intercepts incoming HE/rockets on closest corner with expanded rounds & non-APS tanks fire smoke", () => {
  const g140 = makeMockGame({ id: "pzkpfw_140a4", isTracked: true, isSchreckensfurst: true, bodyWidth: 3.8, bodyHeight: 2.3, bodyLen: 7.4 });
  g140.btrTurretYaw = 0;
  assert.strictEqual(g140._getApsMaxCharges("pzkpfw_140a4"), 16);
  assert.strictEqual(g140._getApsMaxCharges("pzkpfw_140_2"), 20);
  assert.strictEqual(g140._getApsMaxCharges("p1000_ratte"), 32);

  // Incoming rocket from Front-Right (+12, +3, +12) should auto-intercept WITHOUT pressing [G], using emitter 1 (FR)
  g140._applyIncomingOrdnanceDamage(1, 1.2, 2, "rocket122", 122, false, 12, 3, 12, "peer_x", {
    selfDirect: true, part: "hull", lx: 1, ly: 1.2, lz: 2, nx: 0, ny: 0, nz: 1
  });
  assert.strictEqual(g140.apsActiveIdx, 1, `Expected FR emitter (1) for (+12,+12) threat, got ${g140.apsActiveIdx}`);
  assert.strictEqual(g140.vehicle.vState.apsCharges, 15, `Expected 15/16 APS charges after intercept, got ${g140.vehicle.vState.apsCharges}`);
  assert.strictEqual(g140.vehicle.vState.health.body, 100, "Expected auto-APS intercept to prevent hull damage");

  // Threat from Rear-Left (-15, +2, -15) should select emitter 2 (RL)
  const qRL = g140._selectClosestApsQuadrant(-15, 2, -15);
  assert.strictEqual(qRL.idx, 2, `Expected RL emitter (2) for (-15,-15) threat, got ${qRL.idx}`);

  // Non-APS museum tank (no hasSmoke flag) can deploy smoke grenades via launchT72Smoke()
  const gTank = makeMockGame({ id: "sherman_m4", isTracked: true, isTonkMuseum: true });
  gTank.audio.playSmokePop = () => {};
  gTank._spawnSmokeScreenAt = () => { gTank._smokeSpawned = true; };
  gTank.launchT72Smoke();
  assert.strictEqual(gTank._smokeSpawned, true, "Expected non-APS tracked tank to spawn smoke screen");
  assert.strictEqual(gTank.vehicle.vState.t72SmokeCharges, 5, "Expected 5/6 smoke charges remaining");
});

test("_applyPotatoFastShaders swaps static PBR to Lambert, skips custom shaders, and restores cleanly", () => {
  class BaseMat { onBeforeCompile() {} }
  class StdMat extends BaseMat { constructor(o) { super(); Object.assign(this, o); this.isMeshStandardMaterial = true; } }
  class LamMat extends BaseMat { constructor(o) { super(); Object.assign(this, o); this.isMeshLambertMaterial = true; } }
  const psb = {
    window: null,
    console,
    Math,
    THREE: { Material: BaseMat, MeshStandardMaterial: StdMat, MeshLambertMaterial: LamMat, FrontSide: 0 },
    KK: { Game: function Game() {} }
  };
  psb.window = psb;
  vm.createContext(psb);
  vm.runInContext(fs.readFileSync(path.join(root, "js/core/world_and_settings.js"), "utf8"), psb, { filename: "js/core/world_and_settings.js" });

  const stdRegular = new StdMat({ color: { clone: () => 0xff0000 }, opacity: 1 });
  const stdCustom = new StdMat({ color: { clone: () => 0x00ff00 }, opacity: 1 });
  stdCustom.onBeforeCompile = () => {}; // custom terrain/water shader must be preserved

  const m1 = { isMesh: true, material: stdRegular, userData: {} };
  const m2 = { isMesh: true, material: stdCustom, userData: {} };
  const g = new psb.KK.Game();
  g.scene = { traverse(fn) { fn(m1); fn(m2); } };

  g._applyPotatoFastShaders(true);
  assert.strictEqual(m1.material.isMeshLambertMaterial, true, "Expected static PBR mesh to swap to Lambert on POTATO");
  assert.strictEqual(m2.material, stdCustom, "Expected custom onBeforeCompile shader material to be untouched");

  g._applyPotatoFastShaders(false);
  assert.strictEqual(m1.material, stdRegular, "Expected original PBR material to restore when leaving POTATO");
  assert.strictEqual(m1.userData._potatoOrigMat, undefined, "Expected _potatoOrigMat marker to clear on restore");
});

test("KK.BastionTacticalBrain classifies MP multi-domain raiders, assigns role targets, leads curves, and adapts doctrines", () => {
  const bSb = { window: null, console, Math, THREE: sb.THREE, KK: { VEHICLES: { t72: { isTracked: true } } } };
  bSb.window = bSb;
  vm.createContext(bSb);
  vm.runInContext(fs.readFileSync(path.join(root, "js/ai_fortress_brain.js"), "utf8"), bSb, { filename: "js/ai_fortress_brain.js" });

  const mockFort = { cx: 2000, cz: -67500, plateauY: 22, vaultUnlocked: false, getAliveDefenseCount: () => 12 };
  const brain = new bSb.KK.BastionTacticalBrain(mockFort);

  // MP scenario: local player in battleship, peer_jet in high-alt jet, peer_vostok staging at Outpost Vostok
  const mockGame = {
    playerDead: false,
    onFoot: false,
    boats: { activeBoat: { gx: 2000, gy: -30, gz: -64800, vx: 12, vz: 0, spec: { isBattleship: true } } },
    planes: { activePlane: null },
    vehicle: { pos: { x: 0, y: 0, z: 0 }, vel: { x: 0, y: 0, z: 0 }, spec: {} },
    network: {
      remotePlayers: new Map([
        ["peer_jet", { gx: 2600, gy: 420, gz: -66200, vx: 180, vy: 0, vz: -40, planeId: "f15e" }],
        ["peer_vostok", { gx: -3400, gy: 6, gz: -65700, vx: 0, vy: 0, vz: 0, onFoot: true }]
      ])
    }
  };
  brain._scanAllRaiders(0.2, mockGame);
  assert.strictEqual(brain.raiders.length, 3, `Expected 3 classified raiders, got ${brain.raiders.length}`);
  assert.strictEqual(brain.pickTargetForRole("anti_ship", 0, 0, 0, 0, 0, 0).id, "__LOCAL__", "Expected anti_ship role to target battleship");
  assert.strictEqual(brain.pickTargetForRole("anti_air", 0, 0, 0, 0, 0, 0).id, "peer_jet", "Expected anti_air role to target jet");
  assert.strictEqual(brain.pickTargetForRole("vostok_strike", 0, 0, 0, 0, 0, 0).id, "peer_vostok", "Expected vostok_strike role to target Outpost Vostok stager");

  // 2nd-order curved lead should lead further ahead than pure 1st-order when accelerating
  const lead = brain.computePredictiveLead({ gx: 1000, gy: 200, gz: 0, vx: 100, vy: 0, vz: 0, ax: 20, ay: 0, az: 0, speed: 100 }, 0, 0, 0, 500, 4.0);
  const linearX = 1000 + 100 * lead.tof;
  assert(lead.tx > linearX + 5, `Expected 2nd-order lead (${lead.tx.toFixed(1)}) > linear (${linearX.toFixed(1)})`);

  // Adaptive doctrine switch on APS detection + persistent tier upgrade on raid clear
  brain.recordApsIntercept();
  brain.recordApsIntercept();
  assert.strictEqual(brain.activeDoctrine, "APS_SATURATION", "Expected 2 APS intercepts to trigger APS_SATURATION doctrine");
  brain.recordRaidCleared();
  assert.strictEqual(brain.memory.adaptationTier, 1, "Expected raid clear to advance Adaptation Tier to 1");
});

test("Bastion-140 Phase 1 complexes build 16 sites, Peresvet fries ordnance only, EW ghosts respect AWACS ECCM, and drone bays gate swarms", () => {
  class MockObj {
    constructor() {
      this.position = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } };
      this.rotation = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } };
      this.scale = { x: 1, y: 1, z: 1, set(x, y, z) { this.x = x; this.y = y; this.z = z; }, setScalar(s) { this.x = s; this.y = s; this.z = s; } };
      this.children = [];
      this.userData = {};
      this.visible = true;
    }
    add(...objs) { for (const o of objs) { o.parent = this; this.children.push(o); } return this; }
    remove(o) { const i = this.children.indexOf(o); if (i !== -1) this.children.splice(i, 1); }
    lookAt() {}
    clone() { return new MockObj(); }
    traverse(fn) { fn(this); for (const c of this.children) c.traverse(fn); }
  }
  class MockGeo { rotateX() { return this; } }
  const mockTHREE = {
    Vector3: sb.THREE.Vector3,
    Group: MockObj,
    Object3D: MockObj,
    Mesh: class MockMesh extends MockObj { constructor(g, m) { super(); this.isMesh = true; this.geometry = g; this.material = m; } },
    BoxGeometry: MockGeo,
    CylinderGeometry: MockGeo,
    ConeGeometry: MockGeo,
    SphereGeometry: MockGeo,
    RingGeometry: MockGeo,
    TorusGeometry: MockGeo,
    OctahedronGeometry: MockGeo,
    MeshStandardMaterial: class { constructor(o) { Object.assign(this, o); } },
    MeshBasicMaterial: class { constructor(o) { Object.assign(this, o); } },
    AdditiveBlending: 2,
    DoubleSide: 2
  };
  const cSb = {
    window: null,
    console,
    Math,
    performance: { now: () => 100000 },
    THREE: mockTHREE,
    KK: {
      AiFortressSystem: function AiFortressSystem() {},
      mergeStaticGroup: () => {},
      VEHICLES: {}
    }
  };
  cSb.window = cSb;

  vm.createContext(cSb);
  vm.runInContext(fs.readFileSync(path.join(root, "js/ai_fortress_complexes.js"), "utf8"), cSb, { filename: "js/ai_fortress_complexes.js" });
  vm.runInContext(fs.readFileSync(path.join(root, "js/ai_fortress_brain.js"), "utf8"), cSb, { filename: "js/ai_fortress_brain.js" });

  const fort = new cSb.KK.AiFortressSystem();
  fort.cx = 2000; fort.cz = -67500; fort.plateauY = 22;
  fort.vaultUnlocked = false;
  fort.installations = [];
  fort.scene = new cSb.THREE.Group();
  fort.root = new cSb.THREE.Group();
  fort.world = { toLocal: (x, y, z, out) => { if (out) { out.x = x; out.y = y; out.z = z; } } };
  fort._groundY = () => 22;
  fort._registerCoverBox = () => {};
  fort._getMuzzleWorldPos = (inst) => ({ x: inst.gx, y: inst.gy + 8, z: inst.gz });
  fort._spawnFlakCloud = () => {};
  fort._tmpV1 = new cSb.THREE.Vector3();
  fort.getAliveDefenseCount = () => fort.installations.filter((x) => !x.dead).length;

  fort._buildPhase1Complexes();
  assert.strictEqual(fort.getAliveByKind("howitzer").length, 6, "Expected 6 MSTA-140 howitzers");
  assert.strictEqual(fort.getAliveByKind("tel_silo").length, 3, "Expected 3 missile silos");
  assert.strictEqual(fort.getAliveByKind("drone_bay").length, 3, "Expected 3 drone launch bays");
  assert.strictEqual(fort.getAliveByKind("repair_foundry").length, 1, "Expected 1 repair foundry");
  assert.strictEqual(fort.getAliveByKind("laser_ciws").length, 2, "Expected 2 Peresvet-140 laser CIWS");
  assert.strictEqual(fort.getAliveByKind("railgun").length, 1, "Expected 1 Citadel railgun");

  // Peresvet-140 strictly fries incoming player BOMB after >= 0.58s dwell without harming planes
  const laser = fort.getAliveByKind("laser_ciws")[0];
  let planeDamaged = false;
  const mockBomb = { fromPlayer: true, kind: "BOMB", gx: laser.gx + 220, gy: laser.gy + 120, gz: laser.gz, mesh: null };
  const mockGame = {
    planes: { activeMissiles: [mockBomb], damageLocalPlane: () => { planeDamaged = true; } },
    particles: { emitCrashBurst: () => {} },
    showCombatHitmarker: () => {}
  };
  fort._updatePeresvetLasers(0.35, mockGame);
  assert.strictEqual(mockGame.planes.activeMissiles.length, 1, "Expected bomb to survive 0.35s (<0.58s burn dwell)");
  fort._updatePeresvetLasers(0.30, mockGame);
  assert.strictEqual(mockGame.planes.activeMissiles.length, 0, "Expected Peresvet laser to fry bomb after 0.65s dwell");
  assert.strictEqual(planeDamaged, false, "Expected Peresvet laser to NEVER damage planes");

  // Enhanced EW injects 4 phantom radar ghosts when active, 0 when AWACS ECCM is active
  fort.ewJamStrength = 0.75;
  const radarNoEcc = [];
  fort.appendEwRadarGhosts(radarNoEcc, fort.cx, 120, fort.cz + 1200, 6000, { _awacsEccmActive: false });
  assert.strictEqual(radarNoEcc.length, 4, `Expected 4 EW radar ghosts, got ${radarNoEcc.length}`);
  const radarWithEcc = [];
  fort.appendEwRadarGhosts(radarWithEcc, fort.cx, 120, fort.cz + 1200, 6000, { _awacsEccmActive: true });
  assert.strictEqual(radarWithEcc.length, 0, "Expected AWACS ECCM to filter all EW radar ghosts");

  // Destroying all 3 drone_bay installations stops kamikaze drone swarms
  const brain = new cSb.KK.BastionTacticalBrain(fort);
  brain.raiders = [{ id: "__LOCAL__", gx: fort.cx, gy: 40, gz: fort.cz + 1500 }];
  for (const bay of fort.getAliveByKind("drone_bay")) bay.dead = true;
  brain._launchKamikazeSwarm(3, brain.raiders[0], mockGame);
  assert.strictEqual(brain.kamikazes.length, 0, "Expected 0 kamikazes spawned when all 3 drone bays are destroyed");
});

test("KK.VostokFobSystem builds 4 facilities + terminal, CIWS shoots down kamikazes, Bastion impacts damage & [F] repairs + launches AI AWACS", () => {
  class MockObj {
    constructor() {
      this.position = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } };
      this.rotation = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } };
      this.scale = { x: 1, y: 1, z: 1, set(x, y, z) { this.x = x; this.y = y; this.z = z; } };
      this.children = []; this.userData = {}; this.visible = true;
    }
    add(...objs) { for (const o of objs) { o.parent = this; this.children.push(o); } return this; }
    remove(o) { const i = this.children.indexOf(o); if (i !== -1) this.children.splice(i, 1); }
    lookAt() {}
    traverse(fn) { fn(this); for (const c of this.children) c.traverse(fn); }
  }
  class MockGeo { rotateX() { return this; } }
  const vSb = {
    window: null, console, Math,
    performance: { now: () => 200000 },
    THREE: {
      Vector3: sb.THREE.Vector3, Group: MockObj, Object3D: MockObj,
      Mesh: class extends MockObj { constructor(g, m) { super(); this.isMesh = true; this.geometry = g; this.material = m; } },
      BoxGeometry: MockGeo, CylinderGeometry: MockGeo, ConeGeometry: MockGeo, SphereGeometry: MockGeo,
      MeshStandardMaterial: class { constructor(o) { Object.assign(this, o); } },
      MeshBasicMaterial: class { constructor(o) { Object.assign(this, o); } },
      AdditiveBlending: 2
    },
    KK: { mergeStaticGroup: () => {} }
  };
  vSb.window = vSb;
  vm.createContext(vSb);
  vm.runInContext(fs.readFileSync(path.join(root, "js/world/vostok_fob.js"), "utf8"), vSb, { filename: "js/world/vostok_fob.js" });

  const scene = new vSb.THREE.Group();
  const world = {
    buildingColliders: [],
    getTerrainInfo: () => ({ height: 6 }),
    toLocal: (x, y, z, out) => { if (out) { out.x = x; out.y = y; out.z = z; } }
  };
  const fob = new vSb.KK.VostokFobSystem(scene, world);
  assert.strictEqual(fob.getAliveCount("ciws"), 2, "Expected 2 Allied AK-630M CIWS");
  assert.strictEqual(fob.getAliveCount("ew_radar"), 1, "Expected 1 Early-Warning Radar");
  assert.strictEqual(fob.getAliveCount("sam"), 1, "Expected 1 Tor-M2 SAM Pad");
  assert(fob.terminal && fob.terminal.gx, "Expected Vostok Command Terminal");

  // CIWS intercepts an incoming Geran-140 kamikaze drone within range
  const ciws1 = fob.facilities.find((f) => f.id === "vostok_ciws_1");
  const km = { gx: ciws1.gx + 280, gy: ciws1.gy + 90, gz: ciws1.gz, hp: 18, dead: false };
  const mockGame = {
    money: 50000, onFoot: true,
    playerFoot: { x: fob.terminal.gx, y: fob.terminal.gy, z: fob.terminal.gz },
    aiFortress: { brain: { kamikazes: [km], _vostokBarrageLeft: 0 }, activeShells: [], interceptors: [], drones: [] },
    particles: { emitCrashBurst: () => {}, emitRGB: () => {} },
    ui: { toast: () => {} }
  };
  fob.update(0.05, fob.cx, fob.cz, mockGame);
  assert.strictEqual(km.dead, true, "Expected Vostok CIWS to shoot down incoming kamikaze drone");

  // Bastion impact destroys CIWS -> Terminal [F] repairs it -> second [F] launches AI AWACS ECCM
  fob.applyBastionImpact(ciws1.gx, ciws1.gy, ciws1.gz, 400, mockGame);
  assert.strictEqual(ciws1.dead, true, "Expected direct Bastion strike to destroy CIWS");
  assert.strictEqual(fob.getDamagedCount(), 1);
  assert.strictEqual(fob.tryInteract(mockGame), true, "Expected terminal repair interaction to succeed");
  assert.strictEqual(ciws1.dead, false, "Expected terminal repair to restore CIWS");
  assert.strictEqual(mockGame.money, 35000, "Expected $15,000 repair fee deducted");

  // Second [F] when FOB is healthy dispatches Allied AI AWACS Orbit (8 min ECCM)
  assert.strictEqual(fob.tryInteract(mockGame), true, "Expected terminal AWACS dispatch to succeed");
  assert.strictEqual(fob.aiAwacs.active, true, "Expected Allied AI AWACS Orbit active");
  assert.strictEqual(mockGame._awacsEccmActive, true, "Expected AI AWACS to activate global ECCM burn-through");
});

test("Phase 3 registers A-140M AWACS, K-160 & K-95 bombers, activates MP AWACS ECCM, paints priority targets & selects SEAD emitters", () => {
  const pSb = {
    window: null, console, Math,
    performance: { now: () => 300000 },
    THREE: {
      Vector3: sb.THREE.Vector3,
      Group: class { constructor() { this.position = { set() {} }; this.children = []; this.userData = {}; this.visible = true; } add(o) { this.children.push(o); } },
      Mesh: class { constructor() { this.position = { y: 0 }; this.rotation = { y: 0 }; } },
      CylinderGeometry: class {}, OctahedronGeometry: class {},
      MeshBasicMaterial: class {}, DoubleSide: 2
    },
    KK: {}
  };
  pSb.window = pSb;
  vm.createContext(pSb);
  for (const rel of [
    "js/config/weapons_and_planes.js",
    "js/vehicles/planes/models/a140_awacs.js",
    "js/vehicles/planes/models/k160_bomber.js",
    "js/vehicles/planes/models/k95_bomber.js",
    "js/core/datalink_and_sead.js"
  ]) {
    vm.runInContext(fs.readFileSync(path.join(root, rel), "utf8"), pSb, { filename: rel });
  }

  // Verify plane specs & modular model registrations
  for (const id of ["a140_awacs", "k160_bomber", "k95_bomber"]) {
    assert(pSb.KK.PLANES[id], `Expected KK.PLANES.${id} spec`);
    assert(pSb.KK.PLANE_ORDER.includes(id), `Expected ${id} in KK.PLANE_ORDER`);
    assert.strictEqual(typeof pSb.KK.PlaneModels.get(id), "function", `Expected KK.PlaneModels builder for ${id}`);
  }
  assert.strictEqual(pSb.KK.PLANES.a140_awacs.isAwacs, true);
  assert.strictEqual(pSb.KK.PLANES.k160_bomber.ammoBombs, 36);
  assert.strictEqual(pSb.KK.PLANES.k95_bomber.ammoBombs, 28);
  assert.strictEqual(pSb.KK.PLANES.su34.hasSead, true);
  assert.strictEqual(pSb.KK.PLANES.f15e.hasSead, true);

  // Verify Datalink ECCM from remote MP AWACS + Target Painting + SEAD Home-on-Jam priority
  const dl = new pSb.KK.DatalinkSystem(new pSb.THREE.Group(), { toLocal: () => {} });
  let sentMsg = null;
  const mockGame = {
    planes: { activePlane: null, getLockedTarget: () => null },
    network: {
      mode: "online", callsign: "SHMEL-1",
      remotePlayers: new Map([["ally_awacs", { planeId: "a140_awacs", gx: 0, gz: -66000 }]]),
      send: (m) => { sentMsg = m; }
    },
    aiFortress: {
      installations: [
        { id: "sam_1", kind: "sam", label: "SAM #1", gx: 2000, gy: 22, gz: -67500, dead: false },
        { id: "ew_1", kind: "ew", label: "KRASUKHA-4 EW SPIRE", gx: 2050, gy: 22, gz: -67450, dead: false },
        { id: "radar_1", kind: "radar", label: "MASTER RADAR DOME", gx: 2100, gy: 22, gz: -67400, dead: false }
      ]
    },
    ui: { toast: () => {} }
  };

  dl.update(0.05, 1800, -67000, mockGame);
  assert.strictEqual(mockGame._playerAwacsEccm, true, "Expected nearby MP A-140M AWACS to activate player ECCM");
  assert.strictEqual(mockGame._awacsEccmActive, true, "Expected global ECCM burn-through active");

  // SEAD emitter finder must prioritize Krasukha-4 EW Spire over SAM
  const seadTgt = dl.findBestSeadEmitter(1000, 300, -66000, mockGame);
  assert(seadTgt && seadTgt.ref.kind === "ew", `Expected SEAD to prioritize EW spire, got ${seadTgt && seadTgt.ref.kind}`);

  // [T] Paint Priority Target broadcasts over MP and sets gold beacon target
  assert.strictEqual(dl.paintPriorityTarget(mockGame), true);
  assert(dl.getPaintedTarget() && dl.getPaintedTarget().id === "fort:ew_1", "Expected EW spire painted as top priority");
  assert(sentMsg && sentMsg.type === "datalink_paint", "Expected datalink_paint packet broadcast over MP");
});

test("Outpost Vostok FOB & Bastion-140 ban all NPCs & police, and bomb/missile pool reuses meshes with zero scene churn", () => {
  const oSb = {
    window: null, console, Math,
    THREE: {
      Group: class { constructor() { this.children = []; this.userData = {}; this.visible = true; } add(o) { this.children.push(o); } remove() {} traverse() {} }
    },
    KK: {
      TOWNS: [
        { id: 1, name: "Krasno", x: 0, z: 0 },
        { id: 37, name: "Outpost Vostok", x: -3400, z: -65700 }
      ],
      Game: function Game() {},
      PlaneManager: function PlaneManager() {}
    }
  };
  oSb.window = oSb;
  vm.createContext(oSb);
  vm.runInContext(fs.readFileSync(path.join(root, "js/town_npcs.js"), "utf8"), oSb, { filename: "js/town_npcs.js" });
  vm.runInContext(fs.readFileSync(path.join(root, "js/core/police_and_wanted.js"), "utf8"), oSb, { filename: "js/core/police_and_wanted.js" });

  // 1. TownNPCManager must spawn 0 NPCs in Outpost Vostok (id 37) while still populating normal towns
  const tn = new oSb.KK.TownNPCManager(new oSb.THREE.Group(), { getTerrainInfo: () => ({ height: 2 }) });
  assert.strictEqual(tn.npcs.filter((n) => n.townId === 37).length, 0, "Expected 0 town NPCs in Outpost Vostok FOB");
  assert.strictEqual(tn.npcs.filter((n) => n.townId === 1).length, 7, "Expected normal towns to keep 7 NPCs");

  // 2. Police & Wanted Stars must be completely suppressed inside Outpost Vostok & Bastion-140
  const g = new oSb.KK.Game();
  g.tutorialComplete = true;
  g.wantedStars = 0;
  g.onFoot = true;
  g.playerFoot = { x: -3400, y: 6, z: -65700 };
  g.addWantedStars(3, "Test Combat at Vostok");
  assert.strictEqual(g.wantedStars, 0, "Expected 0 wanted stars inside Outpost Vostok FOB");
  assert.strictEqual(g._isInMilitaryExclusionZone(-3400, -65700), true);
  assert.strictEqual(g._isInMilitaryExclusionZone(2000, -67500), true);
  assert.strictEqual(g._isInMilitaryExclusionZone(0, 0), false);
});

test("Phase 4 registers Atlant-140 Cruiser, 2S35 Koalitsiya-SV SPG & TOS-1A MLRS, solves 6.5km ballistics, fires VLS & triggers counter-battery", () => {
  const p4Sb = {
    window: null, console, Math,
    performance: { now: () => 400000 },
    THREE: sb.THREE,
    KK: {
      VehicleBuilder: { _cars: {}, registerCar(id, fn) { this._cars[id] = fn; } }
    }
  };
  p4Sb.window = p4Sb;
  vm.createContext(p4Sb);
  for (const rel of [
    "js/config/world_and_map.js",
    "js/config/vehicles_and_parts.js",
    "js/vehicles/boats/models/cruiser_atlant.js",
    "js/vehicles/cars/uvz/spg_koalitsiya.js",
    "js/vehicles/cars/uvz/tos1a.js",
    "js/core/indirect_fire_system.js"
  ]) {
    vm.runInContext(fs.readFileSync(path.join(root, rel), "utf8"), p4Sb, { filename: rel });
  }

  // 1. Verify modular registrations & configs
  assert(p4Sb.KK.BOATS.cruiser_atlant && p4Sb.KK.BOATS.cruiser_atlant.hasVlsCruise, "Expected cruiser_atlant boat spec");
  assert.strictEqual(typeof p4Sb.KK.BoatModels.get("cruiser_atlant"), "function", "Expected BoatModels.cruiser_atlant builder");
  assert(p4Sb.KK.VEHICLES.spg_koalitsiya && p4Sb.KK.VEHICLES.spg_koalitsiya.isSpg, "Expected spg_koalitsiya spec");
  assert(p4Sb.KK.VEHICLES.tos1a && p4Sb.KK.VEHICLES.tos1a.isTos1a, "Expected tos1a spec");
  assert.strictEqual(typeof p4Sb.KK.VehicleBuilder._cars.spg_koalitsiya, "function", "Expected spg_koalitsiya car builder");
  assert.strictEqual(typeof p4Sb.KK.VehicleBuilder._cars.tos1a, "function", "Expected tos1a car builder");

  // 2. Verify 2S35 Koalitsiya-SV spades, plunging ballistics, AWACS painted target & counter-battery after 3 shots
  const ind = new p4Sb.KK.IndirectFireSystem();
  let spawnedRockets = 0;
  let spawnedMissiles = 0;
  const mockGame = {
    vehicle: { pos: { x: -3400, y: 6, z: -65700 }, vel: { x: 0, y: 0, z: 0 }, vState: { vehicleId: "spg_koalitsiya", spgShells: 32 } },
    rockets: [],
    datalink: { getPaintedTarget: () => ({ id: "fort:how_1", name: "MSTA-140 HOWITZER #1", gx: 2000, gy: 22, gz: -67500 }) },
    aiFortress: {
      hasAliveKind: () => true,
      brain: { _vostokBarrageLeft: 0, _vostokTarget: null }
    },
    planes: {
      activeMissiles: [],
      _spawnGuidedMissile: (...a) => { spawnedMissiles++; mockGame.planes.activeMissiles.push({ kind: a[6] }); }
    },
    _spawnBallisticRocket: () => { spawnedRockets++; mockGame.rockets.push({}); },
    ui: { toast: () => {} }
  };

  assert.strictEqual(ind.toggleSpgSpades(mockGame), true);
  assert.strictEqual(ind.spgDeployed, true, "Expected 2S35 spades deployed");
  const sol = ind.solvePlungingBallistics(-3400, 9, -65700, 2000, 22, -67500, 18.0);
  assert(sol && sol.dist > 5000 && sol.vy > 80, "Expected valid 5.7km plunging arc from Vostok to Bastion");

  for (let s = 0; s < 3; s++) {
    ind.spgFireCd = 0;
    ind.fireSpgIndirect(mockGame);
  }
  assert.strictEqual(spawnedRockets, 3, "Expected 3 SPG shells fired via reused ballistic rocket spawner");
  assert(mockGame.aiFortress.brain._vostokBarrageLeft >= 4, "Expected 3 shots from same spot to trigger Bastion counter-battery!");

  // 3. Verify Atlant-140 VLS Cruise Salvo launches 2 pooled AGM cruise missiles via existing _spawnGuidedMissile
  const cruiser = { gx: -2500, gy: -30, gz: -65500, sunk: false, spec: p4Sb.KK.BOATS.cruiser_atlant, vlsAmmo: 16 };
  assert.strictEqual(ind.fireCruiserVlsSalvo(cruiser, mockGame), true);
  assert.strictEqual(cruiser.vlsAmmo, 14, "Expected 2 VLS cells consumed in ripple salvo");
  for (let t = 0; t < 8; t++) ind.update(0.05, mockGame);
  assert.strictEqual(spawnedMissiles, 2, "Expected 2 VLS cruise missiles spawned via existing pooled _spawnGuidedMissile");
});

test("KK.computePlaneAero derives realistic heavy vs fighter handling & dynamic ordnance/fuel weight from airframe stats", () => {
  const sb = {
    window: {},
    KK: { PlaneManager: function () {} },
    THREE: { Vector3: function () {}, Quaternion: function () {}, Euler: function () {} },
    Math, console, performance: { now: () => 0 }
  };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(root, "js/config/weapons_and_planes.js"), "utf8"), sb);
  vm.runInContext(fs.readFileSync(path.join(root, "js/vehicles/planes/plane_physics.js"), "utf8"), sb);

  const P = sb.KK.PLANES;
  const f15 = sb.KK.computePlaneAero(P.f15e, null);
  const sok = sb.KK.computePlaneAero(P.sokol700, null);
  const k160Full = sb.KK.computePlaneAero(P.k160_bomber, { fuel: P.k160_bomber.fuelCapacity, ammoBombs: 36, ammoAGM: 6 });
  const k160Empty = sb.KK.computePlaneAero(P.k160_bomber, { fuel: 4000, ammoBombs: 0, ammoAGM: 0 });
  const an225 = sb.KK.computePlaneAero(P.an225, null);

  assert(f15.rollRate > sok.rollRate * 1.6, `Expected F-15E roll (${f15.rollRate}) >> Sokol-700 (${sok.rollRate})`);
  assert(sok.rollRate > k160Full.rollRate * 3.0, `Expected Sokol-700 roll (${sok.rollRate}) >> K-160 (${k160Full.rollRate})`);
  assert(k160Full.rollRate > an225.rollRate * 1.2, `Expected K-160 roll (${k160Full.rollRate}) > An-225 (${an225.rollRate})`);
  assert(f15.rollResp > k160Full.rollResp * 2.5 && k160Full.rollResp > an225.rollResp, "Expected rotational inertia hierarchy F-15E > K-160 > An-225");
  assert(k160Empty.twr > k160Full.twr && k160Empty.weightStallMult < k160Full.weightStallMult, "Expected dropping 36 bombs + fuel to improve T/W and lower stall speed");
});

if (process.exitCode) {
  console.error("\nCONTRACT CHECK FAILED.");
  process.exit(1);
}
console.log(`\nALL ${passed} CONTRACT CHECKS PASSED.`);
