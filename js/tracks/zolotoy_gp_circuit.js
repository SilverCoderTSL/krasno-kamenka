// ============================================================================
// RACETRACK MODULE: Zolotoy International Grand Prix Circuit
// Customize waypoints, trackWidth, surface flags, or custom props freely!
// ============================================================================
KK.TrackRegistry.register({
  id: "zolotoy_gp_circuit",
  name: "Zolotoy International Grand Prix Circuit",
  shortTitle: "ZOLOTOY GP",
  cx: -61800,
  cz: 63600,
  rx: 1120,
  rz: 740,
  trackWidth: 20,
  yaw: 0.12,
  isGpCircuit: true,
  hasSkidpad: true,
  paddockRect: { minX: -640, maxX: 580, minZ: -620, maxZ: -335, blend: 80 },
  extraGrandstands: [
    { x: 420, z: -562, rotY: -0.14, len: 92, tiers: 5 }
  ],
  brakingZones: [
    { endX: 380, endZ: -518, dirX: 1, dirZ: 0, side: -1 },
    { endX: 510, endZ: 565, dirX: 0.65, dirZ: 0.76, side: 1 }
  ],
  floodlights: [
    [-460, -540], [-260, -540], [-60, -540], [180, -540], [420, -520],
    [-260, -440], [80, -440], [960, -280], [960, 120],
    [480, 580], [-380, 520], [-980, -140]
  ],
  waypoints: [
    [ -920,  -480],
    [  380,  -520],
    [  960,  -340],
    [ 1080,   -40],
    [  820,   220],
    [  360,   120],
    [  120,   340],
    [  520,   580],
    [   60,   680],
    [ -420,   520],
    [ -260,   180],
    [ -680,   260],
    [-1040,    40],
    [-1020,  -280]
  ],
  desc: "Massive 5.6 km Zolotoy Savanna Grand Prix Circuit with 1.3 km pit straight, sweeping S-curves, double-apex hairpins, red/white curbs & grandstands — push 300+ km/h!"
});
