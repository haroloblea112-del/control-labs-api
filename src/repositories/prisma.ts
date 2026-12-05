import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { createDatabaseUrl } from '../db/database-url';

// Una sola instancia por proceso (no una por petición)
const adapter = new PrismaPg({ connectionString: createDatabaseUrl() });
export const prisma = new PrismaClient({ adapter });