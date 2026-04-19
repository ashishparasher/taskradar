import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { AuthRequest } from '../types';

export const getProfile = async (req: AuthRequest, res: Response) => {
  const id = req.params.id === 'me' ? req.user!.id : req.params.id;
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      phone: true,
      name: true,
      avatarUrl: true,
      bio: true,
      isVerified: true,
      aadhaarVerified: true,
      reputationScore: true,
      totalRatings: true,
      preferredMode: true,
      isActive: true,
      createdAt: true,
    },
  });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  const data = z
    .object({
      name: z.string().optional(),
      bio: z.string().optional(),
      avatarUrl: z.string().url().optional(),
      preferredMode: z.enum(['C2C', 'B2B']).optional(),
      fcmToken: z.string().optional(),
    })
    .parse(req.body);

  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data,
  });
  res.json(user);
};

export const getSafetyContacts = async (req: AuthRequest, res: Response) => {
  const contacts = await prisma.safetyContact.findMany({ where: { userId: req.user!.id } });
  res.json(contacts);
};

export const addSafetyContact = async (req: AuthRequest, res: Response) => {
  const data = z.object({ name: z.string(), phone: z.string() }).parse(req.body);
  const contact = await prisma.safetyContact.create({
    data: { ...data, userId: req.user!.id },
  });
  res.status(201).json(contact);
};

export const getLaborRoster = async (req: AuthRequest, res: Response) => {
  const rosters = await prisma.laborRoster.findMany({ where: { userId: req.user!.id } });
  res.json(rosters);
};

export const createLaborRoster = async (req: AuthRequest, res: Response) => {
  const data = z
    .object({
      title: z.string(),
      description: z.string().optional(),
      slots: z.any(),
      weekStart: z.string().transform((s) => new Date(s)),
    })
    .parse(req.body);

  const roster = await prisma.laborRoster.create({
    data: {
      title: data.title,
      description: data.description,
      slots: data.slots as any,
      weekStart: data.weekStart,
      userId: req.user!.id,
    },
  });
  res.status(201).json(roster);
};
