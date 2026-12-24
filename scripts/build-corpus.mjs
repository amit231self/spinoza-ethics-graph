import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { buildDataset, serializeDataset } from "./corpus-parser.mjs";

const fromRoot = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

try {
  const { values } = parseArgs({
    options: { out: { type: "string" }, overrides: { type: "string" } },
  });
  const out = values.out ? resolve(values.out) : fromRoot("public/data/ethics.json");
  // undefined keeps the committed overrides.
  const overrides = values.overrides
    ? JSON.parse(readFileSync(resolve(values.overrides), "utf8"))
    : undefined;
  const source = readFileSync(fromRoot("corpus/ethics-elwes.txt"), "utf8");
  const dataset = buildDataset(source, overrides);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, serializeDataset(dataset));
  const { nodes, byType } = dataset.meta.counts;
  console.log(`Wrote ${nodes} nodes: ${JSON.stringify(byType)}`);
  const { unresolved, overrides: applied, counts } = dataset.meta.audit;
  console.log(
    `Citation audit: ${unresolved.length} unresolved citations, ${counts.nodes} nodes, ` +
      `${counts.citations} citations, ${counts.proofEdges} proof edges, ` +
      `${counts.sequenceEdges} sequence edges, ${counts.mentions} mentions, ` +
      `${counts.selfReferences} self-references, ${applied.length} overrides applied`,
  );
  for (const { source: id, token, occurrence, target, reason } of applied) {
    console.log(`  override ${id} "${token}" (occurrence ${occurrence}) -> ${target}: ${reason}`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
