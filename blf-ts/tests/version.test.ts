import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { version } from "../src/version";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("version", () => {
  it("matches package.json (run node scripts/write-version.mjs)", () => {
    const pkg = JSON.parse(
      readFileSync(path.join(root, "package.json"), "utf8")
    );
    expect(version).toBe(pkg.version);
  });
});
