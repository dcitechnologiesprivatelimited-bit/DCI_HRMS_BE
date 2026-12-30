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

  async bulkImport(rows = [], actorName = 'System Admin') {
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new AppError('No rows provided in Excel/CSV file', 400);
    }

    let updated = 0;
    let created = 0;
    const errors = [];

    const num = (v, fallback = 0) => {
      if (v === undefined || v === null || v === '') return fallback;
      const n = Number(String(v).replace(/[^0-9.-]/g, ''));
      return Number.isFinite(n) ? n : fallback;
    };

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i] || {};
      const empId = String(r.employeeId || r['Employee ID'] || '').trim();
      const email = String(r.email || r['Email'] || '').trim().toLowerCase();
      const fullName = String(r.fullName || r['Full Name'] || '').trim();

      try {
        let existing = null;
        if (empId) existing = await this.employeeRepo.findByEmployeeId(empId);
        if (!existing && email) existing = await this.employeeRepo.findByEmail(email);

        if (existing) {
          const prevSal = existing.salary || {};
          const salary = {
            ctcAmount: num(r.ctcAmount ?? r['Annual CTC'], prevSal.ctcAmount || 0),
            monthlyGross: num(r.monthlyGross ?? r['Monthly Gross'], prevSal.monthlyGross || 0),
            basic: num(r.basic ?? r['Basic Salary'], prevSal.basic || 0),
            hra: num(r.hra ?? r['HRA'], prevSal.hra || 0),
            conveyance: num(r.conveyance ?? r['Conveyance'], prevSal.conveyance || 0),
            special: num(r.special ?? r['Special Allowance'], prevSal.special || 0),
            otherEarn: num(r.otherEarn ?? r['Other Earnings'], prevSal.otherEarn || 0),
            pf: num(r.pf ?? r['PF'], prevSal.pf || 0),
            esi: num(r.esi ?? r['ESI'], prevSal.esi || 0),
            ptax: num(r.ptax ?? r['Professional Tax'], prevSal.ptax || 0),
            tds: num(r.tds ?? r['TDS'], prevSal.tds || 0),
            otherDed: num(r.otherDed ?? r['Other Deductions'], prevSal.otherDed || 0),
          };
          const patch = { salary };
          if (fullName) patch.fullName = fullName;
          if (r.designation || r['Designation']) patch.designation = String(r.designation || r['Designation']).trim();
          if (r.department || r['Department']) patch.department = String(r.department || r['Department']).trim();
          if (r.phone || r['Phone']) patch.phone = String(r.phone || r['Phone']).trim();
          if (r.pan || r['PAN']) patch.pan = String(r.pan || r['PAN']).trim().toUpperCase();
          if (r.bankAccount || r['Bank A/C']) patch.bankAccount = String(r.bankAccount || r['Bank A/C']).trim();
          if (r.joiningDate || r['Joining Date']) patch.joiningDate = String(r.joiningDate || r['Joining Date']).trim();

          await this.employeeRepo.updateById(existing._id, patch);
          updated++;
        } else if (fullName && email) {
          await this.create(
            {
              employeeId: empId || undefined,
              fullName,
              email,
              designation: String(r.designation || r['Designation'] || 'Software Engineer').trim(),
              department: String(r.department || r['Department'] || 'Engineering').trim(),
              phone: String(r.phone || r['Phone'] || '').trim(),
              pan: String(r.pan || r['PAN'] || '').trim().toUpperCase(),
              bankAccount: String(r.bankAccount || r['Bank A/C'] || '').trim(),
              joiningDate: String(r.joiningDate || r['Joining Date'] || new Date().toISOString().slice(0, 10)).trim(),
              salary: {
                ctcAmount: num(r.ctcAmount ?? r['Annual CTC'], 0),
                monthlyGross: num(r.monthlyGross ?? r['Monthly Gross'], 0),
                basic: num(r.basic ?? r['Basic Salary'], 0),
                hra: num(r.hra ?? r['HRA'], 0),
                conveyance: num(r.conveyance ?? r['Conveyance'], 0),
                special: num(r.special ?? r['Special Allowance'], 0),
                otherEarn: num(r.otherEarn ?? r['Other Earnings'], 0),
                pf: num(r.pf ?? r['PF'], 0),
                esi: num(r.esi ?? r['ESI'], 0),
                ptax: num(r.ptax ?? r['Professional Tax'], 0),
                tds: num(r.tds ?? r['TDS'], 0),
                otherDed: num(r.otherDed ?? r['Other Deductions'], 0),
              },
            },
            actorName
          );
          created++;
        } else {
          errors.push(`Row ${i + 2}: missing Employee ID / Email / Full Name`);
        }
      } catch (err) {
        errors.push(`Row ${i + 2} (${empId || email || fullName}): ${err.message}`);
      }
    }

    await this.activityRepo.log({
      type: 'employee',
      action: 'EMPLOYEES_BULK_IMPORTED',
      description: `Bulk Excel import: ${updated} updated, ${created} created`,
      actorName,
    });

    return { updated, created, total: rows.length, errors };
  }
}
