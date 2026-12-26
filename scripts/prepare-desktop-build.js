const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const frontendDir = path.join(rootDir, "apps", "crm-frontend");
const backendDir = path.join(rootDir, "apps", "crm-backend");
const stagingRoot = path.join(rootDir, "build", "staging");
const frontendStage = path.join(stagingRoot, "frontend");
const backendStage = path.join(stagingRoot, "backend");

function prepareFrontendStage() {
  const standaloneSrc = path.join(frontendDir, ".next", "standalone");
  if (!fs.existsSync(standaloneSrc)) {
    throw new Error(`[Build] Next.js standalone not found at ${standaloneSrc}. Run 'npm run build --workspace=crm-frontend' first.`);
  }

  fs.rmSync(frontendStage, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  fs.mkdirSync(frontendStage, { recursive: true });
  fs.cpSync(standaloneSrc, frontendStage, { recursive: true, dereference: true });

  const stageAppDir = path.join(frontendStage, "apps", "crm-frontend");
  const srcStatic = path.join(frontendDir, ".next", "static");
  if (fs.existsSync(srcStatic)) {
    const destStatic = path.join(stageAppDir, ".next", "static");
    fs.mkdirSync(destStatic, { recursive: true });
    fs.cpSync(srcStatic, destStatic, { recursive: true });
  }

  const srcPublic = path.join(frontendDir, "public");
  if (fs.existsSync(srcPublic)) {
    const destPublic = path.join(stageAppDir, "public");
    fs.mkdirSync(destPublic, { recursive: true });
    fs.cpSync(srcPublic, destPublic, { recursive: true });
  }

  const frontendEnv = path.join(frontendDir, ".env");
  const rootEnv = path.join(rootDir, ".env");
  const envToCopy = fs.existsSync(frontendEnv) ? frontendEnv : rootEnv;
  if (fs.existsSync(envToCopy)) {
    fs.copyFileSync(envToCopy, path.join(stageAppDir, ".env"));
  }

  console.log(`[Build] Staged frontend -> ${frontendStage}`);
}

function prepareBackendStage() {
  const backendDistSrc = path.join(backendDir, "dist");
  const backendPkgPath = path.join(backendDir, "package.json");
  if (!fs.existsSync(backendDistSrc)) {
    throw new Error(`[Build] Backend dist not found at ${backendDistSrc}. Run 'npm run api:build' first.`);
  }

  fs.rmSync(backendStage, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  const stageNodeModules = path.join(backendStage, "node_modules");
  fs.mkdirSync(stageNodeModules, { recursive: true });

  fs.cpSync(backendDistSrc, path.join(backendStage, "dist"), { recursive: true });
  fs.copyFileSync(backendPkgPath, path.join(backendStage, "package.json"));

  const drizzleSrc = path.join(backendDir, "drizzle");
  if (fs.existsSync(drizzleSrc)) {
    fs.cpSync(drizzleSrc, path.join(backendStage, "drizzle"), { recursive: true });
  }

  const backendEnv = path.join(backendDir, ".env");
  const rootEnv = path.join(rootDir, ".env");
  const envToCopy = fs.existsSync(backendEnv) ? backendEnv : rootEnv;
  if (fs.existsSync(envToCopy)) {
    fs.copyFileSync(envToCopy, path.join(backendStage, ".env"));
  }

  const rootPkg = JSON.parse(fs.readFileSync(backendPkgPath, "utf8"));
  const rootNodeModules = path.join(rootDir, "node_modules");
  const backendNodeModules = path.join(backendDir, "node_modules");
  const visitedDirs = new Set();
  const queue = [];

  function enqueueDeps(pkgJson, fromDir) {
    const deps = { ...(pkgJson.dependencies || {}), ...(pkgJson.optionalDependencies || {}) };
    for (const depName of Object.keys(deps)) {
      queue.push({ name: depName, fromDir });
    }
  }

  function resolvePkgDir(pkgName, fromDir) {
    for (const base of [path.join(fromDir, "node_modules"), backendNodeModules, rootNodeModules]) {
      const candidate = path.join(base, pkgName);
      const pkgJsonFile = path.join(candidate, "package.json");
      if (fs.existsSync(pkgJsonFile)) {
        return { pkgDir: fs.realpathSync(candidate), pkgJsonFile };
      }
    }
    try {
      const resolvedPkgJson = require.resolve(`${pkgName}/package.json`, { paths: [fromDir, backendDir, rootDir] });
      return { pkgDir: fs.realpathSync(path.dirname(resolvedPkgJson)), pkgJsonFile: resolvedPkgJson };
    } catch {
      return null;
    }
  }

  function scanNestedNodeModules(nmDir) {
    if (!fs.existsSync(nmDir)) return;
    for (const entry of fs.readdirSync(nmDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const entryPath = path.join(nmDir, entry.name);
      if (entry.name.startsWith("@")) {
        for (const scoped of fs.readdirSync(entryPath, { withFileTypes: true })) {
          if (!scoped.isDirectory()) continue;
          const scopedDir = path.join(entryPath, scoped.name);
          const nestedPj = path.join(scopedDir, "package.json");
          if (fs.existsSync(nestedPj)) {
            try { enqueueDeps(JSON.parse(fs.readFileSync(nestedPj, "utf8")), scopedDir); } catch {}
          }
          scanNestedNodeModules(path.join(scopedDir, "node_modules"));
        }
      } else {
        const nestedPj = path.join(entryPath, "package.json");
        if (fs.existsSync(nestedPj)) {
          try { enqueueDeps(JSON.parse(fs.readFileSync(nestedPj, "utf8")), entryPath); } catch {}
        }
        scanNestedNodeModules(path.join(entryPath, "node_modules"));
      }
    }
  }

  enqueueDeps(rootPkg, backendDir);
  let copiedCount = 0;

  while (queue.length > 0) {
    const { name, fromDir } = queue.shift();
    const resolved = resolvePkgDir(name, fromDir);
    if (!resolved) continue;
    const { pkgDir, pkgJsonFile } = resolved;
    if (visitedDirs.has(pkgDir)) continue;
    visitedDirs.add(pkgDir);

    let relDest = name;
    if (pkgDir.startsWith(rootNodeModules + path.sep)) {
      relDest = path.relative(rootNodeModules, pkgDir);
    }
    const destDir = path.join(stageNodeModules, relDest);
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(path.dirname(destDir), { recursive: true });
      fs.cpSync(pkgDir, destDir, { recursive: true, dereference: true });
      copiedCount += 1;
    }

    try {
      enqueueDeps(JSON.parse(fs.readFileSync(pkgJsonFile, "utf8")), pkgDir);
    } catch {}
    scanNestedNodeModules(path.join(pkgDir, "node_modules"));
  }

  console.log(`[Build] Staged backend (${copiedCount} packages) -> ${backendStage}`);
}

console.log("[Build] Preparing root desktop staging assets in build/staging/...");
prepareFrontendStage();
prepareBackendStage();
console.log("[Build] Root desktop staging complete!");
