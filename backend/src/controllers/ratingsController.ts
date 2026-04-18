import { Response } from 'express';
import { z } from 'zod';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

const createRatingSchema = z.object({
  dealId: z.string(),
  toId: z.string(),
  score: z.number().min(1).max(5),
  comment: z.string().optional(),
});

export const createRating = async (req: AuthRequest, res: Response) => {
  try {
    const { dealId, toId, score, comment } = createRatingSchema.parse(req.body);
    const fromUser = await prisma.user.findUnique({ where: { phone: req.user.phone_number } });

    if (!fromUser) return res.status(404).json({ error: 'User not found' });

    const deal = await prisma.deal.findUnique({ 
      where: { id: dealId },
      include: { ratings: true } 
    });

    if (!deal) return res.status(404).json({ error: 'Deal not found' });
    
    if (deal.status !== 'COMPLETED') {
      return res.status(400).json({ error: 'Deal must be completed before rating' });
    }

    if (deal.buyerId !== fromUser.id && deal.sellerId !== fromUser.id) {
      return res.status(403).json({ error: 'Unauthorized to rate this deal' });
    }

    // Check if user has already rated this deal
    const existingRating = deal.ratings.find(r => r.fromId === fromUser.id);
    if (existingRating) {
      return res.status(400).json({ error: 'You have already rated this deal' });
    }

    const rating = await prisma.rating.create({
      data: {
        fromId: fromUser.id,
        toId,
        dealId,
        score,
        comment,
      },
    });

    const allRatings = await prisma.rating.findMany({ where: { toId } });
    const avgRating = allRatings.reduce((acc, curr) => acc + curr.score, 0) / allRatings.length;
    
    const completedDealsCount = await prisma.deal.count({
      where: {
        OR: [{ buyerId: toId }, { sellerId: toId }],
        status: 'COMPLETED',
      },
    });

    const newReputation = (avgRating * 10) + (completedDealsCount * 5);

    await prisma.user.update({
      where: { id: toId },
      data: { reputationScore: newReputation },
    });

    res.status(201).json(rating);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getRatingsForUser = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params as { userId: string };
    const ratings = await prisma.rating.findMany({
      where: { toId: userId },
      include: {
        from: {
          select: { name: true, phone: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(ratings);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const verifyIdentityStub = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({ where: { phone: req.user.phone_number } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        badges: { push: 'VERIFIED' },
      },
    });

    res.json({ message: 'Identity verified successfully!', user: updatedUser });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};
