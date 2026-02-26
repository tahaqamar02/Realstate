import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const commands = [
  "npm run doctor",
  "npm run lint",
  "npm run build",
  "npm run start:auto:verify > .artifacts/runtime.log 2>&1",
  "npm run logs:slo -- --file .artifacts/runtime.log --route api.live.GET --min-events 1 --p95-ms 1000 --max-5xx-percent 0",
  "npm run logs:cache:slo -- --file .artifacts/runtime.log --min-events 1 --max-fallback-rate-percent 100 --max-circuit-trips 0",
];

function runCommand(command, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, {
      stdio: "inherit",
      env,
      shell: true,
    });

    child.on("error", reject);
    child.on("exit", (code) => resolve(code ?? 0));
  });
}

async function main() {
  const env = {
    ...process.env,
    DOCTOR_STRICT_DB: "1",
    VERIFY_REQUIRE_HEALTH: "1",
    VERIFY_INCLUDE_SEARCH: "1",
    CACHE_REDIS_LOG_EVENTS: process.env.CACHE_REDIS_LOG_EVENTS ?? "true",
  };

  await mkdir(path.join(process.cwd(), ".artifacts"), { recursive: true });

  for (const command of commands) {
    const exitCode = await runCommand(command, env);

    if (exitCode !== 0) {
      process.exit(exitCode);
    }
  }
}

main().catch((error) => {
  console.error("qa:prod failed to execute:", error);
  process.exit(1);
});
