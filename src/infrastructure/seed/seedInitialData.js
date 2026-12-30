export async function seedInitialData({
  userRepo,
  employeeRepo,
  settingsRepo,
  passwordHasher,
  adminEmail,
  adminPassword,
  adminName,
}) {
  // 1. Ensure default CompanySettings
  await settingsRepo.getSettings();

  // 2. Ensure default Admin user (preserving existing employee_portal admin if present)
  let admin = await userRepo.findByEmail(adminEmail.toLowerCase());
  if (!admin) {
    const passwordHash = await passwordHasher.hash(adminPassword);
    admin = await userRepo.create({
      name: adminName,
      username: 'admin',
      email: adminEmail.toLowerCase(),
      passwordHash,
      role: 'admin',
      department: 'Administration',
    });
    console.log(`Seeded default admin account: ${adminEmail}`);
  }

  // 3. Sync any existing employee users from employee_portal into EmployeeProfile if missing
  const allUsers = await userRepo.listAll();
  for (const user of allUsers) {
    if (user.role === 'admin') continue;
    const existingProfile = await employeeRepo.findByEmail(user.email);
    if (!existingProfile) {
      const empId = await settingsRepo.getNextEmployeeId();
      await employeeRepo.create({
        userId: user._id,
        employeeId: empId,
        fullName: user.name,
        email: user.email,
        department: user.department || 'Engineering',
        designation: 'Software Engineer',
        joiningDate: new Date().toISOString().slice(0, 10),
        status: 'active',
        salary: {
          ctcAmount: 600000,
          monthlyGross: 50000,
          basic: 25000,
          hra: 12500,
          conveyance: 2500,
          special: 10000,
          otherEarn: 0,
          pf: 1800,
          esi: 0,
          ptax: 200,
          tds: 1500,
          otherDed: 0,
        },
      });
    }
  }
}
