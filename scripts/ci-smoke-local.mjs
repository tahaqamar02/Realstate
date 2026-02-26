import { mkdir } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { spawn } from "node:child_process";
import { URL } from "node:url";

const ARTIFACTS_DIR = ".artifacts";
const RUNTIME_LOG = `${ARTIFACTS_DIR}/runtime.log`;
const SMOKE_SERVER_LOG = `${ARTIFACTS_DIR}/smoke-server.log`;
const DEFAULT_BASE_URL = "http://localhost:3000";
const LOCALHOST_PORT_CANDIDATES = [3000, 3001, 3002, 3003, 3004, 3005, 3006, 3007, 3008, 3009, 3010];

function parseArgs(argv) {
  const args = {
    strict: process.env.CI_SMOKE_STRICT === "1",
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === "--strict") {
      args.strict = true;
    }
  }

  return args;
}

function shellCommandForNpm(scriptName, extraArgs = []) {
  const escapedArgs = extraArgs.join(" ");
  const command = `npm run ${scriptName}${escapedArgs ? ` ${escapedArgs}` : ""}`;

  if (process.platform === "win32") {
    return {
      cmd: "cmd.exe",
      args: ["/d", "/s", "/c", command],
    };
  }

  return {
    cmd: "sh",
    args: ["-c", command],
  };
}

function runNpmScript(scriptName, extraArgs = [], envOverrides = {}) {
  const { cmd, args } = shellCommandForNpm(scriptName, extraArgs);

  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      stdio: "inherit",
      env: {
        ...process.env,
        ...envOverrides,
      },
    });

    child.on("error", reject);
    child.on("exit", (code, signal) => {
      if (signal) {
        reject(new Error(`Command interrupted: ${scriptName} (signal: ${signal})`));
        return;
      }

      if (code !== 0) {
        reject(new Error(`Command failed: npm run ${scriptName} (exit ${code ?? "unknown"})`));
        return;
      }

      resolve(undefined);
    });
  });
}

async function requestStatus(url, timeoutMs = 2_000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      redirect: "manual",
      signal: controller.signal,
    });

    return response.status;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function findLiveBaseUrl(maxAttempts = 60) {
  const defaultLiveUrl = new URL("/api/live", DEFAULT_BASE_URL).toString();

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const defaultStatus = await requestStatus(defaultLiveUrl);
    if (defaultStatus === 200) {
      return DEFAULT_BASE_URL;
    }

    for (const port of LOCALHOST_PORT_CANDIDATES) {
      const candidateBase = `http://localhost:${port}`;
      const status = await requestStatus(new URL("/api/live", candidateBase).toString());
      if (status === 200) {
        return candidateBase;
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 1_000));
  }

  throw new Error("Timed out waiting for /api/live on localhost.");
}

async function startSmokeServer() {
  await mkdir(ARTIFACTS_DIR, { recursive: true });

  const logStream = createWriteStream(SMOKE_SERVER_LOG, { flags: "w" });
  const { cmd, args } = shellCommandForNpm("start:auto");
  const child = spawn(cmd, args, {
    stdio: ["ignore", "pipe", "pipe"],
    env: process.env,
  });

  child.stdout.pipe(logStream);
  child.stderr.pipe(logStream);

  return { child, logStream };
}

async function stopSmokeServer(child, logStream) {
  if (!child.killed) {
    child.kill();
  }

  await new Promise((resolve) => {
    child.once("exit", () => resolve(undefined));
    setTimeout(() => resolve(undefined), 5_000);
  });

  await new Promise((resolve) => {
    logStream.end(resolve);
  });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  console.log("[ci:smoke:local] Running lint/build/ops gates...");
  await runNpmScript("lint");
  await runNpmScript("build");
  await runNpmScript("qa:ops");

  console.log("[ci:smoke:local] Starting app for route smoke checks...");
  const { child: smokeServer, logStream } = await startSmokeServer();

  try {
    const smokeBaseUrl = await findLiveBaseUrl();
    console.log(`[ci:smoke:local] Running route smoke against ${smokeBaseUrl} ...`);
    await runNpmScript("smoke:routes", ["--", "--base-url", smokeBaseUrl, "--expect-db", "auto"]);
  } finally {
    await stopSmokeServer(smokeServer, logStream);
  }

  console.log("[ci:smoke:local] Capturing runtime logs and enforcing SLO checks...");
  await runNpmScript(
    "start:auto:verify",
    ["--", "--runtime-log", RUNTIME_LOG],
    {
      VERIFY_INCLUDE_SEARCH: "1",
      CACHE_REDIS_LOG_EVENTS: "true",
    },
  );
  await runNpmScript("logs:slo", ["--", "--file", RUNTIME_LOG, "--route", "api.live.GET", "--min-events", "1", "--p95-ms", "1000", "--max-5xx-percent", "0"]);
  await runNpmScript(
    "logs:cache:slo",
    [
      "--",
      "--file",
      RUNTIME_LOG,
      "--min-events",
      args.strict ? "1" : "0",
      "--max-fallback-rate-percent",
      "100",
      "--max-circuit-trips",
      "0",
    ],
  );

  console.log(`[ci:smoke:local] Passed${args.strict ? " (strict mode)" : ""}.`);
  process.exit(0);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Unexpected error");
  process.exit(1);
});
