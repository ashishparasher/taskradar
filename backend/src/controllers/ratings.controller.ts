import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { AuthRequest } from '../types';

export const createRating = async (req: AuthRequest, res: Response) => {
  const data = z
    .object({
      ratedId: z.string(),
      chatId: z.string(),
      score: z.number().min(1).max(5),
      comment: z.string().optional(),
    })
    .parse(req.body);

  if (data.ratedId === req.user?.id) return res.status(400).json({ error: 'Cannot rate yourself' });

  const rating = await prisma.rating.create({
    data: {
      ...data,
      raterId: req.user!.id,
    },
  });

  // Update recipient stats
  const aggregate = await prisma.rating.aggregate({
    where: { ratedId: data.ratedId },
    _avg: { score: true },
    _count: { score: true },
  });

  await prisma.user.update({
    where: { id: data.ratedId },
    data: {
      reputationScore: aggregate._avg.score || 0,
      totalRatings: aggregate._count.score || 0,
    },
  });

  res.status(201).json(rating);
};

export const getUserRatings = async (req: AuthRequest, res: Response) => {
  const { userId } = req.params;
  const ratings = await prisma.rating.findMany({
    where: { ratedId: userId },
    include: { rater: { select: { name: true, avatarUrl: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(ratings);
};
