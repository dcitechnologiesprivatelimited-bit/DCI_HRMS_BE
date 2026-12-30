import cron from 'node-cron';

export function startPayrollCronScheduler({
  settingsRepo,
  payrollService,
  activityRepo,
  cronExpression = '0 9 * * *',
}) {
  const task = cron.schedule(cronExpression, async () => {
    try {
      const settings = await settingsRepo.getSettings();
      if (!settings.autoMonthlyPayslipEmail) return;

      const now = new Date();
      const targetDay = Number(settings.autoPayslipDayOfMonth || 1);
      if (now.getDate() !== targetDay) return;

      // Generate & email for previous month if running on 1st-5th, else current month
      const targetDate = now.getDate() <= 5
        ? new Date(now.getFullYear(), now.getMonth() - 1, 1)
        : now;
      const payMonth = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}`;

      const result = await payrollService.generateAndEmailMonthPayslips({
        payMonth,
        actorName: 'Automated Monthly Scheduler',
      });

      await activityRepo.log({
        type: 'payroll',
        action: 'AUTO_PAYSLIP_RUN',
        description: `Automated monthly payslip run for ${payMonth}: ${result.sent} sent, ${result.failed} failed`,
        actorName: 'System Scheduler',
        metadata: result,
      });
    } catch (err) {
      console.error('Auto payslip cron error:', err.message);
    }
  });

  return task;
}
