import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import path from "node:path";

const STARTUP_TIMEOUT_MS = 25000;
const SHUTDOWN_TIMEOUT_MS = 10000;
const PROBE_INTERVAL_MS = 500;
const BASE_ENDPOINTS = [
  { path: "/", expectedStatus: 200 },
  { path: "/api/live", expectedStatus: 200 },
];

function parseArgs(argv) {
  const args = {
    runtimeLog: "",
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === "--runtime-log") {
      args.runtimeLog = argv[index + 1] ?? "";
      index += 1;
    }
  }

  return args;
}

function requiredEndpoints() {
  const endpoints = [...BASE_ENDPOINTS];

  if (process.env.VERIFY_REQUIRE_HEALTH === "1") {
    endpoints.push({ path: "/api/health", expectedStatus: 200 });
  }

  if (process.env.VERIFY_INCLUDE_SEARCH === "1") {
    endpoints.push({ path: "/search", expectedStatus: 200 });
  }

  return endpoints;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function detectPort(logLine) {
  const match = /localhost:(\d+)/i.exec(logLine);
  if (!match) {
    return null;
  }

  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) ? parsed : null;
}

async function waitForHealthyPort(getPort, startupDeadline) {
  let lastError = "Server did not become healthy in time.";

  while (Date.now() < startupDeadline) {
    const port = getPort();

    if (port) {
      try {
        const response = await fetch(`http://localhost:${port}`);
        if (response.ok) {
          return port;
        }

        lastError = `Server responded with status ${response.status} on port ${port}.`;
      } catch (error) {
        lastError = error instanceof Error ? error.message : String(error);
      }
    }

    await sleep(PROBE_INTERVAL_MS);
  }

  throw new Error(lastError);
}

async function shutdownChild(child) {
  if (child.killed || child.exitCode !== null) {
    return;
  }

  child.kill("SIGINT");

  const deadline = Date.now() + SHUTDOWN_TIMEOUT_MS;
  while (child.exitCode === null && Date.now() < deadline) {
    await sleep(100);
  }

  if (child.exitCode === null) {
    child.kill("SIGTERM");
  }
}

async function verifyEndpoints(port) {
  for (const endpoint of requiredEndpoints()) {
    const response = await fetch(`http://localhost:${port}${endpoint.path}`);

    if (response.status !== endpoint.expectedStatus) {
      throw new Error(
        `Endpoint ${endpoint.path} returned ${response.status} (expected ${endpoint.expectedStatus}).`,
      );
    }

    process.stdout.write(`verify:start-auto endpoint OK ${endpoint.path} (${response.status}).\n`);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  let runtimeLogStream = null;

  if (args.runtimeLog) {
    await mkdir(path.dirname(args.runtimeLog), { recursive: true });
    runtimeLogStream = createWriteStream(args.runtimeLog, { flags: "w" });
  }

  const writeStdout = (text) => {
    process.stdout.write(text);
    if (runtimeLogStream) {
      runtimeLogStream.write(text);
    }
  };

  const writeStderr = (text) => {
    process.stderr.write(text);
    if (runtimeLogStream) {
      runtimeLogStream.write(text);
    }
  };

  const child = spawn(process.execPath, ["scripts/start-auto.mjs"], {
    stdio: ["ignore", "pipe", "pipe"],
    env: process.env,
  });

  let detectedPort = null;
  let stderrBuffer = "";

  child.stdout.on("data", (chunk) => {
    const text = chunk.toString();
    writeStdout(text);

    const lines = text.split(/\r?\n/);
    for (const line of lines) {
      const port = detectPort(line);
      if (port) {
        detectedPort = port;
      }
    }
  });

  child.stderr.on("data", (chunk) => {
    const text = chunk.toString();
    stderrBuffer += text;
    writeStderr(text);
  });

  const childExit = new Promise((resolve) => {
    child.once("exit", (code, signal) => {
      resolve({ code, signal });
    });
  });

  const startupDeadline = Date.now() + STARTUP_TIMEOUT_MS;

  try {
    const healthyPort = await waitForHealthyPort(() => detectedPort, startupDeadline);
    writeStdout(`verify:start-auto healthy on port ${healthyPort}.\n`);
    await verifyEndpoints(healthyPort);
  } catch (error) {
    await shutdownChild(child);
    const result = await childExit;

    const message = error instanceof Error ? error.message : String(error);
    writeStderr(`verify:start-auto failed: ${message}\n`);

    if (result.code && result.code !== 0) {
      writeStderr(`verify:start-auto child exit code: ${result.code}\n`);
    }

    if (stderrBuffer.trim()) {
      writeStderr("verify:start-auto child stderr captured.\n");
    }

    if (runtimeLogStream) {
      await new Promise((resolve) => runtimeLogStream.end(resolve));
    }

    process.exit(1);
  }

  await shutdownChild(child);
  const result = await childExit;

  if (result.code && result.code !== 0) {
    writeStderr(`verify:start-auto shutdown exit code: ${result.code}\n`);
    if (runtimeLogStream) {
      await new Promise((resolve) => runtimeLogStream.end(resolve));
    }
    process.exit(1);
  }

  writeStdout("verify:start-auto completed successfully.\n");

  if (runtimeLogStream) {
    await new Promise((resolve) => runtimeLogStream.end(resolve));
  }
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
