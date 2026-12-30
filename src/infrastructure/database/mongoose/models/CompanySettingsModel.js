import mongoose from 'mongoose';

const companySettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    companyName: { type: String, default: 'DCI Technologies Private Limited' },
    cin: { type: String, default: 'U72900TN2021PTC145678' },
    address: { type: String, default: 'Chennai, Tamil Nadu, India' },
    website: { type: String, default: 'www.dcitechnologies.in' },
    hrEmail: { type: String, default: 'hr@dcitechnologies.in' },
    signatoryName: { type: String, default: 'Authorized Signatory' },
    signatoryDesig: { type: String, default: 'Head - Human Resources' },
    signatorySignatureDataUrl: { type: String, default: '' },
    employeeIdPrefix: { type: String, default: 'DCI' },
    nextEmployeeSequence: { type: Number, default: 101 },
    smtpHost: { type: String, default: '' },
    smtpPort: { type: Number, default: 587 },
    smtpSecure: { type: Boolean, default: false },
    smtpUser: { type: String, default: '' },
    smtpPass: { type: String, default: '' },
    smtpFromName: { type: String, default: 'DCI Technologies Private Limited - HR' },
    smtpFromEmail: { type: String, default: 'hr@dcitechnologies.in' },
    autoMonthlyPayslipEmail: { type: Boolean, default: false },
    autoPayslipDayOfMonth: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export const CompanySettingsModel = mongoose.model('CompanySettings', companySettingsSchema);
