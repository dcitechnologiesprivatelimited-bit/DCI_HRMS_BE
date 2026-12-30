import { AppError } from '../../domain/errors/AppError.js';
import {
  DOCUMENT_TYPES,
  buildDefaultFields,
  renderDocumentHtml,
} from '../../infrastructure/templates/templateRegistry.js';

export class DocumentService {
  constructor({ documentRepo, employeeRepo, settingsRepo, pdfService, emailService, activityRepo }) {
    this.documentRepo = documentRepo;
    this.employeeRepo = employeeRepo;
    this.settingsRepo = settingsRepo;
    this.pdfService = pdfService;
    this.emailService = emailService;
    this.activityRepo = activityRepo;
  }

  getTemplates() {
    return DOCUMENT_TYPES;
  }

  async getPrefilledFields(docType, employeeProfileId) {
    const emp = await this.employeeRepo.findById(employeeProfileId);
    if (!emp) throw new AppError('Employee not found', 404);
    const settings = await this.settingsRepo.getSettings();
    const fields = buildDefaultFields(docType, emp, settings);
    const html = renderDocumentHtml(docType, fields, settings);
    return { employee: emp, fields, html };
  }

  async previewHtml(docType, fields) {
    const settings = await this.settingsRepo.getSettings();
    return renderDocumentHtml(docType, fields, settings);
  }

  async generateAndSave({ employeeProfileId, docType, fields, sendEmail = false, emailSubject, emailMessage }, actor = {}) {
    const emp = await this.employeeRepo.findById(employeeProfileId);
    if (!emp) throw new AppError('Employee not found', 404);
    const settings = await this.settingsRepo.getSettings();
    const renderedHtml = renderDocumentHtml(docType, fields, settings);
    const meta = DOCUMENT_TYPES.find((t) => t.type === docType);
    const title = `${meta?.label || docType} - ${emp.fullName}`;

    const doc = await this.documentRepo.create({
      employeeProfileId: emp._id,
      userId: emp.userId || null,
      employeeId: emp.employeeId,
      employeeName: emp.fullName,
      employeeEmail: emp.email,
      docType,
      title,
      referenceNo: fields.refNo || '',
      fields,
      renderedHtml,
      createdBy: actor.id || null,
    });

    await this.activityRepo.log({
      type: 'document',
      action: 'DOCUMENT_GENERATED',
      description: `Generated ${meta?.label || docType} for ${emp.fullName}`,
      actorName: actor.name || 'System Admin',
      targetName: emp.fullName,
      metadata: { docType, docId: doc._id },
    });

    if (sendEmail) {
      return this.emailDocument(doc._id, {
        to: emp.email,
        subject: emailSubject,
        message: emailMessage,
      }, actor);
    }

    return doc;
  }

  async emailDocument(docId, { to, subject, message } = {}, actor = {}) {
    const doc = await this.documentRepo.findById(docId);
    if (!doc) throw new AppError('Document not found', 404);
    const settings = await this.settingsRepo.getSettings();
    const recipient = to || doc.employeeEmail;
    if (!recipient) throw new AppError('Employee email address is missing', 400);

    const pdfBuffer = await this.pdfService.htmlToPdfBuffer(doc.renderedHtml);
    const fileName = `${doc.employeeName}-${doc.docType}.pdf`.replace(/[^a-zA-Z0-9._-]/g, '_');
    const finalSubject = subject || `DCI Technologies - ${doc.title}`;
    const finalMessage =
      message ||
      `Dear ${doc.employeeName},\n\nPlease find attached your ${doc.title} from DCI Technologies Private Limited.\n\nRegards,\nHR Team\nDCI Technologies Private Limited`;

    try {
      await this.emailService.sendDocumentEmail({
        settings,
        to: recipient,
        subject: finalSubject,
        textBody: finalMessage,
        htmlBody: `<div style="font-family:Segoe UI,Arial,sans-serif;line-height:1.6;color:#1e293b">${finalMessage.replace(/\n/g, '<br>')}</div>`,
        attachments: [{ filename: fileName, content: pdfBuffer, contentType: 'application/pdf' }],
      });

      const updated = await this.documentRepo.updateById(docId, {
        emailStatus: 'sent',
        emailedAt: new Date(),
        emailError: '',
      });

      await this.activityRepo.log({
        type: 'email',
        action: 'DOCUMENT_EMAILED',
        description: `Emailed ${doc.title} to ${recipient}`,
        actorName: actor.name || 'System Admin',
        targetName: doc.employeeName,
      });

      return updated;
    } catch (err) {
      await this.documentRepo.updateById(docId, {
        emailStatus: 'failed',
        emailError: err.message,
      });
      throw err;
    }
  }

  async downloadPdf(docId) {
    const doc = await this.documentRepo.findById(docId);
    if (!doc) throw new AppError('Document not found', 404);
    const buffer = await this.pdfService.htmlToPdfBuffer(doc.renderedHtml);
    const fileName = `${doc.employeeName}-${doc.docType}.pdf`.replace(/[^a-zA-Z0-9._-]/g, '_');
    return { buffer, fileName };
  }

  async list(filter = {}) {
    return this.documentRepo.listAll(filter);
  }

  async getById(docId) {
    const doc = await this.documentRepo.findById(docId);
    if (!doc) throw new AppError('Document not found', 404);
    return doc;
  }

  async delete(docId) {
    const doc = await this.documentRepo.deleteById(docId);
    if (!doc) throw new AppError('Document not found', 404);
    return { deleted: true };
  }
}
