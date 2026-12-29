// ============================================================================
// js/config/weapons_and_planes.js — Characters, Firearms, Body Armor, Aircraft & Helicopter Catalog, Ranks & Achievements
// ============================================================================
window.KK = window.KK || {};

KK.CHARACTER_FACES = [
  // 5 Male 2D Art Expressions
  { id: "m_stoic",     gender: "male",   name: "Stoic Frontier", icon: "😐" },
  { id: "m_smirk",     gender: "male",   name: "Smug Courier",   icon: "😏" },
  { id: "m_grit",      gender: "male",   name: "Battle Grit",    icon: "😠" },
  { id: "m_tired",     gender: "male",   name: "Night Shift",    icon: "😑" },
  { id: "m_cheer",     gender: "male",   name: "Happy Slav",     icon: "😄" },
  // 5 Female 2D Art Expressions
  { id: "f_confident", gender: "female", name: "Confident Ace",  icon: "😌" },
  { id: "f_smile",     gender: "female", name: "Warm Smile",     icon: "😊" },
  { id: "f_fierce",    gender: "female", name: "Valkyrie Glare", icon: "😤" },
  { id: "f_cool",      gender: "female", name: "Chill Shades",   icon: "😎" },
  { id: "f_wink",      gender: "female", name: "Playful Wink",   icon: "😉" },
  // 6 Universal Krasno-Blox Stylized Expressions (usable by any body/gender!)
  { id: "k_cat",       gender: "any",    name: "Cat :3",         icon: "😺" },
  { id: "k_sparkle",   gender: "any",    name: "Anime Sparkle",  icon: "✨" },
  { id: "k_hype",      gender: "any",    name: "Hype Grin",      icon: "🤩" },
  { id: "k_cyborg",    gender: "any",    name: "Cyber Eye",      icon: "🤖" },
  { id: "k_sleepy",    gender: "any",    name: "Chill Sleepy",   icon: "😴" },
  { id: "k_shades",    gender: "any",    name: "Cool Shades",    icon: "🕶️" },
  { id: "k_starry",    gender: "any",    name: "Starry-Eyed",    icon: "🌟" },
  { id: "k_blush",     gender: "any",    name: "Shy Blush",     icon: "😳" },
  { id: "k_smug_cat",  gender: "any",    name: "Mischief Grin",  icon: "😼" },
  { id: "k_rage",      gender: "any",    name: "Turbo Rage",     icon: "🤬" },
  { id: "k_pixel_cool",gender: "any",    name: "Retro Gamer",    icon: "👾" }
];

KK.AVATAR_CATALOG = {
  bodyTypes: [
    { id: "standard", name: "Standard",    icon: "🧍" },
    { id: "athletic", name: "Athletic",    icon: "💪" },
    { id: "compact",  name: "Compact",     icon: "✨" },
    { id: "tall",     name: "Tall & Lean", icon: "⬆️" }
  ],
  hairStyles: [
    { id: "spiky",     name: "Anime Spiky" },
    { id: "curtains",  name: "Fluffy Curtains" },
    { id: "classic",   name: "Classic Cut" },
    { id: "ponytail",  name: "High Ponytail" },
    { id: "pigtails",  name: "Twin Pigtails" },
    { id: "bob",       name: "Sleek Bob" },
    { id: "long_wavy", name: "Long Wavy" },
    { id: "mohawk",    name: "Punk Mohawk" },
    { id: "afro",      name: "Big Afro" },
    { id: "bald",      name: "Buzz / Bald" }
  ],
  outerwear: [
    { id: "none",    name: "Shirt Only" },
    { id: "hoodie",  name: "3D Zip Hoodie" },
    { id: "varsity", name: "Varsity Jacket" },
    { id: "puffer",  name: "Street Puffer Vest" },
    { id: "trench",  name: "Long Coat" },
    { id: "swim",    name: "Beach Tank" }
  ],
  hats: [
    { id: "none",            name: "No Hat" },
    { id: "cap",             name: "Baseball Cap" },
    { id: "cap_back",        name: "Backwards Cap" },
    { id: "beanie",          name: "Knit Beanie" },
    { id: "ushanka",         name: "Oblast Ushanka" },
    { id: "bucket",          name: "Bucket Hat" },
    { id: "straw_hat",       name: "Lagoon Sun Hat",   icon: "👒" },
    { id: "nvg_helmet",      name: "Tactical NVG",     icon: "🪖" },
    { id: "aviator_goggles", name: "Aviator Goggles",  icon: "🥽" },
    { id: "crown",           name: "Gold Crown" },
    { id: "cowboy",          name: "Cowboy Hat" },
    { id: "headphones",      name: "DJ Headphones" },
    { id: "cat_ears",        name: "Neon Cat Ears" },
    { id: "halo",            name: "Glowing Halo" },
    { id: "dev_crown",       name: "Astral Sovereign Crown", icon: "👑", devOnly: true }
  ],
  eyewear: [
    { id: "none",        name: "None" },
    { id: "aviators",    name: "Gold Aviators" },
    { id: "pixel",       name: "Pixel Shades" },
    { id: "cyber_visor", name: "Neon Cyber-Visor" },
    { id: "round",       name: "Round Glasses" },
    { id: "mask",        name: "Street Mask" }
  ],
  backItems: [
    { id: "none",         name: "None" },
    { id: "backpack",     name: "School Backpack" },
    { id: "katana",       name: "Dual Katanas" },
    { id: "guitar",       name: "Rock Guitar" },
    { id: "angel_wings",  name: "Angel Wings" },
    { id: "cyber_wings",  name: "Neon Cyber Wings" },
    { id: "dragon_wings", name: "Dragon Wings",   icon: "🐉" },
    { id: "hero_cape",    name: "Flowing Cape",   icon: "🦸" },
    { id: "jetpack",      name: "Retro Jetpack" },
    { id: "shark_fin",    name: "Aqua Shark Fin" },
    { id: "dev_seraph",   name: "Silver Sovereign Aura", icon: "👑", devOnly: true }
  ],
  neckItems: [
    { id: "none",        name: "None" },
    { id: "chain",       name: "Gold Chain" },
    { id: "scarf",       name: "Cozy Scarf" },
    { id: "bowtie",      name: "Classy Bowtie" },
    { id: "shiba_buddy", name: "Shiba Pet",       icon: "🐕" },
    { id: "mini_drone",  name: "Tactical Drone",  icon: "🚁" },
    { id: "parrot",      name: "Lagoon Parrot",   icon: "🦜" },
    { id: "mini_ghost",  name: "Mini Ghost",      icon: "👻" }
  ],
  waistItems: [
    { id: "none",         name: "None" },
    { id: "utility_belt", name: "Utility Belt",    icon: "🎒" },
    { id: "hip_katana",   name: "Hip Katana",      icon: "⚔️" },
    { id: "wallet_chain", name: "Wallet Chain",    icon: "⛓️" },
    { id: "plush_charm",  name: "Plush Keychain",  icon: "🧸" },
    { id: "hover_deck",   name: "Neon Hover-Deck", icon: "🛹" }
  ],
  auraItems: [
    { id: "none",        name: "None" },
    { id: "neon_rings",  name: "Neon Pulse Rings", icon: "💠" },
    { id: "sakura",      name: "Sakura Petals",    icon: "🌸" },
    { id: "frost_mist",  name: "Frost Crystals",   icon: "❄️" },
    { id: "stardust",    name: "Golden Stardust",  icon: "✨" },
    { id: "dev_eclipse", name: "Solar Eclipse Domain", icon: "👑", devOnly: true }
  ]
};

KK.SHIRT_PATTERNS = {
  male: [
    { id: "m_top_camo",     name: "Woodland Camo",   cat: "Military" },
    { id: "m_top_tac",      name: "Tactical Rig",    cat: "Military" },
    { id: "m_top_racer",    name: "Racing Stripes",  cat: "Civilian" },
    { id: "m_top_star",     name: "Frontier Crest",  cat: "Civilian" },
    { id: "m_top_plaid",    name: "Flannel Plaid",   cat: "Civilian" },
    { id: "top_cyber_grid", name: "Cyber Neon Grid", cat: "Street" },
    { id: "top_hawaii",     name: "Resort Aloha",    cat: "Resort" },
    { id: "top_tuxedo",     name: "VIP Tuxedo",      cat: "Luxury" },
    { id: "top_jersey",     name: "Oblast #88 Jersey",cat: "Sport" },
    { id: "top_flame",      name: "Drift Flames",    cat: "Street" }
  ],
  female: [
    { id: "f_top_digicam",  name: "Digital Camo",    cat: "Military" },
    { id: "f_top_pilot",    name: "Aviator Jacket",  cat: "Military" },
    { id: "f_top_floral",   name: "Tropika Floral",  cat: "Civilian" },
    { id: "f_top_wave",     name: "Street Wave",     cat: "Civilian" },
    { id: "f_top_stripe",   name: "Sailor Stripes",  cat: "Civilian" },
    { id: "top_cyber_grid", name: "Cyber Neon Grid", cat: "Street" },
    { id: "top_hawaii",     name: "Resort Aloha",    cat: "Resort" },
    { id: "top_tuxedo",     name: "VIP Tuxedo",      cat: "Luxury" },
    { id: "top_jersey",     name: "Oblast #88 Jersey",cat: "Sport" },
    { id: "top_flame",      name: "Drift Flames",    cat: "Street" }
  ]
};
KK.PANTS_PATTERNS = {
  male: [
    { id: "m_bot_camo",     name: "Combat Camo",     cat: "Military" },
    { id: "m_bot_cargo",    name: "Tactical Cargo",  cat: "Military" },
    { id: "m_bot_denim",    name: "Stitched Denim",  cat: "Civilian" },
    { id: "m_bot_track",    name: "Track Stripes",   cat: "Civilian" },
    { id: "m_bot_work",     name: "Mechanic Utility",cat: "Civilian" },
    { id: "bot_cyber",      name: "Cyber Neon Trim", cat: "Street" },
    { id: "bot_shorts",     name: "Beach Boardshorts",cat: "Resort" },
    { id: "bot_checker",    name: "Skater Checker",  cat: "Street" },
    { id: "bot_gold_trim",  name: "VIP Gold Seam",   cat: "Luxury" },
    { id: "bot_flame",      name: "Street Flame Jeans",cat: "Street" }
  ],
  female: [
    { id: "f_bot_digicam",  name: "Urban Digital",   cat: "Military" },
    { id: "f_bot_tactical", name: "Ranger Kneepad",  cat: "Military" },
    { id: "f_bot_denim",    name: "Classic Jeans",   cat: "Civilian" },
    { id: "f_bot_athl",     name: "Sport Stripe",    cat: "Civilian" },
    { id: "f_bot_safari",   name: "Safari Belted",   cat: "Civilian" },
    { id: "bot_cyber",      name: "Cyber Neon Trim", cat: "Street" },
    { id: "bot_shorts",     name: "Beach Boardshorts",cat: "Resort" },
    { id: "bot_checker",    name: "Skater Checker",  cat: "Street" },
    { id: "bot_gold_trim",  name: "VIP Gold Seam",   cat: "Luxury" },
    { id: "bot_flame",      name: "Street Flame Jeans",cat: "Street" }
  ]
};
KK.DEFAULT_CHARACTER = {
  gender: "male",
  bodyType: "standard",
  faceId: "m_smirk",
  hairStyle: "spiky",
  outerwear: "hoodie",
  outerwearColor: "#1e293b",
  hatStyle: "none",
  hatColor: "#ef4444",
  eyewear: "none",
  backItem: "none",
  neckItem: "none",
  waistItem: "none",
  auraItem: "none",
  shirtColor: "#d96b27",
  pantsColor: "#26323e",
  shoeColor: "#ef4444",
  accentColor: "#38bdf8",
  shirtPattern: "m_top_racer",
  pantsPattern: "m_bot_cargo",
  hairColor: "#2b211a",
  skinColor: "#e3b38a",
  height: 1.0,
  width: 1.0
};

KK.DEFAULT_QUICK_EMOTES = ["wave", "salute", "squat", "dance", "kick", "67"];
KK.EMOTES_CATALOG = [
  // Social (6)
  { id: "wave",       name: "Friendly Wave",    short: "WAVE",    icon: "👋", cat: "Social",        dur: 2.6, toast: "👋 Waving!" },
  { id: "salute",     name: "Military Salute",  short: "SALUTE",  icon: "🫡", cat: "Social",        dur: 2.8, toast: "🫡 Military Salute!" },
  { id: "clap",       name: "Clap & Cheer",     short: "CLAP",    icon: "👏", cat: "Social",        dur: 3.4, toast: "👏 Clapping & cheering!" },
  { id: "thumbs_up",  name: "Thumbs Up",        short: "NICE",    icon: "👍", cat: "Social",        dur: 2.5, toast: "👍 Approved!" },
  { id: "bow",        name: "Respectful Bow",   short: "BOW",     icon: "🙇", cat: "Social",        dur: 2.6, toast: "🙇 Respectful bow." },
  { id: "shrug",      name: "Casual Shrug",     short: "SHRUG",   icon: "🤷", cat: "Social",        dur: 2.6, toast: "🤷 No idea, comrade." },
  // Dance & Party (6)
  { id: "dance",      name: "Kazachok Kick",    short: "DANCE",   icon: "🕺", cat: "Dance & Party", dur: 6.5, toast: "🕺 Kazachok Squat-Kick!" },
  { id: "dj_pump",    name: "DJ Fist-Pump",     short: "DJ PUMP", icon: "🎧", cat: "Dance & Party", dur: 6.0, toast: "🎧 Pumping the beat!" },
  { id: "disco",      name: "Disco Groove",     short: "DISCO",   icon: "🪩", cat: "Dance & Party", dur: 6.0, toast: "🪩 Disco Night Fever!" },
  { id: "robot",      name: "Robot Dance",      short: "ROBOT",   icon: "🤖", cat: "Dance & Party", dur: 5.5, toast: "🤖 Beep-boop Robot Mode!" },
  { id: "floss",      name: "Swag Sway",        short: "SWAY",    icon: "💃", cat: "Dance & Party", dur: 5.5, toast: "💃 Smooth Sway!" },
  { id: "moonwalk",   name: "Moonwalk Step",    short: "GLIDE",   icon: "🌙", cat: "Dance & Party", dur: 5.5, toast: "🌙 Smooth Moonwalk!" },
  // Chill & RP (6)
  { id: "sit_ground", name: "Sit Anywhere",     short: "SIT",     icon: "🧘", cat: "Chill & RP",    dur: 18.0, toggle: true, toast: "🧘 Sitting down to chill." },
  { id: "sunbathe",   name: "Beach Sunbathe",   short: "LOUNGE",  icon: "🏖️", cat: "Chill & RP",    dur: 18.0, toggle: true, toast: "🏖️ Soaking up the Lagoon sun!" },
  { id: "air_guitar", name: "Air Guitar Jam",   short: "ROCK",    icon: "🎸", cat: "Chill & RP",    dur: 5.5, toast: "🎸 Shredding the air guitar!" },
  { id: "selfie",     name: "Selfie Pose",      short: "SELFIE",  icon: "📸", cat: "Chill & RP",    dur: 4.0, toast: "📸 Striking a selfie pose!" },
  { id: "meditate",   name: "Zen Levitate",     short: "ZEN",     icon: "✨", cat: "Chill & RP",    dur: 18.0, toggle: true, toast: "✨ Levitating in pure Zen..." },
  { id: "cheers",     name: "Raise a Toast",    short: "CHEERS",  icon: "🥂", cat: "Chill & RP",    dur: 3.2, toast: "🥂 Za Zdorovye! Cheers!" },
  // Fun & Action (6)
  { id: "67",         name: "6-7 Balance",      short: "6-7",     icon: "⚖️", cat: "Fun & Action",  dur: 4.2, toast: "⚖️ 6-7!" },
  { id: "squat",      name: "Slav Squat",       short: "SQUAT",   icon: "🇷🇺", cat: "Fun & Action",  dur: 14.0, toggle: true, toast: "🇷🇺 Slav Squat (Heels on Ground!)" },
  { id: "kick",       name: "High Kick",        short: "KICK",    icon: "🦵", cat: "Fun & Action",  dur: 0.78, toast: "🦵 High Kick!" },
  { id: "victory",    name: "Victory Jump",     short: "WIN",     icon: "🏆", cat: "Fun & Action",  dur: 3.2, toast: "🏆 Victory Celebration!" },
  { id: "flex",       name: "Strongman Flex",   short: "FLEX",    icon: "💪", cat: "Fun & Action",  dur: 3.6, toast: "💪 Showing off the gains!" },
  { id: "facepalm",   name: "Facepalm",         short: "PALM",    icon: "🤦", cat: "Fun & Action",  dur: 2.8, toast: "🤦 Absolute facepalm..." }
];

// ============================================================================
// v18.5 PERSONAL FIREARMS & TOWN GUN SHOP (7 DISTINCT WEAPONS + STARTER MOSIN!)
// ============================================================================
KK.WEAPONS = {
  mosin: {
    id: "mosin", name: "Kamenka M91/30 Frontier Rifle", category: "Bolt-Action Rifle (Starter)",
    price: 0, starterAmmo: 35, ammoPack: 20, ammoPrice: 280,
    damage: 78, fireInterval: 1.05, magSize: 5, reloadTime: 2.2, range: 280, spread: 0.008, pellets: 1, auto: false,
    caliber: "7.62×54mmR", color: "#6e4726",
    desc: "Classic Soviet bolt-action service rifle issued to every frontier courier with 35 starter rounds. Hard-hitting & razor accurate!"
  },
  makarov: {
    id: "makarov", name: "Oblast PM-9 Sidearm", category: "Sidearm Pistol",
    price: 850, starterAmmo: 24, ammoPack: 24, ammoPrice: 160,
    damage: 28, fireInterval: 0.24, magSize: 8, reloadTime: 1.3, range: 110, spread: 0.024, pellets: 1, auto: false,
    caliber: "9×18mm", color: "#2b3036",
    desc: "Compact, reliable Oblast sidearm for quick close-quarters defense."
  },
  toz34: {
    id: "toz34", name: "K-34 Double-Barrel", category: "12G Hunting Shotgun",
    price: 2200, starterAmmo: 16, ammoPack: 12, ammoPrice: 240,
    damage: 20, fireInterval: 0.45, magSize: 2, reloadTime: 1.8, range: 68, spread: 0.075, pellets: 6, auto: false,
    caliber: "12 Gauge (6 Pellets)", color: "#5c3b22",
    desc: "Devastating 6-pellet buckshot blast (120 max dmg) that staggers charging forest cryptids up close!"
  },
  ak74: {
    id: "ak74", name: "K-74M Assault Rifle", category: "Full-Auto Rifle",
    price: 4800, starterAmmo: 60, ammoPack: 60, ammoPrice: 420,
    damage: 36, fireInterval: 0.11, magSize: 30, reloadTime: 2.0, range: 210, spread: 0.026, pellets: 1, auto: true,
    caliber: "5.45×39mm", color: "#3b3026",
    desc: "Rugged full-auto frontier workhorse. High rate of fire & 30-round polymer magazines."
  },
  ss2_pindad: {
    id: "ss2_pindad", name: "DT Trindad TS-2V4", category: "Tropika Tactical Rifle",
    price: 6400, starterAmmo: 60, ammoPack: 60, ammoPrice: 480,
    damage: 44, fireInterval: 0.105, magSize: 30, reloadTime: 1.85, range: 245, spread: 0.017, pellets: 1, auto: true,
    caliber: "5.56×45mm NATO", color: "#2f3d2e",
    desc: "Ostrov Tropika's precision DT Trindad rifle — tighter grouping, higher velocity & crisp tactical ergonomics."
  },
  svd: {
    id: "svd", name: "SVD-76 Marksman DMR", category: "Marksman Sniper Rifle",
    price: 9500, starterAmmo: 30, ammoPack: 20, ammoPrice: 520,
    damage: 94, fireInterval: 0.42, magSize: 10, reloadTime: 2.3, range: 380, spread: 0.004, pellets: 1, auto: false,
    caliber: "7.62×54mmR Match", color: "#4a3726",
    desc: "Semi-auto 10-round precision sniper rifle capable of punching through cryptids & light vehicle tires at 380m!"
  },
  pkm: {
    id: "pkm", name: "K-762 Heavy Belt LMG", category: "Belt-Fed Machine Gun",
    price: 14500, starterAmmo: 100, ammoPack: 100, ammoPrice: 850,
    damage: 48, fireInterval: 0.095, magSize: 100, reloadTime: 3.4, range: 260, spread: 0.032, pellets: 1, auto: true,
    caliber: "7.62×54mmR Belt", color: "#262b30",
    desc: "100-round belt-fed general-purpose machine gun. Turns lone couriers into a mobile suppression squad!"
  },
  ppsh41: {
    id: "ppsh41", name: "P-41 Drum SMG", category: "Submachine Gun (900 RPM)",
    price: 3200, starterAmmo: 142, ammoPack: 71, ammoPrice: 360,
    damage: 24, fireInterval: 0.068, magSize: 71, reloadTime: 2.3, range: 135, spread: 0.038, pellets: 1, auto: true,
    caliber: "7.62×25mm Tokarev", color: "#5e3a20",
    desc: "Legendary 71-round drum Soviet bullet hose. Built for clearing D-Day trenches & ruined houses at 900 RPM!"
  },
  saiga12: {
    id: "saiga12", name: "Kamenka-12K Tactical", category: "Semi-Auto 12G Shotgun",
    price: 5400, starterAmmo: 24, ammoPack: 16, ammoPrice: 320,
    damage: 21, fireInterval: 0.28, magSize: 8, reloadTime: 2.1, range: 78, spread: 0.068, pellets: 6, auto: false,
    caliber: "12 Gauge (6 Pellets)", color: "#24282e",
    desc: "8-round mag-fed semi-auto buckshot shredder — rapid close-quarters firepower for bunkers & cryptids!"
  },
  asval: {
    id: "asval", name: "VAL-9 Suppressed", category: "Integrally Suppressed AP",
    price: 8200, starterAmmo: 60, ammoPack: 40, ammoPrice: 520,
    damage: 46, fireInterval: 0.092, magSize: 20, reloadTime: 1.9, range: 235, spread: 0.015, pellets: 1, auto: true,
    caliber: "9×39mm SP-6 AP", color: "#1d2228",
    desc: "Whisper-quiet Spetsnaz integrally suppressed carbine firing heavy subsonic armor-piercing 9×39mm rounds."
  },
  ksvk: {
    id: "ksvk", name: "K-127 12.7mm Anti-Materiel", category: "Heavy .50-Cal Sniper",
    price: 18500, starterAmmo: 15, ammoPack: 10, ammoPrice: 750,
    damage: 155, fireInterval: 1.25, magSize: 5, reloadTime: 2.8, range: 460, spread: 0.0025, pellets: 1, auto: false,
    caliber: "12.7×108mm", color: "#2c332d",
    desc: "Brutal bullpup 12.7mm anti-materiel rifle. Punches through light armor, tires & Bastion-140 pillboxes at 460m!"
  },
  rpg7: {
    id: "rpg7", name: "PG-7V Anti-Tank", category: "Explosive Rocket Launcher",
    price: 22000, starterAmmo: 4, ammoPack: 3, ammoPrice: 1200,
    damage: 240, fireInterval: 1.6, magSize: 1, reloadTime: 2.6, range: 380, spread: 0.012, pellets: 1, auto: false,
    isRpg: true, caliber: "85mm PG-7V HEAT", color: "#4d3822",
    desc: "Shoulder-fired 85mm HEAT rocket launcher! Cracks D-Day MG pillboxes, coastal bunkers, BTRs & cryptids!"
  },
  igla: {
    id: "igla", name: "Strela-IR MANPADS", category: "IR-Homing Anti-Air SAM",
    price: 28500, starterAmmo: 4, ammoPack: 2, ammoPrice: 1650,
    damage: 210, fireInterval: 1.8, magSize: 1, reloadTime: 2.9, range: 2800, spread: 0.004, pellets: 1, auto: false,
    isManpads: true, caliber: "72mm IR-SAM", color: "#3b4a32",
    desc: "Man-Portable Air-Defense System! Press [Shift] to lock Bastion-140 UCAV drones & warplanes, [LMB] to fire IR SAM!"
  },
  zolotoy_mg3: {
    id: "zolotoy_mg3", name: "Zolotoy MG-3/42 'Buzzsaw'", category: "DEV-ONLY Supersoldier GPMG",
    devOnly: true, price: 0, starterAmmo: 1000, ammoPack: 500, ammoPrice: 0,
    damage: 62, fireInterval: 0.050, magSize: 250, reloadTime: 2.6, range: 340, spread: 0.022, pellets: 1, auto: true,
    caliber: "7.92×57mm Heavy", color: "#2b3038",
    desc: "DEV-EXCLUSIVE (Silver): Oversized Zolotoy-forged MG-42/MG-3 rotary buzzsaw built for power-armored supersoldiers. 1,200 RPM & 250-round twin-drum!"
  }
};
KK.WEAPON_ORDER = ["mosin", "makarov", "toz34", "ppsh41", "ak74", "saiga12", "ss2_pindad", "asval", "svd", "pkm", "ksvk", "rpg7", "igla", "zolotoy_mg3"];

// v22.0 STAGE 2: 6 Tiered Body Armors for AI Fortress Island Raids (#13)
KK.BODY_ARMORS = {
  kevlar_light: {
    id: "kevlar_light", name: "Concealed Aramid Vest", short: "ARAMID-I",
    price: 450, maxAp: 80, ballisticMit: 0.12, blastMit: 0.05, color: "#64748b",
    desc: "Lightweight soft aramid weave. Stops pistol rounds and stray shrapnel."
  },
  militsiya_tac: {
    id: "militsiya_tac", name: "Militsiya Tactical Vest", short: "TAC-II",
    price: 1100, maxAp: 130, ballisticMit: 0.20, blastMit: 0.12, color: "#38bdf8",
    desc: "Standard-issue patrol vest with steel trauma insert for town firefights."
  },
  ratnik_6b45: {
    id: "ratnik_6b45", name: "6B45 Ratnik Plate Carrier", short: "RATNIK-III",
    price: 2600, maxAp: 190, ballisticMit: 0.30, blastMit: 0.25, color: "#2de08b",
    desc: "Granit-5A composite rifle plates + shoulder pads. Built for coastal raids."
  },
  ceramic_iv: {
    id: "ceramic_iv", name: "Level-IV Ceramic Assault Rig", short: "CERAMIC-IV",
    price: 5200, maxAp: 260, ballisticMit: 0.40, blastMit: 0.35, color: "#ffd166",
    desc: "Multi-hit boron-carbide rifle armor. Shrugs off 7.62mm bursts & grenades."
  },
  eod_juggernaut: {
    id: "eod_juggernaut", name: "Heavy EOD Juggernaut Suit", short: "EOD-V",
    price: 11000, maxAp: 360, ballisticMit: 0.50, blastMit: 0.58, color: "#ff9f1c",
    desc: "Full blast-collar & ballistic visor suit engineered for AI Island artillery."
  },
  silver_exo: {
    id: "silver_exo", name: "Silver Directive Exo-Plate", short: "EXO-VI",
    price: 21000, maxAp: 480, ballisticMit: 0.60, blastMit: 0.68, color: "#e879f9",
    desc: "Prototype titanium-ceramic exoskeleton plates for deep fortress assaults."
  }
};
KK.BODY_ARMOR_ORDER = ["kevlar_light", "militsiya_tac", "ratnik_6b45", "ceramic_iv", "eod_juggernaut", "silver_exo"];

// ============================================================================
// v19.0 AIRCRAFT FLEET (3 CIVILIAN + 3 MILITARY, SPAWNED AT AIRSTRIPS ONLY!)
// ============================================================================
KK.SMOKE_COLORS = [
  { id: "white",   name: "Pure White",    hex: "#f1f5f9", rgb: [0.95, 0.97, 1.00] },
  { id: "red",     name: "Crimson Red",   hex: "#ff3b5c", rgb: [1.00, 0.22, 0.36] },
  { id: "gold",    name: "Zolotoy Gold",  hex: "#ffd166", rgb: [1.00, 0.82, 0.40] },
  { id: "cyan",    name: "Arctic Cyan",   hex: "#00f0ff", rgb: [0.00, 0.94, 1.00] },
  { id: "emerald", name: "Tropika Green", hex: "#2de08b", rgb: [0.18, 0.88, 0.55] },
  { id: "orange",  name: "Frontier Blaze",hex: "#ff7b1c", rgb: [1.00, 0.48, 0.11] },
  { id: "violet",  name: "Aurora Violet", hex: "#c084fc", rgb: [0.75, 0.52, 0.99] },
  { id: "blue",    name: "Royal Cobalt",  hex: "#3b82f6", rgb: [0.23, 0.51, 0.96] }
];

KK.PLANE_MANUFACTURERS = {
  einheit_sky: {
    id: "einheit_sky", name: "EINHEIT-Sky Defense", country: "Savanna", tagline: "Next-Gen VTOL & Stealth Avionics", color: "#00e5ff",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,5 70,25 40,45 10,25" fill="#0d1b2a" stroke="#00e5ff" stroke-width="2.8"/><polygon points="40,12 56,28 40,24 24,28" fill="#00e5ff"/><text x="40" y="39" text-anchor="middle" fill="#e0f7ff" font-family="monospace" font-size="6.8" font-weight="900">EINHEIT</text></svg>`
  },
  korshun_okb: {
    id: "korshun_okb", name: "Korshun Aviation OKB", country: "USSR / Russia", tagline: "Armored Frontline Strike & Attack Jets", color: "#4b7bec",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="8" y="8" width="64" height="34" rx="5" fill="#131c2e" stroke="#4b7bec" stroke-width="2.8"/><polygon points="40,11 62,31 46,27 40,36 34,27 18,31" fill="#4b7bec"/><text x="40" y="40" text-anchor="middle" fill="#dbeafe" font-family="monospace" font-size="6.5" font-weight="900">KORSHUN</text></svg>`
  },
  krasno_okb: {
    id: "krasno_okb", name: "Krasno-Aero OKB", country: "USSR / Oblast", tagline: "Bush STOL Legends & Strategic Super-Lifters", color: "#558c52",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><ellipse cx="40" cy="25" rx="34" ry="18" fill="#162418" stroke="#558c52" stroke-width="2.8"/><path d="M16 25 L40 15 L64 25 L40 22 Z" fill="#85b87e"/><text x="40" y="37" text-anchor="middle" fill="#dce6dc" font-family="monospace" font-size="7.2" font-weight="900">KRASNO-OKB</text></svg>`
  },
  oblast_air: {
    id: "oblast_air", name: "Oblast Heavy Airworks", country: "USSR / Russia", tagline: "Heavy Airlifters & Armored Gunship Rotors", color: "#2563eb",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="10,12 70,12 64,38 16,38" fill="#111d36" stroke="#3b82f6" stroke-width="2.8"/><line x1="18" y1="21" x2="62" y2="21" stroke="#93c5fd" stroke-width="3"/><circle cx="40" cy="21" r="4" fill="#ef4444"/><text x="40" y="34" text-anchor="middle" fill="#e2e8f0" font-family="monospace" font-size="7" font-weight="900">OBLAST AIR</text></svg>`
  },
  silver_aero: {
    id: "silver_aero", name: "Silver Directive Skunkworks", country: "Imperium", tagline: "Classified Dev-Exclusive Apex Airframes", color: "#d62828", devOnly: true,
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><polygon points="40,4 72,18 62,44 18,44 8,18" fill="#14181e" stroke="#e2e8f0" stroke-width="2.8"/><polygon points="40,10 58,34 40,27 22,34" fill="#d62828"/></svg>`
  },
  tropika_aero: {
    id: "tropika_aero", name: "Tropika Seaplane Works", country: "Tropika", tagline: "Archipelago Amphibious Floatplanes", color: "#00b4d8",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><rect x="8" y="9" width="64" height="32" rx="14" fill="#0b2533" stroke="#00b4d8" stroke-width="2.8"/><path d="M18 30 Q30 24 40 30 T62 30" fill="none" stroke="#48cae4" stroke-width="2.5"/><polygon points="40,13 54,23 26,23" fill="#ffd166"/></svg>`
  },
  zolotoy_aero: {
    id: "zolotoy_aero", name: "Zolotoy Aerospace", country: "Savanna", tagline: "Executive BizJets & Metropolitan Air Defense", color: "#d4a017",
    logoSvg: `<svg viewBox="0 0 80 50" width="56" height="36"><path d="M16 9 L64 9 L58 34 L40 45 L22 34 Z" fill="#1b1912" stroke="#d4a017" stroke-width="2.8"/><polygon points="40,14 55,27 40,23 25,27" fill="#ffd166"/><text x="40" y="36" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-size="7" font-weight="900">ZOLOTOY</text></svg>`
  }
};

KK.PLANES = {
  an2: {
    id: "an2", brand: "krasno_okb", name: 'Krasno-2 "Kukuruznik"', role: "Civilian STOL Bush Biplane",
    military: false, engineType: "prop", price: 18000,
    maxKmh: 245, cruiseKmh: 195, stallKmh: 58, takeoffKmh: 76, accel: 16,
    vneKmh: 330, cornerKmh: 155, gLimitPos: 4.5, gLimitNeg: -2.0, energyRetention: 0.62, camDist: 20,
    turnRate: 1.38, pitchRate: 1.55, rollRate: 2.15,
    amphibious: false, retractableGear: false, vtol: false, isTaildragger: true, groundPitchRad: -0.184,
    wingspan: 18.2, length: 12.7, gearHeight: 2.35, passengerSeats: 12,
    emptyMassKg: 3300, wingAreaM2: 71.5, thrustKN: 14, controlPower: 0.92,
    fuelCapacity: 1200, fuelBurnPerSec: 0.75, maxHp: 80,
    bodyColor: "#d9e2ec", accentColor: "#2e7d32",
    ammoCannon: 0, ammoOrdnance: 0, ammoAAM: 0, ammoAGM: 0, ammoBombs: 0, ammoRockets: 0, flaresMax: 0,
    armor: { front: 6, sideFront: 4, sideRear: 4, rear: 4, roof: 4, belly: 8, turret: 6, label: "Aluminum Fabric Skin (4–8mm)" },
    desc: "Legendary Soviet bush biplane. Ultra-forgiving STOL takeoff on short gravel strips like Coral Cay!"
  },
  pelikan: {
    id: "pelikan", brand: "tropika_aero", name: 'Tropika TP-2 "Pelikan" Floatplane', role: "Civilian Amphibious Seaplane",
    military: false, engineType: "prop", price: 46000,
    maxKmh: 315, cruiseKmh: 255, stallKmh: 74, takeoffKmh: 94, accel: 20,
    vneKmh: 410, cornerKmh: 195, gLimitPos: 5.0, gLimitNeg: -2.2, energyRetention: 0.68, camDist: 19,
    turnRate: 1.32, pitchRate: 1.52, rollRate: 2.25,
    amphibious: true, retractableGear: true, vtol: false,
    wingspan: 14.6, length: 10.4, gearHeight: 2.25, passengerSeats: 6,
    emptyMassKg: 1950, wingAreaM2: 32.0, thrustKN: 12, controlPower: 0.95,
    fuelCapacity: 950, fuelBurnPerSec: 0.82, maxHp: 85,
    bodyColor: "#f8fafc", accentColor: "#00b4d8",
    ammoCannon: 0, ammoOrdnance: 0, ammoAAM: 0, ammoAGM: 0, ammoBombs: 0, ammoRockets: 0, flaresMax: 0,
    armor: { front: 8, sideFront: 5, sideRear: 5, rear: 5, roof: 5, belly: 12, turret: 6, label: "Reinforced Marine Alloy & Floats (5–12mm)" },
    desc: "Tropikan archipelago floatplane — lands smoothly on BOTH runways AND open ocean, rivers, or Crater Lake!"
  },
  sokol700: {
    id: "sokol700", brand: "zolotoy_aero", name: 'Zolotoy "Sokol-700" BizJet', role: "Civilian Supersonic-Class Executive Jet",
    military: false, engineType: "jet", price: 135000,
    maxKmh: 790, cruiseKmh: 640, stallKmh: 138, takeoffKmh: 175, accel: 38,
    vneKmh: 960, cornerKmh: 480, gLimitPos: 6.0, gLimitNeg: -2.5, energyRetention: 0.84, camDist: 26,
    turnRate: 0.96, pitchRate: 1.38, rollRate: 2.25,
    amphibious: false, retractableGear: true, vtol: false,
    wingspan: 19.6, length: 21.4, gearHeight: 2.20, passengerSeats: 8,
    emptyMassKg: 14800, wingAreaM2: 54.0, thrustKN: 124, controlPower: 1.00,
    fuelCapacity: 5600, fuelBurnPerSec: 3.1, maxHp: 110,
    bodyColor: "#f1f5f9", accentColor: "#d4a017",
    ammoCannon: 0, ammoOrdnance: 0, ammoAAM: 0, ammoAGM: 0, ammoBombs: 0, ammoRockets: 0, flaresMax: 0,
    armor: { front: 12, sideFront: 8, sideRear: 8, rear: 8, roof: 8, belly: 10, turret: 10, label: "Pressurized Carbon-Titanium Fuselage (8–12mm)" },
    desc: "Flagship Zolotoy Savanna twin-turbofan executive jet. Crosses the entire 100 km sea gap in minutes!"
  },
  su25: {
    id: "su25", brand: "korshun_okb", name: 'K-25SM "Grach" Attack Jet', role: "IRL Military Close-Air-Support Attack Jet",
    military: true, engineType: "jet", price: 295000,
    maxKmh: 950, cruiseKmh: 760, stallKmh: 150, takeoffKmh: 190, accel: 46,
    vneKmh: 1120, cornerKmh: 540, gLimitPos: 7.5, gLimitNeg: -3.0, energyRetention: 0.78, camDist: 23,
    turnRate: 1.14, pitchRate: 1.58, rollRate: 2.45,
    amphibious: false, retractableGear: true, vtol: false,
    wingspan: 14.4, length: 15.5, gearHeight: 2.15,
    emptyMassKg: 9800, wingAreaM2: 33.7, thrustKN: 88, controlPower: 1.15,
    fuelCapacity: 3800, fuelBurnPerSec: 3.4, maxHp: 175,
    bodyColor: "#4a5844", accentColor: "#2c3528",
    cannonName: "30mm GSh-30-2", cannonCal: 30, cannonRpm: 720, ammoCannon: 250, cannonMuzzleVel: 890,
    ordnanceName: "Kh-29T AGM / R-60M AAM / FAB-500 / S-8", ordnanceType: "missile", ammoOrdnance: 12,
    aamName: "R-60M AAM", ammoAAM: 4, agmName: "Kh-29T AGM", ammoAGM: 8,
    bombName: "FAB-500M Bomb", ammoBombs: 6, rocketName: "S-8KO 80mm Rocket", ammoRockets: 40, flaresMax: 60,
    radarName: "KOPYO-25", radarRange: 2600, radarBlindspots: [[95, 265]],
    armor: { front: 28, sideFront: 24, sideRear: 14, rear: 12, roof: 16, belly: 34, turret: 26, label: "Welded Titanium Cockpit Bathtub (24–34mm RHA)" },
    desc: "Armored Soviet ground-attack beast with titanium cockpit tub, 30mm GSh-30-2 autocannon, 6× FAB-500 bombs, 40× S-8 rockets, 8× Kh-29T AGMs & 4× R-60M AAMs!"
  },
  f15e: {
    id: "f15e", brand: "zolotoy_aero", name: 'Z-15E "Steppe Eagle"', role: "IRL Military Twin-Engine Strike Fighter",
    military: true, engineType: "afterburner", price: 410000,
    maxKmh: 1460, cruiseKmh: 1080, stallKmh: 162, takeoffKmh: 205, accel: 68,
    vneKmh: 1780, cornerKmh: 840, gLimitPos: 9.5, gLimitNeg: -3.5, energyRetention: 0.93, camDist: 25,
    turnRate: 1.32, pitchRate: 1.82, rollRate: 3.35,
    amphibious: false, retractableGear: true, vtol: false,
    wingspan: 13.1, length: 19.4, gearHeight: 2.25, passengerSeats: 1,
    emptyMassKg: 14300, wingAreaM2: 56.5, thrustKN: 258, controlPower: 1.38,
    fuelCapacity: 7800, fuelBurnPerSec: 5.2, maxHp: 145,
    bodyColor: "#47515c", accentColor: "#262d36",
    cannonName: "20mm Z-61 Rotary Cannon", cannonCal: 20, cannonRpm: 1100, ammoCannon: 510, cannonMuzzleVel: 1050,
    ordnanceName: "Z-120 AAM / Z-65 AGM / Mk.83 Bomb", ordnanceType: "missile", ammoOrdnance: 14,
    aamName: "Z-120 AAM", ammoAAM: 8, agmName: "Z-65 AGM", ammoAGM: 6,
    hasSead: true, ammoSead: 4, seadName: "AGM-88 HARM SEAD",
    bombName: "Mk.83 500kg Bomb", ammoBombs: 6, rocketName: "Hydra-70 Rocket", ammoRockets: 28, flaresMax: 80,
    radarName: "AN/APG-70", radarRange: 5400, radarBlindspots: [[115, 245]],
    armor: { front: 22, sideFront: 18, sideRear: 14, rear: 16, roof: 14, belly: 20, turret: 20, label: "Titanium-Alloy Twin-Spar Airframe (14–22mm)" },
    desc: "Iconic Mach 1.3+ twin-tail boom-and-zoom strike fighter! Twin afterburners, 20mm rotary cannon, 6× Mk.83 bombs, 28× Hydra rockets, 8× Z-120 AAMs, 6× Z-65 AGMs & 4× AGM-88 HARM SEAD!"
  },
  su34: {
    id: "su34", brand: "korshun_okb", name: 'K-34 "Utkonos" Strike Bomber', role: "IRL Military Twin-Seat Fighter-Bomber",
    military: true, engineType: "afterburner", price: 485000,
    maxKmh: 1420, cruiseKmh: 1040, stallKmh: 158, takeoffKmh: 200, accel: 64,
    vneKmh: 1680, cornerKmh: 780, gLimitPos: 8.5, gLimitNeg: -3.2, energyRetention: 0.89, camDist: 28,
    turnRate: 1.24, pitchRate: 1.70, rollRate: 2.95,
    amphibious: false, retractableGear: true, vtol: false,
    wingspan: 14.7, length: 23.3, gearHeight: 2.38, passengerSeats: 1,
    emptyMassKg: 22500, wingAreaM2: 62.0, thrustKN: 268, controlPower: 1.24,
    fuelCapacity: 11200, fuelBurnPerSec: 5.4, maxHp: 195,
    bodyColor: "#5b89a6", accentColor: "#2b4252",
    cannonName: "30mm GSh-30-1", cannonCal: 30, cannonRpm: 850, ammoCannon: 320, cannonMuzzleVel: 860,
    ordnanceName: "R-77 AAM / Kh-59 AGM / Kh-31P SEAD / FAB-500", ordnanceType: "missile", ammoOrdnance: 16,
    aamName: "R-77 Adder AAM", ammoAAM: 6, agmName: "Kh-59 Ovod AGM", ammoAGM: 10,
    hasSead: true, ammoSead: 4, seadName: "Kh-31P Anti-Radiation SEAD",
    bombName: "FAB-500M Bomb", ammoBombs: 8, rocketName: "S-8KO 80mm Rocket", ammoRockets: 40, flaresMax: 100,
    radarName: "SH-141+TAIL", radarRange: 6200, radarBlindspots: [[85, 145], [215, 275]],
    armor: { front: 34, sideFront: 28, sideRear: 18, rear: 16, roof: 20, belly: 36, turret: 30, label: "Armored Side-by-Side Titanium Cockpit (28–36mm)" },
    desc: "Legendary Frontier duckbill-nose side-by-side strike bomber! Huge 11,200L range, 8× FAB-500 bombs, 40× S-8 rockets, 6× R-77 AAMs, 10× Kh-59 AGMs & 4× Kh-31P Home-on-Jam SEAD!"
  },
  falke140: {
    id: "falke140", brand: "einheit_sky", name: 'EINHEIT-Sky "Falke-140" VTOL', role: "Savanna Military VTOL Strike Fighter",
    military: true, engineType: "afterburner", price: 560000,
    maxKmh: 1320, cruiseKmh: 980, stallKmh: 120, takeoffKmh: 155, accel: 62,
    vneKmh: 1620, cornerKmh: 720, gLimitPos: 10.0, gLimitNeg: -4.0, energyRetention: 0.87, camDist: 24,
    turnRate: 1.48, pitchRate: 1.96, rollRate: 3.45,
    amphibious: false, retractableGear: true, vtol: true,
    wingspan: 13.8, length: 17.8, gearHeight: 2.20,
    emptyMassKg: 15200, wingAreaM2: 46.0, thrustKN: 245, controlPower: 1.48,
    fuelCapacity: 6800, fuelBurnPerSec: 4.8, maxHp: 165,
    bodyColor: "#1f2937", accentColor: "#00e5ff",
    cannonName: "25mm GAU-22 Rotary", cannonCal: 25, cannonRpm: 900, ammoCannon: 360, cannonMuzzleVel: 980,
    ordnanceName: "EINHEIT AAM / AGM / JDAM", ordnanceType: "missile", ammoOrdnance: 16,
    aamName: "EINHEIT-AA Seeker", ammoAAM: 8, agmName: "EINHEIT-AG Anti-Armor", ammoAGM: 8,
    bombName: "GBU-32 450kg Bomb", ammoBombs: 4, rocketName: "Hydra-70 Rocket", ammoRockets: 20, flaresMax: 100,
    radarName: "EINHEIT-AESA", radarRange: 6800, radarBlindspots: [[140, 220]],
    armor: { front: 32, sideFront: 26, sideRear: 20, rear: 18, roof: 22, belly: 30, turret: 28, label: "Composite Stealth Titanium-Ceramic (18–32mm)" },
    desc: "Southern Defense Pact agile VTOL dogfighter! High-AoA delta turning, 4× GBU-32 bombs, 8× AAM + 8× AGM smart missiles & VTOL Hover [V]!"
  },
  f205e: {
    id: "f205e", brand: "silver_aero", name: 'Mehrzweckbomber F-205 E "Edelklinge"', role: "Dev-Exclusive Deep Penetration Strike & Air Superiority Fighter",
    military: true, devOnly: true, engineType: "afterburner", price: 0,
    maxKmh: 2880, cruiseKmh: 1680, stallKmh: 112, takeoffKmh: 145, accel: 112,
    vneKmh: 3350, cornerKmh: 1180, gLimitPos: 12.0, gLimitNeg: -5.0, energyRetention: 0.96, camDist: 28,
    turnRate: 1.48, pitchRate: 1.68, rollRate: 2.85,
    amphibious: false, retractableGear: true, vtol: true,
    wingspan: 16.4, length: 22.8, gearHeight: 2.25, passengerSeats: 1,
    emptyMassKg: 18500, wingAreaM2: 68.0, thrustKN: 440, controlPower: 1.55,
    fuelCapacity: 18500, fuelBurnPerSec: 3.8, maxHp: 420,
    bodyColor: "#1a1e24", accentColor: "#e85d1a",
    cannonName: "35mm Twin Rail-Autocannon", cannonCal: 35, cannonRpm: 1200, ammoCannon: 960,
    cannonTwin: true, cannonSimultaneous: true, cannonRail: true, cannonTracerColor: 0xff6a1a, cannonMuzzleVel: 1380,
    ordnanceName: "Edel-AA / Edel-AG / Edel-ARM SEAD / Thermobaric Bombs", ordnanceType: "missile", ammoOrdnance: 48,
    aamName: "Edel-AA Hyper-AAM", ammoAAM: 24, agmName: "Edel-AG Penetrator AGM", ammoAGM: 24,
    hasSead: true, ammoSead: 6, seadName: "Edel-ARM Hyper-SEAD",
    bombName: "Edel-1000 Heavy Bomb", ammoBombs: 8, rocketName: "Edel-120 Rail Rocket", ammoRockets: 32, flaresMax: 160,
    radarName: "EDEL-AESA MK.V", radarRange: 9200, radarBlindspots: [[166, 194]],
    armor: { front: 95, sideFront: 80, sideRear: 65, rear: 55, roof: 75, belly: 110, turret: 85, label: "Dev Stealth Titanium-Carbon Composite (55–110mm)" },
    desc: "The Silver Directive's apex Mach 2.4+ stealth strike & air-superiority sovereign (Dev-Only: Silver)! Burnt-orange stealth canopy, twin 35mm rail-autocannons, 24× Hyper-AAMs, 24× Penetrator AGMs, 6× Hyper-SEAD ARMs, 8× heavy bombs, VTOL & 160 flares!"
  },
  a140_awacs: {
    id: "a140_awacs", brand: "oblast_air", name: 'A-140M "Shmel" AWACS', role: "Airborne Early Warning, ECCM Burn-Through & MP Datalink Command",
    military: true, isAwacs: true, enginesCount: 4, engineType: "jet", price: 540000,
    maxKmh: 860, cruiseKmh: 760, stallKmh: 150, takeoffKmh: 190, accel: 34,
    vneKmh: 980, cornerKmh: 460, gLimitPos: 4.2, gLimitNeg: -1.5, energyRetention: 0.84, camDist: 62,
    turnRate: 0.78, pitchRate: 0.96, rollRate: 1.32,
    amphibious: false, retractableGear: true, vtol: false,
    wingspan: 50.5, length: 46.6, gearHeight: 4.35, passengerSeats: 10,
    emptyMassKg: 98000, wingAreaM2: 300.0, thrustKN: 470, controlPower: 0.86,
    fuelCapacity: 28000, fuelBurnPerSec: 3.4, maxHp: 390,
    bodyColor: "#cbd5e1", accentColor: "#0284c7",
    ammoCannon: 0, ammoOrdnance: 0, ammoAAM: 0, ammoAGM: 0, ammoBombs: 0, ammoRockets: 0, flaresMax: 120,
    radarName: "SHMEL-140 360° ROTODOME", radarRange: 15000, radarBlindspots: [],
    armor: { front: 26, sideFront: 22, sideRear: 18, rear: 18, roof: 18, belly: 28, turret: 20, label: "EM-Shielded Command Airframe (18–28mm)" },
    desc: "Allied Airborne Early Warning & Control jet (1:1 IRL 46.6m × 50.5m)! Spinning 360° 15km rotodome strips Bastion-140 Krasukha-4 phantom ghosts, cuts EW missile drift by 78% for all teammates within 12km, and paints priority targets [T] for allied bombers, cruisers & SPGs!"
  },
  k160_bomber: {
    id: "k160_bomber", brand: "korshun_okb", name: 'K-160 "Belyy Lebed" (Tu-160M)', role: "Supersonic Strategic Heavy Carpet Bomber & Cruise Carrier",
    military: true, isCarpetBomber: true, bombRippleInterval: 0.12, enginesCount: 4, engineType: "afterburner", price: 780000,
    maxKmh: 1620, cruiseKmh: 1120, stallKmh: 172, takeoffKmh: 215, accel: 58,
    vneKmh: 1940, cornerKmh: 760, gLimitPos: 5.5, gLimitNeg: -2.0, energyRetention: 0.91, camDist: 68,
    turnRate: 0.88, pitchRate: 1.08, rollRate: 1.65,
    amphibious: false, retractableGear: true, vtol: false,
    modelScale: 1.40, wingspan: 55.7, length: 54.1, gearHeight: 4.66, passengerSeats: 3,
    emptyMassKg: 110000, wingAreaM2: 360.0, thrustKN: 980, controlPower: 0.94,
    fuelCapacity: 32000, fuelBurnPerSec: 6.2, maxHp: 420,
    bodyColor: "#f8fafc", accentColor: "#b91c1c",
    cannonName: "", ammoCannon: 0,
    ordnanceName: "36× FAB-500 Carpet Stick / 6× Kh-101 Cruise", ordnanceType: "missile", ammoOrdnance: 6,
    aamName: "", ammoAAM: 0, agmName: "Kh-101 Standoff Cruise", ammoAGM: 6,
    bombName: "FAB-500M Carpet Stick", ammoBombs: 36, rocketName: "", ammoRockets: 0, flaresMax: 120,
    radarName: "OBZOR-K TERRAIN/STRIKE", radarRange: 9500, radarBlindspots: [[135, 225]],
    armor: { front: 34, sideFront: 28, sideRear: 22, rear: 22, roof: 24, belly: 38, turret: 26, label: "Supersonic Titanium-Alloy Strategic Airframe (22–38mm)" },
    desc: "Supersonic anti-flash white strategic carpet bomber (1:1 IRL 54.1m × 55.7m)! Hold [LMB] in BOMB mode to ripple a blistering 0.12s stick of 36× FAB-500 bombs that overwhelms Peresvet-140 Lasers, plus 6× Kh-101 standoff cruise missiles!"
  },
  k95_bomber: {
    id: "k95_bomber", brand: "korshun_okb", name: 'K-95 "Medved" (Tu-95MS Bear)', role: "Long-Range Strategic Turboprop Carpet Bomber",
    military: true, isCarpetBomber: true, bombRippleInterval: 0.14, enginesCount: 4, engineType: "prop", price: 620000,
    maxKmh: 880, cruiseKmh: 760, stallKmh: 148, takeoffKmh: 188, accel: 38,
    vneKmh: 1020, cornerKmh: 480, gLimitPos: 4.4, gLimitNeg: -1.6, energyRetention: 0.85, camDist: 64,
    turnRate: 0.82, pitchRate: 0.98, rollRate: 1.40,
    amphibious: false, retractableGear: true, vtol: false,
    modelScale: 1.22, wingspan: 50.1, length: 46.2, gearHeight: 4.02, passengerSeats: 5,
    emptyMassKg: 90000, wingAreaM2: 310.0, thrustKN: 490, controlPower: 0.88,
    fuelCapacity: 36000, fuelBurnPerSec: 3.2, maxHp: 460,
    bodyColor: "#94a3b8", accentColor: "#dc2626",
    cannonName: "", ammoCannon: 0,
    ordnanceName: "28× FAB-500 Carpet Stick / 6× Kh-55 Cruise", ordnanceType: "missile", ammoOrdnance: 6,
    aamName: "", ammoAAM: 0, agmName: "Kh-55 Standoff Cruise", ammoAGM: 6,
    bombName: "FAB-500M Carpet Stick", ammoBombs: 28, rocketName: "", ammoRockets: 0, flaresMax: 100,
    radarName: "OBZOR-MS MARITIME/STRIKE", radarRange: 8800, radarBlindspots: [[135, 225]],
    armor: { front: 32, sideFront: 26, sideRear: 22, rear: 24, roof: 22, belly: 36, turret: 24, label: "Heavy Riveted Strategic Turboprop Airframe (22–36mm)" },
    desc: "Iconic 4-engine contra-rotating NK-12 turboprop Bear (1:1 IRL 46.2m × 50.1m)! Massive endurance, high survivability, 28× FAB-500 rapid carpet-bombing rotary bay (hold [LMB]) & 6× Kh-55 cruise missiles!"
  },
  il76: {
    id: "il76", brand: "oblast_air", name: 'Oblast IL-76 "Kandid"', role: "Heavy Soviet 4-Engine Strategic Vehicle & Cargo Airlifter",
    military: false, cargoTransport: true, rampType: "rear", enginesCount: 4, engineType: "jet", price: 195000,
    maxKmh: 850, cruiseKmh: 760, stallKmh: 145, takeoffKmh: 185, accel: 30,
    vneKmh: 960, cornerKmh: 440, gLimitPos: 4.0, gLimitNeg: -1.5, energyRetention: 0.80, camDist: 44,
    turnRate: 0.72, pitchRate: 0.92, rollRate: 1.25,
    amphibious: false, retractableGear: true, vtol: false,
    wingspan: 36.0, length: 34.0, gearHeight: 3.15, passengerSeats: 18,
    emptyMassKg: 92500, wingAreaM2: 300.0, thrustKN: 470, controlPower: 0.92,
    cargoDeckY: -0.58, cargoBayZ: -1.6,
    fuelCapacity: 24000, fuelBurnPerSec: 3.6, maxHp: 340,
    bodyColor: "#dde3ea", accentColor: "#1d4ed8",
    ammoCannon: 0, ammoOrdnance: 0, ammoAAM: 0, ammoAGM: 0, ammoBombs: 0, ammoRockets: 0, flaresMax: 60,
    armor: { front: 18, sideFront: 14, sideRear: 12, rear: 12, roof: 10, belly: 20, turret: 12, label: "Heavy Pressurized Aluminum-Alloy Transport Airframe (12–20mm)" },
    desc: "Iconic Soviet 4-jet strategic airlifter! Glazed navigator's nose, T-tail, rear clamshell ramp [U] & cargo hold capable of airlifting cars, delivery trucks & tanks [V] across the Oblast!"
  },
  an225: {
    id: "an225", brand: "krasno_okb", name: 'Krasno-225 "Mechta" (KK-82060)', role: "Super-Heavy 6-Engine Strategic Airlifter — World's Largest Aircraft (1:1 IRL Scale)",
    military: false, cargoTransport: true, rampType: "nose", enginesCount: 6, engineType: "jet", price: 440000,
    maxKmh: 850, cruiseKmh: 780, stallKmh: 155, takeoffKmh: 195, accel: 28,
    vneKmh: 940, cornerKmh: 420, gLimitPos: 3.5, gLimitNeg: -1.2, energyRetention: 0.82, camDist: 86,
    turnRate: 0.56, pitchRate: 0.76, rollRate: 0.98,
    amphibious: false, retractableGear: true, vtol: false,
    wingspan: 88.4, length: 84.0, gearHeight: 4.95, passengerSeats: 24,
    emptyMassKg: 285000, wingAreaM2: 905.0, thrustKN: 1377, controlPower: 0.85,
    cargoDeckY: -1.15, cargoBayZ: 4.5,
    fuelCapacity: 48000, fuelBurnPerSec: 4.8, maxHp: 640,
    bodyColor: "#f8fafc", accentColor: "#0057b7",
    ammoCannon: 0, ammoOrdnance: 0, ammoAAM: 0, ammoAGM: 0, ammoBombs: 0, ammoRockets: 0, flaresMax: 80,
    armor: { front: 24, sideFront: 18, sideRear: 16, rear: 16, roof: 14, belly: 26, turret: 16, label: "Colossal Reinforced Widebody Airframe (16–26mm)" },
    desc: "TRUE 1:1 IRL SCALE (88.4m wingspan, 84m length, 43.35m × 6.4m × 4.4m hollow hold)! Hinged nose visor & ramp [U], twin H-tail, 6 individual D-18T turbofans & 4-section modular wings!"
  },
  mi8: {
    id: "mi8", brand: "oblast_air", name: 'Oblast M-8MT Utility Helicopter', role: "Soviet Twin-Turbine Heavy Transport & Crane Helicopter",
    military: false, isHelicopter: true, cargoTransport: true, slingTransport: true,
    slingMaxKg: 35000, slingLength: 5.8, slingAttachY: -0.78, slingAttachZ: 0.65,
    engineType: "prop", price: 115000,
    maxKmh: 260, cruiseKmh: 225, stallKmh: 0, takeoffKmh: 0, accel: 24, camDist: 26,
    turnRate: 1.45, pitchRate: 1.35, rollRate: 1.65,
    amphibious: false, retractableGear: false, vtol: true,
    wingspan: 21.3, length: 18.4, gearHeight: 2.05, passengerSeats: 16,
    fuelCapacity: 3700, fuelBurnPerSec: 1.4, maxHp: 195,
    bodyColor: "#d8e0e8", accentColor: "#d9534f",
    ammoCannon: 0, ammoOrdnance: 0, ammoAAM: 0, ammoAGM: 0, ammoBombs: 0, ammoRockets: 0, flaresMax: 40,
    armor: { front: 10, sideFront: 8, sideRear: 8, rear: 8, roof: 8, belly: 12, turret: 8, label: "Riveted Soviet Transport Airframe (8–12mm)" },
    desc: "Legendary Soviet workhorse twin-turbine crane helicopter! 5-blade main rotor, 16 passenger seats, vertical hover ([W/S] Collective, [Space] Auto-Hover) & heavy underslung cargo sling [V] capable of airlifting 1 car, truck, APC, or light/medium tank up to 35t!"
  },
  mi24: {
    id: "mi24", brand: "oblast_air", name: 'Oblast M-24P "Krokodil" Gunship', role: "Soviet Armored Flying-Tank Attack Helicopter",
    military: true, isHelicopter: true, engineType: "prop", price: 325000,
    maxKmh: 335, cruiseKmh: 280, stallKmh: 0, takeoffKmh: 0, accel: 34, camDist: 24,
    turnRate: 1.55, pitchRate: 1.50, rollRate: 1.95,
    amphibious: false, retractableGear: true, vtol: true,
    wingspan: 17.3, length: 17.5, gearHeight: 2.05, passengerSeats: 8,
    fuelCapacity: 4200, fuelBurnPerSec: 2.1, maxHp: 310,
    bodyColor: "#46543f", accentColor: "#2d3828",
    cannonName: "30mm GSh-30-2K Twin", cannonCal: 30, cannonRpm: 750, ammoCannon: 350, cannonMuzzleVel: 890,
    ordnanceName: "9M114 Shturm AGM / R-60M AAM / S-8 Rockets", ordnanceType: "missile", ammoOrdnance: 12,
    aamName: "R-60M AAM", ammoAAM: 4, agmName: "9M114 Shturm ATGM", ammoAGM: 8,
    bombName: "FAB-250 Bomb", ammoBombs: 4, rocketName: "S-8KO 80mm Rocket", ammoRockets: 40, flaresMax: 80,
    radarName: "RADUGA-SH FLIR", radarRange: 3800, radarBlindspots: [[110, 250]],
    armor: { front: 32, sideFront: 26, sideRear: 18, rear: 16, roof: 18, belly: 34, turret: 28, label: "Titanium Flying-Tank Armored Tub (18–34mm RHA)" },
    desc: "The feared Soviet 'Crocodile' Flying Tank! Faceted tandem armored cockpit, starboard twin 30mm GSh-30-2K autocannon, 40× S-8 rockets, 4× FAB-250 bombs, 8× Shturm ATGMs & 4× R-60M AAMs!"
  },
  uh60_zolotoy: {
    id: "uh60_zolotoy", brand: "zolotoy_aero", name: 'Z-60 "Nighthawk Sovereign" (Zolotoy Task Force)', role: "Western Stealth Metropolitan Tactical Police Gunship",
    military: true, isHelicopter: true, isPoliceHeli: true, engineType: "prop", price: 365000,
    maxKmh: 315, cruiseKmh: 270, stallKmh: 0, takeoffKmh: 0, accel: 36, camDist: 23,
    turnRate: 1.72, pitchRate: 1.62, rollRate: 2.15,
    amphibious: false, retractableGear: false, vtol: true,
    wingspan: 16.4, length: 15.6, gearHeight: 1.95, passengerSeats: 10,
    fuelCapacity: 4600, fuelBurnPerSec: 1.9, maxHp: 280,
    bodyColor: "#141c24", accentColor: "#10b981",
    cannonName: "20mm M197 / Twin M134", cannonCal: 20, cannonRpm: 1100, ammoCannon: 600, cannonMuzzleVel: 1030,
    ordnanceName: "Z-114 ATGM / Z-92 AAM / Hydra-70", ordnanceType: "missile", ammoOrdnance: 12,
    aamName: "Z-92 AAM", ammoAAM: 4, agmName: "Z-114 ATGM", ammoAGM: 8,
    bombName: "", ammoBombs: 0, rocketName: "Hydra-70 Rocket", ammoRockets: 28, flaresMax: 90,
    radarName: "ZTF-FLIR/AESA", radarRange: 4600, radarBlindspots: [[130, 230]],
    armor: { front: 26, sideFront: 22, sideRear: 18, rear: 16, roof: 16, belly: 28, turret: 22, label: "Aramid-Titanium Tactical Airframe (18–28mm)" },
    desc: "Flagship Western helicopter of the Zolotoy Metropolitan Task Force! Emerald-obsidian stealth livery, flashing police strobes, canted 20° tail rotor, twin rotary cannons, 28× Hydra rockets & 8× Z-114 ATGMs!"
  },
  ka52_dev: {
    id: "ka52_dev", brand: "silver_aero", name: 'Directive K-52M "Kaiman" (Silver Directive Dev)', role: "Dev-Exclusive Coaxial Stealth Reconnaissance & Heavy Attack Gunship",
    military: true, devOnly: true, isHelicopter: true, isCoaxial: true, engineType: "prop", price: 0,
    maxKmh: 385, cruiseKmh: 315, stallKmh: 0, takeoffKmh: 0, accel: 46, camDist: 23,
    turnRate: 2.15, pitchRate: 1.95, rollRate: 2.45,
    amphibious: false, retractableGear: true, vtol: true,
    wingspan: 14.5, length: 16.0, gearHeight: 1.95, passengerSeats: 2,
    fuelCapacity: 6400, fuelBurnPerSec: 1.8, maxHp: 460,
    bodyColor: "#141820", accentColor: "#dc2626",
    cannonName: "30mm Shipunov 2A42 Autocannon", cannonCal: 30, cannonRpm: 900, ammoCannon: 900, cannonMuzzleVel: 960,
    ordnanceName: "9K121 Vikhr-M Hyper-ATGM / R-73 AAM / S-8", ordnanceType: "missile", ammoOrdnance: 36,
    aamName: "R-73 Archer AAM", ammoAAM: 12, agmName: "9K121 Vikhr-M ATGM", ammoAGM: 24,
    bombName: "FAB-500M Bomb", ammoBombs: 4, rocketName: "S-8KO 80mm Rocket", ammoRockets: 40, flaresMax: 160,
    radarName: "ARBALET-52 AESA", radarRange: 6800, radarBlindspots: [[155, 205]],
    armor: { front: 58, sideFront: 46, sideRear: 36, rear: 32, roof: 38, belly: 64, turret: 48, label: "Dev-Grade Ceramic-Titanium Coaxial Armor (32–64mm)" },
    desc: "Dev-Exclusive Directive K-52M Kaiman! True contra-rotating coaxial twin 3-blade rotors (zero tail rotor!), 30mm 2A42 autocannon, 40× S-8 rockets, 24× Vikhr-M ATGMs & 12× R-73 AAMs!"
  }
};
KK.PLANE_ORDER = ["an2", "pelikan", "sokol700", "il76", "a140_awacs", "an225", "an225_mil", "mi8", "mi24", "uh60_zolotoy", "ka52_dev", "su25", "f15e", "su34", "k95_bomber", "k160_bomber", "falke140", "f205e"];

// ============================================================================
// v25.5 RANKS (50 TIERS ACROSS 5 ERAS WITH REAL PERKS & CASH BONUSES) & ACHIEVEMENTS
// ============================================================================
KK.RANKS = (function build50Ranks() {
  const tierDefs = [
    // Levels 1..10: Oblast Frontier
    { max: 2,  title: "Oblast Rookie",         badge: "🥉", color: "#94a3b8" },
    { max: 4,  title: "Mud Runner",            badge: "🛞", color: "#a3e635" },
    { max: 6,  title: "Bridge Crosser",        badge: "🌉", color: "#4ade80" },
    { max: 8,  title: "Frontier Courier",      badge: "📦", color: "#34d399" },
    { max: 10, title: "Kamenka Hauler",        badge: "🚛", color: "#2dd4bf" },
    // Levels 11..20: Taiga & Highway
    { max: 12, title: "Convoy Specialist",     badge: "🚚", color: "#22d3ee" },
    { max: 14, title: "Taiga Pathfinder",      badge: "🌲", color: "#38bdf8" },
    { max: 16, title: "Desert Raider",         badge: "🏜", color: "#60a5fa" },
    { max: 18, title: "Alpine Mountaineer",    badge: "🏔", color: "#818cf8" },
    { max: 20, title: "Zolotoy Highway Ace",   badge: "🏎", color: "#a78bfa" },
    // Levels 21..30: Sea & Sky
    { max: 22, title: "Barge Quartermaster",   badge: "⚓", color: "#38bdf8" },
    { max: 24, title: "Archipelago Captain",   badge: "🚢", color: "#0ea5e9" },
    { max: 26, title: "Bush Pilot",            badge: "🛩", color: "#fbbf24" },
    { max: 28, title: "Tropika Navigator",     badge: "🌴", color: "#f59e0b" },
    { max: 30, title: "Sky & Sea Commander",   badge: "✈", color: "#fb923c" },
    // Levels 31..40: Heavy Combat & Cryptids
    { max: 32, title: "Storm Chaser",          badge: "🌀", color: "#fb923c" },
    { max: 34, title: "Cryptid Stalker",       badge: "🎯", color: "#f97316" },
    { max: 36, title: "Iron Ring Veteran",     badge: "🛡", color: "#ef4444" },
    { max: 38, title: "Armor Commander",       badge: "⚔", color: "#e879f9" },
    { max: 40, title: "Site-140 Survivor",     badge: "☢", color: "#c084fc" },
    // Levels 41..50: Silver Directive Elite
    { max: 42, title: "Wing Commander",        badge: "🦅", color: "#f43f5e" },
    { max: 44, title: "Directive Vanguard",    badge: "⭐", color: "#fb7185" },
    { max: 46, title: "Silver Directive Ace",  badge: "🌟", color: "#f59e0b" },
    { max: 48, title: "Archipelago Marshal",   badge: "🎖", color: "#facc15" },
    { max: 50, title: "Supreme Oblast Legend", badge: "👑", color: "#ffd166" }
  ];
  const milestoneCash = { 5: 6000, 10: 15000, 15: 25000, 20: 35000, 25: 50000, 30: 65000, 35: 80000, 40: 95000, 45: 115000, 50: 150000 };
  const out = [];
  for (let lvl = 1; lvl <= 50; lvl++) {
    const t = tierDefs.find((d) => lvl <= d.max) || tierDefs[tierDefs.length - 1];
    const xp = (lvl === 1) ? 0 : (lvl === 2 ? 200 : (lvl === 50 ? 250000 : Math.round((Math.pow(lvl - 1, 2.05) * 86) / 50) * 50));
    const contractBonus = (lvl === 1) ? 0 : +(Math.min(0.75, ((lvl - 1) / 49) * 0.75)).toFixed(2);
    const discount = (lvl <= 2) ? 0 : +(Math.min(0.40, ((lvl - 2) / 48) * 0.40)).toFixed(2);
    const cashBonus = (lvl === 1) ? 0 : (milestoneCash[lvl] || (1200 + lvl * 450));
    const perk = (lvl === 1)
      ? "Starter M91 Frontier Rifle • Rookie Insurance (-50% Repairs/Fuel thru Lv 5)"
      : `+${Math.round(contractBonus * 100)}% Contracts${discount > 0 ? ` • -${Math.round(discount * 100)}% Costs` : ""} • +$${cashBonus.toLocaleString()} Rank Bonus`;
    out.push({ level: lvl, xp, title: t.title, badge: t.badge, color: t.color, contractBonus, discount, cashBonus, perk });
  }
  return out;
})();

KK.ACHIEVEMENTS = [
  // Aviation (v19.0)
  { id: "first_flight",     cat: "Aviation",    name: "Cleared for Takeoff",   icon: "🛫", xp: 180, cash: 5000,  desc: "Lift off from any airstrip in an aircraft." },
  { id: "butter_landing",   cat: "Aviation",    name: "Butter Landing",        icon: "🛬", xp: 240, cash: 7500,  desc: "Touch down smoothly after reaching 60m+ altitude." },
  { id: "water_skimmer",    cat: "Aviation",    name: "Water Skimmer",         icon: "🌊", xp: 260, cash: 8000,  desc: "Land the Pelikan Floatplane on open water." },
  { id: "supersonic",       cat: "Aviation",    name: "Sound Barrier Shattered",icon: "⚡", xp: 400, cash: 18000, desc: "Break Mach 1 (1,225+ km/h) in a military jet." },
  { id: "sky_artist",       cat: "Aviation",    name: "Sky Painter",           icon: "🌈", xp: 140, cash: 3500,  desc: "Activate colored aerobatic smoke [,] in flight." },
  { id: "flare_show",       cat: "Aviation",    name: "Angel Wings",           icon: "🎇", xp: 160, cash: 4000,  desc: "Deploy countermeasure flares [B] in a military warplane." },
  { id: "vtol_ace",         cat: "Aviation",    name: "Hover Ace",             icon: "🛸", xp: 300, cash: 12000, desc: "Engage VTOL Hover Mode [V] in the Falke-140." },
  { id: "burj_flyby",       cat: "Aviation",    name: "Tower Buzz",            icon: "🏙", xp: 320, cash: 15000, desc: "Fly past the 828m Burj Mahiba spire in Zolotoy City." },
  { id: "air_strike",       cat: "Aviation",    name: "Danger Close",          icon: "🎯", xp: 350, cash: 16000, desc: "Fire autocannon or missiles from a military warplane." },
  // Exploration & Driving
  { id: "first_delivery",   cat: "Driving",     name: "First Haul",            icon: "📦", xp: 150, cash: 3000,  desc: "Complete your first cargo delivery contract." },
  { id: "veteran_hauler",   cat: "Driving",     name: "Oblast Logistics",      icon: "🚛", xp: 420, cash: 15000, desc: "Complete 5 delivery contracts." },
  { id: "speed_demon",      cat: "Driving",     name: "200 km/h Autobahn",     icon: "🏎", xp: 220, cash: 6000,  desc: "Hit 200+ km/h on land." },
  { id: "island_hopper",    cat: "Exploration", name: "Island Hopper",         icon: "🏝", xp: 300, cash: 10000, desc: "Visit at least 3 distinct islands of the archipelago." },
  { id: "archipelago_tour", cat: "Exploration", name: "Master Explorer",       icon: "🧭", xp: 600, cash: 30000, desc: "Visit 6 or more islands across the 200 km map." },
  { id: "zolotoy_airport",  cat: "Exploration", name: "Zolotoy International", icon: "✈", xp: 200, cash: 6000,  desc: "Arrive at the massive Zolotoy International Airport." },
  { id: "stash_hunter",     cat: "Exploration", name: "Treasure Raider",       icon: "💰", xp: 240, cash: 5000,  desc: "Claim any secret treasure stash landmark." },
  // Combat & Character
  { id: "mosin_shot",       cat: "Combat",      name: "Frontier Marksman",     icon: "🔫", xp: 140, cash: 3000,  desc: "Equip a firearm from [E] Inventory and fire a shot." },
  { id: "armory_collector", cat: "Combat",      name: "Oblast Armory",         icon: "🧰", xp: 320, cash: 12000, desc: "Own 3 or more firearms from the Town Gun Shop." },
  { id: "armor_inspector",  cat: "Combat",      name: "Ballistics Analyst",    icon: "🛡", xp: 120, cash: 2500,  desc: "Inspect vehicle or aircraft armor with [;]." },
  { id: "social_emote",     cat: "Social",      name: "Friendly Courier",      icon: "👋", xp: 100, cash: 2000,  desc: "Perform an on-foot emote via the Radial Circle." },
  // Naval & Wealth
  { id: "sea_captain",      cat: "Naval",       name: "Sea Captain",           icon: "⚓", xp: 200, cash: 6000,  desc: "Take the helm of any boat or hovercraft." },
  { id: "collector_fleet",  cat: "Wealth",      name: "Garage Mogul",          icon: "🔑", xp: 360, cash: 15000, desc: "Own 4 or more vehicles in your fleet." },
  { id: "air_baron",        cat: "Wealth",      name: "Aviation Baron",        icon: "🛩", xp: 500, cash: 25000, desc: "Own 3 or more aircraft in your Hangar." },
  { id: "millionaire",      cat: "Wealth",      name: "Savanna Tycoon",        icon: "💎", xp: 750, cash: 50000, desc: "Hold $1,000,000 or more in cash." },
  // v20.0 Oblast Pursuit Mayhem, Militsiya Pursuits, Heists & Survival (18 New Achievements!)
  { id: "wanted_1",         cat: "Outlaw",      name: "Oblast Troublemaker",   icon: "🚨", xp: 120, cash: 2000,  desc: "Attract your first Soviet Militsiya Wanted Star (★)." },
  { id: "wanted_3",         cat: "Outlaw",      name: "OMON Most Wanted",      icon: "🚓", xp: 260, cash: 6500,  desc: "Escalate to a 3-Star (★★★) OMON VTR-80 pursuit." },
  { id: "wanted_5",         cat: "Outlaw",      name: "Public Enemy #1",       icon: "☠️", xp: 550, cash: 22000, desc: "Reach maximum 5-Star (★★★★★) heat and summon the Spetsnaz K-72B!" },
  { id: "escape_militia",   cat: "Outlaw",      name: "Ghost of the Oblast",   icon: "💨", xp: 240, cash: 7500,  desc: "Successfully outrun and evade an active Soviet Militsiya pursuit." },
  { id: "pay_n_spray",      cat: "Outlaw",      name: "Fresh Coat, New Identity",icon: "🎨", xp: 180, cash: 4000, desc: "Clear an active Wanted Level by respraying your car at a Town Garage." },
  { id: "first_holdup",     cat: "Outlaw",      name: "Armory Bandit",         icon: "💰", xp: 300, cash: 9000,  desc: "Complete a Village Armory Vault Holdup [H] and bag the cash." },
  { id: "heist_master",     cat: "Outlaw",      name: "Mastermind of Kamenka", icon: "🏦", xp: 620, cash: 28000, desc: "Complete 3 Village Armory Vault Holdups." },
  { id: "cop_breaker",      cat: "Combat",      name: "Cruiser Crusher",       icon: "💥", xp: 200, cash: 5000,  desc: "Disable a pursuing Soviet Militsiya Sushizi Kimo." },
  { id: "btr_killer",       cat: "Combat",      name: "BTR Buster",            icon: "🔥", xp: 360, cash: 14000, desc: "Destroy an armored OMON VTR-80 patrol vehicle." },
  { id: "tank_duelist",     cat: "Combat",      name: "Spetsnaz Slayer",       icon: "🛡️", xp: 680, cash: 32000, desc: "Disable a 5-Star Spetsnaz K-72B Tank Interceptor!" },
  { id: "bounty_hunter",    cat: "Combat",      name: "Oblast Bounty Hunter",  icon: "🎯", xp: 340, cash: 12000, desc: "Claim a live Multiplayer Bounty on another driver." },
  { id: "pvp_marksman",     cat: "Combat",      name: "Duelist of the Steppe", icon: "⚔️", xp: 280, cash: 8500,  desc: "Eliminate another player in multiplayer combat." },
  { id: "insane_stunt",     cat: "Driving",     name: "Gravity Optional",      icon: "🚀", xp: 260, cash: 8000,  desc: "Land a massive 40m+ Insane Stunt Jump in any vehicle." },
  { id: "skydiver_ace",     cat: "Aviation",    name: "Airborne Desantnik",    icon: "🪂", xp: 220, cash: 6500,  desc: "Eject mid-flight and touch down safely under your parachute canopy." },
  { id: "shell_shocked",    cat: "Survival",    name: "Ears Still Ringing",    icon: "🔔", xp: 150, cash: 3000,  desc: "Survive a close-range blast or bullet crack with tinnitus shell shock." },
  { id: "wasted_first",     cat: "Survival",    name: "Clinic Regular",        icon: "🏥", xp: 100, cash: 1500,  desc: "Experience your first WASTED ragdoll recovery at an Oblast Garage." },
  { id: "busted_first",     cat: "Survival",    name: "Hands Behind Your Back",icon: "⛓️", xp: 100, cash: 1500,  desc: "Get cornered and BUSTED by the Soviet Militsiya." },
  { id: "self_sabotage",    cat: "Survival",    name: "Check Your Safety!",    icon: "🛞", xp: 140, cash: 2500,  desc: "Accidentally shoot out a tire on your own parked vehicle." },
  // Bastion-140 Rogue AI Fortress Raid
  { id: "fortress_sight",   cat: "Fortress",    name: "Into the Hornet's Nest",icon: "☠️", xp: 220, cash: 6000,  desc: "Enter the contested airspace or waters of Bastion-140 AI Fortress." },
  { id: "fortress_sam",     cat: "Fortress",    name: "Wild Weasel",           icon: "🚀", xp: 380, cash: 14000, desc: "Destroy a Bastion-140 SAM Missile Battery." },
  { id: "fortress_aa",      cat: "Fortress",    name: "Flak Suppressor",       icon: "🔫", xp: 300, cash: 10000, desc: "Destroy a Bastion-140 AA Autocannon Tower." },
  { id: "fortress_coast",   cat: "Fortress",    name: "Shore Bombardment",     icon: "💣", xp: 360, cash: 12500, desc: "Destroy a Bastion-140 Heavy Coastal Artillery Gun." },
  { id: "fortress_drone",   cat: "Fortress",    name: "Drone Swatter",         icon: "🛸", xp: 340, cash: 12000, desc: "Shoot down a patrolling Bastion-140 AI UCAV Combat Drone." },
  { id: "fortress_clear",   cat: "Fortress",    name: "Citadel Breaker",       icon: "🏰", xp: 900, cash: 65000, desc: "Neutralize all 15 defense installations on Bastion-140!" },
  { id: "fortress_gold",    cat: "Fortress",    name: "Seven Million in Gold", icon: "🏆", xp: 2000, cash: 150000, desc: "Extract the $7,000,000 Gold Bullion Vault from Bastion-140 Iron Citadel!" }
];

// ============================================================================
// HITCHABLE TRAILERS (Press [1] to Hitch / Unhitch, or spawn at Dock/Garage!)
// ============================================================================
