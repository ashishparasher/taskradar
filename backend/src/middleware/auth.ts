import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { AuthRequest } from '../types';

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, env.JWT_SECRET) as { id: string; phone: string };

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, phone: true, isVerified: true, isActive: true, isBanned: true },
    });

    if (!user || !user.isActive || user.isBanned) {
      return res.status(401).json({ error: 'User inactive or banned' });
    }

    req.user = { id: user.id, phone: user.phone, isVerified: user.isVerified };
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

export const requireB2B = async (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const subscription = await prisma.subscription.findFirst({
    where: {
      userId: req.user.id,
      status: 'ACTIVE',
      expiresAt: { gt: new Date() },
    },
  });

  if (!subscription) {
    return res.status(403).json({
      error: 'B2B/Contractor subscription required',
      code: 'B2B_REQUIRED',
    });
  }

  next();
};
