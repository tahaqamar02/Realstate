import net from "node:net";
import path from "node:path";
import fs from "node:fs";
import { spawn } from "node:child_process";

const STARTED_AT = Date.now();
let isShuttingDown = false;
let shutdownSignal = null;

function parseBasePort(value) {
  const parsed = Number.parseInt(value ?? "3000", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 3000;
}

function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.once("error", () => {
      resolve(false);
    });

    server.once("listening", () => {
      server.close(() => resolve(true));
    });

    server.listen({ port, host: "::", exclusive: true });
  });
}

async function findAvailablePort(startPort, attempts = 30) {
  for (let offset = 0; offset < attempts; offset += 1) {
    const candidate = startPort + offset;
    if (await isPortAvailable(candidate)) {
      return candidate;
    }
  }

  return null;
}

async function main() {
  const basePort = parseBasePort(process.env.PORT);
  const port = await findAvailablePort(basePort);

  if (!port) {
    console.error(`No available port found from ${basePort} to ${basePort + 29}.`);
    process.exit(1);
  }

  if (port !== basePort) {
    console.log(`Port ${basePort} is unavailable. Starting on port ${port}.`);
  } else {
    console.log(`Starting on preferred port ${port}.`);
  }

  const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
  const child = spawn(process.execPath, [nextBin, "start", "-p", String(port)], {
    stdio: "inherit",
    env: { ...process.env, PORT: String(port) },
  });

  console.log(`start:auto launched Next.js (pid=${child.pid ?? "unknown"}, port=${port}).`);

  const forwardSignal = (signal) => {
    if (isShuttingDown) {
      return;
    }

    isShuttingDown = true;
    shutdownSignal = signal;
    console.log(`start:auto received ${signal}, forwarding to child process.`);

    if (!child.killed) {
      child.kill(signal);
    }
  };

  child.on("error", (error) => {
    console.error("Failed to start Next.js process:", error);
    process.exit(1);
  });

  child.on("exit", (code, signal) => {
    const runtimeSeconds = ((Date.now() - STARTED_AT) / 1000).toFixed(1);

    if (signal) {
      console.log(`Next.js process exited due to signal ${signal} after ${runtimeSeconds}s.`);
      process.exit(0);
      return;
    }

    if (isShuttingDown) {
      console.log(
        `Next.js process exited after shutdown request${shutdownSignal ? ` (${shutdownSignal})` : ""} in ${runtimeSeconds}s.`
      );
      process.exit(0);
      return;
    }

    if ((code ?? 0) !== 0) {
      console.error(`Next.js process exited with code ${code} after ${runtimeSeconds}s.`);

      const buildIdPath = path.join(process.cwd(), ".next", "BUILD_ID");
      if (!fs.existsSync(buildIdPath)) {
        console.error("No production build found. Run `npm run build` before `npm run start:auto`.");
      }
    }

    process.exit(code ?? 0);
  });

  process.on("SIGINT", () => forwardSignal("SIGINT"));
  process.on("SIGTERM", () => forwardSignal("SIGTERM"));
  process.on("SIGBREAK", () => forwardSignal("SIGBREAK"));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
