#!/usr/bin/env bash
# Regenerate the figures in .claude/metrics.md for an Expo / RN app.
# Usage: bash .claude/scripts/measure.sh
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"

# If the Expo app is not the git root, set APP_SRC (e.g. apps/patient/src).
SRC="${APP_SRC:-src}"
if [ ! -d "$SRC" ]; then
  if [ -d "app" ]; then SRC="."; else
    echo "no src/ or app/ — set APP_SRC" >&2
    exit 1
  fi
fi

hdr() { printf '\n== %s ==\n' "$1"; }
row() { printf '%-52s %s\n' "$1" "$2"; }

THEME_HINT='Colors.ts|colors.ts|theme.ts|Theme.ts|palette.ts|tokens.ts'

hdr "Migration ratchets"
TS=(--include='*.ts' --include='*.tsx')
row "AsyncStorage files" "$(grep -rlE 'AsyncStorage' "${TS[@]}" "$SRC" 2>/dev/null | wc -l | tr -d ' ')"
row "console.log (non-test)" "$(grep -rnE 'console\.(log|debug|info)' "${TS[@]}" "$SRC" 2>/dev/null | grep -vE '\.(test|spec)\.tsx?:' | wc -l | tr -d ' ')"
row "Dimensions.get" "$(grep -rhoE 'Dimensions\.get' "${TS[@]}" "$SRC" 2>/dev/null | wc -l | tr -d ' ')"
row "SecureStore files" "$(grep -rlE 'SecureStore|react-native-keychain' "${TS[@]}" "$SRC" 2>/dev/null | wc -l | tr -d ' ')"

hdr "Multi-line aware (line grep misses these)"
python3 - "$SRC" "$THEME_HINT" <<'PY'
import re, sys, pathlib
src, theme = pathlib.Path(sys.argv[1]), re.compile(sys.argv[2])
hex_rx = re.compile(r'#[0-9a-fA-F]{3,8}\b')
onpress_rx = re.compile(r'<(View|Text|Image)\b[^>]*?\bonPress\s*=', re.S)
role_rx = re.compile(r'<(Pressable|TouchableOpacity|TouchableHighlight|TouchableWithoutFeedback)\b([^>]*?)>', re.S)
img_rx = re.compile(r'<Image\b([^>]*?)>', re.S)

hex_n = press_n = norole = img_bare = 0
for f in list(src.rglob('*.ts')) + list(src.rglob('*.tsx')):
    if '.test.' in f.name or '.spec.' in f.name:
        continue
    text = f.read_text(errors='replace')
    if not theme.search(f.name):
        hex_n += len(hex_rx.findall(text))
    press_n += len(onpress_rx.findall(text))
    for m in role_rx.finditer(text):
        if 'accessibilityRole' not in m.group(0):
            norole += 1
    for m in img_rx.finditer(text):
        attrs = m.group(1)
        if 'accessibilityLabel' not in attrs and 'accessible={false}' not in attrs:
            img_bare += 1

print(f"{'hex outside theme files':<52} {hex_n}")
print(f"{'View/Text/Image with onPress':<52} {press_n}")
print(f"{'Pressable/Touchable without accessibilityRole':<52} {norole}")
print(f"{'Image without label / accessible=false':<52} {img_bare}")
PY

hdr "Testing"
row "test files" "$(find __tests__ -name '*.test.ts' -o -name '*.test.tsx' -o -name '*.spec.ts' -o -name '*.spec.tsx' | wc -l | tr -d ' ')"

printf '\nUpdate .claude/metrics.md with any figure that has drifted.\n'
