// Writes the document of a saved run again with another tag for the
// foreign-language turns (@@(조) → @@(이)). No model call.
//
//   bun previewgen/tools/retag.ts <out dir> <id> <template .hwpx> <old tag> <new tag>
//
// Use it for a run whose watch step had the wrong language (see --language in
// run.ts). The lines come from <id>_preview_work/preview.json; the text file,
// the HWPX and preview.json are written again, and the files of the layout by
// camera file when the run made them. windows.json keeps the old tag: a later
// run of run.ts on these windows gives the old tag again.
//
// The template must be a .hwpx file. For a run with a .hwp template, give
// <id>_preview_work/template.hwpx, the converted file of that run.
import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";
import { HOUSE_STYLE } from "../assemble";
import { clipRows } from "../cliplayout";
import type { PreviewLine } from "../gt";
import { documentRows, writeHwpx, writeTxt } from "../write";

const [outDir, id, template, from, to] = process.argv.slice(2);
if (!outDir || !id || !template || !from || !to) {
  console.error("Usage: bun previewgen/tools/retag.ts <out dir> <id> <template .hwpx> <old tag> <new tag>");
  process.exit(1);
}
const workDir = path.join(outDir, `${id}_preview_work`);
if (!template.endsWith(".hwpx")) {
  console.error(`The template must be a .hwpx file, and "${template}" is not one. For a run with a .hwp template, give ${path.join(workDir, "template.hwpx")}, the converted file of that run.`);
  process.exit(1);
}
const file = path.join(workDir, "preview.json");
const saved = JSON.parse(fs.readFileSync(file, "utf-8")) as { duration: number; persons?: Parameters<typeof clipRows>[4]; lines: PreviewLine[] };
let changed = 0;
for (const l of saved.lines) {
  if (l.kind === "foreign" && l.lang === from) {
    l.lang = to;
    changed++;
  }
}
const rows = documentRows(id, saved.lines, saved.duration, HOUSE_STYLE);
const base = path.join(outDir, `${id}_preview`);
/** Writes the HWPX and checks that it is a sound archive, as run.ts does. */
const hwpx = (r: typeof rows, out: string) => {
  writeHwpx(r, template, out);
  execFileSync("unzip", ["-tq", out], { stdio: ["ignore", "ignore", "inherit"] });
};
writeTxt(rows, `${base}.txt`);
hwpx(rows, `${base}.hwpx`);
// The layout by camera file (--by-camera-file of run.ts) has the same turns: without this step it keeps the old tag.
const byFile = `${base}_by_camera_file`;
const hasByFile = fs.existsSync(`${byFile}.txt`);
if (hasByFile) {
  const cuts = JSON.parse(fs.readFileSync(path.join(workDir, "windows.json"), "utf-8")).cuts as number[];
  const clip = clipRows(id, saved.lines, cuts, saved.duration, saved.persons ?? []);
  writeTxt(clip, `${byFile}.txt`);
  if (fs.existsSync(`${byFile}.hwpx`)) hwpx(clip, `${byFile}.hwpx`);
}
fs.writeFileSync(file, JSON.stringify(saved, null, 1));
console.log(`${id}: ${changed} foreign-language turns from @@(${from}) to @@(${to}); written: ${base}.txt and .hwpx${hasByFile ? `, ${byFile}.txt${fs.existsSync(`${byFile}.hwpx`) ? " and .hwpx" : ""}` : ""}`);
