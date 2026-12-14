#!/usr/bin/env node
// Builds the .pok files and the catalogue (index.json) from the readable sources poks/<id>/pok.json.
//   node scripts/build.mjs           writes the files
//   node scripts/build.mjs --check   checks that what is committed matches the sources (for reviews)
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { lint } from "./lint.mjs";

const check = process.argv.includes("--check");
const root = new URL("..", import.meta.url).pathname;
const reviewed = new Set(JSON.parse(readFileSync(`${root}reviewed.json`, "utf8")).ids);
const TYPES = ["assistant", "researcher", "writer", "organizer", "leader", "skeptic", "mentor", "companion"];
const errors = [];
const wrong = (id, message) => errors.push(`${id}: ${message}`);
const files = new Map();
const entries = [];

for (const id of readdirSync(`${root}poks`, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
  const pok = JSON.parse(readFileSync(`${root}poks/${id}/pok.json`, "utf8"));
  if (pok.id !== id || !/^[a-z0-9][a-z0-9-]{0,60}$/.test(id)) wrong(id, "the id must be the folder's name (lowercase letters, digits, dashes)");
  if (!pok.author || String(pok.author).length > 40) wrong(id, "author missing or too long");
  if (!TYPES.includes(pok.config?.type)) wrong(id, `config.type must be one of: ${TYPES.join(", ")}`);
  const missions = pok.missions ?? [];
  if (missions.length > 5) wrong(id, "5 missions at most");
  for (const m of missions) {
    if (!m.title || !m.task || !(m.every_hours || /^\d{1,2}:\d{2}$/.test(m.time ?? ""))) wrong(id, `incomplete mission: ${m.title ?? "?"}`);
  }
  // Only what the installation needs goes in the file: nothing else can slip in.
  const { type, color, shape, eyes, mouth, pattern, accessory, banner } = pok.config ?? {};
  function pack(words, file, label) {
    const { name, description, prompt } = words;
    if (!description || description.length > 400) wrong(label, "description missing or too long (400 characters)");
    if (!name || name.length > 32) wrong(label, "name missing or too long");
    if (!prompt || prompt.length > 2000) wrong(label, "prompt missing or too long (2000 characters)");
    const tasks = words.missions ?? [];
    if (tasks.length !== missions.length || tasks.some((m) => !m.title || !m.task)) wrong(label, "every mission needs its title and task");
    const findings = lint({ Instructions: prompt ?? "", Description: description ?? "", ...Object.fromEntries(tasks.map((m, i) => [`Mission ${i + 1}`, m.task ?? ""])) });
    for (const f of findings) f.level === "block" ? wrong(label, f.why) : console.warn("warning", `${label}: ${f.why}`);
    const body = {
      format: "pok", version: 1, exportedAt: 0, full: false,
      config: { name, type, color, shape, eyes, mouth, pattern, accessory, banner, prompt },
      missions: missions.map(({ time, days, every_hours }, i) => ({ title: tasks[i]?.title, task: tasks[i]?.task, time, days, every_hours })),
    };
    const bytes = gzipSync(JSON.stringify(body));
    files.set(file, bytes);
    return { name, description, tags: words.tags ?? [], needs: words.needs ?? [], file, sha256: createHash("sha256").update(bytes).digest("hex") };
  }
  const { name, description, tags, needs, file, sha256 } = pack({ ...pok.config, description: pok.description, tags: pok.tags, needs: pok.needs, missions }, `poks/${id}.pok`, id);
  // The same Pok in English, when its author wrote it: its words change, not its look nor its schedule.
  const en = pok.en && pack(pok.en, `poks/${id}.en.pok`, `${id} (en)`);
  entries.push({ id, name, author: pok.author, description, tags, needs, file, sha256, reviewed: reviewed.has(id), updated: pok.updated ?? "", ...(en ? { en } : {}) });
}
files.set("index.json", Buffer.from(JSON.stringify({ version: 1, poks: entries }, null, 2) + "\n"));

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join("\n"));
  process.exit(1);
}
for (const [path, bytes] of files) {
  if (check) {
    if (!existsSync(root + path) || !readFileSync(root + path).equals(bytes)) {
      console.error(`✗ ${path} doesn't match the sources: run "node scripts/build.mjs" and commit the result.`);
      process.exit(1);
    }
  } else writeFileSync(root + path, bytes);
}
console.log(`${check ? "Up to date" : "Built"}: ${entries.length} Poks (${entries.filter((e) => e.reviewed).length} reviewed).`);
