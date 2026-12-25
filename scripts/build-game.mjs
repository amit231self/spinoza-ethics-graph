/* Build the released game into dist-game/.
   Single source of truth: the shared corpus parser, src/data/trails.json and the game/ folder.
   Output is static: HTML, CSS, JS, fonts, generated data.js and version.js. */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { buildDataset } from "./corpus-parser.mjs";

const fromRoot = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const sourceDir = fromRoot("game");
const outDir = resolve(fromRoot("dist-game"));
if (!outDir.endsWith("/dist-game")) throw new Error(`Refusing to clean unexpected output path: ${outDir}`);

// 1. Version
const { version } = JSON.parse(readFileSync(resolve(sourceDir, "version.json"), "utf8"));
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`game/version.json has an invalid version: ${version}`);

// 2. Static assets (HTML, CSS, JS, fonts, icons, headers, robots, sitemap)
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
cpSync(sourceDir, outDir, { recursive: true });

// 3. Generated data: the real corpus and trails, shared with the explorer
const dataset = buildDataset(readFileSync(fromRoot("corpus/ethics-elwes.txt"), "utf8"));
const trails = JSON.parse(readFileSync(fromRoot("src/data/trails.json"), "utf8"));
writeFileSync(resolve(outDir, "data.js"), `window.GARDEN_DATA = ${JSON.stringify({ corpus: dataset, trails })};\n`);
writeFileSync(resolve(outDir, "version.js"), `window.GARDEN_VERSION = ${JSON.stringify(version)};\n`);

// 4. Summary
const { nodes, edges, mentions } = dataset;
const counts = dataset.meta.counts.byType;
const bytes = (name) => statSync(resolve(outDir, name)).size;
console.log(`Built Garden of Reasons v${version} into dist-game/`);
console.log(`  data.js: ${nodes.length} nodes, ${edges.length} edges, ${mentions.length} mentions, ${trails.length} trails (${(bytes("data.js") / 1024).toFixed(0)} KB)`);
console.log(`  types: ${JSON.stringify(counts)}`);
console.log(`  version.js: ${version} | index.html: ${bytes("index.html")} B | game.js: ${(bytes("game.js") / 1024).toFixed(1)} KB`);
if (!existsSync(resolve(outDir, "og-cover.png"))) console.warn("  warning: og-cover.png is missing");
