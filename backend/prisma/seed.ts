import { PrismaClient, UserMode, PinType, PinCategory, PinStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create Users
  const ravi = await prisma.user.upsert({
    where: { phone: '+919876543210' },
    update: {},
    create: {
      phone: '+919876543210',
      name: 'Ravi Kumar',
      bio: 'Honest worker, available for daily wage tasks.',
      preferredMode: UserMode.C2C,
      reputationScore: 4.8,
      totalRatings: 12,
    },
  });

  const suresh = await prisma.user.upsert({
    where: { phone: '+919876543211' },
    update: {},
    create: {
      phone: '+919876543211',
      name: 'Suresh B2B',
      bio: 'Civil contractor specialized in masonry.',
      preferredMode: UserMode.B2B,
      reputationScore: 4.5,
      totalRatings: 8,
      aadhaarVerified: true,
    },
  });

  // Create Pins
  await prisma.pin.createMany({
    data: [
      {
        userId: ravi.id,
        type: PinType.I_NEED,
        mode: UserMode.C2C,
        category: PinCategory.MANPOWER,
        title: 'Need help moving furniture',
        description: 'Need 2 people to help move heavy sofa and wardrobes to 2nd floor.',
        latitude: 12.9716,
        longitude: 77.5946, // Bangalore Central
        radiusKm: 2,
        isUrgent: true,
        status: PinStatus.ACTIVE,
        expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000),
      },
      {
        userId: suresh.id,
        type: PinType.I_HAVE,
        mode: UserMode.B2B,
        category: PinCategory.CONSTRUCTION,
        title: 'Batch of 5 Masons available',
        description:
          'Experienced masonry team available for short-term projects in Indiranagar area.',
        latitude: 12.9784,
        longitude: 77.6408, // Indiranagar
        radiusKm: 5,
        status: PinStatus.ACTIVE,
        expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
      },
      {
        userId: ravi.id,
        type: PinType.I_HAVE,
        mode: UserMode.C2C,
        category: PinCategory.TOOLS,
        title: 'Drilling machine for rent',
        description: 'Bosch hammer drill available for rent on weekends.',
        latitude: 12.9279,
        longitude: 77.6271, // Koramangala
        radiusKm: 10,
        isStanding: true,
        standingSchedule: JSON.stringify({ weekdays: [6, 0] }),
        status: PinStatus.ACTIVE,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  console.log('✅ Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
