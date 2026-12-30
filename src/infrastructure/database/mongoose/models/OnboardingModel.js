import mongoose from 'mongoose';

const checklistItemSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date },
  },
  { _id: false }
);

const onboardingSchema = new mongoose.Schema(
  {
    employeeProfileId: { type: mongoose.Schema.Types.ObjectId, ref: 'EmployeeProfile', required: true },
    employeeId: { type: String, required: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    designation: { type: String, default: '' },
    department: { type: String, default: '' },
    joiningDate: { type: String, default: '' },
    stage: {
      type: String,
      enum: ['personal_info', 'documents', 'salary_setup', 'credentials', 'completed'],
      default: 'personal_info',
    },
    checklist: { type: [checklistItemSchema], default: [] },
    notes: { type: String, default: '' },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

export const OnboardingModel = mongoose.model('Onboarding', onboardingSchema);
