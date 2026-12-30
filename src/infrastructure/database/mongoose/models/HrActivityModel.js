import mongoose from 'mongoose';

const hrActivitySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['employee', 'onboarding', 'payroll', 'document', 'email', 'settings', 'auth'],
      required: true,
    },
    action: { type: String, required: true },
    description: { type: String, required: true },
    actorName: { type: String, default: 'System Admin' },
    targetName: { type: String, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const HrActivityModel = mongoose.model('HrActivity', hrActivitySchema);
