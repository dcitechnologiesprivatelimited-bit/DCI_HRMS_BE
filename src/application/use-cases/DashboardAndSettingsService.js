export class DashboardService {
  constructor({ employeeRepo, onboardingRepo, payrollRepo, documentRepo, activityRepo }) {
    this.employeeRepo = employeeRepo;
    this.onboardingRepo = onboardingRepo;
    this.payrollRepo = payrollRepo;
    this.documentRepo = documentRepo;
    this.activityRepo = activityRepo;
  }

  async getSummary(payMonth) {
    const currentMonth = payMonth || new Date().toISOString().slice(0, 7);
    const [employees, onboardings, payrolls, docs, activities] = await Promise.all([
      this.employeeRepo.listAll(),
      this.onboardingRepo.listAll(),
      this.payrollRepo.listByMonth(currentMonth),
      this.documentRepo.listAll(),
      this.activityRepo.listRecent(15),
    ]);

    const deptCounts = {};
    let activeCount = 0;
    let onboardingCount = 0;
    let relievedCount = 0;
    for (const e of employees) {
      if (e.status === 'active') activeCount++;
      else if (e.status === 'onboarding') onboardingCount++;
      else if (e.status === 'relieved') relievedCount++;
      const d = e.department || 'General';
      deptCounts[d] = (deptCounts[d] || 0) + 1;
    }

    const totalNetPay = payrolls.reduce((s, p) => s + Number(p.netPay || 0), 0);
    const totalGrossPay = payrolls.reduce((s, p) => s + Number(p.grossEarnings || 0), 0);
    const emailedPayslips = payrolls.filter((p) => p.status === 'emailed').length;

    const docBreakdown = {};
    for (const d of docs) {
      docBreakdown[d.docType] = (docBreakdown[d.docType] || 0) + 1;
    }

    return {
      currentMonth,
      employees: {
        total: employees.length,
        active: activeCount,
        onboarding: onboardingCount,
        relieved: relievedCount,
        departments: Object.entries(deptCounts).map(([name, count]) => ({ name, count })),
      },
      onboarding: {
        pending: onboardings.filter((o) => o.stage !== 'completed').length,
        completed: onboardings.filter((o) => o.stage === 'completed').length,
      },
      payroll: {
        payMonth: currentMonth,
        recordsCount: payrolls.length,
        totalGrossPay,
        totalNetPay,
        emailedCount: emailedPayslips,
      },
      documents: {
        total: docs.length,
        emailedCount: docs.filter((d) => d.emailStatus === 'sent').length,
        byType: docBreakdown,
      },
      activities,
    };
  }
}

export class SettingsService {
  constructor({ settingsRepo, emailService, activityRepo }) {
    this.settingsRepo = settingsRepo;
    this.emailService = emailService;
    this.activityRepo = activityRepo;
  }

  async getSettings() {
    const s = await this.settingsRepo.getSettings();
    return {
      ...s,
      hasSmtpPass: Boolean(s.smtpPass),
      smtpPass: s.smtpPass ? '••••••••' : '',
    };
  }

  async updateSettings(payload, actorName = 'System Admin') {
    const update = { ...payload };
    delete update._id;
    delete update.hasSmtpPass;
    if (update.smtpPass === '••••••••' || update.smtpPass === '') {
      delete update.smtpPass;
    }
    const saved = await this.settingsRepo.updateSettings(update);
    await this.activityRepo.log({
      type: 'settings',
      action: 'SETTINGS_UPDATED',
      description: 'Updated company & email/SMTP settings',
      actorName,
    });
    return {
      ...saved,
      hasSmtpPass: Boolean(saved.smtpPass),
      smtpPass: saved.smtpPass ? '••••••••' : '',
    };
  }

  async testSmtp(overridePayload = {}) {
    const current = await this.settingsRepo.getSettings();
    const merged = {
      ...current,
      ...overridePayload,
      smtpPass:
        overridePayload.smtpPass && overridePayload.smtpPass !== '••••••••'
          ? overridePayload.smtpPass
          : current.smtpPass,
    };
    return this.emailService.verifySmtp(merged);
  }
}
