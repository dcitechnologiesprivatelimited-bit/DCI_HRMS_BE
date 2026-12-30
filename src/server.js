import { env } from './infrastructure/config/env.js';
import { connectDatabase } from './infrastructure/config/db.js';
import { seedInitialData } from './infrastructure/seed/seedInitialData.js';
import { startPayrollCronScheduler } from './infrastructure/scheduler/PayrollCronScheduler.js';
import { createApp } from './app.js';

async function bootstrap() {
  await connectDatabase(env.mongodbUri);

  const { app, deps } = createApp();

  await seedInitialData({
    userRepo: deps.userRepo,
    employeeRepo: deps.employeeRepo,
    settingsRepo: deps.settingsRepo,
    passwordHasher: deps.passwordHasher,
    adminEmail: env.adminEmail,
    adminPassword: env.adminPassword,
    adminName: env.adminName,
  });

  startPayrollCronScheduler({
    settingsRepo: deps.settingsRepo,
    payrollService: deps.payrollService,
    activityRepo: deps.activityRepo,
    cronExpression: env.autoPayslipCron,
  });

  app.listen(env.port, () => {
    console.log(`DCI HRMS Backend running on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start backend:', err);
  process.exit(1);
});
