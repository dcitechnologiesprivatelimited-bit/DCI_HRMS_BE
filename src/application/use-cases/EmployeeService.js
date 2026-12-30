import { AppError } from '../../domain/errors/AppError.js';

export class EmployeeService {
  constructor({ userRepo, employeeRepo, settingsRepo, passwordHasher, activityRepo }) {
    this.userRepo = userRepo;
    this.employeeRepo = employeeRepo;
    this.settingsRepo = settingsRepo;
    this.passwordHasher = passwordHasher;
    this.activityRepo = activityRepo;
  }

  async list({ search = '', status = '' } = {}) {
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    let list = await this.employeeRepo.listAll(filter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (e) =>
          e.fullName?.toLowerCase().includes(q) ||
          e.employeeId?.toLowerCase().includes(q) ||
          e.email?.toLowerCase().includes(q) ||
          e.department?.toLowerCase().includes(q) ||
          e.designation?.toLowerCase().includes(q)
      );
    }
    // Attach username/role from linked User if available
    const users = await this.userRepo.listAll();
    const userMap = new Map(users.map((u) => [String(u._id), u]));
    return list.map((emp) => {
      const u = emp.userId ? userMap.get(String(emp.userId)) : null;
      return {
        ...emp,
        username: u?.username || '',
        accountRole: u?.role || 'employee',
        hasAccount: Boolean(u),
      };
    });
  }

  async getById(id) {
    const emp = await this.employeeRepo.findById(id);
    if (!emp) throw new AppError('Employee not found', 404);
    const user = emp.userId ? await this.userRepo.findById(emp.userId) : null;
    return {
      ...emp,
      username: user?.username || '',
      accountRole: user?.role || 'employee',
      hasAccount: Boolean(user),
    };
  }

  async create(payload, actorName = 'System Admin') {
    if (!payload.fullName || !payload.email) {
      throw new AppError('Full name and email are required', 400);
    }
    const email = payload.email.toLowerCase().trim();
    const existingEmp = await this.employeeRepo.findByEmail(email);
    if (existingEmp) {
      throw new AppError('An employee with this email already exists', 409);
    }

    const employeeId = payload.employeeId?.trim() || (await this.settingsRepo.getNextEmployeeId());
    const dupId = await this.employeeRepo.findByEmployeeId(employeeId);
    if (dupId) {
      throw new AppError(`Employee ID ${employeeId} already exists`, 409);
    }

    // Create or link User account if requested or if username/password provided
    let userId = payload.userId || null;
    let user = await this.userRepo.findByEmail(email);
    if (!user && (payload.createAccount !== false)) {
      const rawPassword = payload.password || 'Dci@12345';
      const passwordHash = await this.passwordHasher.hash(rawPassword);
      user = await this.userRepo.create({
        name: payload.fullName.trim(),
        username: payload.username?.trim().toLowerCase() || email.split('@')[0],
        email,
        passwordHash,
        role: payload.accountRole || 'employee',
        department: payload.department || 'Engineering',
      });
    }
    if (user) userId = user._id;

    const salary = {
      ctcAmount: Number(payload.salary?.ctcAmount || 0),
      monthlyGross: Number(payload.salary?.monthlyGross || 0),
      basic: Number(payload.salary?.basic || 0),
      hra: Number(payload.salary?.hra || 0),
      conveyance: Number(payload.salary?.conveyance || 0),
      special: Number(payload.salary?.special || 0),
      otherEarn: Number(payload.salary?.otherEarn || 0),
      pf: Number(payload.salary?.pf || 0),
      esi: Number(payload.salary?.esi || 0),
      ptax: Number(payload.salary?.ptax || 0),
      tds: Number(payload.salary?.tds || 0),
      otherDed: Number(payload.salary?.otherDed || 0),
    };

    const created = await this.employeeRepo.create({
      ...payload,
      userId,
      employeeId,
      email,
      salary,
    });

    await this.activityRepo.log({
      type: 'employee',
      action: 'EMPLOYEE_CREATED',
      description: `Added employee ${created.fullName} (${created.employeeId})`,
      actorName,
      targetName: created.fullName,
    });

    return this.getById(created._id);
  }

  async update(id, payload, actorName = 'System Admin') {
    const existing = await this.employeeRepo.findById(id);
    if (!existing) throw new AppError('Employee not found', 404);

    const updateData = { ...payload };
    delete updateData._id;
    delete updateData.username;
    delete updateData.password;
    delete updateData.accountRole;

    if (updateData.email) {
      updateData.email = updateData.email.toLowerCase().trim();
    }

    const updated = await this.employeeRepo.updateById(id, updateData);

    // Sync User credentials if linked or requested
    if (existing.userId) {
      const userUpdates = {};
      if (payload.fullName) userUpdates.name = payload.fullName.trim();
      if (payload.email) userUpdates.email = payload.email.toLowerCase().trim();
      if (payload.department) userUpdates.department = payload.department;
      if (payload.username !== undefined && payload.username.trim()) {
        userUpdates.username = payload.username.trim().toLowerCase();
      }
      if (payload.accountRole) userUpdates.role = payload.accountRole;
      if (payload.password && payload.password.trim()) {
        userUpdates.passwordHash = await this.passwordHasher.hash(payload.password.trim());
      }
      if (Object.keys(userUpdates).length > 0) {
        await this.userRepo.updateById(existing.userId, userUpdates);
      }
    }

    await this.activityRepo.log({
      type: 'employee',
      action: 'EMPLOYEE_UPDATED',
      description: `Updated profile for ${updated.fullName} (${updated.employeeId})`,
      actorName,
      targetName: updated.fullName,
    });

    return this.getById(id);
  }

  async addDocument(id, docPayload, actorName = 'System Admin') {
    const existing = await this.employeeRepo.findById(id);
    if (!existing) throw new AppError('Employee not found', 404);
    const updated = await this.employeeRepo.pushDocument(id, docPayload);
    await this.activityRepo.log({
      type: 'employee',
      action: 'EMPLOYEE_DOC_UPLOADED',
      description: `Uploaded ${docPayload.title} for ${existing.fullName}`,
      actorName,
      targetName: existing.fullName,
    });
    return updated;
  }

  async removeDocument(id, docId, actorName = 'System Admin') {
    const existing = await this.employeeRepo.findById(id);
    if (!existing) throw new AppError('Employee not found', 404);
    return this.employeeRepo.removeDocument(id, docId);
  }

  async delete(id, actorName = 'System Admin') {
    const existing = await this.employeeRepo.findById(id);
    if (!existing) throw new AppError('Employee not found', 404);
    await this.employeeRepo.deleteById(id);
    await this.activityRepo.log({
      type: 'employee',
      action: 'EMPLOYEE_DELETED',
      description: `Removed employee ${existing.fullName} (${existing.employeeId})`,
      actorName,
      targetName: existing.fullName,
    });
    return { deleted: true };
  }
}
