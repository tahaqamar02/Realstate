import { spawn } from "node:child_process";

const child = spawn(process.execPath, ["scripts/doctor.mjs"], {
  stdio: "inherit",
  env: {
    ...process.env,
    DOCTOR_STRICT_DB: "1",
  },
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.exit(0);
    return;
  }

  process.exit(code ?? 0);
});

child.on("error", (error) => {
  console.error("Failed to run strict doctor:", error);
  process.exit(1);
});
