#!/usr/bin/env bash
# Fails when the spec breaks existing callers but the major version has not changed.
# Usage: check-breaking.sh <new tag>   e.g. api-client-v1.2.0 or api-client-v2.0.0-rc.1
#
# Compares with the highest release tag below the new version. Pre-release tags (1.2.0-rc.1) are never the base:
# a test version must not decide what the next real release is checked against.
set -euo pipefail

tag="$1"
version="${tag#api-client-v}"
release="${version%%-*}" # 2.0.0-rc.1 -> 2.0.0
major() { echo "${1%%.*}"; }

previous="$(
  {
    git tag --list 'api-client-v*' | sed 's/^api-client-v//' | grep -v -- '-' | grep -vFx "$release" || true
    echo "$release"
  } | sort -V | awk -v release="$release" '$0 == release { print previous; exit } { previous = $0 }'
)"
if [ -z "$previous" ]; then
  echo "No earlier release, nothing to compare with."
  exit 0
fi
if [ "$(major "$release")" -gt "$(major "$previous")" ]; then
  echo "New major version ($previous -> $version), breaking changes are allowed."
  exit 0
fi

old_spec="$(mktemp)"
trap 'rm -f "$old_spec"' EXIT
git show "api-client-v$previous:./openapi.json" > "$old_spec"
echo "Comparing with $previous"
oasdiff breaking "$old_spec" openapi.json --fail-on ERR
