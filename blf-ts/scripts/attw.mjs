// Runs @arethetypeswrong/cli on the packed package. attw cannot expand the
// wildcard subpath exports ("./haloreach/*", ...), so every build module in
// src/versions/<game>/<build>.ts is passed as an explicit entry point.
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const versionsDir = join(root, "src", "versions");
const TS_EXT = /\.ts$/;

const entrypoints = [];
for (const game of readdirSync(versionsDir).sort()) {
  for (const file of readdirSync(join(versionsDir, game)).sort()) {
    if (TS_EXT.test(file) && !file.endsWith(".test.ts")) {
      entrypoints.push(`./${game}/${file.replace(TS_EXT, "")}`);
    }
  }
}

// The CLI does not export its entry file, so run it from node_modules.
const attw = join(
  root,
  "node_modules",
  "@arethetypeswrong",
  "cli",
  "dist",
  "index.js"
);
const { status } = spawnSync(
  process.execPath,
  [
    attw,
    "--pack",
    ".",
    "--exclude-entrypoints",
    ...exportWildcards(),
    "--include-entrypoints",
    ...entrypoints,
  ],
  { cwd: root, stdio: "inherit" }
);
process.exit(status ?? 1);

function exportWildcards() {
  return readdirSync(versionsDir)
    .sort()
    .map((game) => `./${game}/*`);
}
