import mongoose from 'mongoose';

const payrollSchema = new mongoose.Schema(
  {
    employeeProfileId: { type: mongoose.Schema.Types.ObjectId, ref: 'EmployeeProfile', required: true },
    employeeId: { type: String, required: true },
    employeeName: { type: String, required: true },
    employeeEmail: { type: String, required: true, lowercase: true },
    designation: { type: String, default: '' },
    department: { type: String, default: '' },
    joiningDate: { type: String, default: '' },
    pan: { type: String, default: '' },
    bankAcc: { type: String, default: '' },
    payMonth: { type: String, required: true }, // YYYY-MM
    workDays: { type: Number, default: 22 },
    paidDays: { type: Number, default: 22 },
    basic: { type: Number, default: 0 },
    hra: { type: Number, default: 0 },
    conveyance: { type: Number, default: 0 },
    special: { type: Number, default: 0 },
    otherEarn: { type: Number, default: 0 },
    pf: { type: Number, default: 0 },
    esi: { type: Number, default: 0 },
    ptax: { type: Number, default: 0 },
    tds: { type: Number, default: 0 },
    otherDed: { type: Number, default: 0 },
    grossEarnings: { type: Number, default: 0 },
    totalDeductions: { type: Number, default: 0 },
    netPay: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'approved', 'emailed'], default: 'draft' },
    emailedAt: { type: Date },
    emailError: { type: String, default: '' },
    generatedDocumentId: { type: mongoose.Schema.Types.ObjectId, ref: 'GeneratedDocument' },
  },
  { timestamps: true }
);

payrollSchema.index({ employeeProfileId: 1, payMonth: 1 }, { unique: true });

export const PayrollModel = mongoose.model('Payroll', payrollSchema);
