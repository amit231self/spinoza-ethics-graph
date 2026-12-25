import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

test("project metadata and scripts are present", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.name, "spinoza-ethics-graph");
  assert.equal(pkg.license, "MIT");
  for (const script of ["dev", "build", "preview", "test", "test:e2e", "deploy"]) {
    assert.equal(typeof pkg.scripts[script], "string", `missing script: ${script}`);
  }
});

test("Wrangler serves the Vite build directory", () => {
  const config = JSON.parse(read("wrangler.jsonc"));
  assert.equal(config.name, "spinoza-ethics-graph");
  assert.equal(config.assets.directory, "./dist");
  assert.match(read("package.json"), /wrangler(?:@\d+\.\d+\.\d+)? deploy/);
});

test("licensing, attribution, and project contract files exist", () => {
  for (const path of [
    "LICENSE",
    "README.md",
    "THIRD_PARTY_NOTICES.md",
    ".kata/project.json",
    ".github/workflows/ci.yml",
    "openspec/changes/archive/2026-12-24-build-ethics-explorer/design.md",
  ]) {
    assert.ok(existsSync(new URL(path, root)), `missing file: ${path}`);
  }
  assert.match(read("LICENSE"), /MIT License/);
  assert.match(read("THIRD_PARTY_NOTICES.md"), /Project Gutenberg/);
});
