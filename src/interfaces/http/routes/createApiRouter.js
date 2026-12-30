import { Router } from 'express';
import { requireRoles } from '../middlewares/roleMiddleware.js';

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function createApiRouter({
  authMiddleware,
  authService,
  dashboardService,
  employeeService,
  onboardingService,
  payrollService,
  documentService,
  settingsService,
  employeeRepo,
}) {
  const router = Router();
  const hrOrAdmin = requireRoles('admin', 'hr');

  // Health check
  router.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'DCI HRMS API', timestamp: new Date().toISOString() });
  });

  // Auth
  router.post(
    '/auth/login',
    asyncHandler(async (req, res) => {
      const result = await authService.login(req.body.identifier || req.body.email, req.body.password);
      res.json({ ok: true, ...result });
    })
  );

  router.get(
    '/auth/me',
    authMiddleware,
    asyncHandler(async (req, res) => {
      const user = await authService.getMe(req.user.id);
      res.json({ ok: true, user });
    })
  );

  // Dashboard
  router.get(
    '/dashboard/summary',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const summary = await dashboardService.getSummary(req.query.payMonth);
      res.json({ ok: true, summary });
    })
  );

  // Employees
  router.get(
    '/employees',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const employees = await employeeService.list({
        search: req.query.search,
        status: req.query.status,
      });
      res.json({ ok: true, employees });
    })
  );

  router.get(
    '/employees/:id',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const employee = await employeeService.getById(req.params.id);
      res.json({ ok: true, employee });
    })
  );

  router.post(
    '/employees',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const employee = await employeeService.create(req.body, req.user.name);
      res.status(201).json({ ok: true, employee });
    })
  );

  router.post(
    '/employees/bulk-import',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const result = await employeeService.bulkImport(req.body.rows, req.user.name);
      res.json({ ok: true, ...result });
    })
  );

  router.put(
    '/employees/:id',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const employee = await employeeService.update(req.params.id, req.body, req.user.name);
      res.json({ ok: true, employee });
    })
  );

  router.post(
    '/employees/:id/documents',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const employee = await employeeService.addDocument(req.params.id, req.body, req.user.name);
      res.status(201).json({ ok: true, employee });
    })
  );

  router.delete(
    '/employees/:id/documents/:docId',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const employee = await employeeService.removeDocument(req.params.id, req.params.docId, req.user.name);
      res.json({ ok: true, employee });
    })
  );

  router.delete(
    '/employees/:id',
    authMiddleware,
    requireRoles('admin'),
    asyncHandler(async (req, res) => {
      const result = await employeeService.delete(req.params.id, req.user.name);
      res.json({ ok: true, ...result });
    })
  );

  // Onboarding
  router.get(
    '/onboarding',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (_req, res) => {
      const records = await onboardingService.list();
      res.json({ ok: true, records });
    })
  );

  router.post(
    '/onboarding/start',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const result = await onboardingService.startOnboarding(req.body, req.user.name);
      res.status(201).json({ ok: true, ...result });
    })
  );

  router.put(
    '/onboarding/:id',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const record = await onboardingService.updateOnboarding(req.params.id, req.body, req.user.name);
      res.json({ ok: true, record });
    })
  );

  router.post(
    '/onboarding/:id/complete',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const record = await onboardingService.completeOnboarding(req.params.id, req.user.name);
      res.json({ ok: true, record });
    })
  );

  // Payroll
  router.get(
    '/payroll',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const records = await payrollService.listByMonth(req.query.payMonth);
      res.json({ ok: true, records });
    })
  );

  router.post(
    '/payroll/calculate',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const records = await payrollService.calculateMonthPayroll({
        payMonth: req.body.payMonth,
        workDays: req.body.workDays,
        actorName: req.user.name,
      });
      res.json({ ok: true, records });
    })
  );

  router.put(
    '/payroll/:id',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const record = await payrollService.updateEntry(req.params.id, req.body, req.user.name);
      res.json({ ok: true, record });
    })
  );

  router.post(
    '/payroll/approve',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const records = await payrollService.approveMonth(req.body.payMonth, req.user.name);
      res.json({ ok: true, records });
    })
  );

  router.post(
    '/payroll/:id/email',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const result = await payrollService.generateAndEmailSingle(req.params.id, req.user.name);
      res.json({ ok: true, ...result });
    })
  );

  router.post(
    '/payroll/email-all',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const result = await payrollService.generateAndEmailMonthPayslips({
        payMonth: req.body.payMonth,
        actorName: req.user.name,
      });
      res.json({ ok: true, ...result });
    })
  );

  // Documents Studio & Archive
  router.get(
    '/documents/templates',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (_req, res) => {
      res.json({ ok: true, templates: documentService.getTemplates() });
    })
  );

  router.get(
    '/documents/prefill/:docType/:employeeId',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const data = await documentService.getPrefilledFields(req.params.docType, req.params.employeeId);
      res.json({ ok: true, ...data });
    })
  );

  router.post(
    '/documents/preview',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const html = await documentService.previewHtml(req.body.docType, req.body.fields || {});
      res.json({ ok: true, html });
    })
  );

  router.post(
    '/documents/generate',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const doc = await documentService.generateAndSave(req.body, req.user);
      res.status(201).json({ ok: true, document: doc });
    })
  );

  router.get(
    '/documents',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const filter = {};
      if (req.query.docType) filter.docType = req.query.docType;
      if (req.query.employeeProfileId) filter.employeeProfileId = req.query.employeeProfileId;
      const documents = await documentService.list(filter);
      res.json({ ok: true, documents });
    })
  );

  router.get(
    '/documents/:id',
    authMiddleware,
    asyncHandler(async (req, res) => {
      const doc = await documentService.getById(req.params.id);
      if (req.user.role === 'employee' && String(doc.userId) !== String(req.user.id)) {
        return res.status(403).json({ ok: false, message: 'Forbidden' });
      }
      res.json({ ok: true, document: doc });
    })
  );

  router.get(
    '/documents/:id/pdf',
    authMiddleware,
    asyncHandler(async (req, res) => {
      const doc = await documentService.getById(req.params.id);
      if (req.user.role === 'employee' && String(doc.userId) !== String(req.user.id)) {
        return res.status(403).json({ ok: false, message: 'Forbidden' });
      }
      const { buffer, fileName } = await documentService.downloadPdf(req.params.id);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.send(buffer);
    })
  );

  router.post(
    '/documents/:id/email',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const doc = await documentService.emailDocument(req.params.id, req.body, req.user);
      res.json({ ok: true, document: doc });
    })
  );

  router.delete(
    '/documents/:id',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (req, res) => {
      const result = await documentService.delete(req.params.id);
      res.json({ ok: true, ...result });
    })
  );

  // Settings
  router.get(
    '/settings',
    authMiddleware,
    hrOrAdmin,
    asyncHandler(async (_req, res) => {
      const settings = await settingsService.getSettings();
      res.json({ ok: true, settings });
    })
  );

  router.put(
    '/settings',
    authMiddleware,
    requireRoles('admin'),
    asyncHandler(async (req, res) => {
      const settings = await settingsService.updateSettings(req.body, req.user.name);
      res.json({ ok: true, settings });
    })
  );

  router.post(
    '/settings/test-smtp',
    authMiddleware,
    requireRoles('admin'),
    asyncHandler(async (req, res) => {
      const result = await settingsService.testSmtp(req.body);
      res.json({ ok: true, ...result });
    })
  );

  // Employee Self-Service Portal
  router.get(
    '/portal/my-records',
    authMiddleware,
    asyncHandler(async (req, res) => {
      const profile = await employeeRepo.findByUserId(req.user.id);
      if (!profile) {
        return res.json({ ok: true, profile: null, payrolls: [], documents: [] });
      }
      const [payrolls, documents] = await Promise.all([
        payrollService.listByEmployee(profile._id),
        documentService.list({ employeeProfileId: profile._id }),
      ]);
      res.json({ ok: true, profile, payrolls, documents });
    })
  );

  return router;
}
