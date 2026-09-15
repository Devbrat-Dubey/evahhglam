import type { Address, PublicUser } from '@evahhglam/types';

import { NotImplementedError } from '../../common/errors';
import { usersRepository, type UsersRepository } from './users.repository';

/** Profile + saved addresses for the authenticated user. */
export class UsersService {
  constructor(private readonly repo: UsersRepository = usersRepository) {}

  async getMe(_userId: string): Promise<PublicUser & { addresses: Address[] }> {
    throw new NotImplementedError('users.getMe');
  }
}

export const usersService = new UsersService();
