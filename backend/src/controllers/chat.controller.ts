import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { AuthRequest } from '../types';
import { notificationService } from '../services/notification.service';

export const initiateChat = async (req: AuthRequest, res: Response) => {
  const { pinId } = z.object({ pinId: z.string() }).parse(req.body);
  const pin = await prisma.pin.findUnique({ where: { id: pinId }, include: { user: true } });

  if (!pin || pin.status !== 'ACTIVE') {
    return res.status(400).json({ error: 'Pin is not active' });
  }
  if (pin.userId === req.user?.id) {
    return res.status(400).json({ error: 'Cannot chat with yourself' });
  }

  // Check existing chat
  let chat = await prisma.chat.findFirst({
    where: {
      pinId,
      participants: { some: { userId: req.user?.id } },
      AND: { participants: { some: { userId: pin.userId } } },
    },
    include: { participants: true },
  });

  if (!chat) {
    chat = await prisma.chat.create({
      data: {
        pinId,
        participants: {
          create: [{ userId: req.user!.id }, { userId: pin.userId }],
        },
      },
      include: { participants: true },
    });

    // Notify owner
    if (pin.user.fcmToken) {
      notificationService.sendPush(
        pin.user.fcmToken,
        'New Chat Request',
        `Someone is interested in your pin: ${pin.title}`,
      );
    }
  }

  res.json(chat);
};

export const getMyChats = async (req: AuthRequest, res: Response) => {
  const chats = await prisma.chat.findMany({
    where: { participants: { some: { userId: req.user?.id } } },
    include: {
      pin: { select: { title: true, category: true, type: true } },
      participants: {
        where: { userId: { not: req.user?.id } },
        include: { user: { select: { name: true, avatarUrl: true } } },
      },
      messages: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
    orderBy: { updatedAt: 'desc' },
  });
  res.json(chats);
};

export const getChatMessages = async (req: AuthRequest, res: Response) => {
  const { chatId } = req.params;
  const { page = '1', limit = '50' } = req.query;

  const participant = await prisma.chatParticipant.findUnique({
    where: { chatId_userId: { chatId, userId: req.user!.id } },
  });

  if (!participant) return res.status(403).json({ error: 'Forbidden' });

  const messages = await prisma.message.findMany({
    where: { chatId },
    orderBy: { createdAt: 'desc' },
    skip: (parseInt(page as string) - 1) * parseInt(limit as string),
    take: parseInt(limit as string),
  });

  // Mark read
  await prisma.chatParticipant.update({
    where: { id: participant.id },
    data: { lastReadAt: new Date() },
  });

  res.json(messages.reverse());
};
