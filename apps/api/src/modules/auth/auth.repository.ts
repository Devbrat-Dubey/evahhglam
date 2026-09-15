import type { PublicUser } from '@evahhglam/types';

import { dataSource } from '../../lib/datasource';
import { getPrisma } from '../../lib/prisma';

/** User row including the hash — never leaves this module. */
export interface AuthUserRecord extends PublicUser {
  passwordHash: string;
}

export interface AuthRepository {
  findUserByEmail(email: string): Promise<AuthUserRecord | null>;
  createUser(input: { email: string; passwordHash: string; firstName: string; lastName?: string | null; phone?: string | null }): Promise<AuthUserRecord>;
}

// ---- Prisma ------------------------------------------------------------------
// TODO: implement against getPrisma(). Kept as a typed shell so the module
// boundary is in place before the feature is built.
const prismaRepo: AuthRepository = new Proxy({} as AuthRepository, {
  get: (_t, prop) => () => {
    void getPrisma;
    throw new Error(`authRepository.${String(prop)} (prisma) not implemented`);
  },
});

// ---- Memory ------------------------------------------------------------------
const memoryRepo: AuthRepository = new Proxy({} as AuthRepository, {
  get: (_t, prop) => () => {
    throw new Error(`authRepository.${String(prop)} (memory) not implemented`);
  },
});

export const authRepository: AuthRepository = dataSource === 'prisma' ? prismaRepo : memoryRepo;
