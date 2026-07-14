import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

// Initialize the Prisma v7 BetterSQLite3 adapter pointing to root dev.db
const adapter = new PrismaBetterSqlite3({
  url: 'file:./dev.db'
});

// Initialize PrismaClient with the adapter
const prisma = new PrismaClient({ adapter });

export default prisma;
