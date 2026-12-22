const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const finalOutDir = path.join(rootDir, "build", "electron");
const tempOutDir = path.join(os.tmpdir(), "shops-app-electron-build");
const rawArgs = process.argv.slice(2);
const extraArgs = rawArgs.filter((arg) => arg !== "--no-bump");

function bumpPatchVersion() {
  const pkgPaths = [
    path.join(rootDir, "package.json"),
    path.join(rootDir, "apps", "crm-frontend", "package.json"),
    path.join(rootDir, "apps", "crm-backend", "package.json"),
  ];
  const rootPkg = JSON.parse(fs.readFileSync(pkgPaths[0], "utf8"));
  const parts = String(rootPkg.version || "1.0.0").split(".").map((n) => parseInt(n, 10) || 0);
  while (parts.length < 3) parts.push(0);
  const nextVersion = `${parts[0]}.${parts[1]}.${parts[2] + 1}`;

  for (const pkgPath of pkgPaths) {
    if (!fs.existsSync(pkgPath)) continue;
    const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
    pkg.version = nextVersion;
    fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, "utf8");
  }
  console.log(`[Build] Auto-bumped app version: ${rootPkg.version} -> ${nextVersion}`);
  return nextVersion;
}

if (!rawArgs.includes("--dir") && !rawArgs.includes("--no-bump")) {
  bumpPatchVersion();
}

fs.rmSync(tempOutDir, { recursive: true, force: true });
fs.mkdirSync(tempOutDir, { recursive: true });
fs.mkdirSync(finalOutDir, { recursive: true });

const cmd = process.platform === "win32" ? "npx.cmd" : "npx";
const args = [
  "electron-builder",
  "-c",
  "electron-builder.json",
  `--config.directories.output=${tempOutDir}`,
  ...extraArgs,
];

const res = spawnSync(cmd, args, {
  cwd: rootDir,
  stdio: "inherit",
  shell: process.platform === "win32",
});

if (res.status !== 0) {
  process.exit(res.status ?? 1);
}

for (const entry of fs.readdirSync(tempOutDir, { withFileTypes: true })) {
  const src = path.join(tempOutDir, entry.name);
  const dest = path.join(finalOutDir, entry.name);
  if (entry.isFile() && (entry.name.endsWith(".exe") || entry.name.endsWith(".blockmap"))) {
    fs.copyFileSync(src, dest);
    console.log(`[Build] Copied ${entry.name} -> ${dest}`);
  } else if (entry.isDirectory() && extraArgs.includes("--dir") && entry.name === "win-unpacked") {
    fs.rmSync(dest, { recursive: true, force: true });
    fs.cpSync(src, dest, { recursive: true });
    console.log(`[Build] Copied ${entry.name} -> ${dest}`);
  }
}
