import test from "node:test";
import assert from "node:assert/strict";
import {
  extractFrontmatter,
  parseFrontmatterYaml,
  validateEvalYaml,
  validatePluginManifest,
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
