// ============================================================================
// RACETRACK MODULE: Zolotoy International Grand Prix Circuit (1:1 Silverstone GP)
// Exact 5,891m 1:1 Silverstone Grand Prix layout: Hamilton Straight, Abbey,
// Farm, Village, The Loop, Aintree, Wellington Straight, Brooklands, Luffield,
// Woodcote, National Straight, Copse, Maggotts, Becketts, Chapel, Hangar
// Straight, Stowe, Vale & Club!
// ============================================================================
KK.TrackRegistry.register({
  id: "zolotoy_gp_circuit",
  name: "Zolotoy International Grand Prix Circuit",
  shortTitle: "ZOLOTOY GP",
  cx: -61800,
  cz: 63600,
  rx: 960,
  rz: 620,
  trackWidth: 18,
  yaw: 0,
  startSampleFrac: 0.032,
  isGpCircuit: true,
  hasSkidpad: false,
  extraGrandstands: [
    // Stowe outer grandstand
    { x: 910, z: 25, rotY: -1.45, len: 105, tiers: 5 },
    // Club / Vale outer grandstand
    { x: 525, z: 555, rotY: 2.75, len: 95, tiers: 5 },
    // Woodcote / National Straight outer grandstand
    { x: -865, z: -40, rotY: 1.52, len: 110, tiers: 5 },
    // Becketts / Maggotts north grandstand
    { x: -110, z: -555, rotY: 0.05, len: 105, tiers: 5 }
  ],
  brakingZones: [
    // Abbey (end of Hamilton Straight, heading NW)
    { endX: 24, endZ: 226, dirX: -0.78, dirZ: -0.62, side: -1 },
    // Brooklands (end of Wellington Straight, heading SW)
    { endX: -626, endZ: 120, dirX: -0.66, dirZ: 0.75, side: -1 },
    // Stowe (end of Hangar Straight, heading ESE)
    { endX: 819, endZ: -30, dirX: 0.89, dirZ: 0.46, side: -1 },
    // Vale (end of Stowe-Vale straight, heading SW)
    { endX: 528, endZ: 352, dirX: -0.82, dirZ: 0.57, side: -1 }
  ],
  floodlights: [
    [290, 490], [160, 410], [45, 310],
    [245, 315], [120, 225],
    [-260, -525], [20, -565],
    [890, -15], [880, 155],
    [520, 560], [-560, 405], [-895, -160]
  ],
  waypoints: [
    // Hamilton Straight (Start/Finish past The Wing, heading NW)
    [  350,   470],
    [  193,   360],
    [   24,   226],
    // Turn 1 Abbey -> Turn 2 Farm Curve
    [   -8,   163],
    [   -4,    83],
    [   -4,    -2],
    [  -31,   -85],
    [  -98,  -163],
    // Turn 3 Village -> Turn 4 The Loop -> Turn 5 Aintree
    [ -153,  -234],
    [ -134,  -272],
    [  -51,  -293],
    [  -23,  -321],
    [  -47,  -352],
    [ -126,  -364],
    [ -212,  -360],
    [ -267,  -293],
    // Wellington Straight (heading SW)
    [ -393,  -152],
    [ -519,    -6],
    [ -626,   120],
    // Turn 6 Brooklands -> Turn 7 Luffield
    [ -645,   179],
    [ -614,   226],
    [ -539,   238],
    [ -496,   277],
    [ -504,   329],
    [ -555,   348],
    [ -622,   317],
    // Turn 8 Woodcote -> National Pit Straight (heading N)
    [ -728,   242],
    [ -791,   151],
    [ -807,    53],
    [ -822,   -69],
    [ -838,  -191],
    [ -854,  -293],
    // Turn 9 Copse -> Straight to Maggotts (heading E)
    [ -842,  -352],
    [ -767,  -396],
    [ -645,  -423],
    [ -500,  -431],
    [ -362,  -443],
    // Turn 10-14 Maggotts -> Becketts -> Chapel
    [ -287,  -478],
    [ -236,  -486],
    [ -177,  -459],
    [ -106,  -451],
    [  -43,  -494],
    [   16,  -510],
    [   71,  -478],
    [  110,  -407],
    // Hangar Straight (heading ESE)
    [  236,  -341],
    [  402,  -258],
    [  567,  -175],
    [  724,   -93],
    // Turn 15 Stowe -> Straight to Vale (heading SW)
    [  819,   -30],
    [  854,    49],
    [  827,   128],
    [  734,   207],
    [  626,   285],
    [  528,   352],
    // Turn 16-17 Vale -> Turn 18 Club
    [  543,   396],
    [  559,   435],
    [  500,   490],
    [  425,   510]
  ],
  desc: "1:1 Scale 5.89 km Grand Prix Circuit (Silverstone GP layout) — Hamilton Straight, Abbey, Village, The Loop, Wellington Straight, Brooklands, Luffield, Copse, Maggotts-Becketts-Chapel, Hangar Straight, Stowe, Vale & Club!"
});
