"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding data...');
    // Create test users
    const users = [
        { phone: '+919999999901', name: 'Aarav Sharma', languagePref: 'hi', dpdpConsent: true },
        { phone: '+919999999902', name: 'Vivaan Gupta', languagePref: 'en', dpdpConsent: true },
        { phone: '+919999999903', name: 'Aditya Patel', languagePref: 'en', dpdpConsent: true },
        { phone: '+919999999904', name: 'Vihaan Verma', languagePref: 'hi', dpdpConsent: true },
        { phone: '+919999999905', name: 'Arjun Singh', languagePref: 'en', dpdpConsent: true },
    ];
    for (const userData of users) {
        await prisma.user.upsert({
            where: { phone: userData.phone },
            update: {},
            create: userData,
        });
    }
    // Seeding pins with direct SQL for PostGIS
    // Sample: Near Connaught Place, Delhi (28.6328, 77.2197)
    const locations = [
        { type: 'NEED', category: 'cleaning', lat: 28.6328, lng: 77.2197 },
        { type: 'HAVE', category: 'plumbing', lat: 28.6350, lng: 77.2210 },
        { type: 'NEED', category: 'delivery', lat: 28.6310, lng: 77.2180 },
    ];
    const dbUsers = await prisma.user.findMany();
    for (let i = 0; i < locations.length; i++) {
        const loc = locations[i];
        const user = dbUsers[i % dbUsers.length];
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24);
        await prisma.$executeRaw `
      INSERT INTO "Pin" ("id", "type", "category", "location", "radiusKm", "priceRange", "description", "status", "expiresAt", "userId", "updatedAt", "createdAt")
      VALUES (
        gen_random_uuid(), 
        ${loc.type}::"PinType", 
        ${loc.category}, 
        ST_SetSRID(ST_MakePoint(${loc.lng}, ${loc.lat}), 4326)::geography, 
        1.0, 
        '₹500-1000', 
        'Test pin near CP', 
        'ACTIVE'::"PinStatus", 
        ${expiresAt}, 
        ${user.id}, 
        NOW(),
        NOW()
      )
      ON CONFLICT DO NOTHING;
    `;
    }
    console.log('Seed completed.');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map