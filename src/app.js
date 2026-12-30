import express from 'express';
import cors from 'cors';
import { env } from './infrastructure/config/env.js';
import { BcryptPasswordHasher } from './infrastructure/security/BcryptPasswordHasher.js';
import { JwtTokenService } from './infrastructure/security/JwtTokenService.js';
import {
  MongoUserRepository,
  MongoEmployeeRepository,
  MongoOnboardingRepository,
  MongoPayrollRepository,
  MongoDocumentRepository,
  MongoSettingsRepository,
  MongoActivityRepository,
} from './infrastructure/repositories/MongoRepositories.js';
import { PuppeteerPdfService } from './infrastructure/pdf/PuppeteerPdfService.js';
import { NodemailerEmailService } from './infrastructure/email/NodemailerEmailService.js';
import { AuthService } from './application/use-cases/AuthService.js';
import { EmployeeService } from './application/use-cases/EmployeeService.js';
import { OnboardingService } from './application/use-cases/OnboardingService.js';
import { PayrollService } from './application/use-cases/PayrollService.js';
import { DocumentService } from './application/use-cases/DocumentService.js';
import { DashboardService, SettingsService } from './application/use-cases/DashboardAndSettingsService.js';
import { createAuthMiddleware } from './interfaces/http/middlewares/authMiddleware.js';
import { errorMiddleware } from './interfaces/http/middlewares/errorMiddleware.js';
import { createApiRouter } from './interfaces/http/routes/createApiRouter.js';

export function createApp() {
  const app = express();
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  const userRepo = new MongoUserRepository();
  const employeeRepo = new MongoEmployeeRepository();
  const onboardingRepo = new MongoOnboardingRepository();
  const payrollRepo = new MongoPayrollRepository();
  const documentRepo = new MongoDocumentRepository();
  const settingsRepo = new MongoSettingsRepository();
  const activityRepo = new MongoActivityRepository();

  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService(env.jwtSecret, env.jwtExpiresIn);
  const pdfService = new PuppeteerPdfService();
  const emailService = new NodemailerEmailService(env);

  const authService = new AuthService({ userRepo, employeeRepo, passwordHasher, tokenService, activityRepo });
  const employeeService = new EmployeeService({ userRepo, employeeRepo, settingsRepo, passwordHasher, activityRepo });
  const onboardingService = new OnboardingService({ onboardingRepo, employeeService, employeeRepo, activityRepo });
  const payrollService = new PayrollService({
    payrollRepo,
    employeeRepo,
    documentRepo,
    settingsRepo,
    pdfService,
    emailService,
    activityRepo,
  });
  const documentService = new DocumentService({
    documentRepo,
    employeeRepo,
    settingsRepo,
    pdfService,
    emailService,
    activityRepo,
  });
  const dashboardService = new DashboardService({
    employeeRepo,
    onboardingRepo,
    payrollRepo,
    documentRepo,
    activityRepo,
  });
  const settingsService = new SettingsService({ settingsRepo, emailService, activityRepo });

  const authMiddleware = createAuthMiddleware(tokenService);

  app.use(
    '/api',
    createApiRouter({
      authMiddleware,
      authService,
      dashboardService,
      employeeService,
      onboardingService,
      payrollService,
      documentService,
      settingsService,
      employeeRepo,
    })
  );

  app.use(errorMiddleware);

  return {
    app,
    deps: {
      userRepo,
      employeeRepo,
      settingsRepo,
      activityRepo,
      passwordHasher,
      payrollService,
    },
  };
}
