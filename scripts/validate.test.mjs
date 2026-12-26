import test from "node:test";
import assert from "node:assert/strict";
import {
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

test("eu261-shy-yolcu-claims documents SHY-YOLCU denied-boarding conditions (not unconditional) and cancellation-policy-parser documents DST elapsed-hour rules", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const root = path.resolve(import.meta.dirname, "..");

  const shySkill = fs.readFileSync(path.join(root, "skills/eu261-shy-yolcu-claims/SKILL.md"), "utf8");
  const shyTable = fs.readFileSync(
    path.join(root, "skills/eu261-shy-yolcu-claims/references/regulatory-tables.md"),
    "utf8",
  );
  assert.match(shySkill, /never unconditional|never describe compensation as unconditional/i);
  assert.match(shySkill, /Art\. 4\(1\)\(ğ\)/);
  assert.match(shySkill, /health, safety, security, or inadequate travel documentation/i);
  assert.match(shyTable, /never unconditional/i);
  assert.match(shyTable, /involuntarily against the passenger's will/i);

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

  const cancelResults = JSON.parse(
    fs.readFileSync(path.join(root, "skills/cancellation-policy-parser/evals/RESULTS.json"), "utf8"),
  );
  assert.equal(cancelResults.casesPassed, 6);
  assert.equal(cancelResults.casesTotal, 6);
  assert.deepEqual(
    cancelResults.cases.filter((c) => c.status !== "passed"),
    [],
  );

  const shyResults = JSON.parse(
    fs.readFileSync(path.join(root, "skills/eu261-shy-yolcu-claims/evals/RESULTS.json"), "utf8"),
  );
  assert.equal(shyResults.casesPassed, 7);
  assert.equal(shyResults.casesTotal, 7);
  assert.deepEqual(
    shyResults.cases.filter((c) => c.status !== "passed"),
    [],
  );
});
