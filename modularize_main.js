const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = process.cwd();
fs.mkdirSync(path.join(ROOT, "js/core"), { recursive: true });

const mainLines = fs.readFileSync("js/main.js", "utf8").split("\n");

// Helper: convert class method blocks (2-space indented `async name(...) {` or `name(...) {`) into object-literal methods separated by commas
function toProtoObjectMethods(sliceLines) {
  const out = [];
  for (let i = 0; i < sliceLines.length; i++) {
    const line = sliceLines[i];
    // If this line starts a top-level class method (2-space indent) and isn't the first method in the chunk, add a comma to the previous closing brace
    if (/^  (?:async\s+)?[a-zA-Z0-9_$]+\s*\([^)]*\)\s*\{/.test(line)) {
      for (let j = out.length - 1; j >= 0; j--) {
        if (out[j].trim() === "" || out[j].trim().startsWith("//")) continue;
        if (/^  \}/.test(out[j]) && !out[j].trim().endsWith(",")) {
          out[j] = out[j].replace(/^  \}/, "  },");
        }
        break;
      }
    }
    out.push(line);
  }
  return out.join("\n");
}

// 1. js/core/game_boot.js (L1..L902, closing KK.Game class cleanly)
const bootLines = mainLines.slice(0, 902);
fs.writeFileSync("js/core/game_boot.js", `${bootLines.join("\n")}\n};\n`, "utf8");

// 2. Prototype chunks (0-based inclusive start, exclusive end)
const chunks = [
  { file: "js/core/session_and_tutorial.js", start: 902,   end: 2056,  title: "TUTORIAL, SAVES, AVATAR & INFANTRY WEAPONS" },
  { file: "js/core/input_and_boarding.js",   start: 2056,  end: 3753,  title: "INPUT BINDINGS, ON-FOOT, BOARDING, WINCH & CARGO" },
  { file: "js/core/garage_and_world_ops.js", start: 3753,  end: 7015,  title: "GARAGE, TUNING, WANTED/POLICE, CONTRACTS & SLEEP" },
  { file: "js/core/combat_and_ballistics.js",start: 7015,  end: 10061, title: "ARMOR, BALLISTICS, CANNONS & SPECIAL WORLD EVENTS" },
  { file: "js/core/game_loop.js",            start: 10061, end: 13046, title: "MAIN SIMULATION LOOP, HUD PROMPTS & CAMERA" }
];

for (const ch of chunks) {
  const body = toProtoObjectMethods(mainLines.slice(ch.start, ch.end));
  const code = `// ============================================================================
// KRASNO-KAMENKA — ${ch.title}
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.Game.prototype, {
${body}
});
`;
  fs.writeFileSync(ch.file, code, "utf8");
}

// 3. Slim entry point js/main.js (L13048..end)
const entryTail = mainLines.slice(13047).join("\n");
const slimMain = `// ============================================================================
// KRASNO-KAMENKA — APPLICATION ENTRY POINT
// Core modules live in js/core/*.js
// ============================================================================
${entryTail}
`;
fs.writeFileSync("js/main.js", slimMain, "utf8");

// 4. Syntax-check every generated file with node --check
const allFiles = [
  "js/core/game_boot.js",
  ...chunks.map(c => c.file),
  "js/main.js"
];
for (const f of allFiles) {
  execFileSync(process.execPath, ["--check", path.join(ROOT, f)]);
}
console.log(`Syntax check passed for all ${allFiles.length} core files!`);

// 5. Update index.html to load js/core/* right before js/main.js
let html = fs.readFileSync("index.html", "utf8");
const verMatch = html.match(/config\.js(\?v=[^"'\s>]+)/);
const ver = verMatch ? verMatch[1] : "";

const coreTags = [
  `  <script src="js/core/game_boot.js${ver}"></script>`,
  ...chunks.map(c => `  <script src="${c.file}${ver}"></script>`)
].join("\n");

html = html.replace(
  /(^[ \t]*<script\b[^>]*\bsrc=["']js\/main\.js[^"']*["'][^>]*><\/script>)/m,
  `${coreTags}\n$1`
);
fs.writeFileSync("index.html", html, "utf8");
console.log("index.html updated! js/main.js is now 15 lines.");
