// Writes the document of a saved run again with another tag for the
// foreign-language turns (@@(조) → @@(이)). No model call.
//
//   bun previewgen/tools/retag.ts <out dir> <id> <template .hwpx> <old tag> <new tag>
//
// Use it for a run whose watch step had the wrong language (see --language in
// run.ts). The lines come from <id>_preview_work/preview.json; the text file,
// the HWPX and preview.json are written again. windows.json keeps the old tag:
// a later run of run.ts on these windows gives the old tag again.
import fs from "fs";
import path from "path";
import { HOUSE_STYLE } from "../assemble";
import type { PreviewLine } from "../gt";
import { documentRows, writeHwpx, writeTxt } from "../write";

const [outDir, id, template, from, to] = process.argv.slice(2);
if (!outDir || !id || !template || !from || !to) {
  console.error("Usage: bun previewgen/tools/retag.ts <out dir> <id> <template .hwpx> <old tag> <new tag>");
  process.exit(1);
}
const file = path.join(outDir, `${id}_preview_work`, "preview.json");
const saved = JSON.parse(fs.readFileSync(file, "utf-8")) as { duration: number; lines: PreviewLine[] };
let changed = 0;
for (const l of saved.lines) {
  if (l.kind === "foreign" && l.lang === from) {
    l.lang = to;
    changed++;
  }
}
const rows = documentRows(id, saved.lines, saved.duration, HOUSE_STYLE);
const base = path.join(outDir, `${id}_preview`);
writeTxt(rows, `${base}.txt`);
writeHwpx(rows, template, `${base}.hwpx`);
fs.writeFileSync(file, JSON.stringify(saved, null, 1));
console.log(`${id}: ${changed} foreign-language turns from @@(${from}) to @@(${to}); written: ${base}.txt and .hwpx`);
