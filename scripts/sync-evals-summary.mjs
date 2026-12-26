#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Computes the canonical evals/summary.json object strictly from
 * skills/<slug>/evals/RESULTS.json files.
 */
export function buildEvalsSummary(rootDir = process.cwd()) {
  const skillsDir = path.join(rootDir, "skills");
  const slugs = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));

  const skills = [];
  let totalCases = 0;
  let passedCases = 0;
  let pendingCases = 0;
  let latestRanAt = "";

  for (const slug of slugs) {
    const resPath = path.join(skillsDir, slug, "evals", "RESULTS.json");
    if (!fs.existsSync(resPath)) continue;
    const res = JSON.parse(fs.readFileSync(resPath, "utf8"));
    const casesPending = typeof res.casesPending === "number" ? res.casesPending : 0;

    const entry = {
      slug,
      version: res.skillVersion,
      casesPassed: res.casesPassed,
      casesTotal: res.casesTotal,
      ...(casesPending > 0 ? { casesPending } : {}),
      model: res.model,
      judgeModel: res.judgeModel,
      ranAt: res.ranAt,
    };
    skills.push(entry);

    totalCases += res.casesTotal;
    passedCases += res.casesPassed;
    pendingCases += casesPending;
    if (typeof res.ranAt === "string" && res.ranAt > latestRanAt) {
      latestRanAt = res.ranAt;
    }
  }

  return {
    generatedAt: latestRanAt || new Date().toISOString().slice(0, 10),
    totalSkills: slugs.length,
    evaluatedSkills: skills.length,
    skills,
    totalCases,
    passedCases,
    pendingCases,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const checkOnly = process.argv.includes("--check");
  const rootDir = process.cwd();
  const summaryPath = path.join(rootDir, "evals", "summary.json");
  const expected = `${JSON.stringify(buildEvalsSummary(rootDir), null, 2)}\n`;

  if (checkOnly) {
    const actual = fs.existsSync(summaryPath) ? fs.readFileSync(summaryPath, "utf8") : "";
    if (actual !== expected) {
      console.error(
        "ERROR: evals/summary.json is out of sync with skills/*/evals/RESULTS.json. Run `node scripts/sync-evals-summary.mjs`.",
      );
      process.exit(1);
    }
    console.log("OK: evals/summary.json is in sync with skills/*/evals/RESULTS.json.");
  } else {
    fs.mkdirSync(path.dirname(summaryPath), { recursive: true });
    fs.writeFileSync(summaryPath, expected, "utf8");
    const parsed = JSON.parse(expected);
    console.log(
      `Synced evals/summary.json: ${parsed.passedCases}/${parsed.totalCases} passed (${parsed.pendingCases} pending) across ${parsed.evaluatedSkills}/${parsed.totalSkills} skills.`,
    );
  }
}
