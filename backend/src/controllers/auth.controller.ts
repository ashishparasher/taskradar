import { Request, Response } from 'express';
import { z } from 'zod';
import { otpService } from '../services/otp.service';
import { prisma } from '../config/prisma';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

const phoneSchema = z.string().regex(/^\+?[1-9]\d{1,14}$/); // E.164

export const sendOtp = async (req: Request, res: Response) => {
  const { phone } = z.object({ phone: phoneSchema }).parse(req.body);
  const result = await otpService.sendOtp(phone);
  res.json(result);
};

export const verifyOtp = async (req: Request, res: Response) => {
  const { phone, code } = z
    .object({ phone: phoneSchema, code: z.string().length(6) })
    .parse(req.body);

  const isValid = await otpService.verifyOtp(phone, code);
  if (!isValid) return res.status(400).json({ error: 'Invalid or expired OTP' });

  let user = await prisma.user.findUnique({ where: { phone } });
  const isNew = !user;

  if (!user) {
    user = await prisma.user.create({
      data: { phone, preferredMode: 'C2C' },
    });
  }

  const accessToken = jwt.sign(
    { id: user.id as string, phone: user.phone as string },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as any },
  );
  const refreshToken = jwt.sign({ id: user.id as string }, env.REFRESH_TOKEN_SECRET, {
    expiresIn: env.REFRESH_TOKEN_EXPIRES_IN as any,
  });

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  res.json({ user, accessToken, refreshToken, isNew });
};

export const refresh = async (req: Request, res: Response) => {
  const { refreshToken } = z.object({ refreshToken: z.string() }).parse(req.body);

  const storedToken = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
  if (!storedToken || storedToken.expiresAt < new Date()) {
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }

  const decoded = jwt.verify(refreshToken, env.REFRESH_TOKEN_SECRET) as { id: string };
  const user = await prisma.user.findUnique({ where: { id: decoded.id } });

  if (!user) return res.status(401).json({ error: 'User not found' });

  const newAccessToken = jwt.sign(
    { id: user.id as string, phone: user.phone as string },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as any },
  );
  const newRefreshToken = jwt.sign({ id: user.id as string }, env.REFRESH_TOKEN_SECRET, {
    expiresIn: env.REFRESH_TOKEN_EXPIRES_IN as any,
  });

  await prisma.$transaction([
    prisma.refreshToken.delete({ where: { id: storedToken.id } }),
    prisma.refreshToken.create({
      data: {
        token: newRefreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    }),
  ]);

  res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
};

export const logout = async (req: Request, res: Response) => {
  const { refreshToken } = z.object({ refreshToken: z.string() }).parse(req.body);
  await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
  res.json({ success: true });
};
