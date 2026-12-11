#!/usr/bin/env node
// Construit les fichiers .pok et le catalogue (index.json) à partir des sources lisibles poks/<id>/pok.json.
//   node scripts/build.mjs           écrit les fichiers
//   node scripts/build.mjs --check   vérifie que ce qui est enregistré correspond aux sources (pour les relectures)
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
  if (pok.id !== id || !/^[a-z0-9][a-z0-9-]{0,60}$/.test(id)) wrong(id, "l'id doit être le nom du dossier (minuscules, chiffres, tirets)");
  if (!pok.author || String(pok.author).length > 40) wrong(id, "author manquant ou trop long");
  if (!pok.description || pok.description.length > 400) wrong(id, "description manquante ou trop longue (400 caractères)");
  if (!pok.config?.name || pok.config.name.length > 32) wrong(id, "config.name manquant ou trop long");
  if (!TYPES.includes(pok.config?.type)) wrong(id, `config.type doit être l'un de : ${TYPES.join(", ")}`);
  if (!pok.config?.prompt || pok.config.prompt.length > 2000) wrong(id, "config.prompt manquant ou trop long (2000 caractères)");
  const missions = pok.missions ?? [];
  if (missions.length > 5) wrong(id, "5 missions au plus");
  for (const m of missions) {
    if (!m.title || !m.task || !(m.every_hours || /^\d{1,2}:\d{2}$/.test(m.time ?? ""))) wrong(id, `mission incomplète : ${m.title ?? "?"}`);
  }
  const findings = lint({ Instructions: pok.config?.prompt ?? "", Description: pok.description ?? "", ...Object.fromEntries(missions.map((m, i) => [`Mission ${i + 1}`, m.task ?? ""])) });
  for (const f of findings) (f.level === "block" ? errors : console.warn.bind(console, "attention")).call(null, `${id}: ${f.why}`);

  // Seul ce qui sert à l'installation entre dans le fichier : rien d'autre ne peut s'y glisser.
  const { name, type, color, shape, eyes, mouth, pattern, accessory, banner, prompt } = pok.config;
  const body = { format: "pok", version: 1, exportedAt: 0, full: false, config: { name, type, color, shape, eyes, mouth, pattern, accessory, banner, prompt }, missions: missions.map(({ title, task, time, days, every_hours }) => ({ title, task, time, days, every_hours })) };
  const bytes = gzipSync(JSON.stringify(body));
  files.set(`poks/${id}.pok`, bytes);
  entries.push({ id, name, author: pok.author, description: pok.description, tags: pok.tags ?? [], needs: pok.needs ?? [], file: `poks/${id}.pok`, sha256: createHash("sha256").update(bytes).digest("hex"), reviewed: reviewed.has(id), updated: pok.updated ?? "" });
}
files.set("index.json", Buffer.from(JSON.stringify({ version: 1, poks: entries }, null, 2) + "\n"));

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join("\n"));
  process.exit(1);
}
for (const [path, bytes] of files) {
  if (check) {
    if (!existsSync(root + path) || !readFileSync(root + path).equals(bytes)) {
      console.error(`✗ ${path} ne correspond pas aux sources : lance « node scripts/build.mjs » et enregistre le résultat.`);
      process.exit(1);
    }
  } else writeFileSync(root + path, bytes);
}
console.log(`${check ? "À jour" : "Construit"} : ${entries.length} Poks (${entries.filter((e) => e.reviewed).length} relus).`);
