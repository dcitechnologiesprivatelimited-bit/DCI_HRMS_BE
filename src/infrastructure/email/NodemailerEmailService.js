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
    if (this.envConfig.emailWebhookUrl) {
      return { ok: true, host: 'Google Apps Script (HTTPS)', user: settings.smtpFromEmail || this.envConfig.smtpFromEmail };
    }
    if (this.envConfig.resendApiKey) {
      const res = await fetch('https://api.resend.com/domains', {
        headers: { Authorization: `Bearer ${this.envConfig.resendApiKey}` },
      });
      if (!res.ok) {
        const errText = await res.text();
        if (errText.includes('restricted_api_key')) {
          return { ok: true, host: 'api.resend.com (HTTPS - Sending Key)', user: settings.smtpFromEmail || 'onboarding@resend.dev' };
        }
        throw new AppError(`Resend API key verification failed: ${errText}`, 400);
      }
      return { ok: true, host: 'api.resend.com (HTTPS)', user: settings.smtpFromEmail || 'onboarding@resend.dev' };
    }

    if (this.envConfig.brevoApiKey) {
      const res = await fetch('https://api.brevo.com/v3/account', {
        headers: { 'api-key': this.envConfig.brevoApiKey },
      });
      if (!res.ok) {
        const err = await res.text();
        throw new AppError(`Brevo API key verification failed: ${err}`, 400);
      }
      const data = await res.json();
      return { ok: true, host: 'api.brevo.com (HTTPS)', user: data.email || settings.smtpFromEmail };
    }
    const cfg = this.resolveSmtpConfig(settings);
    const transporter = this.createTransporter(cfg);
    await transporter.verify();
    return { ok: true, host: cfg.host, user: cfg.user };
  }

  async sendDocumentEmail({ settings, to, subject, htmlBody, textBody, attachments = [] }) {
    if (this.envConfig.emailWebhookUrl) {
      const fromName = settings?.smtpFromName || this.envConfig.smtpFromName || 'DCI Technologies Private Limited - HR';
      const payload = {
        to,
        subject,
        name: fromName,
        textBody,
        htmlBody: htmlBody || `<p>${textBody}</p>`,
        attachments: attachments.map((a) => ({
          filename: a.filename,
          mimeType: a.contentType || 'application/pdf',
          contentBase64: Buffer.isBuffer(a.content) ? a.content.toString('base64') : a.content,
        })),
      };
      const res = await fetch(this.envConfig.emailWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        redirect: 'follow',
      });
      const text = await res.text();
      let data = {};
      try { data = JSON.parse(text); } catch {}
      if (!res.ok || data.ok === false) {
        throw new AppError(`Email webhook failed: ${data.error || text || res.status}`, 400);
      }
      return { messageId: 'apps-script-sent', accepted: [to] };
    }

    if (this.envConfig.resendApiKey) {
      const fromName = settings?.smtpFromName || this.envConfig.smtpFromName || 'DCI Technologies Private Limited - HR';
      const rawFrom = settings?.smtpFromEmail || this.envConfig.smtpFromEmail || 'onboarding@resend.dev';
      const fromEmail = rawFrom.endsWith('@gmail.com') ? 'onboarding@resend.dev' : rawFrom;
      const payload = {
        from: `${fromName} <${fromEmail}>`,
        to: [to],
        subject,
        html: htmlBody || `<p>${textBody}</p>`,
        text: textBody,
        attachments: attachments.map((a) => ({
          filename: a.filename,
          content: Buffer.isBuffer(a.content) ? a.content.toString('base64') : a.content,
        })),
      };
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.envConfig.resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new AppError(`Resend email failed: ${data.message || res.status}`, 400);
      }
      return { messageId: data.id || 'resend-sent', accepted: [to] };
    }

    if (this.envConfig.brevoApiKey) {
      const fromName = settings?.smtpFromName || this.envConfig.smtpFromName || 'DCI Technologies Private Limited - HR';
      const fromEmail = settings?.smtpFromEmail || this.envConfig.smtpFromEmail || settings?.smtpUser;
      const payload = {
        sender: { name: fromName, email: fromEmail },
        to: [{ email: to }],
        subject,
        htmlContent: htmlBody || `<p>${textBody}</p>`,
        textContent: textBody,
        attachment: attachments.map((a) => ({
          name: a.filename,
          content: Buffer.isBuffer(a.content) ? a.content.toString('base64') : a.content,
        })),
      };
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': this.envConfig.brevoApiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new AppError(`Brevo email failed: ${data.message || res.status}`, 400);
      }
      return { messageId: data.messageId || 'brevo-sent', accepted: [to] };
    }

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
