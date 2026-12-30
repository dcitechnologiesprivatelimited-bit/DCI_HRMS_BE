import { AppError } from '../../domain/errors/AppError.js';

const DEFAULT_CHECKLIST = [
  { key: 'personal_details', label: 'Personal & Contact Details Verified', completed: true },
  { key: 'id_proof', label: 'Government ID Proof Collected (Aadhaar / Passport)', completed: false },
  { key: 'pan_bank', label: 'PAN Card & Bank Account Details Collected', completed: false },
  { key: 'education_docs', label: 'Educational & Experience Certificates Verified', completed: false },
  { key: 'photo_upload', label: 'Employee Photo Uploaded for ID Card', completed: false },
  { key: 'salary_structure', label: 'CTC & Monthly Salary Structure Configured', completed: false },
  { key: 'user_credentials', label: 'Portal Username & Password Provisioned', completed: false },
  { key: 'appointment_letter', label: 'Appointment Letter Issued', completed: false },
];

export class OnboardingService {
  constructor({ onboardingRepo, employeeService, employeeRepo, activityRepo }) {
    this.onboardingRepo = onboardingRepo;
    this.employeeService = employeeService;
    this.employeeRepo = employeeRepo;
    this.activityRepo = activityRepo;
  }

  async list() {
    const records = await this.onboardingRepo.listAll();
    const employees = await this.employeeRepo.listAll();
    const empMap = new Map(employees.map((e) => [String(e._id), e]));
    return records.map((r) => ({
      ...r,
      employee: empMap.get(String(r.employeeProfileId)) || null,
    }));
  }

  async startOnboarding(payload, actorName = 'System Admin') {
    const employee = await this.employeeService.create(
      { ...payload, status: 'onboarding' },
      actorName
    );

    const checklist = DEFAULT_CHECKLIST.map((item) => ({
      ...item,
      completed:
        item.key === 'personal_details' ||
        (item.key === 'photo_upload' && Boolean(employee.photoDataUrl)) ||
        (item.key === 'salary_structure' && Number(employee.salary?.basic || 0) > 0) ||
        (item.key === 'user_credentials' && Boolean(employee.hasAccount)),
      completedAt: item.key === 'personal_details' ? new Date() : undefined,
    }));

    const onboarding = await this.onboardingRepo.create({
      employeeProfileId: employee._id,
      employeeId: employee.employeeId,
      fullName: employee.fullName,
      email: employee.email,
      designation: employee.designation,
      department: employee.department,
      joiningDate: employee.joiningDate,
      stage: 'documents',
      checklist,
      notes: payload.notes || '',
    });

    await this.activityRepo.log({
      type: 'onboarding',
      action: 'ONBOARDING_STARTED',
      description: `Started onboarding for ${employee.fullName} (${employee.employeeId})`,
      actorName,
      targetName: employee.fullName,
    });

    return { onboarding, employee };
  }

  async updateOnboarding(id, payload, actorName = 'System Admin') {
    const existing = await this.onboardingRepo.findById(id);
    if (!existing) throw new AppError('Onboarding record not found', 404);
    const updated = await this.onboardingRepo.updateById(id, {
      stage: payload.stage ?? existing.stage,
      checklist: payload.checklist ?? existing.checklist,
      notes: payload.notes ?? existing.notes,
    });
    return updated;
  }

  async completeOnboarding(id, actorName = 'System Admin') {
    const existing = await this.onboardingRepo.findById(id);
    if (!existing) throw new AppError('Onboarding record not found', 404);

    const completedChecklist = (existing.checklist || []).map((c) => ({
      ...c,
      completed: true,
      completedAt: c.completedAt || new Date(),
    }));

    const updated = await this.onboardingRepo.updateById(id, {
      stage: 'completed',
      checklist: completedChecklist,
      completedAt: new Date(),
    });

    await this.employeeRepo.updateById(existing.employeeProfileId, { status: 'active' });

    await this.activityRepo.log({
      type: 'onboarding',
      action: 'ONBOARDING_COMPLETED',
      description: `Completed onboarding for ${existing.fullName} (${existing.employeeId})`,
      actorName,
      targetName: existing.fullName,
    });

    return updated;
  }
}
