# PopQueue – Art Toy Live Unboxing Queue Management System

**Theme 9: Queue and Service Management System** (CPE 334 Software Engineering Project — `v1.0.0-final`)

PopQueue is an on-site virtual waiting queue management system designed for art toy stores (e.g., Crybaby Sunset Concert, Labubu Macaron, Skullpanda) offering live unboxing experiences.

---

## Implemented Scope (Sprints 1–3)

* **Sprint 1 (`F-01`–`F-04` + `BR-02 v2`):**
  * `F-01` Authentication & Role Identity (`COLLECTOR`, `BOX_MASTER`) with stateless 8h JWT and instant all-device revocation via `User.tokenVersion`
  * `F-02` Series Catalogue & Atomic Daily Queue Numbering (`CRY`, `LAB`, `SKP`, 1 active ticket per collector per series)
  * `F-03` Box Master Station Console (`Call Next` via `FOR UPDATE SKIP LOCKED`, `Verify & Start Unboxing`, `Complete Service`)
  * `F-04` Collector Live My-Ticket View with 3-second short polling across multiple series
* **Sprint 2 (`F-05`–`F-07`, `F-09`):**
  * `F-05` Collector Self-Cancellation (`WAITING` → `CANCELLED`)
  * `F-06` 120-Second No-Show Enforcement (`CALLED` → `NO_SHOW`, synchronized with `serverNow`)
  * `F-07` Public Queue Display Board (`/board`, unauthenticated, 3-second polling)
  * `F-09` Series Availability Toggle (`isActive` open/close control by assigned Box Master)
* **Sprint 3 (`F-08`, `S3-HARDEN`, Hygiene):**
  * `F-08` Daily Service Analytics (`/staff/counter` Analytics tab partitioned by `queueDate` in `Asia/Bangkok`)
  * `S3-HARDEN` Login Rate Limiting (`express-rate-limit`) & Multi-Hop Reverse Proxy Trust (`TRUST_PROXY_HOPS`)
  * Dynamic Footer Version Badge (`VITE_APP_VERSION`, default `v1.0.0-final`)

---

## Architecture & Workspaces

The repository is organized as an npm workspaces monorepo:

* `server/` — Express + TypeScript + Prisma + PostgreSQL API service
* `client/` — React + Vite + TypeScript web interface
* `e2e/` — Playwright end-to-end test suite
* `deploy/` — Cloud Run deployment (`release.sh`, `deploy.sh`, `smoke_test.py`) and stub tests
* `docs/` — Master specification (`docs/sprints/sprint-3/PopQueue_Deliverable_3_Master.md`) and sprint baselines

---

## Setup & Getting Started

### Prerequisites

* **Node.js**: `>= 20.18.0` (LTS pinned in `.nvmrc`)
* **Docker & Docker Compose**: For local PostgreSQL database container and multi-stage image builds
* **Git**

### Local Development Setup

```powershell
# 1. Clone the repository
git clone https://github.com/apfirst13/PopQueue_BFteam.git
cd PopQueue_BFteam

# 2. Copy environment configuration
Copy-Item .env.example .env
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env

# 3. Start the local PostgreSQL database container
docker compose up -d db

# 4. Install dependencies across all workspaces from clean state
npm ci

# 5. Run database migrations and seed data
npm run db:migrate
npm run db:seed

# Optional: create isolated test database before running test suites
docker compose exec db psql -U popqueue -d postgres -c "CREATE DATABASE popqueue_test;"
$env:DATABASE_URL="postgresql://popqueue:popqueue_dev_password@localhost:5432/popqueue_test"
npx --workspace=server prisma migrate deploy
npm run db:seed
Remove-Item Env:DATABASE_URL

# Alternatively: reset cleanly and re-seed anytime
npm run db:reset-demo

# 6. Start the development servers (API + Client)
npm run dev
# In a second terminal:
npm run dev --workspace=client
```

---

## Environment Variables

Copy from `.env.example`, `server/.env.example`, and `client/.env.example` (never commit `.env` files):

| Variable | Default / Example | Scope | Description |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | `development` | Server | Runtime environment (`development` / `test` / `production`) |
| `PORT` | `4000` (local) / `3000` (container) | Server | HTTP listen port |
| `TZ` | `Asia/Bangkok` | Server | Store timezone for daily `queueDate` reset |
| `DATABASE_URL` | `postgresql://popqueue:...@localhost:5432/popqueue` | Server | Primary PostgreSQL connection string |
| `DATABASE_URL_TEST` | `postgresql://popqueue:...@localhost:5432/popqueue_test?connection_limit=20` | Server | Isolated PostgreSQL database for Vitest/Playwright |
| `JWT_SECRET` | *(>= 32 chars, required)* | Server | HS256 signing secret |
| `JWT_EXPIRES_IN` | `8h` | Server | JWT token lifetime |
| `CORS_ORIGIN` | `http://localhost:3000` | Server | Allowed frontend origin |
| `BCRYPT_COST` | `10` | Server | Bcrypt salt rounds |
| `SEED_COLLECTOR_PASSWORD` | `collector_dev_password123` | Seed | Synthetic dev password for seeded collector accounts |
| `SEED_STAFF_PASSWORD` | `staff_dev_password123` | Seed | Synthetic dev password for seeded staff accounts |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Server | Login rate-limit window in milliseconds (`S3-HARDEN`) |
| `RATE_LIMIT_MAX` | `10` | Server | Max login attempts per IP per window (`S3-HARDEN`) |
| `TRUST_PROXY_HOPS` | `1` | Server | Express `trust proxy` hop count behind Cloud Run LB |
| `VITE_API_URL` | `http://localhost:4000` (`""` in Docker) | Client | Backend API base URL |
| `VITE_APP_VERSION` | `v1.0.0-final` | Client | Footer version badge (`APP_VERSION` build-arg in Docker) |
| `VITE_GIT_SHA` | `dev` | Client | Footer commit SHA badge (`GIT_SHA` build-arg in Docker) |

---

## Available Scripts & Verification

* `npm run typecheck` — Run TypeScript compiler check (`tsc --noEmit`) across all workspaces
* `npm run lint` — Lint all workspaces with ESLint
* `npm run build` — Compile and build `server` and `client` workspaces
* `npm test` — Run Vitest unit and integration suites across `server` and `client`
* `npm run test:e2e` — Run Playwright E2E journey, responsive, analytics, and access-control tests
* `npm run test:persistence` — Run database container restart persistence check (`node scripts/test-persistence.mjs`)
* `npm run dev` — Start the backend development server with hot-reload
* `npm run db:migrate` — Apply Prisma migrations (`prisma migrate dev`)
* `npm run db:seed` — Run idempotent database seed (`prisma db seed`)
* `npm run db:reset-demo` — Reset database cleanly, apply all migrations (including partial unique indexes), and re-seed 9 accounts + 3 series

---

## Docker & Cloud Run Deployment

### Unified Production Docker Build

```powershell
docker build `
  --build-arg GIT_SHA="$(git rev-parse HEAD)" `
  --build-arg APP_VERSION="v1.0.0-final" `
  -t popqueue:v1.0.0-final .
```

### Automated Cloud Run Pipeline (`.github/workflows/deploy.yml`)

Pushing a Release PR to `main` triggers:
1. `ci-docker.yml` (`test-and-docker`) — Deploy script syntax & offline stub/smoke tests (`bash -n`, `test_deploy_stub.sh`, `test_release_stub.sh`, `test_smoke.py`), Backend (`prisma generate/migrate deploy/seed` + Vitest), Frontend (Vitest + `npm run build`), and unified Docker image build (`docker build -t popqueue:latest .`)
2. Keyless Google Cloud authentication via Workload Identity Federation (WIF)
3. Multi-stage Docker build (`GIT_SHA` + `APP_VERSION="v1.0.0-final"`) pushed to Artifact Registry
4. `deploy/release.sh` — Verifies immutable `@sha256` digest, runs `popqueue-migrate` Cloud Run Job, and updates Cloud Run service `popqueue` (`--max-instances 1`)
5. `deploy/smoke_test.py` — Verifies `/api/health`, `/api/ready`, SPA HTML, `/api/series`, and optional login smoke check

---

## Seed Test Accounts (Local Development)

All local seeded accounts use `SEED_COLLECTOR_PASSWORD` and `SEED_STAFF_PASSWORD` from `.env`:

* **Collectors (`COLLECTOR`):** `collector1` .. `collector6`
* **Box Masters (`BOX_MASTER`):**
  * `staff_crybaby` (Assigned: `CRY` Crybaby Sunset Concert)
  * `staff_crybaby2` (Assigned: `CRY` Crybaby Sunset Concert)
  * `staff_labubu` (Assigned: `LAB` Labubu Macaron)

For the full Final Delivery Master Specification, Architecture, Feature Contracts (`F-01`–`F-09`, `S3-HARDEN`), and Traceability Matrix, see [PopQueue_Deliverable_3_Master.md](docs/sprints/sprint-3/PopQueue_Deliverable_3_Master.md).
