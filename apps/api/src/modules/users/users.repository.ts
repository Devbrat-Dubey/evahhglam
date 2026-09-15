import type { Address, PublicUser } from '@evahhglam/types';

import { dataSource } from '../../lib/datasource';
import { getPrisma } from '../../lib/prisma';

export interface UsersRepository {
  findById(id: string): Promise<PublicUser | null>;
  findAddresses(userId: string): Promise<Address[]>;
}

// ---- Prisma ------------------------------------------------------------------
// TODO: implement against getPrisma(). Kept as a typed shell so the module
// boundary is in place before the feature is built.
const prismaRepo: UsersRepository = new Proxy({} as UsersRepository, {
  get: (_t, prop) => () => {
    void getPrisma;
    throw new Error(`usersRepository.${String(prop)} (prisma) not implemented`);
  },
});

// ---- Memory ------------------------------------------------------------------
const memoryRepo: UsersRepository = new Proxy({} as UsersRepository, {
  get: (_t, prop) => () => {
    throw new Error(`usersRepository.${String(prop)} (memory) not implemented`);
  },
});

export const usersRepository: UsersRepository = dataSource === 'prisma' ? prismaRepo : memoryRepo;
