import { UserModel } from '../database/mongoose/models/UserModel.js';
import { EmployeeProfileModel } from '../database/mongoose/models/EmployeeProfileModel.js';
import { OnboardingModel } from '../database/mongoose/models/OnboardingModel.js';
import { PayrollModel } from '../database/mongoose/models/PayrollModel.js';
import { GeneratedDocumentModel } from '../database/mongoose/models/GeneratedDocumentModel.js';
import { CompanySettingsModel } from '../database/mongoose/models/CompanySettingsModel.js';
import { HrActivityModel } from '../database/mongoose/models/HrActivityModel.js';

export class MongoUserRepository {
  async findByEmail(email) {
    return UserModel.findOne({ email: email.toLowerCase() }).lean();
  }
  async findByEmailOrUsername(identifier) {
    const val = identifier.toLowerCase().trim();
    return UserModel.findOne({ $or: [{ email: val }, { username: val }] }).lean();
  }
  async findById(id) {
    return UserModel.findById(id).lean();
  }
  async listAll() {
    return UserModel.find({}, { passwordHash: 0 }).sort({ createdAt: -1 }).lean();
  }
  async create(data) {
    const doc = await UserModel.create(data);
    return doc.toObject();
  }
  async updateById(id, data) {
    return UserModel.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
  }
  async deleteById(id) {
    return UserModel.findByIdAndDelete(id).lean();
  }
}

export class MongoEmployeeRepository {
  async listAll(filter = {}) {
    return EmployeeProfileModel.find(filter).sort({ createdAt: -1 }).lean();
  }
  async findById(id) {
    return EmployeeProfileModel.findById(id).lean();
  }
  async findByUserId(userId) {
    return EmployeeProfileModel.findOne({ userId }).lean();
  }
  async findByEmployeeId(employeeId) {
    return EmployeeProfileModel.findOne({ employeeId }).lean();
  }
  async findByEmail(email) {
    return EmployeeProfileModel.findOne({ email: email.toLowerCase() }).lean();
  }
  async create(data) {
    const doc = await EmployeeProfileModel.create(data);
    return doc.toObject();
  }
  async updateById(id, data) {
    return EmployeeProfileModel.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
  }
  async deleteById(id) {
    return EmployeeProfileModel.findByIdAndDelete(id).lean();
  }
  async pushDocument(id, docItem) {
    return EmployeeProfileModel.findByIdAndUpdate(
      id,
      { $push: { documents: docItem } },
      { new: true }
    ).lean();
  }
  async removeDocument(id, docId) {
    return EmployeeProfileModel.findByIdAndUpdate(
      id,
      { $pull: { documents: { _id: docId } } },
      { new: true }
    ).lean();
  }
}

export class MongoOnboardingRepository {
  async listAll() {
    return OnboardingModel.find().sort({ createdAt: -1 }).lean();
  }
  async findById(id) {
    return OnboardingModel.findById(id).lean();
  }
  async findByEmployeeProfileId(employeeProfileId) {
    return OnboardingModel.findOne({ employeeProfileId }).lean();
  }
  async create(data) {
    const doc = await OnboardingModel.create(data);
    return doc.toObject();
  }
  async updateById(id, data) {
    return OnboardingModel.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
  }
}

export class MongoPayrollRepository {
  async listByMonth(payMonth) {
    const filter = payMonth ? { payMonth } : {};
    return PayrollModel.find(filter).sort({ employeeName: 1 }).lean();
  }
  async listByEmployee(employeeProfileId) {
    return PayrollModel.find({ employeeProfileId }).sort({ payMonth: -1 }).lean();
  }
  async findById(id) {
    return PayrollModel.findById(id).lean();
  }
  async findByEmployeeAndMonth(employeeProfileId, payMonth) {
    return PayrollModel.findOne({ employeeProfileId, payMonth }).lean();
  }
  async upsertByEmployeeAndMonth(employeeProfileId, payMonth, data) {
    return PayrollModel.findOneAndUpdate(
      { employeeProfileId, payMonth },
      { $set: data },
      { new: true, upsert: true }
    ).lean();
  }
  async updateById(id, data) {
    return PayrollModel.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
  }
}

export class MongoDocumentRepository {
  async listAll(filter = {}) {
    return GeneratedDocumentModel.find(filter)
      .select('-renderedHtml')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
  }
  async findById(id) {
    return GeneratedDocumentModel.findById(id).lean();
  }
  async create(data) {
    const doc = await GeneratedDocumentModel.create(data);
    return doc.toObject();
  }
  async updateById(id, data) {
    return GeneratedDocumentModel.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
  }
  async deleteById(id) {
    return GeneratedDocumentModel.findByIdAndDelete(id).lean();
  }
}

export class MongoSettingsRepository {
  async getSettings() {
    let settings = await CompanySettingsModel.findOne({ key: 'default' }).lean();
    if (!settings) {
      const created = await CompanySettingsModel.create({ key: 'default' });
      settings = created.toObject();
    }
    return settings;
  }
  async updateSettings(data) {
    return CompanySettingsModel.findOneAndUpdate(
      { key: 'default' },
      { $set: data },
      { new: true, upsert: true }
    ).lean();
  }
  async getNextEmployeeId() {
    const settings = await CompanySettingsModel.findOneAndUpdate(
      { key: 'default' },
      { $inc: { nextEmployeeSequence: 1 } },
      { new: true, upsert: true }
    ).lean();
    const seq = settings.nextEmployeeSequence - 1;
    const prefix = settings.employeeIdPrefix || 'DCI';
    const year = new Date().getFullYear();
    return `${prefix}-${year}-${String(seq).padStart(3, '0')}`;
  }
}

export class MongoActivityRepository {
  async log({ type, action, description, actorName = 'System Admin', targetName = '', metadata = {} }) {
    const doc = await HrActivityModel.create({
      type,
      action,
      description,
      actorName,
      targetName,
      metadata,
    });
    return doc.toObject();
  }
  async listRecent(limit = 20) {
    return HrActivityModel.find().sort({ createdAt: -1 }).limit(limit).lean();
  }
}
