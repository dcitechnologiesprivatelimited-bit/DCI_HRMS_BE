import { AppError } from '../../domain/errors/AppError.js';

export class AuthService {
  constructor({ userRepo, employeeRepo, passwordHasher, tokenService, activityRepo }) {
    this.userRepo = userRepo;
    this.employeeRepo = employeeRepo;
    this.passwordHasher = passwordHasher;
    this.tokenService = tokenService;
    this.activityRepo = activityRepo;
  }

  async login(identifier, password) {
    if (!identifier || !password) {
      throw new AppError('Email/Username and password are required', 400);
    }
    const user = await this.userRepo.findByEmailOrUsername(identifier);
    if (!user || user.isActive === false) {
      throw new AppError('Invalid credentials or inactive account', 401);
    }
    const ok = await this.passwordHasher.compare(password, user.passwordHash);
    if (!ok) {
      throw new AppError('Invalid credentials', 401);
    }
    const profile = await this.employeeRepo.findByUserId(user._id);
    const token = this.tokenService.sign({
      sub: String(user._id),
      role: user.role,
      email: user.email,
      name: user.name,
    });

    await this.activityRepo.log({
      type: 'auth',
      action: 'USER_LOGIN',
      description: `${user.name} (${user.role}) logged in`,
      actorName: user.name,
    });

    return {
      token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username || '',
        email: user.email,
        role: user.role,
        department: user.department,
        employeeProfileId: profile?._id || null,
        employeeId: profile?.employeeId || null,
      },
    };
  }

  async getMe(userId) {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new AppError('User not found', 404);
    const profile = await this.employeeRepo.findByUserId(user._id);
    return {
      id: user._id,
      name: user.name,
      username: user.username || '',
      email: user.email,
      role: user.role,
      department: user.department,
      employeeProfileId: profile?._id || null,
      employeeId: profile?.employeeId || null,
      profile,
    };
  }
}
