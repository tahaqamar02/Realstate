# Taha.pk Web

Professional real-estate marketplace built with Next.js App Router, TypeScript, NextAuth, Prisma, and Tailwind.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Environment Setup](#environment-setup)
- [Database Setup](#database-setup)
- [Local Development](#local-development)
- [Architecture Overview](#architecture-overview)
- [Production Commands](#production-commands)
- [Health Checks](#health-checks)
- [Scripts Reference](#scripts-reference)
- [CI Quality Gate](#ci-quality-gate)
- [Branch Protection](#branch-protection)
- [Security Reporting](#security-reporting)
- [On-call Runbook](#on-call-runbook)
- [Recommended Workflow](#recommended-workflow)
- [Release Checklist](#release-checklist)
- [Startup Troubleshooting](#startup-troubleshooting)
- [API Response Contract](#api-response-contract)

## Prerequisites

- Node.js 20+
- npm 10+
- PostgreSQL 14+ (or compatible)
- A valid `.env` based on `.env.example`

For strict production checks (`npm run doctor:strict`), ensure:

- `NEXTAUTH_URL` is a valid `https://` URL
- `NEXTAUTH_SECRET` is at least 32 characters
- `PASSWORD_RESET_WEBHOOK_URL` is configured and uses `https://`

## Quick Start

Run this sequence on a fresh machine:

```bash
copy .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

Then open `http://localhost:3000`.

If you are not on Windows PowerShell, replace the first command with:

```bash
cp .env.example .env
```

## Environment Setup

1. Copy the example file and create your local env file:

```bash
copy .env.example .env
```

2. Configure required values in `.env`:

- `DATABASE_URL`
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`

3. Optional OAuth providers (only if you plan to enable them):

- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET`
- `PASSWORD_RESET_WEBHOOK_URL` (required in production for password reset delivery)
- `PASSWORD_RESET_WEBHOOK_SECRET` (optional shared secret header for webhook auth)
- `PASSWORD_RESET_WEBHOOK_TIMEOUT_MS` (optional timeout, default `5000`)
- `RATE_LIMIT_REDIS_REST_URL` (optional Upstash Redis REST URL for shared, multi-instance limits)
- `RATE_LIMIT_REDIS_REST_TOKEN` (optional Upstash Redis REST token)
- `CACHE_REDIS_REST_URL` (optional Upstash Redis REST URL for shared anonymous public page cache)
- `CACHE_REDIS_REST_TOKEN` (optional Upstash Redis REST token for shared anonymous public page cache)
- `CACHE_REDIS_CIRCUIT_FAILURE_THRESHOLD` (optional consecutive Redis failures before opening cache circuit, default `5`)
- `CACHE_REDIS_CIRCUIT_OPEN_MS` (optional duration in ms to skip Redis cache calls while circuit is open, default `10000`)
- `CACHE_REDIS_LOG_EVENTS` (optional `true|false`, emits structured cache lock/circuit events to logs, default `false`)
- `CACHE_SLO_MAX_FALLBACK_RATE_PERCENT` (optional max allowed fallback-loader rate from cache contention events, default `25`)
- `CACHE_SLO_MAX_CIRCUIT_TRIPS` (optional max allowed cache circuit-trip events in a log sample, default `0`)
- `CACHE_SLO_MIN_EVENTS` (optional minimum cache events before cache SLO enforcement, default `20`)
- `API_SLO_P95_MS` (SLO threshold for p95 latency in ms, default `800`)
- `API_SLO_5XX_RATE_MAX_PERCENT` (SLO threshold for 5xx percentage, default `1`)
- `API_SLO_MIN_EVENTS` (minimum events required before SLO enforcement, default `50`)
- `DATABASE_POOL_MAX` (optional max PostgreSQL pool size, default `20`)
- `DATABASE_POOL_MIN` (optional min PostgreSQL pool size, default `2`)
- `DATABASE_POOL_IDLE_TIMEOUT_MS` (optional idle timeout in ms, default `30000`)
- `DATABASE_POOL_CONNECTION_TIMEOUT_MS` (optional acquire timeout in ms, default `10000`)

4. Generate Prisma client after env setup:

```bash
npm run prisma:generate
```

## Database Setup

After configuring `.env`, initialize the database schema:

```bash
npm run prisma:migrate
```

If you want sample data locally, run:

```bash
npm run prisma:seed
```

## Local Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Architecture Overview

- Framework: Next.js App Router + TypeScript
- UI: Tailwind + shared UI primitives
- Auth: NextAuth
- Data: Prisma + PostgreSQL
- Validation: Zod schemas on API/form boundaries

### Key Folders

- `src/app` — route segments for public and dashboard pages
- `src/features` — feature-scoped components and logic
- `src/components` — shared UI and layout components
- `src/lib` — utilities, API response helpers, auth, and validation
- `prisma` — Prisma schema, migrations, and seed scripts
- `scripts` — runtime startup and operational verification scripts

## Production Commands

Build and start:

```bash
npm run build
npm start
```

Auto port fallback serving:

```bash
npm run start:auto
```

Deterministic startup smoke test (start + health probe + graceful shutdown):

```bash
npm run start:auto:verify
```

Full operational quality gate (lint + build + startup verification):

```bash
npm run qa:ops
```

Optional fixed-port start commands:

```bash
npm run start:3000
npm run start:3001
```

## Health Checks

- Environment sanity check: `npm run doctor`
- Strict environment + DB readiness check: `npm run doctor:strict`
- Liveness endpoint: `GET /api/live`
- Runtime startup check: `npm run start:auto:verify`
- Full operational gate (local-friendly): `npm run qa:ops`
- Strict production gate: `npm run qa:prod`
- Lint only: `npm run lint`
- Build only: `npm run build`
- Health endpoint: `GET /api/health`

`qa:prod` enforces strict production assumptions and will fail unless these are configured:

- `NEXTAUTH_URL` uses `https://`
- `PASSWORD_RESET_WEBHOOK_URL` is set (https in production)
- `API_SLO_P95_MS` is set
- `API_SLO_5XX_RATE_MAX_PERCENT` is set
- `API_SLO_MIN_EVENTS` is set
- Database is reachable from the current environment

PowerShell local example (strict gate with explicit SLO env):

```powershell
$env:NEXTAUTH_URL='https://localhost:3000'; $env:PASSWORD_RESET_WEBHOOK_URL='https://example.local/reset-webhook'; $env:API_SLO_P95_MS='1000'; $env:API_SLO_5XX_RATE_MAX_PERCENT='0'; $env:API_SLO_MIN_EVENTS='1'; npm run qa:prod
```

Manual runtime probe examples:

```powershell
Invoke-WebRequest -UseBasicParsing http://localhost:3000 | Select-Object -ExpandProperty StatusCode
```

```bash
curl -I http://localhost:3000
```

### First-run sanity checklist

1. `npm run lint` exits with code `0`.
2. `npm run build` exits with code `0`.
3. `npm run start:auto:verify` exits with code `0` and validates `/` and `/api/live`.
4. `GET /api/health` returns success with `database: up`.
5. `GET /api/live` returns success.

## Scripts Reference

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start local development server |
| `npm run lint` | Run ESLint checks |
| `npm run build` | Create production build |
| `npm start` | Start production server with auto-port handling |
| `npm run start:auto` | Start production server with fallback port search |
| `npm run start:auto:verify` | Deterministic start/liveness/shutdown smoke test |
| `npm run doctor` | Validate local prerequisites, env config, and DB connectivity |
| `npm run doctor:strict` | Fail on DB connectivity issues and missing strict production env config |
| `npm run incident:checklist` | Print one-command incident triage and rollback checklist |
| `npm run logs:sample` | Summarize structured API request logs (latency percentiles, status, top routes) |
| `npm run logs:slo` | Enforce API SLO thresholds against structured request logs |
| `npm run logs:cache` | Summarize Redis cache lock/circuit events from structured logs |
| `npm run logs:cache:slo` | Enforce cache resilience thresholds against Redis cache event logs |
| `npm run smoke:routes` | Run full route smoke checks (public/auth/api/protected redirects) |
| `npm run ci:smoke:local` | Run CI-equivalent local smoke gate (lint/build/ops + route smoke + runtime SLO checks) |
| `npm run ci:smoke:local -- --strict` | Strict local gate (requires cache/runtime SLO event presence; fails on skipped checks) |
| `npm run qa:ops` | Run lint + build + startup verification |
| `npm run qa:prod` | Strict production gate (DB strict + readiness strict + lint + build + runtime verification) |
| `npm run start:3000` | Start production server on port 3000 |
| `npm run start:3001` | Start production server on port 3001 |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:validate` | Validate Prisma schema |
| `npm run prisma:migrate` | Run Prisma development migration |
| `npm run prisma:studio` | Open Prisma Studio |
| `npm run prisma:seed` | Seed database with initial data |

## CI Quality Gate

GitHub Actions workflow: [.github/workflows/ops-quality.yml](.github/workflows/ops-quality.yml)

What it enforces on push/PR:

1. `npm run lint`
2. `npm run build`
3. `npm run qa:ops`
4. Full route smoke check against a live app instance:

```bash
npm run smoke:routes -- --base-url http://localhost:3000 --expect-db auto
```

5. Runtime SLO checks from captured startup logs:

```bash
npm run logs:slo -- --file .artifacts/runtime.log --route api.live.GET --min-events 1 --p95-ms 1000 --max-5xx-percent 0

npm run logs:cache:slo -- --file .artifacts/runtime.log --min-events 1 --max-fallback-rate-percent 100 --max-circuit-trips 0
```

The workflow uploads `.artifacts/runtime.log` and `.artifacts/smoke-server.log` for troubleshooting when failures occur.

Run the same sequence locally:

```bash
npm run ci:smoke:local
```

Strict mode:

```bash
npm run ci:smoke:local -- --strict
```

## Branch Protection

Apply branch protection on the default branch (main or master) with these rules:

1. Require pull request before merging.
2. Require at least 1 approval.
3. Dismiss stale approvals when new commits are pushed.
4. Require status checks to pass before merge.
5. Require branches to be up to date before merge.
6. Do not allow force pushes.

Required status checks:

- Ops Quality Gate / Lint Build Ops SLO

Recommended merge policy:

- Allow squash merge.
- Disable direct pushes to protected branch.
- Restrict who can dismiss PR reviews.

## Security Reporting

- Security policy: [.github/SECURITY.md](.github/SECURITY.md)
- Public bug template: [.github/ISSUE_TEMPLATE/bug_report.yml](.github/ISSUE_TEMPLATE/bug_report.yml)
- Production incident template: [.github/ISSUE_TEMPLATE/incident_report.yml](.github/ISSUE_TEMPLATE/incident_report.yml)

Use the incident template for live-site reliability and security events. Use private disclosure channels from `SECURITY.md` for vulnerabilities.

## On-call Runbook

### Severity Levels

- `SEV-1` Critical outage or data/safety risk; broad customer impact.
- `SEV-2` Major degradation with material user impact.
- `SEV-3` Limited degradation or non-critical functionality impact.

### Escalation Flow

1. Create/assign incident using [.github/ISSUE_TEMPLATE/incident_report.yml](.github/ISSUE_TEMPLATE/incident_report.yml).
2. Collect evidence: route, status, `requestId`, and timestamps from structured logs.
3. Validate health: `GET /api/live`, `GET /api/health`, and latest CI gate status.
4. Apply immediate mitigation (rollback, traffic reduction, feature disablement).
5. Communicate status updates at fixed intervals until resolved.

Quick helper command:

```bash
npm run incident:checklist
```

### Rollback Checklist

1. Identify last known good commit/build.
2. Verify DB migration compatibility before rollback.
3. Re-deploy last known good artifact.
4. Run post-rollback checks:
  - `npm run start:auto:verify`
  - `GET /api/live` and `GET /api/health`
  - `npm run logs:slo -- --file <runtime-log> --route api.live.GET --min-events 1`
5. Continue incident monitoring for at least one stability window.

### Post-Incident

- Complete postmortem using [.github/POSTMORTEM_TEMPLATE.md](.github/POSTMORTEM_TEMPLATE.md).
- Track remediation tasks to closure before reducing severity classification.

## Recommended Workflow

### Day-to-day development

1. Start local app with `npm run dev`.
2. Make changes and run `npm run lint` before sharing.
3. If backend or schema changed, run `npm run prisma:generate`.

### Before merge or release

1. Run `npm run qa:ops` to validate lint, build, and startup verification.
2. If startup issues occur, run `npm run start:auto:verify` directly for focused diagnostics.
3. If build artifacts are missing, run `npm run build` and retry startup checks.

## Release Checklist

Before release:

1. Confirm environment variables are set for target environment.
2. Run `npm run qa:prod` and ensure all steps pass.
3. Verify database migrations are applied (`npm run prisma:migrate`).
4. Verify transactional email/reset-link delivery pipeline is configured and tested.
5. Verify `PASSWORD_RESET_WEBHOOK_URL` is configured and reachable in production.

After deploy:

1. Verify home page and dashboard routes respond successfully.
2. Verify authentication flow (login and protected dashboard access).
3. Verify property search, detail pages, and contact submission.
4. Verify `GET /api/health` returns `status: ok`.

## Scale Checklist (Toward 1M Users)

Use this checklist before high-traffic rollout:

Public anonymous search/detail reads use short-lived server cache (30s) to reduce repeated DB load.
Property create/update/image changes trigger immediate revalidation of public search/detail pages.

1. Run app with horizontal autoscaling (multiple instances) behind a load balancer.
2. Move rate limiting to shared store (Redis) for cross-instance enforcement.
3. Configure managed PostgreSQL with read replicas, connection pooling, and backups.
4. Put CDN in front of static/media assets and enable aggressive cache policy for immutable assets.
5. Add centralized logs, metrics, tracing, and alerting (error rate, latency, saturation).
6. Run load tests for auth, search, property detail, and write APIs before each major release.

### Current API Guardrails

- Property image uploads are limited to 10 files per request.
- Maximum image size is 8MB per file.
- Maximum combined upload payload is 20MB per request.
- Maximum total images per listing is 30.
- Write-heavy endpoints (auth, contact, favorites, property create/update, image upload) are rate-limited.
- Authenticated write endpoints enforce same-origin/cross-site request checks.
- API routes (including auth handlers) emit structured request logs with `route`, `method`, `path`, `status`, `durationMs`, and `requestId`.

### API Observability Quickstart

1. Capture runtime logs to a file in staging/production.
2. Run quick summary:

```bash
npm run logs:sample -- --file app.log
```

3. Filter by route:

```bash
npm run logs:sample -- --file app.log --route api.properties.POST
```

4. Trace one request by `requestId`:

```bash
npm run logs:sample -- --file app.log --request-id <request-id>
```

5. Inspect a specific status code (for example 500):

```bash
npm run logs:sample -- --file app.log --status 500
```

6. Enforce SLO thresholds from `.env` defaults:

```bash
npm run logs:slo -- --file app.log
```

7. Enforce SLO for a specific route with custom thresholds:

```bash
npm run logs:slo -- --file app.log --route api.properties.POST --p95-ms 600 --max-5xx-percent 0.5 --min-events 100
```

8. Inspect cache contention and circuit behavior:

```bash
npm run logs:cache -- --file app.log
```

9. Filter one cache event type (for example lock contention):

```bash
npm run logs:cache -- --file app.log --type redis_cache_wait_hit --top 20
```

10. Enforce cache SLO thresholds:

```bash
npm run logs:cache:slo -- --file app.log
```

## Startup Troubleshooting

- If an old terminal still shows `npm run start:auto` exit `1`, treat it as historical unless reproduced now.
- Use `npm run start:auto:verify` as the source-of-truth runtime check.
- If startup logs indicate missing production build artifacts, run `npm run build` first.

## API Response Contract

API routes use shared helpers in [src/lib/api-response.ts](src/lib/api-response.ts):

- `errorResponse(error, status, details?)`
- `successResponse(payload?, status?)`

Error shape:

```json
{
  "error": "Invalid payload",
  "details": {
    "fieldErrors": {
      "title": ["Required"]
    }
  }
}
```

Success shape:

```json
{
  "success": true,
  "message": "Operation completed",
  "data": {}
}
```

Notes:

- Existing route status codes are preserved.
- Success responses are additive (`success: true` plus existing payload fields).
- Error responses are standardized around the `error` key.
