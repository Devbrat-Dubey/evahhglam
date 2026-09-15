import type { PublicUser } from '@evahhglam/types';
import type { LoginInput, RegisterInput } from '@evahhglam/validation';

import { NotImplementedError } from '../../common/errors';
import { authRepository, type AuthRepository } from './auth.repository';

/** Register / login / refresh. JWT issued by the service; bcrypt for hashes. */
export class AuthService {
  constructor(private readonly repo: AuthRepository = authRepository) {}

  async register(_input: RegisterInput): Promise<{ user: PublicUser; accessToken: string }> {
    // TODO: hash with bcrypt, repo.createUser, sign JWT with env.JWT_SECRET
    throw new NotImplementedError('auth.register');
  }

  async login(_input: LoginInput): Promise<{ user: PublicUser; accessToken: string }> {
    // TODO: repo.findUserByEmail, bcrypt.compare, sign JWT
    throw new NotImplementedError('auth.login');
  }
}

export const authService = new AuthService();
