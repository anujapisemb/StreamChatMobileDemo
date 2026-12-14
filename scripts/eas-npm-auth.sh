#!/usr/bin/env bash
# Runs on EAS before dependencies are installed (the eas-build-pre-install script in package.json).
# Signs in to GitHub Packages when the GH_PACKAGES_TOKEN secret is set. Not needed for the bundled sample.
set -euo pipefail

if [ -n "${GH_PACKAGES_TOKEN:-}" ]; then
  echo "//npm.pkg.github.com/:_authToken=${GH_PACKAGES_TOKEN}" >> "$HOME/.npmrc"
  echo "GitHub Packages sign-in added."
fi
