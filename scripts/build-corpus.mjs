import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { buildDataset, serializeDataset } from "./corpus-parser.mjs";

const fromRoot = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

try {
  const { values } = parseArgs({ options: { out: { type: "string" } } });
  const out = values.out ? resolve(values.out) : fromRoot("public/data/ethics.json");
  const dataset = buildDataset(readFileSync(fromRoot("corpus/ethics-elwes.txt"), "utf8"));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, serializeDataset(dataset));
  const { nodes, byType } = dataset.meta.counts;
  console.log(`Wrote ${nodes} nodes: ${JSON.stringify(byType)}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
