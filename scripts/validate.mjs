#!/usr/bin/env node
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const KEY_LINE_RE = /^([A-Za-z0-9_.-]+):(?:[ \t]+(.*)|[ \t]*)$/;
const BLOCK_SCALAR_RE = /^([>|])(?:([+-])([1-9])?|([1-9])([+-])?)?(?:[ \t]+#.*)?$/;

/**
 * Extract the YAML frontmatter block from a SKILL.md document.
 * - Normalizes CRLF (\r\n) to LF (\n).
 * - Requires the file to start with "---\n".
 * - Requires a closing "\n---" delimiter followed by "\n" or EOF.
 */
export function extractFrontmatter(rawText, label = "SKILL.md") {
  const normalized = rawText.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    throw new Error(`Invalid frontmatter in ${label}: file must start with ---`);
  }
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) {
    throw new Error(`Unterminated frontmatter in ${label}`);
  }
  return match[1];
}

function stripPlainComment(value) {
  const idx = value.search(/(?:^|[ \t])#/);
  return (idx === -1 ? value : value.slice(0, idx)).trimEnd();
}

function parseScalar(raw, label, lineNo) {
  const trimmed = raw.trim();
  if (trimmed === "") return "";

  if (trimmed.startsWith('"')) {
    let out = "";
    let closed = false;
    let i = 1;
    for (; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (ch === "\\") {
        i++;
        if (i >= trimmed.length) {
          throw new Error(`Invalid escape sequence in ${label}:${lineNo}`);
        }
        const esc = trimmed[i];
        if (esc === "n") out += "\n";
        else if (esc === "r") out += "\r";
        else if (esc === "t") out += "\t";
        else if (esc === '"' || esc === "\\" || esc === "/") out += esc;
        else out += esc;
      } else if (ch === '"') {
        closed = true;
        i++;
        break;
      } else {
        out += ch;
      }
    }
    if (!closed) {
      throw new Error(`Unterminated double-quoted string in ${label}:${lineNo}`);
    }
    const trailing = trimmed.slice(i).trim();
    if (trailing && !trailing.startsWith("#")) {
      throw new Error(`Unexpected trailing characters after quoted string in ${label}:${lineNo}`);
    }
    return out;
  }

  if (trimmed.startsWith("'")) {
    let out = "";
    let closed = false;
    let i = 1;
    for (; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (ch === "'") {
        if (trimmed[i + 1] === "'") {
          out += "'";
          i++;
        } else {
          closed = true;
          i++;
          break;
        }
      } else {
        out += ch;
      }
    }
    if (!closed) {
      throw new Error(`Unterminated single-quoted string in ${label}:${lineNo}`);
    }
    const trailing = trimmed.slice(i).trim();
    if (trailing && !trailing.startsWith("#")) {
      throw new Error(`Unexpected trailing characters after quoted string in ${label}:${lineNo}`);
    }
    return out;
  }

  return stripPlainComment(trimmed);
}

function foldBlockLines(contentLines) {
  let out = "";
  let blankRun = 0;
  let prevWasMoreIndented = false;

  for (let idx = 0; idx < contentLines.length; idx++) {
    const line = contentLines[idx];
    if (line === "") {
      blankRun++;
      continue;
    }
    const isMoreIndented = line.startsWith(" ") || line.startsWith("\t");
    if (out === "") {
      if (blankRun > 0) out += "\n".repeat(blankRun);
      out += line;
    } else if (blankRun > 0) {
      out += "\n".repeat(prevWasMoreIndented || isMoreIndented ? blankRun + 1 : blankRun) + line;
    } else if (prevWasMoreIndented || isMoreIndented) {
      out += "\n" + line;
    } else {
      out += " " + line;
    }
    blankRun = 0;
    prevWasMoreIndented = isMoreIndented;
  }

  return out;
}

function consumeBlockScalar(lines, startIndex, keyIndent, headerMatch, label) {
  const style = headerMatch[1];
  const chomp = headerMatch[2] || headerMatch[5] || "";
  const explicitIndentStr = headerMatch[3] || headerMatch[4] || "";
  let contentIndent = explicitIndentStr ? keyIndent + Number(explicitIndentStr) : null;

  const collected = [];
  let i = startIndex + 1;
  for (; i < lines.length; i++) {
    const line = lines[i];
    if (/^[ \t]*$/.test(line)) {
      collected.push("");
      continue;
    }
    if (/^ *\t/.test(line)) {
      throw new Error(`Tabs are not allowed for YAML indentation in ${label}:${i + 1}`);
    }
    const lineIndent = line.match(/^ */)[0].length;
    if (contentIndent === null) {
      if (lineIndent <= keyIndent) break;
      contentIndent = lineIndent;
    } else if (lineIndent < contentIndent) {
      break;
    }
    collected.push(line.slice(contentIndent));
  }

  let trailingEmpty = 0;
  while (collected.length > 0 && collected[collected.length - 1] === "") {
    collected.pop();
    trailingEmpty++;
  }

  let value;
  if (collected.length === 0) {
    value = chomp === "+" ? "\n".repeat(trailingEmpty) : "";
  } else {
    const body = style === "|" ? collected.join("\n") : foldBlockLines(collected);
    if (chomp === "-") value = body;
    else if (chomp === "+") value = body + "\n" + "\n".repeat(trailingEmpty);
    else value = body + "\n";
  }

  return { value, nextIndex: i - 1 };
}

/**
 * Parse a lightweight subset of YAML used in SKILL.md frontmatter:
 * - key: value mappings (including nested indented mappings)
 * - single- and double-quoted strings with escapes
 * - multiline block scalars (>, >-, >+, |, |-, |+)
 * - plain multiline scalar continuations
 * - indented sequence lists (- item)
 */
export function parseFrontmatterYaml(yamlText, label = "SKILL.md") {
  const lines = yamlText.replace(/\r\n/g, "\n").split("\n");
  const root = {};
  const stack = [{ indent: -1, childIndent: null, container: root, isList: false }];
  let pending = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;
    const trimmed = line.trim();
    if (trimmed === "" || trimmed.startsWith("#")) continue;

    if (/^ *\t/.test(line)) {
      throw new Error(`Tabs are not allowed for YAML indentation in ${label}:${lineNo}`);
    }

    const indent = line.match(/^ */)[0].length;
    const isListItem = trimmed === "-" || trimmed.startsWith("- ");

    if (pending) {
      if (isListItem && indent >= pending.indent) {
        const list = [];
        pending.parent[pending.key] = list;
        stack.push({ indent: pending.indent, childIndent: indent, container: list, isList: true });
      } else if (!isListItem && indent > pending.indent) {
        const obj = {};
        pending.parent[pending.key] = obj;
        stack.push({ indent: pending.indent, childIndent: indent, container: obj, isList: false });
      }
      pending = null;
    }

    while (stack.length > 1) {
      const top = stack[stack.length - 1];
      if (top.isList) {
        if (isListItem && indent === top.childIndent) break;
        if (indent <= top.indent) {
          stack.pop();
          continue;
        }
        break;
      } else {
        if (indent <= top.indent) {
          stack.pop();
          continue;
        }
        break;
      }
    }

    const top = stack[stack.length - 1];

    if (isListItem) {
      if (!top.isList || indent !== top.childIndent) {
        throw new Error(`Unexpected list item indentation in ${label}:${lineNo}`);
      }
      const itemRaw = trimmed.slice(1).trim();
      top.container.push(parseScalar(itemRaw, label, lineNo));
      continue;
    }

    if (top.isList) {
      throw new Error(`Unexpected mapping inside sequence in ${label}:${lineNo}`);
    }

    if (top.childIndent === null) {
      top.childIndent = indent;
    } else if (indent !== top.childIndent) {
      throw new Error(`Inconsistent YAML indentation in ${label}:${lineNo}`);
    }

    const kv = trimmed.match(KEY_LINE_RE);
    if (!kv) {
      throw new Error(`Invalid YAML frontmatter line in ${label}:${lineNo}: ${trimmed}`);
    }

    const key = kv[1];
    const rawValue = kv[2] ?? "";

    if (Object.prototype.hasOwnProperty.call(top.container, key)) {
      throw new Error(`Duplicate YAML key '${key}' in ${label}:${lineNo}`);
    }

    const strippedVal = rawValue.trim();
    if (strippedVal === "" || strippedVal.startsWith("#")) {
      top.container[key] = "";
      pending = { parent: top.container, key, indent };
      continue;
    }

    const blockMatch = strippedVal.match(BLOCK_SCALAR_RE);
    if (blockMatch) {
      const { value, nextIndex } = consumeBlockScalar(lines, i, indent, blockMatch, label);
      top.container[key] = value;
      i = nextIndex;
      continue;
    }

    const isQuoted = strippedVal.startsWith('"') || strippedVal.startsWith("'");
    let val = parseScalar(rawValue, label, lineNo);

    if (!isQuoted) {
      const parts = [val];
      let blankPending = 0;
      let j = i + 1;
      for (; j < lines.length; j++) {
        const cont = lines[j];
        const contTrimmed = cont.trim();
        if (contTrimmed === "") {
          blankPending++;
          continue;
        }
        if (contTrimmed.startsWith("#")) break;
        if (/^ *\t/.test(cont)) {
          throw new Error(`Tabs are not allowed for YAML indentation in ${label}:${j + 1}`);
        }
        const contIndent = cont.match(/^ */)[0].length;
        if (contIndent <= indent) break;
        if (KEY_LINE_RE.test(contTrimmed)) {
          throw new Error(`Unexpected indented mapping under scalar '${key}' in ${label}:${j + 1}`);
        }
        const cleaned = stripPlainComment(contTrimmed);
        if (blankPending > 0) {
          parts.push("\n".repeat(blankPending) + cleaned);
          blankPending = 0;
        } else {
          parts.push(" " + cleaned);
        }
        i = j;
      }
      val = parts.join("");
    }

    top.container[key] = val;
  }

  return root;
}

export function validateSkillContent(rawText, slug, label = "SKILL.md") {
  const fmText = extractFrontmatter(rawText, label);
  const fm = parseFrontmatterYaml(fmText, label);

  if (typeof fm.name !== "string" || fm.name !== slug) {
    throw new Error(
      `Invalid frontmatter name in ${label}: expected exact '${slug}', got '${fm.name ?? ""}'`,
    );
  }

  if (typeof fm.description !== "string") {
    throw new Error(`Missing description in ${label}`);
  }
  const desc = fm.description.trim();
  if (!desc || desc.length > 1024) {
    throw new Error(`Invalid description length (${desc.length}) in ${label}`);
  }
  if (/[<>]/.test(desc)) {
    throw new Error(`Description contains forbidden '<' or '>' character in ${label}`);
  }

  const version =
    fm.metadata && typeof fm.metadata === "object" && !Array.isArray(fm.metadata) && typeof fm.metadata.version === "string"
      ? fm.metadata.version.trim()
      : typeof fm.version === "string"
        ? fm.version.trim()
        : null;

  return { frontmatter: fm, name: fm.name, description: desc, version };
}

export function validateEvalYaml(rawText, expectedId, skillDir, label = "eval.yaml") {
  const parsed = parseFrontmatterYaml(rawText, label);
  if (typeof parsed.id !== "string" || parsed.id.trim() !== expectedId) {
    throw new Error(`Invalid eval id in ${label}: expected '${expectedId}', got '${parsed.id ?? ""}'`);
  }
  if (typeof parsed.prompt !== "string" || !parsed.prompt.trim()) {
    throw new Error(`Missing non-empty prompt in ${label}`);
  }
  if (!Array.isArray(parsed.rubric) || parsed.rubric.length === 0) {
    throw new Error(`Missing non-empty rubric list in ${label}`);
  }
  for (const item of parsed.rubric) {
    if (typeof item !== "string" || !item.trim()) {
      throw new Error(`Empty rubric item in ${label}`);
    }
  }
  if (parsed.fixtures !== undefined) {
    let fixturePaths = [];
    if (Array.isArray(parsed.fixtures)) {
      fixturePaths = parsed.fixtures;
    } else if (typeof parsed.fixtures === "string") {
      const trimmed = parsed.fixtures.trim();
      if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
        fixturePaths = trimmed
          .slice(1, -1)
          .split(",")
          .map((s) => s.trim().replace(/^["']|["']$/g, ""))
          .filter(Boolean);
      } else if (trimmed) {
        fixturePaths = [trimmed];
      }
    } else {
      throw new Error(`Invalid fixtures field in ${label}`);
    }
    for (const rel of fixturePaths) {
      const full = path.resolve(skillDir, rel);
      if (!full.startsWith(path.resolve(skillDir) + path.sep) || !fs.existsSync(full)) {
        throw new Error(`Fixture '${rel}' referenced by ${label} does not exist`);
      }
    }
  }
  return parsed;
}

export function validatePluginManifest(manifest, rootDir, label) {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    throw new Error(`Invalid ${label}: expected JSON object`);
  }
  for (const field of ["name", "version", "description", "skills"]) {
    if (typeof manifest[field] !== "string" || !manifest[field].trim()) {
      throw new Error(`Invalid ${label}: missing non-empty '${field}'`);
    }
  }
  if (!/^\d+\.\d+\.\d+/.test(manifest.version)) {
    throw new Error(`Invalid ${label}: version '${manifest.version}' is not semver`);
  }
  const skillsTarget = path.resolve(rootDir, manifest.skills);
  if (!fs.existsSync(skillsTarget) || !fs.statSync(skillsTarget).isDirectory()) {
    throw new Error(`Invalid ${label}: skills directory '${manifest.skills}' does not exist`);
  }
  if (manifest.icon !== undefined) {
    if (typeof manifest.icon !== "string" || !fs.existsSync(path.resolve(rootDir, manifest.icon))) {
      throw new Error(`Invalid ${label}: icon '${manifest.icon}' does not exist`);
    }
  }
  if (manifest.author !== undefined) {
    if (typeof manifest.author !== "object" || !manifest.author || typeof manifest.author.name !== "string" || !manifest.author.name.trim()) {
      throw new Error(`Invalid ${label}: author.name must be a non-empty string`);
    }
  }
}

const VALID_CASE_STATUSES = new Set(["passed", "failed", "pending", "unknown"]);
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const SHA256_HEX_RE = /^[a-f0-9]{64}$/;

function isValidIsoCalendarDate(dateStr) {
  const m = ISO_DATE_RE.exec(dateStr);
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function collectFilesRecursive(dir, baseDir, out) {
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFilesRecursive(full, baseDir, out);
    } else if (entry.isFile()) {
      out.push(path.relative(baseDir, full).split(path.sep).join("/"));
    }
  }
}

/**
 * Compute a deterministic SHA-256 hex digest over a skill's executable prompt,
 * references, fixtures, and eval YAML files (excluding evals/RESULTS.json) so
 * stale eval results are detected whenever instructions or rubrics change.
 */
export function computeSkillContentSha256(skillDir) {
  const relPaths = [];
  const skillMd = path.join(skillDir, "SKILL.md");
  if (fs.existsSync(skillMd) && fs.statSync(skillMd).isFile()) {
    relPaths.push("SKILL.md");
  }
  collectFilesRecursive(path.join(skillDir, "references"), skillDir, relPaths);
  collectFilesRecursive(path.join(skillDir, "fixtures"), skillDir, relPaths);

  const evalsDir = path.join(skillDir, "evals");
  if (fs.existsSync(evalsDir) && fs.statSync(evalsDir).isDirectory()) {
    for (const entry of fs.readdirSync(evalsDir, { withFileTypes: true })) {
      if (entry.isFile() && (entry.name.endsWith(".yaml") || entry.name.endsWith(".yml"))) {
        relPaths.push(`evals/${entry.name}`);
      }
    }
  }

  relPaths.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const hash = createHash("sha256");
  for (const rel of relPaths) {
    const full = path.join(skillDir, ...rel.split("/"));
    const content = fs.readFileSync(full, "utf8").replace(/\r\n/g, "\n");
    hash.update(rel, "utf8");
    hash.update("\0", "utf8");
    hash.update(content, "utf8");
    hash.update("\0", "utf8");
  }
  return hash.digest("hex");
}

export function validateEvalResults(
  res,
  yamlFiles,
  slug,
  version = null,
  label = `skills/${slug}/evals/RESULTS.json`,
  options = {},
) {
  if (!res || typeof res !== "object" || Array.isArray(res)) {
    throw new Error(`Invalid RESULTS.json in ${label}: expected JSON object`);
  }
  if (
    typeof res.casesPassed !== "number" ||
    typeof res.casesTotal !== "number" ||
    !Number.isInteger(res.casesPassed) ||
    !Number.isInteger(res.casesTotal) ||
    res.casesTotal < 1 ||
    res.casesPassed < 0 ||
    res.casesPassed > res.casesTotal
  ) {
    throw new Error(`Invalid RESULTS.json counts for ${slug}`);
  }

  let casesPending = 0;
  if (res.casesPending !== undefined) {
    if (typeof res.casesPending !== "number" || !Number.isInteger(res.casesPending) || res.casesPending < 0) {
      throw new Error(`Invalid RESULTS.json casesPending (${res.casesPending}) for ${slug}`);
    }
    casesPending = res.casesPending;
  }

  if (yamlFiles.length > 0 && res.casesTotal + casesPending !== yamlFiles.length) {
    throw new Error(
      `RESULTS.json casesTotal (${res.casesTotal}) + casesPending (${casesPending}) does not match eval YAML count (${yamlFiles.length}) for ${slug}`,
    );
  }

  if (version) {
    if (typeof res.skillVersion !== "string" || !res.skillVersion.trim()) {
      throw new Error(
        `Missing skillVersion in ${label}: SKILL.md declares version '${version}'`,
      );
    }
    if (res.skillVersion !== version) {
      throw new Error(
        `Stale RESULTS.json (version mismatch) for ${slug}: SKILL.md=${version} vs RESULTS.json=${res.skillVersion}`,
      );
    }
  }

  if (options.requireRanAt && (typeof res.ranAt !== "string" || !res.ranAt.trim())) {
    throw new Error(`Missing ranAt date in ${label}`);
  }
  if (res.ranAt !== undefined) {
    if (typeof res.ranAt !== "string" || !isValidIsoCalendarDate(res.ranAt.trim())) {
      throw new Error(`Invalid ranAt date '${res.ranAt}' in ${label}: expected valid YYYY-MM-DD`);
    }
    const maxDate =
      options.today ??
      new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    if (res.ranAt.trim() > maxDate) {
      throw new Error(
        `Future ranAt date '${res.ranAt}' in ${label} exceeds current date (${maxDate})`,
      );
    }
  }

  if (res.contentSha256 === undefined) {
    if (options.requireContentSha256) {
      const hint = options.expectedContentSha256
        ? ` (current digest: ${options.expectedContentSha256})`
        : "";
      throw new Error(
        `Missing contentSha256 in ${label}: expected 64-character lowercase hex SHA-256${hint}. Re-run evals and record contentSha256.`,
      );
    }
  } else {
    if (typeof res.contentSha256 !== "string" || !SHA256_HEX_RE.test(res.contentSha256)) {
      throw new Error(
        `Invalid contentSha256 '${res.contentSha256}' in ${label}: expected 64-character lowercase hex SHA-256`,
      );
    }
    if (options.expectedContentSha256 && res.contentSha256 !== options.expectedContentSha256) {
      throw new Error(
        `Stale RESULTS.json for ${slug}: contentSha256 (${res.contentSha256}) does not match current skill/eval content digest (${options.expectedContentSha256}). Re-run evals and update RESULTS.json.`,
      );
    }
  }

  if (res.notes !== undefined && (typeof res.notes !== "string" || !res.notes.trim())) {
    throw new Error(`Invalid RESULTS.json notes for ${slug}: must be a non-empty string`);
  }

  if (res.cases !== undefined) {
    if (!Array.isArray(res.cases)) {
      throw new Error(`Invalid RESULTS.json cases for ${slug}: must be an array`);
    }
    const yamlSet = new Set(yamlFiles);
    const seen = new Set();
    const counts = { passed: 0, failed: 0, pending: 0, unknown: 0 };

    for (const entry of res.cases) {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
        throw new Error(`Invalid case entry in ${label}: expected object`);
      }
      if (typeof entry.file !== "string" || !entry.file.trim()) {
        throw new Error(`Invalid case.file in ${label}: expected non-empty string`);
      }
      if (yamlSet.size > 0 && !yamlSet.has(entry.file)) {
        throw new Error(`Case file '${entry.file}' in ${label} does not exist in evals/`);
      }
      if (seen.has(entry.file)) {
        throw new Error(`Duplicate case file '${entry.file}' in ${label}`);
      }
      seen.add(entry.file);

      if (typeof entry.status !== "string" || !VALID_CASE_STATUSES.has(entry.status)) {
        throw new Error(
          `Invalid case.status '${entry.status}' for '${entry.file}' in ${label}: expected one of passed, failed, pending, unknown`,
        );
      }
      if (entry.notes !== undefined && (typeof entry.notes !== "string" || !entry.notes.trim())) {
        throw new Error(`Invalid case.notes for '${entry.file}' in ${label}: must be a non-empty string`);
      }
      counts[entry.status] += 1;
    }

    if (yamlFiles.length > 0 && seen.size !== yamlFiles.length) {
      const missing = yamlFiles.filter((f) => !seen.has(f));
      throw new Error(
        `Incomplete cases[] in ${label}: missing eval YAML file(s): ${missing.join(", ")}`,
      );
    }

    const expectedFailed = res.casesTotal - res.casesPassed;
    if (counts.passed > res.casesPassed) {
      throw new Error(`Case-level passed count (${counts.passed}) exceeds casesPassed (${res.casesPassed}) for ${slug}`);
    }
    if (counts.failed > expectedFailed) {
      throw new Error(`Case-level failed count (${counts.failed}) exceeds failed total (${expectedFailed}) for ${slug}`);
    }
    if (counts.pending > casesPending) {
      throw new Error(`Case-level pending count (${counts.pending}) exceeds casesPending (${casesPending}) for ${slug}`);
    }
    if (yamlFiles.length > 0 && seen.size === yamlFiles.length && counts.unknown === 0) {
      if (counts.passed !== res.casesPassed || counts.failed !== expectedFailed || counts.pending !== casesPending) {
        throw new Error(
          `Case-level counts (passed=${counts.passed}, failed=${counts.failed}, pending=${counts.pending}) disagree with RESULTS.json totals (passed=${res.casesPassed}, failed=${expectedFailed}, pending=${casesPending}) for ${slug}`,
        );
      }
    }
  }

  return { ...res, casesPending };
}

export function validateEvalsSummary(evalSummary, resultsBySlug, totalSkillCount) {
  if (!evalSummary || typeof evalSummary !== "object" || Array.isArray(evalSummary)) {
    throw new Error("Invalid evals/summary.json: expected JSON object");
  }
  if (typeof evalSummary.totalSkills !== "number" || !Array.isArray(evalSummary.skills)) {
    throw new Error("Invalid evals/summary.json: missing totalSkills or skills[]");
  }
  if (evalSummary.totalSkills !== totalSkillCount) {
    throw new Error(
      `evals/summary.json totalSkills (${evalSummary.totalSkills}) does not match repository skill count (${totalSkillCount})`,
    );
  }
  if (evalSummary.evaluatedSkills !== evalSummary.skills.length) {
    throw new Error(
      `evals/summary.json evaluatedSkills (${evalSummary.evaluatedSkills}) does not match skills.length (${evalSummary.skills.length})`,
    );
  }

  const seen = new Set();
  let sumTotal = 0;
  let sumPassed = 0;
  let sumPending = 0;

  for (const entry of evalSummary.skills) {
    if (!entry || typeof entry !== "object" || typeof entry.slug !== "string") {
      throw new Error("Invalid entry in evals/summary.json skills[]");
    }
    if (seen.has(entry.slug)) {
      throw new Error(`Duplicate skill '${entry.slug}' in evals/summary.json`);
    }
    seen.add(entry.slug);

    const res = resultsBySlug.get(entry.slug);
    if (!res) {
      throw new Error(`evals/summary.json lists '${entry.slug}' but skills/${entry.slug}/evals/RESULTS.json is missing`);
    }

    const entryPending = entry.casesPending ?? 0;
    const resPending = res.casesPending ?? 0;
    const checks = [
      ["version", entry.version, res.skillVersion],
      ["casesPassed", entry.casesPassed, res.casesPassed],
      ["casesTotal", entry.casesTotal, res.casesTotal],
      ["casesPending", entryPending, resPending],
      ["model", entry.model, res.model],
      ["judgeModel", entry.judgeModel, res.judgeModel],
      ["ranAt", entry.ranAt, res.ranAt],
    ];
    for (const [field, actualVal, expectedVal] of checks) {
      if (actualVal !== expectedVal) {
        throw new Error(
          `evals/summary.json mismatch for ${entry.slug}.${field}: summary has '${actualVal}', RESULTS.json has '${expectedVal}'`,
        );
      }
    }

    sumTotal += entry.casesTotal;
    sumPassed += entry.casesPassed;
    sumPending += entryPending;
  }

  for (const slug of resultsBySlug.keys()) {
    if (!seen.has(slug)) {
      throw new Error(`skills/${slug}/evals/RESULTS.json is missing from evals/summary.json`);
    }
  }

  if (evalSummary.totalCases !== sumTotal) {
    throw new Error(
      `evals/summary.json totalCases (${evalSummary.totalCases}) disagrees with sum of skills[].casesTotal (${sumTotal})`,
    );
  }
  if (evalSummary.passedCases !== sumPassed) {
    throw new Error(
      `evals/summary.json passedCases (${evalSummary.passedCases}) disagrees with sum of skills[].casesPassed (${sumPassed})`,
    );
  }
  const summaryPending = evalSummary.pendingCases ?? 0;
  if (summaryPending !== sumPending) {
    throw new Error(
      `evals/summary.json pendingCases (${summaryPending}) disagrees with sum of skills[].casesPending (${sumPending})`,
    );
  }
}

export function validateReadmeEvals(readmeText, evalSummary) {
  const summaryBySlug = new Map(evalSummary.skills.map((s) => [s.slug, s]));
  const rowRe = /^\|\s*\[`([a-z0-9-]+)`\]\(\.\/skills\/\1\/SKILL\.md\)\s*\|[^|]*\|[^|]*\|\s*([^|]+?)\s*\|/;
  const seenInReadme = new Set();

  for (const line of readmeText.replace(/\r\n/g, "\n").split("\n")) {
    const m = line.match(rowRe);
    if (!m) continue;
    const slug = m[1];
    const evalCell = m[2].trim();
    if (seenInReadme.has(slug)) {
      throw new Error(`README.md lists skill '${slug}' more than once in eval tables`);
    }
    seenInReadme.add(slug);

    const entry = summaryBySlug.get(slug);
    if (!entry) {
      throw new Error(`README.md lists skill '${slug}' which is missing from evals/summary.json`);
    }
    const pending = entry.casesPending ?? 0;
    const expectedCell =
      pending > 0
        ? `${entry.casesPassed}/${entry.casesTotal} (${pending} pending)`
        : `${entry.casesPassed}/${entry.casesTotal}`;
    if (evalCell !== expectedCell) {
      throw new Error(
        `README.md eval count mismatch for '${slug}': README shows '${evalCell}', expected '${expectedCell}' from evals/summary.json`,
      );
    }
  }

  for (const slug of summaryBySlug.keys()) {
    if (!seenInReadme.has(slug)) {
      throw new Error(`Skill '${slug}' from evals/summary.json is missing from README.md eval tables`);
    }
  }

  const footnoteLine = readmeText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .find((line) => line.startsWith("> **Note on Evals:**"));
  if (!footnoteLine) {
    throw new Error("README.md is missing the '> **Note on Evals:**' footnote");
  }

  const expectedSummaryPhrase = `${evalSummary.passedCases}/${evalSummary.totalCases} recorded evaluation scenarios passing`;
  if (!footnoteLine.includes(expectedSummaryPhrase)) {
    throw new Error(
      `README.md eval footnote must include '${expectedSummaryPhrase}' (from evals/summary.json)`,
    );
  }

  const pendingCases = evalSummary.pendingCases ?? 0;
  if (pendingCases > 0 && !footnoteLine.includes(`${pendingCases} pending`)) {
    throw new Error(
      `README.md eval footnote must accurately note '${pendingCases} pending' un-run YAML cases`,
    );
  }

  const judgeModels = new Set(evalSummary.skills.map((s) => s.judgeModel).filter(Boolean));
  if (judgeModels.size > 1) {
    if (/same-model/i.test(footnoteLine)) {
      throw new Error(
        `README.md eval footnote falsely claims 'same-model' judge despite mixed judge models (${[...judgeModels].join(", ")})`,
      );
    }
    for (const jm of judgeModels) {
      if (!footnoteLine.includes(jm)) {
        throw new Error(
          `README.md eval footnote must list recorded judge model '${jm}'`,
        );
      }
    }
  }
}

export function auditSkillEvalFreshness(rootDir = process.cwd()) {
  const skillsDir = path.join(rootDir, "skills");
  const slugs = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));

  const skills = [];
  const staleDigestSlugs = [];
  const staleVersionSlugs = [];
  const pendingCaseSlugs = [];
  const missingSha256Slugs = [];
  const missingResultsSlugs = [];
  let freshCount = 0;

  for (const slug of slugs) {
    const skillDir = path.join(skillsDir, slug);
    const mdPath = path.join(skillDir, "SKILL.md");
    const { version } = validateSkillContent(
      fs.readFileSync(mdPath, "utf8"),
      slug,
      path.relative(rootDir, mdPath),
    );
    const currentContentSha256 = computeSkillContentSha256(skillDir);
    const resPath = path.join(skillDir, "evals", "RESULTS.json");

    if (!fs.existsSync(resPath)) {
      missingResultsSlugs.push(slug);
      skills.push({
        slug,
        skillVersion: version,
        recordedVersion: null,
        ranAt: null,
        casesPassed: 0,
        casesTotal: 0,
        casesPending: 0,
        recordedContentSha256: null,
        currentContentSha256,
        freshness: "missing_results",
      });
      continue;
    }

    const res = JSON.parse(fs.readFileSync(resPath, "utf8"));
    const recordedContentSha256 = typeof res.contentSha256 === "string" ? res.contentSha256 : null;
    const casesPending = typeof res.casesPending === "number" ? res.casesPending : 0;

    let freshness = "fresh";
    if (version && res.skillVersion !== version) {
      freshness = "stale_version";
      staleVersionSlugs.push(slug);
    } else if (recordedContentSha256 && recordedContentSha256 !== currentContentSha256) {
      freshness = "stale_digest";
      staleDigestSlugs.push(slug);
    } else if (casesPending > 0) {
      freshness = "pending_cases";
      pendingCaseSlugs.push(slug);
    } else if (!recordedContentSha256) {
      freshness = "missing_sha256";
      missingSha256Slugs.push(slug);
    } else {
      freshCount += 1;
    }

    skills.push({
      slug,
      skillVersion: version,
      recordedVersion: res.skillVersion ?? null,
      ranAt: res.ranAt ?? null,
      casesPassed: res.casesPassed ?? 0,
      casesTotal: res.casesTotal ?? 0,
      casesPending,
      recordedContentSha256,
      currentContentSha256,
      freshness,
    });
  }

  return {
    totalSkills: slugs.length,
    freshCount,
    staleDigestSlugs,
    staleVersionSlugs,
    pendingCaseSlugs,
    missingSha256Slugs,
    missingResultsSlugs,
    skills,
  };
}

export function validateRepository(rootDir = process.cwd(), options = {}) {
  const requireContentSha256 = Boolean(options.requireContentSha256);
  const skillsDir = path.join(rootDir, "skills");
  const slugs = new Set(
    fs
      .readdirSync(skillsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name),
  );

  let evalCount = 0;
  let sha256VerifiedCount = 0;
  const missingSha256Slugs = [];
  const resultsBySlug = new Map();
  for (const slug of slugs) {
    const skillDir = path.join(skillsDir, slug);
    const md = path.join(skillDir, "SKILL.md");
    if (!fs.existsSync(md)) throw new Error(`Missing SKILL.md for ${slug}`);
    const text = fs.readFileSync(md, "utf8");
    const { version } = validateSkillContent(text, slug, path.relative(rootDir, md));

    const evalsDir = path.join(skillDir, "evals");
    let yamlFiles = [];
    if (fs.existsSync(evalsDir) && fs.statSync(evalsDir).isDirectory()) {
      yamlFiles = fs
        .readdirSync(evalsDir)
        .filter((f) => f.endsWith(".yaml") || f.endsWith(".yml"))
        .sort();
      for (const yf of yamlFiles) {
        const yPath = path.join(evalsDir, yf);
        const expectedId = yf.replace(/\.ya?ml$/, "");
        validateEvalYaml(
          fs.readFileSync(yPath, "utf8"),
          expectedId,
          skillDir,
          path.relative(rootDir, yPath),
        );
        evalCount += 1;
      }
    }

    const resPath = path.join(evalsDir, "RESULTS.json");
    if (fs.existsSync(resPath)) {
      const res = JSON.parse(fs.readFileSync(resPath, "utf8"));
      const expectedContentSha256 = computeSkillContentSha256(skillDir);
      const normalized = validateEvalResults(
        res,
        yamlFiles,
        slug,
        version,
        path.relative(rootDir, resPath),
        { expectedContentSha256, requireRanAt: true, requireContentSha256 },
      );
      if (normalized.contentSha256 === expectedContentSha256) {
        sha256VerifiedCount += 1;
      } else {
        missingSha256Slugs.push(slug);
      }
      resultsBySlug.set(slug, normalized);
    }
  }

  const evalSummary = JSON.parse(fs.readFileSync(path.join(rootDir, "evals/summary.json"), "utf8"));
  validateEvalsSummary(evalSummary, resultsBySlug, slugs.size);

  const readmePath = path.join(rootDir, "README.md");
  if (fs.existsSync(readmePath)) {
    validateReadmeEvals(fs.readFileSync(readmePath, "utf8"), evalSummary);
  }

  const packs = JSON.parse(fs.readFileSync(path.join(rootDir, "packs/packs.json"), "utf8"));
  for (const pack of packs.packs) {
    for (const m of pack.members) {
      const s = m.skillId.replace(/^skill:/, "");
      if (!slugs.has(s)) throw new Error(`Pack ${pack.slug} references missing skill: ${s}`);
    }
  }

  const marketplace = JSON.parse(
    fs.readFileSync(path.join(rootDir, ".claude-plugin/marketplace.json"), "utf8"),
  );
  if (
    !marketplace.name ||
    !Array.isArray(marketplace.plugins) ||
    marketplace.plugins.length === 0
  ) {
    throw new Error("Invalid .claude-plugin/marketplace.json");
  }
  for (const p of marketplace.plugins) {
    if (!p?.name || !p?.source || !p?.description || !p?.version) {
      throw new Error("Invalid plugin entry in .claude-plugin/marketplace.json");
    }
    if (!fs.existsSync(path.resolve(rootDir, p.source))) {
      throw new Error(`Marketplace plugin source does not exist: ${p.source}`);
    }
  }

  const plugin = JSON.parse(
    fs.readFileSync(path.join(rootDir, ".claude-plugin/plugin.json"), "utf8"),
  );
  validatePluginManifest(plugin, rootDir, ".claude-plugin/plugin.json");

  const codexPlugin = JSON.parse(
    fs.readFileSync(path.join(rootDir, ".codex-plugin/plugin.json"), "utf8"),
  );
  validatePluginManifest(codexPlugin, rootDir, ".codex-plugin/plugin.json");

  return {
    skillCount: slugs.size,
    packCount: packs.packs.length,
    evalCount,
    sha256VerifiedCount,
    missingSha256Slugs: missingSha256Slugs.sort((a, b) => a.localeCompare(b)),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = new Set(process.argv.slice(2));
  if (args.has("--check-freshness")) {
    const audit = auditSkillEvalFreshness(process.cwd());
    if (args.has("--json")) {
      console.log(JSON.stringify(audit, null, 2));
    } else {
      console.log(
        `Eval freshness audit (${audit.totalSkills} skills): ${audit.freshCount} sha256-verified, ` +
          `${audit.staleDigestSlugs.length} stale digest, ${audit.staleVersionSlugs.length} stale version, ` +
          `${audit.pendingCaseSlugs.length} pending cases, ${audit.missingSha256Slugs.length} missing contentSha256.`,
      );
      if (audit.staleDigestSlugs.length > 0) {
        console.log(`  stale_digest:   ${audit.staleDigestSlugs.join(", ")}`);
      }
      if (audit.staleVersionSlugs.length > 0) {
        console.log(`  stale_version:  ${audit.staleVersionSlugs.join(", ")}`);
      }
      if (audit.pendingCaseSlugs.length > 0) {
        console.log(`  pending_cases:  ${audit.pendingCaseSlugs.join(", ")}`);
      }
      if (audit.missingSha256Slugs.length > 0) {
        console.log(`  missing_sha256: ${audit.missingSha256Slugs.length} legacy skills`);
      }
    }
    if (
      audit.staleDigestSlugs.length > 0 ||
      audit.staleVersionSlugs.length > 0 ||
      audit.missingResultsSlugs.length > 0 ||
      (args.has("--require-sha256") && audit.missingSha256Slugs.length > 0)
    ) {
      process.exit(1);
    }
  } else {
    const requireContentSha256 = args.has("--require-sha256");
    const { skillCount, packCount, evalCount, sha256VerifiedCount, missingSha256Slugs } =
      validateRepository(process.cwd(), { requireContentSha256 });
    console.log(
      `OK: ${skillCount} skills, ${evalCount} eval cases, ${packCount} packs, and plugin manifests validated ` +
        `(${sha256VerifiedCount}/${skillCount} with verified contentSha256).`,
    );
    if (missingSha256Slugs.length > 0) {
      console.warn(
        `WARN: ${missingSha256Slugs.length} skill(s) do not yet record contentSha256 in evals/RESULTS.json. ` +
          `Run \`node scripts/validate.mjs --check-freshness\` to inspect or \`--require-sha256\` to enforce.`,
      );
    }
  }
}
