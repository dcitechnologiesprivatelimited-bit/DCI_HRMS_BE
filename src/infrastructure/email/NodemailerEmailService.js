import nodemailer from 'nodemailer';
import { AppError } from '../../domain/errors/AppError.js';

export class NodemailerEmailService {
  constructor(envConfig) {
    this.envConfig = envConfig;
  }

  resolveSmtpConfig(settings = {}) {
    const host = settings.smtpHost || this.envConfig.smtpHost;
    const port = Number(settings.smtpPort || this.envConfig.smtpPort || 587);
    const secure = settings.smtpSecure ?? this.envConfig.smtpSecure ?? false;
    const user = settings.smtpUser || this.envConfig.smtpUser;
    const pass = settings.smtpPass || this.envConfig.smtpPass;
    const fromName = settings.smtpFromName || this.envConfig.smtpFromName || 'DCI Technologies Private Limited - HR';
    const fromEmail = settings.smtpFromEmail || this.envConfig.smtpFromEmail || user || 'hr@dcitechnologies.in';

    if (!host || !user || !pass) {
      throw new AppError(
        'SMTP email is not configured. Please configure SMTP Host, Username, and Password in Settings -> Email / SMTP.',
        400
      );
    }

    return { host, port, secure, user, pass, fromName, fromEmail };
  }

  createTransporter(cfg) {
    return nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      family: 4,
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      auth: { user: cfg.user, pass: cfg.pass },
    });
  }

  async verifySmtp(settings = {}) {
    const cfg = this.resolveSmtpConfig(settings);
    const transporter = this.createTransporter(cfg);
    await transporter.verify();
    return { ok: true, host: cfg.host, user: cfg.user };
  }

  async sendDocumentEmail({ settings, to, subject, htmlBody, textBody, attachments = [] }) {
    const cfg = this.resolveSmtpConfig(settings);
    const transporter = this.createTransporter(cfg);

    const info = await transporter.sendMail({
      from: `"${cfg.fromName}" <${cfg.fromEmail}>`,
      to,
      subject,
      text: textBody,
      html: htmlBody,
      attachments,
    });

    return { messageId: info.messageId, accepted: info.accepted };
  }
}
