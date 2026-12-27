import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  auditSkillEvalFreshness,
  computeSkillContentSha256,
  extractFrontmatter,
  parseFrontmatterYaml,
  validateEvalResults,
  validateEvalsSummary,
  validateEvalYaml,
  validatePluginManifest,
  validateReadmeEvals,
  validateSkillContent,
} from "./validate.mjs";

test("accepts standard LF frontmatter and parses nested metadata.version", () => {
  const md = [
    "---",
    "name: fare-rules-parser",
    'description: Parses airline fare rules and quotes "penalties" verbatim.',
    "license: MIT",
    "metadata:",
    '  homepage: "https://travelkit.dev/skills/fare-rules-parser"',
    '  version: "0.2.1"',
    "---",
    "",
    "# Body",
  ].join("\n");

  const res = validateSkillContent(md, "fare-rules-parser");
  assert.equal(res.name, "fare-rules-parser");
  assert.equal(res.description, 'Parses airline fare rules and quotes "penalties" verbatim.');
  assert.equal(res.version, "0.2.1");
});

test("normalizes CRLF line endings and allows closing --- at EOF", () => {
  const md = [
    "---",
    "name: crlf-skill",
    "description: Works with Windows CRLF line endings.",
    "metadata:",
    "  version: '1.0.0'",
    "---",
  ].join("\r\n");

  const res = validateSkillContent(md, "crlf-skill");
  assert.equal(res.name, "crlf-skill");
  assert.equal(res.version, "1.0.0");
});

test("rejects missing opening delimiter or unterminated frontmatter", () => {
  assert.throws(
    () => extractFrontmatter("name: foo\ndescription: bar\n---\n"),
    /must start with ---/,
  );
  assert.throws(
    () => extractFrontmatter("---\nname: foo\ndescription: bar\n"),
    /Unterminated frontmatter/,
  );
});

test("rejects body-only name field when frontmatter omits name", () => {
  const md = [
    "---",
    "description: Missing name in frontmatter.",
    "---",
    "",
    "name: foo",
  ].join("\n");

  assert.throws(
    () => validateSkillContent(md, "foo"),
    /Invalid frontmatter name/,
  );
});

test("rejects prefix mismatch (name: foo-bar for slug foo)", () => {
  const md = [
    "---",
    "name: foo-bar",
    "description: Name has extra suffix.",
    "---",
    "# Body",
  ].join("\n");

  assert.throws(
    () => validateSkillContent(md, "foo"),
    /expected exact 'foo', got 'foo-bar'/,
  );
});

test("rejects nested metadata.name when top-level name is missing", () => {
  const md = [
    "---",
    "description: Nested name only.",
    "metadata:",
    "  name: foo",
    "---",
    "# Body",
  ].join("\n");

  assert.throws(
    () => validateSkillContent(md, "foo"),
    /Invalid frontmatter name/,
  );
});

test("supports multiline folded (>) and literal (|) block scalar descriptions", () => {
  const folded = [
    "---",
    "name: multi-folded",
    "description: >-",
    "  First line of folded description",
    "  continues onto second line.",
    "",
    "  Second paragraph.",
    "metadata:",
    '  version: "0.1.0"',
    "---",
    "# Body",
  ].join("\n");

  const r1 = validateSkillContent(folded, "multi-folded");
  assert.equal(
    r1.description,
    "First line of folded description continues onto second line.\nSecond paragraph.",
  );

  const literal = [
    "---",
    "name: multi-literal",
    "description: |",
    "  Line one.",
    "  Line two.",
    "---",
    "# Body",
  ].join("\n");

  const r2 = validateSkillContent(literal, "multi-literal");
  assert.equal(r2.description, "Line one.\nLine two.");
});

test("still rejects forbidden < or > inside parsed multiline description", () => {
  const md = [
    "---",
    "name: bad-angle",
    "description: >",
    "  Contains <script> tag inside folded block.",
    "---",
    "# Body",
  ].join("\n");

  assert.throws(
    () => validateSkillContent(md, "bad-angle"),
    /forbidden '<' or '>'/,
  );
});

test("parses quoted scalars with escapes, colons, hashes, and rejects duplicate keys", () => {
  const parsed = parseFrontmatterYaml(
    [
      'name: "quoted-skill" # inline comment',
      "description: 'Handles colons: #hashes and ''single quotes'''",
      "metadata:",
      '  version: "1.2.3"',
    ].join("\n"),
  );
  assert.equal(parsed.name, "quoted-skill");
  assert.equal(parsed.description, "Handles colons: #hashes and 'single quotes'");
  assert.equal(parsed.metadata.version, "1.2.3");

  assert.throws(
    () => parseFrontmatterYaml("name: foo-bar\nname: foo\ndescription: dup"),
    /Duplicate YAML key 'name'/,
  );
});

test("validateEvalYaml rejects missing rubric, mismatched id, or missing fixture", () => {
  assert.throws(
    () => validateEvalYaml("id: wrong-id\nprompt: hello\nrubric:\n  - check", "right-id", process.cwd()),
    /Invalid eval id/,
  );
  assert.throws(
    () => validateEvalYaml("id: ok-id\nprompt: hello\n", "ok-id", process.cwd()),
    /Missing non-empty rubric/,
  );
  assert.throws(
    () =>
      validateEvalYaml(
        "id: ok-id\nprompt: hello\nfixtures: [fixtures/nonexistent.txt]\nrubric:\n  - check",
        "ok-id",
        process.cwd(),
      ),
    /does not exist/,
  );
});

test("validatePluginManifest rejects missing skills dir or non-semver version", () => {
  assert.throws(
    () => validatePluginManifest({ name: "x", version: "bad", description: "d", skills: "./skills" }, process.cwd(), "test"),
    /not semver/,
  );
  assert.throws(
    () => validatePluginManifest({ name: "x", version: "1.0.0", description: "d", skills: "./missing-dir" }, process.cwd(), "test"),
    /does not exist/,
  );
});

test("validateEvalResults supports casesPending and optional case-level tracking", () => {
  const yamls = ["a.yaml", "b.yaml", "c.yaml"];
  const ok = validateEvalResults(
    {
      skillVersion: "0.1.0",
      casesPassed: 2,
      casesTotal: 2,
      casesPending: 1,
      notes: "1 case pending harness run.",
      cases: [
        { file: "a.yaml", status: "passed" },
        { file: "b.yaml", status: "passed" },
        { file: "c.yaml", status: "pending", notes: "awaiting run" },
      ],
    },
    yamls,
    "demo-skill",
    "0.1.0",
  );
  assert.equal(ok.casesPending, 1);

  assert.throws(
    () =>
      validateEvalResults(
        { casesPassed: 2, casesTotal: 2, casesPending: 0 },
        yamls,
        "demo-skill",
      ),
    /does not match eval YAML count/,
  );

  assert.throws(
    () =>
      validateEvalResults(
        {
          casesPassed: 2,
          casesTotal: 2,
          casesPending: 1,
          cases: [{ file: "missing.yaml", status: "passed" }],
        },
        yamls,
        "demo-skill",
      ),
    /does not exist in evals/,
  );

  assert.throws(
    () =>
      validateEvalResults(
        {
          casesPassed: 2,
          casesTotal: 2,
          casesPending: 1,
          cases: [
            { file: "a.yaml", status: "passed" },
            { file: "b.yaml", status: "pending" },
            { file: "c.yaml", status: "pending" },
          ],
        },
        yamls,
        "demo-skill",
      ),
    /exceeds casesPending/,
  );
});

test("validateEvalsSummary fails on aggregate mismatch or RESULTS.json drift", () => {
  const resultsBySlug = new Map([
    [
      "skill-a",
      {
        skillVersion: "0.1.0",
        casesPassed: 3,
        casesTotal: 3,
        casesPending: 1,
        model: "claude-opus-5-5",
        judgeModel: "claude-opus-5-5",
        ranAt: "2026-12-20",
      },
    ],
    [
      "skill-b",
      {
        skillVersion: "0.2.0",
        casesPassed: 4,
        casesTotal: 6,
        casesPending: 0,
        model: "claude-opus-5-5",
        judgeModel: "claude-sonnet-4-6",
        ranAt: "2026-12-26",
      },
    ],
  ]);

  const validSummary = {
    totalSkills: 2,
    evaluatedSkills: 2,
    totalCases: 9,
    passedCases: 7,
    pendingCases: 1,
    skills: [
      {
        slug: "skill-a",
        version: "0.1.0",
        casesPassed: 3,
        casesTotal: 3,
        casesPending: 1,
        model: "claude-opus-5-5",
        judgeModel: "claude-opus-5-5",
        ranAt: "2026-12-20",
      },
      {
        slug: "skill-b",
        version: "0.2.0",
        casesPassed: 4,
        casesTotal: 6,
        model: "claude-opus-5-5",
        judgeModel: "claude-sonnet-4-6",
        ranAt: "2026-12-26",
      },
    ],
  };

  validateEvalsSummary(validSummary, resultsBySlug, 2);

  assert.throws(
    () => validateEvalsSummary({ ...validSummary, passedCases: 6 }, resultsBySlug, 2),
    /passedCases \(6\) disagrees with sum/,
  );

  assert.throws(
    () =>
      validateEvalsSummary(
        {
          ...validSummary,
          totalCases: 6,
          passedCases: 6,
          skills: [
            validSummary.skills[0],
            { ...validSummary.skills[1], casesPassed: 3, casesTotal: 3 },
          ],
        },
        resultsBySlug,
        2,
      ),
    /mismatch for skill-b\.casesPassed/,
  );
});

test("validateReadmeEvals rejects table mismatch, stale footnote counts, or false same-model claim", () => {
  const summary = {
    totalCases: 9,
    passedCases: 7,
    pendingCases: 1,
    skills: [
      { slug: "skill-a", casesPassed: 3, casesTotal: 3, casesPending: 1, judgeModel: "claude-opus-5-5" },
      { slug: "skill-b", casesPassed: 4, casesTotal: 6, judgeModel: "claude-sonnet-4-6" },
    ],
  };

  const goodReadme = [
    "| Skill | What it does | Categories | Evals | Docs |",
    "| --- | --- | --- | --- | --- |",
    "| [`skill-a`](./skills/skill-a/SKILL.md) | desc | cat | 3/3 (1 pending) | [Page](https://example.com) |",
    "| [`skill-b`](./skills/skill-b/SKILL.md) | desc | cat | 4/6 | [Page](https://example.com) |",
    "",
    "> **Note on Evals:** Reflects 7/9 recorded evaluation scenarios passing (plus 1 pending case) using mixed judge models `claude-opus-5-5` and `claude-sonnet-4-6`.",
  ].join("\n");

  validateReadmeEvals(goodReadme, summary);

  assert.throws(
    () => validateReadmeEvals(goodReadme.replace("4/6", "3/3"), summary),
    /eval count mismatch for 'skill-b'/,
  );

  assert.throws(
    () => validateReadmeEvals(goodReadme.replace("7/9 recorded evaluation scenarios passing", "6/6 recorded evaluation scenarios passing"), summary),
    /footnote must include '7\/9 recorded evaluation scenarios passing'/,
  );

  assert.throws(
    () => validateReadmeEvals(goodReadme.replace("mixed judge models", "same-model LLM-as-judge"), summary),
    /falsely claims 'same-model'/,
  );
});

test("eu261-shy-yolcu-claims cites Art. 2(1)(a) & Art. 4(1)(n) and cancellation-policy-parser uses non-leaking DST examples", () => {
  const root = path.resolve(import.meta.dirname, "..");

  const shySkill = fs.readFileSync(path.join(root, "skills/eu261-shy-yolcu-claims/SKILL.md"), "utf8");
  const shyTable = fs.readFileSync(
    path.join(root, "skills/eu261-shy-yolcu-claims/references/regulatory-tables.md"),
    "utf8",
  );
  const shyEval = fs.readFileSync(
    path.join(root, "skills/eu261-shy-yolcu-claims/evals/istanbul-denied-boarding-shy-conditions.yaml"),
    "utf8",
  );
  assert.match(shySkill, /never unconditional|never describe compensation as unconditional/i);
  assert.match(shySkill, /Art\. 2\(1\)\(a\)/);
  assert.match(shySkill, /Art\. 4\(1\)\(n\)/);
  assert.doesNotMatch(shySkill, /Art\. 4\(1\)\(ğ\)|Art\. 2\(2\)/);
  assert.match(shySkill, /health, safety, security, or inadequate travel documentation/i);
  assert.match(shyTable, /never unconditional/i);
  assert.match(shyTable, /Art\. 2\(1\)\(a\)/);
  assert.match(shyTable, /Art\. 4\(1\)\(n\)/);
  assert.doesNotMatch(shyTable, /Art\. 4\(1\)\(ğ\)|Art\. 2\(2\)/);
  assert.match(shyTable, /involuntarily against the passenger's will/i);
  assert.match(shyEval, /Art\. 2\(1\)\(a\)/);
  assert.match(shyEval, /Art\. 4\(1\)\(n\)/);
  assert.doesNotMatch(shyEval, /Art\. 4\(1\)\(ğ\)|Art\. 2\(2\)/);

  const cancelSkill = fs.readFileSync(
    path.join(root, "skills/cancellation-policy-parser/SKILL.md"),
    "utf8",
  );
  const cancelSchema = fs.readFileSync(
    path.join(root, "skills/cancellation-policy-parser/references/output-schema.md"),
    "utf8",
  );
  assert.match(cancelSkill, /exact elapsed hours/i);
  assert.match(cancelSkill, /repeated fall-back local hour/i);
  assert.match(cancelSkill, /do NOT recommend them as "safe" alternatives/i);
  assert.match(cancelSchema, /exact elapsed hours/i);

  // Zero eval leakage from the Berlin / New York 2027 DST eval prompts into SKILL.md or schema
  for (const leakedToken of [
    /Berlin/i,
    /New York/i,
    /CEST|CET\b/,
    /\bEDT\b|\bEST\b/,
    /2027-03-2[789]/,
    /2027-10-3[01]/,
    /2027-11-0[178]/,
    /01:30/,
  ]) {
    assert.doesNotMatch(
      cancelSkill,
      leakedToken,
      `cancellation-policy-parser/SKILL.md must not leak DST eval specifics (${leakedToken})`,
    );
    assert.doesNotMatch(
      cancelSchema,
      leakedToken,
      `cancellation-policy-parser/references/output-schema.md must not leak DST eval specifics (${leakedToken})`,
    );
  }

  // RESULTS.json records clean live harness runs with contentSha256 digests
  const cancelResults = JSON.parse(
    fs.readFileSync(path.join(root, "skills/cancellation-policy-parser/evals/RESULTS.json"), "utf8"),
  );
  assert.equal(cancelResults.casesPassed, 6);
  assert.equal(cancelResults.casesTotal, 6);
  assert.equal(cancelResults.casesPending, undefined);
  assert.match(cancelResults.contentSha256, /^[0-9a-f]{64}$/);

  const shyResults = JSON.parse(
    fs.readFileSync(path.join(root, "skills/eu261-shy-yolcu-claims/evals/RESULTS.json"), "utf8"),
  );
  assert.equal(shyResults.casesPassed, 7);
  assert.equal(shyResults.casesTotal, 7);
  assert.equal(shyResults.casesPending, undefined);
  assert.match(shyResults.contentSha256, /^[0-9a-f]{64}$/);
});

test("validateEvalResults catches stale evals: version mismatch, contentSha256 drift, missing/extra YAML cases, and invalid/future ranAt", () => {
  const yamls = ["a.yaml", "b.yaml"];

  // 1. Version mismatch staleness (SKILL.md bumped 0.1.0 -> 0.1.1 while RESULTS.json stays 0.1.0)
  assert.throws(
    () =>
      validateEvalResults(
        { skillVersion: "0.1.0", ranAt: "2026-12-20", casesPassed: 2, casesTotal: 2 },
        yamls,
        "stale-skill",
        "0.1.1",
      ),
    /Stale RESULTS\.json \(version mismatch\)/,
  );

  // Missing skillVersion when SKILL.md declares version
  assert.throws(
    () =>
      validateEvalResults(
        { ranAt: "2026-12-20", casesPassed: 2, casesTotal: 2 },
        yamls,
        "stale-skill",
        "0.1.1",
      ),
    /Missing skillVersion/,
  );

  // 2. Incomplete cases[] missing an eval YAML file
  assert.throws(
    () =>
      validateEvalResults(
        {
          skillVersion: "0.1.0",
          ranAt: "2026-12-20",
          casesPassed: 2,
          casesTotal: 2,
          cases: [{ file: "a.yaml", status: "passed" }],
        },
        yamls,
        "stale-skill",
        "0.1.0",
      ),
    /Incomplete cases\[\].*b\.yaml/,
  );

  // 3. Invalid or future ranAt dates
  assert.throws(
    () =>
      validateEvalResults(
        { skillVersion: "0.1.0", ranAt: "2026-02-30", casesPassed: 2, casesTotal: 2 },
        yamls,
        "stale-skill",
        "0.1.0",
      ),
    /Invalid ranAt date/,
  );
  assert.throws(
    () =>
      validateEvalResults(
        { skillVersion: "0.1.0", ranAt: "2027-01-15", casesPassed: 2, casesTotal: 2 },
        yamls,
        "stale-skill",
        "0.1.0",
        "RESULTS.json",
        { today: "2026-12-26" },
      ),
    /Future ranAt date/,
  );

  // 4. contentSha256 staleness catches edits to SKILL.md, references/, or evals/*.yaml
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tk-skill-stale-"));
  try {
    fs.mkdirSync(path.join(tmpDir, "references"), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, "evals"), { recursive: true });
    fs.writeFileSync(path.join(tmpDir, "SKILL.md"), "---\nname: demo\ndescription: v1\n---\nBody\n");
    fs.writeFileSync(path.join(tmpDir, "references/table.md"), "Table v1\n");
    fs.writeFileSync(path.join(tmpDir, "evals/a.yaml"), "id: a\nprompt: hi\nrubric:\n  - ok\n");
    fs.writeFileSync(path.join(tmpDir, "evals/b.yaml"), "id: b\nprompt: hi\nrubric:\n  - ok\n");

    const initialDigest = computeSkillContentSha256(tmpDir);
    assert.match(initialDigest, /^[a-f0-9]{64}$/);

    // Matches before any edit
    validateEvalResults(
      {
        skillVersion: "0.1.0",
        ranAt: "2026-12-26",
        contentSha256: initialDigest,
        casesPassed: 2,
        casesTotal: 2,
      },
      yamls,
      "demo",
      "0.1.0",
      "RESULTS.json",
      { expectedContentSha256: initialDigest, today: "2026-12-26" },
    );

    // Editing SKILL.md without updating RESULTS.json triggers Stale RESULTS.json error
    fs.writeFileSync(path.join(tmpDir, "SKILL.md"), "---\nname: demo\ndescription: v1\n---\nUpdated body\n");
    const updatedDigest = computeSkillContentSha256(tmpDir);
    assert.notEqual(updatedDigest, initialDigest);

    assert.throws(
      () =>
        validateEvalResults(
          {
            skillVersion: "0.1.0",
            ranAt: "2026-12-26",
            contentSha256: initialDigest,
            casesPassed: 2,
            casesTotal: 2,
          },
          yamls,
          "demo",
          "0.1.0",
          "RESULTS.json",
          { expectedContentSha256: updatedDigest, today: "2026-12-26" },
        ),
      /Stale RESULTS\.json for demo: contentSha256/,
    );

    // requireContentSha256 rejects missing contentSha256 cleanly
    assert.throws(
      () =>
        validateEvalResults(
          {
            skillVersion: "0.1.0",
            ranAt: "2026-12-26",
            casesPassed: 2,
            casesTotal: 2,
          },
          yamls,
          "demo",
          "0.1.0",
          "RESULTS.json",
          { expectedContentSha256: updatedDigest, requireContentSha256: true, today: "2026-12-26" },
        ),
      /Missing contentSha256 in RESULTS\.json/,
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("ICAO 2026 Addendum No. 1 power bank limits and passenger-rights-advisor SHY-YOLCU coverage are present", () => {
  const root = path.resolve(import.meta.dirname, "..");

  for (const rel of [
    "skills/baggage-rules-checker/SKILL.md",
    "skills/baggage-rules-checker/references/safety-rules.md",
    "skills/packing-list-builder/SKILL.md",
    "skills/packing-list-builder/references/rules-and-sources.md",
  ]) {
    const content = fs.readFileSync(path.join(root, rel), "utf8");
    assert.match(content, /Doc 9284/i, `${rel} must cite ICAO Doc 9284`);
    assert.match(content, /Addendum No\. 1/i, `${rel} must cite ICAO Addendum No. 1`);
    assert.match(content, /2 power banks/i, `${rel} must state the 2 power bank per passenger limit`);
    assert.match(content, /recharging.*power bank.*on board/i, `${rel} must state the prohibition on recharging power banks on board`);
  }

  const praSkill = fs.readFileSync(path.join(root, "skills/passenger-rights-advisor/SKILL.md"), "utf8");
  const praRegimes = fs.readFileSync(path.join(root, "skills/passenger-rights-advisor/references/regimes.md"), "utf8");
  const praFacts = fs.readFileSync(path.join(root, "skills/passenger-rights-advisor/references/fact-checklist.md"), "utf8");

  for (const [label, text] of [
    ["passenger-rights-advisor/SKILL.md", praSkill],
    ["passenger-rights-advisor/references/regimes.md", praRegimes],
    ["passenger-rights-advisor/references/fact-checklist.md", praFacts],
  ]) {
    assert.match(text, /SHY-YOLCU/, `${label} must cover SHY-YOLCU`);
    assert.match(text, /ECN/, `${label} must cover Ercan (ECN) Protocol No. 10 boundary`);
    assert.match(text, /Protocol No\. 10/, `${label} must cite Protocol No. 10`);
    assert.match(text, /Art\. 2\(1\)\(a\)/, `${label} must cite SHY-YOLCU Art. 2(1)(a)`);
    assert.match(text, /Art\. 4\(1\)\(n\)/, `${label} must cite SHY-YOLCU Art. 4(1)(n)`);
    assert.match(text, /eu261-shy-yolcu-claims/, `${label} must cross-reference sibling skill eu261-shy-yolcu-claims`);
  }
  assert.match(praRegimes, /EUR 100/);
  assert.match(praRegimes, /EUR 250/);
  assert.match(praRegimes, /EUR 400/);
  assert.match(praRegimes, /EUR 600/);

  const audit = auditSkillEvalFreshness(root);
  assert.equal(audit.totalSkills, 50);
  assert.equal(audit.staleDigestSlugs.length, 0);
  assert.equal(audit.staleVersionSlugs.length, 0);
  assert.equal(audit.missingResultsSlugs.length, 0);
  assert.ok(audit.freshCount >= 2, "Expected at least 2 sha256-verified skills");
});
