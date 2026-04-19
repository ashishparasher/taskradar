import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { notificationService } from '../services/notification.service';

export const initSocket = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: { origin: env.CORS_ORIGINS, methods: ['GET', 'POST'] },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Auth error'));
      const decoded = jwt.verify(token, env.JWT_SECRET) as { id: string };
      socket.data.userId = decoded.id;
      next();
    } catch (err) {
      next(new Error('Auth error'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId;
    console.log(`User connected: ${userId} (${socket.id})`);

    socket.on('join:chat', async (chatId: string) => {
      const participant = await prisma.chatParticipant.findUnique({
        where: { chatId_userId: { chatId, userId } },
      });
      if (participant) {
        socket.join(chatId);
        console.log(`User ${userId} joined chat ${chatId}`);
      }
    });

    socket.on('leave:chat', (chatId: string) => {
      socket.leave(chatId);
    });

    socket.on(
      'message:send',
      async (data: {
        chatId: string;
        content?: string;
        type?: any;
        photoUrl?: string;
        location?: { lat: number; lng: number };
        offerAmount?: number;
      }) => {
        const { chatId, content, type = 'TEXT', photoUrl, location, offerAmount } = data;

        const message = await prisma.message.create({
          data: {
            chatId,
            senderId: userId,
            content,
            type,
            photoUrl,
            latitude: location?.lat,
            longitude: location?.lng,
            offerAmount,
          },
          include: { sender: { select: { name: true } } },
        });

        await prisma.chat.update({ where: { id: chatId }, data: { updatedAt: new Date() } });

        io.to(chatId).emit('message:new', message);

        // Notify others
        const participants = await prisma.chatParticipant.findMany({
          where: { chatId, userId: { not: userId } },
          include: { user: { select: { fcmToken: true } } },
        });

        participants.forEach((p) => {
          if (p.user.fcmToken) {
            notificationService.sendPush(
              p.user.fcmToken,
              message.sender.name || 'New Message',
              content || 'Sent a photo/location',
            );
          }
        });
      },
    );

    socket.on('location:share', (data: { chatId: string; lat: number; lng: number }) => {
      socket.to(data.chatId).emit('location:update', { userId, ...data });
    });

    socket.on('typing:start', (chatId: string) => {
      socket.to(chatId).emit('typing:update', { userId, isTyping: true });
    });

    socket.on('typing:stop', (chatId: string) => {
      socket.to(chatId).emit('typing:update', { userId, isTyping: false });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${userId}`);
    });
  });

  return io;
};
