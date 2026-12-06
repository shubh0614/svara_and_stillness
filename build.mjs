// Builds the site into dist/: renders index.html from content/*.json and copies static files.
// Cloudflare Pages runs this on every push (build command: node build.mjs, output: dist).
// Locally: node build.mjs, then open dist/ with any static server.

import { readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync, cpSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { renderPage } from "./src/page.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, "dist");

const content = {};
for (const file of readdirSync(join(root, "content"))) {
  if (file.endsWith(".json")) {
    content[file.slice(0, -5)] = JSON.parse(readFileSync(join(root, "content", file), "utf8"));
  }
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out);

for (const item of ["css", "js", "images", "admin", "favicon.svg", "robots.txt", "sitemap.xml", "_headers"]) {
  const from = join(root, item);
  if (existsSync(from)) cpSync(from, join(out, item), { recursive: true });
}

writeFileSync(join(out, "index.html"), renderPage(content));
console.log("Built dist/index.html");
