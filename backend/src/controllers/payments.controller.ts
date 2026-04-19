import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { AuthRequest } from '../types';
import Razorpay from 'razorpay';
import { env } from '../config/env';

const razorpay =
  env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET
    ? new Razorpay({ key_id: env.RAZORPAY_KEY_ID, key_secret: env.RAZORPAY_KEY_SECRET })
    : null;

export const createBumpOrder = async (req: AuthRequest, res: Response) => {
  const { pinId, tier } = z
    .object({
      pinId: z.string(),
      tier: z.enum(['STANDARD', 'URGENT']),
    })
    .parse(req.body);

  const pin = await prisma.pin.findUnique({ where: { id: pinId } });
  if (!pin || pin.userId !== req.user?.id) return res.status(403).json({ error: 'Forbidden' });

  const amount = tier === 'URGENT' ? 19900 : 4900; // in paise

  let razorpayOrderId = `mock_order_${Date.now()}`;
  if (razorpay) {
    const order = await razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt: `receipt_${pinId}_${Date.now()}`,
    });
    razorpayOrderId = order.id;
  }

  const purchase = await prisma.bumpPurchase.create({
    data: {
      userId: req.user!.id,
      pinId,
      tier,
      amountPaise: amount,
      razorpayOrderId,
    },
  });

  res.json({ purchase, razorpayOrderId });
};

export const verifyBumpPayment = async (req: AuthRequest, res: Response) => {
  const { purchaseId, razorpayPaymentId } = z
    .object({
      purchaseId: z.string(),
      razorpayPaymentId: z.string(),
    })
    .parse(req.body);

  const purchase = await prisma.bumpPurchase.update({
    where: { id: purchaseId },
    data: { razorpayPaymentId, paidAt: new Date() },
  });

  await prisma.pin.update({
    where: { id: purchase.pinId },
    data: {
      status: 'BUMPED',
      bumpedAt: new Date(),
      bumpTier: purchase.tier,
      isUrgent: purchase.tier === 'URGENT',
    },
  });

  res.json({ success: true });
};

export const createSubscription = async (req: AuthRequest, res: Response) => {
  // Simple 30-day sub for demo
  const sub = await prisma.subscription.create({
    data: {
      userId: req.user!.id,
      plan: 'CONTRACTOR_HUB',
      amountPaise: 149900,
      status: 'ACTIVE',
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });
  res.json(sub);
};

export const getSubscriptionStatus = async (req: AuthRequest, res: Response) => {
  const sub = await prisma.subscription.findFirst({
    where: { userId: req.user!.id, status: 'ACTIVE', expiresAt: { gt: new Date() } },
  });
  res.json(sub);
};
