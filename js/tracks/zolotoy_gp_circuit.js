// ============================================================================
// RACETRACK MODULE: Zolotoy International Grand Prix Circuit (1:1 Silverstone Complex)
// True orthographic 5,891m 1:1 Silverstone Grand Prix Circuit starting on the
// classic Western National Pit Straight (Woodcote -> Copse) with a wide
// branching tarmac Pit Stop complex, lush British green turf & perimeter woods,
// PLUS all driveable auxiliary tracks (National, International, Historic Bridge,
// Stowe Inner & NE Handling) — only the 5.89 km GP loop counts for leaderboard!
// ============================================================================
KK.TrackRegistry.register({
  id: "zolotoy_gp_circuit",
  name: "Zolotoy International Grand Prix Circuit",
  shortTitle: "ZOLOTOY GP",
  cx: -61800,
  cz: 63600,
  rx: 880,
  rz: 820,
  trackWidth: 22,
  yaw: 0,
  startSampleFrac: 0.042,
  isGpCircuit: true,
  isAirfieldComplex: true,
  hasSkidpad: false,
  extraGrandstands: [
    // Stowe outer grandstand
    { x: 825, z: 32, rotY: -1.45, len: 105, tiers: 5 },
    // Club / Vale outer grandstand
    { x: 475, z: 635, rotY: 2.75, len: 95, tiers: 5 },
    // Hamilton Straight (The Wing) outer grandstand (cleanly SW outside Hamilton Straight!)
    { x: 118, z: 482, rotY: 2.38, len: 115, tiers: 5 },
    // Becketts / Maggotts north grandstand
    { x: -95, z: -635, rotY: 0.05, len: 105, tiers: 5 }
  ],
  brakingZones: [
    // Copse (end of Western Start/Finish Straight, heading N)
    { endX: -757, endZ: -333, dirX: -0.10, dirZ: -0.995, side: -1 },
    // Stowe (end of Hangar Straight, heading ESE along [502,-199]->[642,-105])
    { endX: 675, endZ: -83, dirX: 0.83, dirZ: 0.56, side: -1 },
    // Vale (end of Stowe-Vale straight, heading SW)
    { endX: 468, endZ: 400, dirX: -0.77, dirZ: 0.64, side: -1 },
    // Brooklands (end of Wellington Straight, heading SW)
    { endX: -555, endZ: 136, dirX: -0.61, dirZ: 0.79, side: -1 }
  ],
  floodlights: [
    [-810, 110], [-820, -40], [-835, -200],
    [-645, 50], [-655, -140],
    [-240, -610], [20, -645],
    [805, -20], [795, 175],
    [470, 640], [140, 480], [-505, 465]
  ],
  // Official timed & leaderboard-eligible 5,891m Silverstone Grand Prix Circuit
  // Starts on the classic Western Straight (Woodcote -> Copse, heading North)
  waypoints: [
    // Western National Pit Straight (Start/Finish, heading N toward Copse)
    [ -701,   172],
    [ -715,    60],
    [ -729,   -78],
    [ -743,  -217],
    [ -757,  -333],
    // Turn 1 Copse -> Straight to Maggotts (heading E)
    [ -746,  -400],
    [ -680,  -449],
    [ -572,  -480],
    [ -443,  -489],
    [ -321,  -502],
    // Maggotts -> Becketts -> Chapel
    [ -254,  -543],
    [ -209,  -552],
    [ -157,  -520],
    [  -94,  -511],
    [  -38,  -560],
    [   14,  -578],
    [   63,  -543],
    [   98,  -462],
    // Hangar Straight (heading ESE)
    [  209,  -386],
    [  356,  -293],
    [  502,  -199],
    [  642,  -105],
    // Stowe -> Straight to Vale (heading SW)
    [  726,   -34],
    [  757,    56],
    [  733,   145],
    [  651,   234],
    [  555,   324],
    [  468,   400],
    // Vale -> Club
    [  482,   449],
    [  496,   493],
    [  443,   556],
    [  377,   578],
    // Hamilton Straight (heading NW)
    [  311,   534],
    [  171,   408],
    [   21,   257],
    // Abbey -> Farm Curve
    [   -7,   185],
    [   -3,    94],
    [   -3,    -2],
    [  -28,   -96],
    [  -87,  -185],
    // Village -> The Loop -> Aintree
    [ -136,  -266],
    [ -118,  -308],
    [  -45,  -333],
    [  -21,  -364],
    [  -42,  -400],
    [ -111,  -413],
    [ -188,  -409],
    [ -237,  -333],
    // Wellington Straight (heading SW)
    [ -349,  -172],
    [ -460,    -7],
    [ -555,   136],
    // Brooklands -> Luffield
    [ -572,   203],
    [ -544,   257],
    [ -478,   270],
    [ -439,   315],
    [ -446,   373],
    [ -492,   395],
    [ -551,   359],
    // Woodcote (back onto Western Straight)
    [ -645,   275]
  ],
  // Full Silverstone Complex Auxiliary Tracks (driveable free-roam / trackdays; NOT timed on leaderboard)
  auxTracks: [
    // 1. Wide Branching Pit Lane (branches off Woodcote exit, runs through the Pit Stop apron, rejoins before Copse!)
    { name: "Zolotoy Pit Lane", closed: false, width: 18, waypoints: [[-698, 178], [-680, 118], [-686, 48], [-699, -78], [-713, -206], [-724, -278], [-757, -338]] },
    // 2. National Circuit Cut-Through (Maggotts -> Wellington Straight, forms 2.64 km National Circuit)
    { name: "National Circuit Link", closed: false, width: 18, waypoints: [[-220, -547], [-192, -489], [-188, -409]] },
    // 3. International Circuit Cut-Through (The Loop -> Hangar Straight, forms 2.98 km International Circuit)
    { name: "International Circuit Link", closed: false, width: 18, waypoints: [[-28, -373], [14, -431], [49, -476], [98, -462]] },
    // 4. Historic Bridge & Priory Link (classic Abbey -> Bridge -> Priory -> Brooklands bypass)
    { name: "Historic Bridge & Priory Link", closed: false, width: 16, waypoints: [[-3, 94], [-10, 205], [-64, 295], [-169, 319], [-274, 310], [-356, 234], [-422, 158], [-495, 145], [-555, 176]] },
    // 5. Zolotoy Infield Circuit (1.74 km infield handling & trackday circuit inside Hangar/Stowe/Vale)
    { name: "Zolotoy Infield Circuit", closed: true, width: 14, waypoints: [[80, -168], [206, -65], [363, 11], [429, 83], [377, 225], [290, 252], [255, 145], [202, 114], [162, 47], [77, -56], [46, -132]] },
    // 6. North-East Handling & Rallycross Circuit (outside Becketts / Hangar Straight)
    { name: "NE Handling Circuit", closed: true, width: 14, waypoints: [[162, -688], [267, -703], [339, -627], [391, -502], [429, -426], [366, -386], [279, -404], [216, -480], [178, -569], [145, -641]] }
  ],
  desc: "1:1 Scale 5.89 km Zolotoy GP Complex — classic Western Start/Finish straight with wide branching tarmac Pit Stop, lush British green turf, anti-cheat timed GP Circuit + full auxiliary track network!"
});
