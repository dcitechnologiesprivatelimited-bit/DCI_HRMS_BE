import { AppError } from '../../../domain/errors/AppError.js';

export function createAuthMiddleware(tokenService) {
  return (req, _res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      return next(new AppError('Authentication required', 401));
    }
    try {
      const payload = tokenService.verify(token);
      req.user = {
        id: payload.sub,
        role: payload.role,
        email: payload.email,
        name: payload.name,
      };
      next();
    } catch {
      next(new AppError('Invalid or expired token', 401));
    }
  };
}
