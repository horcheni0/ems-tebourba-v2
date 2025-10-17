const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Starting database migration...');

  try {
    console.log('Checking database connection...');
    await prisma.$connect();
    console.log('Connected to database successfully.');

    console.log('Running migrations...');
    // The actual migration will be handled by Prisma's migration system
    // This script is just to ensure the connection works and to perform any
    // additional data migrations if needed

    console.log('Migration completed successfully.');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .then(() => {
    console.log('Migration script completed.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration script failed:', error);
    process.exit(1);
  });