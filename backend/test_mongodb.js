// Simple script to test MongoDB connection
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Testing MongoDB connection...');
    console.log(`DATABASE_URL: ${process.env.DATABASE_URL}`);
    
    // Test connection by creating a simple document
    const testDocument = await prisma.qualityDocument.create({
      data: {
        controller: 'Test User',
        line: '1',
        cardCode: 'TEST-001',
        lot: 'LOT-TEST-001',
        shift: '1',
        approligne: 'Test Approligne',
        approligneStatus: 'OK',
        notes: 'This is a test document created by test_mongodb.js'
      }
    });
    
    console.log('Successfully created test document:');
    console.log(testDocument);
    
    // Find the document we just created
    const foundDocument = await prisma.qualityDocument.findUnique({
      where: { id: testDocument.id }
    });
    
    console.log('Successfully found test document:');
    console.log(foundDocument);
    
    // Update the document
    const updatedDocument = await prisma.qualityDocument.update({
      where: { id: testDocument.id },
      data: {
        notes: 'This document has been updated by test_mongodb.js'
      }
    });
    
    console.log('Successfully updated test document:');
    console.log(updatedDocument);
    
    // Delete the test document
    await prisma.qualityDocument.delete({
      where: { id: testDocument.id }
    });
    
    console.log('Successfully deleted test document');
    console.log('MongoDB connection test completed successfully!');
    
  } catch (error) {
    console.error('MongoDB connection test failed:');
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

main();