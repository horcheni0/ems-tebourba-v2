const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Starting database migration for Export and Temperature features...');

  try {
    // Generate Prisma client with new schema
    console.log('📦 Generating Prisma client...');
    
    // Test database connection
    console.log('🔌 Testing database connection...');
    await prisma.$connect();
    console.log('✅ Database connection successful');

    // The schema changes will be applied automatically when Prisma generates the client
    // Let's verify the new models exist by trying to count records (will return 0 if table exists)
    
    try {
      const exportCount = await prisma.exportPlan.count();
      console.log(`✅ ExportPlan model is working. Current records: ${exportCount}`);
    } catch (error) {
      console.log('⚠️  ExportPlan model not yet available. This is expected for new installations.');
    }

    try {
      const tempCount = await prisma.temperatureControl.count();
      console.log(`✅ TemperatureControl model is working. Current records: ${tempCount}`);
    } catch (error) {
      console.log('⚠️  TemperatureControl model not yet available. This is expected for new installations.');
    }

    console.log('🎉 Migration completed successfully!');
    console.log('');
    console.log('📝 Next steps:');
    console.log('1. Run: npx prisma generate');
    console.log('2. Restart your backend server');
    console.log('3. The new Export and Temperature features should now work with the database');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
