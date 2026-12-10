#!/usr/bin/env bash
set -euo pipefail

# Get current version from package.json
CURRENT=$(node -p "require('./package.json').version")

# Compute default Enhanced revision bump (X.Y.Z-enhanced.N -> X.Y.Z-enhanced.(N+1))
if [[ "$CURRENT" =~ ^([0-9]+\.[0-9]+\.[0-9]+)-enhanced\.([0-9]+)$ ]]; then
  BASE="${BASH_REMATCH[1]}"
  REV="${BASH_REMATCH[2]}"
  DEFAULT="${BASE}-enhanced.$((REV + 1))"
else
  DEFAULT="${CURRENT}-enhanced.1"
fi

echo "Current version: $CURRENT"
echo -n "New version [$DEFAULT]: "
read -r INPUT
VERSION="${INPUT:-$DEFAULT}"

# Validate Enhanced semver format (X.Y.Z-enhanced.N)
if ! [[ "$VERSION" =~ ^([0-9]+\.[0-9]+\.[0-9]+)-enhanced\.([0-9]+)$ ]]; then
  echo "Error: '$VERSION' is not a valid Enhanced version (expected X.Y.Z-enhanced.N)"
  exit 1
fi

BASE_VERSION="${BASH_REMATCH[1]}"
CHROME_VERSION="${BASH_REMATCH[1]}.${BASH_REMATCH[2]}"
TAG="v${VERSION}"

echo ""
echo "Releasing $TAG"
echo "  - package.json version / version_name: $VERSION"
echo "  - Plasmo base manifest.version: $BASE_VERSION (packaged as $CHROME_VERSION)"
echo "  - git tag $TAG"
echo "  - git push origin main"
echo "  - git push origin $TAG"
echo -n "Proceed? [y/N] "
read -r CONFIRM
if [[ "${CONFIRM,,}" != "y" ]]; then
  echo "Aborted."
  exit 0
fi

# Update package.json and package-lock.json version without creating a git commit/tag
npm version "$VERSION" --no-git-tag-version

# Sync Plasmo base manifest.version (3-part) and manifest.version_name in package.json
# (tools/sync-manifest-version.js injects the 4-part X.Y.Z.N during npm run build)
node -e '
const fs = require("fs");
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
pkg.manifest = pkg.manifest || {};
pkg.manifest.version = process.argv[1];
pkg.manifest.version_name = process.argv[2];
fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
' "$BASE_VERSION" "$VERSION"

# Commit the version bump
git add package.json package-lock.json
git commit -m "Release $TAG"

# Tag and push
git tag "$TAG"
git push origin main
git push origin "$TAG"

echo ""
echo "Done. $TAG pushed."
