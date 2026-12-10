const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const pkg = JSON.parse(
  fs.readFileSync(path.join(rootDir, "package.json"), "utf8"),
);

const match = /^(\d+\.\d+\.\d+)-enhanced\.(\d+)$/.exec(pkg.version || "");
if (!match) {
  console.error(
    `[sync-manifest-version] Unexpected package.json version "${pkg.version}", expected X.Y.Z-enhanced.N`,
  );
  process.exit(1);
}

const chromeVersion = `${match[1]}.${match[2]}`;
const versionName = pkg.version;

for (const target of ["chrome-mv3-prod", "chrome-mv3-dev"]) {
  const manifestPath = path.join(rootDir, "build", target, "manifest.json");
  if (!fs.existsSync(manifestPath)) continue;

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  manifest.version = chromeVersion;
  manifest.version_name = versionName;
  fs.writeFileSync(manifestPath, JSON.stringify(manifest));
  console.log(
    `[sync-manifest-version] Updated ${path.relative(rootDir, manifestPath)}: version=${chromeVersion}, version_name=${versionName}`,
  );
}
