#!/usr/bin/env node
/**
 * Run the read-only Playwright smoke suite.
 *
 * Local mode (default) builds the app, starts `next start` on a private port,
 * runs `e2e/smoke.py`, and shuts the server down again. Pass --base-url to test
 * an already-running deployment instead.
 *
 * Python Playwright is used deliberately: the suite needs no npm browser-test
 * dependency. The runner finds a Python interpreter that can import Playwright.
 */

import { spawn, spawnSync } from "node:child_process";
import { createWriteStream, existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextCli = path.join(root, "node_modules", "next", "dist", "bin", "next");
const smokeScript = path.join(root, "e2e", "smoke.py");
const artifactsDir = path.join(root, "e2e", "artifacts");

const options = {
  baseUrl: null,
  browser: "chromium",
  headed: false,
  port: 3100,
  skipBuild: false,
  timeout: null,
};

let activeServer = null;
let activeLog = null;
let shuttingDown = false;
const activeChildren = new Set();
const closedChildren = new WeakSet();
const terminatingChildren = new WeakSet();

function usage() {
  console.log(`Usage: node scripts/run-e2e.mjs [options]

Options:
  --base-url <url>   Test an already-running site; do not build or start a server.
  --browser <name>   chromium (default), firefox, or webkit.
  --headed           Show the browser window.
  --port <number>    Local production port (default: 3100).
  --skip-build       Reuse the existing .next production build.
  --timeout <sec>    Playwright action timeout in seconds.
  -h, --help         Show this help.

Environment:
  E2E_PYTHON         Python executable path override (may contain spaces).
  E2E_PYTHON_ARGS    Optional arguments for E2E_PYTHON, separated by whitespace;
                     single or double quotes group an argument.
  E2E_BASE_URL       Default base URL when --base-url is omitted.
`);
}

function parseArgs(argv) {
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const value = () => {
      index += 1;
      if (index >= argv.length) {
        throw new Error(`${arg} requires a value`);
      }
      return argv[index];
    };

    switch (arg) {
      case "--base-url":
        options.baseUrl = value().replace(/\/+$/, "");
        break;
      case "--browser":
        options.browser = value();
        break;
      case "--headed":
        options.headed = true;
        break;
      case "--port": {
        const port = Number.parseInt(value(), 10);
        if (!Number.isInteger(port) || port < 1 || port > 65535) {
          throw new Error("--port must be an integer between 1 and 65535");
        }
        options.port = port;
        break;
      }
      case "--skip-build":
        options.skipBuild = true;
        break;
      case "--timeout":
        options.timeout = value();
        break;
      case "-h":
      case "--help":
        usage();
        process.exit(0);
        break;
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }

  if (!options.baseUrl && process.env.E2E_BASE_URL) {
    options.baseUrl = process.env.E2E_BASE_URL.replace(/\/+$/, "");
  }
}

function trackChild(child) {
  activeChildren.add(child);
  const forget = () => activeChildren.delete(child);
  child.once("close", () => {
    closedChildren.add(child);
    forget();
  });
  child.once("exit", forget);
  child.once("error", forget);
  return child;
}

function waitForChildClose(child, timeoutMs) {
  if (!child || closedChildren.has(child)) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    let timer = null;
    const done = () => {
      if (timer) clearTimeout(timer);
      child.off("close", done);
      resolve(true);
    };

    timer = setTimeout(done, timeoutMs);
    child.once("close", done);
  });
}

function spawnOptions(extra = {}) {
  const { env: extraEnv, ...rest } = extra;
  return {
    cwd: root,
    env: {
      ...process.env,
      NEXT_TELEMETRY_DISABLED: "1",
      ...extraEnv,
    },
    // Give each child its own process group on POSIX so descendants can be
    // terminated together. Windows uses `taskkill /T` instead.
    detached: process.platform !== "win32",
    windowsHide: true,
    ...rest,
  };
}

function waitForExit(child, timeoutMs) {
  if (child.exitCode !== null) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    let timer = null;
    const onExit = () => {
      if (timer) clearTimeout(timer);
      resolve(true);
    };

    timer = setTimeout(() => {
      child.off("exit", onExit);
      resolve(false);
    }, timeoutMs);
    child.once("exit", onExit);
  });
}

async function terminateChild(child) {
  if (!child || !child.pid || child.exitCode !== null) {
    return;
  }

  terminatingChildren.add(child);

  if (process.platform === "win32") {
    // SIGTERM only terminates the direct child on Windows. taskkill /T /F
    // removes the whole tree, including Playwright browsers and grandchildren.
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
      windowsHide: true,
      timeout: 10_000,
    });
    await waitForExit(child, 5_000);
    return;
  }

  const signalGroup = (signal) => {
    try {
      process.kill(-child.pid, signal);
    } catch {
      try {
        child.kill(signal);
      } catch {
        // The process may already be gone.
      }
    }
  };

  signalGroup("SIGTERM");
  if (await waitForExit(child, 5_000)) {
    return;
  }
  signalGroup("SIGKILL");
  await waitForExit(child, 2_000);
}

function closeLogStream() {
  const stream = activeLog;
  activeLog = null;
  if (!stream || stream.writableEnded || stream.destroyed) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    stream.once("error", resolve);
    stream.end(resolve);
  });
}

async function cleanupChildren() {
  const children = [...activeChildren];
  await Promise.allSettled(children.map((child) => terminateChild(child)));
  if (activeServer) {
    await waitForChildClose(activeServer, 2_000);
  }
  await closeLogStream();
}

function run(command, args, runOptions = {}) {
  return new Promise((resolve, reject) => {
    if (shuttingDown) {
      reject(new Error("Interrupted."));
      return;
    }

    const { stdio = "inherit", ...spawnExtras } = runOptions;
    let child;
    try {
      child = spawn(command, args, {
        ...spawnOptions(spawnExtras),
        stdio,
      });
    } catch (error) {
      reject(error);
      return;
    }

    trackChild(child);

    let output = "";
    if (child.stdout) {
      child.stdout.on("data", (chunk) => {
        output += chunk.toString();
      });
    }
    if (child.stderr) {
      child.stderr.on("data", (chunk) => {
        output += chunk.toString();
      });
    }

    let settled = false;
    child.on("error", (error) => {
      if (settled) return;
      settled = true;
      reject(error);
    });
    child.on("exit", (code, signal) => {
      if (settled) return;
      settled = true;
      resolve({ code: code ?? 1, signal, output });
    });
  });
}

function splitPythonArgs(value) {
  const args = [];
  let current = "";
  let quote = null;
  let token = false;

  for (const char of value) {
    if (quote) {
      if (char === quote) {
        quote = null;
      } else {
        current += char;
      }
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      token = true;
    } else if (/\s/.test(char)) {
      if (token) {
        args.push(current);
        current = "";
        token = false;
      }
    } else {
      current += char;
      token = true;
    }
  }

  if (quote) {
    throw new Error("E2E_PYTHON_ARGS contains an unterminated quote.");
  }
  if (token) {
    args.push(current);
  }
  return args;
}

async function resolvePython() {
  const candidates = [];
  if (process.env.E2E_PYTHON) {
    // Treat E2E_PYTHON as one executable path. It is common on Windows for the
    // path to contain spaces (for example C:\Program Files\Python312).
    const prefix = process.env.E2E_PYTHON_ARGS
      ? splitPythonArgs(process.env.E2E_PYTHON_ARGS)
      : [];
    candidates.push([process.env.E2E_PYTHON, ...prefix]);
  }
  if (process.platform === "win32") {
    candidates.push(["py", "-3.12"], ["py", "-3"], ["python"]);
  } else {
    candidates.push(["python3.12"], ["python3"], ["python"]);
  }

  for (const candidate of candidates) {
    if (!candidate.length) continue;
    const [command, ...prefix] = candidate;
    const result = await run(
      command,
      [...prefix, "-c", "import playwright"],
      { stdio: "ignore" },
    ).catch(() => null);
    if (result?.code === 0) {
      return { command, prefix };
    }
  }

  throw new Error(
    "Python Playwright was not found. Install it with:\n" +
      "  py -3.12 -m pip install playwright\n" +
      "  py -3.12 -m playwright install chromium\n" +
      "or set E2E_PYTHON to a Python executable that can import playwright.",
  );
}

async function build() {
  if (!existsSync(nextCli)) {
    throw new Error(
      "node_modules/next is missing. Run `npm install` before the smoke tests.",
    );
  }

  console.log("[e2e] building the production bundle...");
  const result = await run(process.execPath, [nextCli, "build"]);
  if (result.code !== 0) {
    throw new Error(`Production build failed with exit code ${result.code}.`);
  }
}

async function waitForServer(server, port) {
  const deadline = Date.now() + 90_000;
  const url = `http://127.0.0.1:${port}/`;

  while (Date.now() < deadline) {
    if (shuttingDown) {
      throw new Error("Interrupted while waiting for the local server.");
    }
    if (server.exitCode !== null) {
      throw new Error(
        `The local production server exited before it was ready ` +
          `(code ${server.exitCode}).`,
      );
    }

    try {
      const response = await fetch(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(3_000),
      });
      if (response.status < 500) {
        return;
      }
    } catch {
      // The server is still starting.
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(`Timed out waiting for ${url} to become ready.`);
}

async function stopServer(server) {
  if (activeServer === server) {
    activeServer = null;
  }
  if (server) {
    await terminateChild(server);
    await waitForChildClose(server, 2_000);
  }
  await closeLogStream();
}

async function startServer(port) {
  if (shuttingDown) {
    throw new Error("Interrupted.");
  }

  const logPath = path.join(artifactsDir, "server.log");
  await mkdir(artifactsDir, { recursive: true });

  const server = trackChild(
    spawn(
      process.execPath,
      [nextCli, "start", "-H", "127.0.0.1", "-p", String(port)],
      spawnOptions({
        stdio: ["ignore", "pipe", "pipe"],
      }),
    ),
  );

  activeServer = server;

  const logStream = createWriteStream(logPath, { flags: "w" });
  logStream.on("error", (error) => {
    console.error(`[e2e] could not write ${logPath}: ${error.message}`);
  });
  activeLog = logStream;
  logStream.write(
    `[e2e] ${new Date().toISOString()} next start -H 127.0.0.1 -p ${port}\n`,
  );

  const forward = (chunk) => {
    process.stdout.write(chunk);
    if (!logStream.writableEnded && !logStream.destroyed) {
      logStream.write(chunk);
    }
  };
  server.stdout.on("data", forward);
  server.stderr.on("data", forward);
  server.on("exit", (code, signal) => {
    if (activeLog && !activeLog.writableEnded && !activeLog.destroyed) {
      activeLog.write(
        `[e2e] server exited (code ${code}, signal ${signal ?? "none"})\n`,
      );
    }
    if (shuttingDown || terminatingChildren.has(server)) return;
    if (code !== 0 && code !== null) {
      console.error(
        `[e2e] local server exited with code ${code}` +
          (signal ? ` (${signal})` : ""),
      );
    }
  });
  server.once("error", (error) => {
    console.error(`[e2e] could not start the local server: ${error.message}`);
  });

  console.log(`[e2e] starting production server on http://127.0.0.1:${port}`);
  const spawnFailure = new Promise((_, reject) => {
    server.once("error", reject);
  });

  try {
    await Promise.race([waitForServer(server, port), spawnFailure]);
  } catch (error) {
    await terminateChild(server);
    await waitForChildClose(server, 2_000);
    await closeLogStream();
    throw error;
  }

  return server;
}

async function main() {
  parseArgs(process.argv.slice(2));

  if (!existsSync(smokeScript)) {
    throw new Error(`Missing smoke test script: ${smokeScript}`);
  }

  const python = await resolvePython();
  console.log(
    `[e2e] python: ${[python.command, ...python.prefix].join(" ")}`,
  );

  let server = null;
  let baseUrl = options.baseUrl;
  const localMode = !baseUrl;

  try {
    if (localMode) {
      if (!options.skipBuild) {
        await build();
      } else if (!existsSync(path.join(root, ".next", "BUILD_ID"))) {
        throw new Error(
          "--skip-build was used but no production build exists. Run `npm run build` first.",
        );
      }
      server = await startServer(options.port);
      baseUrl = `http://127.0.0.1:${options.port}`;
    } else {
      console.log(`[e2e] testing deployed URL: ${baseUrl}`);
    }

    const args = [
      ...python.prefix,
      smokeScript,
      "--base-url",
      baseUrl,
      "--browser",
      options.browser,
    ];
    if (options.headed) args.push("--headed");
    if (options.timeout) args.push("--timeout", options.timeout);

    const result = await run(python.command, args);
    if (result.code !== 0) {
      console.error(`[e2e] smoke suite failed (exit code ${result.code}).`);
      return 1;
    }
    return 0;
  } finally {
    // startServer() normally returns the child, but if readiness fails it
    // throws after cleanup. Fall back to the tracked server so every path is
    // covered.
    await stopServer(server ?? activeServer);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let signalHandled = false;
  const signals = ["SIGINT", "SIGTERM"];
  if (process.platform === "win32") {
    // Windows delivers Ctrl+Break as SIGBREAK; handling it lets automated
    // interruption tests and terminal sessions run the same cleanup.
    signals.push("SIGBREAK");
  }
  for (const signal of signals) {
    process.on(signal, () => {
      if (signalHandled) {
        process.exit(signal === "SIGINT" ? 130 : signal === "SIGTERM" ? 143 : 149);
      }
      signalHandled = true;
      shuttingDown = true;
      console.error(`\n[e2e] received ${signal}; shutting down.`);
      void cleanupChildren().finally(() => {
        process.exit(signal === "SIGINT" ? 130 : signal === "SIGTERM" ? 143 : 149);
      });
    });
  }

  main()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error) => {
      console.error(`[e2e] ${error.message}`);
      process.exitCode = 1;
    });
}
