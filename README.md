# FuelEU Maritime Compliance Platform

A full-stack compliance management system implementing **FuelEU Maritime Regulation (EU) 2023/1805** — specifically Articles 20 (Banking) and 21 (Pooling) and Annex IV GHG intensity calculations.

---

## Architecture Overview

Both frontend and backend follow **Hexagonal Architecture (Ports & Adapters / Clean Architecture)**:

```
Core (Pure Domain)
│  ├── domain/         ← Entities, Value Objects (no framework deps)
│  ├── application/    ← Use-cases (orchestrate domain + ports)
│  └── ports/          ← Repository interfaces (abstractions)
│
Adapters (Framework-dependent)
│  ├── inbound/http/   ← Express controllers (backend)
│  ├── outbound/       ← Repository implementations (Postgres / In-Memory)
│  └── ui/             ← React components, hooks (frontend)
│
Infrastructure
   ├── server/         ← Express app wiring + DI
   └── db/             ← Prisma schema, migrations, seed
```

**Key principle:** `core/` has zero imports from Express, React, Prisma, or any framework. All dependencies point inward.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript (strict), TailwindCSS, Recharts, Vite |
| Backend | Node.js, Express, TypeScript (strict) |
| Database | PostgreSQL via Prisma ORM |
| Testing | Jest + Supertest (backend), Vitest (frontend) |

---

## Core Formulas

```
Energy in scope (MJ) = fuelConsumption (t) × 41,000 MJ/t

Compliance Balance (CB) = (Target − Actual GHG Intensity) × Energy in scope
  • Positive CB → Surplus
  • Negative CB → Deficit

Target GHG Intensity (2025) = 89.3368 gCO₂e/MJ  (−2% vs FFC baseline 91.16)

% Difference = ((comparison / baseline) − 1) × 100
```

---

## Setup & Run

### Prerequisites

- Node.js ≥ 18
- PostgreSQL (optional — backend runs with in-memory repositories by default)

### Backend

```bash
cd backend
npm install

# Optional: use real Postgres
cp .env.example .env
# Edit DATABASE_URL in .env
npm run migrate
npm run seed

# Start dev server
npm run dev
# → http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

The frontend proxies all API calls (`/routes`, `/compliance`, `/banking`, `/pools`) to `http://localhost:5000`.

---

## Running Tests

### Backend (Jest + Supertest)

```bash
cd backend
npm test
```

Expected output:
```
PASS  tests/unit/ComputeComplianceBalance.test.ts
PASS  tests/unit/CompareRoutes.test.ts
PASS  tests/unit/BankSurplus.test.ts
PASS  tests/unit/ApplyBankedSurplus.test.ts
PASS  tests/unit/CreatePool.test.ts
PASS  tests/integration/routes.test.ts
PASS  tests/integration/banking.test.ts
Tests: 40 passed, 40 total
```

### Frontend (Vitest)

```bash
cd frontend
npm test
```

---

## API Reference

### Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/routes` | List all routes (filters: `vesselType`, `fuelType`, `year`) |
| `POST` | `/routes/:routeId/baseline` | Set a route as the baseline |
| `GET` | `/routes/comparison` | Baseline vs all other routes with compliance flags |

**GET /routes/comparison** response:
```json
{
  "success": true,
  "data": {
    "baseline": { "routeId": "R001", "ghgIntensity": 91.0, "compliant": false },
    "comparisons": [
      { "routeId": "R002", "ghgIntensity": 88.0, "percentDiff": -3.30, "compliant": true },
      { "routeId": "R003", "ghgIntensity": 93.5, "percentDiff": 2.75, "compliant": false }
    ],
    "target": 89.3368
  }
}
```

### Compliance

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/compliance/cb?shipId=R001&year=2025` | Compute & store CB snapshot |
| `GET` | `/compliance/adjusted-cb?shipId=R001&year=2025` | CB after banking adjustments |

**GET /compliance/cb** response:
```json
{
  "success": true,
  "data": {
    "shipId": "R002",
    "year": 2025,
    "cbGco2eq": 263082240,
    "isSurplus": true,
    "targetIntensity": 89.3368,
    "actualIntensity": 88.0,
    "energyInScope": 196800000
  }
}
```

### Banking (Article 20)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/banking/records?shipId=R002&year=2025` | View bank ledger |
| `POST` | `/banking/bank` | Bank positive CB surplus |
| `POST` | `/banking/apply` | Apply banked surplus to a deficit |

**POST /banking/bank** body:
```json
{ "shipId": "R002", "year": 2025, "amount": 100000 }
```

**POST /banking/apply** body:
```json
{ "shipId": "R002", "year": 2025, "amount": 50000 }
```

### Pooling (Article 21)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/pools` | Create a compliance pool |
| `GET` | `/pools?year=2025` | List pools for a year |

**POST /pools** body:
```json
{
  "year": 2025,
  "members": [{ "shipId": "R002" }, { "shipId": "R005" }]
}
```

**POST /pools** response:
```json
{
  "success": true,
  "data": {
    "poolId": "1747123-abc1234",
    "year": 2025,
    "valid": true,
    "totalCbBefore": 27010800,
    "totalCbAfter": 27010800,
    "members": [
      { "shipId": "R002", "cbBefore": 263082240, "cbAfter": 263082240 },
      { "shipId": "R005", "cbBefore": -236071440, "cbAfter": 0 }
    ]
  }
}
```

---

## Seed Data

| routeId | vesselType | fuelType | year | ghgIntensity | fuelConsumption (t) | distance (km) | Baseline |
|---------|------------|----------|------|-------------|---------------------|---------------|---------|
| R001 | Container | HFO | 2024 | 91.0 | 5000 | 12000 | ✅ |
| R002 | BulkCarrier | LNG | 2024 | 88.0 | 4800 | 11500 | |
| R003 | Tanker | MGO | 2024 | 93.5 | 5100 | 12500 | |
| R004 | RoRo | HFO | 2025 | 89.2 | 4900 | 11800 | |
| R005 | Container | LNG | 2025 | 90.5 | 4950 | 11900 | |

---

## Project Structure

```
fuel-eu-compliance-platform/
├── backend/
│   ├── src/
│   │   ├── core/
│   │   │   ├── domain/entities/        Route, ShipCompliance, BankEntry, Pool
│   │   │   ├── domain/valueObjects/    GhgIntensity, ComplianceBalance
│   │   │   ├── application/usecases/   GetRoutes, CompareRoutes, ComputeCB,
│   │   │   │                           BankSurplus, ApplyBanked, CreatePool
│   │   │   └── ports/                  Repository interfaces
│   │   ├── adapters/
│   │   │   ├── inbound/http/           Express controllers + middleware
│   │   │   └── outbound/postgres/      InMemory + Prisma repositories
│   │   ├── infrastructure/
│   │   │   ├── db/                     Prisma schema + seed
│   │   │   └── server/                 App wiring + DI
│   │   └── shared/                     Constants, utilities, types
│   └── tests/
│       ├── unit/                       5 use-case unit test suites
│       └── integration/                HTTP endpoint integration tests
├── frontend/
│   └── src/
│       ├── core/domain/                TypeScript domain types
│       ├── adapters/
│       │   ├── ui/components/          RoutesTable, CompareTable, BankingPanel,
│       │   │                           PoolingPanel, ComplianceChart
│       │   ├── ui/hooks/               useRoutes, useComparison, useBanking
│       │   ├── ui/pages/               Dashboard
│       │   ├── ui/layout/              TabsLayout
│       │   └── infrastructure/api/     Axios API clients
│       └── shared/                     Constants, styles
├── AGENT_WORKFLOW.md
├── REFLECTION.md
└── README.md
```
