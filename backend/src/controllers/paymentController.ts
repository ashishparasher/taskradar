import { Response } from 'express';
import { z } from 'zod';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import Razorpay from 'razorpay';
import crypto from 'crypto';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_stub',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'secret_stub',
});

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { type, amount } = z.object({
      type: z.enum(['BUMP_UP', 'SUBSCRIPTION_TOOL', 'SUBSCRIPTION_CONTRACTOR']),
      amount: z.number(),
    }).parse(req.body);

    const user = await prisma.user.findUnique({ where: { phone: req.user.phone_number } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const options = {
      amount: amount * 100, // in paise
      currency: 'INR',
      receipt: 'receipt_' + Date.now(),
    };

    const order = await razorpay.orders.create(options);

    await prisma.payment.create({
      data: {
        userId: user.id,
        razorpayId: order.id,
        amount,
        type,
        status: 'PENDING',
      },
    });

    res.json(order);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const verifyWebhook = async (req: any, res: Response) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'webhook_secret_stub';
  const signature = req.headers['x-razorpay-signature'];

  if (!req.rawBody) {
    return res.status(400).send('Raw body is missing');
  }

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(req.rawBody)
    .digest('hex');

  if (signature === expectedSignature) {
    const { payload } = req.body;
    const orderId = payload.payment.entity.order_id;
    const payment = await prisma.payment.findUnique({ where: { razorpayId: orderId } });

    if (payment) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'SUCCESS' },
      });

      // Grant benefits
      const user = await prisma.user.findUnique({ where: { id: payment.userId } });
      if (user) {
        if (payment.type === 'BUMP_UP') {
          await prisma.user.update({
            where: { id: user.id },
            data: { bumpCredits: { increment: 1 } },
          });
        } else if (payment.type === 'SUBSCRIPTION_TOOL') {
          await prisma.user.update({
            where: { id: user.id },
            data: { 
              subscriptionTier: 'TOOL_OWNER',
              subscriptionEnds: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            },
          });
        } else if (payment.type === 'SUBSCRIPTION_CONTRACTOR') {
          await prisma.user.update({
            where: { id: user.id },
            data: { 
              subscriptionTier: 'CONTRACTOR_HUB',
              subscriptionEnds: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            },
          });
        }
      }
    }
    res.json({ status: 'ok' });
  } else {
    res.status(400).send('Invalid signature');
  }
};
