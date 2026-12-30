import mongoose from 'mongoose';

const generatedDocumentSchema = new mongoose.Schema(
  {
    employeeProfileId: { type: mongoose.Schema.Types.ObjectId, ref: 'EmployeeProfile', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    employeeId: { type: String, default: '' },
    employeeName: { type: String, required: true },
    employeeEmail: { type: String, required: true, lowercase: true },
    docType: {
      type: String,
      enum: [
        'payslip',
        'appointment_letter',
        'experience_certificate',
        'id_card',
        'employee_agreement',
        'relieving_letter',
      ],
      required: true,
    },
    title: { type: String, required: true },
    referenceNo: { type: String, default: '' },
    fields: { type: mongoose.Schema.Types.Mixed, default: {} },
    renderedHtml: { type: String, required: true },
    emailStatus: { type: String, enum: ['not_sent', 'sent', 'failed'], default: 'not_sent' },
    emailedAt: { type: Date },
    emailError: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const GeneratedDocumentModel = mongoose.model('GeneratedDocument', generatedDocumentSchema);
