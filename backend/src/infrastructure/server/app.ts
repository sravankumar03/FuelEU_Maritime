import express from 'express';
import cors from 'cors';
import { requestLogger, errorHandler } from '../../adapters/inbound/http/middleware/errorHandler';

// In-memory repos (always available, used when no DATABASE_URL)
import { InMemoryRouteRepository } from '../../adapters/outbound/postgres/repositories/InMemoryRouteRepository';
import {
  InMemoryComplianceRepository,
  InMemoryBankRepository,
  InMemoryPoolRepository,
} from '../../adapters/outbound/postgres/repositories/InMemoryRepositories';

// Postgres repos (used when DATABASE_URL is set)
import { PostgresRouteRepository } from '../../adapters/outbound/postgres/repositories/PostgresRouteRepository';
import {
  PostgresComplianceRepository,
  PostgresBankRepository,
  PostgresPoolRepository,
} from '../../adapters/outbound/postgres/repositories/PostgresRepositories';

// Use-cases
import { GetRoutes } from '../../core/application/usecases/routes/GetRoutes';
import { SetBaselineRoute } from '../../core/application/usecases/routes/SetBaselineRoute';
import { CompareRoutes } from '../../core/application/usecases/routes/CompareRoutes';
import { ComputeComplianceBalance } from '../../core/application/usecases/compliance/ComputeComplianceBalance';
import { GetAdjustedCompliance } from '../../core/application/usecases/compliance/GetAdjustedCompliance';
import { BankSurplus } from '../../core/application/usecases/banking/BankSurplus';
import { ApplyBankedSurplus } from '../../core/application/usecases/banking/ApplyBankedSurplus';
import { CreatePool } from '../../core/application/usecases/pooling/CreatePool';

// Controllers
import { RoutesController } from '../../adapters/inbound/http/controllers/routesController';
import { ComplianceController } from '../../adapters/inbound/http/controllers/complianceController';
import { BankingController } from '../../adapters/inbound/http/controllers/bankingController';
import { PoolsController } from '../../adapters/inbound/http/controllers/poolsController';

import type { RouteRepository } from '../../core/ports/RouteRepository';
import type { ComplianceRepository } from '../../core/ports/ComplianceRepository';
import type { BankRepository } from '../../core/ports/BankRepository';
import type { PoolRepository } from '../../core/ports/PoolRepository';

function buildRepositories(): {
  routeRepo: RouteRepository;
  complianceRepo: ComplianceRepository;
  bankRepo: BankRepository;
  poolRepo: PoolRepository;
} {
  if (process.env.DATABASE_URL && process.env.NODE_ENV !== 'test') {
    // Lazy import Prisma only when needed (avoids errors when Prisma client not generated)
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();
    console.log('Using PostgreSQL repositories');
    return {
      routeRepo: new PostgresRouteRepository(prisma),
      complianceRepo: new PostgresComplianceRepository(prisma),
      bankRepo: new PostgresBankRepository(prisma),
      poolRepo: new PostgresPoolRepository(prisma),
    };
  }
  console.log('Using in-memory repositories');
  return {
    routeRepo: new InMemoryRouteRepository(),
    complianceRepo: new InMemoryComplianceRepository(),
    bankRepo: new InMemoryBankRepository(),
    poolRepo: new InMemoryPoolRepository(),
  };
}

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(requestLogger);

  const { routeRepo, complianceRepo, bankRepo, poolRepo } = buildRepositories();

  const routesController = new RoutesController(
    new GetRoutes(routeRepo),
    new SetBaselineRoute(routeRepo),
    new CompareRoutes(routeRepo)
  );

  const complianceController = new ComplianceController(
    new ComputeComplianceBalance(complianceRepo, routeRepo),
    new GetAdjustedCompliance(complianceRepo, bankRepo)
  );

  const bankingController = new BankingController(
    new BankSurplus(bankRepo, complianceRepo),
    new ApplyBankedSurplus(bankRepo, complianceRepo),
    bankRepo
  );

  const poolsController = new PoolsController(
    new CreatePool(poolRepo, complianceRepo),
    poolRepo
  );

  // ── Routes ────────────────────────────────────────────────────────────────
  // NOTE: /routes/comparison MUST be registered before /routes/:id/baseline
  // otherwise Express matches "comparison" as the :id param.
  app.get('/routes/comparison', (req, res) => routesController.compare(req, res));
  app.get('/routes', (req, res) => routesController.getAll(req, res));
  app.post('/routes/:id/baseline', (req, res) => routesController.setBaselineRoute(req, res));

  app.get('/compliance/cb', (req, res) => complianceController.getCB(req, res));
  app.get('/compliance/adjusted-cb', (req, res) => complianceController.getAdjustedCB(req, res));

  app.get('/banking/records', (req, res) => bankingController.getRecords(req, res));
  app.post('/banking/bank', (req, res) => bankingController.bank(req, res));
  app.post('/banking/apply', (req, res) => bankingController.apply(req, res));

  app.post('/pools', (req, res) => poolsController.create(req, res));
  app.get('/pools', (req, res) => poolsController.getByYear(req, res));

  app.get('/health', (_req, res) =>
    res.json({ status: 'ok', timestamp: new Date().toISOString(), db: process.env.DATABASE_URL ? 'postgres' : 'in-memory' })
  );

  app.use(errorHandler);

  return app;
}
