import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

const createPinSchema = z.object({
  type: z.enum(['NEED', 'HAVE']),
  category: z.string(),
  isB2B: z.boolean().optional().default(false),
  lat: z.number(),
  lng: z.number(),
  radiusKm: z.number().optional().default(1),
  priceRange: z.string().optional(),
  description: z.string().optional(),
  expiresInHours: z.number().optional().default(24),
});

export const createPin = async (req: AuthRequest, res: Response) => {
  try {
    const { type, category, isB2B, lat, lng, radiusKm, priceRange, description, expiresInHours } = createPinSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { phone: req.user.phone_number } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (isB2B && user.subscriptionTier !== 'CONTRACTOR_HUB') {
      return res.status(403).json({ error: 'Contractor Hub subscription required for B2B pins' });
    }

    if (category === 'tools' && user.subscriptionTier === 'FREE' && user.freeLeadsUsed >= 3) {
      return res.status(403).json({ error: 'Free limit reached. Upgrade to Tool Owner Pro.' });
    }

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + expiresInHours);

    const pin = await prisma.$queryRaw`
      INSERT INTO "Pin" ("id", "type", "category", "isB2B", "location", "radiusKm", "priceRange", "description", "status", "expiresAt", "userId", "updatedAt")
      VALUES (
        gen_random_uuid(), 
        ${type}::"PinType", 
        ${category}, 
        ${isB2B},
        ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography, 
        ${radiusKm}, 
        ${priceRange}, 
        ${description}, 
        'ACTIVE'::"PinStatus", 
        ${expiresAt}, 
        ${user.id}, 
        NOW()
      )
      RETURNING *;
    `;

    if (category === 'tools' && user.subscriptionTier === 'FREE') {
      await prisma.user.update({ where: { id: user.id }, data: { freeLeadsUsed: { increment: 1 } } });
    }

    res.status(201).json({ pin, message: 'Pin dropped successfully' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getNearbyPins = async (req: Request, res: Response) => {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);
    const radiusMeters = parseFloat(req.query.radius as string) || 5000;
    const userId = req.query.userId as string;

    const user = userId ? await prisma.user.findUnique({ where: { id: userId } }) : null;
    const showB2B = user?.subscriptionTier === 'CONTRACTOR_HUB';

    if (isNaN(lat) || isNaN(lng)) return res.status(400).json({ error: 'Invalid coordinates' });

    const pins = await prisma.$queryRaw`
      SELECT id, type, category, "isB2B", ST_AsText(location) as location_text, "radiusKm", "priceRange", description, status, "expiresAt", "userId", "createdAt"
      FROM "Pin"
      WHERE ST_DWithin(location, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography, ${radiusMeters})
      AND status = 'ACTIVE'
      AND "expiresAt" > NOW()
      AND ("isB2B" = FALSE OR ${showB2B} = TRUE);
    `;

    res.json(pins);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
