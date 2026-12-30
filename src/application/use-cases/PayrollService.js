import { AppError } from '../../domain/errors/AppError.js';
import { buildDefaultFields, renderDocumentHtml } from '../../infrastructure/templates/templateRegistry.js';
import { fmtMonth } from '../../infrastructure/templates/sharedHelpers.js';

function computeTotals(p) {
  const grossEarnings =
    Number(p.basic || 0) +
    Number(p.hra || 0) +
    Number(p.conveyance || 0) +
    Number(p.special || 0) +
    Number(p.otherEarn || 0);
  const totalDeductions =
    Number(p.pf || 0) +
    Number(p.esi || 0) +
    Number(p.ptax || 0) +
    Number(p.tds || 0) +
    Number(p.otherDed || 0);
  const netPay = grossEarnings - totalDeductions;
  return { grossEarnings, totalDeductions, netPay };
}

export class PayrollService {
  constructor({
    payrollRepo,
    employeeRepo,
    documentRepo,
    settingsRepo,
    pdfService,
    emailService,
    activityRepo,
  }) {
    this.payrollRepo = payrollRepo;
    this.employeeRepo = employeeRepo;
    this.documentRepo = documentRepo;
    this.settingsRepo = settingsRepo;
    this.pdfService = pdfService;
    this.emailService = emailService;
    this.activityRepo = activityRepo;
  }

  async listByMonth(payMonth) {
    return this.payrollRepo.listByMonth(payMonth);
  }

  async listByEmployee(employeeProfileId) {
    return this.payrollRepo.listByEmployee(employeeProfileId);
  }

  async calculateMonthPayroll({ payMonth, workDays = 22, actorName = 'System Admin' }) {
    if (!payMonth) throw new AppError('payMonth (YYYY-MM) is required', 400);
    const employees = await this.employeeRepo.listAll({ status: 'active' });
    const results = [];

    for (const emp of employees) {
      const existing = await this.payrollRepo.findByEmployeeAndMonth(emp._id, payMonth);
      if (existing && existing.status === 'emailed') {
        results.push(existing);
        continue;
      }
      const sal = emp.salary || {};
      const baseData = {
        employeeProfileId: emp._id,
        employeeId: emp.employeeId,
        employeeName: emp.fullName,
        employeeEmail: emp.email,
        designation: emp.designation,
        department: emp.department,
        joiningDate: emp.joiningDate,
        pan: emp.pan,
        bankAcc: emp.bankAccount,
        payMonth,
        workDays: existing?.workDays ?? workDays,
        paidDays: existing?.paidDays ?? workDays,
        basic: existing?.basic ?? sal.basic ?? 0,
        hra: existing?.hra ?? sal.hra ?? 0,
        conveyance: existing?.conveyance ?? sal.conveyance ?? 0,
        special: existing?.special ?? sal.special ?? 0,
        otherEarn: existing?.otherEarn ?? sal.otherEarn ?? 0,
        pf: existing?.pf ?? sal.pf ?? 0,
        esi: existing?.esi ?? sal.esi ?? 0,
        ptax: existing?.ptax ?? sal.ptax ?? 0,
        tds: existing?.tds ?? sal.tds ?? 0,
        otherDed: existing?.otherDed ?? sal.otherDed ?? 0,
        status: existing?.status || 'draft',
      };
      const totals = computeTotals(baseData);
      const saved = await this.payrollRepo.upsertByEmployeeAndMonth(emp._id, payMonth, {
        ...baseData,
        ...totals,
      });
      results.push(saved);
    }

    await this.activityRepo.log({
      type: 'payroll',
      action: 'PAYROLL_CALCULATED',
      description: `Calculated payroll for ${fmtMonth(payMonth)} (${results.length} employees)`,
      actorName,
    });

    return results;
  }

  async updateEntry(id, updates, actorName = 'System Admin') {
    const existing = await this.payrollRepo.findById(id);
    if (!existing) throw new AppError('Payroll entry not found', 404);
    const merged = { ...existing, ...updates };
    const totals = computeTotals(merged);
    const updated = await this.payrollRepo.updateById(id, {
      ...updates,
      ...totals,
    });
    return updated;
  }

  async approveMonth(payMonth, actorName = 'System Admin') {
    const entries = await this.payrollRepo.listByMonth(payMonth);
    for (const entry of entries) {
      if (entry.status === 'draft') {
        await this.payrollRepo.updateById(entry._id, { status: 'approved' });
      }
    }
    await this.activityRepo.log({
      type: 'payroll',
      action: 'PAYROLL_APPROVED',
      description: `Approved payroll for ${fmtMonth(payMonth)}`,
      actorName,
    });
    return this.payrollRepo.listByMonth(payMonth);
  }

  async generateAndEmailSingle(payrollId, actorName = 'System Admin', renderPdf = null) {
    const entry = await this.payrollRepo.findById(payrollId);
    if (!entry) throw new AppError('Payroll record not found', 404);
    const emp = await this.employeeRepo.findById(entry.employeeProfileId);
    const settings = await this.settingsRepo.getSettings();

    const fields = buildDefaultFields('payslip', emp || {
      fullName: entry.employeeName,
      employeeId: entry.employeeId,
      designation: entry.designation,
      department: entry.department,
      joiningDate: entry.joiningDate,
      pan: entry.pan,
      bankAccount: entry.bankAcc,
    }, settings, {
      payMonth: entry.payMonth,
      workDays: entry.workDays,
      paidDays: entry.paidDays,
      basic: entry.basic,
      hra: entry.hra,
      conveyance: entry.conveyance,
      special: entry.special,
      otherEarn: entry.otherEarn,
      pf: entry.pf,
      esi: entry.esi,
      ptax: entry.ptax,
      tds: entry.tds,
      otherDed: entry.otherDed,
    });

    const renderedHtml = renderDocumentHtml('payslip', fields, settings);
    const monthLabel = fmtMonth(entry.payMonth);
    const title = `Payslip - ${entry.employeeName} (${monthLabel})`;

    const doc = await this.documentRepo.create({
      employeeProfileId: entry.employeeProfileId,
      userId: emp?.userId || null,
      employeeId: entry.employeeId,
      employeeName: entry.employeeName,
      employeeEmail: entry.employeeEmail,
      docType: 'payslip',
      title,
      fields,
      renderedHtml,
      emailStatus: 'not_sent',
    });

    const pdfBuffer = renderPdf
      ? await renderPdf(renderedHtml)
      : await this.pdfService.htmlToPdfBuffer(renderedHtml);
    const safeName = `${entry.employeeName}-${entry.payMonth}-Payslip.pdf`.replace(/[^a-zA-Z0-9._-]/g, '_');

    try {
      await this.emailService.sendDocumentEmail({
        settings,
        to: entry.employeeEmail,
        subject: `DCI Technologies - Payslip for ${monthLabel}`,
        textBody: `Dear ${entry.employeeName},\n\nPlease find attached your payslip for ${monthLabel}.\n\nRegards,\nHR Team\nDCI Technologies Private Limited`,
        htmlBody: `<p>Dear <strong>${entry.employeeName}</strong>,</p><p>Please find attached your payslip for <strong>${monthLabel}</strong>.</p><p>Regards,<br><strong>HR Team</strong><br>DCI Technologies Private Limited</p>`,
        attachments: [{ filename: safeName, content: pdfBuffer, contentType: 'application/pdf' }],
      });

      await this.documentRepo.updateById(doc._id, {
        emailStatus: 'sent',
        emailedAt: new Date(),
      });
      await this.payrollRepo.updateById(entry._id, {
        status: 'emailed',
        emailedAt: new Date(),
        emailError: '',
        generatedDocumentId: doc._id,
      });

      await this.activityRepo.log({
        type: 'email',
        action: 'PAYSLIP_EMAILED',
        description: `Emailed ${monthLabel} payslip to ${entry.employeeName} (${entry.employeeEmail})`,
        actorName,
        targetName: entry.employeeName,
      });

      return { ok: true, employeeName: entry.employeeName, email: entry.employeeEmail };
    } catch (err) {
      await this.documentRepo.updateById(doc._id, {
        emailStatus: 'failed',
        emailError: err.message,
      });
      await this.payrollRepo.updateById(entry._id, {
        emailError: err.message,
        generatedDocumentId: doc._id,
      });
      throw err;
    }
  }

  async generateAndEmailMonthPayslips({ payMonth, actorName = 'System Admin' }) {
    let entries = await this.payrollRepo.listByMonth(payMonth);
    if (entries.length === 0) {
      entries = await this.calculateMonthPayroll({ payMonth, actorName });
    }
    let sent = 0;
    let failed = 0;
    const errors = [];

    await this.pdfService.withPdfSession(async (renderPdf) => {
      for (const entry of entries) {
        try {
          await this.generateAndEmailSingle(entry._id, actorName, renderPdf);
          sent++;
        } catch (err) {
          failed++;
          errors.push({ employeeName: entry.employeeName, email: entry.employeeEmail, error: err.message });
        }
      }
    });

    return { payMonth, total: entries.length, sent, failed, errors };
  }
}
