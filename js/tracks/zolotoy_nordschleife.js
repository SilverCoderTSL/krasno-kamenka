// ============================================================================
// RACETRACK MODULE: Zolotoy Nordschleife (20.8 km Savanna "Green Hell")
// Full-Scale 20,832m 3D Elevation Profile: [lx, lz, dy]
// ============================================================================
KK.TrackRegistry.register({
  id: "zolotoy_nordschleife",
  name: "Zolotoy Nordschleife (20.8 km Savanna Ring)",
  shortTitle: "ZOLOTOY RING",
  cx: -74400,
  cz: 54000,
  rx: 2723,
  rz: 1985,
  trackWidth: 16.5,
  yaw: -0.18,
  isGpCircuit: true,
  isNordschleife: true,
  waypoints: [
    // North back straight (going east)
    [ -2477,  -1603,   0],
    [ -1940,  -1730,   8],
    [ -1408,  -1826,  16],
    [  -820,  -1850,  30],
    [  -243,  -1865,  42],
    [   390,  -1830,  28],
    [  1020,  -1768,  12],
    [  1620,  -1640, -15],
    [  2186,  -1476, -32],
    [  2450,  -1180, -22],
    [  2574,   -826, -10],

    // Clean non-intersecting U-turn hairpin (enters left at z ~ -950, curves DOWN, exits right at z ~ -440)
    [  2250,   -920,   4],
    [  1850,   -980,  16],
    [  1500,   -960,  26],
    [  1320,   -840,  34],
    [  1300,   -680,  32],
    [  1440,   -540,  24],
    [  1750,   -440,  14],
    [  2088,   -214,   4],

    // East descent (smooth sweep, no spike)
    [  2380,     80, -12],
    [  2603,    311, -26],
    [  2460,    600,   0],
    [  2220,    880,  24],
    [  2420,   1200,  45],
    [  2574,   1535,  62],

    // South technical section (going west)
    [  2150,   1740,  70],
    [  1603,   1826,  76],
    [  1250,   1580,  74],
    [   894,   1340,  72],
    [   560,   1580,  84],
    [   243,   1826,  96],
    [  -150,   1620,  82],
    [  -534,   1400,  68],
    [  -840,   1640,  56],
    [ -1117,   1865,  44],
    [ -1580,   1810,  50],
    [ -1991,   1700,  56],

    // West switchbacks (going north)
    [ -1800,   1380,  40],
    [ -1574,   1120,  24],
    [ -1980,   1000,  32],
    [ -2380,    894,  38],
    [ -2140,    620,  26],
    [ -1894,    380,  14],
    [ -2260,    230,  18],
    [ -2603,    117,  22],
    [ -2580,   -320,  15],
    [ -2545,   -758,   8],
    [ -2580,  -1040,   5],
    [ -2603,  -1282,   2],
    [ -2550,  -1460,   1]
  ],
  desc: "Full 20.8 km (1:1 Nordschleife length!) technical endurance circuit on the Northwest Savanna Plateau — clean non-intersecting hairpin, high-density vertices, 128m of vertical relief, Flugplatz jump crest, Fuchsröhre compression, Caracciola-Karussell, Hohe Acht summit & 2.1 km Döttinger Höhe back straight!"
});
