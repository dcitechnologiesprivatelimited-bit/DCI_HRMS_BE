import bcrypt from 'bcryptjs';

export class BcryptPasswordHasher {
  async hash(plain) {
    return bcrypt.hash(plain, 10);
  }

  async compare(plain, hashed) {
    return bcrypt.compare(plain, hashed);
  }
}
