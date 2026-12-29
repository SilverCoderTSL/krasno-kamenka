// ============================================================================
// js/config/vehicles_and_parts.js — Ground Vehicles, Engines, Tires, Rims, Paint, Parts, Upgrades, Trailers & Tuning Math
// ============================================================================
window.KK = window.KK || {};

KK.TIRE_COMPOUNDS = {
  street_touring: {
    id: "street_touring", name: "Street Touring Radial (S/T)", short: "STREET", price: 650,
    grip: { race_tarmac: 1.00, asphalt: 1.00, gravel: 0.86, dirt: 0.78, mud: 0.52, sand: 0.64, snow: 0.66, bad_road: 0.78 },
    wetMult: 1.06, heatRate: 0.88, wearRate: 0.82, optTemp: 72,
    punctureResist: 0.16, dragMult: 0.92,
    desc: "Quiet all-season street radial with dependable rain grip and long tread life."
  },
  all_terrain: {
    id: "all_terrain", name: "All-Terrain Overland (A/T)", short: "A/T", price: 0,
    grip: { race_tarmac: 0.95, asphalt: 0.96, gravel: 1.04, dirt: 1.05, mud: 1.00, sand: 1.04, snow: 1.02, bad_road: 1.04 },
    wetMult: 1.00, heatRate: 0.92, wearRate: 0.88, optTemp: 70,
    punctureResist: 0.22, dragMult: 1.00,
    desc: "Balanced all-rounder for mixed tarmac, gravel, and moderate trails."
  },
  drift_compound: {
    id: "drift_compound", name: "Formula Drift Hard-Compound (DRIFT)", short: "DRIFT", price: 1650,
    grip: { race_tarmac: 0.91, asphalt: 0.90, gravel: 0.82, dirt: 0.74, mud: 0.48, sand: 0.60, snow: 0.56, bad_road: 0.70 },
    wetMult: 0.88, heatRate: 0.66, wearRate: 0.72, optTemp: 96, pacejkaC: 1.46,
    punctureResist: 0.18, dragMult: 0.94,
    desc: "Hard-shoulder drift rubber with progressive breakaway, forgiving slide control & slow overheating."
  },
  street_sport: {
    id: "street_sport", name: "Apex Semi-Slick Sport (R-SPEC)", short: "SPORT", price: 1850,
    grip: { race_tarmac: 1.14, asphalt: 1.12, gravel: 0.86, dirt: 0.78, mud: 0.54, sand: 0.66, snow: 0.58, bad_road: 0.72 },
    wetMult: 0.90, heatRate: 1.06, wearRate: 1.12, optTemp: 82,
    punctureResist: 0.12, dragMult: 0.88,
    desc: "Razor-sharp asphalt & Krasny-Ring grip with crisp turn-in and strong braking bite."
  },
  track_slick: {
    id: "track_slick", name: "Circuit Racing Slick (SLICK)", short: "SLICK", price: 3400,
    grip: { race_tarmac: 1.28, asphalt: 1.22, gravel: 0.68, dirt: 0.60, mud: 0.34, sand: 0.46, snow: 0.36, bad_road: 0.54 },
    wetMult: 0.60, heatRate: 1.24, wearRate: 1.45, optTemp: 92,
    punctureResist: 0.08, dragMult: 0.84,
    desc: "Maximum dry-tarmac competition grip! Sketchy in rain and off-road — keep them warm."
  },
  mud_terrain: {
    id: "mud_terrain", name: "Deep-Lug Mud Bogger (M/T)", short: "MUD M/T", price: 2400,
    grip: { race_tarmac: 0.86, asphalt: 0.88, gravel: 1.12, dirt: 1.18, mud: 1.44, sand: 1.10, snow: 1.14, bad_road: 1.26 },
    wetMult: 0.96, heatRate: 1.02, wearRate: 0.95, optTemp: 66,
    punctureResist: 0.48, dragMult: 1.14,
    desc: "Massive sidewall lugs chew through Black Timber bogs & Hell-Road craters!"
  },
  snow_studded: {
    id: "snow_studded", name: "Arctic Carbide-Studded Snow", short: "STUDDED", price: 2300,
    grip: { race_tarmac: 0.88, asphalt: 0.90, gravel: 1.08, dirt: 1.05, mud: 1.08, sand: 0.95, snow: 1.50, bad_road: 1.14 },
    wetMult: 1.02, heatRate: 0.96, wearRate: 1.05, optTemp: 55,
    punctureResist: 0.42, dragMult: 1.08,
    desc: "Tungsten studs bite icy Razorback Switchbacks & snowy northern climbs!"
  },
  desert_paddle: {
    id: "desert_paddle", name: "Liwa Sand-Dune Paddle & Aramid", short: "SAND", price: 2150,
    grip: { race_tarmac: 0.84, asphalt: 0.86, gravel: 1.04, dirt: 1.08, mud: 1.12, sand: 1.48, snow: 1.04, bad_road: 1.12 },
    wetMult: 0.90, heatRate: 0.94, wearRate: 0.92, optTemp: 74,
    punctureResist: 0.45, dragMult: 1.06,
    desc: "Wide flotation tread floats effortlessly across Red Sands Desert dunes!"
  }
};

KK.RIM_STYLES = {
  steel_mil:   { id: "steel_mil",   name: "Heavy 8-Lug Military Steel" },
  sport5:      { id: "sport5",      name: "Classic 5-Spoke Alloy" },
  te37:        { id: "te37",        name: "Kurogane K-37 6-Spoke" },
  mesh:        { id: "mesh",        name: "Valkyrie Multi-Spoke Mesh" },
  turbofan:    { id: "turbofan",    name: "Rally Turbofan" },
  rpf1:        { id: "rpf1",        name: "Kurogane PF-1 Twin-6" },
  ce28n:       { id: "ce28n",       name: "Kurogane K-28 10-Spoke" },
  meister_s1:  { id: "meister_s1",  name: "Meister-5 Deep-Dish" },
  watanabe:    { id: "watanabe",    name: "Kurogane Classic 8-Spoke" },
  oz_rally:    { id: "oz_rally",    name: "Boreal Rally Dish" },
  bbs_lm:      { id: "bbs_lm",      name: "Valkyrie LM Split-Y" },
  advan_gt:    { id: "advan_gt",    name: "Valkyrie GT Concave 5" },
  advan_sa3r:  { id: "advan_sa3r",  name: "Kurogane Tri-Blade 3R" },
  ssr_prof:    { id: "ssr_prof",    name: "Apex Pro-SP1" },
  rotiform:    { id: "rotiform",    name: "Aero-R Turbodisc" },
  beadlock12:  { id: "beadlock12",  name: "12-Bolt Offroad Beadlock" },
  humvee_mil:  { id: "humvee_mil",  name: "Ironforge Armored Beadlock" },
  soviet_dish: { id: "soviet_dish", name: "Soviet Stamped Steel Dish" },
  deep_star5:  { id: "deep_star5",  name: "Deep-Dish 5-Star" },
  split_y10:   { id: "split_y10",   name: "PT-R TRAMO Split-Y 10" },
  turbine:     { id: "turbine",     name: "Directional Turbine 12" },
  aero_disc:   { id: "aero_disc",   name: "Group-B Full Aero Disc" },
  wire_classic:{ id: "wire_classic",name: "Classic 16-Wire Spoke" },
  forged_7:    { id: "forged_7",    name: "Forged Monoblock 7-Spoke" },
  centerlock:  { id: "centerlock",  name: "GT3 Centerlock Hex-Nut" }
};
KK.getDefaultRimStyle = function(vid) {
  if (vid === "humvee" || vid === "humvee_recon" || vid === "humvee_turret") return "humvee_mil";
  if (vid === "kamaz" || vid === "ural" || vid === "maz537" || vid === "btr80" || vid === "komodo_std" || vid === "komodo_recon" || vid === "komodo_turret" || vid === "uaz_buhanka" || vid === "lc79") return "steel_mil";
  if (vid === "gtr_r35" || vid === "gr_gt" || vid === "adder_vx") return "split_y10";
  if (vid === "wrx") return "ce28n";
  if (vid === "evo") return "split_y10";
  if (vid === "supra") return "te37";
  if (vid === "porsche_dakar") return "split_y10";
  if (vid === "audi_quattro") return "turbofan";
  if (vid === "bmw_e39" || vid === "camry") return "mesh";
  return "sport5";
};

KK.PAINT_FINISHES = {
  gloss: {
    id: "gloss", name: "Factory Gloss", badge: "GLOSS",
    roughness: 0.16, metalness: 0.16, clearcoat: 0.85, clearcoatRoughness: 0.10, envMapIntensity: 0.95,
    desc: "Classic automotive clearcoat shine"
  },
  matte: {
    id: "matte", name: "Stealth Matte", badge: "MATTE",
    roughness: 0.90, metalness: 0.03, clearcoat: 0.0, clearcoatRoughness: 1.0, envMapIntensity: 0.20,
    desc: "Flat tactical non-reflective finish"
  },
  satin: {
    id: "satin", name: "Silk Satin", badge: "SATIN",
    roughness: 0.44, metalness: 0.20, clearcoat: 0.22, clearcoatRoughness: 0.46, envMapIntensity: 0.60,
    desc: "Velvety semi-gloss vinyl wrap"
  },
  metallic: {
    id: "metallic", name: "Metallic Flake", badge: "METAL",
    roughness: 0.22, metalness: 0.70, clearcoat: 0.95, clearcoatRoughness: 0.08, envMapIntensity: 1.40,
    texture: "flake", bumpScale: 0.008,
    desc: "Deep metallic sparkle under clearcoat"
  },
  chrome: {
    id: "chrome", name: "Mirror Chrome", badge: "CHROME",
    roughness: 0.05, metalness: 0.98, clearcoat: 1.0, clearcoatRoughness: 0.03, envMapIntensity: 2.05,
    desc: "Pure mirror-plated reflective chrome"
  },
  brushed: {
    id: "brushed", name: "Brushed Metal", badge: "BRUSHED",
    roughness: 0.34, metalness: 0.88, clearcoat: 0.14, clearcoatRoughness: 0.36, envMapIntensity: 1.38,
    texture: "brushed", bumpScale: 0.016,
    desc: "Machined brushed aluminum grain"
  },
  pearlescent: {
    id: "pearlescent", name: "Chameleon Pearl", badge: "PEARL",
    roughness: 0.14, metalness: 0.56, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.55,
    sheen: 0.95, sheenColor: 0x00e5ff,
    desc: "Iridescent pearl clearcoat shimmer"
  },
  carbon: {
    id: "carbon", name: "Carbon Weave", badge: "CARBON",
    roughness: 0.26, metalness: 0.24, clearcoat: 0.92, clearcoatRoughness: 0.09, envMapIntensity: 1.20,
    texture: "carbon", bumpScale: 0.018,
    desc: "Exposed gloss-coated carbon fiber"
  },
  rusted: {
    id: "rusted", name: "Soviet Patina", badge: "PATINA",
    roughness: 0.86, metalness: 0.10, clearcoat: 0.0, clearcoatRoughness: 1.0, envMapIntensity: 0.28,
    texture: "patina", bumpScale: 0.025,
    desc: "Oxidized weathered enamel & rust"
  }
};

KK.TIRE_BRANDS = {
  krasnyscrap: { id: "krasnyscrap", name: "KrasnyScrap Surplus",    short: "KRASNY",   color: "#c6946b", gripMult: 0.93, punctureResist: 0.00, wearMult: 1.55, priceMult: 0.45, desc: "Cheap recapped Soviet rubber. Blows easily on sharp mountain rocks." },
  volgaworks:  { id: "volgaworks",  name: "VolgaWorks OEM Rubber",  short: "VOLGA",    color: "#9db4c4", gripMult: 1.00, punctureResist: 0.18, wearMult: 1.00, priceMult: 1.00, desc: "Dependable factory radial tires." },
  boreal:      { id: "boreal",      name: "Boreal Expedition 10-Ply",short: "BOREAL",  color: "#2ec4b6", gripMult: 1.03, punctureResist: 0.58, wearMult: 0.45, priceMult: 1.65, desc: "Steel-belted Siberian 10-ply sidewalls — laughs at sharp rocks & potholes!" },
  kurogane:    { id: "kurogane",    name: "Kurogane R-Spec",        short: "KUROGANE", color: "#ffb703", gripMult: 1.07, punctureResist: 0.38, wearMult: 0.85, priceMult: 2.10, desc: "Sticky Japanese rally/track compound with crisp turn-in bite." },
  valkyrie:    { id: "valkyrie",    name: "Valkyrie Aramid Pro",    short: "VALKYRIE", color: "#ff4d6d", gripMult: 1.11, punctureResist: 0.74, wearMult: 0.55, priceMult: 3.10, desc: "Military Aramid-woven apex rubber — high grip and near-unpoppable!" }
};

// ============================================================================
// VEHICLE MANUFACTURERS & CUSTOM SVG LOGOS (Clickable Dealership Brands!)
// ============================================================================
KK.MANUFACTURERS = {
  toyota: {
    id: "toyota", name: "Oregga", country: "Japan", tagline: "Unbreakable Overland Legends", color: "#eb0a1e",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,5 68,16 68,34 40,45 12,34 12,16" fill="#1b0d10" stroke="#eb0a1e" stroke-width="3.5"/><circle cx="40" cy="25" r="10" fill="none" stroke="#fff" stroke-width="3.2"/><line x1="22" y1="25" x2="58" y2="25" stroke="#eb0a1e" stroke-width="3"/></svg>`
  },
  nissan: {
    id: "nissan", name: "Travolt", country: "Japan", tagline: "Garuda & Desert Safari Icons", color: "#c3002f",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><circle cx="40" cy="25" r="20" fill="#18121a" stroke="#dce4ec" stroke-width="3.5"/><polygon points="44,9 26,27 38,27 34,41 54,22 41,22" fill="#ffbe0b" stroke="#c3002f" stroke-width="1.5"/></svg>`
  },
  subaru: {
    id: "subaru", name: "Sabeeru", country: "Japan", tagline: "Symmetrical AWD Boxer Rally", color: "#1554d1",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><ellipse cx="40" cy="25" rx="34" ry="19" fill="#0d2f7a" stroke="#c8d6e5" stroke-width="3"/><rect x="18" y="21" width="14" height="8" rx="2" fill="#38bdf8"/><rect x="48" y="21" width="14" height="8" rx="2" fill="#38bdf8"/><polygon points="40,12 43,21 51,25 43,29 40,38 37,29 29,25 37,21" fill="#ffd166"/></svg>`
  },
  mitsubishi: {
    id: "mitsubishi", name: "Molibition", country: "Japan", tagline: "Revolution Rally & Alpine 4x4s", color: "#e60012",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><path d="M12 37 L26 11 L40 27 L54 11 L68 37 L57 37 L51 24 L40 37 L29 24 L23 37 Z" fill="#e60012" stroke="#fff" stroke-width="1.2"/></svg>`
  },
  suzuki: {
    id: "suzuki", name: "Sushizi", country: "Japan", tagline: "Featherweight Mountain Goats", color: "#0055a5",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,6 70,40 10,40" fill="#0d2238" stroke="#38bdf8" stroke-width="3"/><text x="40" y="34" text-anchor="middle" fill="#ff4d6d" font-family="monospace" font-size="14" font-weight="900">SZ</text></svg>`
  },
  landrover: {
    id: "landrover", name: "Groundover", country: "UK", tagline: "Posh Supercharged V8 Luxury", color: "#005a2b",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><ellipse cx="40" cy="25" rx="34" ry="18" fill="#005a2b" stroke="#d4af37" stroke-width="3"/><text x="40" y="23" text-anchor="middle" fill="#fff" font-family="monospace" font-size="8.5" font-weight="bold">GROUND</text><text x="40" y="34" text-anchor="middle" fill="#ffd166" font-family="monospace" font-size="9" font-weight="bold">OVER</text></svg>`
  },
  uaz: {
    id: "uaz", name: "Argent", country: "USSR / Russia", tagline: "Glorious Indestructible Loaf Vans", color: "#558c52",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><ellipse cx="40" cy="25" rx="33" ry="18" fill="#1e2d1e" stroke="#85b87e" stroke-width="3"/><polygon points="40,10 58,34 49,34 40,21 31,34 22,34" fill="#85b87e"/><text x="40" y="39" text-anchor="middle" fill="#dce6dc" font-family="monospace" font-size="7.5" font-weight="bold">ARGENT</text></svg>`
  },
  amgeneral: {
    id: "amgeneral", name: "Ironforge Tactical", country: "USA", tagline: "Ultra-Wide Tactical Utility", color: "#b59d6b",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="10" y="10" width="60" height="30" rx="4" fill="#3a3628" stroke="#b59d6b" stroke-width="3"/><polygon points="40,14 54,25 40,36 26,25" fill="none" stroke="#e6cf95" stroke-width="3"/><circle cx="40" cy="25" r="4.5" fill="#e6cf95"/></svg>`
  },
  kamaz: {
    id: "kamaz", name: "Kamstroy", country: "Russia", tagline: "6x6 Heavy Expedition Titans", color: "#2d7dd2",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="8" y="12" width="64" height="26" rx="4" fill="#1b3552" stroke="#5aa9e6" stroke-width="3"/><text x="40" y="29" text-anchor="middle" fill="#fff" font-family="monospace" font-size="10.5" font-weight="bold">KAMSTROY</text></svg>`
  },
  gaz: {
    id: "gaz", name: "Volgastroy", country: "USSR / Russia", tagline: "Amphibious 8x8 Rescue Armor", color: "#e87a1a",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,5 70,20 62,43 18,43 10,20" fill="#2b3828" stroke="#e87a1a" stroke-width="3"/><text x="40" y="30" text-anchor="middle" fill="#ffbe5c" font-family="monospace" font-size="11.5" font-weight="bold">VTR</text></svg>`
  },
  maz: {
    id: "maz", name: "Beloruss Heavy", country: "Belarus", tagline: "38.8L Tank V12 8x8 Leviathans", color: "#c9382a",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="10" y="10" width="60" height="30" rx="3" fill="#2e1818" stroke="#e64c3c" stroke-width="3"/><text x="40" y="30" text-anchor="middle" fill="#ffd166" font-family="monospace" font-size="14" font-weight="bold">BMZ</text></svg>`
  },
  jeep: {
    id: "jeep", name: "Beep", country: "USA", tagline: "Rock-Rated Solid-Axle Icons", color: "#d98218",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="8" y="11" width="64" height="28" rx="4" fill="#1e241b" stroke="#d98218" stroke-width="3"/><circle cx="18" cy="25" r="4.5" fill="#fff4c2"/><circle cx="62" cy="25" r="4.5" fill="#fff4c2"/><text x="40" y="29" text-anchor="middle" fill="#ffd166" font-family="monospace" font-size="12" font-weight="900">BEEP</text></svg>`
  },
  dacia: {
    id: "dacia", name: "GD Niws", country: "Romania", tagline: "Good News! Sensible Transport", color: "#5f7a52",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="10" y="11" width="60" height="28" rx="6" fill="#1b2618" stroke="#9ec48b" stroke-width="3"/><text x="40" y="29" text-anchor="middle" fill="#c7e8b4" font-family="monospace" font-size="12" font-weight="900">GD NIWS</text></svg>`
  },
  lamborghini: {
    id: "lamborghini", name: "Toroferro Automobili & Trattori", country: "Italy", tagline: "Italian Hypercars & Giant Tractors", color: "#d4af37",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><path d="M18 8 L62 8 L58 34 L40 45 L22 34 Z" fill="#16181c" stroke="#d4af37" stroke-width="3"/><text x="40" y="23" text-anchor="middle" fill="#d4af37" font-family="monospace" font-size="7.5" font-weight="bold">TOROFERRO</text><text x="40" y="34" text-anchor="middle" fill="#e6ebef" font-family="monospace" font-size="6.8" font-weight="bold">TRATTORI</text></svg>`
  },
  uvz: {
    id: "uvz", name: "Krasnomash Works", country: "USSR / Russia", tagline: "Classified Heavy Armored Works", color: "#6b8e4e", secretOnly: true,
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,5 72,18 64,44 16,44 8,18" fill="#1b2618" stroke="#85b865" stroke-width="3"/><polygon points="40,12 44,23 55,23 46,29 49,39 40,33 31,39 34,29 25,23 36,23" fill="#e63946"/></svg>`
  },
  porsche: {
    id: "porsche", name: "Grandektov", country: "Germany", tagline: "Donneripp Steppe Rally Engineering", color: "#e63946",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><path d="M20 6 L60 6 L56 36 L40 46 L24 36 Z" fill="#d4af37" stroke="#181a1e" stroke-width="2.5"/><rect x="24" y="10" width="16" height="12" fill="#c1121f"/><rect x="40" y="22" width="14" height="12" fill="#c1121f"/><text x="40" y="20" text-anchor="middle" fill="#111" font-family="monospace" font-size="7.5" font-weight="900">GTD</text></svg>`
  },
  pindad: {
    id: "pindad", name: "DT Trindad", country: "Tropika", tagline: "Tropical Tactical Armor & Medium Tanks", color: "#2de08b",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,4 68,14 62,38 40,47 18,38 12,14" fill="#1e3528" stroke="#2de08b" stroke-width="3"/><polygon points="40,10 43.5,19 53,19 45.5,24.5 48.5,33.5 40,28 31.5,33.5 34.5,24.5 27,19 36.5,19" fill="#ffd166"/><text x="40" y="42" text-anchor="middle" fill="#e6f4ea" font-family="monospace" font-size="7" font-weight="900">TRINDAD</text></svg>`
  },
  silver_directive: {
    id: "silver_directive", name: "The Silver Directive", country: "Imperium", tagline: "Dev-Exclusive Breakthrough Armor", color: "#d62828", secretOnly: true, devOnly: true,
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,4 72,16 64,44 16,44 8,16" fill="#14181e" stroke="#d9e2ec" stroke-width="3"/><text x="40" y="31" text-anchor="middle" fill="#e63946" font-family="monospace" font-size="18" font-weight="900">7</text></svg>`
  },
  tonk_museum: {
    id: "tonk_museum", name: "The Tonk Museum", country: "Bovington, UK", tagline: "Authentic Historical Steel • Zero Modern Gimmicks", color: "#b08d57",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="6" y="7" width="68" height="36" rx="6" fill="#1e241b" stroke="#b08d57" stroke-width="2.6"/><rect x="16" y="29" width="44" height="8" rx="4" fill="#b08d57"/><polygon points="22,29 28,20 48,20 53,29" fill="#d4b475"/><rect x="46" y="22" width="22" height="3.2" fill="#e6d2a2"/></svg>`
  },
  hokura: {
    id: "hokura", name: "Hokura Motorsport", country: "Japan", tagline: "Dev-Exclusive 1990 HK-1 Spec-R Heritage", color: "#c81d25", secretOnly: true, devOnly: true,
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="12" y="8" width="56" height="34" rx="8" fill="#c81d25" stroke="#f8fafc" stroke-width="3"/><path d="M25 14 L32 14 L35 23 L45 23 L48 14 L55 14 L52 36 L45 36 L44 28 L36 28 L35 36 L28 36 Z" fill="#ffffff"/></svg>`
  },
  dagger: {
    id: "dagger", name: "Dagger Performance", country: "USA", tagline: "Raw 8.4L V10 American Venom", color: "#b8121c",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><path d="M18 7 L62 7 L58 31 L40 45 L22 31 Z" fill="#181216" stroke="#b8121c" stroke-width="3"/><polygon points="28,15 36,27 32,27" fill="#e6ecf2"/><polygon points="52,15 44,27 48,27" fill="#e6ecf2"/><polygon points="40,12 45,25 40,39 35,25" fill="#e01824"/></svg>`
  },
  valford: {
    id: "valford", name: "Valford Motor Co.", country: "USA", tagline: "Built Frontier Tough • Detroit V8 Heritage", color: "#1d4ed8",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><ellipse cx="40" cy="25" rx="34" ry="17" fill="#0f3478" stroke="#dbeafe" stroke-width="2.6"/><ellipse cx="40" cy="25" rx="29" ry="13" fill="none" stroke="#93c5fd" stroke-width="1.2"/><text x="40" y="30" text-anchor="middle" fill="#ffffff" font-family="Georgia,serif" font-style="italic" font-size="14" font-weight="900">Valford</text></svg>`
  },
  bowline: {
    id: "bowline", name: "Bowline Motors", country: "USA", tagline: "American Iron • Heartbeat of the Highway", color: "#d91822",
    // Copyright-safe Bowline crimson hex-shield (matches the in-game 3D grille emblem — NOT a bowtie)
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="15,11 65,11 74,25 65,39 15,39 6,25" fill="#2a2f38" stroke="#e6ecf2" stroke-width="2.6"/><polygon points="18.5,14.1 61.5,14.1 69.2,25 61.5,35.9 18.5,35.9 10.8,25" fill="#d91822"/><rect x="36.5" y="14" width="7" height="22" rx="1" fill="#e6ecf2" transform="rotate(19.5 40 25)"/></svg>`
  }
};

// ============================================================================
// 7 LANDMARKS, CASH TEMPLES, DREARY CASTLE & SILLY SHENANIGANS SPOTS!
// ============================================================================

KK.BRANDS = {
  krasnyscrap: { id: "krasnyscrap", name: "KrasnyScrap Surplus", short: "KRASNY", tier: "Budget Junkyard", color: "#c6946b", perfMult: 0.90, wearMult: 1.75, priceMult: 0.45, desc: "Salvaged Soviet depot parts. Dirt cheap, wears fast, slightly down on power." },
  volgaworks:  { id: "volgaworks",  name: "VolgaWorks OEM",      short: "VOLGA OEM", tier: "Factory Standard", color: "#9db4c4", perfMult: 1.00, wearMult: 1.00, priceMult: 1.00, desc: "Balanced factory-spec replacement parts." },
  boreal:      { id: "boreal",      name: "Boreal Heavy-Duty",   short: "BOREAL HD", tier: "Siberian Endurance", color: "#2ec4b6", perfMult: 1.07, wearMult: 0.42, priceMult: 1.65, desc: "Overbuilt expedition steel — 2.4x longer lifespan!" },
  kurogane:    { id: "kurogane",    name: "Kurogane Motorsport", short: "KUROGANE", tier: "JDM Rally Spec", color: "#ffb703", perfMult: 1.18, wearMult: 0.80, priceMult: 2.15, desc: "Precision Japanese gravel rally hardware. Crisp response & high output." },
  valkyrie:    { id: "valkyrie",    name: "Valkyrie Apex Racing",short: "VALKYRIE", tier: "Pro Billet Titanium", color: "#ff4d6d", perfMult: 1.34, wearMult: 0.58, priceMult: 3.40, desc: "Forged titanium motorsport parts. Insane output & reliability." }
};

KK.BRAND_ORDER = ["krasnyscrap", "volgaworks", "boreal", "kurogane", "valkyrie"];

// ============================================================================
// DEEP CPM2-STYLE MULTI-PART CATALOG
// ============================================================================
KK.PARTS_CATALOG = {
  airFilter:       { id: "airFilter",       cat: "engine", sub: "Fuel & Air System",         name: "Air Intake & Filter",       basePrice: 360,  effect: "Airflow & peak HP; clogs on dusty trails" },
  fuelRails:       { id: "fuelRails",       cat: "engine", sub: "Fuel & Air System",         name: "High-Pressure Fuel Rails",  basePrice: 540,  effect: "High-RPM fuel delivery & top-end torque" },
  fuelInjectors:   { id: "fuelInjectors",   cat: "engine", sub: "Fuel & Air System",         name: "Fuel Injectors / Carb",     basePrice: 680,  effect: "Throttle response & economy; misfires when worn" },
  sparkPlugs:      { id: "sparkPlugs",      cat: "engine", sub: "Fuel & Air System",         name: "Spark / Glow Plugs",        basePrice: 320,  effect: "Clean ignition; sputters under boost when worn" },

  radiator:        { id: "radiator",        cat: "engine", sub: "Cooling & Exhaust System",  name: "Radiator Core",             basePrice: 780,  effect: "Heat rejection on steep mountain climbs" },
  waterPump:       { id: "waterPump",       cat: "engine", sub: "Cooling & Exhaust System",  name: "Water Pump & Thermostat",   basePrice: 490,  effect: "Coolant circulation; boiling spikes if it fails" },
  intercooler:     { id: "intercooler",     cat: "engine", sub: "Cooling & Exhaust System",  name: "Intercooler & Piping",      basePrice: 820,  effect: "Boost density & EGT cooling; leaks when worn" },
  exhaustManifold: { id: "exhaustManifold", cat: "engine", sub: "Cooling & Exhaust System",  name: "Exhaust Manifold & Turbo",  basePrice: 950,  effect: "Spool speed, backfire pops & peak boost" },

  pistons:         { id: "pistons",         cat: "engine", sub: "Engine Body & Internals",   name: "Pistons & Compression Rings", basePrice: 1250, effect: "Compression power & over-boost durability" },
  crankshaft:      { id: "crankshaft",      cat: "engine", sub: "Engine Body & Internals",   name: "Crankshaft & Bearings",     basePrice: 1450, effect: "Safe redline RPM & bottom-end torque" },
  camshaft:        { id: "camshaft",        cat: "engine", sub: "Engine Body & Internals",   name: "Camshaft & Valvetrain",     basePrice: 1100, effect: "Mid-to-high RPM powerband curve" },
  headGasket:      { id: "headGasket",      cat: "engine", sub: "Engine Body & Internals",   name: "Engine Block & Head Gasket",basePrice: 1350, effect: "Core engine integrity; white smoke if blown" },

  flywheel:        { id: "flywheel",        cat: "transmission", sub: "Clutch & Flywheel",   name: "Flywheel",                  basePrice: 640,  effect: "Lighter high-tier flywheels rev WAY faster!" },
  clutchPack:      { id: "clutchPack",      cat: "transmission", sub: "Clutch & Flywheel",   name: "Clutch Plate & Pressure",   basePrice: 760,  effect: "Torque clamping; slips RPM when worn" },
  gearboxGears:    { id: "gearboxGears",    cat: "transmission", sub: "Gearbox & Axles",     name: "Gearbox Gearset & Synchros",basePrice: 1180, effect: "Shift crispness & mechanical power transfer" },
  transferCase:    { id: "transferCase",    cat: "transmission", sub: "Gearbox & Axles",     name: "4WD/AWD Transfer Case",     basePrice: 960,  effect: "4H/4L & AWD traction efficiency" },
  driveshaft:      { id: "driveshaft",      cat: "transmission", sub: "Gearbox & Axles",     name: "Driveshaft & U-Joints",     basePrice: 620,  effect: "Drivetrain rigidity & torque delivery" },

  coilSprings:     { id: "coilSprings",     cat: "suspension", sub: "Springs & Dampers",     name: "Coilover / Leaf Springs",   basePrice: 720,  effect: "Load support & bump-stop resistance" },
  shockFL:         { id: "shockFL",         cat: "suspension", sub: "Springs & Dampers",     name: "Front-Left Shock Damper",   basePrice: 440,  effect: "Controls FL wheel bounce on potholes" },
  shockFR:         { id: "shockFR",         cat: "suspension", sub: "Springs & Dampers",     name: "Front-Right Shock Damper",  basePrice: 440,  effect: "Controls FR wheel bounce on potholes" },
  shockRL:         { id: "shockRL",         cat: "suspension", sub: "Springs & Dampers",     name: "Rear-Left Shock Damper",    basePrice: 440,  effect: "Controls RL wheel bounce under cargo" },
  shockRR:         { id: "shockRR",         cat: "suspension", sub: "Springs & Dampers",     name: "Rear-Right Shock Damper",   basePrice: 440,  effect: "Controls RR wheel bounce under cargo" },
  tieRods:         { id: "tieRods",         cat: "suspension", sub: "Steering, Hubs & Brakes", name: "Tie-Rods & Steering Rack",basePrice: 520,  effect: "Steering precision & pothole bend resistance" },
  antiRollBar:     { id: "antiRollBar",     cat: "suspension", sub: "Steering, Hubs & Brakes", name: "Sway / Anti-Roll Bars",   basePrice: 580,  effect: "Cornering flatness & rollover prevention" },
  wheelHubs:       { id: "wheelHubs",       cat: "suspension", sub: "Steering, Hubs & Brakes", name: "Wheel Bearings & Hubs",   basePrice: 540,  effect: "Low rolling drag & cornering bite" },
  brakeSystem:     { id: "brakeSystem",     cat: "suspension", sub: "Steering, Hubs & Brakes", name: "Brake Pads & Rotors",     basePrice: 660,  effect: "Stopping power down mountain cliffs" }
};

// ============================================================================
// 11 ENGINES — EVERY ENGINE HAS ITS OWN UNIQUE AUDIO SYNTHESIS PROFILE!
// ============================================================================
KK.ENGINES = {
  umz_24: {
    id: "umz_24", name: "2.4L AR-417 Carb I4 (Argent Factory)", layout: "2.4L OHV Inline-4",
    price: 0, fuelType: "petrol", stockHp: 82, baseTorqueNm: 175,
    peakTorqueRpm: 2200, redlineRpm: 4300, idleRpm: 780, basePitch: 0.84, heatRate: 1.25,
    throttleResp: 5.0, stockTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.98, subLvl: 0.56, bodyLvl: 0.44, growlLvl: 0.24, filterBase: 140, filterMax: 680, wobbleHz: 7.5, wobbleAmt: 0.20, airLvl: 0.04, warmth: 7 }
  },
  suzuki_k15b: {
    id: "suzuki_k15b", name: "1.5L SZ-15 High-Rev NA I4 (Sushizi Kimo Factory)", layout: "1.5L DOHC Inline-4",
    price: 2400, fuelType: "petrol", stockHp: 105, baseTorqueNm: 145,
    peakTorqueRpm: 4200, redlineRpm: 6600, idleRpm: 880, basePitch: 1.18, heatRate: 0.78,
    throttleResp: 11.5, stockTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 2.00, subLvl: 0.42, bodyLvl: 0.46, growlLvl: 0.22, filterBase: 210, filterMax: 1020, wobbleHz: 0, wobbleAmt: 0, airLvl: 0.055, warmth: 4 }
  },
  mitsu_4d56: {
    id: "mitsu_4d56", name: "2.5L ML-25TD Turbo-Diesel (Molibition Po-Teto Factory)", layout: "2.5L Turbo-Diesel I4",
    price: 4800, fuelType: "diesel", stockHp: 112, baseTorqueNm: 255,
    peakTorqueRpm: 2000, redlineRpm: 4400, idleRpm: 740, basePitch: 0.76, heatRate: 1.05,
    throttleResp: 6.4, stockTurbo: true, stockBoostPsi: 11, antiLag: false,
    soundProfile: { subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 2.25, subLvl: 0.55, bodyLvl: 0.34, growlLvl: 0.22, filterBase: 155, filterMax: 660, wobbleHz: 13.0, wobbleAmt: 0.16, airLvl: 0.05, warmth: 8 }
  },
  toyota_1gd: {
    id: "toyota_1gd", name: "2.8L Oregga OR-28TD Turbo-Diesel (Taurus Factory)", layout: "2.8L VNT Turbo-Diesel",
    price: 9800, fuelType: "diesel", stockHp: 204, baseTorqueNm: 500,
    peakTorqueRpm: 1850, redlineRpm: 4500, idleRpm: 680, basePitch: 0.70, heatRate: 0.84,
    throttleResp: 8.5, stockTurbo: true, stockBoostPsi: 15, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.58, bodyLvl: 0.42, growlLvl: 0.24, filterBase: 145, filterMax: 720, wobbleHz: 10.5, wobbleAmt: 0.12, airLvl: 0.048, warmth: 6 }
  },
  toyota_1hz: {
    id: "toyota_1hz", name: "4.2L Oregga OR-42D Inline-6 Diesel", layout: "4.2L NA Inline-6 Diesel",
    price: 11500, fuelType: "diesel", stockHp: 138, baseTorqueNm: 325,
    peakTorqueRpm: 2000, redlineRpm: 4600, idleRpm: 640, basePitch: 0.68, heatRate: 0.62,
    throttleResp: 7.2, stockTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.56, bodyLvl: 0.45, growlLvl: 0.20, filterBase: 140, filterMax: 680, wobbleHz: 4.5, wobbleAmt: 0.08, airLvl: 0.04, warmth: 5 }
  },
  nissan_tb48: {
    id: "nissan_tb48", name: "4.8L Travolt TR-48 Inline-6 (Kraton K61 Factory)", layout: "4.8L DOHC Inline-6 Petrol",
    price: 15800, fuelType: "petrol", stockHp: 280, baseTorqueNm: 451,
    peakTorqueRpm: 3600, redlineRpm: 5800, idleRpm: 720, basePitch: 0.84, heatRate: 0.80,
    throttleResp: 11.8, stockTurbo: false, stockBoostPsi: 0, antiLag: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.58, bodyLvl: 0.48, growlLvl: 0.28, filterBase: 175, filterMax: 980, wobbleHz: 3.5, wobbleAmt: 0.06, airLvl: 0.058, warmth: 6 }
  },
  detroit_65v8: {
    id: "detroit_65v8", name: "6.5L Ironforge IF-65 V8 Diesel (M998 Factory)", layout: "6.5L Military V8 Diesel",
    price: 14200, fuelType: "diesel", stockHp: 205, baseTorqueNm: 590,
    peakTorqueRpm: 1700, redlineRpm: 3400, idleRpm: 600, basePitch: 0.52, heatRate: 0.72,
    throttleResp: 6.2, stockTurbo: true, stockBoostPsi: 12, antiLag: false,
    soundProfile: { subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.495, bodyMult: 0.99, growlMult: 1.25, subLvl: 0.64, bodyLvl: 0.38, growlLvl: 0.26, filterBase: 115, filterMax: 560, wobbleHz: 11.5, wobbleAmt: 0.22, airLvl: 0.06, warmth: 9 }
  },
  toyota_1vd: {
    id: "toyota_1vd", name: "4.5L Oregga OR-45V8D Diesel (Frontier 79 Factory)", layout: "4.5L Twin-Turbo V8 Diesel",
    price: 16800, fuelType: "diesel", stockHp: 235, baseTorqueNm: 560,
    peakTorqueRpm: 1750, redlineRpm: 4400, idleRpm: 620, basePitch: 0.58, heatRate: 0.80,
    throttleResp: 8.0, stockTurbo: true, stockBoostPsi: 14, antiLag: false, isTwinTurbo: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.495, bodyMult: 1.00, growlMult: 1.25, subLvl: 0.62, bodyLvl: 0.40, growlLvl: 0.25, filterBase: 125, filterMax: 620, wobbleHz: 8.5, wobbleAmt: 0.14, airLvl: 0.052, warmth: 7 }
  },
  subaru_ej257: {
    id: "subaru_ej257", name: "2.5L SB-25T Boxer Turbo (Sabeeru Boxer STR Factory)", layout: "2.5L Flat-4 Boxer Turbo",
    price: 14500, fuelType: "petrol", stockHp: 305, baseTorqueNm: 410,
    peakTorqueRpm: 4000, redlineRpm: 7000, idleRpm: 860, basePitch: 0.86, heatRate: 0.95,
    throttleResp: 13.0, stockTurbo: true, stockBoostPsi: 16, antiLag: true, isBoxer: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.625, bodyMult: 1.00, growlMult: 1.33, subLvl: 0.58, bodyLvl: 0.44, growlLvl: 0.28, filterBase: 175, filterMax: 920, wobbleHz: 15.5, wobbleAmt: 0.22, airLvl: 0.055, warmth: 7 }
  },
  mitsu_4g63t: {
    id: "mitsu_4g63t", name: "2.0L ML-20T V-Lift Turbo (Molibition Revolution IX Factory)", layout: "2.0L DOHC Turbo I4",
    price: 15500, fuelType: "petrol", stockHp: 295, baseTorqueNm: 405,
    peakTorqueRpm: 3800, redlineRpm: 7600, idleRpm: 900, basePitch: 1.04, heatRate: 0.96,
    throttleResp: 14.2, stockTurbo: true, stockBoostPsi: 18, antiLag: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.99, subLvl: 0.48, bodyLvl: 0.44, growlLvl: 0.27, filterBase: 200, filterMax: 1080, wobbleHz: 0, wobbleAmt: 0, airLvl: 0.065, warmth: 6 }
  },
  rover_ajv8: {
    id: "rover_ajv8", name: "4.4L Supercharged GR-V8 (Groundover Monarch Factory)", layout: "4.4L Supercharged V8",
    price: 19500, fuelType: "petrol", stockHp: 396, baseTorqueNm: 560,
    peakTorqueRpm: 3500, redlineRpm: 6200, idleRpm: 680, basePitch: 0.64, heatRate: 0.88,
    throttleResp: 10.5, stockTurbo: true, stockBoostPsi: 12, antiLag: false, isSupercharged: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.503, bodyMult: 1.00, growlMult: 1.25, subLvl: 0.60, bodyLvl: 0.42, growlLvl: 0.24, filterBase: 165, filterMax: 840, wobbleHz: 6.0, wobbleAmt: 0.11, airLvl: 0.045, warmth: 5 }
  },
  nissan_vr38: {
    id: "nissan_vr38", name: "3.8L Travolt TR-38 Twin-Turbo V6 (Garuda PT-R Factory)", layout: "3.8L Twin-Turbo 60° V6",
    price: 26500, fuelType: "petrol", stockHp: 420, baseTorqueNm: 505,
    peakTorqueRpm: 3800, redlineRpm: 7100, idleRpm: 820, basePitch: 0.92, heatRate: 0.94,
    throttleResp: 14.2, stockTurbo: true, stockBoostPsi: 11, antiLag: false, isTwinTurbo: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.498, subLvl: 0.58, bodyLvl: 0.46, growlLvl: 0.30, filterBase: 190, filterMax: 1120, wobbleHz: 4.0, wobbleAmt: 0.07, airLvl: 0.068, warmth: 6 }
  },
  toyota_2jz: {
    id: "toyota_2jz", name: "3.0L Oregga 2G-TT Twin-Turbo I6 (TT Legend)", layout: "3.0L Twin-Turbo Inline-6",
    price: 24000, fuelType: "petrol", stockHp: 325, baseTorqueNm: 440,
    peakTorqueRpm: 4500, redlineRpm: 7800, idleRpm: 940, basePitch: 0.98, heatRate: 1.12,
    throttleResp: 13.5, stockTurbo: true, stockBoostPsi: 12, antiLag: false, isTwinTurbo: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.75, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.50, bodyLvl: 0.48, growlLvl: 0.28, filterBase: 195, filterMax: 1140, wobbleHz: 0, wobbleAmt: 0, airLvl: 0.062, warmth: 5 }
  },
  kamaz_740: {
    id: "kamaz_740", name: "10.8L Kamstroy K-740 Twin-Turbo V8 Diesel", layout: "10.8L Heavy TT V8 Diesel",
    price: 28000, fuelType: "diesel", stockHp: 270, baseTorqueNm: 850,
    peakTorqueRpm: 1450, redlineRpm: 2700, idleRpm: 540, basePitch: 0.44, heatRate: 0.72,
    throttleResp: 5.2, stockTurbo: true, stockBoostPsi: 14, antiLag: false, isTwinTurbo: true,
    soundProfile: { subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.49, bodyMult: 0.98, growlMult: 1.24, subLvl: 0.68, bodyLvl: 0.36, growlLvl: 0.24, filterBase: 100, filterMax: 460, wobbleHz: 11.0, wobbleAmt: 0.20, airLvl: 0.055, warmth: 8 }
  },
  kamaz_7403: {
    id: "kamaz_7403", name: "10.8L Volgastroy V-7403 Armor Turbo V8 (VTR-80 Factory)", layout: "10.8L Armored V8 Diesel",
    price: 22000, fuelType: "diesel", stockHp: 260, baseTorqueNm: 790,
    peakTorqueRpm: 1600, redlineRpm: 2900, idleRpm: 580, basePitch: 0.48, heatRate: 0.66,
    throttleResp: 6.4, stockTurbo: true, stockBoostPsi: 14, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 1.32, subLvl: 0.64, bodyLvl: 0.40, growlLvl: 0.24, filterBase: 110, filterMax: 510, wobbleHz: 9.5, wobbleAmt: 0.16, airLvl: 0.05, warmth: 7 }
  },
  d12a_v12: {
    id: "d12a_v12", name: "38.8L D12A-525 Tank V12 Diesel (Beloruss M-537 Factory)", layout: "38.8L Tank V12 Diesel",
    price: 36000, fuelType: "diesel", stockHp: 525, baseTorqueNm: 2150,
    peakTorqueRpm: 1350, redlineRpm: 2200, idleRpm: 480, basePitch: 0.38, heatRate: 0.64,
    throttleResp: 4.4, stockTurbo: true, stockBoostPsi: 15, antiLag: false, isTwinTurbo: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.72, bodyLvl: 0.46, growlLvl: 0.28, filterBase: 95, filterMax: 440, wobbleHz: 6.5, wobbleAmt: 0.14, airLvl: 0.065, warmth: 9 }
  },
  deutz_71: {
    id: "deutz_71", name: "7.1L Toroferro TF-71 Agro-Diesel I6 (Tractor)", layout: "7.1L Agricultural Turbo-Diesel",
    price: 12000, fuelType: "diesel", stockHp: 270, baseTorqueNm: 1080,
    peakTorqueRpm: 1450, redlineRpm: 2400, idleRpm: 560, basePitch: 0.45, heatRate: 0.60,
    throttleResp: 5.5, stockTurbo: true, stockBoostPsi: 14, antiLag: false,
    soundProfile: { subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 1.48, subLvl: 0.66, bodyLvl: 0.42, growlLvl: 0.24, filterBase: 105, filterMax: 470, wobbleHz: 11.5, wobbleAmt: 0.22, airLvl: 0.05, warmth: 8 }
  },
  renault_09t: {
    id: "renault_09t", name: "0.9L Eco-Turbo 3-Cylinder (GD Niws Sander-5 Factory)", layout: "0.9L 3-Cyl Economy Turbo",
    price: 1500, fuelType: "petrol", stockHp: 90, baseTorqueNm: 140,
    peakTorqueRpm: 2600, redlineRpm: 5800, idleRpm: 820, basePitch: 1.15, heatRate: 0.76,
    throttleResp: 9.8, stockTurbo: true, stockBoostPsi: 9, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.44, bodyLvl: 0.48, growlLvl: 0.22, filterBase: 190, filterMax: 890, wobbleHz: 14.5, wobbleAmt: 0.14, airLvl: 0.045, warmth: 5 }
  },
  jeep_36v6: {
    id: "jeep_36v6", name: "3.6L Beep BP-36 V6 (Ridgehawk Factory)", layout: "3.6L DOHC 60° V6 Petrol",
    price: 11200, fuelType: "petrol", stockHp: 285, baseTorqueNm: 365,
    peakTorqueRpm: 4200, redlineRpm: 6400, idleRpm: 740, basePitch: 0.88, heatRate: 0.82,
    throttleResp: 12.2, stockTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.54, bodyLvl: 0.46, growlLvl: 0.26, filterBase: 175, filterMax: 960, wobbleHz: 3.0, wobbleAmt: 0.05, airLvl: 0.055, warmth: 5 }
  },
  toyota_15b: {
    id: "toyota_15b", name: "4.1L Oregga OR-41TD Turbo-Diesel (Mammoth)", layout: "4.1L Heavy Inline-4 Diesel",
    price: 14800, fuelType: "diesel", stockHp: 170, baseTorqueNm: 420,
    peakTorqueRpm: 1800, redlineRpm: 3800, idleRpm: 620, basePitch: 0.60, heatRate: 0.68,
    throttleResp: 7.4, stockTurbo: true, stockBoostPsi: 14, antiLag: false,
    soundProfile: { subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 1.98, subLvl: 0.62, bodyLvl: 0.40, growlLvl: 0.24, filterBase: 125, filterMax: 580, wobbleHz: 10.0, wobbleAmt: 0.16, airLvl: 0.052, warmth: 7 }
  },
  v84ms_v12: {
    id: "v84ms_v12", name: "38.8L K-84MS Supercharged V12 (K-72B Factory)", layout: "38.8L Centrifugal-Blown Tank V12",
    price: 42000, fuelType: "diesel", stockHp: 840, baseTorqueNm: 3340,
    peakTorqueRpm: 1350, redlineRpm: 2250, idleRpm: 580, basePitch: 0.40, heatRate: 0.52,
    throttleResp: 6.2, stockTurbo: true, stockBoostPsi: 16, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.78, bodyLvl: 0.46, growlLvl: 0.30, filterBase: 92, filterMax: 460, wobbleHz: 7.5, wobbleAmt: 0.18, airLvl: 0.075, warmth: 10 }
  },
  porsche_f6_tt: {
    id: "porsche_f6_tt", name: "3.0L Twin-Turbo Flat-6 (Donneripp Steppe-GT)", layout: "3.0L Twin-Turbo Boxer-6",
    price: 26500, fuelType: "petrol", stockHp: 380, baseTorqueNm: 465,
    peakTorqueRpm: 4200, redlineRpm: 7500, idleRpm: 880, basePitch: 1.18, heatRate: 0.92,
    throttleResp: 14.0, stockTurbo: true, isTwinTurbo: true, stockBoostPsi: 12, antiLag: false,
    soundProfile: { subWave: "triangle", bodyWave: "sawtooth", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.42, bodyLvl: 0.54, growlLvl: 0.38, filterBase: 220, filterMax: 1220, wobbleHz: 15.5, wobbleAmt: 0.18, airLvl: 0.055, warmth: 5 }
  },
  toyota_1hz_bus: {
    id: "toyota_1hz_bus", name: "4.2L OR-42TD Inline-6 Commercial Diesel (Transit Bus)", layout: "4.2L Turbodiesel I6",
    price: 11200, fuelType: "diesel", stockHp: 210, baseTorqueNm: 460,
    peakTorqueRpm: 2000, redlineRpm: 4200, idleRpm: 720, basePitch: 0.66, heatRate: 0.62,
    throttleResp: 7.5, stockTurbo: true, stockBoostPsi: 13, antiLag: false,
    soundProfile: { subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 1.96, subLvl: 0.60, bodyLvl: 0.42, growlLvl: 0.24, filterBase: 135, filterMax: 620, wobbleHz: 10.5, wobbleAmt: 0.14, airLvl: 0.050, warmth: 7 }
  },
  mdv16_diesel: {
    id: "mdv16_diesel", name: "Vorderblock-Diesel MDV-16 (1,600 HP Mechanical V16)", layout: "EMP-Hard Mechanical V16 Diesel",
    price: 95000, fuelType: "diesel", stockHp: 1600, baseTorqueNm: 5400,
    peakTorqueRpm: 1650, redlineRpm: 2450, idleRpm: 600, basePitch: 0.46, heatRate: 0.42,
    throttleResp: 7.8, stockTurbo: true, isTwinTurbo: true, stockBoostPsi: 22, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 2.00, subLvl: 0.88, bodyLvl: 0.58, growlLvl: 0.42, filterBase: 125, filterMax: 680, wobbleHz: 14.0, wobbleAmt: 0.20, airLvl: 0.095, warmth: 12 }
  },
  mdv24_marine: {
    id: "mdv24_marine", name: "Eisenwerk Twin-V12 Marine Diesel Pack (2,600 HP)", layout: "EMP-Hard Coupled Twin-V12 Marine Diesel",
    price: 165000, fuelType: "diesel", stockHp: 2600, baseTorqueNm: 8400,
    peakTorqueRpm: 1550, redlineRpm: 2350, idleRpm: 520, basePitch: 0.39, heatRate: 0.36,
    throttleResp: 8.6, stockTurbo: true, isTwinTurbo: true, stockBoostPsi: 26, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.44, bodyMult: 0.92, growlMult: 1.85, subLvl: 0.96, bodyLvl: 0.66, growlLvl: 0.48, filterBase: 105, filterMax: 620, wobbleHz: 16.5, wobbleAmt: 0.24, airLvl: 0.115, warmth: 16 }
  },
  maus_hybrid_2800: {
    id: "maus_hybrid_2800", name: "Porsche-Directive Hybrid-Electric Twin-Turbine (2,800 HP)", layout: "EMP-Hard Series Diesel-Electric Traction Drive",
    price: 195000, fuelType: "diesel", stockHp: 2800, baseTorqueNm: 11200,
    peakTorqueRpm: 1200, redlineRpm: 2400, idleRpm: 480, basePitch: 0.36, heatRate: 0.34,
    throttleResp: 9.2, stockTurbo: true, isTwinTurbo: true, stockBoostPsi: 28, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.40, bodyMult: 0.88, growlMult: 2.15, subLvl: 0.98, bodyLvl: 0.62, growlLvl: 0.52, filterBase: 95, filterMax: 780, wobbleHz: 18.0, wobbleAmt: 0.22, airLvl: 0.135, warmth: 14 }
  },
  ratte_quad_diesel: {
    id: "ratte_quad_diesel", name: "2x MAN V12Z32/44 U-Boat Marine Diesel (16,000 HP)", layout: "Twin 24-Cyl Battleship Diesel-Electric Drive",
    price: 450000, fuelType: "diesel", stockHp: 16000, baseTorqueNm: 112000,
    peakTorqueRpm: 950, redlineRpm: 2000, idleRpm: 360, basePitch: 0.28, heatRate: 0.26,
    throttleResp: 8.6, stockTurbo: true, isTwinTurbo: true, stockBoostPsi: 34, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.34, bodyMult: 0.78, growlMult: 1.95, subLvl: 1.0, bodyLvl: 0.68, growlLvl: 0.58, filterBase: 82, filterMax: 720, wobbleHz: 14.0, wobbleAmt: 0.26, airLvl: 0.16, warmth: 18 }
  },
  gm_6046_diesel: {
    id: "gm_6046_diesel", name: "GM 6046 Twin-6-71 Diesel (410 HP)", layout: "13.9L Twin Inline-6 Two-Stroke Diesel",
    price: 18000, fuelType: "diesel", stockHp: 410, baseTorqueNm: 1480,
    peakTorqueRpm: 1400, redlineRpm: 2100, idleRpm: 620, basePitch: 0.60, heatRate: 0.62,
    throttleResp: 6.2, stockTurbo: false, isTwinTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.48, bodyMult: 1.0, growlMult: 2.0, subLvl: 0.86, bodyLvl: 0.58, growlLvl: 0.38, filterBase: 110, filterMax: 680, wobbleHz: 15.0, wobbleAmt: 0.20, airLvl: 0.08, warmth: 10 }
  },
  v2_34_diesel: {
    id: "v2_34_diesel", name: "Kharkiv V-2-34 38.8L V12 Diesel (500 HP)", layout: "38.8L Naturally Aspirated Aluminum V12 Diesel",
    price: 22000, fuelType: "diesel", stockHp: 500, baseTorqueNm: 2160,
    peakTorqueRpm: 1200, redlineRpm: 1800, idleRpm: 540, basePitch: 0.50, heatRate: 0.58,
    throttleResp: 6.5, stockTurbo: false, isTwinTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.44, bodyMult: 0.96, growlMult: 1.9, subLvl: 0.92, bodyLvl: 0.60, growlLvl: 0.44, filterBase: 100, filterMax: 640, wobbleHz: 13.5, wobbleAmt: 0.24, airLvl: 0.09, warmth: 12 }
  },
  maybach_hl230: {
    id: "maybach_hl230", name: "Maybach HL230 P30 23.1L V12 (700 HP)", layout: "23.1L Naturally Aspirated V12 Petrol",
    price: 34000, fuelType: "gasoline", stockHp: 700, baseTorqueNm: 1850,
    peakTorqueRpm: 2100, redlineRpm: 3000, idleRpm: 680, basePitch: 0.64, heatRate: 0.72,
    throttleResp: 7.4, stockTurbo: false, isTwinTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.04, growlMult: 2.1, subLvl: 0.88, bodyLvl: 0.62, growlLvl: 0.48, filterBase: 125, filterMax: 840, wobbleHz: 16.5, wobbleAmt: 0.18, airLvl: 0.08, warmth: 11 }
  },
  maybach_hl210: {
    id: "maybach_hl210", name: "Maybach HL210 P45 21.4L V12 (650 HP)", layout: "21.4L Aluminum-Block V12 Petrol (Tiger 131)",
    price: 32000, fuelType: "gasoline", stockHp: 650, baseTorqueNm: 1740,
    peakTorqueRpm: 2100, redlineRpm: 3000, idleRpm: 660, basePitch: 0.62, heatRate: 0.70,
    throttleResp: 7.0, stockTurbo: false, isTwinTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.48, bodyMult: 1.02, growlMult: 2.05, subLvl: 0.90, bodyLvl: 0.60, growlLvl: 0.46, filterBase: 120, filterMax: 800, wobbleHz: 16.0, wobbleAmt: 0.19, airLvl: 0.08, warmth: 11 }
  },
  rr_meteor_v12: {
    id: "rr_meteor_v12", name: "Rolls-Royce Meteor Mk IVB 27L V12 (650 HP)", layout: "27.0L Merlin-Derived V12 Petrol",
    price: 38000, fuelType: "gasoline", stockHp: 650, baseTorqueNm: 2100,
    peakTorqueRpm: 1600, redlineRpm: 2550, idleRpm: 600, basePitch: 0.56, heatRate: 0.64,
    throttleResp: 7.2, stockTurbo: false, isTwinTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.46, bodyMult: 1.0, growlMult: 2.15, subLvl: 0.92, bodyLvl: 0.64, growlLvl: 0.48, filterBase: 115, filterMax: 820, wobbleHz: 15.0, wobbleAmt: 0.18, airLvl: 0.09, warmth: 13 }
  },
  leyland_l60: {
    id: "leyland_l60", name: "Leyland L60 19L Opposed-Piston (750 HP)", layout: "19.0L 6-Cylinder Opposed-Piston Multifuel",
    price: 44000, fuelType: "diesel", stockHp: 750, baseTorqueNm: 2550,
    peakTorqueRpm: 1500, redlineRpm: 2100, idleRpm: 580, basePitch: 0.54, heatRate: 0.66,
    throttleResp: 6.8, stockTurbo: false, isTwinTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.46, bodyMult: 1.04, growlMult: 2.0, subLvl: 0.90, bodyLvl: 0.58, growlLvl: 0.42, filterBase: 108, filterMax: 720, wobbleHz: 17.5, wobbleAmt: 0.22, airLvl: 0.09, warmth: 11 }
  },
  mtu_mb838: {
    id: "mtu_mb838", name: "MTU MB 838 CaM 500 37.4L V10 (830 HP)", layout: "37.4L Twin-Supercharged V10 Multifuel",
    price: 54000, fuelType: "diesel", stockHp: 830, baseTorqueNm: 2950,
    peakTorqueRpm: 1600, redlineRpm: 2200, idleRpm: 600, basePitch: 0.52, heatRate: 0.54,
    throttleResp: 8.2, stockTurbo: true, isTwinTurbo: true, stockBoostPsi: 18, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.44, bodyMult: 0.96, growlMult: 2.2, subLvl: 0.94, bodyLvl: 0.62, growlLvl: 0.50, filterBase: 112, filterMax: 840, wobbleHz: 16.0, wobbleAmt: 0.20, airLvl: 0.11, warmth: 12 }
  },
  perkins_cv12: {
    id: "perkins_cv12", name: "Perkins CV12-6A 26.1L V12 Twin-Turbo (1,200 HP)", layout: "26.1L Twin-Turbocharged V12 Diesel",
    price: 78000, fuelType: "diesel", stockHp: 1200, baseTorqueNm: 4126,
    peakTorqueRpm: 1700, redlineRpm: 2300, idleRpm: 560, basePitch: 0.46, heatRate: 0.46,
    throttleResp: 8.6, stockTurbo: true, isTwinTurbo: true, stockBoostPsi: 24, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.42, bodyMult: 0.92, growlMult: 2.25, subLvl: 0.96, bodyLvl: 0.64, growlLvl: 0.52, filterBase: 105, filterMax: 880, wobbleHz: 15.0, wobbleAmt: 0.18, airLvl: 0.125, warmth: 14 }
  },
  pindad_215_td: {
    id: "pindad_215_td", name: "DT Trindad 5.2L Intercooled Turbodiesel (215 HP)", layout: "Inline-4 Tactical Turbodiesel",
    price: 11500, fuelType: "diesel", stockHp: 215, baseTorqueNm: 760,
    peakTorqueRpm: 1600, redlineRpm: 3200, idleRpm: 720, basePitch: 0.72, heatRate: 0.65,
    throttleResp: 6.4, stockTurbo: true, isTwinTurbo: false, stockBoostPsi: 18, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.62, bodyLvl: 0.48, growlLvl: 0.28, filterBase: 165, filterMax: 740, wobbleHz: 9.2, wobbleAmt: 0.14, airLvl: 0.055, warmth: 6 }
  },
  cat_c13_711: {
    id: "cat_c13_711", name: "Trindad TD-125 12.5L Diesel (711 HP / 2,714 Nm)", layout: "Inline-6 Heavy Turbo Diesel",
    price: 42000, fuelType: "diesel", stockHp: 711, baseTorqueNm: 2714,
    peakTorqueRpm: 1500, redlineRpm: 2350, idleRpm: 620, basePitch: 0.54, heatRate: 0.56,
    throttleResp: 7.4, stockTurbo: true, isTwinTurbo: true, stockBoostPsi: 24, antiLag: false,
    soundProfile: { subWave: "sawtooth", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 1.98, subLvl: 0.80, bodyLvl: 0.54, growlLvl: 0.34, filterBase: 135, filterMax: 660, wobbleHz: 11.8, wobbleAmt: 0.16, airLvl: 0.080, warmth: 9 }
  },
  toro_v10: {
    id: "toro_v10", name: "5.2L Toroferro NA V10 (Tempesta Factory)", layout: "5.2L Screaming 90° NA V10",
    price: 88000, fuelType: "petrol", stockHp: 510, baseTorqueNm: 490,
    peakTorqueRpm: 6500, redlineRpm: 9000, idleRpm: 980, basePitch: 0.90, heatRate: 1.38,
    throttleResp: 17.5, stockTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.84, bodyLvl: 0.62, growlLvl: 0.44, filterBase: 220, filterMax: 1380, wobbleHz: 6.5, wobbleAmt: 0.14, airLvl: 0.08, warmth: 10 }
  },
  toro_v12: {
    id: "toro_v12", name: "6.5L Toroferro Banshee V12 (Apocalisse Factory)", layout: "6.5L High-Rev 60° NA V12",
    price: 145000, fuelType: "petrol", stockHp: 640, baseTorqueNm: 590,
    peakTorqueRpm: 6900, redlineRpm: 9400, idleRpm: 1020, basePitch: 0.98, heatRate: 1.55,
    throttleResp: 18.5, stockTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.88, bodyLvl: 0.66, growlLvl: 0.48, filterBase: 240, filterMax: 1520, wobbleHz: 5.0, wobbleAmt: 0.10, airLvl: 0.09, warmth: 11 }
  },
  hokura_c30a: {
    id: "hokura_c30a", name: "3.0L Hokura HK-30R DOHC V-CAM V6 (AXL-R Factory)", layout: "3.0L Mid-Rear NA DOHC V-CAM V6",
    price: 42000, fuelType: "petrol", stockHp: 305, baseTorqueNm: 325,
    peakTorqueRpm: 6200, redlineRpm: 8400, idleRpm: 860, basePitch: 0.94, heatRate: 0.82,
    throttleResp: 16.5, stockTurbo: false, stockBoostPsi: 0, antiLag: false, isVtec: true,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.68, bodyLvl: 0.58, growlLvl: 0.42, filterBase: 220, filterMax: 1850, wobbleHz: 0, wobbleAmt: 0, airLvl: 0.085, warmth: 8 }
  },
  toyota_g40e: {
    id: "toyota_g40e", name: "4.0L Oregga G40E Hot-Vee TT V8 Hybrid (GG-T Factory)", layout: "4.0L 90° Hot-Vee Twin-Turbo V8 + E-Transaxle",
    price: 58000, fuelType: "petrol", stockHp: 520, baseTorqueNm: 650,
    peakTorqueRpm: 4400, redlineRpm: 8000, idleRpm: 760, basePitch: 0.72, heatRate: 0.90,
    throttleResp: 16.0, stockTurbo: true, stockBoostPsi: 12, antiLag: false, isTwinTurbo: true, isHybridV8: true,
    soundProfile: { subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.25, subLvl: 0.86, bodyLvl: 0.68, growlLvl: 0.52, filterBase: 195, filterMax: 1720, wobbleHz: 11.0, wobbleAmt: 0.24, airLvl: 0.125, warmth: 12 }
  },
  dagger_v10_84: {
    id: "dagger_v10_84", name: "8.4L Dagger V10-84 Pushrod NA (Adder VX-1 Factory)", layout: "8.4L OHV 90° Naturally Aspirated V10",
    price: 48000, fuelType: "petrol", stockHp: 530, baseTorqueNm: 675,
    peakTorqueRpm: 5000, redlineRpm: 6400, idleRpm: 740, basePitch: 0.68, heatRate: 1.15,
    throttleResp: 16.5, stockTurbo: false, stockBoostPsi: 0, antiLag: true,
    soundProfile: { subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.252, subLvl: 1.08, bodyLvl: 0.78, growlLvl: 0.68, filterBase: 215, filterMax: 3450, wobbleHz: 11.5, wobbleAmt: 0.30, airLvl: 0.15, warmth: 16 }
  },
  valford_50v8: {
    id: "valford_50v8", name: "5.0L Valford Coyote-50 DOHC V8", layout: "5.0L 32-Valve DOHC 90° V8",
    price: 22500, fuelType: "petrol", stockHp: 460, baseTorqueNm: 569,
    peakTorqueRpm: 4600, redlineRpm: 7400, idleRpm: 720, basePitch: 0.76, heatRate: 0.94,
    throttleResp: 9.5, stockTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.25, subLvl: 0.94, bodyLvl: 0.74, growlLvl: 0.58, filterBase: 205, filterMax: 2450, wobbleHz: 11.0, wobbleAmt: 0.24, airLvl: 0.12, warmth: 13 }
  },
  valford_35tt: {
    id: "valford_35tt", name: "3.5L Valford EcoStorm Twin-Turbo V6", layout: "3.5L DOHC Twin-Turbo V6",
    price: 16800, fuelType: "petrol", stockHp: 365, baseTorqueNm: 475,
    peakTorqueRpm: 3500, redlineRpm: 6500, idleRpm: 740, basePitch: 0.86, heatRate: 0.86,
    throttleResp: 14.2, stockTurbo: true, stockBoostPsi: 12, antiLag: false, isTwinTurbo: true,
    soundProfile: { subWave: "sine", bodyWave: "sawtooth", growlWave: "triangle", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.76, bodyLvl: 0.62, growlLvl: 0.44, filterBase: 215, filterMax: 2100, wobbleHz: 7.2, wobbleAmt: 0.14, airLvl: 0.11, warmth: 10 }
  },
  bowline_62v8: {
    id: "bowline_62v8", name: "6.2L Bowline LT-62 Small-Block OHV V8", layout: "6.2L Pushrod Small-Block V8",
    price: 23000, fuelType: "petrol", stockHp: 455, baseTorqueNm: 617,
    peakTorqueRpm: 4400, redlineRpm: 6600, idleRpm: 660, basePitch: 0.68, heatRate: 0.92,
    throttleResp: 9.0, stockTurbo: false, stockBoostPsi: 0, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.252, subLvl: 1.04, bodyLvl: 0.78, growlLvl: 0.62, filterBase: 185, filterMax: 2250, wobbleHz: 12.2, wobbleAmt: 0.28, airLvl: 0.13, warmth: 15 }
  },
  bowline_20t: {
    id: "bowline_20t", name: "2.0L Bowline Ecotec-T Turbo Inline-4", layout: "2.0L DOHC Turbocharged I4",
    price: 9400, fuelType: "petrol", stockHp: 250, baseTorqueNm: 353,
    peakTorqueRpm: 3200, redlineRpm: 6800, idleRpm: 780, basePitch: 1.02, heatRate: 0.78,
    throttleResp: 13.8, stockTurbo: true, stockBoostPsi: 14, antiLag: false,
    soundProfile: { subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, subLvl: 0.62, bodyLvl: 0.56, growlLvl: 0.40, filterBase: 235, filterMax: 1900, wobbleHz: 0, wobbleAmt: 0, airLvl: 0.095, warmth: 8 }
  }
};

KK.VEHICLES = {
  uaz452: {
    id: "uaz452", brand: "uaz", name: '1968 Argent 700 "Bukhanka"', category: "Vintage Soviet 4x4 Bread-Loaf Van",
    suspensionType: "Front/Rear Leaf Springs (Soft, Bouncy, High Roll)",
    price: 0, color: "#4d593d", accentColor: "#2b2e26", massKg: 1880, cargoSlots: 3, enclosedCargo: true,
    bodyLen: 4.363, bodyWidth: 1.94, bodyHeight: 2.064, cogOffsetY: 0.42, intakeHeight: 0.90,
    fuelCapacity: 65, stockEngineId: "umz_24",
    repairCostMult: 0.18, fuelCostMult: 0.35, washCost: 15, tireRestockCost: 75, fieldJerrycanCost: 25,
    compatibleEngines: ["umz_24", "mitsu_4d56", "toyota_1gd", "subaru_ej257", "toyota_2jz"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: false, hasFactoryFrontLock: false,
    defaultFinalDrive: 4.62, defaultGears: [4.12, 2.64, 1.58, 1.00],
    wheelRadius: 0.375, wheelWidth: 0.225, restLength: 0.44, maxTravel: 0.34,
    baseSpringK: 30000, baseDamperC: 2800, baseAntiRoll: 3800, maxSteerDeg: 32, brakeForce: 15000,
    bedOffset: { x: 0, y: 1.16, z: -1.45 },
    wheels: [
      { id: "FL", x: -0.745, y: 0.24, z:  1.18, steer: true,  axle: "front" },
      { id: "FR", x:  0.745, y: 0.24, z:  1.18, steer: true,  axle: "front" },
      { id: "RL", x: -0.745, y: 0.24, z: -1.12, steer: false, axle: "rear"  },
      { id: "RR", x:  0.745, y: 0.24, z: -1.12, steer: false, axle: "rear"  }
    ],
    desc: "Battle-scarred 1968 Soviet 4x4 bread-loaf van! Oxidized olive enamel with rust streaks, sunken sealed-beam lamps, stamped side louvers, split rear barn doors & bouncy leaf springs."
  },
  jimny: {
    id: "jimny", brand: "suzuki", name: "Sushizi Kimo K74 Alpine 4x4", category: "Featherweight Mountain Goat Icon",
    suspensionType: "3-Link Rigid Axles w/ Supple Articulating Coils",
    price: 14500, color: "#c4d42a", accentColor: "#181b20", massKg: 1135, cargoSlots: 2, enclosedCargo: true,
    bodyLen: 3.55, bodyWidth: 1.645, bodyHeight: 1.73, cogOffsetY: 0.20, intakeHeight: 0.96,
    fuelCapacity: 45, stockEngineId: "suzuki_k15b",
    compatibleEngines: ["suzuki_k15b", "mitsu_4d56", "mitsu_4g63t", "toyota_1gd"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: false, hasFactoryFrontLock: false,
    defaultFinalDrive: 4.09, defaultGears: [4.42, 2.30, 1.67, 1.19, 1.00],
    wheelRadius: 0.348, wheelWidth: 0.205, restLength: 0.41, maxTravel: 0.34,
    baseSpringK: 32000, baseDamperC: 3900, baseAntiRoll: 7200, maxSteerDeg: 52, agileSteer: true, brakeForce: 19500,
    bedOffset: { x: 0, y: 0.58, z: -1.24 },
    wheels: [
      { id: "FL", x: -0.698, y: 0.22, z:  1.140, steer: true,  axle: "front" },
      { id: "FR", x:  0.698, y: 0.22, z:  1.140, steer: true,  axle: "front" },
      { id: "RL", x: -0.703, y: 0.22, z: -1.110, steer: false, axle: "rear"  },
      { id: "RR", x:  0.703, y: 0.22, z: -1.110, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 JB74 Sushizi Kimo Sierra! 3,550 × 1,645 × 1,730 mm, 2,250 mm wheelbase, Kinetic Yellow w/ gloss-black roof, 5-slot honeycomb grille & round LED headlights, chunky matte-black trapezoidal flares, stepped front window sills & swing-gate spare!"
  },
  delica: {
    id: "delica", brand: "mitsubishi", name: "Molibition Po-Teto 4x4", category: "JDM Cab-Over Alpine Van",
    suspensionType: "Pajero Front Torsion Bars + Plush Long-Travel Rear",
    price: 14000, color: "#234f42", accentColor: "#98a1a8", massKg: 1760, cargoSlots: 4, enclosedCargo: true,
    bodyLen: 4.28, bodyWidth: 1.78, bodyHeight: 1.84, cogOffsetY: 0.40, intakeHeight: 1.00,
    fuelCapacity: 75, stockEngineId: "mitsu_4d56",
    compatibleEngines: ["mitsu_4d56", "mitsu_4g63t", "toyota_1gd", "toyota_1hz"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: false, hasFactoryFrontLock: false,
    defaultFinalDrive: 4.87, defaultGears: [3.96, 2.14, 1.36, 1.00, 0.85],
    wheelRadius: 0.41, wheelWidth: 0.25, restLength: 0.48, maxTravel: 0.39,
    baseSpringK: 35000, baseDamperC: 4400, baseAntiRoll: 6400, maxSteerDeg: 47, agileSteer: true, brakeForce: 19000,
    bedOffset: { x: 0, y: 0.72, z: -0.96 },
    wheels: [
      { id: "FL", x: -0.88, y: 0.24, z:  1.26, steer: true,  axle: "front" },
      { id: "FR", x:  0.88, y: 0.24, z:  1.26, steer: true,  axle: "front" },
      { id: "RL", x: -0.88, y: 0.24, z: -1.10, steer: false, axle: "rear"  },
      { id: "RR", x:  0.88, y: 0.24, z: -1.10, steer: false, axle: "rear"  }
    ],
    desc: "112 HP 4D56T turbo-diesel on heavy-duty Molibition 4x4 gear. Plush pothole ride, tight turning, enclosed cargo."
  },
  hilux: {
    id: "hilux", brand: "toyota", name: "Oregga Taurus N70 Double-Cab 4x4", category: "Unbreakable GCC 4x4 Double-Cab Pickup",
    suspensionType: "IFS Double-Wishbone Coilovers / Heavy Rear Leaf Springs",
    price: 18500, color: "#f3f4ef", accentColor: "#22272e", massKg: 1885, cargoSlots: 5, enclosedCargo: false,
    bodyLen: 5.255, bodyWidth: 1.835, bodyHeight: 1.81, cogOffsetY: 0.18, intakeHeight: 1.08,
    fuelCapacity: 80, stockEngineId: "toyota_1gd",
    compatibleEngines: ["toyota_1gd", "toyota_1hz", "toyota_1vd", "toyota_2jz"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: false,
    defaultFinalDrive: 3.91, defaultGears: [4.31, 2.33, 1.44, 1.00, 0.84, 0.70],
    wheelRadius: 0.375, wheelWidth: 0.255, restLength: 0.44, maxTravel: 0.34,
    baseSpringK: 48000, baseDamperC: 6000, baseAntiRoll: 13200, maxSteerDeg: 47, agileSteer: true, brakeForce: 26500,
    bedOffset: { x: 0, y: 0.65, z: -1.68 },
    wheels: [
      { id: "FL", x: -0.785, y: 0.24, z:  1.640, steer: true,  axle: "front" },
      { id: "FR", x:  0.785, y: 0.24, z:  1.640, steer: true,  axle: "front" },
      { id: "RL", x: -0.785, y: 0.24, z: -1.445, steer: false, axle: "rear"  },
      { id: "RR", x:  0.785, y: 0.24, z: -1.445, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 Wide-Body 7th-Gen GCC Double-Cab 4x4 Oregga Taurus! 5,255 × 1,835 × 1,810 mm, 3,085 mm wheelbase, iconic red & gold desert side stripes, chrome mirrors & step bumper, steel cab headache rack, bold red OREGGA tailgate & unbreakable open cargo bed!"
  },
  hilux_aa: {
    id: "hilux_aa", brand: "toyota", name: "Oregga Taurus N70 ZPU-2 AA", category: "4x4 Technical w/ Twin 14.5mm Anti-Air MG",
    suspensionType: "Heavy-Duty Reinforced Technical Leaf Springs + Roll-Bar Gun Mount",
    price: 55000, isAaVehicle: true,
    color: "#c9b994", accentColor: "#2c3128", massKg: 2340, cargoSlots: 0, enclosedCargo: false,
    bodyLen: 5.255, bodyWidth: 1.835, bodyHeight: 2.35, cogOffsetY: 0.22, intakeHeight: 1.12,
    fuelCapacity: 90, stockEngineId: "toyota_1gd",
    compatibleEngines: ["toyota_1gd", "toyota_1hz", "toyota_1vd", "toyota_2jz"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: false,
    defaultFinalDrive: 3.91, defaultGears: [4.31, 2.33, 1.44, 1.00, 0.84, 0.70],
    wheelRadius: 0.385, wheelWidth: 0.265, restLength: 0.45, maxTravel: 0.34,
    baseSpringK: 54000, baseDamperC: 6800, baseAntiRoll: 15200, maxSteerDeg: 47, agileSteer: true, brakeForce: 29000,
    bedOffset: { x: 0, y: 0.68, z: -1.68 },
    wheels: [
      { id: "FL", x: -0.785, y: 0.24, z:  1.640, steer: true,  axle: "front" },
      { id: "FR", x:  0.785, y: 0.24, z:  1.640, steer: true,  axle: "front" },
      { id: "RL", x: -0.785, y: 0.24, z: -1.445, steer: false, axle: "rear"  },
      { id: "RR", x:  0.785, y: 0.24, z: -1.445, steer: false, axle: "rear"  }
    ],
    desc: "Affordable starter anti-air technical! Lifted 4x4 Oregga Taurus pickup fitted with a 360° bed-mounted Twin 14.5mm KPV Heavy AA Machine Gun (500 rds, +85° elevation). Fast shoot-and-scoot drone hunter — watch out for return fire!"
  },
  hilux_sam: {
    id: "hilux_sam", brand: "toyota", name: "Oregga Taurus N70 SAM-Technical", category: "4x4 Technical w/ Quad Strela-2M SAMs",
    suspensionType: "Heavy-Duty Reinforced Technical Leaf Springs + Pedestal SAM Turret",
    price: 85000, isAaVehicle: true,
    color: "#6b7054", accentColor: "#262b22", massKg: 2420, cargoSlots: 0, enclosedCargo: false,
    bodyLen: 5.255, bodyWidth: 1.835, bodyHeight: 2.42, cogOffsetY: 0.22, intakeHeight: 1.12,
    fuelCapacity: 90, stockEngineId: "toyota_1gd",
    compatibleEngines: ["toyota_1gd", "toyota_1hz", "toyota_1vd", "toyota_2jz"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: false,
    defaultFinalDrive: 3.91, defaultGears: [4.31, 2.33, 1.44, 1.00, 0.84, 0.70],
    wheelRadius: 0.385, wheelWidth: 0.265, restLength: 0.45, maxTravel: 0.34,
    baseSpringK: 55000, baseDamperC: 6900, baseAntiRoll: 15500, maxSteerDeg: 47, agileSteer: true, brakeForce: 29500,
    bedOffset: { x: 0, y: 0.68, z: -1.68 },
    wheels: [
      { id: "FL", x: -0.785, y: 0.24, z:  1.640, steer: true,  axle: "front" },
      { id: "FR", x:  0.785, y: 0.24, z:  1.640, steer: true,  axle: "front" },
      { id: "RL", x: -0.785, y: 0.24, z: -1.445, steer: false, axle: "rear"  },
      { id: "RR", x:  0.785, y: 0.24, z: -1.445, steer: false, axle: "rear"  }
    ],
    desc: "Entry-level mobile surface-to-air missile technical! Equipped with a 4-tube Strela-2M IR SAM pedestal launcher (3.4 km lock range). Press [Shift] to acquire an air target and [LMB] or [Q] to launch!"
  },
  wrx: {
    id: "wrx", brand: "subaru", name: "2004 Sabeeru Boxer STR (SB-4)", category: "AWD Rally Express Legend",
    suspensionType: "Inverted Rally Struts w/ Symmetrical AWD Gravel Spec",
    price: 26500, color: "#1546b8", accentColor: "#d4af37", massKg: 1470, cargoSlots: 2, enclosedCargo: true,
    bodyLen: 4.415, bodyWidth: 1.74, bodyHeight: 1.44, cogOffsetY: 0.08, intakeHeight: 0.84,
    fuelCapacity: 60, stockEngineId: "subaru_ej257",
    compatibleEngines: ["subaru_ej257", "mitsu_4g63t", "toyota_2jz"],
    driveType: "AWD_FULL", defaultDriveMode: "AWD", hasFactoryRearLock: true, hasFactoryFrontLock: true, factoryRearLsd: true, factoryFrontLsd: true,
    engineLayout: "front", aeroDownforceCl: 0.24, aeroRearBias: 0.60,
    defaultFinalDrive: 3.90, defaultGears: [3.63, 2.37, 1.76, 1.34, 0.97, 0.76],
    wheelRadius: 0.325, wheelWidth: 0.235, restLength: 0.35, maxTravel: 0.26,
    baseSpringK: 44000, baseDamperC: 5800, baseAntiRoll: 15500, maxSteerDeg: 48, agileSteer: true, brakeForce: 28000,
    bedOffset: { x: 0, y: 0.28, z: -1.64 },
    wheels: [
      { id: "FL", x: -0.7450, y: 0.22, z:  1.305, steer: true,  axle: "front" },
      { id: "FR", x:  0.7450, y: 0.22, z:  1.305, steer: true,  axle: "front" },
      { id: "RL", x: -0.7475, y: 0.22, z: -1.235, steer: false, axle: "rear"  },
      { id: "RR", x:  0.7475, y: 0.22, z: -1.235, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 2004 GDB Blobeye Boxer STI! 4,415 × 1,740 × 1,440 mm (1,470 kg), 305 HP EJ257 Boxer Turbo w/ UEL rumble & anti-lag pops, gold 10-spoke BBS wheels, giant hood scoop & tall STI rally wing!"
  },
  evo: {
    id: "evo", brand: "mitsubishi", name: "2005 Molibition Revolution IX (MR-9)", category: "AWD Tarmac & Gravel Weapon",
    suspensionType: "Kurogane Coilover Rally Coilovers + Active Yaw Control (AYC)",
    price: 28500, color: "#edf0f5", accentColor: "#1a1d22", massKg: 1440, cargoSlots: 2, enclosedCargo: true,
    bodyLen: 4.49, bodyWidth: 1.77, bodyHeight: 1.45, cogOffsetY: 0.07, intakeHeight: 0.84,
    fuelCapacity: 58, stockEngineId: "mitsu_4g63t",
    compatibleEngines: ["mitsu_4g63t", "subaru_ej257", "toyota_2jz"],
    driveType: "AWD_FULL", defaultDriveMode: "AWD", hasFactoryRearLock: true, hasFactoryFrontLock: true, factoryRearLsd: true, factoryFrontLsd: true,
    engineLayout: "front", aeroDownforceCl: 0.26, aeroRearBias: 0.60,
    defaultFinalDrive: 4.53, defaultGears: [2.93, 1.95, 1.41, 1.03, 0.72],
    wheelRadius: 0.330, wheelWidth: 0.245, restLength: 0.35, maxTravel: 0.25,
    baseSpringK: 48500, baseDamperC: 6400, baseAntiRoll: 16800, maxSteerDeg: 50, agileSteer: true, brakeForce: 29500,
    bedOffset: { x: 0, y: 0.28, z: -1.70 },
    wheels: [
      { id: "FL", x: -0.7575, y: 0.22, z:  1.345, steer: true,  axle: "front" },
      { id: "FR", x:  0.7575, y: 0.22, z:  1.345, steer: true,  axle: "front" },
      { id: "RL", x: -0.7575, y: 0.22, z: -1.280, steer: false, axle: "rear"  },
      { id: "RR", x:  0.7575, y: 0.22, z: -1.280, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 CT9A Revolution VIII/IX! 4,490 × 1,770 × 1,450 mm (1,440 kg), 7,600 RPM 4G63T turbo screamer, massive FMIC nose mouth, vented aluminum hood, Altezza clear tail pods & carbon Revolution wing!"
  },
  rangerover: {
    id: "rangerover", brand: "landrover", name: "Groundover Monarch M405 V8 Sovereign", category: "Flagship British Luxury V8 Off-Roader",
    suspensionType: "Cross-Linked Electronic Air Suspension (Ultra-Plush Pothole Soak)",
    price: 48500, color: "#1c2a44", accentColor: "#cfd6df", massKg: 2420, cargoSlots: 4, enclosedCargo: true,
    bodyLen: 4.999, bodyWidth: 1.984, bodyHeight: 1.835, cogOffsetY: 0.16, intakeHeight: 1.12,
    fuelCapacity: 105, stockEngineId: "rover_ajv8",
    compatibleEngines: ["rover_ajv8", "toyota_1vd", "toyota_2jz", "toyota_g40e"],
    driveType: "4WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: false,
    defaultFinalDrive: 3.73, defaultGears: [4.17, 2.34, 1.52, 1.14, 0.87, 0.69],
    wheelRadius: 0.390, wheelWidth: 0.275, restLength: 0.44, maxTravel: 0.34,
    baseSpringK: 54000, baseDamperC: 6900, baseAntiRoll: 15500, maxSteerDeg: 45, agileSteer: true, brakeForce: 32000,
    bedOffset: { x: 0, y: 0.58, z: -1.66 },
    wheels: [
      { id: "FL", x: -0.845, y: 0.24, z:  1.545, steer: true,  axle: "front" },
      { id: "FR", x:  0.845, y: 0.24, z:  1.545, steer: true,  axle: "front" },
      { id: "RL", x: -0.842, y: 0.24, z: -1.377, steer: false, axle: "rear"  },
      { id: "RR", x:  0.842, y: 0.24, z: -1.377, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 L405 Groundover Monarch V8 Autobiography! 4,999 × 1,984 × 1,835 mm, 2,922 mm wheelbase, floating-roof glasshouse, clamshell hood, Atlas-silver side gills & mesh grille, Pixel-LED twin-loop DRLs, twin-halo LED tail lamps & buttery V8 air suspension!"
  },
  humvee: {
    id: "humvee", brand: "amgeneral", name: "Ironforge M998 Tactical 4x4", category: "Ultra-Wide Military Tactical 4x4",
    suspensionType: "Portal-Axle Geared Hubs + Heavy Independent Double-Wishbone",
    price: 35500, color: "#8c7f63", accentColor: "#242622", massKg: 2950, cargoSlots: 5, enclosedCargo: false,
    bodyLen: 4.72, bodyWidth: 2.18, bodyHeight: 1.76, cogOffsetY: 0.22, intakeHeight: 1.45,
    fuelCapacity: 115, stockEngineId: "detroit_65v8",
    compatibleEngines: ["detroit_65v8", "toyota_1vd", "rover_ajv8", "nissan_vr38", "kamaz_740"],
    driveType: "4WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true, factoryRearLsd: true, factoryFrontLsd: true,
    defaultFinalDrive: 4.56, defaultGears: [3.85, 2.24, 1.44, 1.00, 0.78],
    wheelRadius: 0.49, wheelWidth: 0.33, restLength: 0.54, maxTravel: 0.45,
    baseSpringK: 64000, baseDamperC: 7200, baseAntiRoll: 14500, maxSteerDeg: 37, brakeForce: 32000,
    bedOffset: { x: 0, y: 0.92, z: -1.46 },
    wheels: [
      { id: "FL", x: -1.09, y: 0.28, z:  1.65, steer: true,  axle: "front" },
      { id: "FR", x:  1.09, y: 0.28, z:  1.65, steer: true,  axle: "front" },
      { id: "RL", x: -1.09, y: 0.28, z: -1.65, steer: false, axle: "rear"  },
      { id: "RR", x:  1.09, y: 0.28, z: -1.65, steer: false, axle: "rear"  }
    ],
    desc: "Ultra-wide 2.18m military beast with 6.5L V8 Diesel, portal axles, twin lockers, brush guard & almost zero rollover risk on cliff switchbacks!"
  },
  humvee_recon: {
    id: "humvee_recon", brand: "amgeneral", name: 'Ironforge M1114 "Scout" 4x4 (Recon)', category: "Ultra-Wide Thermal Recon 4x4",
    suspensionType: "Up-Armored Portal-Axle Geared Hubs + Heavy Independent Double-Wishbone",
    price: 54000, color: "#4c5840", accentColor: "#1d221b", massKg: 3420, cargoSlots: 4, enclosedCargo: true,
    bodyLen: 4.72, bodyWidth: 2.18, bodyHeight: 1.76, cogOffsetY: 0.24, intakeHeight: 1.52,
    fuelCapacity: 135, stockEngineId: "detroit_65v8",
    compatibleEngines: ["detroit_65v8", "toyota_1vd", "rover_ajv8", "nissan_vr38", "kamaz_740"],
    driveType: "4WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true, factoryRearLsd: true, factoryFrontLsd: true,
    defaultFinalDrive: 4.56, defaultGears: [3.85, 2.24, 1.44, 1.00, 0.78],
    wheelRadius: 0.50, wheelWidth: 0.34, restLength: 0.55, maxTravel: 0.45,
    baseSpringK: 72000, baseDamperC: 8100, baseAntiRoll: 16800, maxSteerDeg: 37, brakeForce: 36000,
    bedOffset: { x: 0, y: 0.92, z: -1.46 },
    wheels: [
      { id: "FL", x: -1.09, y: 0.28, z:  1.65, steer: true,  axle: "front" },
      { id: "FR", x:  1.09, y: 0.28, z:  1.65, steer: true,  axle: "front" },
      { id: "RL", x: -1.09, y: 0.28, z: -1.65, steer: false, axle: "rear"  },
      { id: "RR", x:  1.09, y: 0.28, z: -1.65, steer: false, axle: "rear"  }
    ],
    desc: "Up-armored M1114 Scout Reconnaissance HMMWV! Roof-mounted FLIR/EO surveillance mast, twin VHF whip antennas, SATCOM array, LWR & built-in Thermal / NVG [Z]!"
  },
  humvee_turret: {
    id: "humvee_turret", brand: "amgeneral", name: 'Ironforge M1151 "Gun-Truck" (25mm RWS)', category: "Ultra-Wide Armed Combat 4x4",
    suspensionType: "Heavy-Armor Portal-Axle Geared Hubs + Reinforced Double-Wishbone",
    price: 78000, color: "#3f4a3c", accentColor: "#191e18", massKg: 3750, cargoSlots: 3, enclosedCargo: true,
    bodyLen: 4.72, bodyWidth: 2.18, bodyHeight: 1.76, cogOffsetY: 0.28, intakeHeight: 1.52,
    fuelCapacity: 130, stockEngineId: "detroit_65v8",
    compatibleEngines: ["detroit_65v8", "toyota_1vd", "rover_ajv8", "nissan_vr38", "kamaz_740"],
    driveType: "4WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true, factoryRearLsd: true, factoryFrontLsd: true,
    defaultFinalDrive: 4.56, defaultGears: [3.85, 2.24, 1.44, 1.00, 0.78],
    wheelRadius: 0.50, wheelWidth: 0.34, restLength: 0.55, maxTravel: 0.44,
    baseSpringK: 78000, baseDamperC: 8800, baseAntiRoll: 18500, maxSteerDeg: 36, brakeForce: 39000,
    bedOffset: { x: 0, y: 0.92, z: -1.46 },
    wheels: [
      { id: "FL", x: -1.09, y: 0.28, z:  1.65, steer: true,  axle: "front" },
      { id: "FR", x:  1.09, y: 0.28, z:  1.65, steer: true,  axle: "front" },
      { id: "RL", x: -1.09, y: 0.28, z: -1.65, steer: false, axle: "rear"  },
      { id: "RR", x:  1.09, y: 0.28, z: -1.65, steer: false, axle: "rear"  }
    ],
    desc: "Up-armored M1151 Gun-Truck HMMWV with a 360° armored gunner turret & 25mm CROWS RWS autocannon (240 rds)! Right-click toggle scope, Left-click fire & FLIR [Z]!"
  },
  gtr_r35: {
    id: "gtr_r35", brand: "nissan", name: 'Travolt Garuda PT-R TRAMO', category: "Twin-Turbo AWD Track Supercar",
    suspensionType: "Kurogane Coilover DampTronic Track Coilovers + AWD Torque-Split AWD",
    price: 175000, color: "#edf0f5", accentColor: "#d61c24", massKg: 1680, cargoSlots: 3, enclosedCargo: true,
    bodyLen: 4.70, bodyWidth: 1.895, bodyHeight: 1.37, cogOffsetY: -0.30, intakeHeight: 0.90,
    fuelCapacity: 78, stockEngineId: "nissan_vr38",
    compatibleEngines: ["nissan_vr38", "toyota_2jz", "rover_ajv8"],
    driveType: "AWD_FULL", defaultDriveMode: "AWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true, factoryFrontLsd: true,
    engineLayout: "front", aeroDownforceCl: 0.78, aeroRearBias: 0.55, aeroCd: 0.27, staggeredRearGrip: 1.01,
    defaultFinalDrive: 3.70, defaultGears: [4.05, 2.30, 1.59, 1.24, 1.00, 0.79],
    wheelRadius: 0.36, wheelWidth: 0.28, restLength: 0.36, maxTravel: 0.26,
    baseSpringK: 58000, baseDamperC: 7200, baseAntiRoll: 28500, maxSteerDeg: 46, agileSteer: true, brakeForce: 35500,
    bedOffset: { x: 0, y: 0.26, z: -1.70 },
    wheels: [
      { id: "FL", x: -0.795, y: 0.26, z:  1.41, steer: true,  axle: "front" },
      { id: "FR", x:  0.795, y: 0.26, z:  1.41, steer: true,  axle: "front" },
      { id: "RL", x: -0.805, y: 0.26, z: -1.37, steer: false, axle: "rear"  },
      { id: "RR", x:  0.805, y: 0.26, z: -1.37, steer: false, axle: "rear"  }
    ],
    desc: "565 HP Travolt VR38 Twin-Turbo V6 Garuda PT-R TRAMO! Sculpted curved widebody, exposed carbon roof & aero, GT3 fender louvers, V-Motion honeycomb grille, quad burnt-titanium exhausts & iconic quad halo taillights."
  },
  fortuner: {
    id: "fortuner", brand: "toyota", name: "Oregga Atlas (AN60) 4x4 SUV", category: "Legendary 7-Seat Body-on-Frame 4x4 SUV",
    suspensionType: "IFS Double-Wishbone Coilovers + 4-Link Rear Coil Suspension",
    price: 24500, color: "#eef1f5", accentColor: "#1f252b", massKg: 1960, cargoSlots: 4, enclosedCargo: true, wearMult: 0.85,
    bodyLen: 4.705, bodyWidth: 1.84, bodyHeight: 1.795, cogOffsetY: 0.14, intakeHeight: 1.08,
    fuelCapacity: 90, stockEngineId: "toyota_1gd",
    compatibleEngines: ["toyota_1gd", "toyota_1vd", "toyota_1hz", "toyota_2jz"],
    driveType: "4WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true,
    defaultFinalDrive: 3.91, defaultGears: [4.31, 2.33, 1.44, 1.00, 0.84, 0.70],
    wheelRadius: 0.388, wheelWidth: 0.265, restLength: 0.44, maxTravel: 0.34,
    baseSpringK: 49000, baseDamperC: 6400, baseAntiRoll: 16200, maxSteerDeg: 50, agileSteer: true, brakeForce: 29500,
    bedOffset: { x: 0, y: 0.56, z: -1.56 },
    wheels: [
      { id: "FL", x: -0.770, y: 0.24, z:  1.425, steer: true,  axle: "front" },
      { id: "FR", x:  0.770, y: 0.24, z:  1.425, steer: true,  axle: "front" },
      { id: "RL", x: -0.770, y: 0.24, z: -1.325, steer: false, axle: "rear"  },
      { id: "RR", x:  0.770, y: 0.24, z: -1.325, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 2012–2015 AN60 Oregga Atlas! Full-Time 4WD w/ Torsen center diff & factory rear LSD, 90L expedition tank, plush 4-link coil rear (-15% wear), tighter 2.75m turning radius & stronger brakes than the Taurus pickup!"
  },
  lc100: {
    id: "lc100", brand: "toyota", name: "Oregga Frontier 100 GXR (4500 EFI)", category: "Flagship GCC 7-Seat Desert Station Wagon",
    suspensionType: "Independent Torsion-Bar IFS + Heavy-Duty 4-Link Solid Rear Axle",
    price: 34500, color: "#f2f1eb", accentColor: "#b5aa94", massKg: 2480, cargoSlots: 5, enclosedCargo: true,
    bodyLen: 5.115, bodyWidth: 1.98, bodyHeight: 1.91, cogOffsetY: 0.20, intakeHeight: 1.18,
    fuelCapacity: 138, stockEngineId: "toyota_1vd",
    compatibleEngines: ["toyota_1vd", "toyota_1hz", "toyota_1gd", "toyota_2jz", "nissan_tb48"],
    driveType: "4WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 4.10, defaultGears: [4.53, 2.46, 1.49, 1.00, 0.82],
    wheelRadius: 0.415, wheelWidth: 0.285, restLength: 0.50, maxTravel: 0.40,
    baseSpringK: 58000, baseDamperC: 6800, baseAntiRoll: 13500, maxSteerDeg: 45, agileSteer: true, brakeForce: 30500,
    bedOffset: { x: 0, y: 0.60, z: -1.62 },
    wheels: [
      { id: "FL", x: -0.815, y: 0.25, z:  1.475, steer: true,  axle: "front" },
      { id: "FR", x:  0.815, y: 0.25, z:  1.475, steer: true,  axle: "front" },
      { id: "RL", x: -0.815, y: 0.25, z: -1.375, steer: false, axle: "rear"  },
      { id: "RR", x:  0.815, y: 0.25, z: -1.375, steer: false, axle: "rear"  }
    ],
    desc: "Iconic UAE-Spec 100-Series Oregga Frontier GXR (4500 EFI)! 5,115 × 1,980 × 1,910 mm, 2,850 mm wheelbase, 235 mm clearance, two-tone champagne ribbed lower cladding, 4-bar chrome grille, crystal quad-lamp front, split clamshell tailgate, 138L dual fuel tank & twin diff-locks!"
  },
  patrol_y61: {
    id: "patrol_y61", brand: "nissan", name: "Travolt Kraton K61 Dune-Master", category: "Desert Dune King & Solid-Axle 4x4 Icon",
    suspensionType: "Heavy Live Solid Axles + Long-Travel Desert Coils (Front/Rear Lockers)",
    price: 29500, color: "#f2f2ec", accentColor: "#6e747c", massKg: 2380, cargoSlots: 5, enclosedCargo: true,
    bodyLen: 5.08, bodyWidth: 1.94, bodyHeight: 1.855, cogOffsetY: 0.20, intakeHeight: 1.18,
    fuelCapacity: 135, stockEngineId: "nissan_tb48",
    compatibleEngines: ["nissan_tb48", "toyota_1vd", "toyota_2jz", "nissan_vr38"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 4.11, defaultGears: [4.35, 2.52, 1.52, 1.00, 0.81],
    wheelRadius: 0.415, wheelWidth: 0.285, restLength: 0.49, maxTravel: 0.40,
    baseSpringK: 54000, baseDamperC: 6400, baseAntiRoll: 12200, maxSteerDeg: 45, agileSteer: true, brakeForce: 29500,
    bedOffset: { x: 0, y: 0.60, z: -1.58 },
    wheels: [
      { id: "FL", x: -0.805, y: 0.25, z:  1.515, steer: true,  axle: "front" },
      { id: "FR", x:  0.805, y: 0.25, z:  1.515, steer: true,  axle: "front" },
      { id: "RL", x: -0.812, y: 0.25, z: -1.455, steer: false, axle: "rear"  },
      { id: "RR", x:  0.812, y: 0.25, z: -1.455, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 GCC Travolt Kraton K61 Dune-Master (4800 VTC)! 5,080 × 1,940 × 1,855 mm, 2,970 mm wheelbase, two-tone gunmetal widebody flares, 3-bay chrome grille, asymmetric 60/40 barn doors w/ rear spare wheel, twin diff-locks & 135L dual fuel tank!"
  },
  btr80: {
    id: "btr80", brand: "gaz", rearEngine: true, name: "Volgastroy VTR-80 8x8 Amphibious", category: "Amphibious 8x8 Rescue APC",
    suspensionType: "8-Wheel Independent Torsion-Bar Armor Suspension (4-Wheel Front Steer!)",
    price: 49000, color: "#4d5e48", accentColor: "#d98218", massKg: 5800, cargoSlots: 5, enclosedCargo: true,
    amphibious: true,
    bodyLen: 7.55, bodyWidth: 2.78, bodyHeight: 2.24, cogOffsetY: 0.30, intakeHeight: 2.40,
    fuelCapacity: 290, stockEngineId: "kamaz_7403",
    compatibleEngines: ["kamaz_7403", "kamaz_740", "d12a_v12", "toyota_1vd"],
    driveType: "8WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.45, defaultGears: [5.62, 3.15, 1.98, 1.28, 0.85],
    wheelRadius: 0.56, wheelWidth: 0.36, restLength: 0.40, maxTravel: 0.32,
    baseSpringK: 86000, baseDamperC: 9600, baseAntiRoll: 24000, maxSteerDeg: 35, brakeForce: 58000,
    bedOffset: { x: 0, y: 0.92, z: -0.50 },
    wheels: [
      { id: "F1L", x: -1.34, y: 0.48, z:  2.45, steer: true,  steerScale: 1.00, axle: "front" },
      { id: "F1R", x:  1.34, y: 0.48, z:  2.45, steer: true,  steerScale: 1.00, axle: "front" },
      { id: "F2L", x: -1.34, y: 0.48, z:  0.88, steer: true,  steerScale: 0.58, axle: "front2" },
      { id: "F2R", x:  1.34, y: 0.48, z:  0.88, steer: true,  steerScale: 0.58, axle: "front2" },
      { id: "R1L", x: -1.34, y: 0.48, z: -0.82, steer: false, axle: "rear" },
      { id: "R1R", x:  1.34, y: 0.48, z: -0.82, steer: false, axle: "rear" },
      { id: "R2L", x: -1.34, y: 0.48, z: -2.35, steer: false, axle: "rear2" },
      { id: "R2R", x:  1.34, y: 0.48, z: -2.35, steer: false, axle: "rear2" }
    ],
    desc: "ACTUALLY AMPHIBIOUS 8x8 rescue beast! Floats & waterjet-drives straight across the Great Krasnaya River without bridges or hydrolocking!"
  },
  maz537: {
    id: "maz537", brand: "maz", name: "Beloruss M-537 8x8 Heavy Tractor", category: "Colossal 38.8L V12 8x8 Titan",
    suspensionType: "Heavy Front 4-Wheel Steer Torsion + Rear Walking-Beam Bogie",
    price: 74000, color: "#3b4734", accentColor: "#1b1f1a", massKg: 11800, cargoSlots: 14, enclosedCargo: false,
    canCarryLogsInBed: true,
    bodyLen: 8.95, bodyWidth: 2.86, bodyHeight: 2.84, cogOffsetY: 0.44, intakeHeight: 2.25,
    fuelCapacity: 420, stockEngineId: "d12a_v12",
    compatibleEngines: ["d12a_v12", "kamaz_740"],
    driveType: "8WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 7.45, defaultGears: [6.80, 3.65, 2.20, 1.38, 0.92],
    wheelRadius: 0.69, wheelWidth: 0.48, restLength: 0.44, maxTravel: 0.36,
    baseSpringK: 175000, baseDamperC: 19500, baseAntiRoll: 42000, maxSteerDeg: 34, brakeForce: 96000,
    bedOffset: { x: 0, y: 1.47, z: -2.42 },
    wheels: [
      { id: "F1L", x: -1.38, y: 0.54, z:  3.05, steer: true,  steerScale: 1.00, axle: "front" },
      { id: "F1R", x:  1.38, y: 0.54, z:  3.05, steer: true,  steerScale: 1.00, axle: "front" },
      { id: "F2L", x: -1.38, y: 0.54, z:  1.15, steer: true,  steerScale: 0.55, axle: "front2" },
      { id: "F2R", x:  1.38, y: 0.54, z:  1.15, steer: true,  steerScale: 0.55, axle: "front2" },
      { id: "R1L", x: -1.38, y: 0.54, z: -1.45, steer: false, axle: "rear" },
      { id: "R1R", x:  1.38, y: 0.54, z: -1.45, steer: false, axle: "rear" },
      { id: "R2L", x: -1.38, y: 0.54, z: -3.25, steer: false, axle: "rear2" },
      { id: "R2R", x:  1.38, y: 0.54, z: -3.25, steer: false, axle: "rear2" }
    ],
    desc: "525 HP / 2,150 Nm 38.8L Tank V12 8x8 leviathan! Hauls 14 crates or Giant Logs through lethal mud like dry pavement — WILL shred wooden bridges!"
  },
  dacia_sandero: {
    id: "dacia_sandero", brand: "dacia", name: "GD Niws Sander-5 (Captain Slow's Special)", category: "Good News! Compact 5-Door Hatchback",
    suspensionType: "Sensible MacPherson Struts + Soft British Country Springs",
    price: 8200, color: "#1f3c70", accentColor: "#1d2128", massKg: 1080, cargoSlots: 2, enclosedCargo: true,
    bodyLen: 4.088, bodyWidth: 1.78, bodyHeight: 1.499, cogOffsetY: 0.14, intakeHeight: 0.80,
    fuelCapacity: 50, stockEngineId: "renault_09t",
    compatibleEngines: ["renault_09t", "subaru_ej257", "mitsu_4g63t", "toyota_2jz", "nissan_vr38"],
    driveType: "FWD", defaultDriveMode: "FWD", hasFactoryRearLock: false, hasFactoryFrontLock: false,
    engineLayout: "front", aeroDownforceCl: 0.04,
    defaultFinalDrive: 4.18, defaultGears: [3.72, 2.05, 1.32, 0.97, 0.76],
    wheelRadius: 0.318, wheelWidth: 0.195, restLength: 0.36, maxTravel: 0.28,
    baseSpringK: 28000, baseDamperC: 3600, baseAntiRoll: 8400, maxSteerDeg: 50, agileSteer: true, brakeForce: 20500,
    bedOffset: { x: 0, y: 0.52, z: -1.44 },
    wheels: [
      { id: "FL", x: -0.760, y: 0.20, z:  1.345, steer: true,  axle: "front" },
      { id: "FR", x:  0.760, y: 0.20, z:  1.345, steer: true,  axle: "front" },
      { id: "RL", x: -0.760, y: 0.20, z: -1.259, steer: false, axle: "rear"  },
      { id: "RR", x:  0.760, y: 0.20, z: -1.259, steer: false, axle: "rear"  }
    ],
    desc: "GOOD NEWS! True 1:1 Iron Blue GD Niws Sander-5! 4,088 × 1,780 × 1,499 mm, 2,604 mm wheelbase, Mk3 Y-LED DRL headlights, matte-black mirrors, 5-spoke silver hubcaps & classic curved 5-door hatchback — ready for a TR-38 sleeper swap!"
  },
  jeep_wrangler: {
    id: "jeep_wrangler", brand: "jeep", name: "Beep Ridgehawk Overlander Unlimited 4x4", category: "4-Door Rock-Rated Crawler Icon",
    suspensionType: "Dana 44 Solid Axles + Long-Travel Rock-Crawler Coils (Front/Rear Lockers)",
    price: 25500, color: "#7b8187", accentColor: "#1b1e22", massKg: 2040, cargoSlots: 4, enclosedCargo: true,
    bodyLen: 4.785, bodyWidth: 1.877, bodyHeight: 1.868, cogOffsetY: 0.20, intakeHeight: 1.15,
    fuelCapacity: 81, stockEngineId: "jeep_36v6",
    compatibleEngines: ["jeep_36v6", "toyota_1gd", "toyota_1vd", "rover_ajv8", "toyota_2jz"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 4.10, defaultGears: [4.46, 2.50, 1.56, 1.00, 0.80],
    wheelRadius: 0.420, wheelWidth: 0.285, restLength: 0.50, maxTravel: 0.42,
    baseSpringK: 46000, baseDamperC: 5800, baseAntiRoll: 9600, maxSteerDeg: 48, agileSteer: true, brakeForce: 27500,
    bedOffset: { x: 0, y: 0.54, z: -1.54 },
    wheels: [
      { id: "FL", x: -0.799, y: 0.25, z:  1.560, steer: true,  axle: "front" },
      { id: "FR", x:  0.799, y: 0.25, z:  1.560, steer: true,  axle: "front" },
      { id: "RL", x: -0.799, y: 0.25, z: -1.448, steer: false, axle: "rear"  },
      { id: "RR", x:  0.799, y: 0.25, z: -1.448, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 4-Door Beep Ridgehawk Overlander Unlimited! 4,785 × 1,877 × 1,868 mm, 3,008 mm wheelbase, iconic 7-slot grille & round crystal headlights, matte-black Freedom Hardtop & high-clearance flat flares, exposed door hinges, red tow hooks & swing-gate full-size 33\" spare!"
  },
  mega_cruiser: {
    id: "mega_cruiser", brand: "toyota", name: "Oregga Mammoth BXD20 (4WS Portal Titan)", category: "Ultra-Wide 4-Wheel-Steer Portal Titan",
    suspensionType: "Portal-Hub Independent Double-Wishbone + Rear-Axle 4WS Counter-Steering!",
    price: 41500, color: "#4e5c4a", accentColor: "#222620", massKg: 2880, cargoSlots: 6, enclosedCargo: true,
    bodyLen: 5.09, bodyWidth: 2.17, bodyHeight: 2.075, cogOffsetY: 0.20, intakeHeight: 1.56,
    fuelCapacity: 130, stockEngineId: "toyota_15b",
    compatibleEngines: ["toyota_15b", "toyota_1vd", "nissan_tb48", "rover_ajv8", "nissan_vr38"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 4.56, defaultGears: [4.25, 2.38, 1.48, 1.00, 0.78],
    wheelRadius: 0.465, wheelWidth: 0.315, restLength: 0.56, maxTravel: 0.44,
    baseSpringK: 64000, baseDamperC: 7400, baseAntiRoll: 16500, maxSteerDeg: 44, agileSteer: true, brakeForce: 34500,
    bedOffset: { x: 0, y: 0.58, z: -1.66 },
    wheels: [
      { id: "FL", x: -0.895, y: 0.28, z:  1.755, steer: true, steerScale:  1.00, axle: "front" },
      { id: "FR", x:  0.895, y: 0.28, z:  1.755, steer: true, steerScale:  1.00, axle: "front" },
      { id: "RL", x: -0.895, y: 0.28, z: -1.640, steer: true, steerScale: -0.32, axle: "rear"  },
      { id: "RR", x:  0.895, y: 0.28, z: -1.640, steer: true, steerScale: -0.32, axle: "rear"  }
    ],
    desc: "True 1:1 BXD20 Oregga Mammoth! 5,090 × 2,170 × 2,075 mm, massive 3,395 mm wheelbase, 420 mm portal-axle clearance, TRUE 4-Wheel Counter-Steering, recessed rectangular twin headlights, front recovery winch, aluminum expedition rack & swing-out 37\" rear spare!"
  },
  megacruiser_sam: {
    id: "megacruiser_sam", brand: "toyota", name: 'Oregga Mammoth "Type-93" Kin-SAM', category: "4WS Military SAM Carrier (8x Type-91 Missiles)",
    suspensionType: "Portal-Hub Independent Double-Wishbone + Rear-Axle 4WS Counter-Steering",
    price: 240000, isAaVehicle: true,
    color: "#3f4d36", accentColor: "#242920", massKg: 3580, cargoSlots: 0, enclosedCargo: false,
    bodyLen: 5.09, bodyWidth: 2.17, bodyHeight: 2.65, cogOffsetY: 0.24, intakeHeight: 1.62,
    fuelCapacity: 145, stockEngineId: "toyota_15b",
    compatibleEngines: ["toyota_15b", "toyota_1vd", "nissan_tb48", "rover_ajv8", "nissan_vr38"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 4.56, defaultGears: [4.25, 2.38, 1.48, 1.00, 0.78],
    wheelRadius: 0.465, wheelWidth: 0.325, restLength: 0.56, maxTravel: 0.44,
    baseSpringK: 76000, baseDamperC: 8800, baseAntiRoll: 19500, maxSteerDeg: 44, agileSteer: true, brakeForce: 39500,
    bedOffset: { x: 0, y: 0.62, z: -1.66 },
    wheels: [
      { id: "FL", x: -0.895, y: 0.28, z:  1.755, steer: true, steerScale:  1.00, axle: "front" },
      { id: "FR", x:  0.895, y: 0.28, z:  1.755, steer: true, steerScale:  1.00, axle: "front" },
      { id: "RL", x: -0.895, y: 0.28, z: -1.640, steer: true, steerScale: -0.32, axle: "rear"  },
      { id: "RR", x:  0.895, y: 0.28, z: -1.640, steer: true, steerScale: -0.32, axle: "rear"  }
    ],
    desc: "JGSDF Type-93 'Closed Arrow' Short-Range SAM on the 4WS Oregga Mammoth! Carries 8x high-G Type-91 Optical/IR Ground-to-Air Missiles in twin 4-cell pods flanking a central EO/IR thermal-tracking head (5.2 km lock). Press [Shift] to lock & [LMB]/[Q] to fire!"
  },
  lambo_tractor: {
    id: "lambo_tractor", brand: "lamborghini", name: "Toroferro R8.270 (Fat Ape's Tractor)", category: "Comically Giant Agricultural Beast",
    suspensionType: "Heavy Front Pivoting Beam + Colossal 2-Meter Rear Agricultural Lugs",
    price: 39000, color: "#edf2f5", accentColor: "#1b1f24", massKg: 6400, cargoSlots: 4, enclosedCargo: false,
    canCarryLogsInBed: true,
    bodyLen: 5.20, bodyWidth: 2.55, bodyHeight: 2.95, cogOffsetY: 0.48, intakeHeight: 2.15,
    fuelCapacity: 240, stockEngineId: "deutz_71",
    compatibleEngines: ["deutz_71", "kamaz_740", "d12a_v12", "nissan_vr38"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.80, defaultGears: [6.40, 3.85, 2.40, 1.52, 1.00],
    wheelRadius: 0.82, wheelWidth: 0.56, restLength: 0.56, maxTravel: 0.36,
    baseSpringK: 125000, baseDamperC: 14500, baseAntiRoll: 28000, maxSteerDeg: 46, brakeForce: 58000,
    bedOffset: { x: 0, y: 1.50, z: -1.78 },
    wheels: [
      { id: "FL", x: -1.16, y: 0.28, z:  1.65, steer: true,  axle: "front", radiusScale: 0.72 },
      { id: "FR", x:  1.16, y: 0.28, z:  1.65, steer: true,  axle: "front", radiusScale: 0.72 },
      { id: "RL", x: -1.24, y: 0.36, z: -1.35, steer: false, axle: "rear",  radiusScale: 1.15 },
      { id: "RR", x:  1.24, y: 0.36, z: -1.35, steer: false, axle: "rear",  radiusScale: 1.15 }
    ],
    desc: "\"I bought a Toroferro!\" — 1,080 Nm of pure agricultural mud-shredding torque! Borrow Fat Ape's right at Fat Ape's Farm or buy your own."
  },
  t72: {
    id: "t72", brand: "uvz", name: "K-72B Main Battle Tank (Kontakt-1)", category: "43.5T Tracked Apex Counter-Threat",
    suspensionType: "12 Independent Torsion-Bar Roadwheels + Articulated Closed-Loop Steel Tracks",
    price: 275000, secretUnlock: true, isTracked: true, rearEngine: true,
    color: "#3d4c33", accentColor: "#242c1e", massKg: 43500, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 6.95, bodyWidth: 3.59, bodyHeight: 2.23, cogOffsetY: 0.36, intakeHeight: 2.05,
    fuelCapacity: 1200, stockEngineId: "v84ms_v12",
    compatibleEngines: ["v84ms_v12", "d12a_v12"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.95, defaultGears: [6.80, 4.45, 3.05, 2.15, 1.52, 1.12, 0.85],
    wheelRadius: 0.44, wheelWidth: 0.58, restLength: 0.58, maxTravel: 0.48,
    baseSpringK: 265000, baseDamperC: 29500, baseAntiRoll: 155000, maxSteerDeg: 32, brakeForce: 340000,
    bedOffset: { x: 0, y: 1.5, z: -2.0 },
    wheels: [
      { id: "L1", x: -1.46, y: 0.46, z:  2.36, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.46, y: 0.46, z:  2.36, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.46, y: 0.46, z:  1.42, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "R2", x:  1.46, y: 0.46, z:  1.42, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "L3", x: -1.46, y: 0.46, z:  0.48, steer: false, axle: "mid"    },
      { id: "R3", x:  1.46, y: 0.46, z:  0.48, steer: false, axle: "mid"    },
      { id: "L4", x: -1.46, y: 0.46, z: -0.46, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.46, y: 0.46, z: -0.46, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.46, y: 0.46, z: -1.40, steer: false, axle: "rear"   },
      { id: "R5", x:  1.46, y: 0.46, z: -1.40, steer: false, axle: "rear"   },
      { id: "L6", x: -1.46, y: 0.46, z: -2.34, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R6", x:  1.46, y: 0.46, z: -2.34, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: "True-scale 9.53m x 3.59m x 2.23m (43.5T) Soviet MBT! 125mm 2A46M + live AZ-184 Carousel Autoloader, 14.5mm Roof MG, FLIR Thermal, Deep-Wading Snorkel & Cryptid Countermeasures!"
  },
  bm21: {
    id: "bm21", brand: "uvz", name: 'KM-21 "Grad" 6x6 Rocket MLRS', category: "13.7T 40-Tube 122mm Rocket Artillery",
    suspensionType: "Heavy Ural-4320 6x6 Solid-Axle Leaf Springs",
    price: 125000, secretUnlock: true, isArtillery: true,
    color: "#43533a", accentColor: "#283322", massKg: 13700, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 7.35, bodyWidth: 2.48, bodyHeight: 2.85, cogOffsetY: 0.42, intakeHeight: 1.72,
    fuelCapacity: 600, stockEngineId: "kamaz_740",
    compatibleEngines: ["kamaz_740", "v84ms_v12", "d12a_v12"],
    driveType: "6WD_LOCK", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.40, defaultGears: [6.40, 4.10, 2.75, 1.85, 1.32, 0.96],
    wheelRadius: 0.56, wheelWidth: 0.40, restLength: 0.44, maxTravel: 0.34,
    baseSpringK: 135000, baseDamperC: 16500, baseAntiRoll: 52000, maxSteerDeg: 34, brakeForce: 115000,
    bedOffset: { x: 0, y: 1.6, z: -1.6 },
    wheels: [
      { id: "FL", x: -1.06, y: 0.54, z:  2.28, steer: true,  axle: "front" },
      { id: "FR", x:  1.06, y: 0.54, z:  2.28, steer: true,  axle: "front" },
      { id: "ML", x: -1.06, y: 0.54, z: -0.95, steer: false, axle: "mid"   },
      { id: "MR", x:  1.06, y: 0.54, z: -0.95, steer: false, axle: "mid"   },
      { id: "RL", x: -1.06, y: 0.54, z: -2.35, steer: false, axle: "rear"  },
      { id: "RR", x:  1.06, y: 0.54, z: -2.35, steer: false, axle: "rear"  }
    ],
    desc: "Salvaged from the secret Desert Rocket Battery & restored by Buttons! 40-Tube 122mm Katyusha/Grad MLRS — fire precision rockets or full ripple salvos [R] that carve PERMANENT blast craters into the terrain!"
  },
  spg_koalitsiya: {
    id: "spg_koalitsiya", brand: "uvz", name: '2S35 "Koalitsiya-SV" 152mm SPG', category: "48T Tracked Long-Range Indirect-Fire Howitzer",
    suspensionType: "12 Independent Torsion-Bar Roadwheels + Hydraulic Rear Stabilizer Spades",
    price: 365000, isTracked: true, customRoadWheels: true, rearEngine: true, isArtillery: true, isSpg: true, hasDualMg: true, roofMgCaliberMm: 12.7, roofMgName: "12.7mm Kord RWS",
    color: "#43533a", accentColor: "#263020", massKg: 48000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 7.80, bodyWidth: 3.58, bodyHeight: 3.10, cogOffsetY: 0.42, intakeHeight: 2.05,
    fuelCapacity: 1200, stockEngineId: "v84ms_v12",
    compatibleEngines: ["v84ms_v12", "d12a_v12"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.10, defaultGears: [6.80, 4.45, 3.05, 2.15, 1.52, 1.12, 0.85],
    wheelRadius: 0.44, wheelWidth: 0.58, restLength: 0.58, maxTravel: 0.48,
    baseSpringK: 285000, baseDamperC: 31000, baseAntiRoll: 165000, maxSteerDeg: 30, brakeForce: 360000,
    bedOffset: { x: 0, y: 1.6, z: -2.0 },
    wheels: [
      { id: "L1", x: -1.46, y: 0.46, z:  2.36, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.46, y: 0.46, z:  2.36, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.46, y: 0.46, z:  1.42, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "R2", x:  1.46, y: 0.46, z:  1.42, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "L3", x: -1.46, y: 0.46, z:  0.48, steer: false, axle: "mid"    },
      { id: "R3", x:  1.46, y: 0.46, z:  0.48, steer: false, axle: "mid"    },
      { id: "L4", x: -1.46, y: 0.46, z: -0.46, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.46, y: 0.46, z: -0.46, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.46, y: 0.46, z: -1.40, steer: false, axle: "rear"   },
      { id: "R5", x:  1.46, y: 0.46, z: -1.40, steer: false, axle: "rear"   },
      { id: "L6", x: -1.46, y: 0.46, z: -2.34, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R6", x:  1.46, y: 0.46, z: -2.34, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: "2S35 Koalitsiya-SV 152mm Tracked Self-Propelled Howitzer! Press [V] to deploy hydraulic stabilizer spades and shell Bastion-140's reverse-slope Howitzer Field from 6.5km away with HE-FRAG, Cluster, or AWACS-guided Krasnopol shells [R] — pack up and relocate before counter-battery strikes!"
  },
  tos1a: {
    id: "tos1a", brand: "uvz", name: 'TOS-1A "Solntsepyok" Thermobaric MLRS', category: "45.3T Armored 24-Tube 220mm Flamethrower MLRS",
    suspensionType: "12 Independent Torsion-Bar Roadwheels + Heavy T-72 MBT Hull",
    price: 340000, isTracked: true, customRoadWheels: true, rearEngine: true, isArtillery: true, isTos1a: true,
    color: "#3d4c33", accentColor: "#242c1e", massKg: 45300, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 7.00, bodyWidth: 3.58, bodyHeight: 2.75, cogOffsetY: 0.38, intakeHeight: 2.05,
    fuelCapacity: 1200, stockEngineId: "v84ms_v12",
    compatibleEngines: ["v84ms_v12", "d12a_v12"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.95, defaultGears: [6.80, 4.45, 3.05, 2.15, 1.52, 1.12, 0.85],
    wheelRadius: 0.44, wheelWidth: 0.58, restLength: 0.58, maxTravel: 0.48,
    baseSpringK: 270000, baseDamperC: 30000, baseAntiRoll: 158000, maxSteerDeg: 32, brakeForce: 345000,
    bedOffset: { x: 0, y: 1.6, z: -1.8 },
    wheels: [
      { id: "L1", x: -1.46, y: 0.46, z:  2.36, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.46, y: 0.46, z:  2.36, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.46, y: 0.46, z:  1.42, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "R2", x:  1.46, y: 0.46, z:  1.42, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "L3", x: -1.46, y: 0.46, z:  0.48, steer: false, axle: "mid"    },
      { id: "R3", x:  1.46, y: 0.46, z:  0.48, steer: false, axle: "mid"    },
      { id: "L4", x: -1.46, y: 0.46, z: -0.46, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.46, y: 0.46, z: -0.46, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.46, y: 0.46, z: -1.40, steer: false, axle: "rear"   },
      { id: "R5", x:  1.46, y: 0.46, z: -1.40, steer: false, axle: "rear"   },
      { id: "L6", x: -1.46, y: 0.46, z: -2.34, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R6", x:  1.46, y: 0.46, z: -2.34, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: "TOS-1A 'Solntsepyok' Heavy Thermobaric MLRS on an armored T-72 MBT chassis! Survives beachhead flak & MG fire to unleash 24× 220mm thermobaric rockets [LMB / R Salvo] that obliterate Omaha Beach pillboxes, trenches & Bastion's Repair Foundry!"
  },
  shilka: {
    id: "shilka", brand: "uvz", name: 'KSU-23-4 "Shilka" Quad-23mm SPAAG', category: "19T Tracked Radar Cryptid Shredder",
    suspensionType: "12 Independent Torsion-Bar Roadwheels + Articulated Steel Tracks",
    price: 145000, secretUnlock: true, isTracked: true, rearEngine: true, isShilka: true,
    color: "#4a5942", accentColor: "#273123", massKg: 19000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 6.54, bodyWidth: 3.12, bodyHeight: 2.58, cogOffsetY: 0.36, intakeHeight: 1.85,
    fuelCapacity: 520, stockEngineId: "kamaz_740",
    compatibleEngines: ["kamaz_740", "v84ms_v12", "d12a_v12"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.55, defaultGears: [6.40, 4.15, 2.80, 1.95, 1.38, 0.98],
    wheelRadius: 0.38, wheelWidth: 0.48, restLength: 0.50, maxTravel: 0.42,
    baseSpringK: 155000, baseDamperC: 18500, baseAntiRoll: 82000, maxSteerDeg: 34, brakeForce: 180000,
    bedOffset: { x: 0, y: 1.4, z: -1.8 },
    wheels: [
      { id: "L1", x: -1.28, y: 0.42, z:  2.20, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.28, y: 0.42, z:  2.20, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.28, y: 0.42, z:  1.32, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "R2", x:  1.28, y: 0.42, z:  1.32, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "L3", x: -1.28, y: 0.42, z:  0.44, steer: false, axle: "mid"    },
      { id: "R3", x:  1.28, y: 0.42, z:  0.44, steer: false, axle: "mid"    },
      { id: "L4", x: -1.28, y: 0.42, z: -0.44, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.28, y: 0.42, z: -0.44, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.28, y: 0.42, z: -1.32, steer: false, axle: "rear"   },
      { id: "R5", x:  1.28, y: 0.42, z: -1.32, steer: false, axle: "rear"   },
      { id: "L6", x: -1.28, y: 0.42, z: -2.20, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R6", x:  1.28, y: 0.42, z: -2.20, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: "Salvaged from the secret Western Air-Defense Bunker & restored by Buttons! Quad-23mm AZP-23 Autocannon Shredder + Active 360° 1RL33 Moving-Target Cryptid & Tornado Radar [G] + FLIR Thermal [Z]!"
  },
  porsche_dakar: {
    id: "porsche_dakar", brand: "porsche", name: "Grandektov Donneripp 99X RS-3", category: "Track-Bred Rear-Engine Flat-6 Icon",
    suspensionType: "Motorsport Double-Wishbone Active Damper Coilovers + Rear-Axle Steer",
    price: 168000, color: "#f0f3f7", accentColor: "#14181e", massKg: 1479, cargoSlots: 1, enclosedCargo: true,
    rearEngine: true,
    bodyLen: 4.57, bodyWidth: 1.852, bodyHeight: 1.279, cogOffsetY: -0.18, intakeHeight: 0.92,
    fuelCapacity: 64, stockEngineId: "porsche_f6_tt",
    compatibleEngines: ["porsche_f6_tt", "nissan_vr38", "toyota_g40e", "toro_v10"],
    driveType: "RWD", defaultDriveMode: "RWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true,
    engineLayout: "rear", aeroDownforceCl: 0.88, aeroRearBias: 0.62, aeroCd: 0.29, hasRearAxleSteer: true, staggeredRearGrip: 1.09,
    defaultFinalDrive: 3.72, defaultGears: [3.65, 2.32, 1.65, 1.26, 1.00, 0.82, 0.68],
    wheelRadius: 0.352, wheelWidth: 0.28, restLength: 0.34, maxTravel: 0.22,
    baseSpringK: 54000, baseDamperC: 6400, baseAntiRoll: 21500, maxSteerDeg: 40, agileSteer: true, brakeForce: 36000, aeroDrag: 0.29,
    bedOffset: { x: 0, y: 0.38, z: -0.88 },
    wheels: [
      { id: "FL", x: -0.765, y: 0.22, z:  1.250, steer: true,  steerScale:  1.00, axle: "front", radiusScale: 0.975 },
      { id: "FR", x:  0.765, y: 0.22, z:  1.250, steer: true,  steerScale:  1.00, axle: "front", radiusScale: 0.975 },
      { id: "RL", x: -0.785, y: 0.22, z: -1.207, steer: true,  steerScale: -0.10, axle: "rear",  radiusScale: 1.025 },
      { id: "RR", x:  0.785, y: 0.22, z: -1.207, steer: true,  steerScale: -0.10, axle: "rear",  radiusScale: 1.025 }
    ],
    desc: "True 1:1 99X Donneripp RS-3! 4,570 × 1,852 × 1,279 mm (1,479 kg), screaming 9,000 RPM rear-mounted flat-6, swan-neck RS-3 carbon wing, twin hood nostrils, Matrix LED frog-eye headlights, center-exit twin exhausts & staggered 20/21-inch bronze centerlock forged wheels!"
  },
  toyota_coaster: {
    id: "toyota_coaster", brand: "toyota", name: "Oregga Transit B50 (4.2D Minibus)", category: "Long-Wheelbase Commercial Minibus",
    suspensionType: "Heavy Commercial Multi-Leaf Beam Axle + Air Assist",
    price: 34000, color: "#d8ceb4", accentColor: "#f0efe8", massKg: 3950, cargoSlots: 10, enclosedCargo: true,
    bodyLen: 6.99, bodyWidth: 2.035, bodyHeight: 2.60, cogOffsetY: 0.34, intakeHeight: 1.44,
    fuelCapacity: 145, stockEngineId: "toyota_1hz_bus",
    compatibleEngines: ["toyota_1hz_bus", "toyota_1vd", "toyota_15b", "kamaz_740"],
    driveType: "RWD", defaultDriveMode: "RWD", hasFactoryRearLock: false, hasFactoryFrontLock: false,
    defaultFinalDrive: 4.56, defaultGears: [4.65, 2.72, 1.72, 1.15, 0.85],
    wheelRadius: 0.390, wheelWidth: 0.240, restLength: 0.46, maxTravel: 0.36,
    baseSpringK: 76000, baseDamperC: 8800, baseAntiRoll: 24000, maxSteerDeg: 42, brakeForce: 42000,
    bedOffset: { x: 0, y: 0.67, z: -1.05 },
    wheels: [
      { id: "FL", x: -0.845, y: 0.22, z:  1.965, steer: true,  axle: "front" },
      { id: "FR", x:  0.845, y: 0.22, z:  1.965, steer: true,  axle: "front" },
      { id: "RL", x: -0.835, y: 0.22, z: -1.970, steer: false, axle: "rear"  },
      { id: "RR", x:  0.835, y: 0.22, z: -1.970, steer: false, axle: "rear"  }
    ],
    desc: "True 1:1 B50 Long-Wheelbase Commercial Minibus! 6,990 × 2,035 × 2,600 mm, 3,935 mm wheelbase, two-tone champagne-over-white livery, bi-fold passenger door, panoramic curtained coach cabin, roof escape hatch & indestructible 4.2L diesel!"
  },
  pzkpfw_140a4: {
    id: "pzkpfw_140a4", brand: "silver_directive", name: 'PzKpfw 140A4 "Schreckensfürst"', category: "68T Dev-Exclusive Gen 4.5/5 Breakthrough MBT",
    suspensionType: "14 Hydropneumatic Roadwheels + Wide Composite Steel Tracks",
    price: 0, secretUnlock: true, devOnly: true, isTracked: true, rearEngine: false, isSchreckensfurst: true, empImmune: true,
    color: "#364431", accentColor: "#c1121f", massKg: 68000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 8.10, bodyWidth: 3.90, bodyHeight: 2.65, cogOffsetY: 0.38, intakeHeight: 2.40,
    fuelCapacity: 1850, stockEngineId: "mdv16_diesel",
    compatibleEngines: ["mdv16_diesel", "v84ms_v12"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.40, defaultGears: [7.10, 4.70, 3.20, 2.25, 1.58, 1.15, 0.86],
    wheelRadius: 0.45, wheelWidth: 0.66, restLength: 0.60, maxTravel: 0.50,
    baseSpringK: 425000, baseDamperC: 48000, baseAntiRoll: 220000, maxSteerDeg: 34, brakeForce: 540000,
    bedOffset: { x: 0, y: 1.8, z: -2.5 },
    wheels: [
      { id: "L1", x: -1.60, y: 0.48, z:  2.88, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.60, y: 0.48, z:  2.88, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.60, y: 0.48, z:  1.92, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.60, y: 0.48, z:  1.92, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.60, y: 0.48, z:  0.96, steer: false, axle: "mid"    },
      { id: "R3", x:  1.60, y: 0.48, z:  0.96, steer: false, axle: "mid"    },
      { id: "L4", x: -1.60, y: 0.48, z:  0.00, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.60, y: 0.48, z:  0.00, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.60, y: 0.48, z: -0.96, steer: false, axle: "mid3"   },
      { id: "R5", x:  1.60, y: 0.48, z: -0.96, steer: false, axle: "mid3"   },
      { id: "L6", x: -1.60, y: 0.48, z: -1.92, steer: false, axle: "rear"   },
      { id: "R6", x:  1.60, y: 0.48, z: -1.92, steer: false, axle: "rear"   },
      { id: "L7", x: -1.60, y: 0.48, z: -2.88, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R7", x:  1.60, y: 0.48, z: -2.88, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'The Silver Directive flagship MBT (Dev-Only: Silver)! 68T front-engine MDV-16 V16 (1,600 HP, EMP-immune), 140mm Rh-140/56 ETC w/ Linear Ram Autoloader (APFSDS / HESH / Thermo / RLG-140K Guided!), Remote 40mm AutoKanone, Donnerschild A7 APS & Crimson Red NVD!'
  },
  pzkpfw_140_2: {
    id: "pzkpfw_140_2", brand: "silver_directive", name: 'PzKpfw 140-II "Eisenkoloss"', category: "118T Dev-Exclusive Quad-Track Twin-140mm Land Dreadnought",
    suspensionType: "Quad-Track 4-Pod Articulated Torsion-Bar Suspension (16 Heavy Roadwheels)",
    price: 0, secretUnlock: true, devOnly: true, isTracked: true, customRoadWheels: true, rearEngine: true, isSchreckensfurst: true, isEisenkoloss: true, empImmune: true,
    color: "#2b352a", accentColor: "#d61a2c", massKg: 118000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 9.40, bodyWidth: 4.50, bodyHeight: 2.95, cogOffsetY: 0.36, intakeHeight: 2.75,
    fuelCapacity: 2800, stockEngineId: "mdv24_marine",
    compatibleEngines: ["mdv24_marine", "mdv16_diesel"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.20, defaultGears: [7.40, 4.85, 3.30, 2.30, 1.62, 1.18, 0.88],
    wheelRadius: 0.48, wheelWidth: 0.72, restLength: 0.62, maxTravel: 0.52,
    baseSpringK: 680000, baseDamperC: 78000, baseAntiRoll: 360000, maxSteerDeg: 32, brakeForce: 820000,
    bedOffset: { x: 0, y: 2.0, z: -2.9 },
    wheels: [
      { id: "L1", x: -1.92, y: 0.50, z:  3.45, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.92, y: 0.50, z:  3.45, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.92, y: 0.50, z:  2.30, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.92, y: 0.50, z:  2.30, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.92, y: 0.50, z:  1.15, steer: false, axle: "mid"    },
      { id: "R3", x:  1.92, y: 0.50, z:  1.15, steer: false, axle: "mid"    },
      { id: "L4", x: -1.92, y: 0.50, z:  0.00, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.92, y: 0.50, z:  0.00, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.92, y: 0.50, z: -1.15, steer: false, axle: "mid3"   },
      { id: "R5", x:  1.92, y: 0.50, z: -1.15, steer: false, axle: "mid3"   },
      { id: "L6", x: -1.92, y: 0.50, z: -2.30, steer: false, axle: "rear"   },
      { id: "R6", x:  1.92, y: 0.50, z: -2.30, steer: false, axle: "rear"   },
      { id: "L7", x: -1.92, y: 0.50, z: -3.45, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R7", x:  1.92, y: 0.50, z: -3.45, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'Ultimate Silver Directive Super-Heavy Land Dreadnought (Dev-Only: Silver)! 118T Quad-Track 4-Pod Chassis, 2,600 HP Twin-V12 Marine Diesel, Twin-Barrel 140mm Rh-140/56 ETC Simultaneous Salvo Cannon, 6-Barrel 30mm Rotary CIWS, 6-Tube 122mm Bustle Siege Rockets, Cast Elliptical Glacis, Built-In Hydraulic Siege Dozer & Donnerschild A8 APS!'
  },
  pzkpfw_maus_m: {
    id: "pzkpfw_maus_m", brand: "silver_directive", name: 'PzKpfw VIII "Maus-M" (Modernized)', category: "188T Dev-Exclusive Modernized Super-Heavy Bunker-Tank",
    suspensionType: "Enclosed 1.1m-Wide Heavy Maus Bogie Suspension (14 Roadwheels)",
    price: 0, secretUnlock: true, devOnly: true, isTracked: true, customRoadWheels: true, rearEngine: false, isSchreckensfurst: true, isMausModern: true, empImmune: true,
    color: "#2b323b", accentColor: "#e63946", massKg: 188000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 10.10, bodyWidth: 3.74, bodyHeight: 3.55, cogOffsetY: 0.40, intakeHeight: 3.10,
    fuelCapacity: 3800, stockEngineId: "maus_hybrid_2800",
    compatibleEngines: ["maus_hybrid_2800", "mdv24_marine", "mdv16_diesel"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.80, defaultGears: [7.80, 5.10, 3.45, 2.40, 1.68, 1.22, 0.90],
    wheelRadius: 0.46, wheelWidth: 1.06, restLength: 0.62, maxTravel: 0.50,
    baseSpringK: 960000, baseDamperC: 112000, baseAntiRoll: 520000, maxSteerDeg: 28, brakeForce: 1150000,
    bedOffset: { x: 0, y: 2.3, z: -3.2 },
    wheels: [
      { id: "L1", x: -1.36, y: 0.50, z:  3.45, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.36, y: 0.50, z:  3.45, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.36, y: 0.50, z:  2.30, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.36, y: 0.50, z:  2.30, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.36, y: 0.50, z:  1.15, steer: false, axle: "mid"    },
      { id: "R3", x:  1.36, y: 0.50, z:  1.15, steer: false, axle: "mid"    },
      { id: "L4", x: -1.36, y: 0.50, z:  0.00, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.36, y: 0.50, z:  0.00, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.36, y: 0.50, z: -1.15, steer: false, axle: "mid3"   },
      { id: "R5", x:  1.36, y: 0.50, z: -1.15, steer: false, axle: "mid3"   },
      { id: "L6", x: -1.36, y: 0.50, z: -2.30, steer: false, axle: "rear"   },
      { id: "R6", x:  1.36, y: 0.50, z: -2.30, steer: false, axle: "rear"   },
      { id: "L7", x: -1.36, y: 0.50, z: -3.45, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R7", x:  1.36, y: 0.50, z: -3.45, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'Modernized Silver Directive 188-Ton PzKpfw VIII Maus-M (Dev-Only: Silver)! Iconic monolithic Maus hull & rear curved-mantlet turret upgraded with 2,800 HP Porsche-Directive Hybrid-Electric drive, 128mm KwK 44/M ETC + coax 75mm, roof 30mm RWS, Winter-Basalt NERA skirts, Zielfalken CITV & Donnerschild A9 Hard-Kill APS!'
  },
  pzkpfw_tiger_m: {
    id: "pzkpfw_tiger_m", brand: "silver_directive", name: 'PzKpfw VI "Tiger I-M" (Modernized)', category: "62T Dev-Exclusive Modernized Heavy Tank",
    suspensionType: "Interleaved Schachtellaufwerk Torsion-Bar Suspension (14 Roadwheels)",
    price: 0, secretUnlock: true, devOnly: true, isTracked: true, customRoadWheels: true, rearEngine: true, isSchreckensfurst: true, isTigerModern: true, empImmune: true,
    color: "#2b323b", accentColor: "#e63946", massKg: 62000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 8.45, bodyWidth: 3.70, bodyHeight: 3.00, cogOffsetY: 0.38, intakeHeight: 2.50,
    fuelCapacity: 1900, stockEngineId: "mdv16_diesel",
    compatibleEngines: ["mdv16_diesel", "mdv24_marine", "maus_hybrid_2800"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.10, defaultGears: [6.80, 4.50, 3.10, 2.20, 1.54, 1.12, 0.84],
    wheelRadius: 0.42, wheelWidth: 0.74, restLength: 0.58, maxTravel: 0.48,
    baseSpringK: 400000, baseDamperC: 46000, baseAntiRoll: 210000, maxSteerDeg: 35, brakeForce: 520000,
    bedOffset: { x: 0, y: 1.8, z: -2.2 },
    wheels: [
      { id: "L1", x: -1.44, y: 0.46, z:  2.25, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.44, y: 0.46, z:  2.25, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.44, y: 0.46, z:  1.50, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.44, y: 0.46, z:  1.50, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.44, y: 0.46, z:  0.75, steer: false, axle: "mid"    },
      { id: "R3", x:  1.44, y: 0.46, z:  0.75, steer: false, axle: "mid"    },
      { id: "L4", x: -1.44, y: 0.46, z:  0.00, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.44, y: 0.46, z:  0.00, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.44, y: 0.46, z: -0.75, steer: false, axle: "mid3"   },
      { id: "R5", x:  1.44, y: 0.46, z: -0.75, steer: false, axle: "mid3"   },
      { id: "L6", x: -1.44, y: 0.46, z: -1.50, steer: false, axle: "rear"   },
      { id: "R6", x:  1.44, y: 0.46, z: -1.50, steer: false, axle: "rear"   },
      { id: "L7", x: -1.44, y: 0.46, z: -2.25, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R7", x:  1.44, y: 0.46, z: -2.25, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'Modernized Silver Directive PzKpfw VI Tiger I-M (Dev-Only: Silver)! Iconic boxy hull, interleaved roadwheels, Feifel air filters & horseshoe turret upgraded with 1,600 HP V16, hollow 88mm KwK 36/M ETC, roof 30mm RWS, Winter-Basalt NERA armor, Zielfalken CITV & Donnerschild A9 Hard-Kill APS!'
  },
  pzkpfw_kingtiger_m: {
    id: "pzkpfw_kingtiger_m", brand: "silver_directive", name: 'PzKpfw VI-B "Königstiger-M" (Modernized)', category: "78T Dev-Exclusive Modernized Super-Heavy Breakthrough Tank",
    suspensionType: "Overlapping Tiger II Torsion-Bar Suspension (14 Roadwheels)",
    price: 0, secretUnlock: true, devOnly: true, isTracked: true, customRoadWheels: true, rearEngine: true, isSchreckensfurst: true, isKingTigerModern: true, empImmune: true,
    color: "#2b323b", accentColor: "#e63946", massKg: 78000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 10.28, bodyWidth: 3.75, bodyHeight: 3.09, cogOffsetY: 0.38, intakeHeight: 2.60,
    fuelCapacity: 2250, stockEngineId: "mdv24_marine",
    compatibleEngines: ["mdv24_marine", "mdv16_diesel", "maus_hybrid_2800"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.25, defaultGears: [7.00, 4.65, 3.20, 2.25, 1.58, 1.15, 0.86],
    wheelRadius: 0.43, wheelWidth: 0.80, restLength: 0.60, maxTravel: 0.50,
    baseSpringK: 495000, baseDamperC: 56000, baseAntiRoll: 260000, maxSteerDeg: 34, brakeForce: 620000,
    bedOffset: { x: 0, y: 1.9, z: -2.6 },
    wheels: [
      { id: "L1", x: -1.46, y: 0.47, z:  2.68, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.46, y: 0.47, z:  2.68, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.46, y: 0.47, z:  1.78, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.46, y: 0.47, z:  1.78, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.46, y: 0.47, z:  0.89, steer: false, axle: "mid"    },
      { id: "R3", x:  1.46, y: 0.47, z:  0.89, steer: false, axle: "mid"    },
      { id: "L4", x: -1.46, y: 0.47, z:  0.00, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.46, y: 0.47, z:  0.00, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.46, y: 0.47, z: -0.89, steer: false, axle: "mid3"   },
      { id: "R5", x:  1.46, y: 0.47, z: -0.89, steer: false, axle: "mid3"   },
      { id: "L6", x: -1.46, y: 0.47, z: -1.78, steer: false, axle: "rear"   },
      { id: "R6", x:  1.46, y: 0.47, z: -1.78, steer: false, axle: "rear"   },
      { id: "L7", x: -1.46, y: 0.47, z: -2.68, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R7", x:  1.46, y: 0.47, z: -2.68, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'Modernized Silver Directive PzKpfw VI Ausf. B Königstiger-M (Dev-Only: Silver)! Steeply sloped 50-deg Tiger II glacis & angular Henschel turret upgraded with 2,600 HP Twin-V12 Marine Diesel, ultra-long hollow 88mm KwK 43/M ETC L/71, roof 30mm RWS, Winter-Basalt NERA armor, Zielfalken CITV & Donnerschild A9 Hard-Kill APS!'
  },
  pantsir_dev: {
    id: "pantsir_dev", brand: "silver_directive", name: 'Pantsir-S1M "Silver Aegis" 8x8', category: "32T Dev-Exclusive Hybrid CIWS & Hyper-SAM Complex",
    suspensionType: "Heavy 8x8 Armored Tactical Independent Torsion-Bar Chassis",
    price: 0, secretUnlock: true, devOnly: true, isAaVehicle: true, rearEngine: false, empImmune: true,
    color: "#22272f", accentColor: "#e63946", massKg: 32000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 10.60, bodyWidth: 2.55, bodyHeight: 4.35, cogOffsetY: 0.42, intakeHeight: 2.45,
    fuelCapacity: 980, stockEngineId: "mdv16_diesel",
    compatibleEngines: ["mdv16_diesel", "mdv24_marine", "kamaz_740"],
    driveType: "AWD_FULL", defaultDriveMode: "AWD", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.40, defaultGears: [6.20, 4.10, 2.75, 1.92, 1.38, 1.00, 0.76],
    wheelRadius: 0.62, wheelWidth: 0.46, restLength: 0.62, maxTravel: 0.46,
    baseSpringK: 245000, baseDamperC: 29500, baseAntiRoll: 120000, maxSteerDeg: 38, agileSteer: true, brakeForce: 320000,
    bedOffset: { x: 0, y: 1.85, z: -2.0 },
    wheels: [
      { id: "L1", x: -1.16, y: 0.62, z:  3.55, steer: true,  steerScale:  1.00, axle: "front"  },
      { id: "R1", x:  1.16, y: 0.62, z:  3.55, steer: true,  steerScale:  1.00, axle: "front"  },
      { id: "L2", x: -1.16, y: 0.62, z:  1.65, steer: true,  steerScale:  0.65, axle: "front2" },
      { id: "R2", x:  1.16, y: 0.62, z:  1.65, steer: true,  steerScale:  0.65, axle: "front2" },
      { id: "L3", x: -1.16, y: 0.62, z: -1.65, steer: false, axle: "rear"   },
      { id: "R3", x:  1.16, y: 0.62, z: -1.65, steer: false, axle: "rear"   },
      { id: "L4", x: -1.16, y: 0.62, z: -3.55, steer: true,  steerScale: -0.35, axle: "rear2"  },
      { id: "R4", x:  1.16, y: 0.62, z: -3.55, steer: true,  steerScale: -0.35, axle: "rear2"  }
    ],
    desc: 'Dev-Exclusive Silver Directive Air-Defense Fortress! Armored 8x8 chassis mounting Quad-Barrel 30mm 2A38M autocannons (2,000 rds, 3.2 km radar lead), 12x 57E6M Mach-3.5 Radar SAMs (7.8 km lock [Q]), 360° AESA Radar [G], FLIR [Z] & Active CIWS Point-Defense that intercepts incoming missiles!'
  },
  p1000_ratte: {
    id: "p1000_ratte", brand: "silver_directive", name: 'Landkreuzer P.1000 "Ratte"', category: "1,000T Dev-Exclusive Amphibious Land-Battleship (1:1 Blueprint)",
    suspensionType: "Colossal 3.6m Triple-Band Battleship Track Pods (14 Heavy Suspension Stations)",
    price: 0, secretUnlock: true, devOnly: true, isTracked: true, customRoadWheels: true, rearEngine: true,
    isSchreckensfurst: true, isRatte: true, amphibious: true, empImmune: true,
    color: "#2b323b", accentColor: "#e63946", massKg: 1000000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 35.0, bodyWidth: 14.0, bodyHeight: 11.0, cogOffsetY: 0.45, intakeHeight: 7.40,
    fuelCapacity: 32000, stockEngineId: "ratte_quad_diesel",
    compatibleEngines: ["ratte_quad_diesel", "maus_hybrid_2800", "mdv24_marine"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 4.85, defaultGears: [6.40, 4.30, 2.95, 2.05, 1.45, 1.05, 0.78],
    wheelRadius: 1.05, wheelWidth: 3.60, restLength: 1.15, maxTravel: 0.72,
    baseSpringK: 4800000, baseDamperC: 560000, baseAntiRoll: 2800000, maxSteerDeg: 28, brakeForce: 6200000,
    bedOffset: { x: 0, y: 6.2, z: -11.5 },
    wheels: [
      { id: "L1", x: -4.75, y: 1.05, z:  12.30, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  4.75, y: 1.05, z:  12.30, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -4.75, y: 1.05, z:   8.20, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  4.75, y: 1.05, z:   8.20, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -4.75, y: 1.05, z:   4.10, steer: false, axle: "mid"    },
      { id: "R3", x:  4.75, y: 1.05, z:   4.10, steer: false, axle: "mid"    },
      { id: "L4", x: -4.75, y: 1.05, z:   0.00, steer: false, axle: "mid2"   },
      { id: "R4", x:  4.75, y: 1.05, z:   0.00, steer: false, axle: "mid2"   },
      { id: "L5", x: -4.75, y: 1.05, z:  -4.10, steer: false, axle: "mid3"   },
      { id: "R5", x:  4.75, y: 1.05, z:  -4.10, steer: false, axle: "mid3"   },
      { id: "L6", x: -4.75, y: 1.05, z:  -8.20, steer: false, axle: "rear"   },
      { id: "R6", x:  4.75, y: 1.05, z:  -8.20, steer: false, axle: "rear"   },
      { id: "L7", x: -4.75, y: 1.05, z: -12.30, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R7", x:  4.75, y: 1.05, z: -12.30, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'True 1:1 Blueprint Landkreuzer P.1000 Ratte (35m × 14m × 11m, 1,000T)! Powered by 16,000 HP Twin U-Boat Marine Diesels. Press [N] for Battleship Battery Controls: Twin 280mm Scharnhorst Main Battery, 2× Full-Scale Stern Maus 128mm Turrets, and 4× Twin-37mm Anti-Air Flak Turrets!'
  },
  tm_sherman_fury: {
    id: "tm_sherman_fury", brand: "tonk_museum", name: 'M4A2(76)W HVSS Sherman "Fury" (1944)', category: "33.6T WW2 US Medium Tank (Bovington Exhibit)",
    suspensionType: "HVSS Horizontal Volute Spring Suspension (12 Roadwheels)",
    price: 145000, isTracked: true, customRoadWheels: true, rearEngine: true, isTonkMuseum: true,
    nvdMode: null, hasFcs: false, hasSmoke: true, gunName: "76mm M1A2", gunCaliberMm: 76, coaxCaliberMm: 12.7, reloadSec: 5.5, ammoLabelAP: "M62 APCBC", ammoLabelHE: "M42 HE",
    color: "#4a533b", accentColor: "#e6e2cf", massKg: 33600, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 6.27, bodyWidth: 2.99, bodyHeight: 2.97, cogOffsetY: 0.42, intakeHeight: 2.20,
    fuelCapacity: 560, stockEngineId: "gm_6046_diesel",
    compatibleEngines: ["gm_6046_diesel", "v2_34_diesel"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.60, defaultGears: [6.40, 4.20, 2.85, 2.00, 1.42, 1.05],
    wheelRadius: 0.36, wheelWidth: 0.58, restLength: 0.54, maxTravel: 0.44,
    baseSpringK: 265000, baseDamperC: 32000, baseAntiRoll: 135000, maxSteerDeg: 35, brakeForce: 340000,
    bedOffset: { x: 0, y: 1.7, z: -2.0 },
    wheels: [
      { id: "L1", x: -1.16, y: 0.42, z:  2.180, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.16, y: 0.42, z:  2.180, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.16, y: 0.42, z:  1.308, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.16, y: 0.42, z:  1.308, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.16, y: 0.42, z:  0.436, steer: false, axle: "mid"    },
      { id: "R3", x:  1.16, y: 0.42, z:  0.436, steer: false, axle: "mid"    },
      { id: "L4", x: -1.16, y: 0.42, z: -0.436, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.16, y: 0.42, z: -0.436, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.16, y: 0.42, z: -1.308, steer: false, axle: "rear"   },
      { id: "R5", x:  1.16, y: 0.42, z: -1.308, steer: false, axle: "rear"   },
      { id: "L6", x: -1.16, y: 0.42, z: -2.180, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R6", x:  1.16, y: 0.42, z: -2.180, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'Authentic 1944 M4A2(76)W HVSS Sherman "Fury" from The Tank Museum, Bovington! 33.6T, GM 6046 410 HP twin-diesel, 76mm M1A2 gun (M62 APCBC / M42 HE), .50 cal pintle MG, single-axis WW2 vertical gyrostabilizer & -10° gun depression. Pure 1944 steel — no NVD.'
  },
  tm_t34_85: {
    id: "tm_t34_85", brand: "tonk_museum", name: "T-34/85 (Model 1944)", category: "32T WW2 Soviet Medium Tank (Bovington Exhibit)",
    suspensionType: "Christie Coil-Spring High-Mobility Suspension (12 Roadwheels)",
    price: 175000, isTracked: true, customRoadWheels: true, rearEngine: true, isTonkMuseum: true,
    nvdMode: null, hasFcs: false, hasSmoke: false, gunName: "85mm ZiS-S-53", gunCaliberMm: 85, coaxCaliberMm: 7.62, reloadSec: 6.8, ammoLabelAP: "BR-365A APHE", ammoLabelHE: "O-365K HE",
    color: "#3f4c34", accentColor: "#d9d4c0", massKg: 32000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 6.10, bodyWidth: 3.00, bodyHeight: 2.72, cogOffsetY: 0.38, intakeHeight: 2.05,
    fuelCapacity: 540, stockEngineId: "v2_34_diesel",
    compatibleEngines: ["v2_34_diesel", "gm_6046_diesel"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.20, defaultGears: [6.00, 3.95, 2.70, 1.88, 1.32, 0.96],
    wheelRadius: 0.41, wheelWidth: 0.54, restLength: 0.56, maxTravel: 0.48,
    baseSpringK: 255000, baseDamperC: 30000, baseAntiRoll: 128000, maxSteerDeg: 36, brakeForce: 340000,
    bedOffset: { x: 0, y: 1.5, z: -2.0 },
    wheels: [
      { id: "L1", x: -1.20, y: 0.45, z:  2.120, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.20, y: 0.45, z:  2.120, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.20, y: 0.45, z:  1.272, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.20, y: 0.45, z:  1.272, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.20, y: 0.45, z:  0.424, steer: false, axle: "mid"    },
      { id: "R3", x:  1.20, y: 0.45, z:  0.424, steer: false, axle: "mid"    },
      { id: "L4", x: -1.20, y: 0.45, z: -0.424, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.20, y: 0.45, z: -0.424, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.20, y: 0.45, z: -1.272, steer: false, axle: "rear"   },
      { id: "R5", x:  1.20, y: 0.45, z: -1.272, steer: false, axle: "rear"   },
      { id: "L6", x: -1.20, y: 0.45, z: -2.120, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R6", x:  1.20, y: 0.45, z: -2.120, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'Authentic 1944 Soviet T-34/85 from The Tank Museum! 32T, 500 HP V-2-34 V12 diesel, blistering 55 km/h Christie off-road agility, 45mm @ 60° sloped glacis, 85mm ZiS-S-53 cannon with devastating BR-365A APHEBC shells. Pure 1944 4BO green — no stabilizer, no NVD.'
  },
  tm_panther_g: {
    id: "tm_panther_g", brand: "tonk_museum", name: "PzKpfw V Panther Ausf. G (1944)", category: "44.8T WW2 German Medium Tank (Bovington REME Exhibit)",
    suspensionType: "Interleaved Schachtellaufwerk Double Torsion-Bar (14 Roadwheels)",
    price: 225000, isTracked: true, customRoadWheels: true, rearEngine: true, isTonkMuseum: true,
    nvdMode: null, hasFcs: false, hasSmoke: false, gunName: "75mm KwK 42 L/70", gunCaliberMm: 75, coaxCaliberMm: 7.92, reloadSec: 6.4, ammoLabelAP: "PzGr.39/42", ammoLabelHE: "Sprgr.42 HE",
    color: "#b79e6e", accentColor: "#5c4a32", massKg: 44800, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 6.87, bodyWidth: 3.27, bodyHeight: 2.99, cogOffsetY: 0.40, intakeHeight: 2.30,
    fuelCapacity: 720, stockEngineId: "maybach_hl230",
    compatibleEngines: ["maybach_hl230", "maybach_hl210"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.55, defaultGears: [6.40, 4.25, 2.90, 2.02, 1.40, 1.00],
    wheelRadius: 0.42, wheelWidth: 0.66, restLength: 0.58, maxTravel: 0.48,
    baseSpringK: 340000, baseDamperC: 40000, baseAntiRoll: 175000, maxSteerDeg: 35, brakeForce: 440000,
    bedOffset: { x: 0, y: 1.8, z: -2.2 },
    wheels: [
      { id: "L1", x: -1.32, y: 0.46, z:  2.420, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.32, y: 0.46, z:  2.420, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.32, y: 0.46, z:  1.613, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.32, y: 0.46, z:  1.613, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.32, y: 0.46, z:  0.807, steer: false, axle: "mid"    },
      { id: "R3", x:  1.32, y: 0.46, z:  0.807, steer: false, axle: "mid"    },
      { id: "L4", x: -1.32, y: 0.46, z:  0.000, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.32, y: 0.46, z:  0.000, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.32, y: 0.46, z: -0.807, steer: false, axle: "mid3"   },
      { id: "R5", x:  1.32, y: 0.46, z: -0.807, steer: false, axle: "mid3"   },
      { id: "L6", x: -1.32, y: 0.46, z: -1.613, steer: false, axle: "rear"   },
      { id: "R6", x:  1.32, y: 0.46, z: -1.613, steer: false, axle: "rear"   },
      { id: "L7", x: -1.32, y: 0.46, z: -2.420, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R7", x:  1.32, y: 0.46, z: -2.420, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'Authentic 1944 PzKpfw V Panther Ausf. G (Bovington REME-built exhibit)! 44.8T, 700 HP Maybach HL230 V12, 55 km/h top speed, 80mm @ 55° sloped glacis (140mm LOS), chin-mantlet turret & laser-flat 75mm KwK 42 L/70 cannon. Pure 1944 steel — no stabilizer, no NVD.'
  },
  tm_tiger_131: {
    id: "tm_tiger_131", brand: "tonk_museum", name: 'PzKpfw VI Tiger I "Tiger 131" (1943)', category: "57T WW2 German Heavy Tank (Bovington Star Exhibit)",
    suspensionType: "Interleaved Schachtellaufwerk Torsion-Bar (14 Roadwheels)",
    price: 265000, isTracked: true, customRoadWheels: true, rearEngine: true, isTonkMuseum: true,
    nvdMode: null, hasFcs: false, hasSmoke: false, gunName: "88mm KwK 36 L/56", gunCaliberMm: 88, coaxCaliberMm: 7.92, reloadSec: 7.4, ammoLabelAP: "PzGr.39 APCBC", ammoLabelHE: "Sprgr. HE",
    color: "#a8986b", accentColor: "#242420", massKg: 57000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 6.31, bodyWidth: 3.56, bodyHeight: 2.93, cogOffsetY: 0.40, intakeHeight: 2.35,
    fuelCapacity: 540, stockEngineId: "maybach_hl210",
    compatibleEngines: ["maybach_hl210", "maybach_hl230"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.40, defaultGears: [7.20, 4.75, 3.25, 2.28, 1.60, 1.16],
    wheelRadius: 0.42, wheelWidth: 0.74, restLength: 0.58, maxTravel: 0.46,
    baseSpringK: 410000, baseDamperC: 48000, baseAntiRoll: 215000, maxSteerDeg: 36, brakeForce: 510000,
    bedOffset: { x: 0, y: 1.8, z: -2.2 },
    wheels: [
      { id: "L1", x: -1.44, y: 0.46, z:  2.320, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.44, y: 0.46, z:  2.320, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.44, y: 0.46, z:  1.547, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.44, y: 0.46, z:  1.547, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.44, y: 0.46, z:  0.773, steer: false, axle: "mid"    },
      { id: "R3", x:  1.44, y: 0.46, z:  0.773, steer: false, axle: "mid"    },
      { id: "L4", x: -1.44, y: 0.46, z:  0.000, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.44, y: 0.46, z:  0.000, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.44, y: 0.46, z: -0.773, steer: false, axle: "mid3"   },
      { id: "R5", x:  1.44, y: 0.46, z: -0.773, steer: false, axle: "mid3"   },
      { id: "L6", x: -1.44, y: 0.46, z: -1.547, steer: false, axle: "rear"   },
      { id: "R6", x:  1.44, y: 0.46, z: -1.547, steer: false, axle: "rear"   },
      { id: "L7", x: -1.44, y: 0.46, z: -2.320, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R7", x:  1.44, y: 0.46, z: -2.320, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'World-famous 1943 Tiger 131 — the only running Tiger I on Earth, preserved at Bovington! 57T, 650 HP Maybach HL210 V12, 100mm vertical hull, horseshoe turret, Feifel air filters & iconic 88mm KwK 36 L/56. Pure 1943 Tunisia RAL 8000 Dunkelgelb — zero modern gadgets.'
  },
  tm_centurion_mk13: {
    id: "tm_centurion_mk13", brand: "tonk_museum", name: "Centurion Mk 13 (1960s)", category: "51.8T Early Cold War British Universal MBT",
    suspensionType: "Horstmann Bogie Coil-Spring Suspension (12 Roadwheels)",
    price: 340000, isTracked: true, customRoadWheels: true, rearEngine: true, isTonkMuseum: true,
    nvdMode: "green_ir", hasFcs: false, hasSmoke: true, hasDualMg: true, gunName: "105mm L7A1", gunCaliberMm: 105, coaxCaliberMm: 12.7, roofMgCaliberMm: 7.62, roofMgName: "7.62mm L3A1 Roof MG", reloadSec: 6.8, ammoLabelAP: "L28A1 APDS", ammoLabelHE: "L35 HESH",
    color: "#3d4635", accentColor: "#252922", massKg: 51800, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 7.55, bodyWidth: 3.39, bodyHeight: 3.01, cogOffsetY: 0.40, intakeHeight: 2.35,
    fuelCapacity: 1037, stockEngineId: "rr_meteor_v12",
    compatibleEngines: ["rr_meteor_v12", "leyland_l60"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.45, defaultGears: [7.20, 4.80, 3.30, 2.30, 1.62, 1.18],
    wheelRadius: 0.40, wheelWidth: 0.62, restLength: 0.56, maxTravel: 0.46,
    baseSpringK: 390000, baseDamperC: 45000, baseAntiRoll: 195000, maxSteerDeg: 35, brakeForce: 490000,
    bedOffset: { x: 0, y: 1.8, z: -2.4 },
    wheels: [
      { id: "L1", x: -1.36, y: 0.45, z:  2.620, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.36, y: 0.45, z:  2.620, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.36, y: 0.45, z:  1.572, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.36, y: 0.45, z:  1.572, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.36, y: 0.45, z:  0.524, steer: false, axle: "mid"    },
      { id: "R3", x:  1.36, y: 0.45, z:  0.524, steer: false, axle: "mid"    },
      { id: "L4", x: -1.36, y: 0.45, z: -0.524, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.36, y: 0.45, z: -0.524, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.36, y: 0.45, z: -1.572, steer: false, axle: "rear"   },
      { id: "R5", x:  1.36, y: 0.45, z: -1.572, steer: false, axle: "rear"   },
      { id: "L6", x: -1.36, y: 0.45, z: -2.620, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R6", x:  1.36, y: 0.45, z: -2.620, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'Bovington\'s iconic Centurion Mk 13 — the world\'s first true Universal MBT! 51.8T, 650 HP Rolls-Royce Meteor V12, legendary 105mm L7A1 rifled gun (APDS / HESH), full 2-axis stabilizer, .50 cal ranging MG, 12x smoke launchers & Gen-1 Active IR Green Night Vision [Z]!'
  },
  tm_t55: {
    id: "tm_t55", brand: "tonk_museum", name: "T-55A (Model 1962)", category: "36T Cold War Soviet Medium MBT (Tonk Museum)",
    suspensionType: "Torsion-Bar Suspension (10 Starfish Roadwheels w/ Iconic 1-2 Gap)",
    price: 315000, isTracked: true, customRoadWheels: true, rearEngine: true, isTonkMuseum: true,
    nvdMode: "green_ir", hasFcs: false, hasSmoke: true, hasDualMg: true, gunName: "100mm D-10T2S", gunCaliberMm: 100, coaxCaliberMm: 7.62, roofMgCaliberMm: 12.7, roofMgName: "12.7mm DShK", reloadSec: 6.6, ammoLabelAP: "3BM8 APDS", ammoLabelHE: "3OF412 HE-FRAG",
    color: "#4b583c", accentColor: "#232a1e", massKg: 36000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 6.04, bodyWidth: 3.27, bodyHeight: 2.40, cogOffsetY: 0.34, intakeHeight: 1.95,
    fuelCapacity: 960, stockEngineId: "v84ms_v12",
    compatibleEngines: ["v84ms_v12", "cat_c13_711"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.85, defaultGears: [6.80, 4.40, 2.95, 2.02, 1.40, 0.98],
    wheelRadius: 0.405, wheelWidth: 0.58, restLength: 0.54, maxTravel: 0.42,
    baseSpringK: 280000, baseDamperC: 34000, baseAntiRoll: 155000, maxSteerDeg: 36, brakeForce: 390000,
    bedOffset: { x: 0, y: 1.5, z: -2.0 },
    wheels: [
      { id: "L1", x: -1.32, y: 0.44, z:  2.16, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.32, y: 0.44, z:  2.16, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.32, y: 0.44, z:  0.90, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "R2", x:  1.32, y: 0.44, z:  0.90, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "L3", x: -1.32, y: 0.44, z: -0.06, steer: false, axle: "mid"    },
      { id: "R3", x:  1.32, y: 0.44, z: -0.06, steer: false, axle: "mid"    },
      { id: "L4", x: -1.32, y: 0.44, z: -1.02, steer: false, axle: "rear"   },
      { id: "R4", x:  1.32, y: 0.44, z: -1.02, steer: false, axle: "rear"   },
      { id: "L5", x: -1.32, y: 0.44, z: -1.98, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R5", x:  1.32, y: 0.44, z: -1.98, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'The most-produced tank in history — Soviet T-55A (1962)! Battle-weathered cast dome turret, 100mm D-10T2S gun, 2-axis stabilizer, dual working 7.62mm SGMT Coax + +55° AA 12.7mm DShK Roof MG [Shift], Luna IR & Night Vision [Z]!'
  },
  tm_m48_patton: {
    id: "tm_m48_patton", brand: "tonk_museum", name: "M48A3 Patton (1964)", category: "47.2T Cold War US Medium MBT (Tonk Museum)",
    suspensionType: "Heavy Torsion-Bar Suspension (12 Roadwheels & 5 Return Rollers)",
    price: 330000, isTracked: true, customRoadWheels: true, rearEngine: true, isTonkMuseum: true,
    nvdMode: "green_ir", hasFcs: false, hasSmoke: true, hasDualMg: true, gunName: "90mm M41", gunCaliberMm: 90, coaxCaliberMm: 7.62, roofMgCaliberMm: 12.7, roofMgName: "12.7mm M2HB", reloadSec: 6.4, ammoLabelAP: "M332 HVAP / AP", ammoLabelHE: "M71 HE",
    color: "#545e45", accentColor: "#262b21", massKg: 47200, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 6.88, bodyWidth: 3.63, bodyHeight: 3.10, cogOffsetY: 0.42, intakeHeight: 2.25,
    fuelCapacity: 1460, stockEngineId: "rr_meteor_v12",
    compatibleEngines: ["rr_meteor_v12", "cat_c13_711", "v84ms_v12"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.10, defaultGears: [7.00, 4.55, 3.05, 2.12, 1.48, 1.05],
    wheelRadius: 0.41, wheelWidth: 0.64, restLength: 0.56, maxTravel: 0.44,
    baseSpringK: 365000, baseDamperC: 42000, baseAntiRoll: 185000, maxSteerDeg: 35, brakeForce: 460000,
    bedOffset: { x: 0, y: 1.8, z: -2.2 },
    wheels: [
      { id: "L1", x: -1.44, y: 0.45, z:  2.45, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.44, y: 0.45, z:  2.45, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.44, y: 0.45, z:  1.47, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.44, y: 0.45, z:  1.47, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.44, y: 0.45, z:  0.49, steer: false, axle: "mid"    },
      { id: "R3", x:  1.44, y: 0.45, z:  0.49, steer: false, axle: "mid"    },
      { id: "L4", x: -1.44, y: 0.45, z: -0.49, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.44, y: 0.45, z: -0.49, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.44, y: 0.45, z: -1.47, steer: false, axle: "rear"   },
      { id: "R5", x:  1.44, y: 0.45, z: -1.47, steer: false, axle: "rear"   },
      { id: "L6", x: -1.44, y: 0.45, z: -2.45, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R6", x:  1.44, y: 0.45, z: -2.45, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'Classic American Cold War M48A3 Patton! Battle-weathered cast boat hull & turret, 90mm M41 gun w/ T-brake, dual working 7.62mm M73 Coax + articulated M1 Cupola .50-cal M2HB Roof MG [Shift], bustle basket & AN/VSS-1 IR [Z]!'
  },
  tm_m42_duster: {
    id: "tm_m42_duster", brand: "tonk_museum", name: 'M42 "Duster" Twin-40mm SPAAG', category: "22.6T Cold War US Open-Top Twin-40mm AA (Tonk Museum)",
    suspensionType: "Walker Bulldog Torsion-Bar Suspension (10 Roadwheels)",
    price: 118000, isTracked: true, customRoadWheels: true, rearEngine: true, isAaVehicle: true,
    color: "#4d563c", accentColor: "#262b1f", massKg: 22600, cargoSlots: 0, enclosedCargo: false,
    bodyLen: 6.35, bodyWidth: 3.22, bodyHeight: 2.84, cogOffsetY: 0.38, intakeHeight: 1.95,
    fuelCapacity: 530, stockEngineId: "gm_6046_diesel",
    compatibleEngines: ["gm_6046_diesel", "v2_34_diesel", "kamaz_740"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.45, defaultGears: [6.20, 4.10, 2.75, 1.92, 1.36, 0.98],
    wheelRadius: 0.39, wheelWidth: 0.54, restLength: 0.52, maxTravel: 0.42,
    baseSpringK: 180000, baseDamperC: 21500, baseAntiRoll: 96000, maxSteerDeg: 35, brakeForce: 215000,
    bedOffset: { x: 0, y: 1.5, z: -2.0 },
    wheels: [
      { id: "L1", x: -1.32, y: 0.42, z:  2.05, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.32, y: 0.42, z:  2.05, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.32, y: 0.42, z:  1.02, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "R2", x:  1.32, y: 0.42, z:  1.02, steer: true,  steerScale:  0.5, axle: "front2" },
      { id: "L3", x: -1.32, y: 0.42, z:  0.00, steer: false, axle: "mid"    },
      { id: "R3", x:  1.32, y: 0.42, z:  0.00, steer: false, axle: "mid"    },
      { id: "L4", x: -1.32, y: 0.42, z: -1.02, steer: false, axle: "rear"   },
      { id: "R4", x:  1.32, y: 0.42, z: -1.02, steer: false, axle: "rear"   },
      { id: "L5", x: -1.32, y: 0.42, z: -2.05, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R5", x:  1.32, y: 0.42, z: -2.05, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'Classic Vietnam-era M42 "Duster" Twin-40mm Bofors Self-Propelled Anti-Aircraft Gun! Heavy-hitting alternating 40mm flak shells (240 rds, +85° elevation) on a nimble M41 Bulldog chassis — manual optical sight (no radar or SAMs, keeping the hidden Shilka relic king of the skies!).'
  },
  tm_chieftain_mk10: {
    id: "tm_chieftain_mk10", brand: "tonk_museum", name: 'FV4201 Chieftain Mk 10 "Stillbrew"', category: "55T Cold War British Heavy MBT (Bovington Exhibit)",
    suspensionType: "Horstmann Heavy Bogie Suspension (12 Roadwheels)",
    price: 445000, isTracked: true, customRoadWheels: true, rearEngine: true, isTonkMuseum: true,
    nvdMode: "green_ir", hasFcs: true, hasSmoke: true, gunName: "120mm L11A5", gunCaliberMm: 120, coaxCaliberMm: 7.62, reloadSec: 7.8, ammoLabelAP: "L23 APFSDS", ammoLabelHE: "L31 HESH",
    color: "#363d30", accentColor: "#1d211a", massKg: 55000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 7.52, bodyWidth: 3.50, bodyHeight: 2.90, cogOffsetY: 0.38, intakeHeight: 2.35,
    fuelCapacity: 950, stockEngineId: "leyland_l60",
    compatibleEngines: ["leyland_l60", "perkins_cv12"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.10, defaultGears: [6.80, 4.50, 3.10, 2.18, 1.52, 1.10],
    wheelRadius: 0.41, wheelWidth: 0.64, restLength: 0.56, maxTravel: 0.46,
    baseSpringK: 420000, baseDamperC: 48000, baseAntiRoll: 210000, maxSteerDeg: 35, brakeForce: 530000,
    bedOffset: { x: 0, y: 1.8, z: -2.4 },
    wheels: [
      { id: "L1", x: -1.40, y: 0.46, z:  2.650, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.40, y: 0.46, z:  2.650, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.40, y: 0.46, z:  1.590, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.40, y: 0.46, z:  1.590, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.40, y: 0.46, z:  0.530, steer: false, axle: "mid"    },
      { id: "R3", x:  1.40, y: 0.46, z:  0.530, steer: false, axle: "mid"    },
      { id: "L4", x: -1.40, y: 0.46, z: -0.530, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.40, y: 0.46, z: -0.530, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.40, y: 0.46, z: -1.590, steer: false, axle: "rear"   },
      { id: "R5", x:  1.40, y: 0.46, z: -1.590, steer: false, axle: "rear"   },
      { id: "L6", x: -1.40, y: 0.46, z: -2.650, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R6", x:  1.40, y: 0.46, z: -2.650, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'Authentic Cold War FV4201 Chieftain Mk 10 "Stillbrew" from Bovington! 55T hull-down fortress with 750 HP Leyland L60, 120mm L11A5 rifled cannon (L23 APFSDS / L31 HESH), Stillbrew composite turret cheeks, -10° depression, 2-axis stabilizer, LF2 laser rangefinder & Green NVD [Z]!'
  },
  tm_leopard_1a5: {
    id: "tm_leopard_1a5", brand: "tonk_museum", name: "Leopard 1A5 (1987)", category: "42.4T Late Cold War German Shoot-and-Scoot MBT",
    suspensionType: "High-Speed Torsion-Bar Suspension (14 Roadwheels)",
    price: 490000, isTracked: true, customRoadWheels: true, rearEngine: true, isTonkMuseum: true,
    nvdMode: "thermal", hasFcs: true, hasSmoke: true, gunName: "105mm L7A3", gunCaliberMm: 105, coaxCaliberMm: 7.62, reloadSec: 6.2, ammoLabelAP: "DM33 APFSDS", ammoLabelHE: "DM512 HESH",
    color: "#434c3a", accentColor: "#262822", massKg: 42400, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 7.09, bodyWidth: 3.37, bodyHeight: 2.62, cogOffsetY: 0.36, intakeHeight: 2.25,
    fuelCapacity: 985, stockEngineId: "mtu_mb838",
    compatibleEngines: ["mtu_mb838", "perkins_cv12"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.05, defaultGears: [5.90, 3.85, 2.60, 1.82, 1.28, 0.90],
    wheelRadius: 0.40, wheelWidth: 0.58, restLength: 0.56, maxTravel: 0.48,
    baseSpringK: 335000, baseDamperC: 38000, baseAntiRoll: 170000, maxSteerDeg: 36, brakeForce: 450000,
    bedOffset: { x: 0, y: 1.7, z: -2.4 },
    wheels: [
      { id: "L1", x: -1.36, y: 0.45, z:  2.560, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.36, y: 0.45, z:  2.560, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.36, y: 0.45, z:  1.707, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.36, y: 0.45, z:  1.707, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.36, y: 0.45, z:  0.853, steer: false, axle: "mid"    },
      { id: "R3", x:  1.36, y: 0.45, z:  0.853, steer: false, axle: "mid"    },
      { id: "L4", x: -1.36, y: 0.45, z:  0.000, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.36, y: 0.45, z:  0.000, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.36, y: 0.45, z: -0.853, steer: false, axle: "mid3"   },
      { id: "R5", x:  1.36, y: 0.45, z: -0.853, steer: false, axle: "mid3"   },
      { id: "L6", x: -1.36, y: 0.45, z: -1.707, steer: false, axle: "rear"   },
      { id: "R6", x:  1.36, y: 0.45, z: -1.707, steer: false, axle: "rear"   },
      { id: "L7", x: -1.36, y: 0.45, z: -2.560, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R7", x:  1.36, y: 0.45, z: -2.560, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'Authentic 1987 Bundeswehr Leopard 1A5 from The Tank Museum! 42.4T speed demon powered by an 830 HP MTU V10 (65 km/h!), 105mm L7A3 rifled gun (DM33 APFSDS / HESH), 2-axis stabilizer, EMES-18 Digital FCS & Gen-1 Thermal Imaging [Z]!'
  },
  tm_challenger_2: {
    id: "tm_challenger_2", brand: "tonk_museum", name: "FV4034 Challenger 2 (1998)", category: "64T Modern British Dorchester-Armored MBT (Bovington Flagship)",
    suspensionType: "Hydrogas Hydropneumatic Suspension (12 Roadwheels)",
    price: 680000, isTracked: true, customRoadWheels: true, rearEngine: true, isTonkMuseum: true,
    nvdMode: "thermal", hasFcs: true, hasSmoke: true, gunName: "120mm L30A1", gunCaliberMm: 120, coaxCaliberMm: 7.62, reloadSec: 6.0, ammoLabelAP: "L27A1 APFSDS", ammoLabelHE: "L31A7 HESH",
    color: "#c2ab7f", accentColor: "#383428", massKg: 64000, cargoSlots: 0, enclosedCargo: true,
    bodyLen: 8.33, bodyWidth: 3.52, bodyHeight: 2.49, cogOffsetY: 0.36, intakeHeight: 2.30,
    fuelCapacity: 1592, stockEngineId: "perkins_cv12",
    compatibleEngines: ["perkins_cv12", "mtu_mb838"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.55, defaultGears: [6.40, 4.25, 2.90, 2.02, 1.42, 1.02],
    wheelRadius: 0.42, wheelWidth: 0.65, restLength: 0.58, maxTravel: 0.50,
    baseSpringK: 470000, baseDamperC: 54000, baseAntiRoll: 245000, maxSteerDeg: 35, brakeForce: 600000,
    bedOffset: { x: 0, y: 1.8, z: -2.7 },
    wheels: [
      { id: "L1", x: -1.42, y: 0.47, z:  2.920, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "R1", x:  1.42, y: 0.47, z:  2.920, steer: true,  steerScale:  1.0, axle: "front"  },
      { id: "L2", x: -1.42, y: 0.47, z:  1.752, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "R2", x:  1.42, y: 0.47, z:  1.752, steer: true,  steerScale:  0.6, axle: "front2" },
      { id: "L3", x: -1.42, y: 0.47, z:  0.584, steer: false, axle: "mid"    },
      { id: "R3", x:  1.42, y: 0.47, z:  0.584, steer: false, axle: "mid"    },
      { id: "L4", x: -1.42, y: 0.47, z: -0.584, steer: false, axle: "mid2"   },
      { id: "R4", x:  1.42, y: 0.47, z: -0.584, steer: false, axle: "mid2"   },
      { id: "L5", x: -1.42, y: 0.47, z: -1.752, steer: false, axle: "rear"   },
      { id: "R5", x:  1.42, y: 0.47, z: -1.752, steer: false, axle: "rear"   },
      { id: "L6", x: -1.42, y: 0.47, z: -2.920, steer: true,  steerScale: -0.6, axle: "rear2"  },
      { id: "R6", x:  1.42, y: 0.47, z: -2.920, steer: true,  steerScale: -0.6, axle: "rear2"  }
    ],
    desc: 'Bovington\'s modern flagship FV4034 Challenger 2! 64T Dorchester/Chobham composite fortress, 1,200 HP Perkins CV12 twin-turbo V12 (59 km/h), 120mm L30A1 rifled gun (L27A1 CHARM 3 APFSDS / L31A7 HESH), 2-axis stabilizer, TOGS II Thermal Imaging [Z], Digital FCS & Boiling Vessel!'
  },
  kamaz: {
    id: "kamaz", brand: "kamaz", name: "Kamstroy K-4310 6x6 Heavy Truck", category: "End-Game Soviet 6x6 Monster",
    suspensionType: "Heavy Front Leafs + Rear 6x6 Tandem Walking-Beam Bogie",
    price: 58000, color: "#3f5037", accentColor: "#1d211b", massKg: 7400, cargoSlots: 10, enclosedCargo: false, canCarryLogsInBed: true,
    bodyLen: 7.65, bodyWidth: 2.52, bodyHeight: 2.68, cogOffsetY: 0.52, intakeHeight: 1.92,
    fuelCapacity: 260, stockEngineId: "kamaz_740",
    compatibleEngines: ["kamaz_740", "toyota_1vd", "rover_ajv8", "toyota_2jz"],
    driveType: "6WD_FULL", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 6.53, defaultGears: [7.82, 4.03, 2.50, 1.53, 1.00, 0.81],
    wheelRadius: 0.62, wheelWidth: 0.42, restLength: 0.44, maxTravel: 0.36,
    baseSpringK: 138000, baseDamperC: 15500, baseAntiRoll: 32000, maxSteerDeg: 33, brakeForce: 72000,
    bedOffset: { x: 0, y: 1.38, z: -1.60 },
    wheels: [
      { id: "FL",  x: -1.22, y: 0.50, z:  2.35, steer: true,  axle: "front" },
      { id: "FR",  x:  1.22, y: 0.50, z:  2.35, steer: true,  axle: "front" },
      { id: "ML",  x: -1.22, y: 0.50, z: -1.15, steer: false, axle: "mid"   },
      { id: "MR",  x:  1.22, y: 0.50, z: -1.15, steer: false, axle: "mid"   },
      { id: "RL",  x: -1.22, y: 0.50, z: -2.55, steer: false, axle: "rear"  },
      { id: "RR",  x:  1.22, y: 0.50, z: -2.55, steer: false, axle: "rear"  }
    ],
    desc: "850 Nm 10.8L Twin-Turbo V8 diesel 6x6 titan. Unstoppable pulling power — WILL smash wooden bridges!"
  },
  komodo_std: {
    id: "komodo_std", brand: "pindad", name: "DT Trindad Biawak 4x4 (Standard APC)", category: "Tropikan 4x4 Tactical Armored Car",
    suspensionType: "Heavy-Duty 4x4 Independent Coil Tactical Suspension (440mm Clearance)",
    price: 48000, color: "#4e5c42", accentColor: "#21261e", massKg: 7300, cargoSlots: 4, enclosedCargo: true,
    bodyLen: 5.65, bodyWidth: 2.25, bodyHeight: 2.15, cogOffsetY: 0.28, intakeHeight: 1.75,
    fuelCapacity: 200, stockEngineId: "pindad_215_td",
    compatibleEngines: ["pindad_215_td", "toyota_1vd", "kamaz_740", "cat_c13_711"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.12, defaultGears: [5.40, 3.15, 1.98, 1.32, 1.00, 0.78],
    wheelRadius: 0.55, wheelWidth: 0.36, restLength: 0.58, maxTravel: 0.44,
    baseSpringK: 122000, baseDamperC: 13800, baseAntiRoll: 28000, maxSteerDeg: 35, brakeForce: 62000,
    bedOffset: { x: 0, y: 0.96, z: -1.30 },
    wheels: [
      { id: "FL", x: -0.95, y: 0.20, z:  1.80, steer: true,  axle: "front" },
      { id: "FR", x:  0.95, y: 0.20, z:  1.80, steer: true,  axle: "front" },
      { id: "RL", x: -0.95, y: 0.20, z: -1.80, steer: false, axle: "rear"  },
      { id: "RR", x:  0.95, y: 0.20, z: -1.80, steer: false, axle: "rear"  }
    ],
    desc: "DT Trindad Biawak 4x4 Standard APC (5.65m × 2.25m × 2.15m, 7.3t). High-clearance monocoque armored 4x4 built for brutal tropical mountain passes!"
  },
  komodo_recon: {
    id: "komodo_recon", brand: "pindad", name: "DT Trindad Biawak 4x4 (Reconnaissance)", category: "Tropikan 4x4 Thermal Recon Vehicle",
    suspensionType: "Heavy-Duty 4x4 Independent Coil Tactical Suspension (440mm Clearance)",
    price: 62000, color: "#43523a", accentColor: "#1b2019", massKg: 8000, cargoSlots: 3, enclosedCargo: true,
    bodyLen: 5.50, bodyWidth: 2.30, bodyHeight: 2.20, cogOffsetY: 0.30, intakeHeight: 1.82,
    fuelCapacity: 220, stockEngineId: "pindad_215_td",
    compatibleEngines: ["pindad_215_td", "toyota_1vd", "kamaz_740", "cat_c13_711"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 4.88, defaultGears: [5.20, 3.05, 1.92, 1.28, 1.00, 0.76],
    wheelRadius: 0.56, wheelWidth: 0.38, restLength: 0.60, maxTravel: 0.46,
    baseSpringK: 132000, baseDamperC: 14800, baseAntiRoll: 30000, maxSteerDeg: 36, brakeForce: 68000,
    bedOffset: { x: 0, y: 0.98, z: -1.28 },
    wheels: [
      { id: "FL", x: -1.00, y: 0.20, z:  1.78, steer: true,  axle: "front" },
      { id: "FR", x:  1.00, y: 0.20, z:  1.78, steer: true,  axle: "front" },
      { id: "RL", x: -1.00, y: 0.20, z: -1.78, steer: false, axle: "rear"  },
      { id: "RR", x:  1.00, y: 0.20, z: -1.78, steer: false, axle: "rear"  }
    ],
    desc: "DT Trindad Biawak 4x4 Recon (5.50m × 2.30m × 2.20m, 8.0t). Telescoping thermal/EO surveillance mast, VHF/HF comms & built-in FLIR Thermal / NVG [Z]!"
  },
  komodo_turret: {
    id: "komodo_turret", brand: "pindad", name: "DT Trindad Biawak 4x4 (30mm RWS Turret)", category: "Tropikan 4x4 Autocannon Combat Car",
    suspensionType: "Reinforced 4x4 Tactical Combat Suspension (440mm Clearance)",
    price: 94000, color: "#3d4a35", accentColor: "#1a1f18", massKg: 8200, cargoSlots: 2, enclosedCargo: true,
    bodyLen: 5.65, bodyWidth: 2.25, bodyHeight: 2.15, cogOffsetY: 0.34, intakeHeight: 1.80,
    fuelCapacity: 210, stockEngineId: "pindad_215_td",
    compatibleEngines: ["pindad_215_td", "toyota_1vd", "kamaz_740", "cat_c13_711"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 4.95, defaultGears: [5.30, 3.10, 1.95, 1.30, 1.00, 0.77],
    wheelRadius: 0.56, wheelWidth: 0.38, restLength: 0.58, maxTravel: 0.44,
    baseSpringK: 138000, baseDamperC: 15500, baseAntiRoll: 34000, maxSteerDeg: 35, brakeForce: 72000,
    bedOffset: { x: 0, y: 0.96, z: -1.35 },
    wheels: [
      { id: "FL", x: -1.00, y: 0.20, z:  1.80, steer: true,  axle: "front" },
      { id: "FR", x:  1.00, y: 0.20, z:  1.80, steer: true,  axle: "front" },
      { id: "RL", x: -1.00, y: 0.20, z: -1.80, steer: false, axle: "rear"  },
      { id: "RR", x:  1.00, y: 0.20, z: -1.80, steer: false, axle: "rear"  }
    ],
    desc: "DT Trindad Biawak 4x4 armed with a Trindad 30mm Remote Autocannon Turret (8.2t)! Right-click toggle scope, Left-click 30mm fire & FLIR [Z]!"
  },
  harimau: {
    id: "harimau", brand: "pindad", name: "DT Trindad Macan (105mm Medium Tank)", category: "Tropikan-Turkish 31.5t Medium Tank",
    suspensionType: "6-Roadwheel Torsion-Bar Tropical Tracked Suspension (STANAG Lvl 4)",
    price: 215000, color: "#4a593d", accentColor: "#232a1e", massKg: 31500, cargoSlots: 4, enclosedCargo: true,
    isTracked: true, isHarimau: true, rearEngine: true,
    bodyLen: 7.00, bodyWidth: 3.20, bodyHeight: 2.90, cogOffsetY: 0.24, intakeHeight: 2.05,
    fuelCapacity: 480, stockEngineId: "cat_c13_711",
    compatibleEngines: ["cat_c13_711", "v84ms_v12", "mdv16_diesel"],
    driveType: "TRACKED", defaultDriveMode: "TRK", hasFactoryRearLock: true, hasFactoryFrontLock: true,
    defaultFinalDrive: 5.40, defaultGears: [6.40, 3.85, 2.35, 1.52, 1.05, 0.78],
    wheelRadius: 0.44, wheelWidth: 0.56, restLength: 0.52, maxTravel: 0.36,
    baseSpringK: 420000, baseDamperC: 48000, baseAntiRoll: 96000, maxSteerDeg: 30, brakeForce: 290000,
    bedOffset: { x: 0, y: 1.63, z: -2.02 },
    wheels: [
      { id: "L1", x: -1.36, y: 0.14, z:  2.55, steer: false, axle: "front" },
      { id: "R1", x:  1.36, y: 0.14, z:  2.55, steer: false, axle: "front" },
      { id: "L2", x: -1.36, y: 0.14, z:  1.53, steer: false, axle: "mid"   },
      { id: "R2", x:  1.36, y: 0.14, z:  1.53, steer: false, axle: "mid"   },
      { id: "L3", x: -1.36, y: 0.14, z:  0.51, steer: false, axle: "mid"   },
      { id: "R3", x:  1.36, y: 0.14, z:  0.51, steer: false, axle: "mid"   },
      { id: "L4", x: -1.36, y: 0.14, z: -0.51, steer: false, axle: "mid"   },
      { id: "R4", x:  1.36, y: 0.14, z: -0.51, steer: false, axle: "mid"   },
      { id: "L5", x: -1.36, y: 0.14, z: -1.53, steer: false, axle: "mid"   },
      { id: "R5", x:  1.36, y: 0.14, z: -1.53, steer: false, axle: "mid"   },
      { id: "L6", x: -1.36, y: 0.14, z: -2.55, steer: false, axle: "rear"  },
      { id: "R6", x:  1.36, y: 0.14, z: -2.55, steer: false, axle: "rear"  }
    ],
    desc: "DT Trindad Macan Medium Tank (7.0m × 3.2m × 2.9m, 31.5t). 711 HP Trindad TD-125 diesel (70 km/h!), Trindad 105mm autoloader (5.0s reload!), 7.62mm MG, Smoke [G] & Hunter-Killer FLIR [Z]!"
  },
  toroferro_v10: {
    id: "toroferro_v10", brand: "lamborghini", name: "Toroferro Tempesta EVO V10", category: "Hyper-Performance Italian V10 Supercar",
    suspensionType: "Carbon Pushrod Double-Wishbone + Active Electro-Damper",
    price: 485000, color: "#4cd926", accentColor: "#14161a", massKg: 1422, cargoSlots: 1, enclosedCargo: true,
    rearEngine: true, agileSteer: true, wearMult: 2.35, repairCostMult: 3.6,
    bodyLen: 4.52, bodyWidth: 1.933, bodyHeight: 1.165, cogOffsetY: -0.32, intakeHeight: 0.92,
    fuelCapacity: 82, stockEngineId: "toro_v10",
    compatibleEngines: ["toro_v10", "toro_v12", "nissan_vr38", "porsche_f6_tt"],
    driveType: "AWD_FULL", defaultDriveMode: "AWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true, factoryFrontLsd: false,
    engineLayout: "mid", aeroDownforceCl: 0.65, aeroRearBias: 0.60,
    defaultFinalDrive: 3.85, defaultGears: [3.10, 2.22, 1.66, 1.28, 1.00, 0.80],
    wheelRadius: 0.340, wheelWidth: 0.275, restLength: 0.31, maxTravel: 0.14,
    baseSpringK: 54000, baseDamperC: 6000, baseAntiRoll: 26000, maxSteerDeg: 38, brakeForce: 31500, aeroDrag: 0.29,
    bedOffset: { x: 0, y: 0.20, z: 1.32 },
    wheels: [
      { id: "FL", x: -0.825, y: 0.16, z:  1.335, steer: true,  axle: "front" },
      { id: "FR", x:  0.825, y: 0.16, z:  1.335, steer: true,  axle: "front" },
      { id: "RL", x: -0.825, y: 0.16, z: -1.285, steer: false, axle: "rear" },
      { id: "RR", x:  0.825, y: 0.16, z: -1.285, steer: false, axle: "rear" }
    ],
    desc: "True 1:1 640 HP / 9,000 RPM 5.2L V10 Tempesta EVO! 4,520 × 1,933 × 1,165 mm, 2,620 mm wheelbase, Y-fin front aero bumper, double-Y LED DRLs, louvered V10 decklid, swan-neck track wing & high-mounted twin titanium cannons!"
  },
  toroferro_v12: {
    id: "toroferro_v12", brand: "lamborghini", name: "Toroferro Apocalisse V12 Veloce", category: "Apex Flagship Italian V12 Hypercar",
    suspensionType: "Titanium F1 Pushrod Inboard + ALA 2.0 Active Aero",
    price: 890000, color: "#a89268", accentColor: "#111317", massKg: 1525, cargoSlots: 1, enclosedCargo: true,
    rearEngine: true, agileSteer: true, wearMult: 2.85, repairCostMult: 4.8,
    bodyLen: 4.943, bodyWidth: 2.098, bodyHeight: 1.136, cogOffsetY: -0.34, intakeHeight: 0.90,
    fuelCapacity: 90, stockEngineId: "toro_v12",
    compatibleEngines: ["toro_v12", "toro_v10", "nissan_vr38"],
    driveType: "AWD_FULL", defaultDriveMode: "AWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true, factoryFrontLsd: false,
    engineLayout: "mid", aeroDownforceCl: 1.00, aeroRearBias: 0.62,
    defaultFinalDrive: 3.72, defaultGears: [3.00, 2.15, 1.60, 1.22, 0.96, 0.75],
    wheelRadius: 0.355, wheelWidth: 0.310, restLength: 0.31, maxTravel: 0.14,
    baseSpringK: 60000, baseDamperC: 6600, baseAntiRoll: 30000, maxSteerDeg: 38, brakeForce: 36000, aeroDrag: 0.27,
    bedOffset: { x: 0, y: 0.19, z: 1.40 },
    wheels: [
      { id: "FL", x: -0.885, y: 0.16, z:  1.385, steer: true,  axle: "front" },
      { id: "FR", x:  0.885, y: 0.16, z:  1.385, steer: true,  axle: "front" },
      { id: "RL", x: -0.885, y: 0.16, z: -1.315, steer: false, axle: "rear" },
      { id: "RR", x:  0.885, y: 0.16, z: -1.315, steer: false, axle: "rear" }
    ],
    desc: "True 1:1 770+ HP 6.5L NA V12 Apocalisse Veloce! Ultra-wide 4,943 × 2,098 × 1,136 mm stealth wedge, twin nose nostril vents, ALA 2.0 3-pillar carbon rear wing, colossal side air intakes, triple-Y LED taillights, high twin exhausts & 6-fin carbon diffuser!"
  },
  nsx_typer: {
    id: "nsx_typer", brand: "hokura", name: "1991 Hokura AXL-R Spec-R (HK-1)", category: "Dev-Exclusive 1991 Mid-Engine V-CAM Icon",
    suspensionType: "Forged Aluminum Double-Wishbone (Krasno Track-R Spec)",
    price: 0, secretUnlock: true, devOnly: true, color: "#cf1420", accentColor: "#14161a", massKg: 1230, cargoSlots: 1, enclosedCargo: true,
    rearEngine: true, agileSteer: true, staggeredRearGrip: 1.18,
    bodyLen: 4.42, bodyWidth: 1.81, bodyHeight: 1.17, cogOffsetY: -0.28, intakeHeight: 0.86,
    fuelCapacity: 70, stockEngineId: "hokura_c30a",
    compatibleEngines: ["hokura_c30a", "toyota_2jz", "porsche_f6_tt", "toro_v10"],
    driveType: "RWD", defaultDriveMode: "RWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true,
    engineLayout: "mid", aeroDownforceCl: 0.34, aeroRearBias: 0.60,
    defaultFinalDrive: 4.24, defaultGears: [3.07, 1.95, 1.40, 1.03, 0.77],
    wheelRadius: 0.31, wheelWidth: 0.24, restLength: 0.34, maxTravel: 0.22,
    baseSpringK: 42000, baseDamperC: 5200, baseAntiRoll: 19500, maxSteerDeg: 35, brakeForce: 30000, aeroDrag: 0.27,
    bedOffset: { x: 0, y: 0.22, z: -1.86 },
    wheels: [
      { id: "FL", x: -0.755, y: 0.19, z:  1.31, steer: true,  axle: "front", radiusScale: 0.98 },
      { id: "FR", x:  0.755, y: 0.19, z:  1.31, steer: true,  axle: "front", radiusScale: 0.98 },
      { id: "RL", x: -0.770, y: 0.19, z: -1.22, steer: false, axle: "rear",  radiusScale: 1.03 },
      { id: "RR", x:  0.770, y: 0.19, z: -1.22, steer: false, axle: "rear",  radiusScale: 1.03 }
    ],
    desc: "Dev-Exclusive 1991 Hokura AXL-R Spec-R (HK-1) in Formula Red! 4.42m × 1.81m × 1.17m aluminum monocoque (1,230 kg), screaming 8,400 RPM mid-rear 3.0L HK-30R DOHC V-CAM V6, motorized pop-up headlights, Championship White 5-spoke forged wheels, full-width smoked rear light bar & bespoke fighter-jet Spec-R cockpit!"
  },
  gr_gt: {
    id: "gr_gt", brand: "toyota", name: "2026 Oregga GG-T (4.0L TT V8 Hybrid)", category: "Flagship Front-Mid-Engine V8 Supercar",
    suspensionType: "Low-Mount Forged Double-Wishbone + Carbon-Ceramic Discs",
    price: 235000, color: "#565c66", accentColor: "#d91822", massKg: 1750, cargoSlots: 1, enclosedCargo: true,
    agileSteer: true,
    bodyLen: 4.82, bodyWidth: 2.00, bodyHeight: 1.195, cogOffsetY: -0.44, intakeHeight: 0.88,
    fuelCapacity: 80, stockEngineId: "toyota_g40e",
    compatibleEngines: ["toyota_g40e", "nissan_vr38", "toyota_2jz", "toro_v10", "toro_v12"],
    driveType: "RWD", defaultDriveMode: "RWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true,
    engineLayout: "front", aeroRearBias: 0.58,
    defaultFinalDrive: 3.42, defaultGears: [4.25, 2.72, 1.92, 1.46, 1.16, 0.94, 0.78, 0.65],
    wheelRadius: 0.35, wheelWidth: 0.29, restLength: 0.35, maxTravel: 0.25,
    baseSpringK: 62000, baseDamperC: 7800, baseAntiRoll: 36000, maxSteerDeg: 34, aeroDownforceCl: 1.15, brakeForce: 36500, aeroDrag: 0.28,
    bedOffset: { x: 0, y: 0.24, z: -1.68 },
    wheels: [
      { id: "FL", x: -0.845, y: 0.23, z:  1.475, steer: true,  axle: "front", radiusScale: 0.99 },
      { id: "FR", x:  0.845, y: 0.23, z:  1.475, steer: true,  axle: "front", radiusScale: 0.99 },
      { id: "RL", x: -0.855, y: 0.23, z: -1.250, steer: false, axle: "rear",  radiusScale: 1.01 },
      { id: "RR", x:  0.855, y: 0.23, z: -1.250, steer: false, axle: "rear",  radiusScale: 1.01 }
    ],
    desc: "Flagship 2026 Oregga GG-T! True 1:1 4,820 × 2,000 × 1,195 mm all-aluminum spaceframe with CFRP panels (1,750 kg), 650 PS / 850 Nm 4.0L Hot-Vee Twin-Turbo V8 Hybrid, 8-speed wet-clutch rear transaxle, 320+ km/h Hammerhead aero, massive fender extractor vents, boomerang full-width LED tail & quad exhausts!"
  },
  adder_vx: {
    id: "adder_vx", brand: "dagger", name: "2015 Dagger Adder VX-1 GTS (8.4L V10)", category: "Raw American Front-Mid V10 Supercar",
    suspensionType: "Forged Aluminum Double-Wishbone + Kurogane Coilover DampTronic",
    price: 118000, color: "#b8121c", accentColor: "#14161a", massKg: 1520, cargoSlots: 1, enclosedCargo: true,
    agileSteer: true,
    bodyLen: 4.462, bodyWidth: 1.940, bodyHeight: 1.247, cogOffsetY: -0.34, intakeHeight: 0.86,
    fuelCapacity: 61, stockEngineId: "dagger_v10_84",
    compatibleEngines: ["dagger_v10_84", "toro_v10", "toyota_g40e", "nissan_vr38", "toro_v12"],
    driveType: "RWD", defaultDriveMode: "RWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true,
    engineLayout: "front", aeroDownforceCl: 0.42, aeroRearBias: 0.56,
    defaultFinalDrive: 3.55, defaultGears: [2.66, 1.78, 1.30, 1.00, 0.74, 0.50],
    wheelRadius: 0.342, wheelWidth: 0.30, restLength: 0.34, maxTravel: 0.22,
    baseSpringK: 58000, baseDamperC: 7200, baseAntiRoll: 32000, maxSteerDeg: 38, brakeForce: 35500, aeroDrag: 0.34,
    bedOffset: { x: 0, y: 0.24, z: -1.56 },
    wheels: [
      { id: "FL", x: -0.805, y: 0.21, z:  1.305, steer: true,  axle: "front", radiusScale: 0.985 },
      { id: "FR", x:  0.805, y: 0.21, z:  1.305, steer: true,  axle: "front", radiusScale: 0.985 },
      { id: "RL", x: -0.818, y: 0.21, z: -1.204, steer: false, axle: "rear",  radiusScale: 1.015 },
      { id: "RR", x:  0.818, y: 0.21, z: -1.204, steer: false, axle: "rear",  radiusScale: 1.015 }
    ],
    desc: "True 1:1 2015 Dagger Adder VX-1 GTS! 4,462 × 1,940 × 1,247 mm, 2,509 mm wheelbase (1,520 kg), thunderous 645 HP / 814 Nm 8.4L NA pushrod V10, 6-speed RWD manual, double-bubble roof, snout NACA hood scoop, deep side gills, side-exit sill exhausts & integrated ducktail!"
  },
  stallion_gt: {
    id: "stallion_gt", brand: "valford", name: "2019 Valford Stallion GT (5.0L V8)", category: "American V8 Fastback Muscle Coupe",
    suspensionType: "Independent MacPherson Front + Integral-Link Rear (Sport-Tuned RWD)",
    price: 36500, color: "#1d4ed8", accentColor: "#11161f", massKg: 1680, cargoSlots: 1, enclosedCargo: true,
    bodyLen: 4.78, bodyWidth: 1.91, bodyHeight: 1.38, cogOffsetY: 0.04, intakeHeight: 0.85,
    fuelCapacity: 61, stockEngineId: "valford_50v8",
    compatibleEngines: ["valford_50v8", "valford_35tt", "bowline_62v8", "toyota_g40e", "dagger_v10_84"],
    driveType: "RWD", defaultDriveMode: "RWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true,
    handlingClass: "sport", engineLayout: "front", aeroDownforceCl: 0.24, aeroRearBias: 0.54,
    defaultFinalDrive: 3.73, defaultGears: [3.24, 2.10, 1.42, 1.00, 0.81, 0.62],
    wheelRadius: 0.345, wheelWidth: 0.265, restLength: 0.35, maxTravel: 0.24,
    baseSpringK: 52000, baseDamperC: 6500, baseAntiRoll: 24500, maxSteerDeg: 40, agileSteer: true, brakeForce: 33000, aeroCd: 0.33,
    bedOffset: { x: 0, y: 0.36, z: -1.72 },
    wheels: [
      { id: "FL", x: -0.81, y: 0.22, z:  1.425, steer: true,  axle: "front" },
      { id: "FR", x:  0.81, y: 0.22, z:  1.425, steer: true,  axle: "front" },
      { id: "RL", x: -0.82, y: 0.22, z: -1.295, steer: false, axle: "rear"  },
      { id: "RR", x:  0.82, y: 0.22, z: -1.295, steer: false, axle: "rear"  }
    ],
    desc: "2019 Valford Stallion GT! High-revving 5.0L DOHC Coyote-50 V8 (460 HP / 569 Nm, 7,400 RPM), 6-speed RWD manual with Torsen LSD, fastback coupe profile & iconic triple-bar taillights."
  },
  valford_v150: {
    id: "valford_v150", brand: "valford", name: "2019 Valford V-150 4x4 Crew Cab", category: "Full-Size American 4x4 V8 Pickup",
    suspensionType: "Double-Wishbone Coil IFS + Heavy-Duty Solid Leaf Rear Axle",
    price: 32000, color: "#b91c1c", accentColor: "#1e242e", massKg: 2240, cargoSlots: 4, enclosedCargo: false,
    bodyLen: 5.88, bodyWidth: 2.04, bodyHeight: 1.94, cogOffsetY: 0.28, intakeHeight: 1.24,
    fuelCapacity: 115, stockEngineId: "valford_50v8",
    compatibleEngines: ["valford_50v8", "valford_35tt", "bowline_62v8", "toyota_1vd", "detroit_65v8"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true,
    defaultFinalDrive: 3.73, defaultGears: [4.17, 2.34, 1.52, 1.14, 0.87, 0.69],
    wheelRadius: 0.425, wheelWidth: 0.295, restLength: 0.50, maxTravel: 0.38,
    baseSpringK: 56000, baseDamperC: 6800, baseAntiRoll: 15500, maxSteerDeg: 42, brakeForce: 32000, aeroCd: 0.56,
    bedOffset: { x: 0, y: 0.72, z: -1.88 },
    wheels: [
      { id: "FL", x: -0.88, y: 0.26, z:  1.940, steer: true,  axle: "front" },
      { id: "FR", x:  0.88, y: 0.26, z:  1.940, steer: true,  axle: "front" },
      { id: "RL", x: -0.88, y: 0.26, z: -1.743, steer: false, axle: "rear"  },
      { id: "RR", x:  0.88, y: 0.26, z: -1.743, steer: false, axle: "rear"  }
    ],
    desc: "2019 Valford V-150 4x4 Crew Cab! Aluminum-alloy body half-ton workhorse with 5.0L V8 punch, 4-slot open pickup bed, C-clamp front fascia & rear diff-lock."
  },
  valford_tauron: {
    id: "valford_tauron", brand: "valford", name: "2018 Valford Tauron SHO AWD", category: "Full-Size Twin-Turbo AWD Sleeper Sedan",
    suspensionType: "Independent Sport Strut Front + Multi-Link Rear (AWD)",
    price: 27500, color: "#334155", accentColor: "#141922", massKg: 1960, cargoSlots: 2, enclosedCargo: true,
    bodyLen: 5.15, bodyWidth: 1.93, bodyHeight: 1.54, cogOffsetY: 0.18, intakeHeight: 0.88,
    fuelCapacity: 72, stockEngineId: "valford_35tt",
    compatibleEngines: ["valford_35tt", "valford_50v8", "bowline_20t", "toyota_2jz"],
    driveType: "AWD_FULL", defaultDriveMode: "AWD", hasFactoryRearLock: false, hasFactoryFrontLock: false, factoryRearLsd: true,
    defaultFinalDrive: 3.16, defaultGears: [4.48, 2.87, 1.84, 1.41, 1.00, 0.74],
    wheelRadius: 0.355, wheelWidth: 0.255, restLength: 0.38, maxTravel: 0.26,
    baseSpringK: 48000, baseDamperC: 6200, baseAntiRoll: 20500, maxSteerDeg: 40, agileSteer: true, brakeForce: 31000, aeroCd: 0.32,
    bedOffset: { x: 0, y: 0.38, z: -1.85 },
    wheels: [
      { id: "FL", x: -0.82, y: 0.22, z:  1.514, steer: true,  axle: "front" },
      { id: "FR", x:  0.82, y: 0.22, z:  1.514, steer: true,  axle: "front" },
      { id: "RL", x: -0.82, y: 0.22, z: -1.354, steer: false, axle: "rear"  },
      { id: "RR", x:  0.82, y: 0.22, z: -1.354, steer: false, axle: "rear"  }
    ],
    desc: "2018 Valford Tauron SHO AWD! Full-size highway cruiser packing a 365 HP 3.5L EcoStorm Twin-Turbo V6 and all-weather AWD grip."
  },
  corsair_ss: {
    id: "corsair_ss", brand: "bowline", name: "2019 Bowline Corsair SS (6.2L V8)", category: "American Small-Block V8 Muscle Coupe",
    suspensionType: "Alpha-Chassis Dual-Pivot Strut Front + 5-Link Independent Rear",
    price: 37000, color: "#eab308", accentColor: "#11151c", massKg: 1670, cargoSlots: 1, enclosedCargo: true,
    bodyLen: 4.78, bodyWidth: 1.90, bodyHeight: 1.35, cogOffsetY: 0.03, intakeHeight: 0.84,
    fuelCapacity: 72, stockEngineId: "bowline_62v8",
    compatibleEngines: ["bowline_62v8", "valford_50v8", "bowline_20t", "toyota_g40e", "dagger_v10_84"],
    driveType: "RWD", defaultDriveMode: "RWD", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true,
    handlingClass: "sport", engineLayout: "front", aeroDownforceCl: 0.26, aeroRearBias: 0.55,
    defaultFinalDrive: 3.73, defaultGears: [2.66, 1.78, 1.30, 1.00, 0.74, 0.50],
    wheelRadius: 0.345, wheelWidth: 0.275, restLength: 0.34, maxTravel: 0.23,
    baseSpringK: 54000, baseDamperC: 6700, baseAntiRoll: 26000, maxSteerDeg: 40, agileSteer: true, brakeForce: 33500, aeroCd: 0.33,
    bedOffset: { x: 0, y: 0.34, z: -1.70 },
    wheels: [
      { id: "FL", x: -0.81, y: 0.22, z:  1.486, steer: true,  axle: "front" },
      { id: "FR", x:  0.81, y: 0.22, z:  1.486, steer: true,  axle: "front" },
      { id: "RL", x: -0.82, y: 0.22, z: -1.366, steer: false, axle: "rear"  },
      { id: "RR", x:  0.82, y: 0.22, z: -1.366, steer: false, axle: "rear"  }
    ],
    desc: "2019 Bowline Corsair SS! Low-slung 6th-gen rival to the Stallion GT — thunderous 6.2L LT-62 pushrod V8 (455 HP / 617 Nm), razor-sharp chassis & menacing mail-slot nose."
  },
  bowline_silvano1500: {
    id: "bowline_silvano1500", brand: "bowline", name: "2019 Bowline Silvano 1500 4x4", category: "Full-Size American 4x4 Small-Block Pickup",
    suspensionType: "Short/Long-Arm Coil IFS + Heavy-Duty Solid Leaf Rear Axle",
    price: 32500, color: "#1e3a5f", accentColor: "#141922", massKg: 2260, cargoSlots: 4, enclosedCargo: false,
    bodyLen: 5.89, bodyWidth: 2.06, bodyHeight: 1.92, cogOffsetY: 0.28, intakeHeight: 1.24,
    fuelCapacity: 112, stockEngineId: "bowline_62v8",
    compatibleEngines: ["bowline_62v8", "valford_50v8", "valford_35tt", "detroit_65v8", "toyota_1vd"],
    driveType: "4WD_PART", defaultDriveMode: "4H", hasFactoryRearLock: true, hasFactoryFrontLock: false, factoryRearLsd: true,
    defaultFinalDrive: 3.42, defaultGears: [4.03, 2.36, 1.53, 1.15, 0.85, 0.67],
    wheelRadius: 0.425, wheelWidth: 0.295, restLength: 0.50, maxTravel: 0.38,
    baseSpringK: 57000, baseDamperC: 6900, baseAntiRoll: 15800, maxSteerDeg: 42, brakeForce: 32200, aeroCd: 0.57,
    bedOffset: { x: 0, y: 0.72, z: -1.88 },
    wheels: [
      { id: "FL", x: -0.89, y: 0.26, z:  1.920, steer: true,  axle: "front" },
      { id: "FR", x:  0.89, y: 0.26, z:  1.920, steer: true,  axle: "front" },
      { id: "RL", x: -0.89, y: 0.26, z: -1.725, steer: false, axle: "rear"  },
      { id: "RR", x:  0.89, y: 0.26, z: -1.725, steer: false, axle: "rear"  }
    ],
    desc: "2019 Bowline Silvano 1500 4x4! Wide-shouldered American iron pickup powered by a torquey 6.2L small-block V8, 4-slot open steel bed & bold split-bar chrome grille."
  },
  bowline_malibay: {
    id: "bowline_malibay", brand: "bowline", name: "2018 Bowline Malibay 2.0T Premier", category: "Mid-Size Turbocharged Sport Sedan",
    suspensionType: "MacPherson Strut Front + 4-Link Independent Rear",
    price: 24000, color: "#991b1b", accentColor: "#141922", massKg: 1540, cargoSlots: 2, enclosedCargo: true,
    bodyLen: 4.92, bodyWidth: 1.86, bodyHeight: 1.46, cogOffsetY: 0.16, intakeHeight: 0.84,
    fuelCapacity: 60, stockEngineId: "bowline_20t",
    compatibleEngines: ["bowline_20t", "valford_35tt", "bowline_62v8", "mitsu_4g63t"],
    driveType: "FWD", defaultDriveMode: "FWD", hasFactoryRearLock: false, hasFactoryFrontLock: false, factoryRearLsd: false,
    defaultFinalDrive: 3.17, defaultGears: [4.48, 2.58, 1.70, 1.24, 1.00, 0.75],
    wheelRadius: 0.340, wheelWidth: 0.235, restLength: 0.36, maxTravel: 0.25,
    baseSpringK: 44000, baseDamperC: 5800, baseAntiRoll: 19500, maxSteerDeg: 42, agileSteer: true, brakeForce: 29500, aeroCd: 0.29,
    bedOffset: { x: 0, y: 0.36, z: -1.75 },
    wheels: [
      { id: "FL", x: -0.78, y: 0.21, z:  1.429, steer: true,  axle: "front" },
      { id: "FR", x:  0.78, y: 0.21, z:  1.429, steer: true,  axle: "front" },
      { id: "RL", x: -0.78, y: 0.21, z: -1.309, steer: false, axle: "rear"  },
      { id: "RR", x:  0.78, y: 0.21, z: -1.309, steer: false, axle: "rear"  }
    ],
    desc: "2018 Bowline Malibay 2.0T Premier! Sleek, lightweight mid-size American sedan with a punchy 250 HP 2.0L turbo four and crisp highway handling."
  }
};

KK.getAvailableDriveModes = function(spec) {
  if (!spec) return ["4H"];
  if (spec.isTracked || spec.driveType === "TRACKED") return ["TRK"];
  switch (spec.driveType) {
    case "RWD":      return ["RWD"];
    case "FWD":      return ["FWD"];
    case "AWD_FULL": return ["AWD"];
    case "4WD_FULL":
    case "6WD_FULL":
    case "6WD_LOCK":
    case "8WD_FULL": return ["4H", "4L"];
    case "4WD_PART":
    default:         return ["2H", "4H", "4L"];
  }
};

KK.canLockAxle = function(spec, axle) {
  if (!spec || spec.isTracked || spec.driveType === "TRACKED") return false;
  if (axle === "front") return spec.driveType !== "RWD";
  if (axle === "rear")  return spec.driveType !== "FWD";
  return false;
};

KK.UPGRADES = {
  turboKit:      { id: "turboKit",      name: "Single Variable-Geometry Turbo",       price: 3800, desc: "Unlocks Boost PSI slider up to 24 PSI + crisp turbo spool." },
  twinTurboKit:  { id: "twinTurboKit",  name: "Sequential Twin-Turbo (TT) Kit",       price: 7200, desc: "Unlocks 30 PSI Boost + smooth turbine rush & legendary 7-chop STUTUTUTU BOV flutter!" },
  snorkel:       { id: "snorkel",       name: "Safari Roof Snorkel",                  price: 1800, desc: "Raises air intake by +1.15m. Prevents river hydrolock engine death!" },
  diffLocks:     { id: "diffLocks",     name: "Air-Actuated Front & Rear Diff Locks", price: 3400, desc: "Unlocks manual Front & Rear Differential Locks ([2] Front / [3] Rear)." },
  mudTires:      { id: "mudTires",      name: '37" Mud-Terrain Crawler Tires',        price: 2900, desc: "+45% mud/snow/rock traction and +6cm ground clearance." },
  hdSuspension:  { id: "hdSuspension",  name: "Extended Lift Kit Brackets",           price: 3200, desc: "Unlocks maximum Ride Height Lift Kit up to +28 cm!" },
  ledLightbar:   { id: "ledLightbar",   name: "50-Inch Roof LED Lightbar",            price: 1400, desc: "Blinds the Forest Yeti & lights pitch-black taiga nights ([K])!" },
  hdWinch:       { id: "hdWinch",       name: "12-Ton Hydraulic Steel Winch",         price: 2200, desc: "120m cable reach and 2.5x pulling force for dragging buddies up cliffs!" },
  bullbar:       { id: "bullbar",       name: "Steel Kangaroo Bullbar + Rollcage",    price: 2100, desc: "Reduces tree, boulder, deer & Yeti impact damage by 65%!" },
  driftAngleKit: { id: "driftAngleKit", name: "62° Drift Steering Angle Kit",         price: 2800, desc: "Extended drift knuckles! Unlocks deep 62° counter-steer lock & snappy drift transitions." },

  // CLASSIFIED T-72B TANK UPGRADES (Deep-Water Wading & Cryptid-Targeted Countermeasures!)
  t72Snorkel:       { id: "t72Snorkel",       t72Only: true, name: "OPVT Deep-Wading Tank Snorkel Tube",           price: 8500,  desc: "Mounts a 4.5m vertical Soviet turret wading tube! Drive completely submerged across deep riverbeds & oceans without hydrolocking!" },
  t72EmpShield:     { id: "t72EmpShield",     t72Only: true, name: "Shtora-1 IR Dazzlers & Faraday EMP Cage",      price: 16500, desc: "Glowing red Shtora-1 eyes + Faraday braids! Cuts Tetsujira Atomic EMP & Klaxon Stalker Sonic gauge scramble by 82% and internal wear by 80%!" },
  t72AcousticJammer:{ id: "t72AcousticJammer",t72Only: true, name: "LRAD Ultrasonic Siren-Disruptor Array",        price: 14000, desc: "Turret-mounted anti-Klaxon Stalker dish! Halves Klaxon Stalker's sprint speed within 260m, cuts sonic jitter by 70% & doubles stagger power!" },
  t72Kontakt5:      { id: "t72Kontakt5",      t72Only: true, name: "Kontakt-5 Heavy Wedge ERA + Spall Liner",      price: 22000, desc: "Bolts heavy Kontakt-5 wedge armor onto hull & turret! Cuts launch fling & internal damage from Tetsujira, T-Rex, Sandwyrm & Klaxon Stalker by 65%!" },
  t72SeismicFcs:    { id: "t72SeismicFcs",    t72Only: true, name: "1A45 Fire-Control + 3BK-THERM Thermobaric",    price: 26000, desc: "Speeds AZ-184 Autoloader (6.5s -> 4.8s), +45% turret slew & unlocks 3rd 125mm shell [R]: 3BK-THERM Thermobaric (12.5s Tetsujira stagger, 65s monster panic!)" },
  sturmKit:         { id: "sturmKit",         pzkpfwOnly: true, name: "STURM Breakthrough Kit (Dozer Blade + NERA)", price: 0, desc: "Mounts heavy hydraulic front dozer blade & additional STURM NERA/ERA armor modules onto the Schreckensfürst!" }
};

KK.CARGO_TYPES = {
  standard:     { id: "standard",     name: "Industrial Supply Crates",               color: "#a8763e", massPerUnitKg: 260, fragility: 0.35, payMult: 1.0 },
  fuel_drums:   { id: "fuel_drums",   name: "Heavy Diesel Drums",                     color: "#b03227", massPerUnitKg: 420, fragility: 0.55, payMult: 1.35 },
  fragile:      { id: "fragile",      name: "Seismograph & Glass Lab Cargo",          color: "#3a89c9", massPerUnitKg: 190, fragility: 1.65, payMult: 1.85 },
  medical:      { id: "medical",      name: "Timed Emergency Medical Run",            color: "#e6ecf0", massPerUnitKg: 160, fragility: 0.95, payMult: 2.05, timed: true },
  generator:    { id: "generator",    name: "Heavy Industrial Generator",             color: "#d4a017", massPerUnitKg: 680, fragility: 0.45, payMult: 2.25 },
  logs:         { id: "logs",         name: "Giant Timber Logs (Trailer/Kamstroy)",      color: "#6e4726", massPerUnitKg: 540, fragility: 0.30, payMult: 2.15, requiresTrailerOrHeavy: true },
  beer:         { id: "beer",         name: "Craft Pub Beer Kegs (For Captain Slow)",    color: "#d49b24", massPerUnitKg: 210, fragility: 0.65, payMult: 1.65 },
  spices_rice:  { id: "spices_rice",  name: "Tropikan Sawah Rice & Archipelago Spices", color: "#4ade80", massPerUnitKg: 240, fragility: 0.55, payMult: 1.95 },
  contraband:   { id: "contraband",   name: "Syndicate Black-Market Arctic Alloys",   color: "#a3e635", massPerUnitKg: 460, fragility: 0.70, payMult: 2.65 },
  einheit_core: { id: "einheit_core", name: "Project EINHEIT Hydraulic Core Module",  color: "#00e5ff", massPerUnitKg: 720, fragility: 1.15, payMult: 2.85 }
};

// ============================================================================
// v18.5 CHARACTER SYSTEM — 10 FACIAL EXPRESSIONS (5 MALE, 5 FEMALE) & DEFAULTS
// ============================================================================

KK.TRAILERS = {
  log_trailer: {
    id: "log_trailer",
    name: "Krasny-Log Twin-Axle Timber Trailer",
    price: 4200,
    emptyMassKg: 1050,
    cargoSlots: 4,
    canCarryLogs: true,
    length: 5.4,
    width: 2.15,
    hitchDist: 3.15,   // Distance from hitch ball to trailer axle center
    wheelRadius: 0.41,
    color: "#c47d1e",
    desc: "Heavy steel bunk trailer with twin axles and red stanchions. Lets ANY car (even a WRX or J-40!) haul giant Timber Logs!"
  },
  flatbed_trailer: {
    id: "flatbed_trailer",
    name: "Boreal Heavy Tandem Flatbed Trailer",
    price: 5800,
    emptyMassKg: 1380,
    cargoSlots: 6,
    canCarryLogs: true,
    length: 6.1,
    width: 2.25,
    hitchDist: 3.45,
    wheelRadius: 0.43,
    color: "#3f5366",
    desc: "Massive 6-slot tandem flatbed trailer for huge multi-ton generator, fuel drum, and timber log runs."
  },
  support_trailer: {
    id: "support_trailer",
    name: "Boreal Dakar Fuel & Repair Support Trailer",
    price: 6400,
    emptyMassKg: 1480,
    cargoSlots: 0,
    canCarryLogs: false,
    isSupportTrailer: true,
    length: 5.5,
    width: 2.18,
    hitchDist: 3.15,
    wheelRadius: 0.42,
    color: "#c92a2a",
    desc: "Mobile 2,000L Diesel Cistern + Field Mechanic Workshop + Spare Tire Rack! Pull up & press [F] to refuel to 100%, replace blown tires, restock spares/flares & repair to 90% anywhere (works for LAN friends too!)."
  },
  car_carrier: {
    id: "car_carrier",
    name: "Boreal Hydraulic Car-Carrier Recovery Trailer",
    price: 6800,
    emptyMassKg: 1550,
    cargoSlots: 0,
    canCarryLogs: false,
    isCarCarrier: true,
    length: 6.4,
    width: 2.48,
    hitchDist: 3.65,
    wheelRadius: 0.41,
    color: "#e09f1f",
    desc: "Heavy flatbed vehicle hauler with steel wheel ramps & tie-down chains! Pull near any LAN friend's broken car (or load one of your own fleet rigs!) and press [5] to load & tow it safely to a garage!"
  }
};

KK.ensurePartsInitialized = function(vState) {
  if (!vState.parts || typeof vState.parts !== "object") vState.parts = {};
  const defaultBrand = (vState.vehicleId === "uaz452") ? "krasnyscrap"
    : ((vState.vehicleId === "wrx" || vState.vehicleId === "evo" || vState.vehicleId === "gtr_r35" || vState.vehicleId === "gr_gt" || vState.vehicleId === "adder_vx") ? "kurogane"
      : ((vState.vehicleId === "rangerover" || vState.vehicleId === "humvee" || vState.vehicleId === "btr80" || vState.vehicleId === "maz537" || vState.vehicleId === "patrol_y61" || vState.vehicleId === "mega_cruiser" || vState.vehicleId === "lambo_tractor" || vState.vehicleId === "jeep_wrangler" || vState.vehicleId === "t72" || vState.vehicleId === "bm21" || vState.vehicleId === "shilka" || vState.vehicleId === "pzkpfw_140a4") ? "boreal" : "volgaworks"));
  for (const pid of Object.keys(KK.PARTS_CATALOG)) {
    if (!vState.parts[pid]) vState.parts[pid] = { brand: defaultBrand, hp: 100 };
    else {
      if (!KK.BRANDS[vState.parts[pid].brand]) vState.parts[pid].brand = "volgaworks";
      if (typeof vState.parts[pid].hp !== "number") vState.parts[pid].hp = 100;
    }
  }
  if (typeof vState.dirtLevel !== "number") vState.dirtLevel = 0;
  if (vState.upgrades && typeof vState.upgrades.twinTurboKit === "undefined") {
    const eng = KK.ENGINES[vState.engineId];
    vState.upgrades.twinTurboKit = !!(eng && eng.isTwinTurbo);
  }
  const spec = KK.VEHICLES[vState.vehicleId] || KK.VEHICLES.uaz452;
  const wCount = spec.wheels.length;
  if (!Array.isArray(vState.tiresHP) || vState.tiresHP.length !== wCount) {
    vState.tiresHP = new Array(wCount).fill(100);
  }
  if (!Array.isArray(vState.blownTires) || vState.blownTires.length !== wCount) {
    vState.blownTires = new Array(wCount).fill(false);
  }
  if (typeof vState.spareTires !== "number") {
    vState.spareTires = (wCount >= 6) ? 3 : 2;
  }
  if (!vState.health) vState.health = { mudClog: 0, tieRodBias: 0, tires: 100, body: 100, headlightL: 100, headlightR: 100 };
  if (typeof vState.health.headlightL !== "number") vState.health.headlightL = 100;
  if (typeof vState.health.headlightR !== "number") vState.health.headlightR = 100;
  if (!vState.tireCompound || !KK.TIRE_COMPOUNDS[vState.tireCompound]) {
    vState.tireCompound = (vState.upgrades && vState.upgrades.mudTires) ? "mud_terrain"
      : ((vState.vehicleId === "gtr_r35" || vState.vehicleId === "gr_gt" || vState.vehicleId === "adder_vx" || vState.vehicleId === "porsche_dakar" || vState.vehicleId === "wrx" || vState.vehicleId === "evo" || vState.vehicleId === "nsx_typer" || vState.vehicleId === "toroferro_v10" || vState.vehicleId === "toroferro_v12" || vState.vehicleId === "stallion_gt" || vState.vehicleId === "corsair_ss") ? "street_sport" : "all_terrain");
  }
  if (!vState.tireBrand || !KK.TIRE_BRANDS[vState.tireBrand]) {
    vState.tireBrand = (vState.vehicleId === "gtr_r35" || vState.vehicleId === "gr_gt" || vState.vehicleId === "adder_vx" || vState.vehicleId === "porsche_dakar" || vState.vehicleId === "wrx" || vState.vehicleId === "evo" || vState.vehicleId === "nsx_typer" || vState.vehicleId === "toroferro_v10" || vState.vehicleId === "toroferro_v12" || vState.vehicleId === "stallion_gt" || vState.vehicleId === "corsair_ss") ? "kurogane"
      : ((vState.vehicleId === "btr80" || vState.vehicleId === "humvee" || vState.vehicleId === "mega_cruiser") ? "boreal" : "volgaworks");
  }
  if (vState.upgrades && typeof vState.upgrades.btrTurret === "undefined") vState.upgrades.btrTurret = false;
  if (typeof vState.btrAmmo !== "number") vState.btrAmmo = (vState.upgrades && vState.upgrades.btrTurret) ? 120 : 0;
  const _spInit = KK.VEHICLES[vState.vehicleId];
  const _isTmInit = !!(_spInit && _spInit.isTonkMuseum);
  if (typeof vState.t72HeAmmo !== "number") vState.t72HeAmmo = (vState.vehicleId === "t72") ? 18 : (_isTmInit ? 25 : 0);
  if (typeof vState.t72ApAmmo !== "number") vState.t72ApAmmo = (vState.vehicleId === "t72") ? 14 : (_isTmInit ? 35 : 0);
  if (typeof vState.t72CoaxAmmo !== "number") vState.t72CoaxAmmo = (vState.vehicleId === "t72") ? 300 : (_isTmInit ? 600 : 0);
  if (typeof vState.t72SmokeCharges !== "number") vState.t72SmokeCharges = (vState.vehicleId === "t72") ? 4 : (_isTmInit ? 6 : 0);
  if (!vState.t72ShellType) vState.t72ShellType = _isTmInit ? "ap" : "he";
  if (_isTmInit && vState.t72HeAmmo === 0 && vState.t72ApAmmo === 0 && vState.t72CoaxAmmo === 0 && !vState._tmAmmoInited) {
    vState.t72ApAmmo = 35; vState.t72HeAmmo = 25; vState.t72CoaxAmmo = 600;
    vState.t72SmokeCharges = 6;
    vState.t72ShellType = "ap";
    vState._tmAmmoInited = true;
  }
  if (typeof vState.t72ThermAmmo !== "number") vState.t72ThermAmmo = (vState.vehicleId === "t72" && vState.upgrades && vState.upgrades.t72SeismicFcs) ? 10 : 0;
  if (typeof vState.bm21Rockets !== "number") vState.bm21Rockets = (vState.vehicleId === "bm21") ? 40 : (vState.vehicleId === "tos1a" ? 24 : 0);
  if (typeof vState.spgShells !== "number") vState.spgShells = (vState.vehicleId === "spg_koalitsiya") ? 32 : 0;
  if (!vState.bm21FireMode) vState.bm21FireMode = "single"; // single | salvo
  const _aaCapInit = KK.getVehicleCapabilities ? KK.getVehicleCapabilities(vState.vehicleId) : null;
  if (typeof vState.shilkaAmmo !== "number") vState.shilkaAmmo = (_aaCapInit && _aaCapInit.hasAaCannon) ? (_aaCapInit.aaCannonAmmoMax || 800) : ((vState.vehicleId === "shilka") ? 800 : 0);
  if (typeof vState.shilkaSamAmmo !== "number") vState.shilkaSamAmmo = (_aaCapInit && _aaCapInit.hasSamLauncher) ? (_aaCapInit.samAmmoMax || 4) : ((vState.vehicleId === "shilka") ? 4 : 0);
  const isEisen = (vState.vehicleId === "pzkpfw_140_2");
  const isRatte = (vState.vehicleId === "p1000_ratte");
  const isMaus = (vState.vehicleId === "pzkpfw_maus_m");
  const isTigerM = (vState.vehicleId === "pzkpfw_tiger_m" || vState.vehicleId === "pzkpfw_kingtiger_m");
  const isP140Fam = (vState.vehicleId === "pzkpfw_140a4" || isEisen || isMaus || isTigerM || isRatte);
  if (typeof vState.p140ApAmmo !== "number") vState.p140ApAmmo = isRatte ? 64 : ((isEisen || isMaus) ? 28 : (isP140Fam ? 14 : 0));
  if (typeof vState.p140HeshAmmo !== "number") vState.p140HeshAmmo = isRatte ? 48 : ((isEisen || isMaus) ? 20 : (isP140Fam ? 10 : 0));
  if (typeof vState.p140ThermAmmo !== "number") vState.p140ThermAmmo = isRatte ? 32 : ((isEisen || isMaus) ? 16 : (isP140Fam ? 8 : 0));
  if (typeof vState.p140RlgAmmo !== "number") vState.p140RlgAmmo = isRatte ? 32 : (isEisen ? 16 : (isP140Fam ? 8 : 0));
  if (typeof vState.p140SiegeRockets !== "number") vState.p140SiegeRockets = isRatte ? 40 : (isEisen ? 18 : 0);
  if (typeof vState.p140AutoAmmo !== "number") vState.p140AutoAmmo = isRatte ? 1200 : (isEisen ? 600 : (isMaus ? 450 : (isP140Fam ? 240 : 0)));
  if (!vState.p140ShellType) vState.p140ShellType = "ap140";
  if (isP140Fam && vState.upgrades) {
    vState.upgrades.ledLightbar = true;
    vState.upgrades.hdWinch = true;
    if (vState.vehicleId === "pzkpfw_140a4" && typeof vState.upgrades.sturmKit === "undefined") vState.upgrades.sturmKit = false;
    if (isEisen && typeof vState.upgrades.eisenOverdrive === "undefined") vState.upgrades.eisenOverdrive = false;
    if (isMaus && typeof vState.upgrades.mausModernArmor === "undefined") vState.upgrades.mausModernArmor = false;
    if (vState.vehicleId === "pzkpfw_tiger_m" && typeof vState.upgrades.tigerModernArmor === "undefined") vState.upgrades.tigerModernArmor = false;
    if (vState.vehicleId === "pzkpfw_kingtiger_m" && typeof vState.upgrades.kingTigerModernArmor === "undefined") vState.upgrades.kingTigerModernArmor = false;
  }
  if (vState.health) {
    if (typeof vState.health.lightbar !== "number") vState.health.lightbar = 100;
    if (typeof vState.health.taillightL !== "number") vState.health.taillightL = 100;
    if (typeof vState.health.taillightR !== "number") vState.health.taillightR = 100;
  }
  if (!vState.paintFinish || (KK.PAINT_FINISHES && !KK.PAINT_FINISHES[vState.paintFinish])) vState.paintFinish = "gloss";
  if (!vState.stowedUpgrades || typeof vState.stowedUpgrades !== "object") vState.stowedUpgrades = {};
  if (vState.tuning && (typeof vState.tuning.tireSizeScale !== "number" || !Number.isFinite(vState.tuning.tireSizeScale))) vState.tuning.tireSizeScale = 1.0;
  if (vState.tuning && (typeof vState.tuning.wheelOffset !== "number" || !Number.isFinite(vState.tuning.wheelOffset))) vState.tuning.wheelOffset = 0.0;
  if (vState.tuning && (typeof vState.tuning.brakeBias !== "number" || !Number.isFinite(vState.tuning.brakeBias))) vState.tuning.brakeBias = 0.68;
  if (vState.tuning && (typeof vState.tuning.aeroTrim !== "number" || !Number.isFinite(vState.tuning.aeroTrim))) vState.tuning.aeroTrim = 1.0;
  if (vState.tuning && vState.tuning.awdFrontBias !== null && typeof vState.tuning.awdFrontBias !== "number") vState.tuning.awdFrontBias = null;
  if (vState.tuning) {
    const t = vState.tuning;
    const baseSpr = (typeof t.springStiffness === "number" && Number.isFinite(t.springStiffness)) ? t.springStiffness : 1.0;
    const baseArb = (typeof t.antiRoll === "number" && Number.isFinite(t.antiRoll)) ? t.antiRoll : 1.0;
    const baseReb = (typeof t.damperRebound === "number" && Number.isFinite(t.damperRebound)) ? t.damperRebound : 1.0;
    const baseCam = (typeof t.camberDeg === "number" && Number.isFinite(t.camberDeg)) ? t.camberDeg : -0.5;
    if (typeof t.springStiffnessF !== "number" || !Number.isFinite(t.springStiffnessF)) t.springStiffnessF = baseSpr;
    if (typeof t.springStiffnessR !== "number" || !Number.isFinite(t.springStiffnessR)) t.springStiffnessR = baseSpr;
    if (typeof t.damperBump !== "number" || !Number.isFinite(t.damperBump)) t.damperBump = baseReb;
    if (typeof t.antiRollF !== "number" || !Number.isFinite(t.antiRollF)) t.antiRollF = baseArb;
    if (typeof t.antiRollR !== "number" || !Number.isFinite(t.antiRollR)) t.antiRollR = baseArb;
    if (typeof t.camberDegF !== "number" || !Number.isFinite(t.camberDegF)) t.camberDegF = baseCam;
    if (typeof t.camberDegR !== "number" || !Number.isFinite(t.camberDegR)) t.camberDegR = baseCam;
  }
  if (vState.upgrades) {
    if (typeof vState.upgrades.driftAngleKit === "undefined") vState.upgrades.driftAngleKit = false;
    for (const uk of ["t72Snorkel", "t72EmpShield", "t72AcousticJammer", "t72Kontakt5", "t72SeismicFcs"]) {
      if (typeof vState.upgrades[uk] === "undefined") vState.upgrades[uk] = false;
    }
  }
  return vState;
};

KK.createDefaultVehicleState = function(vehicleId) {
  const spec = KK.VEHICLES[vehicleId] || KK.VEHICLES.uaz452;
  const eng = KK.ENGINES[spec.stockEngineId];
  const st = {
    vehicleId: spec.id, paintColor: spec.color, paintFinish: "gloss", engineId: spec.stockEngineId, dirtLevel: 0.0,
    upgrades: {
      turboKit: !!eng.stockTurbo,
      twinTurboKit: !!eng.isTwinTurbo,
      snorkel: false, diffLocks: !!(spec.hasFactoryFrontLock && spec.hasFactoryRearLock),
      mudTires: false, hdSuspension: false, ledLightbar: false, hdWinch: false, bullbar: false, driftAngleKit: false
    },
    tuning: {
      boostPsi: eng.stockTurbo ? (eng.stockBoostPsi || 12) : 0,
      finalDrive: spec.defaultFinalDrive, gears: spec.defaultGears.slice(),
      rideHeight: 0.0, springStiffness: 1.0, springStiffnessF: 1.0, springStiffnessR: 1.0,
      damperBump: 1.0, damperRebound: 1.0, antiRoll: 1.0, antiRollF: 1.0, antiRollR: 1.0,
      camberDeg: -0.5, camberDegF: -0.5, camberDegR: -0.5, toeDeg: 0.0,
      frontPsi: 30, rearPsi: 30, tireSizeScale: 1.0, wheelOffset: 0.0, brakeBias: 0.68, aeroTrim: 1.0, awdFrontBias: null
    },
    health: { mudClog: 0, tieRodBias: 0.0, tires: 100, body: 100, headlightL: 100, headlightR: 100, lightbar: 100, taillightL: 100, taillightR: 100, trackL: 100, trackR: 100, glass: 100 },
    parts: {}, fuel: spec.fuelCapacity
  };
  if (spec.id === "harimau") {
    st.t72HeAmmo = 22; st.t72ApAmmo = 16; st.t72CoaxAmmo = 400; st.t72SmokeCharges = 6; st.t72ShellType = "he";
  } else if (spec.isTonkMuseum) {
    st.t72ApAmmo = 35; st.t72HeAmmo = 25; st.t72CoaxAmmo = 600; st.t72SmokeCharges = 6; st.t72ShellType = "ap"; st._tmAmmoInited = true;
  } else if (spec.id === "komodo_turret") {
    st.btrAmmo = 180;
  } else if (spec.id === "komodo_std") {
    st.btrAmmo = 300;
  } else if (spec.id === "humvee_turret") {
    st.btrAmmo = 240;
  }
  return KK.ensurePartsInitialized(st);
};

KK.getPartPerf = function(vState, partId) {
  KK.ensurePartsInitialized(vState);
  const p = vState.parts[partId];
  const br = KK.BRANDS[p.brand] || KK.BRANDS.volgaworks;
  const frac = Math.max(0, Math.min(1, p.hp / 100));
  // Smooth progressive falloff: healthy above 35% HP, steep mechanical failure below 35% down to 0 at 0% HP
  const condMult = frac >= 0.35
    ? (0.35 + 0.65 * ((frac - 0.35) / 0.65))
    : Math.pow(frac / 0.35, 1.45) * 0.35;
  return br.perfMult * condMult;
};
KK.getPartWearMult = function(vState, partId) {
  KK.ensurePartsInitialized(vState);
  return (KK.BRANDS[vState.parts[partId].brand] || KK.BRANDS.volgaworks).wearMult;
};
KK.getPartPrice = function(partId, brandId) {
  return Math.round(KK.PARTS_CATALOG[partId].basePrice * (KK.BRANDS[brandId] || KK.BRANDS.volgaworks).priceMult);
};
KK.getEngineOverallHealth = function(vState) {
  KK.ensurePartsInitialized(vState);
  const ids = ["airFilter", "fuelRails", "fuelInjectors", "sparkPlugs", "radiator", "waterPump", "intercooler", "exhaustManifold", "pistons", "crankshaft", "camshaft", "headGasket"];
  let sum = 0; for (const id of ids) sum += vState.parts[id].hp;
  return sum / ids.length;
};

KK.computeEngineOutput = function(vState, rpm, throttle, currentBoostPsi) {
  KK.ensurePartsInitialized(vState);
  const eng = KK.ENGINES[vState.engineId] || KK.ENGINES.umz_24;
  const crankPerf = KK.getPartPerf(vState, "crankshaft");
  const effectiveRedline = Math.round(eng.redlineRpm * (0.94 + Math.min(0.16, (crankPerf - 0.85) * 0.22)));
  if (rpm >= effectiveRedline * 1.01) {
    return { torqueNm: 0, hp: 0, redline: effectiveRedline, idle: eng.idleRpm, limiter: true };
  }
  const fuelAirMult = (KK.getPartPerf(vState, "airFilter") * 0.22 + KK.getPartPerf(vState, "fuelRails") * 0.26 + KK.getPartPerf(vState, "fuelInjectors") * 0.28 + KK.getPartPerf(vState, "sparkPlugs") * 0.24);
  const internalsMult = (KK.getPartPerf(vState, "pistons") * 0.30 + crankPerf * 0.25 + KK.getPartPerf(vState, "camshaft") * 0.25 + KK.getPartPerf(vState, "headGasket") * 0.20);
  const exhaustMult = (KK.getPartPerf(vState, "intercooler") + KK.getPartPerf(vState, "exhaustManifold")) * 0.5;
  const normRpm = Math.max(0, Math.min(1.0, (rpm - eng.idleRpm) / (effectiveRedline - eng.idleRpm)));
  const peakNorm = (eng.peakTorqueRpm - eng.idleRpm) / (effectiveRedline - eng.idleRpm);
  const dist = normRpm - peakNorm;
  // Engine-character torque curve: diesels pull flat down low, high-rev NA builds top-end, standard petrols stay balanced
  const isDiesel = eng.fuelType === "diesel";
  const isHighRevNa = !isDiesel && !eng.stockTurbo && eng.redlineRpm >= 7200;
  const lowDrop = isDiesel ? 1.15 : (isHighRevNa ? 1.85 : 1.55);
  const highDrop = isDiesel ? 2.35 : (isHighRevNa ? 1.55 : 1.95);
  const curve = Math.max(0.32, 1.0 - (dist * dist) * (dist < 0 ? lowDrop : highDrop));
  const stockB = eng.stockTurbo ? (eng.stockBoostPsi || 12) : 0;
  const extraBoost = Math.max(0, currentBoostPsi - stockB);
  const ttBonus = (vState.upgrades.twinTurboKit || eng.isTwinTurbo) ? 1.06 : 1.0;
  // Realistic capped part + boost scaling (~2.7x max on built TT instead of runaway 5x stacking)
  const boostGain = Math.min(1.05, extraBoost * 0.032 * Math.max(0.25, Math.min(1.22, exhaustMult)));
  const boostMult = (1.0 + boostGain) * ttBonus;
  const partsHealth = Math.min(1.0, fuelAirMult) * Math.min(1.0, internalsMult);
  const partsUpgradeBonus = Math.max(0, (fuelAirMult - 1.0) * 0.36 + (internalsMult - 1.0) * 0.42);
  const totalPartsMult = (0.12 + 0.88 * partsHealth) * (1.0 + partsUpgradeBonus);
  const torqueNm = eng.baseTorqueNm * curve * boostMult * totalPartsMult * Math.max(0, throttle);
  const hp = (torqueNm * rpm) / 7127.0;
  return { torqueNm, hp, redline: effectiveRedline, idle: eng.idleRpm, limiter: false };
};

