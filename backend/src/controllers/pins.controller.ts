import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { geoService } from '../services/geo.service';
import { AuthRequest } from '../types';
import { notificationService } from '../services/notification.service';

const pinSchema = z.object({
  type: z.enum(['I_NEED', 'I_HAVE']),
  mode: z.enum(['C2C', 'B2B']),
  category: z.enum([
    'MANPOWER',
    'SKILLED_LABOR',
    'TOOLS',
    'TRANSPORT',
    'DOMESTIC',
    'EVENT',
    'CONSTRUCTION',
    'OTHER',
  ]),
  title: z.string().min(5),
  description: z.string().min(10),
  photoUrl: z.string().url().optional(),
  latitude: z.number(),
  longitude: z.number(),
  radiusKm: z.number().min(1).max(20).default(5),
  isUrgent: z.boolean().default(false),
  expiresAt: z.string().transform((s) => new Date(s)),
  isStanding: z.boolean().default(false),
  standingSchedule: z.any().optional(),
});

export const createPin = async (req: AuthRequest, res: Response) => {
  const data = pinSchema.parse(req.body);
  const pin = await prisma.pin.create({
    data: {
      ...data,
      userId: req.user!.id,
    },
  });

  // Notify nearby users (Fire and forget)
  geoService
    .findNearbyPins({
      lat: data.latitude.toString(),
      lng: data.longitude.toString(),
      radius: '5',
      limit: '50',
    })
    .then(({ pins }) => {
      const tokens = pins.map((p) => p.fcmToken).filter((t) => t && t !== req.user?.id) as string[];
      if (tokens.length > 0) {
        notificationService.sendToMultiple(
          tokens,
          `New Pin Nearby: ${data.title}`,
          data.description.substring(0, 100),
        );
      }
    })
    .catch(console.error);

  res.status(201).json(pin);
};

export const getNearbyPins = async (req: AuthRequest, res: Response) => {
  const filters = req.query as any;
  if (!filters.lat || !filters.lng) return res.status(400).json({ error: 'Lat/Lng required' });

  const result = await geoService.findNearbyPins(filters);
  res.json(result);
};

export const getPinById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const pin = await prisma.pin.findUnique({
    where: { id },
    include: {
      user: {
        select: { name: true, avatarUrl: true, reputationScore: true, aadhaarVerified: true },
      },
    },
  });

  if (!pin) return res.status(404).json({ error: 'Pin not found' });

  await prisma.pin.update({ where: { id }, data: { viewCount: { increment: 1 } } });
  res.json(pin);
};

export const closePin = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const pin = await prisma.pin.findUnique({ where: { id } });

  if (!pin || pin.userId !== req.user?.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const updated = await prisma.pin.update({
    where: { id },
    data: { status: 'CLOSED' },
  });

  res.json(updated);
};

export const getMyPins = async (req: AuthRequest, res: Response) => {
  const pins = await prisma.pin.findMany({
    where: { userId: req.user?.id },
    orderBy: { createdAt: 'desc' },
  });
  res.json(pins);
};
