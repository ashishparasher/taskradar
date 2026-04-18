import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

const createDealSchema = z.object({
  pinId: z.string(),
});

export const createDeal = async (req: AuthRequest, res: Response) => {
  try {
    const { pinId } = createDealSchema.parse(req.body);
    const buyer = await prisma.user.findUnique({ where: { phone: req.user.phone_number } });

    if (!buyer) return res.status(404).json({ error: 'User not found' });

    const pin = await prisma.pin.findUnique({
      where: { id: pinId },
      include: { user: true },
    });

    if (!pin) return res.status(404).json({ error: 'Pin not found' });
    if (pin.userId === buyer.id) return res.status(400).json({ error: 'Cannot deal with your own pin' });

    const hasSimilarPins = await prisma.pin.findFirst({
      where: { userId: buyer.id, category: pin.category },
    });

    const existingDeal = await prisma.deal.findFirst({
      where: { pinId, buyerId: buyer.id },
    });

    if (existingDeal) return res.json(existingDeal);

    const deal = await prisma.deal.create({
      data: {
        pinId,
        buyerId: buyer.id,
        sellerId: pin.userId,
        status: 'PENDING',
      },
    });

    res.status(201).json(deal);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const handshakeDeal = async (req: AuthRequest, res: Response) => {
  try {
    const { dealId } = req.params as { dealId: string };
    const { status } = req.body;

    const deal = await prisma.deal.update({
      where: { id: dealId },
      data: { status },
      include: { pin: true },
    });

    if (status === 'COMPLETED') {
      await prisma.pin.update({
        where: { id: deal.pinId },
        data: { status: 'CLOSED' },
      });
    }

    res.json(deal);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getDealMessages = async (req: AuthRequest, res: Response) => {
  try {
    const { dealId } = req.params as { dealId: string };
    const messages = await prisma.message.findMany({
      where: { dealId },
      orderBy: { createdAt: 'asc' },
    });
    res.json(messages);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};
