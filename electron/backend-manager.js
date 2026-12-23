const path = require("path");
const net = require("net");
const fs = require("fs");
const { fork } = require("child_process");
const { loadProtectedBackendEnv } = require("./secret-store");

let backendProcess = null;
let backendExitError = null;
let lastBackendError = "";

function isPortOpen(port, host = "127.0.0.1") {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(500);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });
}

function waitForBackend(port, timeoutMs = 90000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = async () => {
      if (backendExitError) return reject(backendExitError);
      if (await isPortOpen(port)) return resolve();
      if (Date.now() - start > timeoutMs) {
        stopBackendServer();
        const extra = lastBackendError ? `\n\nBackend log:\n${lastBackendError}` : "";
        return reject(new Error(`Backend API startup timed out after ${timeoutMs}ms on port ${port}${extra}`));
      }
      setTimeout(check, 250);
    };
    check();
  });
}

function resolveBackendPaths(app) {
  if (app.isPackaged) {
    const backendEntry = path.join(process.resourcesPath, "backend", "dist", "main.js");
    const backendDir = path.join(process.resourcesPath, "backend");
    return { backendEntry, backendDir };
  }
  const backendDir = path.resolve(app.getAppPath(), "apps", "crm-backend");
  const backendEntry = path.join(backendDir, "dist", "main.js");
  return { backendEntry, backendDir };
}

async function ensureBackendRunning(app, port = 4000) {
  if (await isPortOpen(port)) {
    console.log(`[Electron] Backend API already running on port ${port}.`);
    return;
  }

  backendExitError = null;
  lastBackendError = "";

  const { backendEntry, backendDir } = resolveBackendPaths(app);
  if (!fs.existsSync(backendEntry)) {
    throw new Error(
      `Backend build not found at: ${backendEntry}\nRun "npm run api:build" before launching Electron.`
    );
  }

  console.log(`[Electron] Starting crm-backend on port ${port}...`);
  const rootNodeModules = path.resolve(app.getAppPath(), "node_modules");
  const tsconfigRegister = path.join(rootNodeModules, "tsconfig-paths", "register.js");
  const execArgv = fs.existsSync(tsconfigRegister) ? ["-r", tsconfigRegister] : [];
  const installRoot = app.isPackaged
    ? path.dirname(app.getPath("exe"))
    : app.getAppPath();
  const appDataDir = process.env.APP_DATA_DIR || path.join(installRoot, "ShopPOS_Data");
  const protectedEnv = loadProtectedBackendEnv(app, backendDir, appDataDir);

  backendProcess = fork(backendEntry, [], {
    cwd: backendDir,
    execArgv,
    env: {
      ...process.env,
      ...protectedEnv,
      PORT: String(port),
      NODE_ENV: "production",
      ELECTRON_RUN_AS_NODE: "1",
      APP_DATA_DIR: appDataDir,
    },
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });

  backendProcess.stdout?.on("data", (data) => {
    const msg = data.toString();
    console.log(`[Backend API]: ${msg}`);
    lastBackendError = (lastBackendError + "\n" + msg).trim().slice(-1000);
  });

  backendProcess.stderr?.on("data", (data) => {
    const msg = data.toString();
    console.error(`[Backend Error]: ${msg}`);
    lastBackendError = (lastBackendError + "\n" + msg).trim().slice(-1000);
  });

  backendProcess.on("exit", (code) => {
    if (code !== null && code !== 0) {
      backendExitError = new Error(
        `Backend API exited unexpectedly (code: ${code}).${lastBackendError ? `\n\n${lastBackendError}` : ""}`
      );
    }
  });

  await waitForBackend(port);
}

function stopBackendServer() {
  if (backendProcess) {
    backendProcess.kill();
    backendProcess = null;
  }
}

module.exports = {
  ensureBackendRunning,
  stopBackendServer,
};
