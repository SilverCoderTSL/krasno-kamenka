// ============================================================================
// RACETRACK MODULE: Zolotoy Nordschleife (20.8 km Savanna "Green Hell")
// Full-Scale 20,832m 3D Elevation Profile: [lx, lz, dy]
// ============================================================================
KK.TrackRegistry.register({
  id: "zolotoy_nordschleife",
  name: "Zolotoy Nordschleife (20.8 km Savanna Ring)",
  cx: -74400,
  cz: 54000,
  rx: 2723,
  rz: 1985,
  trackWidth: 16.5,
  yaw: -0.18,
  isGpCircuit: true,
  isNordschleife: true,
  waypoints: [
    [ -2477,  -1603,   0],
    [ -1408,  -1826,  16],
    [  -243,  -1865,  42],
    [  1020,  -1768,  12],
    [  2186,  -1476, -32],
    [  2574,   -826, -10],
    [  1797,   -602,  22],
    [  1311,  -1020,  34],
    [  2088,   -214,   4],
    [  2603,    311, -26],
    [  2156,    894,  24],
    [  2574,   1535,  62],
    [  1603,   1826,  76],
    [   894,   1282,  72],
    [   243,   1826,  96],
    [  -534,   1379,  68],
    [ -1117,   1865,  44],
    [ -1991,   1700,  56],
    [ -1574,   1088,  24],
    // --- Replaced overlapping segment with a smooth U-turn loop ---
    [ -2200,   1250,  32],
    [ -2850,   1050,  45],
    [ -3000,    450,  38],
    [ -2450,    180,  20],
    // -------------------------------------------------------------
    [ -1894,    369,  14],
    [ -2603,    117,  22],
    [ -2545,   -758,   8],
    [ -2603,  -1282,   2]
  ],
  desc: "Full 20.8 km (1:1 Nordschleife length!) technical endurance circuit on the Northwest Savanna Plateau — 128m of vertical relief, Flugplatz jump crest, Fuchsröhre compression, Caracciola-Karussell, Hohe Acht summit & 2.1 km Döttinger Höhe back straight!"
});
