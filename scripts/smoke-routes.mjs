import { URL } from "node:url";

function parseArgs(argv) {
  const args = {
    baseUrl: "http://localhost:3000",
    expectDb: "auto",
    timeoutMs: 8000,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === "--base-url") {
      args.baseUrl = argv[index + 1] ?? args.baseUrl;
      index += 1;
      continue;
    }

    if (token === "--expect-db") {
      const value = (argv[index + 1] ?? "").toLowerCase();
      if (["auto", "up", "down"].includes(value)) {
        args.expectDb = value;
      }
      index += 1;
      continue;
    }

    if (token === "--timeout-ms") {
      const parsed = Number(argv[index + 1]);
      if (Number.isFinite(parsed) && parsed > 0) {
        args.timeoutMs = Math.floor(parsed);
      }
      index += 1;
      continue;
    }
  }

  return args;
}

function withBase(baseUrl, path) {
  return new URL(path, baseUrl).toString();
}

async function requestStatus(url, timeoutMs) {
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

function buildChecks(dbState) {
  const checks = [
    { path: "/", expected: [200], label: "Public home" },
    { path: "/about", expected: [200], label: "About" },
    { path: "/contact", expected: [200], label: "Contact" },
    { path: "/login", expected: [200], label: "Login" },
    { path: "/register", expected: [200], label: "Register" },
    { path: "/forgot-password", expected: [200], label: "Forgot password" },
    { path: "/reset-password", expected: [200], label: "Reset password" },
    { path: "/search", expected: [200], label: "Search" },
    { path: "/api/live", expected: [200], label: "API live" },
    { path: "/dashboard", expected: [307], label: "Dashboard redirect" },
    { path: "/dashboard/favorites", expected: [307], label: "Favorites redirect" },
    { path: "/dashboard/my-listings", expected: [307], label: "My listings redirect" },
    { path: "/dashboard/profile", expected: [307], label: "Profile redirect" },
    { path: "/dashboard/transactions", expected: [307], label: "Transactions redirect" },
    { path: "/post-property", expected: [307], label: "Post property redirect" },
    { path: "/checkout", expected: [307], label: "Checkout redirect" },
  ];

  if (dbState === "up") {
    checks.push({ path: "/api/health", expected: [200], label: "API health (DB up)" });
  } else if (dbState === "down") {
    checks.push({ path: "/api/health", expected: [503], label: "API health (DB down)" });
  } else {
    checks.push({ path: "/api/health", expected: [200, 503], label: "API health (auto)" });
  }

  return checks;
}

function resolveDbExpectation(healthStatus, expectDb) {
  if (expectDb !== "auto") {
    return expectDb;
  }

  if (healthStatus === 200) {
    return "up";
  }

  if (healthStatus === 503) {
    return "down";
  }

  return "auto";
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  let baseUrl;
  try {
    baseUrl = new URL(args.baseUrl).toString();
  } catch {
    console.error(`Invalid --base-url: ${args.baseUrl}`);
    process.exit(1);
  }

  const healthStatus = await requestStatus(withBase(baseUrl, "/api/health"), args.timeoutMs);
  const dbExpectation = resolveDbExpectation(healthStatus, args.expectDb);
  const checks = buildChecks(dbExpectation);

  console.log(`base_url: ${baseUrl}`);
  console.log(`db_expectation: ${dbExpectation}`);

  let failed = 0;

  for (const check of checks) {
    const status = await requestStatus(withBase(baseUrl, check.path), args.timeoutMs);
    const pass = status !== null && check.expected.includes(status);

    const statusText = status === null ? "ERROR" : String(status);
    const expectedText = check.expected.join("/");

    console.log(`${pass ? "PASS" : "FAIL"} ${check.path.padEnd(28)} status=${statusText.padEnd(5)} expected=${expectedText.padEnd(7)} ${check.label}`);

    if (!pass) {
      failed += 1;
    }
  }

  if (failed > 0) {
    console.error(`Route smoke check failed: ${failed} checks failed.`);
    process.exit(1);
  }

  console.log("Route smoke check passed.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Unexpected error");
  process.exit(1);
});
