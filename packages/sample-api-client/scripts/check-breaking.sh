#!/usr/bin/env bash
# Fails when the spec breaks existing callers but the major version has not changed.
# Usage: check-breaking.sh <new tag>   e.g. api-client-v1.2.0
set -euo pipefail

tag="$1"
major() { local version="${1#api-client-v}"; echo "${version%%.*}"; }

previous="$(git tag --list 'api-client-v*' --sort=-v:refname | grep -vFx "$tag" | head -n 1 || true)"
if [ -z "$previous" ]; then
  echo "First release, nothing to compare with."
  exit 0
fi
if [ "$(major "$tag")" -gt "$(major "$previous")" ]; then
  echo "New major version ($previous -> $tag), breaking changes are allowed."
  exit 0
fi

old_spec="$(mktemp)"
trap 'rm -f "$old_spec"' EXIT
git show "$previous:./openapi.json" > "$old_spec"
echo "Comparing with $previous"
oasdiff breaking "$old_spec" openapi.json --fail-on ERR
