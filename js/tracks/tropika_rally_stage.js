// ============================================================================
// RACETRACK MODULE: Sirkuit Reli Gunung Api (Original Volcanic Rally Stage)
// Reworked at cx: 74400, cz: 67600, yaw: 0.24 with 1 km start/finish straight,
// wider 16.0m roadbed, switchbacks, hairpins, volcanic ridge climbs/drops
// (-24m to +84m), 22 checkpoints, and no crossings.
// ============================================================================
KK.TrackRegistry.register({
  id: "tropika_rally_stage",
  name: "Sirkuit Reli Gunung Api (Volcanic Rally Stage)",
  shortTitle: "TROPIKA RALLY",
  cx: 74400,
  cz: 67600,
  rx: 2150,
  rz: 1650,
  trackWidth: 16.0,
  yaw: 0.24,
  checkpointCount: 22,
  isGpCircuit: true,
  isRallyTrack: true,
  waypoints: [
    [ -2080,   -830,    0],
    [ -1620,  -1035,    8],
    [ -1160,  -1240,   16],
    [  -540,  -1020,   28],
    [    60,  -1280,   46],
    [   740,  -1060,   58],
    [  1320,  -1340,   74],
    [  1860,  -1040,   84],
    [  1980,   -460,   62],
    [  1260,   -620,   50],
    [  1760,   -160,   36],
    [  1080,   -260,   26],
    [  1680,    180,   12],
    [  1120,    240,    4],
    [  1860,    680,  -14],
    [  1640,   1240,  -24],
    [  1060,   1040,  -10],
    [  1280,   1440,    8],
    [   620,   1480,   24],
    [   440,    980,   34],
    [   -40,   1120,   20],
    [  -260,   1480,    4],
    [  -840,   1420,  -12],
    [ -1360,   1160,    6],
    [  -920,    840,   22],
    [ -1560,    680,   34],
    [ -1080,    380,   42],
    [ -1780,    240,   26],
    [ -1240,    -60,   18],
    [ -1840,   -420,   10],
    [ -1420,   -720,    5]
  ],
  desc: "Original volcanic gravel rally stage with a 1 km start/finish straight, widened 16m roadbed, zig-zag caldera switchbacks, tight hairpins, gorge compressions, -24m to +84m elevation relief, and 22 checkpoints."
});
