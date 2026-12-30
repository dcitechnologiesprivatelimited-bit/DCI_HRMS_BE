import mongoose from 'mongoose';

const employeeDocumentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['id_proof', 'pan_card', 'education', 'resume', 'bank_proof', 'experience', 'other'],
      default: 'other',
    },
    fileName: { type: String, required: true },
    mimeType: { type: String, default: 'application/octet-stream' },
    size: { type: Number, default: 0 },
    dataUrl: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const salarySchema = new mongoose.Schema(
  {
    ctcAmount: { type: Number, default: 0 },
    monthlyGross: { type: Number, default: 0 },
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
  },
  { _id: false }
);

const employeeProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    employeeId: { type: String, required: true, unique: true, trim: true },
    honorific: { type: String, default: 'Mr.' },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '', trim: true },
    bloodGroup: { type: String, default: 'O+', trim: true },
    dateOfBirth: { type: String, default: '' },
    address: { type: String, default: '', trim: true },
    emergencyContact: { type: String, default: '', trim: true },
    designation: { type: String, default: 'Software Engineer', trim: true },
    department: { type: String, default: 'Engineering', trim: true },
    reportingTo: { type: String, default: 'Managing Director', trim: true },
    joiningDate: { type: String, default: '' },
    relievingDate: { type: String, default: '' },
    employmentType: { type: String, default: 'Full-Time' },
    workLocation: { type: String, default: 'Chennai (Headquarters)' },
    probation: { type: String, default: '6 Months' },
    noticePeriod: { type: String, default: '60 Days' },
    workStartTime: { type: String, default: '09:30' },
    workEndTime: { type: String, default: '18:30' },
    workDays: { type: String, default: 'Monday to Friday' },
    pan: { type: String, default: '', trim: true, uppercase: true },
    bankAccount: { type: String, default: '', trim: true },
    bankName: { type: String, default: '', trim: true },
    ifscCode: { type: String, default: '', trim: true, uppercase: true },
    photoDataUrl: { type: String, default: '' },
    photoShape: { type: String, default: 'circle' },
    photoZoom: { type: Number, default: 1.0 },
    photoX: { type: Number, default: 0 },
    photoY: { type: Number, default: 0 },
    salary: { type: salarySchema, default: () => ({}) },
    documents: { type: [employeeDocumentSchema], default: [] },
    status: {
      type: String,
      enum: ['active', 'onboarding', 'on_leave', 'relieved'],
      default: 'active',
    },
  },
  { timestamps: true }
);

export const EmployeeProfileModel = mongoose.model('EmployeeProfile', employeeProfileSchema);
