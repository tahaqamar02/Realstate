import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";

const workspaceRoot = process.cwd();
const failures = [];
const warnings = [];

function ok(message) {
  console.log(`✔ ${message}`);
}

function fail(message) {
  failures.push(message);
  console.error(`✖ ${message}`);
}

function warn(message) {
  warnings.push(message);
  console.warn(`⚠ ${message}`);
}

function checkNodeVersion() {
  const major = Number.parseInt(process.versions.node.split(".")[0] ?? "0", 10);

  if (Number.isNaN(major) || major < 20) {
    fail(`Node.js 20+ is required. Current version: ${process.versions.node}`);
    return;
  }

  ok(`Node.js version is supported (${process.versions.node}).`);
}

function parseEnvFile(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const entries = new Map();

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const equalIndex = line.indexOf("=");
    if (equalIndex <= 0) {
      continue;
    }

    const key = line.slice(0, equalIndex).trim();
    const value = line.slice(equalIndex + 1).trim().replace(/^"|"$/g, "");
    entries.set(key, value);
  }

  return entries;
}

function checkEnv() {
  const envPath = path.join(workspaceRoot, ".env");
  if (!fs.existsSync(envPath)) {
    fail("Missing .env file. Copy .env.example to .env and configure required values.");
    return;
  }

  ok(".env file exists.");

  const envEntries = parseEnvFile(envPath);
  const strictMode = process.env.DOCTOR_STRICT_DB === "1";
  const requiredKeys = ["DATABASE_URL", "NEXTAUTH_URL", "NEXTAUTH_SECRET"];

  for (const key of requiredKeys) {
    const value = envEntries.get(key);

    if (!value) {
      fail(`Missing required env key: ${key}`);
      continue;
    }

    if (key === "NEXTAUTH_SECRET" && value.toLowerCase().includes("replace-with")) {
      warn("NEXTAUTH_SECRET appears to be placeholder text.");
      continue;
    }

    ok(`Env key present: ${key}`);
  }

  const nextAuthUrl = envEntries.get("NEXTAUTH_URL")?.trim();
  if (nextAuthUrl) {
    try {
      const parsed = new URL(nextAuthUrl);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        fail("NEXTAUTH_URL must use http or https.");
      } else {
        ok("NEXTAUTH_URL format is valid.");
      }

      if (strictMode && parsed.protocol !== "https:") {
        fail("NEXTAUTH_URL must use https in strict production checks.");
      }
    } catch {
      fail("NEXTAUTH_URL must be a valid URL.");
    }
  }

  const nextAuthSecret = envEntries.get("NEXTAUTH_SECRET") ?? "";
  if (nextAuthSecret) {
    if (nextAuthSecret.length < 32) {
      if (strictMode) {
        fail("NEXTAUTH_SECRET must be at least 32 characters in strict production checks.");
      } else {
        warn("NEXTAUTH_SECRET should be at least 32 characters.");
      }
    } else {
      ok("NEXTAUTH_SECRET length is acceptable.");
    }
  }
}

function loadDatabaseUrl() {
  const envPath = path.join(workspaceRoot, ".env");

  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }

  if (!fs.existsSync(envPath)) {
    return undefined;
  }

  const envEntries = parseEnvFile(envPath);
  return envEntries.get("DATABASE_URL");
}

function loadEnvValue(key) {
  if (process.env[key]) {
    return process.env[key];
  }

  const envPath = path.join(workspaceRoot, ".env");
  if (!fs.existsSync(envPath)) {
    return undefined;
  }

  const envEntries = parseEnvFile(envPath);
  return envEntries.get(key);
}

function checkPrismaFiles() {
  const prismaSchemaPath = path.join(workspaceRoot, "prisma", "schema.prisma");
  if (!fs.existsSync(prismaSchemaPath)) {
    fail("Missing Prisma schema at prisma/schema.prisma.");
    return;
  }

  ok("Prisma schema found.");
}

function checkBuildArtifacts() {
  const buildIdPath = path.join(workspaceRoot, ".next", "BUILD_ID");
  if (!fs.existsSync(buildIdPath)) {
    warn("No production build artifact found (.next/BUILD_ID). Run `npm run build` before production start.");
    return;
  }

  ok("Production build artifact found (.next/BUILD_ID).");
}

function checkProductionDeliveryConfig() {
  const strictDbCheck = process.env.DOCTOR_STRICT_DB === "1";
  if (!strictDbCheck) {
    return;
  }

  const webhookUrl = loadEnvValue("PASSWORD_RESET_WEBHOOK_URL")?.trim();
  if (!webhookUrl) {
    fail("PASSWORD_RESET_WEBHOOK_URL is required for strict production checks.");
    return;
  }

  try {
    const parsed = new URL(webhookUrl);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      fail("PASSWORD_RESET_WEBHOOK_URL must use http or https.");
      return;
    }

    if (parsed.protocol !== "https:") {
      fail("PASSWORD_RESET_WEBHOOK_URL must use https in strict production checks.");
      return;
    }
  } catch {
    fail("PASSWORD_RESET_WEBHOOK_URL must be a valid URL.");
    return;
  }

  ok("PASSWORD_RESET_WEBHOOK_URL is configured for strict production checks.");
}

function checkObservabilitySloConfig() {
  const strictDbCheck = process.env.DOCTOR_STRICT_DB === "1";
  const p95Raw = loadEnvValue("API_SLO_P95_MS")?.trim();
  const max5xxRaw = loadEnvValue("API_SLO_5XX_RATE_MAX_PERCENT")?.trim();
  const minEventsRaw = loadEnvValue("API_SLO_MIN_EVENTS")?.trim();

  if (strictDbCheck) {
    if (!p95Raw) {
      fail("API_SLO_P95_MS is required for strict production checks.");
    }

    if (!max5xxRaw) {
      fail("API_SLO_5XX_RATE_MAX_PERCENT is required for strict production checks.");
    }

    if (!minEventsRaw) {
      fail("API_SLO_MIN_EVENTS is required for strict production checks.");
    }
  }

  if (p95Raw) {
    const value = Number(p95Raw);
    if (!Number.isFinite(value) || value <= 0) {
      fail("API_SLO_P95_MS must be a positive number.");
    } else {
      ok("API_SLO_P95_MS format is valid.");
    }
  }

  if (max5xxRaw) {
    const value = Number(max5xxRaw);
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      fail("API_SLO_5XX_RATE_MAX_PERCENT must be a number between 0 and 100.");
    } else {
      ok("API_SLO_5XX_RATE_MAX_PERCENT format is valid.");
    }
  }

  if (minEventsRaw) {
    const value = Number(minEventsRaw);
    if (!Number.isFinite(value) || value <= 0) {
      fail("API_SLO_MIN_EVENTS must be a positive number.");
    } else {
      ok("API_SLO_MIN_EVENTS format is valid.");
    }
  }
}

async function checkDatabaseConnectivity() {
  const connectionString = loadDatabaseUrl();
  const strictDbCheck = process.env.DOCTOR_STRICT_DB === "1";

  if (!connectionString) {
    const message = "DATABASE_URL is not set for connectivity check.";
    if (strictDbCheck) {
      fail(message);
    } else {
      warn(message);
    }
    return;
  }

  const pool = new Pool({
    connectionString,
    max: 1,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 5_000,
  });

  try {
    await pool.query("SELECT 1");
    ok("Database connectivity check passed.");
  } catch (error) {
    const baseMessage = error instanceof Error ? error.message : String(error);
    let errorCode;
    if (typeof error === "object" && error !== null && "code" in error) {
      const candidate = error.code;
      if (typeof candidate === "string") {
        errorCode = candidate;
      }
    }
    const message = baseMessage || (errorCode ? `code ${errorCode}` : "unknown database error");

    if (strictDbCheck) {
      fail(`Database connectivity check failed: ${message}`);
    } else {
      warn(`Database connectivity check failed: ${message}`);
    }
  } finally {
    await pool.end().catch(() => undefined);
  }
}

async function main() {
  console.log("Running local environment doctor checks...\n");

  checkNodeVersion();
  checkEnv();
  checkPrismaFiles();
  checkBuildArtifacts();
  checkProductionDeliveryConfig();
  checkObservabilitySloConfig();
  await checkDatabaseConnectivity();

  console.log("");

  if (warnings.length > 0) {
    console.log(`Warnings: ${warnings.length}`);
  }

  if (failures.length > 0) {
    console.error(`Failures: ${failures.length}`);
    process.exit(1);
  }

  console.log("Environment doctor checks passed.");
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Doctor failed unexpectedly: ${message}`);
  process.exit(1);
});
