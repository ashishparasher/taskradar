import prisma from './config/database';

async function verify() {
  console.log('--- TaskRadar System Verification ---');
  
  try {
    // 1. Check DB Connection
    const userCount = await prisma.user.count();
    console.log('✅ Database connected. Current users:', userCount);

    // 2. Create Test User
    const testPhone = '+919999999999';
    let user = await prisma.user.findUnique({ where: { phone: testPhone } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          phone: testPhone,
          name: 'Verification Tester',
          reputationScore: 5.0,
          subscriptionTier: 'CONTRACTOR_HUB', // Test B2B access
        }
      });
      console.log('✅ Created test user:', user.id);
    } else {
      console.log('✅ Test user already exists:', user.id);
    }

    // 3. Drop a Pin
    const lat = 28.6139;
    const lng = 77.2090;
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    await prisma.$executeRaw`
      INSERT INTO "Pin" ("id", "type", "category", "isB2B", "location", "radiusKm", "description", "status", "expiresAt", "userId", "updatedAt")
      VALUES (
        gen_random_uuid(), 
        'NEED', 
        'plumbing', 
        false, 
        ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography, 
        1, 
        'Verified test pin', 
        'ACTIVE', 
        ${expiresAt}, 
        ${user.id}, 
        NOW()
      );
    `;
    console.log('✅ Dropped a C2C test pin at Delhi');

    // 4. Test Nearby Query
    const pins: any[] = await prisma.$queryRaw`
      SELECT id, category, ST_AsText(location) as loc
      FROM "Pin"
      WHERE ST_DWithin(location, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography, 5000);
    `;
    console.log('✅ Nearby pins found:', pins.length);
    if (pins.length > 0) {
      console.log('   First pin location:', pins[0].loc);
    }

    console.log('--- Verification Complete: System is READY ---');
  } catch (err) {
    console.error('❌ Verification FAILED:', err);
  } finally {
    await prisma.$disconnect();
  }
}

verify();
