#!/usr/bin/env node
// Fast syntax checker for all JS files in krasno-kamenka (Bonus Idea #1)
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const jsDir = path.join(root, "js");
let checked = 0;
let failed = 0;

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === "vendor" || ent.name === "site140_entity") continue;
      walk(full);
    } else if (ent.name.endsWith(".js")) {
      checked++;
      try {
        execFileSync(process.execPath, ["--check", full], { stdio: "pipe" });
      } catch (err) {
        failed++;
        console.error("SYNTAX ERROR:", path.relative(root, full));
        console.error(err.stderr ? err.stderr.toString() : err.message);
      }
    }
  }
}

walk(jsDir);
if (failed > 0) {
  console.error(`\nFAILED: ${failed} of ${checked} JS files have syntax errors.`);
  process.exit(1);
}
console.log(`ALL ${checked} JS FILES PASSED SYNTAX CHECK.`);
