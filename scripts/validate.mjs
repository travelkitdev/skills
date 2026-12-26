#!/usr/bin/env node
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

export function validateRepository(rootDir = process.cwd()) {
  const skillsDir = path.join(rootDir, "skills");
  const slugs = new Set(
    fs
      .readdirSync(skillsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name),
  );

  let evalCount = 0;
  for (const slug of slugs) {
    const skillDir = path.join(skillsDir, slug);
    const md = path.join(skillDir, "SKILL.md");
    if (!fs.existsSync(md)) throw new Error(`Missing SKILL.md for ${slug}`);
    const text = fs.readFileSync(md, "utf8");
    const { version } = validateSkillContent(text, slug, path.relative(rootDir, md));

    const evalsDir = path.join(skillDir, "evals");
    let yamlCount = 0;
    if (fs.existsSync(evalsDir) && fs.statSync(evalsDir).isDirectory()) {
      const yamlFiles = fs
        .readdirSync(evalsDir)
        .filter((f) => f.endsWith(".yaml") || f.endsWith(".yml"))
        .sort();
      yamlCount = yamlFiles.length;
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
      if (yamlCount > 0 && res.casesTotal !== yamlCount) {
        throw new Error(
          `RESULTS.json casesTotal (${res.casesTotal}) does not match eval YAML count (${yamlCount}) for ${slug}`,
        );
      }
      if (version && res.skillVersion && res.skillVersion !== version) {
        throw new Error(
          `Version mismatch for ${slug}: SKILL.md=${version} vs RESULTS.json=${res.skillVersion}`,
        );
      }
    }
  }

  const evalSummary = JSON.parse(fs.readFileSync(path.join(rootDir, "evals/summary.json"), "utf8"));
  if (typeof evalSummary.totalSkills !== "number" || !Array.isArray(evalSummary.skills)) {
    throw new Error("Invalid evals/summary.json");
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

  return { skillCount: slugs.size, packCount: packs.packs.length, evalCount };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const { skillCount, packCount, evalCount } = validateRepository();
  console.log(`OK: ${skillCount} skills, ${evalCount} eval cases, ${packCount} packs, and plugin manifests validated.`);
}
