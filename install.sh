#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILLS_DIR="${SCRIPT_DIR}/skills"
PACKS_FILE="${SCRIPT_DIR}/packs/packs.json"
TARGET_DIR=".agents/skills"
FORCE=false
MODE=""
NAME=""

usage() {
  cat <<'EOF'
TravelKit Skills Installer

Usage:
  /path/to/install.sh --skill <slug> [--target <dir>] [--force]
  /path/to/install.sh --pack <pack-slug> [--target <dir>] [--force]
  /path/to/install.sh --all [--target <dir>] [--force]
  /path/to/install.sh --list

Options:
  --skill <slug>     Install one skill by slug (e.g. fare-rules-parser)
  --pack <slug>      Install all first-party skills in a curated pack
  --all              Install all 50 first-party skills
  --target <dir>     Destination skills folder (default: ./.agents/skills in current working directory)
                     Examples: .claude/skills, ~/.claude/skills, .cursor/skills, .codex/skills
  -f, --force        Overwrite existing skill directories in the target folder
  --list             List all available skills and packs
  -h, --help         Show this help
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --skill)
      [[ $# -ge 2 && -n "${2:-}" ]] || { echo "Error: --skill requires a slug" >&2; usage >&2; exit 1; }
      MODE="skill"; NAME="$2"; shift 2 ;;
    --pack)
      [[ $# -ge 2 && -n "${2:-}" ]] || { echo "Error: --pack requires a pack slug" >&2; usage >&2; exit 1; }
      MODE="pack"; NAME="$2"; shift 2 ;;
    --all)   MODE="all"; shift ;;
    --list)  MODE="list"; shift ;;
    --target)
      [[ $# -ge 2 && -n "${2:-}" ]] || { echo "Error: --target requires a directory path" >&2; usage >&2; exit 1; }
      TARGET_DIR="$2"; shift 2 ;;
    -f|--force) FORCE=true; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $1" >&2; usage >&2; exit 1 ;;
  esac
done

if [[ -z "$MODE" ]]; then
  usage
  exit 1
fi

if [[ "$MODE" == "list" ]]; then
  echo "Available skills:"
  for d in "${SKILLS_DIR}"/*/; do
    echo "  - $(basename "$d")"
  done
  if command -v node >/dev/null 2>&1 && [[ -f "$PACKS_FILE" ]]; then
    echo ""
    echo "Available packs:"
    node -e '
      const p = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
      for (const pack of p.packs) console.log(`  - ${pack.slug} (${pack.members.length} skills): ${pack.title}`);
    ' "$PACKS_FILE"
  fi
  exit 0
fi

validate_slug() {
  local kind="$1"
  local value="$2"
  if [[ ! "$value" =~ ^[a-z0-9][a-z0-9-]*$ ]]; then
    echo "Error: invalid ${kind} slug '${value}' (expected lowercase alphanumeric and hyphens only)" >&2
    exit 1
  fi
}

precheck_targets() {
  local slug
  local conflicts=()
  for slug in "$@"; do
    validate_slug "skill" "$slug"
    if [[ ! -d "${SKILLS_DIR}/${slug}" ]]; then
      echo "Error: skill '${slug}' not found in ${SKILLS_DIR}" >&2
      exit 1
    fi
    if [[ ( -e "${TARGET_DIR}/${slug}" || -L "${TARGET_DIR}/${slug}" ) && "$FORCE" != "true" ]]; then
      conflicts+=("${TARGET_DIR}/${slug}")
    fi
  done
  if [[ ${#conflicts[@]} -gt 0 ]]; then
    echo "Error: destination already exists (no files were modified; re-run with --force to overwrite):" >&2
    for c in "${conflicts[@]}"; do
      echo "  - ${c}" >&2
    done
    exit 1
  fi
}

_ACTIVE_STAGE=""
_ACTIVE_BACKUP_PARENT=""
_ACTIVE_BACKUP=""
_ACTIVE_DEST=""

cleanup_active_install() {
  if [[ -n "$_ACTIVE_BACKUP" && ( -e "$_ACTIVE_BACKUP" || -L "$_ACTIVE_BACKUP" ) && -n "$_ACTIVE_DEST" && ! -e "$_ACTIVE_DEST" && ! -L "$_ACTIVE_DEST" ]]; then
    mv "$_ACTIVE_BACKUP" "$_ACTIVE_DEST" 2>/dev/null || true
  fi
  if [[ -n "$_ACTIVE_BACKUP_PARENT" && -d "$_ACTIVE_BACKUP_PARENT" ]]; then
    if [[ -z "$_ACTIVE_BACKUP" || ( ! -e "$_ACTIVE_BACKUP" && ! -L "$_ACTIVE_BACKUP" ) || -e "$_ACTIVE_DEST" || -L "$_ACTIVE_DEST" ]]; then
      rm -rf "$_ACTIVE_BACKUP_PARENT" 2>/dev/null || true
    fi
  fi
  if [[ -n "$_ACTIVE_STAGE" && -d "$_ACTIVE_STAGE" ]]; then
    rm -rf "$_ACTIVE_STAGE" 2>/dev/null || true
  fi
}
trap cleanup_active_install EXIT INT TERM

install_one() {
  local slug="$1"
  validate_slug "skill" "$slug"
  local src="${SKILLS_DIR}/${slug}"
  if [[ ! -d "$src" ]]; then
    echo "Error: skill '${slug}' not found in ${SKILLS_DIR}" >&2
    exit 1
  fi
  local target_base="${TARGET_DIR%/}"
  [[ -n "$target_base" ]] || target_base="/"
  local dest="${target_base}/${slug}"
  if [[ ( -e "$dest" || -L "$dest" ) && "$FORCE" != "true" ]]; then
    echo "Error: destination '${dest}' already exists. Re-run with --force to overwrite." >&2
    exit 1
  fi
  mkdir -p "${target_base}"

  local stage_parent staged backup_parent="" backup=""
  stage_parent="$(mktemp -d "${target_base}/.${slug}.tmp.XXXXXX")"
  staged="${stage_parent}/${slug}"
  _ACTIVE_STAGE="${stage_parent}"
  _ACTIVE_BACKUP_PARENT=""
  _ACTIVE_BACKUP=""
  _ACTIVE_DEST="${dest}"

  if ! cp -R "${src}" "${staged}"; then
    rm -rf "${stage_parent}"
    _ACTIVE_STAGE=""
    _ACTIVE_DEST=""
    echo "Error: failed to stage skill '${slug}'" >&2
    exit 1
  fi

  if [[ -e "${dest}" || -L "${dest}" ]]; then
    backup_parent="$(mktemp -d "${target_base}/.${slug}.bak.XXXXXX")"
    backup="${backup_parent}/${slug}"
    _ACTIVE_BACKUP_PARENT="${backup_parent}"
    _ACTIVE_BACKUP="${backup}"

    if ! mv "${dest}" "${backup}"; then
      rm -rf "${backup_parent}" "${stage_parent}"
      _ACTIVE_STAGE=""
      _ACTIVE_BACKUP_PARENT=""
      _ACTIVE_BACKUP=""
      _ACTIVE_DEST=""
      echo "Error: failed to back up existing destination '${dest}'" >&2
      exit 1
    fi

    if ! mv "${staged}" "${dest}"; then
      mv "${backup}" "${dest}" || true
      rm -rf "${backup_parent}" "${stage_parent}"
      _ACTIVE_STAGE=""
      _ACTIVE_BACKUP_PARENT=""
      _ACTIVE_BACKUP=""
      _ACTIVE_DEST=""
      echo "Error: failed to install staged skill '${slug}' into '${dest}'; restored previous installation" >&2
      exit 1
    fi

    rm -rf "${backup_parent}"
  else
    if ! mv "${staged}" "${dest}"; then
      rm -rf "${stage_parent}"
      _ACTIVE_STAGE=""
      _ACTIVE_DEST=""
      echo "Error: failed to install staged skill '${slug}' into '${dest}'" >&2
      exit 1
    fi
  fi

  rm -rf "${stage_parent}"
  _ACTIVE_STAGE=""
  _ACTIVE_BACKUP_PARENT=""
  _ACTIVE_BACKUP=""
  _ACTIVE_DEST=""
  echo "Installed ${slug} -> ${dest}"
}

case "$MODE" in
  skill)
    [[ -n "$NAME" ]] || { echo "Error: --skill requires a slug" >&2; exit 1; }
    install_one "$NAME"
    ;;
  all)
    ALL_SLUGS=()
    for d in "${SKILLS_DIR}"/*/; do
      ALL_SLUGS+=("$(basename "$d")")
    done
    precheck_targets "${ALL_SLUGS[@]}"
    for s in "${ALL_SLUGS[@]}"; do
      install_one "$s"
    done
    ;;
  pack)
    [[ -n "$NAME" ]] || { echo "Error: --pack requires a pack slug" >&2; exit 1; }
    validate_slug "pack" "$NAME"
    command -v node >/dev/null 2>&1 || { echo "Error: node is required to resolve packs" >&2; exit 1; }
    SLUGS=$(node -e '
      const p = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
      const pack = p.packs.find(x => x.slug === process.argv[2]);
      if (!pack) { console.error("Pack not found: " + process.argv[2]); process.exit(1); }
      for (const m of pack.members) console.log(m.skillId.replace(/^skill:/, ""));
    ' "$PACKS_FILE" "$NAME")
    PACK_SLUGS=()
    for s in $SLUGS; do
      if [[ -d "${SKILLS_DIR}/${s}" ]]; then
        PACK_SLUGS+=("$s")
      else
        echo "warning: skill '${s}' in pack '${NAME}' not found under ${SKILLS_DIR}" >&2
      fi
    done
    if [[ ${#PACK_SLUGS[@]} -gt 0 ]]; then
      precheck_targets "${PACK_SLUGS[@]}"
      for s in "${PACK_SLUGS[@]}"; do
        install_one "$s"
      done
    fi
    ;;
esac

echo "Docs: https://travelkit.dev/skills · Repo: https://github.com/travelkitdev/skills"
