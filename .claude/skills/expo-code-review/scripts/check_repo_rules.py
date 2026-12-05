#!/usr/bin/env python3
"""Mechanical Expo/RN rules over ADDED diff lines only. Hits are candidates."""
from __future__ import annotations

import argparse, json, re, sys
from dataclasses import dataclass, field


@dataclass
class Rule:
    id: str
    pattern: str
    applies_to: str
    message: str
    severity: str
    confirm: str
    exceptions: str = ""
    exempt_paths: tuple = ()
    suppress: str = ""
    _rx: re.Pattern | None = field(default=None, repr=False)
    _suppress_rx: re.Pattern | None = field(default=None, repr=False)


THEME = r"(Colors|colors|theme|Theme|palette|tokens)\.(ts|tsx)$"

RULES = [
    Rule(
        id="view-onpress",
        pattern=r"<(View|Text)\b[^>]*\bonPress\s*=",
        applies_to=r"\.tsx$",
        message="onPress on View/Text. Use Pressable or TouchableOpacity so it is keyboard/"
                "screen-reader activatable and has a pressed state.",
        severity="blocking",
        confirm="A wrapping Pressable with the handler, and View just for layout, is fine. "
                "Read the full element.",
    ),
    Rule(
        id="raw-hex",
        pattern=r"['\"]#(?:[0-9a-fA-F]{3,8})['\"]",
        applies_to=r"\.(ts|tsx)$",
        message="Raw hex color. Use a theme token so a palette change is one file.",
        severity="should-fix",
        confirm="Icon libs (lucide, vector-icons) and SVG fills often require a literal. "
                "Theme/token files are exempt. New brand color → add a token, don't inline.",
        exempt_paths=(),
    ),
    Rule(
        id="asyncstorage-secret",
        pattern=r"AsyncStorage\.(setItem|getItem|mergeItem).{0,80}(token|password|secret|refresh|session|jwt)",
        applies_to=r"\.(ts|tsx)$",
        message="Auth/secret material going through AsyncStorage. Use SecureStore or Keychain.",
        severity="blocking",
        confirm="A non-secret flag (onboardingSeen) in AsyncStorage is fine. Read the key.",
    ),
    Rule(
        id="localstorage",
        pattern=r"(?<![\w.])(localStorage|sessionStorage)\s*\.",
        applies_to=r"\.(ts|tsx)$",
        message="Web storage API. On native this is missing or a polyfill; use SecureStore / MMKV.",
        severity="blocking",
        confirm="expo-web-only code under a Platform.OS === 'web' guard may be legitimate.",
        exempt_paths=("src/utils/storage.ts",),
    ),
    Rule(
        id="console-log",
        pattern=r"console\.(log|debug|info|table|dir)\s*\(",
        applies_to=r"\.(ts|tsx)$",
        message="console left in. In a health/auth app the object is often PII and lands in "
                "Metro, Flipper, and crash-reporter breadcrumbs.",
        severity="should-fix",
        confirm="A primitive or Error is weaker than logging a user/profile payload.",
    ),
    Rule(
        id="fetch-in-ui",
        pattern=r"\b(axios\.(get|post|put|patch|delete)|fetch\s*\()",
        applies_to=r"(screens|features|components|app)/.*\.tsx$",
        message="HTTP from a screen/component. Network belongs in services/ so it can be mocked.",
        severity="blocking",
        confirm="Ignore if CLAUDE.md says this repo inlines HTTP. Ignore test files (already skipped).",
    ),
    Rule(
        id="dimensions-module",
        pattern=r"Dimensions\.get\(\s*['\"]window['\"]\s*\)",
        applies_to=r"\.(ts|tsx)$",
        message="Dimensions.get('window') is stale after rotate/fold. useWindowDimensions() inside the component.",
        severity="should-fix",
        confirm="One-shot reads in an event handler (onLayout, orientation listener) are fine. "
                "Module-scope or render-body reads are the bug.",
    ),
    Rule(
        id="empty-catch",
        pattern=r"catch\s*(?:\([^)]*\))?\s*\{\s*\}",
        applies_to=r"\.(ts|tsx)$",
        message="Swallowed error. Becomes a blank screen with nothing in Sentry/Crashlytics.",
        severity="blocking",
        confirm="A commented, deliberate ignore of a specific error can stand.",
    ),
    Rule(
        id="hardcoded-url",
        pattern=r"https?://(?!localhost|127\.0\.0\.1|expo\.dev|exp\.host)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}",
        applies_to=r"\.(ts|tsx)$",
        message="Hard-coded host. Use the env/extra config so staging/prod cannot leak into each other.",
        severity="blocking",
        confirm="app.config.ts, eas.json comments, and docs links are exempt. Open the file.",
        exempt_paths=("app.config.ts", "app.config.js", "app.json"),
    ),
    Rule(
        id="image-no-a11y",
        pattern=r"<Image\b(?![^>]*accessibilityLabel)(?![^>]*accessible=\{false\})",
        applies_to=r"\.tsx$",
        message="Image with no accessibilityLabel and not marked decorative (accessible={false}).",
        severity="should-fix",
        confirm="Tag may span lines — read the whole element.",
    ),
    Rule(
        id="any-type",
        pattern=r":\s*any\b|as\s+any\b",
        applies_to=r"\.(ts|tsx)$",
        message="Explicit any. A renamed API field then fails at runtime.",
        severity="nit",
        confirm="Only raise on a new API shape or module boundary, not a one-line local.",
    ),
]

for r in RULES:
    r._rx = re.compile(r.pattern)
    r._suppress_rx = re.compile(r.suppress) if r.suppress else None

SKIP_PATH = re.compile(
    r"(^|/)(node_modules|dist|ios/Pods|android/build|\.expo)/"
    r"|\.(test|spec)\.tsx?$"
    r"|package-lock\.json$|yarn\.lock$"
    r"|\.(svg|png|jpe?g|gif|webp|ttf|otf)$"
)


def parse_diff(diff_text):
    path, new_line, keep = None, 0, True
    for raw in diff_text.splitlines():
        if raw.startswith("+++ b/"):
            path = raw[6:].strip()
            keep = not SKIP_PATH.search(path)
            continue
        if raw.startswith(("--- ", "diff --git", "index ")):
            continue
        if raw.startswith("@@"):
            m = re.search(r"\+(\d+)", raw)
            new_line = int(m.group(1)) if m else 0
            continue
        if path is None or not keep:
            continue
        if raw.startswith("+"):
            yield path, new_line, raw[1:]
            new_line += 1
        elif raw.startswith("-"):
            continue
        else:
            new_line += 1


def strip_comment(line, path):
    if path.endswith((".ts", ".tsx")):
        line = re.sub(r"(?<!:)//.*$", "", line)
        line = re.sub(r"/\*.*?\*/", "", line)
    return line


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("diff")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    diff_text = open(args.diff, encoding="utf-8", errors="replace").read()

    hits = []
    for path, lineno, text in parse_diff(diff_text):
        code = strip_comment(text, path)
        if not code.strip():
            continue
        for rule in RULES:
            if not re.search(rule.applies_to, path):
                continue
            if rule.id == "raw-hex" and re.search(THEME, path):
                continue
            if rule.exempt_paths and path.startswith(tuple(rule.exempt_paths)):
                continue
            if rule._suppress_rx and rule._suppress_rx.search(code):
                continue
            if rule._rx.search(code):
                hits.append({
                    "rule": rule.id, "severity": rule.severity,
                    "file": path, "line": lineno, "code": text.strip()[:160],
                    "message": rule.message, "confirm": rule.confirm,
                })

    if args.json:
        print(json.dumps(hits, indent=2))
        return 0
    if not hits:
        print("No mechanical rule candidates in the added lines.")
        return 0

    order = {"blocking": 0, "should-fix": 1, "nit": 2}
    hits.sort(key=lambda h: (order[h["severity"]], h["file"], h["line"]))
    by_rule = {}
    for h in hits:
        by_rule.setdefault(h["rule"], []).append(h)

    print(f"{len(hits)} candidate(s) across {len(by_rule)} rule(s). UNCONFIRMED.\n")
    for rule_id, group in sorted(by_rule.items(), key=lambda kv: order[kv[1][0]["severity"]]):
        print(f"[{group[0]['severity']}] {rule_id}  ({len(group)} hit(s))")
        print(f"  {group[0]['message']}")
        print(f"  before reporting: {group[0]['confirm']}")
        for h in group[:12]:
            print(f"    {h['file']}:{h['line']}  {h['code']}")
        if len(group) > 12:
            print(f"    ... and {len(group) - 12} more")
        print()
    return 0


if __name__ == "__main__":
    sys.exit(main())
