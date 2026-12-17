#!/usr/bin/env bash
# Fetch a PR for review WITHOUT touching the working tree.
# Usage: fetch_pr.sh <pr-number-or-url> [output-dir]
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "usage: fetch_pr.sh <pr-number-or-url> [output-dir]" >&2
  exit 2
fi

PR_INPUT="$1"
PR_NUM="$(printf '%s' "$PR_INPUT" | grep -oE 'pull/[0-9]+' | grep -oE '[0-9]+' | head -1 || true)"
if [ -z "$PR_NUM" ]; then
  PR_NUM="$(printf '%s' "$PR_INPUT" | grep -oE '^#?[0-9]+$' | grep -oE '[0-9]+' | head -1 || true)"
fi
if [ -z "$PR_NUM" ]; then
  echo "error: could not parse a PR number from '$PR_INPUT'" >&2
  exit 2
fi

REPO_ROOT="$(git rev-parse --show-toplevel)"
OUT_DIR="${2:-$REPO_ROOT/.git/pr-review/$PR_NUM}"
mkdir -p "$OUT_DIR"

command -v gh >/dev/null 2>&1 || { echo "error: gh CLI not found" >&2; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "error: gh is not authenticated" >&2; exit 1; }

gh pr view "$PR_NUM" \
  --json number,title,body,baseRefName,headRefName,author,files,labels,isDraft,additions,deletions,changedFiles,url,state \
  > "$OUT_DIR/meta.json"
gh pr diff "$PR_NUM" > "$OUT_DIR/diff.patch"

python3 -c '
import json, sys
m = json.load(open(sys.argv[1]))
for f in m["files"]:
    print(f["path"])
' "$OUT_DIR/meta.json" > "$OUT_DIR/files.txt"

PR_REF="refs/remotes/pr/$PR_NUM"
git fetch -q --force origin "pull/$PR_NUM/head:$PR_REF"

BASE_BRANCH="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["baseRefName"])' "$OUT_DIR/meta.json")"
git fetch -q origin "$BASE_BRANCH" 2>/dev/null || true
MERGE_BASE="$(git merge-base "$PR_REF" "origin/$BASE_BRANCH" 2>/dev/null || echo "")"

python3 - "$OUT_DIR/meta.json" "$PR_REF" "$MERGE_BASE" <<'PY'
import json, sys
meta_path, pr_ref, merge_base = sys.argv[1], sys.argv[2], sys.argv[3]
m = json.load(open(meta_path))
draft = " [DRAFT]" if m.get("isDraft") else ""
print(f'PR #{m["number"]}{draft}: {m["title"]}')
print(f'  {m["headRefName"]} -> {m["baseRefName"]}   by @{m["author"]["login"]}')
print(f'  {m["changedFiles"]} files, +{m["additions"]}/-{m["deletions"]}')
print()
print(f'  read files at PR state:  git show {pr_ref}:<path>')
if merge_base:
    print(f'  merge base:              {merge_base}')
print()

def area(p):
    parts = p.replace("\\", "/").split("/")
    # expo-router file routes
    if "app" in parts:
        i = parts.index("app")
        return "route: " + "/".join(parts[i:i+3])
    for key in ("screens", "features", "components", "services", "navigators",
                "constants", "hooks", "store", "modules"):
        if key in parts:
            i = parts.index(key)
            return f"{key}/" + (parts[i+1] if i+1 < len(parts) else "")
    if p.startswith(".github/") or p.endswith(".yml"):
        return "ci"
    if p.startswith("ios/") or p.startswith("android/") or "eas.json" in p or "app.json" in p or "app.config" in p:
        return "native-config"
    return "other"

buckets = {}
for f in m["files"]:
    buckets.setdefault(area(f["path"]), []).append(f)

print("changed areas:")
for a in sorted(buckets, key=lambda k: -sum(x["additions"] + x["deletions"] for x in buckets[k])):
    fs = buckets[a]
    churn = sum(x["additions"] + x["deletions"] for x in fs)
    tests = sum(1 for x in fs if ".test." in x["path"] or ".spec." in x["path"])
    note = f", {tests} test" if tests else ""
    print(f"  {a}: {len(fs)} file(s), {churn} lines{note}")
PY

echo
echo "written to $OUT_DIR"
