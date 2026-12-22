const path = require("path");
const http = require("http");
const { fork } = require("child_process");
const net = require("net");
const fs = require("fs");

let serverProcess = null;
let serverExitError = null;
let lastServerError = "";

function getAvailablePort(defaultPort = 3000) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(defaultPort, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
    server.on("error", () => {
      const fallbackServer = net.createServer();
      fallbackServer.listen(0, "127.0.0.1", () => {
        const { port } = fallbackServer.address();
        fallbackServer.close(() => resolve(port));
      });
    });
  });
}

function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      if (serverExitError) return reject(serverExitError);
      const req = http.get(url, (res) => {
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (serverExitError) return reject(serverExitError);
        if (Date.now() - start > timeoutMs) {
          const extra = lastServerError ? `\n\nServer error log:\n${lastServerError}` : "";
          reject(new Error(`Next.js server startup timed out after ${timeoutMs}ms at ${url}${extra}`));
        } else {
          setTimeout(check, 250);
        }
      });
      req.end();
    };
    check();
  });
}

function resolveServerPaths(app) {
  const stagedDir = path.join(app.getAppPath(), "build", "staging", "frontend");
  const fallbackDir = path.join(app.getAppPath(), "apps", "crm-frontend", ".next", "standalone");
  const baseDir = app.isPackaged
    ? path.join(process.resourcesPath, "standalone")
    : (fs.existsSync(stagedDir) ? stagedDir : fallbackDir);

  const serverPath = path.join(baseDir, "apps", "crm-frontend", "server.js");
  const nodeModulesPath = path.join(baseDir, "node_modules");

  if (!fs.existsSync(serverPath)) {
    throw new Error(
      `Next.js standalone server not found at: ${serverPath}\nRun "npm run desktop:prepare" before launching Electron.`
    );
  }
  return { serverPath, nodeModulesPath };
}

function startStandaloneServer(app, port, electronToken) {
  serverExitError = null;
  lastServerError = "";

  const { serverPath, nodeModulesPath } = resolveServerPaths(app);
  console.log(`[Electron] Starting Next.js standalone server on port ${port}...`);

  const serverDir = path.dirname(serverPath);
  const currentPaths = process.env.NODE_PATH ? process.env.NODE_PATH.split(path.delimiter) : [];
  if (fs.existsSync(nodeModulesPath) && !currentPaths.includes(nodeModulesPath)) {
    currentPaths.unshift(nodeModulesPath);
  }

  const childEnv = {
    ...process.env,
    PORT: String(port),
    HOSTNAME: "127.0.0.1",
    NODE_ENV: "production",
    ELECTRON_RUN_AS_NODE: "1",
    ELECTRON_APP_TOKEN: electronToken,
    NODE_PATH: currentPaths.join(path.delimiter),
  };

  serverProcess = fork(serverPath, [], {
    cwd: serverDir,
    env: childEnv,
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });

  serverProcess.stdout?.on("data", (data) => {
    console.log(`[Next.js Server]: ${data}`);
  });

  serverProcess.stderr?.on("data", (data) => {
    const msg = data.toString();
    console.error(`[Next.js Error]: ${msg}`);
    lastServerError = (lastServerError + "\n" + msg).trim().slice(-1000);
  });

  serverProcess.on("exit", (code, signal) => {
    console.log(`[Electron] Next.js server exited with code ${code}, signal ${signal}`);
    if (code !== null && code !== 0) {
      serverExitError = new Error(
        `Next.js server stopped unexpectedly (code: ${code}).${lastServerError ? `\n\n${lastServerError}` : ""}`
      );
    }
  });
}

function stopStandaloneServer() {
  if (serverProcess) {
    serverProcess.kill();
    serverProcess = null;
  }
}

module.exports = {
  getAvailablePort,
  waitForServer,
  startStandaloneServer,
  stopStandaloneServer,
};
