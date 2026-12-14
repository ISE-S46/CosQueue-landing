import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const distDir = resolve("dist");

assert.ok(existsSync(resolve(distDir, "index.html")), "dist/index.html must exist");

const html = readFileSync(resolve(distDir, "index.html"), "utf8");
assert.ok(html.length > 0, "dist/index.html must not be empty");

console.log("check-dist: OK");
