#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const skillsDir = "skills";
const slugs = new Set(
  fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name),
);

for (const slug of slugs) {
  const md = path.join(skillsDir, slug, "SKILL.md");
  if (!fs.existsSync(md)) throw new Error(`Missing SKILL.md for ${slug}`);
  const text = fs.readFileSync(md, "utf8");
  if (!text.startsWith("---\n") || !text.includes(`name: ${slug}`)) {
    throw new Error(`Invalid frontmatter in ${md}`);
  }
  const endFm = text.indexOf("\n---\n", 4);
  if (endFm === -1) throw new Error(`Unterminated frontmatter in ${md}`);
  const fm = text.slice(4, endFm);
  const descMatch = fm.match(/^description:\s*(.+)$/m);
  if (!descMatch) throw new Error(`Missing description in ${md}`);
  const desc = descMatch[1].trim().replace(/^["']|["']$/g, "");
  if (!desc || desc.length > 1024) {
    throw new Error(`Invalid description length (${desc.length}) in ${md}`);
  }
  if (/[<>]/.test(desc)) {
    throw new Error(`Description contains forbidden '<' or '>' character in ${md}`);
  }
  const versionMatch = fm.match(/^\s*version:\s*"?([^"\n]+)"?$/m);
  const resPath = path.join(skillsDir, slug, "evals", "RESULTS.json");
  if (fs.existsSync(resPath)) {
    const res = JSON.parse(fs.readFileSync(resPath, "utf8"));
    if (typeof res.casesPassed !== "number" || typeof res.casesTotal !== "number") {
      throw new Error(`Invalid RESULTS.json for ${slug}`);
    }
    if (versionMatch && res.skillVersion && res.skillVersion !== versionMatch[1].trim()) {
      throw new Error(
        `Version mismatch for ${slug}: SKILL.md=${versionMatch[1].trim()} vs RESULTS.json=${res.skillVersion}`,
      );
    }
  }
}

const evalSummary = JSON.parse(fs.readFileSync("evals/summary.json", "utf8"));
if (typeof evalSummary.totalSkills !== "number" || !Array.isArray(evalSummary.skills)) {
  throw new Error("Invalid evals/summary.json");
}

const packs = JSON.parse(fs.readFileSync("packs/packs.json", "utf8"));
for (const pack of packs.packs) {
  for (const m of pack.members) {
    const s = m.skillId.replace(/^skill:/, "");
    if (!slugs.has(s)) throw new Error(`Pack ${pack.slug} references missing skill: ${s}`);
  }
}

const marketplace = JSON.parse(fs.readFileSync(".claude-plugin/marketplace.json", "utf8"));
if (!marketplace.name || !Array.isArray(marketplace.plugins)) {
  throw new Error("Invalid .claude-plugin/marketplace.json");
}

const plugin = JSON.parse(fs.readFileSync(".claude-plugin/plugin.json", "utf8"));
if (!plugin.name || !plugin.version || !plugin.description) {
  throw new Error("Invalid .claude-plugin/plugin.json: missing core fields");
}
if (plugin.icon && !fs.existsSync(plugin.icon)) {
  throw new Error(`Plugin icon file does not exist: ${plugin.icon}`);
}

const codexPlugin = JSON.parse(fs.readFileSync(".codex-plugin/plugin.json", "utf8"));
if (!codexPlugin.name || !codexPlugin.version || !codexPlugin.description) {
  throw new Error("Invalid .codex-plugin/plugin.json: missing core fields");
}

console.log(`OK: ${slugs.size} skills, ${packs.packs.length} packs, and plugin manifests validated.`);
